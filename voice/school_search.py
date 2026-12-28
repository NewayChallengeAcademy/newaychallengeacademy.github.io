"""Optional Google results for public lesson terms. Uses the SerpApi JSON API."""
from collections import deque
from http.client import HTTPSConnection
import json
import os
import re
import threading
import time
from urllib.parse import urlencode, urlsplit

SOURCES = ("britannica.com", "education.nationalgeographic.org", "nasa.gov",
           "openstax.org", "khanacademy.org", "un.org", "worldbank.org",
           "usgs.gov", "rsc.org", "au.int", "moe.gov.et", "unesco.org",
           "aau.edu.et", "et.usembassy.gov", "dictionary.cambridge.org")
INTENTS = {
    "definition": "definition", "capital": "capital city",
    "population": "population", "symbol": "symbol", "discovery": "discovery",
    "birth": "born", "explanation": "", "location": "location",
}
LANGUAGES = ("en", "am", "om")


def read_topics(path):
    # The same list is embedded by the browser. Never evaluate JavaScript here.
    try:
        match = re.fullmatch(r"\s*window\.NewayTopics\s*=\s*(\[.*\])\s*;?\s*",
                             path.read_text("utf-8"), re.S)
        items = json.loads(match[1]) if match else []
        if not isinstance(items, list):
            return {}
        return {t.lower(): t for t in items if isinstance(t, str)
                and 1 < len(t) <= 90 and re.fullmatch(r"[\w ’'–\-]+", t)
                and not re.search(r"\d{6}", t)}
    except (OSError, ValueError, RecursionError):
        return {}


def request_results(query, lang, key):
    params = urlencode({"engine": "google", "q": query, "safe": "active",
                        "hl": lang, "api_key": key})
    conn = HTTPSConnection("serpapi.com", timeout=4)
    try:
        # Fixed host, no redirects, no browser headers and no client credentials.
        conn.request("GET", "/search.json?" + params, headers={"Accept": "application/json"})
        response = conn.getresponse()
        if response.status != 200:
            raise ValueError("No results available")
        body = response.read(1_000_001)
        if len(body) > 1_000_000:
            raise ValueError("Unexpected response size")
        data = json.loads(body)
        if not isinstance(data, dict) or data.get("error") or not isinstance(data.get("organic_results", []), list):
            raise ValueError("Search unavailable")
        return data.get("organic_results", [])
    finally:
        conn.close()


def clean(value):
    if not isinstance(value, str) or re.search(r"[<>@]|https?://|[\x00-\x08\x0b-\x1f]", value):
        return ""
    return " ".join(value.split())


def excerpt(row, topic, intent, lang):
    if not isinstance(row, dict):
        return None
    link = row.get("link")
    if not isinstance(link, str) or len(link) > 1024 or re.search(r"[\s\\<>@]", link):
        return None
    try:
        url = urlsplit(link)
        host = url.hostname or ""
        if (url.scheme != "https" or url.netloc.lower() != host or
                not any(host == h or host.endswith("." + h) for h in SOURCES)):
            return None
    except ValueError:
        return None
    title, snippet = clean(row.get("title")), clean(row.get("snippet"))
    if not title or len(snippet) < 26:
        return None
    # A topical match alone does not establish a specific date or quantity.
    joined = (title + " " + snippet).lower()
    words = re.findall(r"\w+", topic.lower())
    if not words or not all(re.search(r"\b" + re.escape(w) + r"\b", joined) for w in words):
        return None
    if lang == "en":
        clues = {"capital": r"\bcapital\b", "population": r"\bpopulation\b",
                 "symbol": r"\bsymbol\b", "birth": r"\b(born|birth)\b",
                 "discovery": r"\b(discover\w*|found)\b"}
        if intent in clues and not re.search(clues[intent], snippet, re.I):
            return None
    if intent in ("population", "birth") and not re.search(r"\d", snippet):
        return None
    if re.search(r"\b(porn\w*|gambling|casino|tobacco|vaping|explicit content|buy now)\b", joined):
        return None
    if len(snippet) > 450:
        snippet = snippet[:450].rsplit(" ", 1)[0] + "…"
    return {"answer": snippet, "url": link, "title": title[:140]}


class SchoolSearch:
    def __init__(self, root):
        self._key = os.getenv("SERPAPI_KEY", "").strip()
        self._topics = read_topics(root / "data" / "topics.js") if self._key else {}
        self._guard = threading.Lock()
        self._calls = deque()
        self._cache = {}

    @property
    def enabled(self):
        return bool(self._key and self._topics)

    def lookup(self, data):
        if not self.enabled:
            return 503, {}
        if not isinstance(data, dict) or set(data) - {"topic", "lang", "intent"}:
            return 422, {}
        supplied, lang, intent = data.get("topic"), data.get("lang"), data.get("intent", "explanation")
        if (not isinstance(supplied, str) or lang not in LANGUAGES or
                not isinstance(intent, str) or intent not in INTENTS):
            return 422, {}
        # Always send the dictionary value, never the student-supplied string.
        topic = self._topics.get(supplied.lower())
        if not topic:
            return 422, {}
        if not self._guard.acquire(False):
            return 429, {}
        try:
            now = time.monotonic()
            key = (topic, lang, intent)
            entry = self._cache.get(key)
            if entry and now - entry[0] < 900:
                return entry[1]
            while self._calls and now - self._calls[0] >= 3600:
                self._calls.popleft()
            if len(self._calls) >= 30 or sum(now - t < 60 for t in self._calls) >= 6:
                return 429, {}
            self._calls.append(now)
            sites = " OR ".join("site:" + name for name in SOURCES)
            hint = INTENTS[intent] if lang == "en" else ""
            query = f'"{topic}" {hint} ({sites})'
            results = request_results(query, lang, self._key)
            response = (404, {})
            for row in results[:10]:
                candidate = excerpt(row, topic, intent, lang)
                if candidate and self._key not in json.dumps(candidate, ensure_ascii=False):
                    response = (200, candidate)
                    break
            # A temporary lack of results must not block a later search.
            if response[0] == 200:
                if len(self._cache) >= 128:
                    self._cache.pop(next(iter(self._cache)))
                self._cache[key] = (now, response)
            return response
        except Exception:
            # Never return or log provider exceptions, URLs or credentials.
            return 503, {}
        finally:
            self._guard.release()
