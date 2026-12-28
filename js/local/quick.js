// Orbit Quick. Standard script files keep the voice working when the ZIP is
// opened using file://. Only app assets are read. All synthesis runs in a
// dedicated worker. No microphone, device TTS, credentials or private storage.
(()=> {
  'use strict';
  const base=new URL('../../audio/quick/',document.currentScript.src);
  const available=!!(window.Worker && window.WebAssembly && window.DecompressionStream &&
    (window.AudioContext||window.webkitAudioContext) && window.URL?.createObjectURL);
  let player=null, warming, queue=Promise.resolve(), nextId=0, generation=0, ready=false;
  let phrases=Object.create(null), loadingLines, note='';
  const jobs=new Map(), assets=new Map();
  function decode(text){
    if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text);
    const raw=atob(text),bytes=new Uint8Array(raw.length);
    for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
    return bytes;
  }
  function receive(id,text){assets.get(id)?.resolve(text)}
  function read(name){
    if(assets.has(name))return assets.get(name).promise;
    const item={};
    const script=document.createElement('script');
    let timer;
    item.promise=new Promise((ok,bad)=>{
      item.resolve=ok;
      script.onload=script.onerror=()=>bad(Error('Missing voice file'));
      timer=setTimeout(()=>bad(Error('Voice download stalled')),40000);
    }).finally(()=>{clearTimeout(timer);script.remove();assets.delete(name)});
    assets.set(name,item);
    script.src=new URL(name+'.js?v=10',base).href;
    document.head.append(script);
    return item.promise;
  }
  function lines(){
    if(!loadingLines)loadingLines=read('lines').catch(()=>{loadingLines=null});
    return loadingLines;
  }
  function inform(){
    window.dispatchEvent(new Event('orbit:quick'));
  }
  function stopWorker(){
    ++generation;
    player?.terminate();player=null;ready=false;warming=null;queue=Promise.resolve();
    for(const job of jobs.values())job.fail(Error('Voice stopped'));
    jobs.clear();
  }
  function call(data,transfers=[],limit=8000){
    const id=++nextId;
    return new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>{jobs.delete(id);reject(Error('Reader too slow'));stopWorker();note='Reader paused. Tap Preview to restart.';inform()},limit);
      const end=()=>{clearTimeout(timeout);jobs.delete(id)};
      const job={ok:clip=>{end();resolve(clip)},fail:err=>{end();reject(err)}};
      jobs.set(id,job);
      try{player.postMessage({id,...data},transfers)}catch(error){job.fail(error)}
    });
  }
  async function init(token){
    note='Preparing on this device…';inform();
    const [code,wasm,...parts]=await Promise.all(['runtime','engine','model0','model1','model2','model3'].map(read));
    if(generation!==token)return;
    const js=await new Response(new Blob([decode(code)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const url=URL.createObjectURL(new Blob([js],{type:'text/javascript'}));
    try{
      const model=new Uint8Array(15188481);
      let offset=0;
      for(const p of parts){const bytes=decode(p);model.set(bytes,offset);offset+=bytes.length}
      if(offset!==model.length||generation!==token)throw Error('Incomplete reader');
      const engine=decode(wasm);
      player=new Worker(url,{name:'Orbit Quick'});
      player.onerror=player.onmessageerror=(e)=>{if(token===generation){stopWorker();note='Voice unavailable. Reopen Orbit to retry.';inform()}};
      player.onmessage=({data})=>{
        const job=jobs.get(data.id);
        if(data.ok)job?.ok(data.clip);else job?.fail(Error('Cannot read this phrase'));
      };
      await call({engine,model},[engine.buffer,model.buffer],18000);
      if(token!==generation)return;
      ready=true;note='Ready on this device';inform();
    }finally{URL.revokeObjectURL(url)}
  }
  function warm(){
    if(!available)return;
    lines();
    if(!warming){
      const token=generation;
      warming=init(token).catch(()=>{
        if(token===generation){stopWorker();note='Reader unavailable. Check the connection or the extracted files.';inform()}
      });
    }
    return warming;
  }
  const units='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const tens='zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  function integer(s){
    if(s.length>15||/^0\d/.test(s))return [...s].map(n=>units[n]).join(' ');
    const n=Number(s);
    if(n<20)return units[n];
    if(n<100)return tens[Math.floor(n/10)]+(n%10?' '+units[n%10]:'');
    for(const [m,name] of [[1e12,'trillion'],[1e9,'billion'],[1e6,'million'],[1000,'thousand'],[100,'hundred']]){
      if(n>=m)return integer(String(Math.floor(n/m)))+' '+name+(n%m?' '+integer(String(n%m)):'');
    }
  }
  function normalize(text){
    return text.replace(/https?:\/\/\S+/gi,'').replace(/^\s*\d{1,2}[.)]\s+/gm,'')
      .replace(/[\x60*_#]/g,c=>c==='*'?' times ':'')
      .replace(/(?<=\d),(?=\d{3}\b)/g,'')
      .replace(/(\d)\s*[-−]\s*(?=\d|[a-z]\b)/ig,'$1 minus ')
      .replace(/(^|[\s=(])[-−](?=\d)/g,'$1 negative ')
      .replace(/(\d)\s*\/(\d)/g,'$1 over $2')
      .replace(/[+=×÷²³π≈≠]/g,c=>' '+({'+':'plus','=':'equals','×':'times','÷':'divided by','²':'squared','³':'cubed','π':'pi','≈':'is about','≠':'does not equal'})[c]+' ')
      .replace(/(\d+)(?:\.(\d+))?/g,(_,a,b)=>' '+integer(a)+(b?' point '+[...b].map(n=>units[n]).join(' '):'')+' ')
      .replace(/\bAI\b/g,'A I').replace(/\s+/g,' ').replace(/\s+([.,!?:;])/g,'$1').trim();
  }
  function split(input,live){
    const result=[];
    let rest=(live?input:normalize(input)).trim().replace(/\s+/g,' ');
    while(rest){
      const max=result.length? (live?54:62):28;
      let stop=0;
      for (const m of rest.matchAll(/[.!?][”"’']?(?=\s|$)/g)){
        const end=m.index+m[0].length;
        if(end>max+5)break;
        stop=end;break;
      }
      if(!stop&&rest.length<=max+5)stop=rest.length;
      if(!stop){
        const head=rest.slice(0,max+1);
        const clause=Math.max(head.lastIndexOf(', '),head.lastIndexOf(': '),head.lastIndexOf('; '));
        stop=clause>=8?clause+1:head.lastIndexOf(' ');
        // Prefer a phrase boundary over trailing articles or prepositions.
        const connector=rest.slice(0,stop).match(/\s(?:an?|the|with|and|at|by|of|in|on|or|is|from|for|that|to)$/i);
        if(connector?.index>12)stop=connector.index;
        if(stop<1)stop=Math.min(rest.length,Math.max(max,rest.indexOf(' ')),100);
      }
      const part=rest.slice(0,stop).trim();
      if(/[\p{L}\d]/u.test(part))result.push(part);
      rest=rest.slice(stop).trimStart();
    }
    return result;
  }
  const key=s=>s.toLowerCase().replace(/[“”]/g,'').replace(/’/g,"'").replace(/[,.!?]+$/g,'').trim();
  async function generate(text,speed,valid=()=>true){
    const phrase=normalize(text);
    if(!phrase)throw Error('Nothing to read');
    const k=key(phrase);
    if(!Object.keys(phrases).length)await Promise.race([lines(),new Promise(ok=>setTimeout(ok,180))]);
    if(Object.hasOwn(phrases,k)){
      try{
        const ctx=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,16000);
        const audio=await ctx.decodeAudioData(decode(phrases[k]).buffer);
        return {rate:16000,data:audio.getChannelData(0),speed};
      }catch{}
    }
    await warm();
    if(!ready)throw Error('Voice unavailable');
    // Bound CPU use and skip work superseded while an older clip ran.
    const pending=queue.then(()=>valid()&&ready?call({text:phrase,speed}):undefined);
    queue=pending.catch(()=>{});
    return pending;
  }
  window.OrbitQuick=Object.freeze({available,warm,lines,split,generate,receive,
    phrases(items){phrases=items;receive('lines',true)},stop:stopWorker,
    get ready(){return ready},get note(){return note}});
  window.addEventListener('pagehide',stopWorker);
})();
