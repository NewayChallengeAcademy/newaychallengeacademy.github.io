// Only the local reader receives text. Connection is opt-in on each page.
(() => {
  'use strict';
  const origin='http://127.0.0.1:8765';
  const model='Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice';
  const voices=Object.freeze(['Ryan','Aiden','Serena']);
  let ready=false, voice=voices[0], request;
  function cancel(){ request?.abort(); request=null; }
  function disconnect(){ cancel();ready=false; }
  async function post(path,data,timeout,read){
    cancel();
    const controller=request=new AbortController();
    const timer=setTimeout(()=>controller.abort(),timeout);
    try{
      const response=await fetch(origin+path,{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),
        credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',signal:controller.signal
      });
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
    const info=await post('/status',{},12000,r=>r.json());
    if(info.model!==model||!voices.every(v=>info.voices?.includes(v)))throw Error('Check your reader version');
    ready=true;
  }
  async function generate(text,context,speed){
    if(!ready||!text.trim()||text.length>170)throw Error('Connect the local reader first');
    const bytes=await post('/speak',{text,voice},120000,async r=>{
      if(r.headers.get('content-type')!=='audio/wav'||Number(r.headers.get('content-length'))>5000000)throw Error('Unexpected audio');
      return r.arrayBuffer();
    });
    if(bytes.byteLength>5000000||bytes.byteLength<45)throw Error('Invalid clip');
    const sound=await context.decodeAudioData(bytes);
    return {data:sound.getChannelData(0),rate:sound.sampleRate,speed};
  }
  window.NewayQwen=Object.freeze({
    connect,disconnect,cancel,generate,voices,
    select(name){if(voices.includes(name))voice=name},
    get ready(){return ready},get voice(){return voice}
  });
  window.addEventListener('pagehide',disconnect);
})();

