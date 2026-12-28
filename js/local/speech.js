// AI & voice decides when a download is allowed. Always inspect the actual
// device copy before fetching weights, regardless of stored preferences.
(() => {
  'use strict';
  const PACK = 'onnx-community/Kokoro-82M-v1.0-ONNX';
  const ids = new Set(['af_heart','af_bella','af_sky','am_michael','am_adam','am_onyx']);
  const errorText = 'The voice pack could not start. Check your connection and reopen AI & voice.';
  const modelFiles = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices/';
  const say = (fn, ...args) => { try { fn?.(...args); } catch {} };
  let tts, version=0;
  const packKey='kokoro-82m-v1-q8';
  const isPack=url=>url.includes('/'+PACK+'/')&&
    /\/onnx\/model_(?:quantized|q8)\.onnx(?:[?#]|$)/i.test(url);
  // The q8 model is about 92.4 MB. Do not accept a placeholder, failed
  // download or a zero-byte file left behind by interrupted navigation.
  const usableSize=n=>n>=91000000 && n<=96000000;
  // Transformer builds can change their cache key or add a query string.
  async function storedModel(){
    try{
      const names=typeof caches.keys==='function'?await caches.keys():[];
      for(const name of new Set(['transformers-cache',...names.filter(n=>/transformers/i.test(n))])){
        const cache=await caches.open(name);
        for(const entry of await cache.keys()){
          if(!isPack(entry.url))continue;
          const response=await cache.match(entry);
          if(!response?.ok)continue;
          const declared=Number(response.headers?.get('Content-Length'));
          if(declared && !usableSize(declared))continue;
          const file=await response.blob();
          if(usableSize(file.size))return file;
        }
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
          const request=action==='put'?store.put(blob,packKey):store.get(packKey);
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
      if(usableSize(file.size))return file;
    }catch{}
    return null;
  }
  async function existingWeights(){
    const stored=await deviceFile();
    if(stored)return stored;
    const own=await modelDB('get').catch(()=>null);
    if(usableSize(own?.size))return own;
    return storedModel();
  }
  async function cached(){return !!(await existingWeights())}

  const modelURL='https://huggingface.co/'+PACK+'/resolve/main/onnx/model_quantized.onnx';
  async function getWeights(saved,progress){
    const stored=await existingWeights();
    if(stored)return stored;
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
    if(!usableSize(file.size))throw Error('Voice download incomplete');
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
    // Tabs share the origin's lock. A second tab checks storage again
    // after the first finishes, without holding a lock during inference.
    const open=()=>getWeights(saved,progress);
    const weights=self.navigator?.locks?.request ?
      await self.navigator.locks.request('neway-kokoro-q8',open):await open();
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
    // A saved pack can start speaking before unrelated voices have been checked.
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
    discard();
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
      return Promise.reject(new Error('This browser cannot run the Kokoro voice pack.'));
    }
    const token=version;
    let highest = 0, closed = false;
    function progress(p, label) {
      if (token!==version || closed || !Number.isFinite(p) || p < highest) return;
      highest = Math.min(1, p);
      say(onProgress, highest, label);
    }
    connect();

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

  const quick=window.OrbitQuick;
  const isQuick=(engine)=>engine==='quick' && !!quick?.available;
  const splitFor=(text,live,engine)=>isQuick(engine)?quick.split(text,live):splitText(text,live);
  const sample = 'Hi, I’m Orbit.';
  function splitText(text, live=false) {
    const lines=[];
    let rest=text.trim().replace(/\s+/gu,' ');
    // Synthesis takes about as much work as the *spoken duration*. Let the
    // first breath play while a small next phrase is built on the same CPU.
    while(rest){
      const first=!lines.length;
      // Keep short sentences in one breath, including their last words.
      // Longer answers still start playing before the full reply is built.
      if(live){
        const end=rest.match(/^.{1,43}?[.!?።፧](?=\s|$)/u)?.[0];
        if(end){lines.push(end);rest=rest.slice(end.length).trimStart();continue}
        if(rest.length<=(first?44:55)){lines.push(rest);break}
      }
      const limit=live ? (first ? 27 : 43) : (first ? 31 : 74);
      const part=rest.slice(0,limit+1);
      let cut=0;
      for(const m of part.matchAll(/[.!?።፧,;:]\s/gu)){
        if(m.index+1<(live?(first?5:14):(first?9:26)))continue;
        cut=m.index+1;
        if(first)break;
      }
      if(rest.length<=limit && (live||!first||!cut||rest.length-cut<10)){lines.push(rest);break}
      if(!cut){
        cut=part.lastIndexOf(' ');
        // Prefer a breath before a short linking word, e.g. “Gravity is
        // the attraction” rather than pausing immediately after “the”.
        if(live && cut>9){
          const link=part.slice(0,cut).match(/\s(?:a|an|the|or|to|of|and|with|for|by|in|at|on|from|that|as)$/i);
          if(link && link.index>=9)cut=link.index;
        }
      }
      if(cut<1){
        // A long word takes priority over the soft phrase limit, but even
        // pasted page identifiers must stay below the local service limit.
        cut=rest.indexOf(' ');
        if(cut<1||cut>100)cut=Math.min(100,rest.length);
        if(/[\uD800-\uDBFF]/.test(rest[cut-1])&&cut>1)cut--;
      }
      lines.push(rest.slice(0,cut));
      rest=rest.slice(cut).trimStart();
    }
    return lines;
  }

  // No audio or text cache on disk. The only reusable Live phrases are
  // these built-in interface lines, never a student's questions or answers.
  const promptLines=new Set(['Hello!', 'Hi!', 'Hey!', 'How can I help?', 'Good morning!',
    'Good afternoon!', 'Good evening!', 'How’s your day starting?', 'How’s your day going?',
    'I’m chatting with you.', 'What are you up to?', 'Yes, I can hear you.', 'You’re welcome!',
    'Could you give me the key term?', 'Could you say that again?', 'I couldn’t verify that.',
    'Which subject is it?', 'I’m offline.', 'Could you reconnect?', 'Which school topic should I look up?']);
  // At most 12 MiB, cleared on chat close, voice change, unload or page exit.
  const clips=new Map(), inFlight=new Map();
  let bytes=0, epoch=0, lead=null;
  // A single pending Live turn may use the quiet period for its first
  // phrase. No keys, transcript, shared replay cache or server requests.
  let staged=null, stageQueued=false, stock=null;
  const retryLine='Could you say that again?';
  // Only this fixed UI prompt can survive a Live turn. It never comes
  // from dictation, history or the model. Keep one voice and rate in RAM.
  function primeReply(options={}){
    if(isQuick(options.engine))return quick.warm();
    if(options.engine!=='kokoro'||!ready||!worker||!ids.has(options.voice)||document.hidden)return;
    const speed=rateOf(options);
    if(stock?.options.voice===options.voice && stock.speed===speed)return stock.head;
    if(active||staged)return;
    const job=stock={options,speed,live:true};
    job.head=prepare(job,retryLine,'kokoro');
    job.head.then(result=>{if(stock===job&&!result?.clip)stock=null});
    return job.head;
  }
  function dropLive(){staged=null}
  function discard() {
    dropLive();
    stock=null;
    epoch++;
    clips.clear(); inFlight.clear();
    bytes=0; lead=null;
  }
  function storeClip(key,clip){
    if(!clip?.data?.byteLength || clip.data.byteLength>12*1024*1024)return;
    if(clips.has(key))bytes-=clips.get(key).data.byteLength;
    clips.set(key,clip);bytes+=clip.data.byteLength;
    while(bytes>12*1024*1024 || clips.size>36){
      const oldest=clips.keys().next().value;
      bytes-=clips.get(oldest).data.byteLength;
      clips.delete(oldest);
    }
  }
  const rateOf=options=>Math.max(.65,Math.min(1.5,Number(options.speed)||1));
  function voiceKey(engine,opts,speed,phrase){
    const voice=engine==='qwen'?window.NewayQwen?.voice:opts.voice;
    return JSON.stringify([engine,voice,speed,phrase]);
  }
  // Warm only a single short opening, never an entire answer or restored history.
  // Ordinary Qwen answers stay in the tab until the user requests speech.
  function prime(text,options={}){
    const {engine,voice}=options;
    if(active||!text||typeof text!=='string'||document.hidden||/[ሀ-፿]/u.test(text)||
       !/^en(?:-|_|$)/i.test(options.lang||'en'))return;
    if(engine==='kokoro'){
      if(!ready||!ids.has(voice)||!worker)return;
    }else if(!isQuick(engine)&&(engine!=='qwen'||text!==sample||!window.NewayQwen?.ready))return;
    const first=splitFor(text,false,engine)[0];
    if(!first)return;
    const job={options:{...options,reuse:true},speed:rateOf(options),warm:true};
    lead=job;
    return prepare(job,first,engine);
  }
  function stageLive(text,options={}){
    const {engine,voice}=options;
    if((!isQuick(engine)&&(engine!=='kokoro'||!worker||!ready||!ids.has(voice)))||active||document.hidden||
      typeof text!=='string'||!text.trim()||/[ሀ-፿]/u.test(text)||!/^en(?:-|_|$)/i.test(options.lang||'en')){
      dropLive();return false;
    }
    const first=splitFor(text,true,engine)[0], speed=rateOf(options);
    if(!isQuick(engine)&&first===retryLine){
      dropLive();
      return !!primeReply(options);
    }
    if(staged?.first===first && staged.options.engine===engine && staged.speed===speed && staged.options.voice===voice)return true;
    staged={options:{engine,voice},speed,first,live:true};
    if(isQuick(engine)){
      const job=staged;
      job.head=prepare(job,first,engine);
      job.head.then(result=>{if(staged===job&&!result?.clip)dropLive()});
      return true;
    }
    // While synthesis is occupied, replace the pending target in place.
    // Once the worker is free, only the most recent target may start.
    if(!stageQueued){
      stageQueued=true;
      sequence.then(()=>{
        stageQueued=false;
        const job=staged;
        if(!job||job.head||active||document.hidden||!ready||!worker)return;
        job.head=prepare(job,job.first,'kokoro');
        job.head.then(result=>{if(staged===job&&!result?.clip)dropLive()});
      });
    }
    return true;
  }
  function finish(job, error) {
    if (active !== job) return;
    active = null;
    job.cancelRequest?.();
    job.cancel?.();
    if (error) say(job.options.onerror, error);
    else say(job.options.onend);
  }
  function stop() { dropLive(); if (active) finish(active); }
  function started(job) {
    if (active === job && !job.playing) {
      job.playing = true;
      say(job.options.onstart);
    }
  }
  function output(){
    if (!AudioEngine) throw new Error('Audio playback is unavailable.');
    if (!context || context.state === 'closed') context = new AudioEngine();
    return context;
  }
  // Call from the Enter or Start tap. Mobile browsers may decline an audio
  // context created for the first time after a download or recognition event.
  function unlock(){
    try {
      const ctx = output();
      const resumed = ctx.state === 'running' ? Promise.resolve() : ctx.resume();
      const source = ctx.createBufferSource();
      source.buffer = ctx.createBuffer(1,1,ctx.sampleRate);
      source.connect(ctx.destination);
      source.onended = () => source.disconnect();
      source.start();
      return Promise.resolve(resumed).then(()=>ctx.state==='running',()=>false);
    } catch { return Promise.resolve(false); }
  }
  // Follow the actual playback clock, including Qwen's playback-rate setting.
  // Sample a 32 ms window of the existing mono buffer, never the next clip
  // being synthesized. No analyser, second audio stream or stored waveform.
  function trackLevel(ctx,clip,speed,onlevel) {
    const start=ctx.currentTime, samples=clip.data, span=Math.ceil(.032*clip.rate);
    let frame, last=-Infinity, stopped=false;
    function tick(time) {
      if(stopped)return;
      if(time-last>=30){
        last=time;
        const offset=Math.max(0, Math.floor((ctx.currentTime-start)*clip.rate*speed));
        const end=Math.min(samples.length,offset+span);
        let power=0;
        for(let i=offset;i<end;i++)power+=samples[i]*samples[i];
        const rms=ctx.state==='running' && end>offset ? Math.sqrt(power/(end-offset)) : 0;
        say(onlevel,rms>.001 ? Math.min(1,Math.sqrt(rms*5)) : 0);
      }
      if(!stopped)frame=window.requestAnimationFrame(tick);
    }
    frame=window.requestAnimationFrame(tick);
    return ()=>{
      stopped=true;
      window.cancelAnimationFrame(frame);
      say(onlevel,0);
    };
  }
  // Check the samples that will actually reach the listener. Keep a small
  // margin before the first sound so soft consonants remain intact.
  function firstSound(data,quick=false){
    if(quick){
      // A codec may add a very faint pre-echo before the first phoneme.
      // Keep it out of the caption clock without clipping consonants.
      for(let i=0;i<data.length;i++)if(Math.abs(data[i])>.007)return i;
    }
    for(let i=0;i<data.length;i++)if(Math.abs(data[i])>.0008)return i;
    return -1;
  }
  function atSpeaker(ctx, target, callback){
    let frame, cancelled=false;
    function tick(){
      if(cancelled)return;
      let position;
      try{position=ctx.getOutputTimestamp?.().contextTime}catch{}
      const delay=(ctx.baseLatency||0)+(ctx.outputLatency||0);
      if(!Number.isFinite(position)||ctx.currentTime-position>Math.max(.65,delay+.25))
        position=ctx.currentTime-delay;
      if(ctx.state==='running' && position>=target){callback();return}
      frame=window.requestAnimationFrame(tick);
    }
    tick();
    return ()=>{cancelled=true;if(frame!=null)window.cancelAnimationFrame?.(frame)};
  }
  async function play(job, clip, phrase, final, onPlaying) {
    if (active !== job) return;
    if (context.state !== 'running') throw new Error('Audio suspended');
    const timed=typeof job.options.onphrase==='function' && Number.isFinite(context.currentTime) && window.requestAnimationFrame;
    let lead=0;
    if(timed||isQuick(job.options.engine)){
      const first=firstSound(clip.data,isQuick(job.options.engine));
      if(first<0)throw Error('The voice returned silent audio. Please try again.');
      const trim=Math.max(0,first-Math.ceil((isQuick(job.options.engine)?.025:.010)*clip.rate));
      if(trim)clip={...clip,data:clip.data.subarray(trim)};
      lead=first-trim;
    }
    const sound = context.createBuffer(1,clip.data.length,clip.rate);
    sound.getChannelData(0).set(clip.data);
    await new Promise((resolve,reject) => {
      const player = context.createBufferSource();
      let stopMeter, stopCaption, stopTail, tailLimit, ended=false;
      player.buffer = sound;
      if(clip.speed && player.playbackRate)player.playbackRate.value=clip.speed;
      player.connect(context.destination);
      function done() {
        if(ended)return;
        ended=true;
        clearTimeout(tailLimit);
        stopTail?.();
        player.onended = null;
        job.cancel = null;
        stopMeter?.();stopCaption?.();
        player.disconnect();
        resolve();
      }
      job.cancel = () => { try { player.stop(); } catch {} done(); };
      player.onended = done;
      try {
        const rate=player.playbackRate?.value || 1;
        const start=context.currentTime;
        // onended is the render thread's clock. Do not reopen the mic
        // or clear the final caption while the last word is in the speaker.
        if(timed && final)player.onended=()=>{
          if(ended)return;
          tailLimit=setTimeout(done,Math.max(1500,1000*((context.outputLatency||0)+(context.baseLatency||0)) + 300));
          stopTail=atSpeaker(context,start+clip.data.length/clip.rate/rate,done);
        };
        player.start();
        if(typeof job.options.onlevel==='function' && window.requestAnimationFrame && window.cancelAnimationFrame) {
          stopMeter=trackLevel(context,clip,rate,job.options.onlevel);
        }
        const announce=()=>{
          if(active!==job)return;
          started(job);
          if(active===job)say(job.options.onphrase,phrase,1000*(clip.data.length-lead)/clip.rate/rate);
        };
        if(timed)stopCaption=atSpeaker(context,start+lead/clip.rate/rate,announce);
        else announce();
        // Synthesize the next phrase even while the output device buffers.
        if(active===job)onPlaying();
      }
      catch (error) { player.onended=null; stopMeter?.(); stopCaption?.(); player.disconnect(); job.cancel = null; reject(error); }
    });
  }
  // Cache hits bypass the inference queue, including when a previous
  // stop left an ONNX operation in progress. Claim matching in-flight work
  // instead of starting the same first phrase a second time.
  async function prepare(job,text,engine) {
    if(!text || (job!==active && job!==lead && job!==staged && job!==stock))return;
    const {options,speed}=job;
    const reuse=job.live ? promptLines.has(text) : (options.reuse===true || text===sample);
    const key=reuse?(job.live?'prompt:':'')+voiceKey(engine,options,speed,text):null;
    if(key&&clips.has(key)){
      const clip=clips.get(key);
      clips.delete(key);clips.set(key,clip);
      return {clip};
    }
    const existing=key && inFlight.get(key);
    if(existing){
      existing.owner=job;
      if(!job.warm&&existing.abort)job.cancelRequest=existing.abort;
      return existing.work;
    }
    const entry={owner:job};
    const startedEpoch=epoch;
    const valid=()=>entry.owner===active || entry.owner===lead || entry.owner===staged || entry.owner===stock;
    async function synthesize(){
      try{
        let clip;
        if(isQuick(engine)){
          clip=await quick.generate(text,speed,valid);
        }else if(engine==='qwen'){
          const qwen=window.NewayQwen;
          entry.abort=()=>{
            if(inFlight.get(key)===entry)inFlight.delete(key);
            entry.cancelled=true;
            qwen.cancel();
          };
          job.cancelRequest=entry.abort;
          clip=await qwen.generate(text,output(),speed);
        }else{
          // Discard obsolete work before it starts. Never run two Kokoro
          // generations at once or queue more than one lookahead phrase.
          const task=sequence.then(()=>{
            if(!valid())return null;
            return bounded(run('generate',{text,voice:options.voice,speed}),60000,'Voice generation timed out');
          });
          sequence=task.catch(()=>{});
          clip=await task;
        }
        if(clip && key && startedEpoch===epoch && !entry.cancelled)storeClip(key,clip);
        return {clip};
      }catch(error){return {error}}
      finally{
        if(key && inFlight.get(key)===entry)inFlight.delete(key);
        if(entry.abort && entry.owner.cancelRequest===entry.abort)entry.owner.cancelRequest=null;
      }
    }
    if(key)inFlight.set(key,entry);
    entry.work=synthesize();
    return entry.work;
  }
  // Every request is bound to the selected model. Errors end that request
  // without handing any text to a different voice or to an OS speech service.
  async function speak(text, options = {}) {
    if(!options.welcome && typeof Event==='function')window.dispatchEvent?.(new Event('neway:stop-welcome'));
    const live=!!(options.onlevel||options.onphrase);
    const chunks=splitFor(String(text || ''), live,options.engine);
    const speed=rateOf(options);
    const instant=live&&options.engine==='kokoro'&&chunks[0]===retryLine&&
      stock&&stock.speed===speed&&stock.options.voice===options.voice ? stock.head:null;
    const candidate=live&&staged?.head&&staged.options.engine===options.engine&&
      staged.first===chunks[0]&&staged.speed===speed&&staged.options.voice===options.voice ? staged : null;
    stop();
    lead=null;
    // Transfer ownership so an in-flight first phrase can finish once.
    const job = Object.assign(candidate||{}, {options,speed,playing:false,live});
    active = job;
    const engine=options.engine, qwen=window.NewayQwen;
    try {
      if(!chunks.length)throw Error('There is nothing to read.');
      if(!/^en(?:-|_|$)/i.test(options.lang || 'en') || /[ሀ-፿]/u.test(text))
        throw Error('The downloaded voices read English only.');
      const available=engine==='qwen' ? qwen?.ready :
        isQuick(engine)||(engine==='kokoro' && ready && ids.has(options.voice));
      if(!available)throw Error('Choose a downloaded voice in AI & voice.');
      const ctx=output();
      if(ctx.state!=='running')await bounded(ctx.resume(),3500,'Audio suspended');
      let next=instant||job.head;
      delete job.head;
      delete job.first;
      for(const [index,chunk] of chunks.entries()){
        if(active!==job)return;
        let prepared=await (next || prepare(job,chunk,engine));
        if(instant && next===instant && !prepared?.clip && active===job)prepared=await prepare(job,chunk,engine);
        next=null;
        if(active!==job)return;
        if(!prepared?.clip){
          if(engine==='qwen' && prepared?.error?.name!=='ReaderBusyError')qwen.disconnect();
          if(prepared?.error?.message==='Voice generation timed out' && worker)release();
          throw prepared?.error || Error('The selected voice did not produce audio.');
        }
        await play(job,prepared.clip,chunk,index===chunks.length-1,()=>{
          if(active===job && chunks[index+1])next=prepare(job,chunks[index+1],engine);
        });
      }
      finish(job);
    } catch(error) {
      finish(job,error instanceof Error ? error : new Error('The selected voice could not play this message.'));
    }
  }
  window.NewaySpeech = Object.freeze({load, cached, unload, speak, stop, unlock, prime, primeReply, discard, stageLive, dropLive, get ready() { return ready; }});
  window.addEventListener('pagehide', unload);
})();
