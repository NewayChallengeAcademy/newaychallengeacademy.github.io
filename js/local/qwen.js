// Only the local reader receives text. Connection starts in the local reader window or after choosing Connect.
(() => {
  'use strict';
  const origin='http://127.0.0.1:8765';
  const model='Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice';
  const voices=Object.freeze(['Ryan','Aiden','Serena']);
  let csrf="", ready=false, search=false, voice=voices[0], request, generation=0;
  try {
    const previous=localStorage.getItem('neway.qwen.voice');
    if(voices.includes(previous))voice=previous;
  } catch {}
  function cancel(){ request?.abort(); request=null; }
  function disconnect(){ generation++;cancel();ready=false; }
  function pause(ms,signal){
    return new Promise((resolve,reject)=>{
      function abort(){clearTimeout(timer);reject(new DOMException('Cancelled','AbortError'))}
      const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve()},ms);
      if(signal.aborted)abort();
      else signal.addEventListener('abort',abort,{once:true});
    });
  }
  async function post(path,data,timeout,read){
    cancel();
    const controller=request=new AbortController();
    const timer=setTimeout(()=>controller.abort(),timeout);
    try{
      const options={
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),
        credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',signal:controller.signal
      };
      if(path==='/speak')options.headers['X-Neway-CSRF']=csrf;
      let response=await fetch(origin+path,options);
      // Cancelled HTTP requests can leave a short inference running on
      // the local CPU. Retry only a busy response, for under 8s of backoff.
      for(let retry=0;path==='/speak'&&response.status===429;retry++){
        if(retry===9)throw Object.assign(Error('The local reader is busy.'),{name:'ReaderBusyError'});
        await pause(Math.min(1000,250*2**retry),controller.signal);
        response=await fetch(origin+path,options);
      }
      if(!response.ok)throw Error('Local speech unavailable');
      const result=await read(response);
      if(controller.signal.aborted)throw Error('Stopped');
      return result;
    }finally{
      clearTimeout(timer);
      if(request===controller)request=null;
    }
  }
  async function connect(){
    disconnect();
    const id=generation;
    const info=await post('/status',{},12000,r=>window.NewayAPI.json(r,2048));
    if(id!==generation)throw new DOMException('Cancelled','AbortError');
    if(!/^[A-Za-z0-9_-]{32,100}$/.test(info?.csrf||'')||!Array.isArray(info.voices))throw Error('Update and reconnect your local reader.');
    csrf=info.csrf;
    if(info.model!==model||!voices.every(v=>info.voices?.includes(v)))throw Error('Check your reader version');
    search=info.search===true;
    // A confirmed school search connection lasts for this tab, independent
    // of voice changes. Never contact a new visitor's local network by default.
    try{
      if(search)sessionStorage.setItem('neway.schoolSearch.connected','yes');
      else sessionStorage.removeItem('neway.schoolSearch.connected');
    }catch{}
    ready=true;
  }
  async function generate(text,context,speed){
    if(!ready||!text.trim()||text.length>170)throw Error('Connect the local reader first');
    const selected=voice,id=generation;
    const bytes=await post('/speak',{text,voice:selected},120000,async r=>{
      if(r.headers.get('content-type')!=='audio/wav'||Number(r.headers.get('content-length'))>5000000)throw Error('Unexpected audio');
      return r.arrayBuffer();
    });
    if(bytes.byteLength>5000000||bytes.byteLength<45)throw Error('Invalid clip');
    const sound=await context.decodeAudioData(bytes);
    if(id!==generation||selected!==voice||!ready)throw new DOMException('Cancelled','AbortError');
    return {data:sound.getChannelData(0),rate:sound.sampleRate,speed};
  }
  window.NewayQwen=Object.freeze({
    connect,disconnect,cancel,generate,voices,
    local:window.location?.origin===origin,
    select(name){
      if(!voices.includes(name))return;
      if(name!==voice&&ready)cancel();
      voice=name;
      try{localStorage.setItem('neway.qwen.voice',voice)}catch{}
    },
    get searchReady(){return ready&&search},
    get ready(){return ready},get voice(){return voice}
  });
  window.addEventListener('pagehide',disconnect);
})();

