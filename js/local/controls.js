// Shared device settings for Orbit and Book AI. The optional engines are idle until requested.
(() => {
  'use strict';
  const voices = new Map([['af_heart','Heart'],['af_bella','Bella'],['af_sky','Sky'],
                          ['am_michael','Michael'],['am_adam','Adam'],['am_onyx','Onyx']]);
  let choice = 'af_heart', panel, active, beforePlay, running=false;
  try {
    const stored = localStorage.getItem('neway.voice.id');
    if (voices.has(stored)) choice=stored;
  } catch {}
  const svg = (paths, size=20) => {
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    for(const [k,v] of Object.entries({width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-linecap':'round','stroke-linejoin':'round','stroke-width':1.9,'aria-hidden':'true'}))icon.setAttribute(k,v);
    for(const d of paths){
      const p=document.createElementNS(icon.namespaceURI,'path');p.setAttribute('d',d);icon.append(p);
    }
    return icon;
  };
  const volume=()=>svg(['M3 9h4l5-4v14l-5-4H3z','M16 8.5a5 5 0 0 1 0 7','M19 5.5a9 9 0 0 1 0 13']);
  const square=()=>{const s=svg(['M6 6h12v12H6z']);s.setAttribute('fill','currentColor');return s};
  const wave=()=>svg(['M3 10v4M7 6v12M12 3v18M17 7v10M21 10v4']);
  const ai=()=>svg(['M10 2c0 6-2 9-8 10 6 1 8 4 8 10 1-6 3-9 9-10-6-1-8-4-9-10zM19 2v5M16.5 4.5h5']);
  function node(tag,parent,cls,value) {
    const el=document.createElement(tag);
    if(cls) el.className=cls;
    if(value!=null) el.textContent=value;
    if(parent)parent.append(el);
    return el;
  }
  function button(parent,cls,label,fn){
    const b=node('button',parent,cls,label);b.type='button';b.addEventListener('click',fn);return b;
  }
  function stop(){
    window.NewaySpeech?.stop();
    if(active)active.finish();
  }
  function reader(parent,content,lang='en',withLabel=true) {
    const row=node('div',parent,'nl-reader');
    const play=button(row,'nl-play','',read);
    const setState=state=>{
      const label=withLabel
        ? (state==='playing'?'Stop reading':state==='pending'?'Cancel reading':'Read answer aloud')
        : (state==='playing'?'Stop preview':state==='pending'?'Cancel preview':'Preview voice');
      play.dataset.phase=state; play.setAttribute('aria-label',label);play.title=label;
      play.setAttribute('aria-pressed',String(state==='playing'));
      play.replaceChildren(state==='playing'?square():volume());
      if(!withLabel)play.append(state==='playing'?'Stop':state==='pending'?'Cancel':'Preview');
    };
    setState('idle');
    const source=withLabel?button(row,'nl-voice-label','',open):null;
    if(source)source.title='Choose voice or open download settings';
    const feedback=node('span',row,'nl-feedback');
    feedback.setAttribute('role','status');
    const message=typeof content==='string'?content.trim():'';
    const language=/[ሀ-ፚ]/.test(message)?'am':lang;
    const refresh=()=>{
      if(!source)return;
      source.textContent=window.NewayQwen?.ready&&language==='en'?'Qwen3-TTS · '+window.NewayQwen.voice:window.NewaySpeech?.ready&&language==='en'?voices.get(choice):'Device voice';
    };
    refresh();
    function read(){
      if(active?.play===play){stop();return}
      stop();beforePlay?.();
      const job={play,finish(error){
        if(active!==job)return;
        active=null;setState('idle');refresh();
        feedback.textContent=error?'No audio available. Check the device’s speech settings.':'';
      }};
      active=job;
      feedback.textContent='Preparing…'; setState('pending');
      if(!window.NewaySpeech||!message){job.finish(true);return}
      window.NewaySpeech.speak(message,{
        lang:language,voice:choice,speed:Number(document.getElementById('orbit-speed')?.value)||1,
        onstart(){if(active===job){feedback.textContent='';setState('playing')}},
        onfallback(reason){if(active===job){refresh();if(reason?.includes('Qwen')){feedback.textContent=reason;panel?.sync?.();}else if(source)source.textContent='Device voice'}},
        onend(){job.finish()},onerror(){job.finish(true)}
      }).catch(()=>job.finish(true));
    }
    row.newayRefresh=refresh;
    return {play,row,read};
  }
  function refreshReaders(){
    document.querySelectorAll('.nl-reader').forEach(r=>r.newayRefresh?.());
  }
  function build(){
    const d=node('dialog',document.body,'nl-panel'); d.id='device-settings';d.setAttribute('aria-labelledby','nl-title');
    const top=node('div',d,'nl-top');
    const title=node('h2',top,'','AI & voice'); title.id='nl-title';
    const close=button(top,'nl-close','',()=>d.close());close.append(svg(['M6 6l12 12M6 18L18 6']));close.setAttribute('aria-label','Close AI and voice settings');
    const body=node('div',d,'nl-body');
    node('p',body,'nl-intro','Study with the built-in helper right away. Download an extra only if you want it.');
    const actions=[];
    const statusCards=[];
    function card(name,icon,description){
      const wrap=node('section',body,'nl-card');
      const head=node('div',wrap,'nl-line');
      const badge=node('span',head,'nl-mark');badge.append(icon);
      node('h3',head,'',name);
      node('p',wrap,'nl-description',description);
      return wrap;
    }
    function control(wrap,engine,kind,download,idle){
      const line=node('div',wrap,'nl-controls');
      const go=button(line,'nl-download',download,load);
      go.prepend(svg(['M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5'],17));actions.push(go);
      const percent=node('span',line,'nl-size',kind==='voice'?'≈ 92 MB':engine?.size||'≈ 2.2 GB');
      const bar=node('progress',wrap,'nl-progress');bar.max=1;bar.value=0;bar.hidden=true;bar.setAttribute('aria-label',download);
      const status=node('p',wrap,'nl-status',idle);status.setAttribute('role','status');status.setAttribute('aria-live','polite');
      const unsupported=!engine||(kind==='ai'&&!engine.supported);
      if(unsupported){
        go.disabled=true;go.dataset.off='yes';
        status.textContent=kind==='ai'?(engine?.unavailable||'WebGPU is unavailable here.')+' The built-in helper is still available.':'Use the device reader in this browser.';
      }
      const release=kind==='ai'?button(line,'nl-unload','Unload',()=>{
        engine.stop();go.hidden=false;percent.textContent=engine.size;release.hidden=true;bar.hidden=true;status.textContent='Local AI is off. Your browser may keep a cached copy.';go.lastChild.textContent='Load Phi-4-mini';
      }):null;
      if(release)release.hidden=true;
      statusCards.push(()=>{
        if(!engine||running)return;
        if(engine.ready){
          go.hidden=true;percent.textContent='Ready on this page';status.textContent=kind==='ai'?'Used when a question has no built-in answer.':'English replies use '+voices.get(choice)+'.';
          if(release)release.hidden=false;
        } else if(go.hidden){
          go.hidden=false;go.lastChild.textContent='Load again';percent.textContent=kind==='ai'?engine.size:'≈ 92 MB';
          if(release)release.hidden=true;
          status.textContent=kind==='ai'?'The backup stopped. Built-in answers are still on.':'Using the device reader.';
        }
      });
      async function load(){
        if(unsupported||running)return;
        stop();running=true;actions.forEach(b=>b.disabled=true);
        if(release){release.textContent='Cancel';release.hidden=false}
        bar.value=0;bar.hidden=false;status.textContent='Starting…';
        let stamp=0;
        try{
          await engine.load((value,label)=>{
            if(!Number.isFinite(value))return;
            bar.value=Math.min(1,Math.max(0,value));percent.textContent=Math.floor(bar.value*100)+'%';
            if(Date.now()-stamp>650||value>=1){stamp=Date.now(); status.textContent=String(label||'Downloading…').slice(0,108)}
          });
          if(!engine.ready)throw Error();
        }catch(err){
          go.lastChild.textContent='Try again';percent.textContent=kind==='voice'?'≈ 92 MB':engine?.size||'≈ 2.2 GB';
          status.textContent=kind==='ai'?
            (err?.name==='AbortError'?'Download stopped. The built-in helper is still available.':
              err?.message?.endsWith('The built-in study helper is still available.')?err.message:
              'Phi-4-mini could not load. Check WebGPU, memory and your connection. Built-in answers are still on.'):
            'Couldn’t load the voices. Check your connection or use the device reader.';
        }finally{
          if(release){release.textContent='Unload';release.hidden=!engine.ready}
          bar.hidden=true;running=false;actions.forEach(b=>b.disabled=!!b.dataset.off);
          statusCards.forEach(fn=>fn());refreshReaders();
        }
      }
    }
    const g=card(window.NewayPhi?.label||'Phi-4-mini (3.8B)',ai(),'Optional 4-bit helper for unanswered questions. Needs WebGPU with 16-bit support. Estimated GPU memory is 3.4 GB with a 4,096-token limit. Check answers against your book.');
    control(g,window.NewayPhi,'ai','Load Phi-4-mini','Use Wi-Fi for this large download.');
    const qwen=window.NewayQwen;
    let onQwen=()=>{};
    if(qwen){
      const q=card('Qwen3-TTS',wave(),'Read English answers aloud with a voice running on this computer. Start the local reader before connecting.');
      const options=node('div',q,'nl-options');
      const speaker=node('select',options,'nl-select');
      speaker.setAttribute('aria-label','Qwen3-TTS voice');
      for(const name of qwen.voices)node('option',speaker,'',name).value=name;
      speaker.value=qwen.voice;
      const preview=reader(options,'At Neway, every question starts a new adventure.','en',false);
      const toolbar=node('div',q,'nl-controls');
      let connected=false;
      const action=button(toolbar,'nl-download','Connect',async()=>{
        stop();
        if(qwen.ready){qwen.disconnect();sync();return}
        action.disabled=true;status.textContent='Checking this computer…';
        try{await qwen.connect();sync()}
        catch{sync();status.textContent='Couldn’t reach the reader. Start voice/reader.py from your extracted ZIP, then connect in the window it opens.'}
        finally{action.disabled=false}
      });
      const guide=node('a',toolbar,'nl-status','Setup instructions ↗');
      guide.href=(location.pathname.includes('/pages/')?'../':'')+'voice/Setup.txt';
      guide.target='_blank';guide.rel='noopener noreferrer';
      const status=node('p',q,'nl-status');status.setAttribute('role','status');
      function sync(){
        connected=qwen.ready;onQwen();
        action.textContent=connected?'Disconnect':'Connect';
        preview.play.disabled=!connected;
        status.textContent=connected?'English replies use Qwen3-TTS · '+qwen.voice+'.':'Off · Uses the optional local voice service. No API key needed.';
        refreshReaders();
      }
      speaker.onchange=()=>{stop();qwen.select(speaker.value);sync()};
      statusCards.push(sync);sync();
    }
    const v=card('Other voices',wave(),'Choose one of six lighter English voices when Qwen3-TTS is off. The device reader handles other languages and works without the pack when available.');
    const group=node('div',v,'nl-options');
    const select=node('select',group,'nl-select');select.setAttribute('aria-label','English reading voice');
    for(const [label,prefix] of [['Female','af'],['Male','am']]){
      const o=node('optgroup',select);o.label=label;
      for(const [id,name] of voices)if(id.startsWith(prefix)){const item=node('option',o,'',name);item.value=id}
    }
    select.value=choice;
    const light=reader(group,'Welcome to Neway. Let’s explore a lesson together.','en',false);
    onQwen=()=>{light.play.disabled=select.disabled=!!qwen?.ready};statusCards.push(onQwen);
    select.onchange=()=>{
      stop();choice=select.value;
      try{localStorage.setItem('neway.voice.id',choice)}catch{}
      refreshReaders();statusCards.forEach(fn=>fn());
    };
    control(v,window.NewaySpeech,'voice','Download voices','Use the device voice or load the smaller Kokoro pack.');
    node('p',body,'nl-foot','Browser downloads come from jsDelivr, Hugging Face and WebLLM. Models run on this device. Reopen a model on each new page to use its cached files when available.');
    d.addEventListener('close',stop);
    d.addEventListener('click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}});
    d.sync=()=>{select.value=choice;statusCards.forEach(fn=>fn())};
    return d;
  }
  function open(){
    stop();beforePlay?.();
    if(!panel)panel=build();
    panel.sync();if(!panel.open)panel.showModal();
  }
  async function backup(question,context,signal){
    const engine=window.NewayPhi;
    if(!engine?.ready||signal?.aborted||typeof question!=='string'||!question.trim())return null;
    let timer;
    const cancel=()=>engine.stop();
    try{
      signal?.addEventListener('abort',cancel,{once:true});
      const result=await Promise.race([engine.ask(question.slice(0,480),String(context).slice(0,900)),
        new Promise(resolve=>{timer=setTimeout(()=>{cancel();resolve('')},90000)})]);
      return !signal?.aborted&&typeof result==='string'&&result.trim()?result.trim().slice(0,2800):null;
    }catch{return null}
    finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel)}
  }
  document.addEventListener('click',e=>{
    if(e.target.closest?.('[data-neway-settings]')){
      const nav=e.target.closest('dialog#side');if(nav)nav.close();
      open();
    }
  });
  window.addEventListener('pagehide',stop);
  window.NewayExtras=Object.freeze({open,stop,reader,backup,setBeforePlay(fn){beforePlay=fn}});
})();
