// Download Kokoro on request. A previously activated voice can resume from
// Cache Storage. Never start a model download just because a new page opened.
(() => {
  'use strict';
  const PACK = 'onnx-community/Kokoro-82M-v1.0-ONNX';
  const ids = new Set(['af_heart','af_bella','af_sky','am_michael','am_adam','am_onyx']);
  const errorText = 'The voice pack could not start. Try again on a stable connection or use the device reader.';
  const modelFiles = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices/';
  const say = (fn, ...args) => { try { fn?.(...args); } catch {} };
  let tts, version=0;
  const packKey='kokoro-82m-v1-q8';
  const isPack=url=>url.includes('/'+PACK+'/')&&
    /\/onnx\/model_(?:quantized|q8)\.onnx(?:[?#]|$)/i.test(url);
  // Transformer builds can change their cache key or add a query string.
  async function storedModel(){
    try{
      const names=typeof caches.keys==='function'?await caches.keys():[];
      for(const name of new Set(['transformers-cache',...names.filter(n=>/transformers/i.test(n))])){
        const cache=await caches.open(name);
        const entry=(await cache.keys()).find(key=>isPack(key.url));
        if(entry)return {cache,entry};
      }
    }catch{}
    return null;
  }
  // The device copy has a stable name, independent of the runtime cache.
  // The file is a fixed, versioned public weight blob. No text is stored.
  function modelDB(action,blob){
    return new Promise((resolve,reject)=>{
      const open=indexedDB.open('neway-voice-cache-v1',1);
      open.onupgradeneeded=()=>open.result.createObjectStore('weights');
      open.onerror=open.onblocked=()=>reject(Error('Storage unavailable'));
      open.onsuccess=()=>{
        const db=open.result;
        try{
          const tx=db.transaction('weights',action==='put'?'readwrite':'readonly');
          const store=tx.objectStore('weights');
          const request=action==='put'?store.put(blob,packKey):action==='has'?store.count(packKey):store.get(packKey);
          tx.oncomplete=()=>resolve(request.result);
          tx.onabort=tx.onerror=()=>reject(Error('Storage unavailable'));
        }catch(error){reject(error)}finally{db.close()}
      };
    });
  }
  // Some private browsing profiles refuse large blobs in IndexedDB.
  // Use the browser's origin-private file area when available. It never
  // asks for access to the user's own documents.
  async function deviceFile(write){
    try{
      const root=await navigator.storage.getDirectory();
      const handle=await root.getFileHandle('neway-'+packKey+'.onnx',{create:!!write});
      if(write){
        const sink=await handle.createWritable();
        try{await sink.write(write);await sink.close()}
        catch(e){try{await sink.abort()}catch{}throw e}
      }
      const file=await handle.getFile();
      if(file.size>50000000&&file.size<=125000000)return file;
    }catch{}
    return null;
  }
  async function cached(){
    if(await storedModel())return true;
    if(await modelDB('has').catch(()=>false))return true;
    return !!(await deviceFile());
  }

  const modelURL='https://huggingface.co/'+PACK+'/resolve/main/onnx/model_quantized.onnx';
  // Fetch once on explicit request. Commit the actual bytes before announcing
  // that this reader can be re-opened. No reliance on the library writing a cache.
  async function getWeights(saved,progress){
    const own=await modelDB('get').catch(()=>null);
    if(own?.size>50000000)return own;
    const cachedEntry=await storedModel();
    if(cachedEntry){
      const response=await cachedEntry.cache.match(cachedEntry.entry);
      if(response?.ok)return response.blob();
    }
    const storedFile=await deviceFile();
    if(storedFile)return storedFile;
    if(saved)throw Error('Saved model missing');
    progress(.02,'Downloading the voice pack…');
    const result=await self.fetch(modelURL,{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!result.ok)throw Error('Voice download failed');
    let file;
    if(result.body?.getReader){
      const reader=result.body.getReader();
      const blocks=[];
      const total=Number(result.headers.get('Content-Length'))||92400000;
      let bytes=0;
      while(true){
        const {value,done}=await reader.read();
        if(done)break;
        bytes+=value.byteLength;
        if(bytes>125000000){await reader.cancel();throw Error('Unexpected model size')}
        blocks.push(value);
        progress(.02+.78*Math.min(1,bytes/total),'Downloading the voice pack…');
      }
      file=new Blob(blocks,{type:'application/octet-stream'});
    }else file=await result.blob();
    if(file.size<50000000||file.size>125000000)throw Error('Voice download incomplete');
    progress(.81,'Saving voices on this device…');
    if(!(await deviceFile(file))){
      await modelDB('put',file).catch(async()=>{
        try{
          const cache=await caches.open('transformers-cache');
          await cache.put(modelURL,new Response(file));
        }catch{}
      });
    }
    return file;
  }
  // Only the dedicated Kokoro worker consumes this model. All other network
  // requests, including tokenizer and voice vectors, keep their normal path.
  async function loadWorker(saved,progress){
    const original=self.fetch;
    const weights=await getWeights(saved,progress);
    self.fetch=(input,...args)=>{
      const url=String(input?.url||input);
      if(/\.onnx(?:[?#]|$)/i.test(url)){
        return Promise.resolve(new Response(weights,{headers:{'Content-Type':'application/octet-stream','Content-Length':String(weights.size)}}));
      }
      return original.call(self,input,...args);
    };
    try{
      await loadPack((n,label)=>progress(.82+.17*n,label),saved);
    }finally{self.fetch=original}
  }

  // The browser build caches model files in Cache Storage, and the voice
  // vectors in kokoro-voices. Prepare those six small files on the same click.
  async function cacheVoices(progress) {
    let cache;
    try { cache = await caches.open('kokoro-voices'); } catch { return; }
    let done = 0;
    async function prepare(id) {
      const url = modelFiles + id + '.bin';
      try {
        if (!(await cache.match(url))) {
          const r = await fetch(url, {credentials:'omit', referrerPolicy:'no-referrer'});
          if (r.ok) {
            const buffer = await r.arrayBuffer();
            if (buffer.byteLength === 510 * 256 * 4) await cache.put(url, new Response(buffer));
          }
        }
      } catch { /* Kokoro retries missing voice files on first use. */ }
      progress(.93 + .06 * ++done / ids.size, 'Preparing voices…');
    }
    // Two small batches avoid six consecutive network round trips on setup.
    const pending = [...ids];
    while (pending.length) await Promise.all(pending.splice(0,3).map(prepare));
  }
  async function loadPack(progress,saved=false) {
    const token=version;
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
    if(token!==version)throw new DOMException('Cancelled','AbortError');
    // Restoring a saved pack should never wait for unrelated speakers.
    if(!saved)await cacheVoices(progress);
    if(token!==version)throw new DOMException('Cancelled','AbortError');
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
    self.onmessage = async ({data:{id, kind, text, voice, speed, saved}}) => {
      try {
        if (kind === 'load') {
          await loadWorker(saved,(fraction,label) => self.postMessage({id,fraction,label}));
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
    version++;
    ready = false;
    loading=null;
    sequence=Promise.resolve();
    try { tts?.model?.dispose?.()?.catch?.(()=>{}); }catch{}
    tts=null;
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
    const owner=worker;
    worker.onerror = worker.onmessageerror = () => { if(worker===owner)release(); };
  }
  function bounded(job, milliseconds, message) {
    let timer;
    return Promise.race([job, new Promise((_,reject) => {
      timer = setTimeout(() => reject(new Error(message)), milliseconds);
    })]).finally(() => clearTimeout(timer));
  }
  function unload(){
    stop();release();
    if(context){ try{context.close()?.catch?.(()=>{});}catch{} context=null; }
  }
  function load(onProgress, saved=false) {
    if (ready) {
      say(onProgress, 1, 'Voices ready');
      return Promise.resolve();
    }
    if (loading) return loading;
    if (!AudioEngine || typeof WebAssembly !== 'object') {
      return Promise.reject(new Error('Use your browser reader on this device.'));
    }
    const token=version;
    let highest = 0, closed = false;
    function progress(p, label) {
      if (token!==version || closed || !Number.isFinite(p) || p < highest) return;
      highest = Math.min(1, p);
      say(onProgress, highest, label);
    }
    connect();
    if(saved && !worker)return Promise.resolve(false);
    progress(0, saved?'Opening saved voices…':'Preparing the download…');
    const task = bounded(run('load', {saved}, progress), 300000, errorText).then(() => {
      if(token!==version)throw Error('Cancelled');
      ready = true;
      progress(1,'Voices ready');
      return true;
    }).catch(() => {
      if(token!==version)throw new DOMException('Stopped','AbortError');
      release();
      throw new Error(errorText);
    }).finally(() => { closed = true; if(loading===task)loading = null; });
    loading=task;
    return loading;
  }

  function splitText(text) {
    const lines = [];
    let rest = text.trim().replace(/\s+/gu,' ');
    // Start with a short, audible phrase. Keep later sections longer for
    // natural phrasing and avoid breaking words just to fit the first clip.
    while (rest.length > (lines.length ? 165 : 40)) {
      const first = !lines.length;
      const limit = first ? 58 : 165;
      const part = rest.slice(0,limit+1);
      let end = 0;
      for (const match of part.matchAll(/[.!?።፧,;:]\s/gu)) {
        if(match.index+1<(first?14:36))continue;
        end = match.index+1;
        if(first)break;
      }
      if (first && rest.length<=64 && (!end || rest.length-end<12)) break;
      if (!end) end = part.lastIndexOf(' ');
      if (end < 1) {
        end = rest.indexOf(' ');
        if (end < 1 || end > 165) end = /[\uD800-\uDBFF]/.test(rest[164]) ? 164 : 165;
      }
      lines.push(rest.slice(0,end));
      rest = rest.slice(end).trimStart();
    }
    if (rest) lines.push(rest);
    return lines;
  }
  function finish(job, error) {
    if (active !== job) return;
    active = null;
    job.cancelRequest?.();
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
      const available=(synth.getVoices?.()||[]).filter(v=>v.localService && v.lang.toLowerCase().split(/[-_]/)[0]===code);
      const selected = available.find(v=>'local:'+v.lang+':'+(v.voiceURI||v.name)===job.options.device) || available[0];
      if(!selected)return reject(unavailable);
      voice.voice = selected;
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
      try {
        if (synth.paused) synth.resume();
        synth.speak(voice);
      } catch { clean(); reject(unavailable); }
    });
  }
  async function play(job, clip, onPlaying) {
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
      try {
        player.start();
        started(job);
        if(active===job)onPlaying();
      }
      catch (error) { player.disconnect(); job.cancel = null; reject(error); }
    });
  }
  // Keep at most one next clip in memory and never run two model jobs at
  // once. A speculative failure is handled when its turn to play arrives.
  async function prepare(job,text,engine) {
    const {options,speed}=job;
    if (!text || active!==job) return;
    try {
      if(engine==='qwen'){
        const qwen=window.NewayQwen;
        job.cancelRequest=()=>qwen.cancel();
        try { return {clip:await qwen.generate(text,context,speed)}; }
        finally {job.cancelRequest=null;}
      }
      const work = sequence.then(() => active === job
        ? run('generate',{text,voice:options.voice,speed}) : null);
      sequence = work.catch(() => {});
      return {clip:await bounded(work,60000,'Voice generation timed out')};
    } catch(error) {return {error};}
  }
  async function speak(text, options = {}) {
    stop();
    const chunks = splitText(String(text || ''));
    const speed = Math.max(.65,Math.min(1.5,Number(options.speed) || 1));
    const job = {options,speed,playing:false};
    active = job;
    const qwen=window.NewayQwen;
    const mode=options.engine;
    let useQwen=(!mode||mode==='qwen')&&qwen?.ready && /^en(?:-|_|$)/i.test(options.lang || 'en');
    let usePack = (!mode||mode==='kokoro') && ready && ids.has(options.voice) && /^en(?:-|_|$)/i.test(options.lang || 'en');
    try {
      if(options.strict && !useQwen && !usePack)throw Error('Connect this voice before previewing it.');
      let next;
      for (const [index,chunk] of chunks.entries()) {
        if (active !== job) return;
        const lang = language(chunk, options.lang);
        if ((useQwen || usePack) && /^en(?:-|_|$)/i.test(lang)) {
          const engine = useQwen ? 'qwen' : 'kokoro';
          try {
            if (!context || context.state === 'closed') context = new AudioEngine();
            if(context.state!=='running')await bounded(context.resume(),3500,'Audio suspended');
            if(active!==job)return;
            const prepared=await (next || prepare(job,chunk,engine));
            next=null;
            if(active!==job)return;
            if(!prepared?.clip)throw prepared?.error || Error('No speech');
            await play(job,prepared.clip,()=>{
              const following=chunks[index+1];
              if(following && /^en(?:-|_|$)/i.test(language(following,options.lang))){
                next=prepare(job,following,engine);
              }
            });
            continue;
          } catch (error) {
            if (active !== job) return;
            next=null;
            if(engine==='qwen'){
              qwen.disconnect();
              useQwen=false;
              if(options.strict)throw Error('Qwen3-TTS could not play. Check the local reader.');
              say(options.onfallback, 'Qwen3-TTS unavailable. Switching reader.');
            } else {
              if (error?.message === 'Voice generation timed out' && worker) release();
              usePack = false;
              if(options.strict)throw Error('Kokoro could not play this voice. Check your connection.');
              say(options.onfallback, 'Using the device reader for this message.');
            }
          }
        }
        if(options.strict)throw Error('This voice reads English only.');
        if (active === job) await browserClip(job,chunk,lang);
      }
      finish(job);
    } catch (error) {
      finish(job, error instanceof Error ? error : new Error('The reader could not play this message.'));
    }
  }
  window.NewaySpeech = Object.freeze({load, cached, unload, speak, stop, get ready() { return ready; }});
  window.addEventListener('pagehide', unload);
})();
