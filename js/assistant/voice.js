// Orbit Live owns the live microphone, a private draft, and a selected neural reader.
// Spoken words never pass through the chat input or HTML form.
window.orbitVoice = function (get, resize, reportError, onUtterance, onEnd, onCaption, onDraft) {
  'use strict';
  const extras=window.NewayExtras;
  const rootScript=document.currentScript?.src || document.querySelector?.('script[src*="assistant/voice.js"]')?.src;
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  const chat=get(), call=get("call"), input=get("input");
  const status=get("voice-status"), preview=get("preview"), read=get("read");
  const start=get("start"), talk=get("talk"), end=get("end"), mute=get("mute");
  const confirm=get("confirm"), handsfree=get("handsfree"), packButton=get("mic-pack");
  const packAlt=get("pack-alt"),setupVoice=get("setup-voice"),micHint=get("mic-hint"),speed=get("speed");
  const locale="en-US", pause=get("pause"), model=()=>extras.localName();
  const pauses=["650","1200","2500","5000"];
  const speechKey="neway-speech-v1";
  let live=false, muted=false, enabled=false, lockedVoice="", pendingReply=false;
  let speaking, recognition, route="", setup="", generation=0, fallbackLoader;
  let quietTimer,retryMic,draftTimer,followUp,quietSince,rapidStops=0;
  let pendingWords=false,lastWords="",stagedWords="";
  let rate="1",pauseMs=650;
  try {
    const saved=JSON.parse(localStorage.getItem(speechKey));
    if(["0.88","1","1.12"].includes(saved?.speed))rate=saved.speed;
    if(pauses.includes(String(saved?.pause)))pauseMs=Number(saved.pause);
  }catch{}
  speed.value=rate;
  if(pause)pause.value=String(pauseMs);
  function saveSettings(){
    try{localStorage.setItem(speechKey,JSON.stringify({speed:rate,pause:String(pauseMs)}))}catch{}
  }
  const unlock=()=>extras.unlock?.();
  function caption(who="",words="",durationMs){
    try{onCaption?.(who,words,durationMs)}catch{}
  }
  // Feed only amplitude to the display. Browser speech events have no sample
  // levels, so the bars follow speech start/end there without opening another mic.
  // The audio callback can run faster than the screen. Render the peak once
  // per display frame, with a short release so quiet syllables remain visible.
  let meterFrame=0, peak=0, envelope=0, previousTime=0;
  function renderMeter(time){
    meterFrame=0;
    const elapsed=previousTime?Math.max(0,time-previousTime):0;
    previousTime=time;
    envelope=Math.max(peak,envelope*Math.exp(-elapsed/84));
    peak=0;
    call.style.setProperty("--level",envelope.toFixed(3));
    if(envelope>.005)meterFrame=requestAnimationFrame(renderMeter);
  }
  function setLevel(value){
    if(document.hidden)return;
    peak=Math.max(peak,Number.isFinite(value)?Math.min(value,1):0);
    // Silence after the release needs no further style writes.
    if(!meterFrame&&peak>.005)meterFrame=requestAnimationFrame(renderMeter);
  }
  function resetLevel(){
    if(meterFrame)cancelAnimationFrame(meterFrame);
    meterFrame=peak=envelope=previousTime=0;
    call.style.removeProperty("--level");
  }
  function state(name){
    if(!live)return;
    const labels={listening:"Listening",heard:"You are speaking",waiting:"Waiting for you to finish",
      thinking:"Orbit is thinking",speaking:"Orbit is speaking",muted:"Muted",connecting:"Connecting"};
    if(call.dataset.state===name)return;
    resetLevel();
    call.dataset.state=name;
    call.dataset.speaker=name==="muted"?"muted":name==="thinking"||name==="speaking"?"orbit":"you";
    get("call-state").textContent=labels[name]||"";
  }
  function thinking(on){
    pendingReply=on;
    if(live){
      if(on)state("thinking");
      return;
    }
    get("visual").dataset.state=on?"thinking":"idle";
  }
  function refresh(){
    const name=model(), pending=extras.pendingVoice?.();
    const info=name || (pending?"Loading voice…":"Set up voice");
    const label=get("reader-label");
    if(label.textContent!==info){
      label.textContent=info;
      label.dataset.provider=name?"local-ai":"";
    }
    const speaker=get("speaker");
    if(speaker.options[0]?.text!==info)speaker.replaceChildren(new Option(info,"selected"));
    speaker.disabled=true;
    get("voice-info").textContent=name?"English replies use "+name+". Change the speaker in AI & voice.":
      pending?"Preparing the English voice…":"Open AI & voice to choose an English voice.";
    preview.disabled=speed.disabled=!name;
    if(!name)enabled=false;
    read.setAttribute("aria-pressed",String(enabled));
    read.title=enabled?"Turn off spoken replies":name?"Read replies aloud":"Set up voice";
    const span=read.querySelector("span");
    if(span)span.textContent=enabled?"Audio on":"Audio off";
    status.textContent=name?"Live Voice · "+pauseMs/1000+" seconds of quiet before replying":"";
  }
  function showCall(show){
    chat.classList.toggle("voice-call",show);
    for(const id of ["panel","controls","scroll","form"])get(id).hidden=show;
    call.hidden=end.hidden=!show;
    if(show){
      input.blur();
      mute.setAttribute("aria-pressed","false");
      mute.setAttribute("aria-label","Mute microphone");
      mute.title="Mute microphone";
      call.dataset.muted="false";
      state("connecting");
      end.focus();
    }else{
      get("call-state").textContent="";
      call.dataset.state="idle";
      delete call.dataset.speaker;
      resetLevel();
    }
  }
  // Look ahead only on a settled draft. A new word invalidates both the local
  // lookup and its one-use voice clip. A real submission claims that clip.
  function cancelQuiet(submitting=false){
    clearTimeout(quietTimer);quietTimer=undefined;
    clearTimeout(draftTimer);
    quietSince=undefined;
    const hadDraft=!!stagedWords;
    stagedWords="";
    if(hadDraft&&!submitting){
      try{onDraft?.("")}catch{}
      extras.dropLive?.();
    }
  }
  function releaseMic(submitting=false){
    const mic=recognition;
    recognition=null;
    cancelQuiet(submitting);
    clearTimeout(retryMic);
    clearTimeout(followUp);
    lastWords="";pendingWords=false;rapidStops=0;
    try{mic?.abort()}catch{}
  }
  function clearPlaying(){
    const old=speaking;
    speaking=null;
    if(old?.button)old.button.textContent=old.button===preview?"Preview":"Read draft aloud";
    if(old)extras.stop();
    get("stop").hidden=true;
  }
  function stop(){
    const wasLive=live;
    live=false;muted=false;lockedVoice="";
    generation++;
    releaseMic();
    clearPlaying();
    route="";
    confirm.hidden=true;
    start.setAttribute("aria-expanded","false");
    start.hidden=talk.hidden=status.hidden=false;
    if(wasLive){
      pendingReply=false;
      caption();
      extras.dropLive?.();
      onEnd();
      showCall(false);
      resize();
      if(chat.open&&!document.hidden)start.focus();
    }
    get("visual").dataset.state=pendingReply?"thinking":"idle";
    refresh();
  }
  function endWithNotice(note){
    stop();
    status.textContent=note;
    // Voice controls sit in the preferences pane, where the chat status
    // line is hidden. Give a failed preview a visible, announced explanation.
    if(!get("preferences").hidden)get("settings-error").textContent=note;
  }
  function setupLocalVoice(){
    handsfree.hidden=packAlt.hidden=packButton.hidden=true;
    setupVoice.hidden=false;
    micHint.textContent=extras.pendingVoice?.()?"Preparing English voices. Check progress in AI & voice.":
      "Choose a downloaded English voice for Live. The microphone stays off until you start.";
  }
  function primeVoice(){
    // Only the voice's built-in clarification can be prepared before a call.
    // Preparation is optional and never delays the microphone or uses a draft.
    if(!model()||document.hidden||!chat.open)return;
    try{Promise.resolve(extras.primeLive?.(Number(rate))).catch(()=>{})}catch{}
  }
  function showSetup(){
    if(live||!chat.open||document.hidden||pendingReply||input.value.trim()||start.disabled)return;
    stop();
    confirm.hidden=false;
    status.hidden=talk.hidden=start.hidden=true;
    start.setAttribute("aria-expanded","true");
    get("cancel").focus();
    if(!model())return setupLocalVoice();
    primeVoice();
    inspectSpeech();
  }
  setupVoice.onclick=()=>{
    if(confirm.hidden||setupVoice.hidden)return;
    stop();extras.open();
    document.getElementById("device-settings")?.addEventListener("close",()=>{
      if(chat.open&&!document.hidden)showSetup();
    },{once:true});
  };
  read.onclick=()=>{
    if(!model())return extras.open();
    stop();enabled=!enabled;
    if(enabled)unlock();
    refresh();
  };
  function finishTurn(){
    if(!live)return;
    if(!chat.open||document.hidden)return stop();
    caption();
    if(muted){state("muted");return}
    state("connecting");
    const id=generation;
    followUp=setTimeout(()=>{if(id===generation&&live&&!muted)listen()},pauseMs<=1200?140:420);
  }
  function spokenText(text){
    const message=phrases(String(text||""),"en");
    return live ? message.replace(/\btype (?=[“"‘])/gi,"say ").replace(/\btap send\b/gi,"finish speaking") : message;
  }
  function stage(text,confirmed=false){
    if(!live||muted||speaking||!chat.open||document.hidden||
       (confirmed?!pendingReply:!stagedWords||pendingReply)||
       !text||model()!==lockedVoice||/[ሀ-ፚ]/.test(text))return;
    return extras.stageLive?.(spokenText(text),Number(rate));
  }
  function play(text,button=null,lang="en"){
    if(!live){
      const toggle=button&&speaking?.button===button;
      stop();
      if(toggle)return;
      if(button===preview)get("settings-error").textContent="";
    }
    if(!model()||(live&&model()!==lockedVoice))return endWithNotice("Select a voice in AI & voice.");
    if((lang&&lang!=="en"&&!/^en[-_]/i.test(lang))||/[ሀ-ፚ]/.test(text)){
      return endWithNotice("This voice supports English only.");
    }
    const message=spokenText(text);
    if(!message)return endWithNotice("No spoken answer available.");
    const job=speaking={button};
    if(button)button.textContent=button===preview?"Stop":"Stop reading";
    if(!live){
      get("stop").hidden=!!button;
      status.textContent="Starting · "+model();
      unlock();
    }
    const failed=()=>{if(speaking===job)endWithNotice("Voice paused. Check AI & voice.")};
    try{
      Promise.resolve(extras.playSelected(message,{
        lang:"en",speed:Number(rate),
        onlevel:live?value=>{
          if(live&&speaking===job&&call.dataset.state==="speaking")setLevel(value);
        }:undefined,
        // The audio player is the only source of Orbit caption timing.
        // A pending model or slow speaker must never reveal the reply early.
        onphrase:live?(phrase,durationMs)=>{
          if(!live||speaking!==job||!job.started)return;
          caption("orbit",phrase,durationMs);
        }:undefined,
        onstart(){
          if(speaking!==job)return;
          job.started=true;
          if(live)state("speaking");
          else status.textContent="Speaking · "+model();
        },
        onend(){
          if(speaking!==job)return;
          speaking=null;
          if(button)button.textContent=button===preview?"Preview":"Read draft aloud";
          get("stop").hidden=true;
          if(live)finishTurn();else refresh();
        },
        onerror:failed
      })).catch(failed);
    }catch{failed()}
  }
  // Recognition.install can hang, or finish before available() catches up.
  // Only the readiness check can enable Start live. It never opens the mic.
  const activeSetup=id=>id===generation&&!confirm.hidden&&chat.open;
  const canDictate=()=>location.protocol!=="file:"&&!/HeadlessChrome/.test(navigator.userAgent)&&!!Recognition&&typeof Recognition.available==="function";
  const canUsePack=()=>!!(window.NewayLiveASR?.supported || (rootScript &&
    window.isSecureContext!==false && navigator.mediaDevices?.getUserMedia &&
    window.Worker && window.WebAssembly && (window.AudioContext||window.webkitAudioContext)));
  function reveal(button){
    if(document.hidden||button.hidden||confirm.hidden||!chat.open)return;
    button.scrollIntoView?.({block:"nearest",inline:"nearest"});
  }
  function readyToStart(path){
    if(!model())return setupLocalVoice();
    setup="";
    route=path;
    extras.englishPrepared?.(path==="native"?"browser":"pack");
    handsfree.hidden=handsfree.disabled=false;
    packAlt.hidden=packButton.hidden=setupVoice.hidden=true;
    micHint.textContent="English speech is ready. Tap Start live to talk. "+model()+" · Stays open during silence";
    reveal(handsfree);
  }
  async function boundedCheck() {
    if(!canDictate()||window.isSecureContext===false)return "unavailable";
    let guard;
    try {
      const mic=new Recognition();
      if(!("processLocally" in mic))return "unavailable";
      mic.processLocally=true;
      if(!mic.processLocally)return "unavailable";
      return await Promise.race([
        Recognition.available({langs:[locale],processLocally:true}),
        new Promise(resolve=>{guard=setTimeout(()=>resolve("unavailable"),3600)})
      ]);
    } catch{return "unavailable"}
    finally {clearTimeout(guard)}
  }
  function checkPack(){
    if(window.NewayLiveASR||!canUsePack())return Promise.resolve();
    if(extras.englishModule)return extras.englishModule();
    return fallbackLoader ||= new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      const timer=setTimeout(()=>finish(false),9000);
      function finish(ok){
        clearTimeout(timer);
        script.onload=script.onerror=null;
        script.remove();
        if(ok&&window.NewayLiveASR)resolve();
        else reject(Error("Offline speech could not open"));
      }
      script.src=new URL("live-asr.js?v=orbit9",rootScript).href;
      script.onload=()=>finish(true);
      script.onerror=()=>finish(false);
      document.head.append(script);
    }).catch(()=>{fallbackLoader=null});
  }
  async function alternative(id, reason="", download=false) {
    if(!activeSetup(id))return;
    handsfree.hidden=packButton.hidden=packAlt.hidden=true;
    micHint.textContent=reason || "Checking the English speech pack…";
    await checkPack();
    if(!activeSetup(id))return;
    const backup=window.NewayLiveASR;
    if(backup?.supported){
      if(backup.ready)return readyToStart("pack");
      setup="pack";
      if(download||backup.loading)return loadPack(id,backup);
      packButton.disabled=false;
      packButton.hidden=false;
      packButton.textContent="Use speech pack ("+backup.sizeLabel+")";
      micHint.textContent=(reason?reason+" ":"")+"Tap below for on-device English recognition. The microphone stays off until you start.";
    }else{
      setup="retry";
      packButton.disabled=false;
      packButton.hidden=false;
      packButton.textContent="Check again";
      micHint.textContent=reason || (canUsePack()?"The speech pack couldn’t open. Check your connection and retry.":
        "Speech recognition isn’t available. Open the school site in Chrome over HTTPS and check microphone access.");
    }
    reveal(packButton);
  }
  async function loadPack(id,backup){
    packButton.hidden=false;
    packButton.disabled=true;
    packButton.textContent="Loading speech…";
    micHint.textContent="Opening English speech…";
    reveal(packButton);
    try {
      await backup.prepare((part,label)=>{
        if(activeSetup(id))micHint.textContent=(label||"Loading speech")+" · "+Math.round(100*part)+"%";
      });
      if(activeSetup(id)&&backup.ready)return readyToStart("pack");
    }catch{}
    if(activeSetup(id))return alternative(id,"English speech didn’t load. Check your connection and available space, then retry.");
  }
  async function watchNative(id,install){
    packButton.disabled=true;
    packButton.hidden=false;
    packButton.textContent="Setting up…";
    packAlt.hidden=!canUsePack();
    micHint.textContent="Your browser is setting up English. Keep this page open.";
    reveal(packAlt.hidden?packButton:packAlt);
    const started=performance.now();
    let failed=false,offered=false;
    // Start installation in the original button gesture. The browser might
    // never settle this promise, so also check actual availability in parallel.
    if(install){
      let timer;
      try {
        const result=Promise.resolve(Recognition.install({langs:[locale],processLocally:true}))
          .then(ok=>{failed=ok===false},()=>{failed=true});
        await Promise.race([result,new Promise(resolve=>{timer=setTimeout(resolve,1100)})]);
      } catch{failed=true}
      finally{clearTimeout(timer)}
    }
    while(activeSetup(id)){
      const current=await boundedCheck();
      if(!activeSetup(id))return;
      if(current==="available")return readyToStart("native");
      const elapsed=performance.now()-started;
      if(!offered&&(failed||elapsed>=8500)){
        offered=true;
        await alternative(id,failed?"Browser setup didn’t finish.":"Your browser is still setting up English.");
        if(!activeSetup(id)||route)return;
      }
      if(elapsed>=60000){
        micHint.textContent=setup==="pack"?"Browser setup timed out. Use the speech pack below or reopen Live to check again.":
          "Browser setup timed out. Check storage and your connection, then tap Check again.";
        reveal(packButton);
        return;
      }
      if(!offered&&elapsed>=2400){
        micHint.textContent=(current==="downloading"?"Downloading English…":"Checking English speech…")+
          (packAlt.hidden?" You can cancel and check again.":" You can also use the speech pack below.");
      }
      await new Promise(resolve=>setTimeout(resolve,offered?2500:1200));
    }
  }
  async function inspectSpeech(){
    const id=generation;
    setup=route="";
    handsfree.hidden=packButton.hidden=packAlt.hidden=setupVoice.hidden=true;
    micHint.textContent="Checking speech support…";
    if(extras.englishMode==="pack")return alternative(id);
    if(extras.englishMode!=="browser"){
      if(window.NewayLiveASR?.ready)return readyToStart("pack");
      if(window.NewayLiveASR?.loading)return alternative(id);
    }
    const state=await boundedCheck();
    if(!activeSetup(id))return;
    if(state==="available") return readyToStart("native");
    if(state==="downloading")return watchNative(id,false);
    if(state==="downloadable"&&typeof Recognition.install==="function"){
      setup="native";
      packButton.textContent="Set up English speech";
      packButton.disabled=false;
      packButton.hidden=false;
      packAlt.hidden=!canUsePack();
      micHint.textContent=packAlt.hidden?"Set up English once. Audio stays on your device.":
        "Choose either option. Both recognize English on your device.";
      reveal(packButton);
      return;
    }
    return alternative(id);
  }
  packButton.onclick=()=>{
    if(!activeSetup(generation)||document.hidden||packButton.hidden||packButton.disabled)return;
    const id=++generation;
    if(setup==="native")return watchNative(id,true);
    if(setup==="pack")return alternative(id,"",true);
    return inspectSpeech();
  };
  packAlt.onclick=()=>{
    if(!activeSetup(generation)||document.hidden||packAlt.hidden)return;
    return alternative(++generation,"",true);
  };
  function phrases(text, lang) {
    let clean = text
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/^\s*(\d{1,2})[.)]\s+/gm, "$1, ")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/(\d)\s*\*\s*(?=\d)/g,"$1 × ")
      .replace(/[*_#\x60]/g, "")
      .replace(/[^\S\n]+/gu, " ")
      .replace(/\p{Extended_Pictographic}/gu, "")
      .replace(/([^\s.!?።:])\s*\n/g, "$1. ")
      .replace(/\s+/g, " ")
      .trim();
    if (lang === "en")
      clean = clean
        .replace(/×/g, " times ")
        .replace(/÷/g, " divided by ")
        .replace(/=/g, " equals ")
        .replace(/²/g, " squared ")
        .replace(/³/g, " cubed ")
        .replace(/π/g, " pi ")
        .replace(/\bAI\b/g, "A I")
        .replace(/(\d)\s*−\s*(\d)/g, "$1 minus $2");
    if (lang === "en") clean = clean
      .replace(/(\d)\s*\+\s*(?=\d)/g, "$1 plus ")
      .replace(/(\d)\s*-\s*(?=\d)/g, "$1 minus ")
      .replace(/(\d)\s*\/\s*(?=\d)/g, "$1 over ");
    return clean;
  }
  start.onclick=talk.onclick=showSetup;
  get("cancel").onclick=()=>{stop();start.focus()};
  handsfree.onclick=()=>{
    if(!activeSetup(generation)||document.hidden||handsfree.hidden||!route||start.disabled||input.value.trim()||pendingReply)return;
    if(!model())return setupLocalVoice();
    unlock();
    primeVoice();
    live=true;
    lockedVoice=model();
    generation++;
    confirm.hidden=true;
    start.setAttribute("aria-expanded","false");
    showCall(true);
    listen();
  };
  end.onclick=()=>stop();
  mute.onclick=()=>{
    if(!live)return;
    muted=!muted;
    call.dataset.muted=String(muted);
    mute.setAttribute("aria-pressed",String(muted));
    mute.title=muted?"Unmute microphone":"Mute microphone";
    mute.setAttribute("aria-label",mute.title);
    if(muted){
      releaseMic();
      extras.dropLive?.();
      if(!speaking)caption();
      if(!speaking&&!pendingReply)state("muted");
    }else if(!pendingReply&&!speaking)listen();
  };
  function turnPause(){
    if(pauseMs>1200)return pauseMs;
    // Recognizers sometimes finalize the first half of a question. Allow a
    // longer breath after an unfinished thought, without slowing full turns.
    const text=lastWords.trim().replace(/[.,:;!?…]+$/,"");
    const incomplete=/^(?:please\s+)?(?:tell me|can you|could you|explain|define|show me|i want to know|what is|what are|how do i)$|\b(?:and|but|because|or|if|so that|to|the|a|an|of|for|about|with|between|plus|minus|times|divided by|equals|um+|uh+)$|[+*/=\-]$/i;
    return incomplete.test(text)?2500:pauseMs;
  }
  function quietAfterFinal(when=performance.now(),grace=0){
    if(!live||muted||pendingWords||!lastWords)return;
    // Keep an already prepared answer through a browser recognizer restart.
    clearTimeout(quietTimer);
    clearTimeout(draftTimer);
    const id=generation;
    quietSince=when;
    const deadline=when+turnPause()+grace;
    state("waiting");
    const draftDelay=pauseMs===5000?350:pauseMs===650?25:80;
    if(onDraft&&stagedWords!==lastWords&&deadline-performance.now()>draftDelay){
      draftTimer=setTimeout(()=>{
        if(id!==generation||!live||muted||pendingReply||document.hidden||!chat.open||speaking||
           recognition?.pending||pendingWords||!lastWords)return;
        stagedWords=lastWords;
        // Speculative preparation is optional. It must never delay the turn.
        try{Promise.resolve(onDraft(lastWords)).catch(()=>{})}catch{}
      },draftDelay);
    }
    quietTimer=setTimeout(()=>{
      quietTimer=undefined;
      if(id!==generation||!live||muted||pendingReply||document.hidden||!chat.open||speaking)return;
      if(!recognition||recognition.pending||pendingWords||!lastWords)return;
      if(model()!==lockedVoice)return endWithNotice("Reconnect your voice in AI & voice.");
      const words=lastWords;
      releaseMic(true);
      caption();
      thinking(true);
      Promise.resolve(onUtterance(words)).catch(()=>{
        if(live&&generation===id)endWithNotice("Voice call paused. Please reconnect.");
      });
    },Math.max(0,deadline-performance.now()));
  }
  function listen(){
    if(!live||muted||recognition||speaking||pendingReply)return;
    if(!chat.open||document.hidden)return stop();
    if(model()!==lockedVoice)return endWithNotice("Reconnect your voice in AI & voice.");
    const existing=lastWords;
    let mic;
    try{
      mic=route==="pack"?window.NewayLiveASR.create():new Recognition();
      mic.lang=locale;
      if(route!=="pack"){
        if(!("processLocally" in mic))throw Error();
        mic.processLocally=true;
        if(!mic.processLocally)throw Error();
      }
      mic.continuous=true;
      mic.interimResults=true;
    }catch{return endWithNotice("Speech couldn’t start. Check microphone access.")}
    recognition=mic;
    const valid=()=>recognition===mic&&live&&!muted&&chat.open&&!document.hidden&&!pendingReply;
    if(route==="pack")mic.onlevel=value=>{
      if(valid()&&call.dataset.state==="heard")setLevel(value);
    };
    const startedAt=performance.now();
    let heard=false,interim=false,activeSpeech=false,awaitingResult=false,quietAt;
    mic.onspeechstart=()=>{
      if(!valid())return;
      pendingWords=activeSpeech=awaitingResult=true;
      quietAt=undefined;
      cancelQuiet();
      state("heard");
    };
    mic.onspeechend=mic.onsoundend=()=>{
      if(!valid())return;
      if(!activeSpeech){
        // A short sound can briefly hold a pending send without becoming a word.
        if(route==="pack"&&!mic.pending&&!interim&&lastWords){
          pendingWords=false;
          quietAfterFinal(mic.lastSpeechEnd || quietSince);
        }
        return;
      }
      activeSpeech=false;
      quietAt=performance.now();
      if(!interim&&!mic.pending){
        pendingWords=false;
        // A native recognizer may finish decoding after speechend without
        // an interim result. Count that time and protect any earlier words.
        const decoding=route==="native"&&awaitingResult;
        if(lastWords)quietAfterFinal(quietAt,decoding?650:0);
        else state("listening");
        if(!decoding)quietAt=undefined;
      }
    };
    // An unrecognized sound is not an error. Discard only the uncertain
    // syllables and keep listening in the same call.
    mic.onnomatch=()=>{
      if(!valid()||mic.pending)return;
      pendingWords=interim=activeSpeech=awaitingResult=false;
      if(lastWords){
        caption("you",lastWords);
        quietAfterFinal(mic.lastSpeechEnd||quietAt);
      }else{
        caption();
        state("listening");
      }
      quietAt=undefined;
    };
    mic.onresult=event=>{
      if(!valid())return;
      const results=Array.from(event.results);
      const join=rows=>[existing,...rows.map(row=>row[0]?.transcript?.trim())].filter(Boolean).join(" ");
      const draft=join(results);
      if(!draft)return mic.onnomatch();
      awaitingResult=false;
      heard=true;
      rapidStops=0;
      // Duplicate notifications for an unchanged final must not restart
      // the pause or throw away audio already being made for this turn.
      if(draft===lastWords&&quietTimer!==undefined&&!results.some(r=>!r.isFinal)&&!mic.pending)return;
      cancelQuiet();
      if(draft.length>2000)return endWithNotice("That was too long. Try a shorter question.");
      interim=results.some(r=>!r.isFinal);
      // Interim text belongs only in the current caption. An automatic
      // restart must never submit an uncertain fragment as a final answer.
      lastWords=interim?join(results.filter(r=>r.isFinal)):draft;
      caption("you",draft);
      // Some native engines keep speechstart active until the entire
      // session closes. A stable final may be used after extra grace.
      // Any new sound of speech, result or explicit end revises that wait.
      const waitingForEnd=route==="native"&&activeSpeech&&!interim&&!mic.pending;
      pendingWords=interim||(activeSpeech&&!waitingForEnd)||!!mic.pending;
      if(pendingWords){state("heard");return}
      const when=route==="pack"&&Number.isFinite(mic.lastSpeechEnd)?mic.lastSpeechEnd:quietAt??performance.now();
      quietAfterFinal(when,waitingForEnd?(pauseMs===650?350:650):0);
      quietAt=undefined;
    };
    // A browser may finish recognition between sentences. Keep the selected
    // deadline and the private draft across short, automatic restarts.
    function ended(){
      if(!valid())return;
      recognition=null;
      if(interim||activeSpeech||mic.pending||pendingWords){
        pendingWords=false;
        if(lastWords){
          caption("you",lastWords);
          quietAfterFinal(quietSince);
        }else{
          caption();
          state("listening");
        }
      }
      // Some browsers close their recognition session on silence. Re-arm
      // automatically, with bounded backoff for repeated immediate ends.
      if(heard||performance.now()-startedAt>1400)rapidStops=0;
      else rapidStops=Math.min(6,rapidStops+1);
      const id=generation;
      const delay=lastWords?140:Math.min(3200,140*2**Math.max(0,rapidStops-1));
      retryMic=setTimeout(()=>{if(id===generation)listen()},delay);
    }
    function failed(event){
      if(!valid())return;
      const code=event?.error||event?.name;
      if(code==="no-speech"){ended();return}
      if(route==="native"&&["language-not-supported","language-unavailable","network"].includes(code)){
        stop();
        confirm.hidden=false;
        status.hidden=talk.hidden=start.hidden=true;
        start.setAttribute("aria-expanded","true");
        return alternative(generation,"Your browser couldn’t start English speech.");
      }
      endWithNotice(["not-allowed","service-not-allowed","NotAllowedError","SecurityError"].includes(code)
        ?"Microphone blocked. Allow microphone access for this site and reopen Live."
        :"Microphone unavailable. Check your microphone and try again.");
    }
    mic.onerror=failed;
    mic.onend=ended;
    mic.onstart=()=>{if(valid()&&!lastWords)state("listening")};
    try {
      const task=mic.start();
      task?.catch?.(failed);
      if(existing&&lastWords&&quietTimer===undefined)quietAfterFinal(quietSince);
    }catch(error){failed(error)}
  }
  preview.onclick=()=>play("Hi, I’m Orbit.",preview);
  get("stop").onclick=()=>stop();
  speed.onchange=()=>{
    stop();rate=speed.value;
    saveSettings();
  };
  if(pause)pause.onchange=()=>{
    if(!pauses.includes(pause.value)||live){pause.value=String(pauseMs);return}
    pauseMs=Number(pause.value);
    saveSettings();refresh();
  };
  window.addEventListener("neway:english-ready",()=>{
    if(!live&&model()&&activeSetup(generation)&&!route&&extras.englishMode!=="browser"&&window.NewayLiveASR?.ready)
      readyToStart("pack");
  });
  window.addEventListener("neway:voice-change",()=>{
    if(live&&lockedVoice!==model())return endWithNotice("Voice changed. Reopen Live to continue.");
    if(!live&&speaking)clearPlaying();
    refresh();
    if(!confirm.hidden){generation++;if(model()){primeVoice();inspectSpeech()}else setupLocalVoice()}
    resize();
  });
  document.addEventListener("visibilitychange",()=>{
    // A system language installer can temporarily hide the page. Keep setup
    // and its result, but always stop an actual microphone or playback.
    if(document.hidden){if(live||speaking||confirm.hidden)stop();return}
    if(!confirm.hidden)reveal(!handsfree.hidden?handsfree:!packButton.hidden?packButton:setupVoice);
  });
  chat.addEventListener("close",()=>{if(!chat.open){enabled=false;stop()}});
  refresh();
  return {
    get enabled(){return enabled},
    get live(){return live},
    stop, play, stage, thinking, unlock, endWithNotice,
    resetAccess(){enabled=false;stop()},
    prepare:stop,
    interrupt(){if(live||speaking||!confirm.hidden)stop()},
    stopPreview(){if(speaking?.button===preview)stop()}
  };
};
