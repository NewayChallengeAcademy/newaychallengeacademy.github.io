// Shared device settings for Orbit and Book AI. Speech packs can start automatically.
// The optional language models and the separate Qwen reader remain opt-in.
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
    if(selected==='quick'&&!quick?.ready&&location.protocol!=='file:'&&holdReason('voice'))return;
    if(!text||!localName()||document.hidden)return;
    pack?.prime?.(text,{engine:selected,voice:selected==='quick'?'orbit':choice,speed:readerSpeed()});
  }
  function readAhead(text){
    if(!text||typeof text!=='string'||/[ሀ-፿]/.test(text))return;
    recent=text.slice(0,200);
    if(selected==='kokoro'||selected==='quick')warm(recent);
  }
  function dropLive(){pack?.dropLive?.()}
  function primeLive(speed=readerSpeed()){
    if(selected==='quick')return warmQuick(true);
    if(selected==='kokoro' && pack?.ready && !document.hidden)
      return pack.primeReply?.({engine:selected,voice:selected==='quick'?'orbit':choice,speed});
  }
  function stageLive(text,speed=readerSpeed()){
    if((selected!=='quick'&&(selected!=='kokoro'||!pack?.ready))||document.hidden){dropLive();return false}
    return pack.stageLive?.(text,{engine:selected,voice:selected==='quick'?'orbit':choice,speed})||false;
  }
  function reader(parent,content,lang='en',withLabel=true,preview='') {
    const row=node('div',parent,'nl-reader');
    const play=button(row,'nl-play','',read);
    const setState=state=>{
      const label=withLabel
        ? (state==='playing'?'Stop reading':state==='pending'?'Cancel reading':'Read answer aloud')
        : (state==='playing'?'Stop preview':state==='pending'?'Cancel preview':'Preview '+(preview==='qwen'?'Qwen3-TTS':preview==='quick'?'Orbit Quick':'Kokoro')+' voice');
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
  const quick=window.OrbitQuick;
  const pref='neway.reader';
  const tutorMode='neway.study.mode.v1';
  const savedReader=saved(pref);
  // The old version auto-selected Kokoro even on slow processors. Start
  // with the bundled reader once, then remember an explicit change.
  const quickKey='neway.reader.choice.v2';
  let selected=['kokoro','qwen'].includes(savedReader) ? savedReader :
    (qwen?.local && savedReader!=='off' ? 'qwen' : 'off');
  if(quick?.available&&savedReader!=='off'&&!qwen?.local&&(!saved(quickKey)||savedReader==='quick'))selected='quick';
  function warmQuick(force=false){
    if(selected!=='quick'||document.hidden)return;
    if(force || location.protocol==='file:' || !holdReason('voice'))return quick?.warm();
  }
  // Automatic setup is per browser profile. Only model files and preferences
  // are involved. No audio context or microphone is opened by this code.
  const settingsURL=document.currentScript?.src;
  const modeKey='neway.speech.downloads.v1',recognitionKey='neway.speech.english.v1';
  let automatic=saved(modeKey)!=='manual' && !(savedReader==='off'&&!saved(modeKey));
  let recognition=['browser','pack'].includes(saved(recognitionKey))?saved(recognitionKey):'auto';
  let initialized=false,deferred=false,englishLoader;
  const speech={note:'Checking English recognition…',ready:'',task:null,progress:0};
  function holdReason(kind){
    if(!automatic)return 'Manual downloads are on.';
    if(navigator.onLine===false)return 'Waiting for a connection.';
    const conn=navigator.connection;
    if(conn?.saveData||['slow-2g','2g'].includes(conn?.effectiveType))return 'Waiting for a faster connection or Data Saver to turn off.';
    try{
      if(sessionStorage.getItem('neway.speech.temporary.'+kind)==='yes')
        return 'This browser could not save the pack. Download it here for this tab.';
    }catch{}
    return '';
  }
  function recordStorage(kind,stored){
    // A browser with private or disabled storage must not keep fetching
    // 100 MB every time the student moves between school pages.
    const key='neway.speech.temporary.'+kind;
    try{if(stored)sessionStorage.removeItem(key);else sessionStorage.setItem(key,'yes')}catch{}
  }
  async function localEnglish(){
    const Native=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(location.protocol==='file:' || /HeadlessChrome/.test(navigator.userAgent) || !Native?.available || window.isSecureContext===false)return 'unavailable';
    let timer;
    try{
      const check=new Native();
      if(!('processLocally' in check))return 'unavailable';
      check.processLocally=true;
      if(!check.processLocally)return 'unavailable';
      return await Promise.race([Native.available({langs:['en-US'],processLocally:true}),
        new Promise(resolve=>{timer=setTimeout(()=>resolve('unavailable'),3500)})]);
    }catch{return 'unavailable'}
    finally{clearTimeout(timer)}
  }
  async function englishModule(){
    if(window.NewayLiveASR)return window.NewayLiveASR;
    if(!settingsURL||!window.Worker||!window.WebAssembly||!navigator.mediaDevices?.getUserMedia||
        !window.isSecureContext||!(window.AudioContext||window.webkitAudioContext))return;
    if(!englishLoader)englishLoader=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      const timer=setTimeout(()=>finish(false),12000);
      function finish(ok){
        clearTimeout(timer);
        script.onload=script.onerror=null;
        script.remove?.();
        if(ok&&window.NewayLiveASR)resolve(window.NewayLiveASR);
        else reject(Error('English speech could not open.'));
      }
      script.src=new URL('../assistant/live-asr.js?v=orbit9',settingsURL).href;
      script.onload=()=>finish(true);
      script.onerror=()=>finish(false);
      document.head.append(script);
    }).catch(()=>{englishLoader=null;return undefined});
    return englishLoader;
  }
  function clearEnglish(){
    speech.task=null;
    speech.ready='';
    speech.progress=0;
    window.NewayLiveASR?.cancelSetup?.();
  }
  async function prepareEnglish(manual=false){
    if(speech.task)return;
    const task=speech.task={manual};
    const valid=()=>speech.task===task;
    const note=(message,progress=0)=>{
      if(valid()){speech.note=message;speech.progress=progress;sync()}
    };
    speech.ready='';
    note('Checking English recognition…');
    try{
      if(recognition!=='pack'){
        const native=await localEnglish();
        if(!valid())return;
        if(native==='available'){
          speech.ready='browser';
          return note('English ready · Browser on-device recognition.');
        }
        if(recognition==='browser'){
          return note(native==='downloadable'||native==='downloading'?
            'Open Live Voice to finish the browser’s English setup.':
            'This browser has no on-device English. Choose Speech pack above.');
        }
      }
      const asr=await englishModule();
      if(!valid())return;
      if(!asr?.supported)return note('Use a supported browser on the secure school website for English speech.');
      if(!asr.ready){
        const stored=await asr.cached?.();
        if(!valid())return;
        const hold=!manual&&!stored&&!asr.loading&&holdReason('english');
        if(hold)return note(hold);
        note(stored?'Opening the saved English pack…':'Preparing English recognition…');
        await asr.prepare((n,label)=>note((label||'Loading English speech…')+' '+Math.floor(n*100)+'%',n));
      }
      if(!valid())return;
      if(!asr.ready)throw Error();
      const stored=await asr.cached?.();
      if(!valid())return;
      recordStorage('english',stored);
      speech.ready='pack';
      note(stored?'English ready · Speech pack saved on this device.':'English ready for this tab. This browser could not confirm a saved copy.');
    }catch{
      note('English could not start. Check your connection and available storage, then retry.');
    }finally{
      if(valid()){
        speech.task=null;sync();
        if(speech.ready==='pack'&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('neway:english-ready'));
      }
    }
  }
  function englishPrepared(path){
    if(speech.task||speech.ready===path)return;
    if(path==='browser'){
      speech.ready=path;speech.note='English ready · Browser on-device recognition.';
    }else if(path==='pack'&&window.NewayLiveASR?.ready){
      speech.ready=path;speech.note='English ready · On-device speech pack.';
    }
    sync();
  }
  function startup(){
    initialized=true;
    deferred=document.hidden;
    if(deferred)return;
    if(selected==='off'&&saved(pref)!=='off'&&!qwen?.local)selected=quick?.available?'quick':'kokoro';
    if(selected==='quick'){
      refreshReaders();
      if(!holdReason('voice')||location.protocol==='file:')quick.lines();
      // Compile while the student reads the page. Never open a microphone.
      (window.requestIdleCallback||((fn)=>setTimeout(fn,150)))(()=>warmQuick(),{timeout:850});
    }
    if(selected==='kokoro'&&!pack?.ready&&!current.kokoro.task)start('kokoro',true);
    if(!speech.ready&&!speech.task)prepareEnglish();
  }
  let previous, previousPending;
  const engines={ai:phi,kokoro:pack,qwen};
  function localName(){
    if(selected==='quick'&&quick?.available)return 'Orbit Quick';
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
    if(persist){
      remember(pref,kind);remember(quickKey,'yes');
    }
    if(kind==='quick')warmQuick(true);
    else if(quick?.ready)quick.stop();
    if(previous!==localName())pack?.discard?.();
    sync();refreshReaders();
    if(panel?.open)warm(previewText);
    else if(selected==='kokoro'||selected==='quick')warm(recent);
  }
  async function playSelected(text,options={}) {
    if(!localName()||!pack?.speak){
      options.onerror?.(new Error('Choose a downloaded voice in AI & voice.'));
      return;
    }
    const {onerror}=options;
    await pack.speak(text,{...options,engine:selected,voice:selected==='quick'?'orbit':choice,lang:options.lang||'en',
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
      if(selected===kind)choose(quick?.available?'quick':'off',forget);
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
    const task=state.task={background:restore};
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
        const available=await pack.cached();
        if(!valid())return;
        if(restore&&!available){
          const hold=initialized?holdReason('voice'):'Checking saved voices…';
          if(hold){state.note=hold;return}
        }
        await pack.load(report,!!available);
        if(!valid())return;
        state.stored=await pack.cached();
        if(!valid())return;
        recordStorage('voice',state.stored);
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
      if(kind==='ai')remember(tutorMode,phi.choice||'phi');
      if(kind!=='ai'&&(!restore||selected===kind))choose(kind);
    } catch(e){
      if(!valid())return;
      state.note=kind==='ai'?
        (e?.name==='AbortError'?'Download stopped. The study helper is still available.':
        e?.message?.endsWith('The built-in study helper is still available.')?e.message:
        'Local AI could not start. Check WebGPU, memory and your connection.'):
        kind==='kokoro'?'Kokoro could not start. Check your connection, storage and browser support.':
        'Local reader unavailable. Run voice/reader.py on this computer. The window it opens connects automatically.';
    }finally{
      if(valid()){state.task=null;state.stage='';sync();refreshReaders()}
    }
  }
  function resume(){
    // Only restore the exact model whose successful download was saved.
    if(['lite','phi'].includes(saved(tutorMode))&&phi?.resume&&phi.supported&&!phi.ready)start('ai',true);
    if(selected==='qwen'&&!qwen?.ready)start('qwen',true);
    if(selected==='kokoro'&&!pack?.ready)start('kokoro',true);
  }
  function build(){
    const d=node('dialog',document.body,'nl-panel'); d.id='device-settings';d.setAttribute('aria-labelledby','nl-title');
    const top=node('div',d,'nl-top');
    const title=node('h2',top,'','AI & voice'); title.id='nl-title';
    const close=button(top,'nl-close','',()=>d.close());close.append(svg(['M6 6l12 12M6 18L18 6']));close.setAttribute('aria-label','Close AI and voice settings');
    const body=node('div',d,'nl-body');
    node('p',body,'nl-intro','Choose how Orbit listens, speaks and explains your lessons.');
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
      const release=button(line,'nl-unload','Unload',()=>{
        if(kind==='kokoro'&&selected==='kokoro'){
          automatic=false;remember(modeKey,'manual');
          if(speech.task&&!speech.task.manual){clearEnglish();speech.note='Manual downloads are on.'}
        }
        stop();cancel(kind);
      });
      const bar=node('progress',wrap,'nl-progress');bar.max=1;bar.value=0;bar.setAttribute('aria-label',download);
      const status=node('p',wrap,'nl-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
      statusCards.push(()=>{
        const pending=!!state.task,ready=!!engine?.ready;
        const active=ready&&(kind==='ai'||kind===selected);
        const unsupported=!engine||(kind==='ai'&&!engine.supported);
        const size=kind==='kokoro'?'≈ 96 MB':kind==='ai'?engine?.size||'':'';
        const name=kind==='qwen'?'Qwen3-TTS':kind==='kokoro'?'Kokoro':engine?.name||'local AI';
        go.hidden=active||pending;
        go.disabled=unsupported||pending||(kind==='qwen'?!!current.kokoro.task:kind==='kokoro'?!!current.qwen.task:false);
        go.textContent=ready?'Use '+name:kind==='ai'?'Load '+name:download;
        release.hidden=!pending&&!ready;
        release.textContent=pending?'Cancel':kind==='qwen'?'Disconnect':'Unload';
        bar.hidden=!pending||kind==='qwen';
        bar.value=state.progress||0;
        percent.textContent=pending?(kind==='qwen'?'Connecting…':Math.floor(bar.value*100)+'%'):active?'Connected':ready?'Ready':size;
        status.textContent=unsupported?(kind==='ai'?(engine?.unavailable||'WebGPU is unavailable here.')+' The study helper is still available.':'This voice cannot start in this browser.'):
          pending?state.stage:active?(kind==='ai'?name+' helps with questions outside the guides. Unload to switch models.':'English answers use '+localName()+'.'+(kind==='kokoro'?(state.stored?' Saved on this device.':' Available for this tab. '+state.storageHint):'')):
          ready?'Select Use '+name+' to switch to this reader.':state.note||idle;
      });
      return line;
    }
    const config=card('Voice setup',wave(),
      'Orbit Quick is built in. The first visit loads about 20 MB of voice files. Live uses on-device English or an extra speech pack of about 55 MB. Only Start live opens the microphone.');
    config.className+=' nl-packs';
    function preference(label,options,value){
      const line=node('label',config,'nl-options');
      node('span',line,'nl-description',label);
      const picker=node('select',line,'nl-select');
      picker.setAttribute('aria-label',label);
      for(const [id,title] of options)node('option',picker,'',title).value=id;
      picker.value=value;
      return picker;
    }
    const downloads=preference('Automatic downloads',[['auto','On'],['manual','Manual']],automatic?'auto':'manual');
    const listening=preference('English recognition',[['auto','Automatic'],['browser','Browser on-device'],['pack','Speech pack']],recognition);
    const english=node('div',config,'nl-controls');
    const speechInfo=node('p',english,'nl-status');
    speechInfo.setAttribute('role','status');
    const getPack=button(english,'nl-download','Set up English',()=>prepareEnglish(true));
    const stopPack=button(english,'nl-unload','Cancel',()=>{
      clearEnglish();
      speech.note='English setup paused. Tap Set up English to retry.';
      sync();
    });
    const progress=node('progress',config,'nl-progress');
    progress.max=1;progress.setAttribute('aria-label','English recognition setup');
    downloads.onchange=()=>{
      automatic=downloads.value==='auto';
      remember(modeKey,automatic?'auto':'manual');
      if(!automatic){
        if(current.kokoro.task?.background)cancel('kokoro',false);
        if(speech.task&&!speech.task.manual)clearEnglish();
      }else if(selected==='off'){
        selected=quick?.available?'quick':'kokoro';remember(pref,selected);
      }
      startup();sync();
    };
    listening.onchange=()=>{
      recognition=listening.value;
      remember(recognitionKey,recognition);
      clearEnglish();
      prepareEnglish();
    };
    statusCards.push(()=>{
      downloads.value=automatic?'auto':'manual';
      listening.value=recognition;
      if(speech.ready==='pack'&&!window.NewayLiveASR?.ready){
        speech.ready='';speech.note='English recognition needs to restart.';
      }
      speechInfo.textContent=speech.note;
      getPack.hidden=!!speech.task||!!speech.ready;
      getPack.textContent=recognition==='browser'?'Check again':speech.note.includes('retry')?'Retry English':'Set up English';
      stopPack.hidden=!speech.task;
      progress.hidden=!speech.task||!speech.progress;
      progress.value=speech.progress;
    });
    if(quick?.available){
      const q=card('Orbit Quick',wave(),'Built-in English voice for Live and Read aloud. Speech stays on this device.');
      const toolbar=node('div',q,'nl-controls');
      const use=button(toolbar,'nl-download','Use Orbit Quick',()=>choose('quick'));
      const demo=reader(toolbar,previewText,'en',false,'quick');
      const info=node('p',q,'nl-status');
      statusCards.push(()=>{
        const chosen=selected==='quick';
        use.hidden=chosen;demo.play.disabled=!chosen;
        info.textContent=chosen?'Selected · '+(quick.note||'Ready for common replies'):'Included with the site';
      });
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
    const g=card('Local AI · Optional',ai(),'Choose a tutor for grammar, math and other questions.');
    const modelRow=node('div',g,'nl-options');
    const model=node('select',modelRow,'nl-select');
    model.setAttribute('aria-label','Local AI model');
    if(phi?.select)node('option',model,'','Qwen2.5 · 1.5B · Light').value='lite';
    node('option',model,'','Phi-4-mini · 3.8B').value='phi';
    const requirements=node('p',g,'nl-status');
    model.onchange=()=>{
      if(phi?.select&&!current.ai.task&&!phi.ready){
        current.ai.note='';
        phi.select(model.value);
      }
      sync();
    };
    statusCards.push(()=>{
      model.value=phi?.choice||'phi';
      model.disabled=!phi?.select||!!current.ai.task||!!phi.ready;
      requirements.textContent=model.value==='lite'?
        'Needs WebGPU and about 1.6–1.9 GB of graphics memory. Allow 1.2 GB of free storage.':
        'Needs 16-bit WebGPU and about 3.4 GB of graphics memory. Allow 2.5 GB of free storage.';
    });
    control(g,'ai','Load local AI','Loads only when you choose it. Reconnects from the browser cache.');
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
    const v=card('Kokoro',wave(),'Choose an English voice and tap Preview. The school site checks for a saved pack on each visit.');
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
    d.addEventListener('close',()=>{stop();if(selected==='kokoro'||selected==='quick')warm(recent)});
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
      timer=setTimeout(cancel,spoken?4200:18000);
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
  if(document.readyState==='complete')startup();
  else window.addEventListener('DOMContentLoaded',startup,{once:true});
  window.addEventListener('pageshow',e=>{if(e.persisted){resume();startup()}});
  document.addEventListener('visibilitychange',()=>{
    if(deferred&&!document.hidden)startup();
  });
  window.addEventListener('neway:phi-change',sync);
  window.addEventListener('orbit:quick',sync);
  window.addEventListener('online',()=>{sync();if(initialized)startup()});
  if(typeof navigator!=='undefined')navigator.connection?.addEventListener?.('change',()=>{
    if(initialized&&!holdReason('voice')&&[speech.note,current.kokoro.note].some(x=>x?.includes('Data Saver')))startup();
  });
  window.addEventListener('offline',sync);
  window.NewayExtras=Object.freeze({englishModule,englishPrepared,get englishMode(){return recognition},
    warmQuick,open,stop,reader,backup,localName,pendingVoice,playSelected,unlock,readAhead,clearReadAhead,primeLive,stageLive,dropLive,setBeforePlay(fn){beforePlay=fn}});
  resume();
})();
