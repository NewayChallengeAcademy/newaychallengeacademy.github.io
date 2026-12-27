"""Optional on-device English reader. Run this file from the extracted Neway folder."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import io, json, threading

ROOT = Path(__file__).resolve().parents[1]
HOST = "127.0.0.1:8765"
ORIGINS = {"http://" + HOST, "https://abenezerlambebo6-boop.github.io"}
MODEL = "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice"
VOICES = ("Ryan", "Aiden", "Serena")
guard = threading.Lock()

def load_reader():
    import torch, soundfile
    from qwen_tts import Qwen3TTSModel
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
    def approved(self):
        return self.headers.get("Host") == HOST and self.headers.get("Origin") in ORIGINS
    def response(self, status, kind="text/plain", data=b""):
        self.send_response(status)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        if self.approved():
            self.send_header("Access-Control-Allow-Origin",self.headers["Origin"])
            self.send_header("Vary","Origin")
            self.send_header("Access-Control-Allow-Methods","POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers","Content-Type")
            self.send_header("Access-Control-Allow-Private-Network","true")
        self.end_headers()
        if data:
            try: self.wfile.write(data)
            except (BrokenPipeError, ConnectionResetError): pass
    def do_OPTIONS(self):
        self.response(204 if self.approved() and self.path in ("/status","/speak") else 403)
    def do_POST(self):
        if not self.approved(): return self.response(403)
        if self.headers.get_content_type() != "application/json": return self.response(415)
        if self.path not in ("/status","/speak"): return self.response(404)
        try:
            n = int(self.headers.get('Content-Length',0))
            if not 0 < n <= 2048: return self.response(413)
            data = json.loads(self.rfile.read(n))
            if not isinstance(data,dict): raise ValueError
        except (ValueError, RecursionError):
            return self.response(400)
        if self.path == "/status":
            return self.response(200,"application/json",json.dumps({"model":MODEL,"voices":VOICES}).encode())
        text, speaker = data.get("text"), data.get("voice")
        if (not isinstance(text,str) or not 0 < len(text.strip()) <= 170
                or speaker not in VOICES or "<|" in text):
            return self.response(422)
        if not guard.acquire(False): return self.response(429)
        try:
            audio = self.server.synthesize(text.strip(),speaker)
        except Exception:
            return self.response(503)
        finally: guard.release()
        self.response(200,"audio/wav",audio)
    def send_head(self):
        if self.headers.get("Host") != HOST: return self.send_error(403)
        f = Path(self.translate_path(urlsplit(self.path).path)).resolve()
        if f == ROOT: f = ROOT / "index.html"
        if not f.is_relative_to(ROOT) or not f.is_file(): return self.send_error(404)
        if f.relative_to(ROOT).parts[0] not in ("index.html","games.html","source.html",
                "audio","css","data","docs","fonts","images","js","pages","README.txt"):
            return self.send_error(404)
        return super().send_head()

if __name__=="__main__":
    import webbrowser
    with ThreadingHTTPServer(("127.0.0.1",8765),Reader) as server:
        print("Loading Qwen3-TTS on CPU. The first run downloads the model.")
        server.synthesize = load_reader()
        print("Open http://"+HOST+"/ then choose AI & voice and Connect. Press Ctrl+C to stop.")
        webbrowser.open("http://"+HOST+"/")
        try: server.serve_forever()
        except KeyboardInterrupt: pass

