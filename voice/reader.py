"""Optional on-device English reader. Run this file from the extracted Neway folder."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlsplit
import io, json, os, threading, secrets, time
from collections import deque

TOKEN = secrets.token_urlsafe(32)
LIMITS = {"/status":120,"/speak":60,"/api/web-search":18}
buckets = {}
limit_lock = threading.Lock()
def permit(route, origin):
    with limit_lock:
        queue=buckets.setdefault((route,origin),deque())
        now=time.monotonic()
        while queue and now-queue[0]>=60:
            queue.popleft()
        if len(queue)>=LIMITS[route]:
            return False
        queue.append(now)
        return True

API_PATHS = ("/status", "/speak", "/api/web-search")

ROOT = Path(__file__).resolve().parents[1]
HOST = "127.0.0.1:8765"
ORIGINS = {"http://" + HOST, "https://newaychallengeacademy.github.io"}
MODEL = "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice"
VOICES = ("Ryan", "Aiden", "Serena")
PREVIEW = "Hi, I’m Orbit."
guard = threading.Lock()

def load_reader():
    import torch, soundfile
    from qwen_tts import Qwen3TTSModel
    # Short autoregressive decoding steps can spend more time coordinating
    # a large CPU pool than computing. Keep explicit thread choices intact.
    if not any(k in os.environ for k in ("OMP_NUM_THREADS", "MKL_NUM_THREADS")):
        if torch.get_num_threads() > 4:
            torch.set_num_threads(4)
    # Leave the graphics adapter available to WebLLM.
    model = Qwen3TTSModel.from_pretrained(
        MODEL, device_map="cpu", dtype=torch.float32, attn_implementation="sdpa")
    def speak(text, speaker):
        with torch.inference_mode():
            waves, rate = model.generate_custom_voice(
                text=text, language="English", speaker=speaker, max_new_tokens=512)
        out = io.BytesIO()
        soundfile.write(out, waves[0], rate, format="WAV", subtype="PCM_16")
        return out.getvalue()
    return speak

class Reader(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kw):
        super().__init__(*args, directory=str(ROOT), **kw)
    def log_message(self,*args):
        pass
    def end_headers(self):
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("X-Frame-Options","DENY")
        self.send_header("Content-Security-Policy", """default-src 'none'; base-uri 'none'; script-src 'self' 'wasm-unsafe-eval' https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/ https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/ https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' blob: data:; connect-src 'self' blob: data: http://127.0.0.1:8765/status http://127.0.0.1:8765/speak http://127.0.0.1:8765/api/web-search https://www.wikidata.org/w/api.php https://api.dictionaryapi.dev/api/v2/entries/en/ https://cdn.jsdelivr.net/npm/ https://huggingface.co https://cdn-lfs.huggingface.co https://cdn-lfs-us-1.hf.co https://cas-bridge.xethub.hf.co https://us.aws.cdn.hf.co https://raw.githubusercontent.com/mlc-ai/ https://anrseb.gov.et https://www.anrseb.gov.et; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; frame-src 'none'; form-action 'self'; frame-ancestors 'none'""")
        self.send_header("Referrer-Policy","strict-origin-when-cross-origin")
        self.send_header("Permissions-Policy","camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), display-capture=()")
        super().end_headers()
    def approved(self):
        return self.headers.get("Host") == HOST and self.headers.get("Origin") in ORIGINS
    def response(self, status, kind="text/plain", data=b""):
        self.send_response(status)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(data)))
        if self.approved():
            self.send_header("Access-Control-Allow-Origin",self.headers["Origin"])
            self.send_header("Vary","Origin")
            self.send_header("Access-Control-Allow-Methods","POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers","Content-Type, X-Neway-CSRF")
            self.send_header("Access-Control-Allow-Private-Network","true")
        self.end_headers()
        if data:
            try: self.wfile.write(data)
            except (BrokenPipeError, ConnectionResetError): pass
    def do_OPTIONS(self):
        self.response(204 if self.approved() and self.path in API_PATHS else 403)
    def do_POST(self):
        if not self.approved(): return self.response(403)
        if self.headers.get_content_type() != "application/json": return self.response(415)
        if self.path not in API_PATHS: return self.response(404)
        if not permit(self.path,self.headers.get('Origin')): return self.response(429)
        if self.path!="/status" and not secrets.compare_digest(self.headers.get("X-Neway-CSRF","").encode(),TOKEN.encode()):
            return self.response(403)
        self.connection.settimeout(6)
        try:
            n = int(self.headers.get('Content-Length',0))
            if not 0 < n <= 2048: return self.response(413)
            data = json.loads(self.rfile.read(n))
            if not isinstance(data,dict): raise ValueError
        except (ValueError, RecursionError):
            return self.response(400)
        search = getattr(self.server, "search", None)
        voice = callable(getattr(self.server, "synthesize", None))
        if self.path == "/status":
            info = {"csrf":TOKEN,"search": bool(search and search.enabled),
                    "model": MODEL if voice else None, "voices": VOICES if voice else []}
            return self.response(200, "application/json", json.dumps(info).encode())
        if self.path == "/api/web-search":
            status, result = search.lookup(data) if search else (503, {})
            return self.response(status, "application/json", json.dumps(result).encode())
        if not voice:
            return self.response(503)
        text, speaker = data.get("text"), data.get("voice")
        if (not isinstance(text,str) or not 0 < len(text.strip()) <= 170
                or speaker not in VOICES or "<|" in text):
            return self.response(422)
        text = text.strip()
        # Reuse only fixed UI prompts for the same speaker, in process memory.
        # The reader never caches conversation audio or arbitrary study text.
        built_in = text in (PREVIEW, "Could you say that again?", "Could you give me the key term?",
                            "Yes, I can hear you.", "Hello!", "How can I help?", "Good morning!")
        previews = vars(self.server).setdefault("voice_previews", {})
        if built_in and (speaker, text) in previews:
            return self.response(200, "audio/wav", previews[speaker, text])
        if not guard.acquire(False): return self.response(429)
        try:
            audio = self.server.synthesize(text, speaker)
            if built_in:
                previews[speaker, text] = audio
        except Exception:
            return self.response(503)
        finally: guard.release()
        self.response(200,"audio/wav",audio)
    def send_head(self):
        if self.headers.get("Host") != HOST: return self.send_error(403)
        f = Path(self.translate_path(urlsplit(self.path).path)).resolve()
        if f == ROOT: f = ROOT / "index.html"
        if not f.is_relative_to(ROOT) or not f.is_file(): return self.send_error(404)
        if f not in (ROOT/"voice"/"Search.txt", ROOT/"voice"/"Setup.txt") and f.relative_to(ROOT).parts[0] not in ("index.html","games.html","source.html",
                "manifest.webmanifest","vendor","sw.js","audio","css","data","docs","fonts","images","js","pages","README.txt","neway-code.zip"):
            return self.send_error(404)
        return super().send_head()

if __name__=="__main__":
    import argparse, webbrowser
    from school_search import SchoolSearch
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--search-only", action="store_true", help="Run without Qwen3-TTS")
    args = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1",8765),Reader) as server, ThreadPoolExecutor(max_workers=1) as engine:
        server.search = SchoolSearch(ROOT)
        print("School search enabled." if server.search.enabled else "School search unavailable.")
        if not args.search_only:
            print("Loading Qwen3-TTS on CPU. The first run downloads the model.")
            # Keep model loading and all inference on one reusable thread.
            # Requests for search and status still run independently.
            synthesize = engine.submit(load_reader).result()
            server.synthesize = lambda text, speaker: engine.submit(synthesize, text, speaker).result()
        print("Open http://"+HOST+"/ to study. Press Ctrl+C to stop.")
        webbrowser.open("http://"+HOST+"/")
        try: server.serve_forever()
        except KeyboardInterrupt: pass

