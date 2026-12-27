// Offline printed text reader. Sibling classic scripts also load from an
// extracted folder. No network request, API token, or remote worker is used.
(() => {
  'use strict';
  const base = document.currentScript.src;
  const files = window.newayOCRFiles = Object.create(null);
  let loading;

  function load(name) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL(name + '.js', base).href;
      script.onload = () => { script.remove(); resolve(); };
      script.onerror = () => {
        script.remove();
        reject(new Error('Keep all the files in the js/ocr folder together.'));
      };
      document.head.append(script);
    });
  }
  function ready() {
    if (!loading) {
      loading = Promise.all(['engine','wasm1','english1','english2'].map(load)).then(() => {
        if (!files.factory || !files.wasm1 || !files.english1 || !files.english2)
          throw new Error('The offline text reader is incomplete.');
      }).catch(error => { loading = null; throw error; });
    }
    return loading;
  }
  // This function is self-contained to allow the same implementation to run
  // in a short-lived worker and on devices that disable local workers.
  async function recognize(factory, data, notify) {
    const unpack = async encoded => {
      const raw = atob(encoded), bytes = new Uint8Array(raw.length);
      for (let i = 0; i < bytes.length; i++) bytes[i] = raw.charCodeAt(i);
      const decoded = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return new Uint8Array(await new Response(decoded).arrayBuffer());
    };
    const [wasmBinary, language] = await Promise.all([unpack(data.wasm), unpack(data.english)]);
    notify(0.28);
    const engine = await factory()({
      wasmBinary,
      TesseractProgress: ratio => notify(0.48 + 0.5 * Math.min(1,Math.max(0,(ratio - 30) / 70))),
      printErr() {} // Camera and notebook content should never appear in logs.
    });
    engine.FS.writeFile('/eng.traineddata', language);
    engine.FS.writeFile('/input', new Uint8Array(data.image));
    const api = new engine.TessBaseAPI();
    try {
      if (api.Init(null, 'eng', 1) !== 0) throw new Error('The local English model could not load.');
      api.SetPageSegMode(6); // One cropped block, including single-line homework.
      if (api.SetImageFile(1, 0) !== 0) throw new Error('The image could not be read.');
      api.SetSourceResolution(300);
      notify(0.48);
      if (api.Recognize(null) !== 0) throw new Error('Crop closer to the printed text.');
      return api.GetUTF8Text().replace(/\r\n?/g,'\n').trim();
    } finally {
      api.End();
      engine.destroy(api);
      engine.FS.unlink('/input');
      engine.FS.unlink('/eng.traineddata');
    }
  }

  function read(canvas, { signal, onProgress } = {}) {
    return new Promise((resolve, reject) => {
      if (typeof WebAssembly === 'undefined' || typeof DecompressionStream === 'undefined') {
        reject(new Error('Use a current browser to read printed text locally.'));
        return;
      }
      if (!canvas?.width || !canvas.height || typeof canvas.toBlob !== 'function' ||
          canvas.width * canvas.height > 12000000 || Math.max(canvas.width,canvas.height) > 6400) {
        reject(new Error('Choose a smaller crop with a clear block of text.'));
        return;
      }
      let done = false, worker, url, fallback = false;
      const timer = setTimeout(() => finish(new Error('Reading took too long. Try a smaller crop.')), 85000);
      function release() {
        if (worker) { worker.terminate(); worker = null; }
        if (url) { URL.revokeObjectURL(url); url = null; }
      }
      function progress(fraction) {
        if (!done && typeof onProgress === 'function') {
          try { onProgress(fraction); } catch { /* Optional UI only. */ }
        }
      }
      function finish(error, value) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        signal?.removeEventListener('abort', abort);
        release();
        if (error) reject(error);
        else resolve(value);
      }
      function abort() { finish(new DOMException('Reading cancelled.', 'AbortError')); }
      if (signal?.aborted) return abort();
      signal?.addEventListener('abort', abort, { once: true });
      progress(0.02);
      const picture = new Promise((ok, bad) => canvas.toBlob(blob => {
        if (blob) ok(blob.arrayBuffer()); else bad(new Error('Could not read this photo.'));
      }, 'image/png'));
      Promise.all([picture, ready()]).then(([image]) => {
        if (done) return;
        progress(0.12);
        const payload = { image, english: files.english1 + files.english2, wasm: files.wasm1 };
        const local = () => {
          if (done || fallback) return;
          fallback = true;
          release();
          recognize(files.factory, payload, progress).then(result => {
            progress(1);
            finish(null, result);
          }, error => finish(error));
        };
        try {
          const code = 'const factory=' + files.factory.toString() +
            '; const recognize=' + recognize.toString() + ';' +
            'self.onmessage = ({data}) => recognize(factory, data, value => self.postMessage({value}))' +
            '.then(text=>self.postMessage({text}),error=>self.postMessage({error:error.message}));';
          url = URL.createObjectURL(new Blob([code], { type:'text/javascript' }));
          worker = new Worker(url);
          worker.onerror = event => { event.preventDefault(); local(); };
          worker.onmessageerror = local;
          worker.onmessage = ({data}) => {
            if (done || fallback) return;
            if (typeof data.value === 'number') return progress(data.value);
            if (typeof data.text !== 'string') return finish(new Error(data.error || 'Try a closer crop.'));
            progress(1);
            finish(null, data.text);
          };
          worker.postMessage(payload);
        } catch { local(); }
      }).catch(error => finish(error));
    });
  }
  window.NewayOCR = Object.freeze({read});
})();
