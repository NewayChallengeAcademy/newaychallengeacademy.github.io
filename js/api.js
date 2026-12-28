// School endpoints are opt-in. Local feedback remains available without a server.
(()=>{
  'use strict';
  let session=null, pendingSession=null;
  const offline='Offline. Keep working with the built-in lesson guide.';
  const retry='School feedback is unavailable. Use the built-in example and try another sentence.';
  const valid=(s,n)=>typeof s==='string'&&s.length<=n&&s.trim().length>0&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ud800-\udfff]/u.test(s);
  const plainLine=(s,n)=>valid(s,n)&&!/[<>\t\r\n\u2028\u2029]/u.test(s);
  const fields=(obj,keys)=>obj!==null&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(key=>Object.hasOwn(obj,key));
  const jsonType=/^application\/json(?:\s*;\s*charset\s*=\s*(?:"utf-8"|utf-8))?$/i;
  const token=t=>typeof t==='string'&&/^[A-Za-z0-9_-]{32,100}$/.test(t);
  function checkText(text,max=2000){
    if(typeof text!=='string'||!text.trim())return 'Type one question, or use the microphone.';
    if(text.length>max)return 'Choose one part of your question. Keep it under '+max+' characters.';
    if(!valid(text,max)||!/[\p{L}\p{N}]/u.test(text)||/^([a-z]{1,4})\1{4,}[?.! ]*$/i.test(text.trim())||/^(?:asdf|qwerty|zxcv|hjkl){1,8}[?.! ]*$/i.test(text.trim()))return 'I could not read that. Try a key word from the lesson or a complete question.';
    return '';
  }
  async function json(res,limit=16000){
    if(res.status!==200||!res.body||!jsonType.test(res.headers.get('content-type')||'')||+res.headers.get('content-length')>limit){
      res.body?.cancel().catch(()=>{});
      if(res.status===429)throw Error('School feedback is busy. Try the built-in example for now.');
      throw Error(retry);
    }
    const reader=res.body.getReader(), decoder=new TextDecoder('utf-8',{fatal:true});
    let text='',size=0;
    try{
      for(;;){
        const {done,value}=await reader.read();if(done)break;
        size+=value.byteLength;
        if(size>limit)throw Error(retry);
        text+=decoder.decode(value,{stream:true});
      }
      return JSON.parse(text+decoder.decode());
    }catch{
      reader.cancel().catch(()=>{});
      throw Error(retry);
    }finally{reader.releaseLock()}
  }
  const base={credentials:'same-origin',redirect:'error',cache:'no-store',mode:'same-origin'};
  async function ready(){
    if(location.protocol==='file:'||location.hostname.endsWith('.github.io')||!navigator.onLine)return;
    pendingSession?.abort();
    const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),3000);
    pendingSession=ac;
    let next=null;
    try{
      const j=await json(await fetch('/api/session',{...base,signal:ac.signal}),1024);
      if(fields(j,['csrf','coach'])&&token(j.csrf)&&j.csrf.length===43&&typeof j.coach==='boolean')next=j;
    }catch{next=null}finally{clearTimeout(timer)}
    if(pendingSession!==ac)return;
    pendingSession=null;
    session=next;
    window.dispatchEvent(new Event('neway:school-ready'));
  }
  async function localToken(signal){
    const j=await json(await fetch('http://127.0.0.1:8765/status',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',signal,redirect:'error',credentials:'omit',cache:'no-store'}),2048);
    if(!token(j?.csrf))throw Error('Reconnect the updated local reader.');
    return j.csrf;
  }
  function validate(j){
    if(!fields(j,['accepted','corrected','explanation'])||typeof j.accepted!=='boolean'||!plainLine(j.corrected,1200)||!plainLine(j.explanation,650))throw Error(retry);
    return j;
  }
  async function coach({sentence,task,grade,subject='English',locale='en',signal}){
    if(!navigator.onLine)throw Error(offline);
    const why=checkText(sentence,1000);
    if(why)throw Error(why);
    if(!session?.coach||!valid(task,1500)||!Number.isInteger(grade)||grade<1||grade>12||subject!=='English'||typeof locale!=='string'||!/^en(-[A-Za-z]{2})?$/.test(locale))throw Error(retry);
    const ac=new AbortController(),abort=()=>ac.abort(),timer=setTimeout(abort,6500);
    signal?.addEventListener('abort',abort,{once:true});
    try{
      if(signal?.aborted)abort();
      const res=await fetch('/api/coach',{...base,method:'POST',signal:ac.signal,headers:{'Content-Type':'application/json','X-Neway-CSRF':session.csrf},body:JSON.stringify({sentence,task,grade,subject,locale})});
      if(res.status===403)void ready();
      return validate(await json(res));
    }catch(e){
      if(ac.signal.aborted)throw Error('Feedback took too long. Continue with the built-in guide.');
      throw Error(e.message?.startsWith('School feedback is busy.')?e.message:retry);
    }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}
  }
  window.NewayAPI=Object.freeze({get enabled(){return !!session?.coach&&navigator.onLine},get csrf(){return session?.csrf||''},json,checkText,validate,coach,localToken});
  window.addEventListener('online',ready);void ready();
})();
