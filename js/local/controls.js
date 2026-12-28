// Shared device settings for Orbit and Book AI. The optional engines are idle until requested.
(() => {
  'use strict';
  const voices = new Map([['af_heart','Heart'],['af_bella','Bella'],['af_sky','Sky'],
                          ['am_michael','Michael'],['am_adam','Adam'],['am_onyx','Onyx']]);
  let choice = 'af_heart', panel, active, beforePlay;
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
  const previewText='Hi, I’m Orbit.';
  const readerSpeed=()=>Number(document.getElementById('orbit-speed')?.value)||1;
  let recent='';
  function clearReadAhead(){
    recent='';
    pack?.discard?.();
  }
  function warm(text){
    if(!text||!localName()||document.hidden)return;
    pack?.prime?.(text,{engine:selected,voice:choice,speed:readerSpeed()});
  }
  function readAhead(text){
    if(!text||typeof text!=='string'||/[ሀ-፿]/.test(text))return;
    recent=text.slice(0,200);
    if(selected==='kokoro')warm(recent);
  }
  function dropLive(){pack?.dropLive?.()}
  function primeLive(speed=readerSpeed()){
    if(selected==='kokoro' && pack?.ready && !document.hidden)
      return pack.primeReply?.({engine:selected,voice:choice,speed});
  }
  function stageLive(text,speed=readerSpeed()){
    if(selected!=='kokoro'||!pack?.ready||document.hidden){dropLive();return false}
    return pack.stageLive?.(text,{engine:selected,voice:choice,speed})||false;
  }
  function reader(parent,content,lang='en',withLabel=true,preview='') {
    const row=node('div',parent,'nl-reader');
    const play=button(row,'nl-play','',read);
    const setState=state=>{
      const label=withLabel
        ? (state==='playing'?'Stop reading':state==='pending'?'Cancel reading':'Read answer aloud')
        : (state==='playing'?'Stop preview':state==='pending'?'Cancel preview':'Preview '+(preview==='qwen'?'Qwen3-TTS':'Kokoro')+' voice');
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
    const inEnglish=/^en(?:-|_|$)/i.test(lang)&&!/[\u1200-\u137f]/.test(message);
    const refresh=()=>{
      if(!source)return;
      source.textContent=inEnglish ? localName() || (pendingVoice()?'Loading voice…':'Set up a voice') : 'English voices only';
      play.disabled=!inEnglish;
      if(!inEnglish){
        play.title='The downloaded voices read English only.';
        play.setAttribute('aria-label',play.title);
      }
    };
    refresh();
    function read(){
      if(preview&&typeof Event==='function')window.dispatchEvent?.(new Event('neway:stop-welcome'));
      if(active?.play===play){stop();return}
      if(!inEnglish)return;
      if(preview&&(!localName()||selected!==preview))return;
      if(!localName()){open();return}
      stop();beforePlay?.();refresh();
      let elapsed;
      const job={play,finish(error){
        if(active!==job)return;
        clearTimeout(elapsed);
        active=null;setState('idle');refresh();
        feedback.textContent=error?.name==='ReaderBusyError'?'Local reader busy. Tap to retry.':
          error?(preview?'Preview unavailable. Check this voice.':'Check the selected voice in AI & voice.'):'';
        if(error||preview){sync();refreshReaders()}
      }};
      active=job;
      const startTime=Date.now();
      function showElapsed(){
        if(active!==job||play.dataset.phase!=='pending')return;
        const seconds=Math.round((Date.now()-startTime)/1000);
        feedback.textContent='Making audio · '+seconds+'s'+(seconds>=8?' · Tap to cancel':'');
        elapsed=setTimeout(showElapsed,1000);
      }
      feedback.textContent='Starting voice…';setState('pending');
      elapsed=setTimeout(showElapsed,2500);
      if(!message){job.finish(true);return}
      playSelected(message,{
        speed:readerSpeed(),reuse:true,
        onstart(){if(active===job){clearTimeout(elapsed);feedback.textContent=preview?localName():'';setState('playing')}},
        onend(){job.finish()},onerror(error){job.finish(error||true)}
      }).catch(()=>job.finish(true));
    }
    row.newayRefresh=refresh;
    return {play,row,read};
  }
  const qwen=window.NewayQwen, pack=window.NewaySpeech, phi=window.NewayPhi;
  const current={ai:{},kokoro:{},qwen:{}};
  const saved = key => {try{return localStorage.getItem(key)}catch{return null}};
  const remember = (key,value) => {try{localStorage.setItem(key,value)}catch{}};
  const pref='neway.reader';
  const tutorMode='neway.study.mode.v1';
  const savedReader=saved(pref);
  let selected=['kokoro','qwen'].includes(savedReader) ? savedReader :
    (qwen?.local && savedReader!=='off' ? 'qwen' : 'off');
  let previous, previousPending;
  const engines={ai:phi,kokoro:pack,qwen};
  function localName(){
    if(selected==='qwen'&&qwen?.ready)return 'Qwen3-TTS · '+qwen.voice;
    if(selected==='kokoro'&&pack?.ready)return 'Kokoro · '+voices.get(choice);
    return '';
  }
  function pendingVoice(){
    return !localName() && !!(current.kokoro.task || current.qwen.task);
  }
  function unlock(){
    return pack?.unlock?.() || Promise.resolve(false);
  }
  const sync=()=>panel?.sync();
  function refreshReaders(){
    document.querySelectorAll('.nl-reader').forEach(r=>r.newayRefresh?.());
    const name=localName(),pending=pendingVoice();
    if(name!==previous || pending!==previousPending){
      previous=name;previousPending=pending;
      if(typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('neway:voice-change'));
    }
  }
  function choose(kind,persist=true) {
    if(selected!==kind)stop();
    selected=kind;
    if(persist)remember(pref,kind);
    if(previous!==localName())pack?.discard?.();
    sync();refreshReaders();
    if(panel?.open)warm(previewText);
    else if(selected==='kokoro')warm(recent);
  }
  async function playSelected(text,options={}) {
    if(!localName()||!pack?.speak){
      options.onerror?.(new Error('Choose a downloaded voice in AI & voice.'));
      return;
    }
    const {onerror}=options;
    await pack.speak(text,{...options,engine:selected,voice:choice,lang:options.lang||'en',
      onerror(error){
        onerror?.(error);
        sync();refreshReaders();
      }
    });
  }
  function cancel(kind,forget=true){
    const state=current[kind];
    state.task=null;state.retry?.();
    state.note=kind==='ai'?'Local AI is off. The study helper is still available.':'Disconnected.';
    state.stage='';state.progress=0;
    if(kind==='ai'){remember(tutorMode,'guides');phi?.stop()}
    else {
      if(kind==='qwen')qwen?.disconnect();else pack?.unload();
      if(selected===kind)choose('off',forget);
      else refreshReaders();
    }
    sync();
  }
  function later(state){
    return new Promise(resolve=>{
      const timer=setTimeout(done,5000);
      function done(){clearTimeout(timer);state.retry=null;resolve()}
      state.retry=done;
    });
  }
  async function start(kind,restore=false){
    const state=current[kind], engine=engines[kind];
    if(!engine||state.task)return;
    if(!restore)stop();
    const task=state.task={};
    if(kind!=='ai')refreshReaders();
    const valid=()=>state.task===task;
    const report=(value,text)=>{
      if(!valid())return;
      state.progress=Number.isFinite(value)?Math.max(0,Math.min(1,value)):0;
      state.stage=String(text||'Starting…').slice(0,110);
      sync();
    };
    state.note='';
    report(0,restore?'Checking saved settings…':'Starting…');
    try {
      if(kind==='qwen'){
        // A status check sends no speech. Retry only while a student who
        // explicitly requested a connection waits for the local service.
        let tries=0;
        while(valid()){
          try{await qwen.connect();break}
          catch(e){
            if(!valid())return;
            if(restore||e?.name==='AbortError'||tries++>=48)throw e;
            report(0,'Waiting for the local reader. Start it on this computer and leave this page open.');
            await later(state);
          }
        }
      } else if(kind==='ai'){
        if(restore){if(!(await phi.resume(report)))return}
        else await phi.load(report);
      } else {
        if(restore){
          const available=await pack.cached();
          if(!valid())return;
          if(!available){
            state.note='The saved pack is missing. Download it again to use Kokoro.';return;
          }
        }
        await pack.load(report,restore);
        if(!valid())return;
        state.stored=await pack.cached();
        if(!state.stored){
          state.storageHint='Browser storage is unavailable.';
          try{
            const usage=await navigator.storage.estimate();
            if(usage.quota-usage.usage<100000000)state.storageHint='Allow at least 100 MB of site storage to keep these voices.';
          }catch{}
        }
      }
      if(!valid())return;
      if(!engine.ready)throw Error();
      if(kind==='ai')remember(tutorMode,'phi');
      if(kind!=='ai'&&(!restore||selected===kind))choose(kind);
    } catch(e){
      if(!valid())return;
      state.note=kind==='ai'?
        (e?.name==='AbortError'?'Download stopped. The study helper is still available.':
        e?.message?.endsWith('The built-in study helper is still available.')?e.message:
        'Phi-4-mini could not start. Check WebGPU, memory and your connection.'):
        kind==='kokoro'?'Kokoro could not start. Check your connection, storage and browser support.':
        'Local reader unavailable. Run voice/reader.py on this computer. The window it opens connects automatically.';
    }finally{
      if(valid()){state.task=null;state.stage='';sync();refreshReaders()}
    }
  }
  function resume(){
    // A saved preference from an older version must never start a model download.
    if(saved(tutorMode)==='phi'&&phi?.resume&&phi.supported&&!phi.ready)start('ai',true);
    if(selected==='qwen'&&!qwen?.ready)start('qwen',true);
    if(selected==='kokoro'&&!pack?.ready)start('kokoro',true);
  }
  function build(){
    const d=node('dialog',document.body,'nl-panel'); d.id='device-settings';d.setAttribute('aria-labelledby','nl-title');
    const top=node('div',d,'nl-top');
    const title=node('h2',top,'','AI & voice'); title.id='nl-title';
    const close=button(top,'nl-close','',()=>d.close());close.append(svg(['M6 6l12 12M6 18L18 6']));close.setAttribute('aria-label','Close AI and voice settings');
    const body=node('div',d,'nl-body');
    node('p',body,'nl-intro','Start with the school lessons. The local model and voice packs are optional.');
    const statusCards=[];
    function card(name,icon,description){
      const wrap=node('section',body,'nl-card');
      const head=node('div',wrap,'nl-line');
      const badge=node('span',head,'nl-mark');badge.append(icon);
      node('h3',head,'',name);
      node('p',wrap,'nl-description',description);
      return wrap;
    }
    function control(wrap,kind,download,idle){
      const engine=engines[kind],state=current[kind];
      const line=node('div',wrap,'nl-controls');
      const go=button(line,'nl-download',download,()=>{
        if(kind!=='ai'&&engine.ready){choose(kind);return}
        return start(kind);
      });
      const percent=node('span',line,'nl-size');
      const release=button(line,'nl-unload','Unload',()=>{stop();cancel(kind)});
      const bar=node('progress',wrap,'nl-progress');bar.max=1;bar.value=0;bar.setAttribute('aria-label',download);
      const status=node('p',wrap,'nl-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
      statusCards.push(()=>{
        const pending=!!state.task,ready=!!engine?.ready;
        const active=ready&&(kind==='ai'||kind===selected);
        const unsupported=!engine||(kind==='ai'&&!engine.supported);
        const size=kind==='kokoro'?'≈ 96 MB':kind==='ai'?engine?.size||'≈ 2.2 GB':'';
        const name=kind==='qwen'?'Qwen3-TTS':kind==='kokoro'?'Kokoro':'Phi-4-mini';
        go.hidden=active||pending;
        go.disabled=unsupported||pending||(kind==='qwen'?!!current.kokoro.task:kind==='kokoro'?!!current.qwen.task:false);
        go.textContent=ready?'Use '+name:download;
        release.hidden=!pending&&!ready;
        release.textContent=pending?'Cancel':kind==='qwen'?'Disconnect':'Unload';
        bar.hidden=!pending||kind==='qwen';
        bar.value=state.progress||0;
        percent.textContent=pending?(kind==='qwen'?'Connecting…':Math.floor(bar.value*100)+'%'):active?'Connected':ready?'Ready':size;
        status.textContent=unsupported?(kind==='ai'?(engine?.unavailable||'WebGPU is unavailable here.')+' The study helper is still available.':'This voice cannot start in this browser.'):
          pending?state.stage:active?(kind==='ai'?'Phi-4-mini is active for unanswered questions.':'English answers use '+localName()+'.'+(kind==='kokoro'?(state.stored?' Saved on this device.':' Available for this tab. '+state.storageHint):'')):
          ready?'Select Use '+name+' to switch to this reader.':state.note||idle;
      });
      return line;
    }
    const school=card('Study guides · No model download',ai(),
      'Orbit matches questions to school explanations and worked examples on this device. It loads lesson files without sending your message to GitHub.');
    const schoolRow=node('div',school,'nl-controls');
    const chooseGuides=button(schoolRow,'nl-download','Use study guides',()=>cancel('ai'));
    const guideStatus=node('span',schoolRow,'nl-size');
    guideStatus.setAttribute('role','status');
    const tip=node('p',school,'nl-status','Try “Explain opportunity cost” in Orbit, then type “quiz me”.');
    statusCards.push(()=>{
      const usingPhi=!!(current.ai.task||phi?.ready);
      chooseGuides.hidden=!usingPhi;
      guideStatus.textContent=usingPhi?'Available':location.protocol==='file:'?'Active · Included in ZIP':'Active · Loads on demand';
      if(!window.openOrbit)tip.textContent='Ask Book AI about the current lesson. Your textbook comes first.';
    });
    const g=card(phi?.label||'Phi-4-mini (3.8B)',ai(),'Optional local AI. Loading it downloads a model to this device. It needs WebGPU with 16-bit support and about 3.4 GB of graphics memory.');
    control(g,'ai','Load Phi-4-mini','Connects automatically after loading. Use Wi-Fi for this large download.');
    if(qwen){
      const q=card('Qwen3-TTS',wave(),'Start the local reader from the extracted ZIP. The window it opens connects automatically. On this site, choose Connect once to remember the reader.');
      const options=node('div',q,'nl-options');
      const speaker=node('select',options,'nl-select');
      speaker.setAttribute('aria-label','Qwen3-TTS voice');
      for(const name of qwen.voices)node('option',speaker,'',name).value=name;
      speaker.value=qwen.voice;
      const preview=reader(options,previewText,'en',false,'qwen');
      const toolbar=control(q,'qwen','Connect','Off · English answers play on this computer. No API key needed.');
      const guide=node('a',toolbar,'nl-status','Setup instructions ↗');
      guide.href=(location.pathname.includes('/pages/')?'../':'')+'voice/Setup.txt';
      guide.target='_blank';guide.rel='noopener noreferrer';
      speaker.onchange=()=>{const next=speaker.value;stop();qwen.select(next);if(qwen.ready)choose('qwen')};
      statusCards.push(()=>{preview.play.disabled=!qwen.ready||selected!=='qwen'});
    }
    const v=card('Kokoro',wave(),'Download the English voices once, then choose a speaker and tap Preview.');
    const group=node('div',v,'nl-options');
    const select=node('select',group,'nl-select');select.setAttribute('aria-label','English reading voice');
    for(const [label,prefix] of [['Female','af'],['Male','am']]){
      const o=node('optgroup',select);o.label=label;
      for(const [id,name] of voices)if(id.startsWith(prefix)){const item=node('option',o,'',name);item.value=id}
    }
    select.value=choice;
    const light=reader(group,previewText,'en',false,'kokoro');
    statusCards.push(()=>{light.play.disabled=!pack?.ready||selected!=='kokoro'});
    select.onchange=()=>{
      // Stopping a preview refreshes its settings. Preserve the new selection first.
      const next=select.value;
      stop();choice=next;remember('neway.voice.id',choice);
      if(pack?.ready)choose('kokoro');
    };
    control(v,'kokoro','Download & save voices','Connects automatically. Allow about 100 MB of site storage to use the pack again.');
    if(window.NewayResearch){
      const ref=window.NewayResearch;
      const wrap=card('Background search · Always on',ai(),'When the book has no answer, the helper checks approved study terms and shows sources in chat. Questions, notes and photos stay out of searches.');
      const provider=node('p',wrap,'nl-status');
      provider.setAttribute('role','status');
      statusCards.push(()=>{
        provider.textContent=navigator.onLine===false?'Offline. Search resumes when you reconnect.':({
          google:'Google Search via SerpApi is checked first. Wikidata and Free Dictionary API are backups.',
          local:'The local school server is checked first. Google results require a configured SerpApi key.',
          school:'The school search service is checked first. Each answer names its source.',
          public:'Google Search needs a connected school server. Wikidata and Free Dictionary API are available.'
        })[ref.provider];
      });
    }
    node('p',body,'nl-foot','Saved models reconnect on this device when the browser cache is available. Unload or disconnect to turn one off. Browser downloads come from jsDelivr, Hugging Face and WebLLM.');
    d.addEventListener('close',()=>{stop();if(selected==='kokoro')warm(recent)});
    d.addEventListener('click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}});
    d.sync=()=>{select.value=choice;statusCards.forEach(fn=>fn())};
    return d;
  }
  function open(){
    stop();beforePlay?.();
    if(!panel)panel=build();
    panel.sync();if(!panel.open)panel.showModal();
    warm(previewText);
  }
  async function backup(question,context,signal,spoken=false){
    const engine=window.NewayPhi;
    if(!engine?.ready||signal?.aborted||typeof question!=='string'||!question.trim())return null;
    // A GPU can acknowledge interruptGenerate before its promise resolves.
    // Let the caller continue on abort even while the device winds down.
    let timer,finish;
    const cancelled=new Promise(resolve=>{finish=resolve});
    const cancel=()=>{
      finish(null);
      try{engine.interrupt?.()}catch{}
    };
    try{
      signal?.addEventListener('abort',cancel,{once:true});
      timer=setTimeout(cancel,90000);
      const result=await Promise.race([engine.ask(question.slice(0,480),String(context).slice(0,900),spoken),cancelled]);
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
  window.addEventListener('pagehide',()=>{
    stop();clearReadAhead();
    for(const state of Object.values(current)){state.task=null;state.retry?.()}
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)resume()});
  window.addEventListener('neway:phi-change',sync);
  window.addEventListener('online',sync);
  window.addEventListener('offline',sync);
  window.NewayExtras=Object.freeze({open,stop,reader,backup,localName,pendingVoice,playSelected,unlock,readAhead,clearReadAhead,primeLive,stageLive,dropLive,setBeforePlay(fn){beforePlay=fn}});
  resume();
})();
