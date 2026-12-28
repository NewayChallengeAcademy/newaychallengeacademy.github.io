// Optional English dictation for browsers without a native on-device speech pack.
// prepare() fetches only fixed public assets or reuses their cache. Only
// start() can open the microphone. Raw samples stay in memory on this device.
(() => {
  'use strict';
  // The same file is a same-origin AudioWorklet module on HTTPS. Batch the
  // samples so the UI thread handles about 50 events/second, not 350.
  if (typeof registerProcessor === 'function' && typeof window === 'undefined') {
    registerProcessor('neway-mono', class extends AudioWorkletProcessor {
      constructor() {
        super();
        this.chunk = new Float32Array(Math.round(sampleRate / 50));
        this.n = 0;
      }
      process(inputs) {
        const channel = inputs[0]?.[0];
        if (channel) for (let i=0; i<channel.length; ++i) {
          this.chunk[this.n++] = channel[i];
          if (this.n===this.chunk.length) {
            this.port.postMessage(this.chunk);
            this.n=0;
          }
        }
        return true; // No output. Never echo microphone input to the speakers.
      }
    });
    return;
  }
  if (window.NewayLiveASR) return;
  const moduleURL = document.currentScript?.src;
  const Audio = window.AudioContext || window.webkitAudioContext;
  const supported = Boolean(window.isSecureContext && Audio && navigator.mediaDevices?.getUserMedia &&
    window.Worker && window.WebAssembly && URL.createObjectURL);
  const setupError = 'Could not load English dictation. Check your connection and try again.';
  let ready=false, worker, loading, cancelLoad, serial=0;
  // Inspect the pinned model in the same cache used by Transformers.js.
  // Settings and page visits alone never count as proof of a saved pack.
  const revision='a6da1241cd305dcd64eab1edbd615f2bb9aabb95';
  async function cached(){
    try{
      const cache=await caches.open('transformers-cache');
      const prefix='/onnx-community/moonshine-tiny-ONNX/resolve/'+revision+'/onnx/';
      let encoder=false,decoder=false;
      for(const key of await cache.keys()){
        if(!key.url.includes(prefix))continue;
        if(!/\/(?:encoder_model|decoder_model_merged)_quantized\.onnx(?:[?#]|$)/.test(key.url))continue;
        const response=await cache.match(key);
        if(!response?.ok)continue;
        const size=Number(response.headers?.get('Content-Length'))||(await response.blob()).size;
        if(key.url.includes('/encoder_model_'))encoder=size>7000000;
        else decoder=size>18000000;
      }
      return encoder&&decoder;
    }catch{return false}
  }
  const listeners=new Set(), jobs=new Map();

  async function decodeWorker(revision) {
    try {
      const {pipeline,env} = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js');
      env.allowLocalModels=false;
      env.backends.onnx.wasm.numThreads=1;
      env.backends.onnx.wasm.proxy=false;
      const loaded = new Map();
      const loadModel = () => pipeline('automatic-speech-recognition','onnx-community/moonshine-tiny-ONNX',{
        revision,
        device:'wasm', dtype:'q8',
        progress_callback(e) {
          if (!e.file?.endsWith('.onnx') || !Number.isFinite(e.loaded)) return;
          loaded.set(e.file,e.loaded);
          const bytes = [...loaded.values()].reduce((a,b)=>a+b,0);
          self.postMessage({progress:Math.min(.94, .06+.88*bytes/28140000)});
        }
      });
      // Serialize cold starts across tabs so the next one can reuse
      // the files that Transformers.js has just written to Cache Storage.
      const transcribe=self.navigator?.locks?.request ?
        await self.navigator.locks.request('neway-english-'+revision,loadModel):await loadModel();
      // Network access is not needed during decoding. No recording is written
      // to the model cache, even when a previous installation is reused.
      self.fetch = () => Promise.reject(new Error('Recognition is offline'));
      let queue=Promise.resolve();
      self.onmessage=({data:{id,samples}})=>{
        queue=queue.then(async()=>{
          try {
            const max_new_tokens = Math.max(8, Math.ceil(samples.length/16000*6));
            const out=await transcribe(samples,{max_new_tokens});
            self.postMessage({id,text:out.text.trim()});
          } catch { self.postMessage({id,failed:true}); }
          finally { samples.fill(0); }
        });
      };
      self.postMessage({ready:true});
    } catch { self.postMessage({failed:true}); }
  }
  function reset() {
    ready=false;
    worker?.terminate();
    worker=null;
    for (const task of jobs.values()) task.fail();
    jobs.clear();
  }
  function prepare(onProgress) {
    if (ready) return Promise.resolve();
    if (!supported) return Promise.reject(Error(setupError));
    if (typeof onProgress==='function') listeners.add(onProgress);
    if (!loading) loading=new Promise((resolve,reject)=>{
      let stalled,highest=-1;
      const fail=()=>{
        clearTimeout(stalled);
        reset();
        reject(Error(setupError));
      };
      cancelLoad=fail;
      function progress(n) {
        // A stalled asset should bring back a usable Retry button. Repeated
        // progress events at the same byte count must not mask the timeout.
        if(!Number.isFinite(n)||n<=highest)return;
        highest=n;
        clearTimeout(stalled); stalled=setTimeout(fail,45000);
        for (const fn of listeners) {
          try { fn(n, n<.06?'Opening English dictation…':n<.94?'Loading English dictation…':'Starting English dictation…'); } catch {}
        }
      }
      const url=URL.createObjectURL(new Blob(['('+decodeWorker.toString()+')('+JSON.stringify(revision)+')'],{type:'text/javascript'}));
      let client;
      try { worker=client=new Worker(url,{type:'module'}); }
      catch { fail();return; }
      finally { URL.revokeObjectURL(url); }
      client.onerror=client.onmessageerror=()=>{if (worker===client) fail()};
      client.onmessage=({data})=>{
        if (worker!==client) return;
        if (data.ready) { clearTimeout(stalled);ready=true;resolve();return; }
        if (data.progress) { progress(data.progress);return; }
        if (!data.id) { fail();return; }
        const task=jobs.get(data.id);
        jobs.delete(data.id);
        if (data.failed) task?.fail(); else task?.done(data.text);
      };
      progress(.02);
    }).finally(()=>{loading=null;cancelLoad=null;listeners.clear()});
    return loading;
  }
  function submit(owner,samples) {
    return new Promise((resolve,reject)=>{
      if (!ready || !worker) return reject(Error(setupError));
      const id=++serial;
      const timer=setTimeout(()=>{ if (jobs.has(id)) reset(); },45000);
      jobs.set(id,{owner,
        done:text=>{clearTimeout(timer);resolve(text)},
        fail:()=>{clearTimeout(timer);reject(Error('Audio decoding failed'))}});
      try {worker.postMessage({id,samples},[samples.buffer])}
      catch {jobs.get(id).fail();jobs.delete(id)}
    });
  }

  // Once low-pass filtered, convert one 20 ms mono frame to 16 kHz. No
  // compressed recordings, uploads, or browser speech services are used.
  function mono(raw) {
    if (raw.length===320) return raw.slice();
    const out=new Float32Array(320), step=raw.length/320;
    for (let i=0;i<out.length;i++) {
      const x=i*step, k=Math.floor(x), next=Math.min(raw.length-1,k+1);
      out[i]=raw[k]+(raw[next]-raw[k])*(x-k);
    }
    return out;
  }
  function create() {
    let active=false, stopping=false, stream, context, node, source, high, low;
    let pre=[], frames=[], utterance=[], speaking=false, decoding=0, quiet=0, run=0, voiced=0;
    let floor=.0014, scratch, offset=0, steady=0, level=0, unmatched=false;
    const results=[];
    const mic = {
      lang:'en-US', processLocally:true, continuous:false, interimResults:false,
      lastSpeechEnd:0,
      get pending() {return speaking || decoding>0 || run>0},
      start, abort:finish, stop
    };
    function release() {
      if (node && mic.onlevel) {try {mic.onlevel(0)} catch {}}
      if (node?.port) {node.port.onmessage=null;node.port.close()}
      if (node) node.onaudioprocess=null;
      for (const n of [node,high,low,source]) {try {n?.disconnect()}catch{}}
      for (const track of stream?.getTracks()||[]) {track.onended=null;track.stop()}
      stream=node=high=low=source=null;
      if (context) {context.close().catch(()=>{});context=null}
      pre=[]; frames=[]; scratch=null;
    }
    function finish() {
      if (!active) return;
      active=false;
      release();
      for (const [id,task] of jobs) {
        if (task.owner===mic) {jobs.delete(id);task.fail()}
      }
      speaking=false;decoding=run=0;utterance=[];
      mic.onend?.();
    }
    function fail(error) {
      if (!active) return;
      mic.onerror?.({error});
      finish();
    }
    function stop() {
      if (!active || stopping) return;
      stopping=true;
      const hasSpeech=speaking;
      if (hasSpeech) flush(true);
      release();
      if (!hasSpeech && !decoding) finish();
    }
    // Some recognizers emit a noise marker instead of an empty string.
    // Neither should become a question, close the mic, or erase prior words.
    function textOf(parts) {
      const marker=/^(?:\[|\()\s*(?:blank[_ ]audio|no speech|silence|noise|background noise)\s*(?:\]|\))$/i;
      return parts.filter(s=>s && !marker.test(s.trim())).join(' ').replace(/\s+/g,' ').trim();
    }
    function result(text,final) {
      const row=[{transcript:text}];row.isFinal=final;
      const resultIndex=results.length;
      if (final) results.push(row);
      mic.onresult?.({resultIndex,results:final?results.slice():results.concat([row])});
    }
    function noMatch() {
      if (!speaking && !decoding && active) {
        if (mic.continuous && !stopping) {
          // A transient tap while the decoder returns can leave mic.pending
          // true for a frame. Notify the UI once the detector is idle.
          unmatched=run>0;
          if (!unmatched) mic.onnomatch?.();
        }
        else if (!stopping) fail('no-speech');
      }
    }
    // Decode long speech in bounded pieces. An already decoded piece can
    // supply a caption without running an extra pass of the speech model.
    function flush(final) {
      const blocks=frames;
      if (final) mic.lastSpeechEnd=performance.now()-quiet*20;
      frames=[];pre=[];run=0;
      if (final) {speaking=false;quiet=0}
      if (voiced<6 && !utterance.length) {
        if (final) mic.onspeechend?.();
        return;
      }
      // A split can fall in the final pause. Never decode a silent tail.
      if (voiced) {
        if (decoding>=4) return fail('audio-capture');
        // Padding short words avoids the model's zero-token rule for <1s.
        const pcm=new Float32Array(Math.max(16000,blocks.length*320));
        for (let i=0;i<blocks.length;i++) pcm.set(blocks[i],i*320);
        const part=submit(mic,pcm);
        decoding++;
        part.then(()=>{if (active) decoding--},()=>fail('audio-capture'));
        utterance.push(part);
        voiced=0;
      }
      if (!final) {
        if (mic.interimResults) {
          const draft=utterance;
          Promise.all(draft).then(parts=>{
            if (!active || stopping || draft!==utterance || !speaking) return;
            const text=textOf(parts);
            if (/[a-z0-9]/i.test(text)) result(text,false);
          },()=>{ /* The part's failure handler reports decoder errors. */ });
        }
        return;
      }
      const current=utterance;
      utterance=[];
      mic.onspeechend?.();
      Promise.all(current).then(parts=>{
        if (!active) return;
        const transcript=textOf(parts);
        if (/[a-z0-9]/i.test(transcript)) result(transcript,true);
        else noMatch();
        if ((!mic.continuous || stopping) && !decoding) finish();
      },()=>fail('audio-capture'));
    }
    function frame(data) {
      if (!active || stopping) return;
      let energy=0;
      for (const v of data) energy+=v*v;
      const rms=Math.sqrt(energy/data.length);
      // A steady low hum above the initial floor can otherwise look like
      // one endless utterance. Learn its level only after 0.8 s of stable
      // energy. Keep the normal pre-roll so a new word wakes the detector.
      if (rms>.0045 && rms<.024) {
        if (!steady || rms<level*.79 || rms>level*1.24) {steady=1;level=rms}
        else steady++;
        if (steady===40) {
          floor=Math.max(floor,level);
          if (speaking && voiced<=steady && !utterance.length) {
            speaking=false;voiced=run=quiet=0;frames=[];pre=[];
            mic.lastSpeechEnd=performance.now();
            mic.onspeechend?.();
            noMatch();
            if (!active || stopping) return;
          }
        }
      } else steady=0;
      const sound=rms>Math.max(.0045, floor*(speaking?1.9:3.2));
      // Reuse the 20 ms voice detector. Only a normalized volume leaves it.
      if (mic.onlevel) {
        try {mic.onlevel(sound ? Math.min(1,Math.sqrt(rms*8)) : 0)} catch {}
        if (!active || stopping) return;
      }
      if (!speaking) {
        if (!sound) floor=.97*floor+.03*Math.min(rms,.018);
        pre.push(data);
        if (pre.length>16) pre.shift();
        // Hold a pending send even during the first 20 ms of a new word.
        // A click or tap alone must not trigger decoding or stall a draft.
        const wasCandidate=run>0;
        run=sound?run+1:0;
        if (!run && wasCandidate) {
          if (unmatched) noMatch();
          else if (results.length) mic.onspeechend?.();
        }
        if (run<6) return;
        unmatched=false;
        mic.lastSpeechEnd=0;
        speaking=true;voiced=run;frames=pre;pre=[];
        mic.onspeechstart?.();
        return;
      }
      frames.push(data);
      if (sound) {quiet=0;voiced++} else quiet++;
      // Let a busy decoder catch up rather than piling a new job onto its
      // queue at every short pause. Do not keep buffering trailing silence.
      if (quiet>=27) {
        if (decoding>=2) {frames.pop();return}
        flush(true);
      } else if (frames.length>=610 || (frames.length>=300 && quiet>=9 && !decoding)) flush(false);
    }
    function receive(samples) {
      if (!active || stopping) return;
      for (let i=0;i<samples.length && active && !stopping;i++) {
        scratch[offset++]=samples[i];
        if (offset===scratch.length) {offset=0;frame(mono(scratch))}
      }
    }
    async function capture() {
      const ctx=context=new Audio();
      const resumed=ctx.resume().catch(()=>{});
      const input=await navigator.mediaDevices.getUserMedia({
        audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true},
        video:false
      });
      if (!active || stopping) {input.getTracks().forEach(t=>t.stop());return}
      stream=input;
      for (const t of stream.getTracks()) t.onended=()=>fail('audio-capture');
      if (ctx.state==='suspended') ctx.resume().catch(()=>{});
      await Promise.race([resumed,new Promise(resolve=>setTimeout(resolve,1500))]);
      if (!active || stopping) return;
      if (ctx.state!=='running') return fail('not-allowed');
      source=ctx.createMediaStreamSource(stream);
      high=ctx.createBiquadFilter();high.type='highpass';high.frequency.value=95;
      low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=7300;
      scratch=new Float32Array(Math.round(ctx.sampleRate/50));
      if (ctx.audioWorklet && window.AudioWorkletNode && moduleURL && location.protocol!=='file:') {
        try {
          await ctx.audioWorklet.addModule(moduleURL);
          if (!active || stopping) return;
          node=new AudioWorkletNode(ctx,'neway-mono',{channelCount:1,channelCountMode:'explicit'});
          node.port.onmessage=e=>receive(e.data);
          node.onprocessorerror=()=>fail('audio-capture');
        } catch {}
      }
      if (!active || stopping) return;
      if (!node) {
        // Older browsers and locally extracted websites can reject worklet modules.
        node=ctx.createScriptProcessor(2048,1,1);
        node.onaudioprocess=e=>receive(e.inputBuffer.getChannelData(0));
      }
      source.connect(high);high.connect(low);low.connect(node);node.connect(ctx.destination);
      mic.onstart?.();
    }
    function start() {
      if (!ready || active || stopping || !/^en(?:-|$)/i.test(mic.lang)) throw Error('English dictation is not ready');
      active=true;
      capture().catch(e=>fail(['NotAllowedError','SecurityError'].includes(e.name)?'not-allowed':'audio-capture'));
    }
    return mic;
  }
  window.NewayLiveASR=Object.freeze({supported,prepare,create,cached,
    cancelSetup(){if(!ready&&loading)cancelLoad?.()},
    sizeLabel:'~55 MB',get ready(){return ready},get loading(){return !!loading}});
})();
