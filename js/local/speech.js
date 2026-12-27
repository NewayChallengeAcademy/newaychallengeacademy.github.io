// No downloads at page load. The model, voice files and WASM are requested
// only after the listener selects the optional voice pack.
(() => {
  'use strict';
  const PACK = 'onnx-community/Kokoro-82M-ONNX';
  const ids = new Set(['af_heart','af_bella','af_sky','am_michael','am_adam','am_onyx']);
  const errorText = 'The voice pack could not start. Try again on a stable connection or use the device reader.';
  const modelFiles = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices/';
  const say = (fn, ...args) => { try { fn?.(...args); } catch {} };
  let tts;

  // The browser build caches model files in Cache Storage, and the voice
  // vectors in kokoro-voices. Prepare those six small files on the same click.
  async function cacheVoices(progress) {
    let cache;
    try { cache = await caches.open('kokoro-voices'); } catch { return; }
    let done = 0;
    for (const id of ids) {
      const url = modelFiles + id + '.bin';
      try {
        if (!(await cache.match(url))) {
          const r = await fetch(url, {credentials:'omit', referrerPolicy:'no-referrer'});
          if (!r.ok) continue;
          const buffer = await r.arrayBuffer();
          if (buffer.byteLength === 510 * 256 * 4) await cache.put(url, new Response(buffer));
        }
      } catch { /* Kokoro retries missing voice files on first use. */ }
      progress(.93 + .06 * ++done / ids.size, 'Preparing voices…');
    }
  }
  async function loadPack(progress) {
    progress(.01, 'Opening the voice library…');
    const {KokoroTTS} = await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js');
    progress(.03, 'Checking for a saved voice pack…');
    const model = await KokoroTTS.from_pretrained(PACK, {
      dtype:'q8', device:'wasm',
      progress_callback(event) {
        if (!event?.file?.endsWith('.onnx')) return;
        if (event.status === 'done') progress(.92, 'Starting the voice pack…');
        if (event.status === 'progress') {
          const ratio = event.total > 0 ? event.loaded / event.total : (event.progress || 0) / 100;
          if (Number.isFinite(ratio)) progress(.03 + .88 * Math.min(1, Math.max(0, ratio)), 'Loading Kokoro…');
        }
      }
    });
    if (typeof model?.generate !== 'function') throw new Error(errorText);
    await cacheVoices(progress);
    tts = model;
  }
  async function generate(text, voice, speed) {
    if (!tts || !ids.has(voice)) throw new Error('No matching reader');
    const clip = await tts.generate(text, {voice, speed});
    if (!clip?.audio?.length || !Number.isFinite(clip.sampling_rate) || clip.sampling_rate < 8000 || clip.sampling_rate > 96000) {
      throw new Error('Audio unavailable');
    }
    // Copy the output so a transfer never detaches the runtime's WASM memory.
    return {data:new Float32Array(clip.audio), rate:clip.sampling_rate};
  }

  // This file doubles as its own worker. A slow CPU does not block the page.
  if (typeof document === 'undefined') {
    self.onmessage = async ({data:{id, kind, text, voice, speed}}) => {
      try {
        if (kind === 'load') {
          await loadPack((fraction,label) => self.postMessage({id,fraction,label}));
          self.postMessage({id,ok:true});
        } else if (kind === 'generate') {
          const clip = await generate(text,voice,speed);
          self.postMessage({id,ok:true,clip}, [clip.data.buffer]);
        }
      } catch { self.postMessage({id,ok:false}); }
    };
    return;
  }
  const source = document.currentScript?.src;
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let worker, request = 0, ready = false, loading, active, context;
  let sequence = Promise.resolve();
  const pending = new Map();

  function release() {
    ready = false;
    worker?.terminate();
    worker = null;
    for (const task of pending.values()) task.reject(new Error(errorText));
    pending.clear();
  }
  function run(kind, options = {}, onProgress) {
    // Browsers often block workers on file:// URLs. Keep direct opening usable.
    if (!worker) return kind === 'load' ? loadPack(onProgress) : generate(options.text, options.voice, options.speed);
    return new Promise((resolve,reject) => {
      const id = ++request;
      pending.set(id, {resolve,reject,onProgress});
      try { worker.postMessage({id,kind,...options}); }
      catch (error) { pending.delete(id); reject(error); }
    });
  }
  function connect() {
    if (typeof Worker !== 'function' || !source || location.protocol === 'file:') return;
    try { worker = new Worker(source, {name:'Neway reader'}); } catch { return; }
    worker.onmessage = ({data}) => {
      const task = pending.get(data.id);
      if (!task) return;
      if (Number.isFinite(data.fraction)) return say(task.onProgress, data.fraction, data.label);
      pending.delete(data.id);
      if (data.ok) task.resolve(data.clip);
      else task.reject(new Error(errorText));
    };
    worker.onerror = worker.onmessageerror = release;
  }
  function bounded(job, milliseconds, message) {
    let timer;
    return Promise.race([job, new Promise((_,reject) => {
      timer = setTimeout(() => reject(new Error(message)), milliseconds);
    })]).finally(() => clearTimeout(timer));
  }
  function load(onProgress) {
    if (ready) {
      say(onProgress, 1, 'Voices ready');
      return Promise.resolve();
    }
    if (loading) return loading;
    if (!AudioEngine || typeof WebAssembly !== 'object') {
      return Promise.reject(new Error('Use your browser reader on this device.'));
    }
    let highest = 0, closed = false;
    function progress(p, label) {
      if (closed || !Number.isFinite(p) || p < highest) return;
      highest = Math.min(1, p);
      say(onProgress, highest, label);
    }
    connect();
    progress(0, 'Preparing the download…');
    loading = bounded(run('load', {}, progress), 300000, errorText).then(() => {
      ready = true;
      progress(1,'Voices ready');
    }).catch(() => {
      release();
      throw new Error(errorText);
    }).finally(() => { closed = true; loading = null; });
    return loading;
  }

  function splitText(text) {
    const lines = [];
    let rest = text.trim().replace(/\s+/gu,' ');
    while (rest.length > 165) {
      let end = 0;
      const part = rest.slice(0, 165);
      for (const match of part.matchAll(/[.!?።፧,;:]\s+/gu)) end = match.index + 1;
      if (end < 36) end = part.lastIndexOf(' ');
      if (end < 1) end = /[\uD800-\uDBFF]$/.test(part) ? 164 : 165;
      lines.push(rest.slice(0,end));
      rest = rest.slice(end).trimStart();
    }
    if (rest) lines.push(rest);
    return lines;
  }
  function finish(job, error) {
    if (active !== job) return;
    active = null;
    job.cancel?.();
    if (error) say(job.options.onerror, error);
    else say(job.options.onend);
  }
  function stop() { if (active) finish(active); }
  function started(job) {
    if (active === job && !job.playing) {
      job.playing = true;
      say(job.options.onstart);
    }
  }
  function language(text, requested) {
    if (/[\u1200-\u137F]/u.test(text)) return 'am-ET';
    const tag = String(requested || 'en').replace('_','-');
    return ({en:'en-US', am:'am-ET', om:'om-ET'})[tag.toLowerCase()] || tag;
  }
  function browserClip(job, text, lang) {
    return new Promise((resolve,reject) => {
      const synth = window.speechSynthesis;
      const unavailable = new Error('No reader is available for this language. Check your device voice settings.');
      if (!synth || !window.SpeechSynthesisUtterance) return reject(unavailable);
      const voice = new window.SpeechSynthesisUtterance(text);
      voice.lang = lang;
      voice.rate = job.speed;
      const code = lang.toLowerCase().split('-')[0];
      const selected = synth.getVoices?.().find(v => v.localService && v.lang.toLowerCase().split(/[-_]/)[0] === code);
      if (selected) voice.voice = selected;
      const timer = setTimeout(() => { clean(); synth.cancel(); reject(unavailable); }, 90000);
      function clean() {
        clearTimeout(timer);
        voice.onstart = voice.onend = voice.onerror = null;
        job.cancel = null;
        job.utterance = null;
      }
      job.utterance = voice;
      job.cancel = () => { clean(); synth.cancel(); resolve(); };
      voice.onstart = () => started(job);
      voice.onend = () => { clean(); resolve(); };
      voice.onerror = () => { clean(); reject(unavailable); };
      try { synth.speak(voice); } catch { clean(); reject(unavailable); }
    });
  }
  async function play(job, clip) {
    if (active !== job) return;
    if (context.state !== 'running') throw new Error('Audio suspended');
    const sound = context.createBuffer(1,clip.data.length,clip.rate);
    sound.getChannelData(0).set(clip.data);
    await new Promise((resolve,reject) => {
      const player = context.createBufferSource();
      player.buffer = sound;
      if(clip.speed && player.playbackRate)player.playbackRate.value=clip.speed;
      player.connect(context.destination);
      function done() {
        player.onended = null;
        job.cancel = null;
        player.disconnect();
        resolve();
      }
      job.cancel = () => { try { player.stop(); } catch {} done(); };
      player.onended = done;
      try { player.start(); started(job); }
      catch (error) { player.disconnect(); job.cancel = null; reject(error); }
    });
  }
  async function speak(text, options = {}) {
    stop();
    const chunks = splitText(String(text || ''));
    const speed = Math.max(.65,Math.min(1.5,Number(options.speed) || 1));
    const job = {options,speed,playing:false};
    active = job;
    const qwen=window.NewayQwen;
    let useQwen=qwen?.ready && /^en(?:-|_|$)/i.test(options.lang || 'en');
    let usePack = ready && ids.has(options.voice) && /^en(?:-|_|$)/i.test(options.lang || 'en');
    try {
      for (const chunk of chunks) {
        if (active !== job) return;
        const lang = language(chunk, options.lang);
        if (useQwen && /^en(?:-|_|$)/i.test(lang)) {
          try {
            if (!context || context.state === 'closed') context = new AudioEngine();
            job.cancel=()=>qwen.cancel();
            if(context.state!=='running')await bounded(context.resume(),3500,'Audio suspended');
            if(active!==job)return;
            const clip=await qwen.generate(chunk,context,speed);
            if(active!==job)return;
            await play(job,clip);
            continue;
          } catch {
            if(active!==job)return;
            qwen.disconnect();
            job.cancel=null;
            useQwen=false;
            say(options.onfallback, 'Qwen3-TTS unavailable. Switching reader.');
          }
        }
        if (usePack && /^en(?:-|_|$)/i.test(lang)) {
          try {
            if (!context || context.state === 'closed') context = new AudioEngine();
            if (context.state !== 'running') await bounded(context.resume(),3500,'Audio suspended');
            if (active !== job) return;
            // Only one inference is allowed at once, even after a quick stop and replay.
            const work = sequence.then(() => active === job
              ? run('generate', {text:chunk,voice:options.voice,speed}) : null);
            sequence = work.catch(() => {});
            const clip = await bounded(work, 60000, 'Voice generation timed out');
            if (active !== job) return;
            await play(job,clip);
            continue;
          } catch (error) {
            if (active !== job) return;
            if (error?.message === 'Voice generation timed out' && worker) {
              release();
              sequence = Promise.resolve();
            }
            usePack = false;
            say(options.onfallback, 'Using the device reader for this message.');
          }
        }
        if (active === job) await browserClip(job,chunk,lang);
      }
      finish(job);
    } catch (error) {
      finish(job, error instanceof Error ? error : new Error('The reader could not play this message.'));
    }
  }
  window.NewaySpeech = Object.freeze({load, speak, stop, get ready() { return ready; }});
  window.addEventListener('pagehide', stop);
})();
