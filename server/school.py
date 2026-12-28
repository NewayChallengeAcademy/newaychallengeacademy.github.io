#!/usr/bin/env python3
"""Single-host Neway site. Bind only to loopback. Put Caddy in front for HTTPS."""
import argparse
import base64
import concurrent.futures
import hashlib
import hmac
import http.client
import ipaddress
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import socket
import sqlite3
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlsplit

SITE = Path(__file__).resolve().parent.parent
MAX_JSON = 16000
TIMEOUT = 4
MINUTE_LIMITS = {"/api/session": 60, "/api/coach": 10}
ORIGIN = re.compile(r"https://[a-zA-Z0-9.-]+(?::[0-9]{1,5})?")
TYPE = re.compile(r'application/json(?:\s*;\s*charset\s*=\s*(?:"utf-8"|utf-8))?', re.I)
TOKEN = re.compile("[A-Za-z0-9_-]{43}")
MIME = {
    ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
    ".webmanifest": "application/manifest+json", ".json": "application/json",
    ".txt": "text/plain; charset=utf-8", ".xml": "application/xml",
    ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp",
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".ico": "image/x-icon",
    ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf",
    ".mp3": "audio/mpeg", ".wav": "audio/wav", ".wasm": "application/wasm",
}
ROOT_FILES = {
    "index.html", "games.html", "source.html", "robots.txt", "sitemap.xml",
    "sw.js", "service-worker.js", "manifest.webmanifest", "favicon.ico", "voice/Setup.txt", "voice/Search.txt",
}
WEB_ASSETS = {"audio", "css", "data", "fonts", "images", "js", "pages", "vendor"}


def web_files():
    paths = {}
    for f in SITE.rglob("*"):
        rel = f.relative_to(SITE)
        if rel.as_posix() not in ROOT_FILES and rel.parts[0] not in WEB_ASSETS:
            continue
        if any(part.startswith(".") or part.lower() in {"qa", "test", "tests"} for part in rel.parts):
            continue
        if f.suffix in MIME and f.is_file() and f.resolve() == f:
            paths["/" + rel.as_posix()] = f
    paths["/"] = paths["/index.html"]
    return paths


def headers():
    index = (SITE / "index.html").read_text(encoding="utf-8")
    tag = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"\r\n]+)"', index)
    if not tag or "default-src 'none'" not in tag[1] or "object-src 'none'" not in tag[1]:
        raise RuntimeError("Expected a restrictive site CSP in index.html")
    return {
        "Content-Security-Policy": tag[1].strip().rstrip(";") + "; frame-ancestors 'none'",
        "Strict-Transport-Security": "max-age=31536000",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": ("camera=(self), microphone=(self), fullscreen=(self), geolocation=(), "
                               "payment=(), usb=(), display-capture=(), browsing-topics=(), "
                               "serial=(), hid=(), accelerometer=(), gyroscope=(), magnetometer=()"),
        "X-Frame-Options": "DENY",
        "Cross-Origin-Resource-Policy": "same-origin",
    }


class RequestError(Exception):
    def __init__(self, code):
        self.code = code


def check(ok, code=400):
    if not ok:
        raise RequestError(code)


def checked_json(raw):
    def unique(pairs):
        obj = dict(pairs)
        if len(obj) != len(pairs):
            raise ValueError("Repeated key")
        return obj
    return json.loads(raw.decode("utf-8"), object_pairs_hook=unique)


def text(value, n):
    return (type(value) is str and bool(value.strip()) and len(value.encode("utf-16-le")) <= n * 2
            and not re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", value))


def valid_request(obj):
    return (type(obj) is dict and set(obj) == {"sentence", "task", "grade", "subject", "locale"}
            and text(obj["sentence"], 1000) and text(obj["task"], 1500)
            and any(c.isalnum() for c in obj["sentence"])
            and not re.fullmatch(r"(?:([a-z]{1,4})\1{4,}|(?:asdf|qwerty|zxcv|hjkl){1,8})[?.! ]*",
                                 obj["sentence"].strip(), re.I | re.ASCII)
            and type(obj["grade"]) is int and 1 <= obj["grade"] <= 12
            and obj["subject"] == "English" and type(obj["locale"]) is str
            and re.fullmatch(r"en(?:-[A-Za-z]{2})?", obj["locale"]))


def valid_result(obj):
    def line(value, limit):
        return text(value, limit) and not re.search(r"[<>\t\r\n\u2028\u2029]", value)
    return (type(obj) is dict and set(obj) == {"accepted", "corrected", "explanation"}
            and type(obj["accepted"]) is bool and line(obj["corrected"], 1200)
            and line(obj["explanation"], 650))


def upstream(endpoint, secret, body):
    # No environment proxy, user-selected destination, forwarded cookies or redirects.
    conn = http.client.HTTPSConnection(endpoint.hostname, endpoint.port, timeout=TIMEOUT)
    try:
        conn.request("POST", endpoint.path or "/", body=body, headers={
            "Content-Type": "application/json", "Accept": "application/json",
            "Authorization": "Bearer " + secret, "Cache-Control": "no-store",
        })
        reply = conn.getresponse()
        check(reply.status != 429, 429)
        check(reply.status == 200 and TYPE.fullmatch(reply.getheader("Content-Type", "")), 502)
        check(not reply.getheader("Content-Encoding"), 502)
        declared = reply.length
        if declared is not None:
            check(0 < declared <= MAX_JSON, 502)
        raw = reply.read(MAX_JSON + 1)
        check(len(raw) <= MAX_JSON and (declared is None or len(raw) == declared), 502)
        data = checked_json(raw)
        check(valid_result(data), 502)
        return data
    except TimeoutError as exc:
        raise RequestError(504) from exc
    except (ValueError, RecursionError, http.client.HTTPException, OSError) as exc:
        raise RequestError(502) from exc
    finally:
        conn.close()


class School(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 64

    def __init__(self, port, origin, database):
        self.headers_map = headers()
        self.files = web_files()
        self.secure = bool(origin)
        self.cookie_name = "__Host-Neway" if self.secure else "NewayDev"
        self.key = secrets.token_bytes(32)
        self.gate = threading.BoundedSemaphore(4)
        self.pool = concurrent.futures.ThreadPoolExecutor(max_workers=4)
        endpoint = os.environ.get("NEWAY_COACH_URL", "").strip()
        self.secret = os.environ.get("NEWAY_COACH_TOKEN", "").strip()
        self.coach = None
        if endpoint or self.secret:
            uri = urlsplit(endpoint)
            if (not ORIGIN.fullmatch(uri.scheme + "://" + uri.netloc) or uri.query or uri.fragment
                    or not uri.hostname or not (uri.port is None or 1 <= uri.port <= 65535)
                    or not re.fullmatch(r"[!-~]{16,2048}", self.secret)
                    or not re.fullmatch(r"/[A-Za-z0-9._~/-]*", uri.path or "/")):
                raise ValueError("Provide an HTTPS coaching endpoint and private bearer token together.")
            self.coach = uri
        if origin and not ORIGIN.fullmatch(origin):
            raise ValueError("Origin must be an HTTPS origin without a trailing slash.")
        if database.is_relative_to(SITE):
            raise ValueError("Place the rate-limit database outside the website.")
        database.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        self.db = sqlite3.connect(database, timeout=1, check_same_thread=False)
        self.mutex = threading.Lock()
        self.db.execute("CREATE TABLE IF NOT EXISTS limits "
                        "(client BLOB, route TEXT, minute INTEGER, count INTEGER, "
                        "PRIMARY KEY (client, route, minute))")
        super().__init__(("127.0.0.1", port), Handler)
        self.origins = ({origin} if origin else
                        {f"http://{name}:{self.server_port}" for name in ("localhost", "127.0.0.1")})

    def signature(self, purpose, value):
        mac = hmac.new(self.key, (purpose + ":" + value).encode(), hashlib.sha256)
        return base64.urlsafe_b64encode(mac.digest()).decode().rstrip("=")

    def limit(self, ip, route):
        minute = int(time.time() // 60)
        client = self.signature("ip", ip)
        key = (client, route, minute)
        with self.mutex, self.db as db:
            db.execute("DELETE FROM limits WHERE minute < ?", (minute - 1,))
            db.execute("INSERT INTO limits VALUES (?, ?, ?, 1) "
                       "ON CONFLICT(client,route,minute) DO UPDATE SET count=count+1", key)
            count, = db.execute("SELECT count FROM limits WHERE client=? AND route=? AND minute=?", key).fetchone()
        check(count <= MINUTE_LIMITS[route], 429)

    def grade(self, obj):
        check(self.coach, 503)
        check(self.gate.acquire(blocking=False), 429)
        body = json.dumps(obj, ensure_ascii=False).encode()
        task = self.pool.submit(upstream, self.coach, self.secret, body)
        task.add_done_callback(lambda _: self.gate.release())
        return task.result(timeout=TIMEOUT)


class Handler(BaseHTTPRequestHandler):
    server_version = "Neway"
    sys_version = ""
    timeout = 6

    def log_message(self, *args):
        pass  # Never write question content, credentials or query strings to disk.

    def end_headers(self):
        for name, value in self.server.headers_map.items():
            self.send_header(name, value)
        self.send_header("Cache-Control", "no-store" if getattr(self, "path", "").startswith("/api/") else "no-cache")
        self.send_header("Connection", "close")
        self.close_connection = True
        super().end_headers()

    def reply(self, code, body, cookie=None):
        data = json.dumps(body, ensure_ascii=False, separators=(",", ":")).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        if code == 429:
            self.send_header("Retry-After", str(60 - int(time.time()) % 60))
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def send_error(self, code, message=None, explain=None):
        self.reply(code, {"error": code})

    def one(self, key):
        values = self.headers.get_all(key, [])
        check(len(values) <= 1)
        return values[0].strip() if values else ""

    def session(self, create=False):
        name = self.server.cookie_name + "="
        found = [s.strip()[len(name):] for s in self.one("Cookie").split(";") if s.strip().startswith(name)]
        sig = self.server.signature
        now = int(time.time())
        if len(found) == 1 and re.fullmatch(r"[0-9]{10}\.[a-z0-9_-]{43}\.[a-z0-9_-]{43}", found[0], re.I | re.ASCII):
            value, tag = found[0].rsplit(".", 1)
            if 0 <= now - int(value.split(".")[0]) < 14400 and hmac.compare_digest(sig("session", value), tag):
                return sig("csrf", value), None
        check(create, 403)
        value = str(now) + "." + secrets.token_urlsafe(32)
        cookie = name + value + "." + sig("session", value) + "; Path=/; SameSite=Strict; HttpOnly; Max-Age=14400"
        return sig("csrf", value), cookie + ("; Secure" if self.server.secure else "")

    def api(self, origin):
        path = self.path
        check(path in MINUTE_LIMITS, 404)
        ip = self.client_address[0]
        if self.server.secure:
            # Caddy replaces this field even when the browser supplies it.
            try:
                ip = str(ipaddress.ip_address(self.one("X-Neway-Client")))
            except ValueError as exc:
                raise RequestError(403) from exc
        self.server.limit(ip, path)
        check(self.one("Sec-Fetch-Site") in ("", "same-origin"), 403)
        if path == "/api/session":
            check(self.command == "GET", 405)
            check(self.one("Origin") in ("", origin), 403)
            csrf, cookie = self.session(True)
            self.reply(200, {"csrf": csrf, "coach": bool(self.server.coach)}, cookie)
            return
        check(self.command == "POST", 405)
        check(self.one("Origin") == origin, 403)
        token = self.one("X-Neway-CSRF")
        expected, _ = self.session()
        check(TOKEN.fullmatch(token) and hmac.compare_digest(token, expected), 403)
        check(TYPE.fullmatch(self.one("Content-Type")) and not self.one("Content-Encoding"), 415)
        size = self.one("Content-Length")
        check(re.fullmatch("[0-9]{1,10}", size), 411)
        check(0 < int(size) <= MAX_JSON, 413)
        raw = self.rfile.read(int(size))
        check(len(raw) == int(size))
        try:
            data = checked_json(raw)
            check(valid_request(data))
        except (ValueError, RecursionError) as exc:
            raise RequestError(400) from exc
        self.reply(200, self.server.grade(data))

    def dispatch(self):
        try:
            origin = ("https://" if self.server.secure else "http://") + self.one("Host")
            check(origin in self.server.origins, 403)
            check(not self.one("Transfer-Encoding") and not self.one("Expect"))
            if self.command != "POST":
                check(self.one("Content-Length") in ("", "0"))
            if self.path.startswith("/api/"):
                return self.api(origin)
            check(self.command in ("GET", "HEAD"), 405)
            path = unquote(self.path.split("?", 1)[0])
            f = self.server.files.get(path)
            check(f and f.is_file() and f.resolve() == f, 404)
            with f.open("rb") as stream:
                self.send_response(200)
                self.send_header("Content-Type", MIME[f.suffix])
                self.send_header("Content-Length", str(os.fstat(stream.fileno()).st_size))
                self.end_headers()
                if self.command == "GET":
                    shutil.copyfileobj(stream, self.wfile)
        except RequestError as exc:
            self.send_error(exc.code)
        except (ConnectionResetError, BrokenPipeError):
            self.close_connection = True
        except (socket.timeout, TimeoutError):
            self.send_error(504)
        except (OSError, sqlite3.Error):
            self.send_error(503)

    do_GET = do_HEAD = do_POST = dispatch


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8820)
    parser.add_argument("--origin", help="Exact public HTTPS origin behind Caddy")
    parser.add_argument("--db", type=Path, default=Path.home() / ".neway" / "limits.sqlite3")
    args = parser.parse_args()
    os.umask(0o077)
    with School(args.port, args.origin, args.db.expanduser().resolve()) as app:
        print(f"Neway on http://127.0.0.1:{app.server_port} • school coaching {'enabled' if app.coach else 'off'}", flush=True)
        try:
            app.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            app.pool.shutdown(wait=False, cancel_futures=True)


if __name__ == "__main__":
    main()
