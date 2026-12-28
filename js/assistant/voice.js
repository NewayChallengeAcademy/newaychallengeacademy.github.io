// Orbit Live owns the live microphone, a private draft, and a selected neural reader.
// Spoken words never pass through the chat input or HTML form.
window.orbitVoice = function (get, resize, reportError, onUtterance, onEnd) {
  'use strict';
  const extras=window.NewayExtras;
  const rootScript=document.currentScript?.src || document.querySelector?.('script[src*="assistant/voice.js"]')?.src;
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  const chat=get(), call=get("call"), input=get("input");
  const status=get("voice-status"), preview=get("preview"), read=get("read");
  const start=get("start"), talk=get("talk"), end=get("end"), mute=get("mute");
  const confirm=get("confirm"), handsfree=get("handsfree"), packButton=get("mic-pack");
  const setupVoice=get("setup-voice"),micHint=get("mic-hint"),speed=get("speed");
  const locale="en-US",pauseMs=5000, model=()=>extras.localName();
  let live=false, muted=false, enabled=false, lockedVoice="", pendingReply=false;
  let speaking, recognition, route="", setup="", generation=0, turns=0, fallbackLoader;
  let quietTimer,retryMic,idleTimer,followUp,deadline=0,rapidStops=0;
  let pendingWords=false,lastWords="";
  let rate="1";
  try {
    const saved=JSON.parse(localStorage.getItem("neway-speech-v1"));
    if(["0.88","1","1.12"].includes(saved?.speed))rate=saved.speed;
  }catch{}
  speed.value=rate;
  const unlock=()=>extras.unlock?.();
  // Feed only amplitude to the display. Browser speech events have no sample
  // levels, so the bars follow speech start/end there without opening another mic.
  function setLevel(value){
    const level=Number.isFinite(value)?Math.max(0,Math.min(value,1)):0;
    call.style.setProperty("--level",level.toFixed(3));
  }
  function resetLevel(){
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
    label.textContent=info;
    label.dataset.provider=name?"local-ai":"";
    const speaker=get("speaker");
    speaker.replaceChildren(new Option(info,"selected"));
    speaker.disabled=true;
    get("voice-info").textContent=name?"English replies use "+name+". Change the speaker in AI & voice.":
      pending?"Restoring your saved speaker…":"Open AI & voice to choose Kokoro or connect Qwen3-TTS.";
    preview.disabled=speed.disabled=!name;
    if(!name)enabled=false;
    read.setAttribute("aria-pressed",String(enabled));
    read.title=enabled?"Turn off spoken replies":name?"Read replies aloud":"Set up voice";
    const span=read.querySelector("span");
    if(span)span.textContent=enabled?"Audio on":"Audio off";
    status.textContent=name?"Live Voice · 5 seconds of quiet before replying":"";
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
  function cancelQuiet(){clearTimeout(quietTimer);quietTimer=undefined}
  function releaseMic(){
    const mic=recognition;
    recognition=null;
    cancelQuiet();
    clearTimeout(idleTimer);idleTimer=undefined;
    clearTimeout(retryMic);
    clearTimeout(followUp);
    lastWords="";pendingWords=false;rapidStops=0;deadline=0;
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
    turns=0;route="";
    confirm.hidden=true;
    start.setAttribute("aria-expanded","false");
    start.hidden=talk.hidden=status.hidden=false;
    if(wasLive){
      pendingReply=false;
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
  }
  function setupLocalVoice(){
    handsfree.hidden=packButton.hidden=true;
    setupVoice.hidden=false;
    micHint.textContent=extras.pendingVoice?.()?"Restoring your saved voice…":
      "Choose a downloaded English voice for Live. The microphone stays off until you start.";
  }
  function showSetup(){
    if(live||!chat.open||document.hidden||pendingReply||input.value.trim()||start.disabled)return;
    stop();
    confirm.hidden=false;
    status.hidden=talk.hidden=start.hidden=true;
    start.setAttribute("aria-expanded","true");
    get("cancel").focus();
    if(!model())return setupLocalVoice();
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
    if(++turns>=8)return endWithNotice("Live paused. Tap Live Voice to talk again.");
    if(muted){state("muted");return}
    state("connecting");
    const id=generation;
    followUp=setTimeout(()=>{if(id===generation&&live&&!muted)listen()},420);
  }
  function play(text,button=null,lang="en"){
    if(!live){
      const toggle=button&&speaking?.button===button;
      stop();
      if(toggle)return;
    }
    if(!model()||(live&&model()!==lockedVoice))return endWithNotice("Select a voice in AI & voice.");
    if((lang&&lang!=="en"&&!/^en[-_]/i.test(lang))||/[ሀ-ፚ]/.test(text)){
      return endWithNotice("This voice supports English only.");
    }
    let message=phrases(String(text||""),"en");
    if(live)message=message.replace(/\btype (?=[“"‘])/gi,"say ").replace(/\btap send\b/gi,"finish speaking");
    if(!message)return endWithNotice("No spoken answer available.");
    const job=speaking={button};
    if(button)button.textContent=button===preview?"Stop":"Stop reading";
    if(!live){
      get("stop").hidden=!!button;
      status.textContent="Preparing · "+model();
      unlock();
    }
    const failed=()=>{if(speaking===job)endWithNotice("Voice paused. Check AI & voice.")};
    try{
      Promise.resolve(extras.playSelected(message,{
        lang:"en",speed:Number(rate),
        onlevel:live?value=>{
          if(live&&speaking===job&&call.dataset.state==="speaking")setLevel(value);
        }:undefined,
        onstart(){
          if(speaking!==job)return;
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
  function readyToStart(path){
    if(!model())return setupLocalVoice();
    route=path;
    handsfree.hidden=false;
    packButton.hidden=setupVoice.hidden=true;
    micHint.textContent=model()+" · English · Up to eight turns";
  }
  const activeSetup=id=>id===generation&&!confirm.hidden&&chat.open&&!document.hidden;
  const canDictate=()=>!!Recognition&&typeof Recognition.available==="function";
  async function boundedCheck() {
    if(!canDictate()||window.isSecureContext===false)return "unavailable";
    const mic=new Recognition();
    if(!("processLocally" in mic))return "unavailable";
    mic.processLocally=true;
    if(!mic.processLocally)return "unavailable";
    let guard;
    try {
      return await Promise.race([
        Recognition.available({langs:[locale],processLocally:true}),
        new Promise(resolve=>{guard=setTimeout(()=>resolve("unavailable"),3600)})
      ]);
    } finally {clearTimeout(guard)}
  }
  async function alternative(id, reason="") {
    if(!activeSetup(id))return;
    handsfree.hidden=packButton.hidden=true;

    micHint.textContent=reason || "Checking other on-device options…";
    if(!window.NewayLiveASR && rootScript && window.isSecureContext!==false &&
        navigator.mediaDevices?.getUserMedia && typeof Worker==="function"){
      try {
        fallbackLoader ||= new Promise((resolve,reject)=>{
          const script=document.createElement("script");
          script.src=new URL("live-asr.js?v=glass5",rootScript).href;
          script.onload=()=>{script.remove();resolve()};
          script.onerror=()=>{script.remove();reject(Error())};
          document.head.append(script);
        });
        await fallbackLoader;
      }catch{fallbackLoader=null}
    }
    if(!activeSetup(id))return;
    const backup=window.NewayLiveASR;
    if(backup?.supported){
      if(backup.ready)return readyToStart("pack");
      setup="pack";
      packButton.disabled=false;
      packButton.hidden=false;
      packButton.textContent="Load English speech";
      micHint.textContent=reason+" Use an English speech pack ("+backup.sizeLabel+" on first use). Audio stays on your device.";
    }else{
      micHint.textContent=reason||"This browser doesn’t support local speech recognition. Try a recent version of Chrome over HTTPS.";
    }
  }
  async function inspectSpeech(){
    const id=generation;

    setup=route="";
    handsfree.hidden=packButton.hidden=setupVoice.hidden=true;
    micHint.textContent="Checking speech support…";
    let state;
    try { state=await boundedCheck(); }catch{}
    if(!activeSetup(id))return;
    if(state==="available") return readyToStart("native");
    if(window.NewayLiveASR?.ready)return readyToStart("pack");
    if(["downloadable","downloading"].includes(state)&&typeof Recognition.install==="function"){
      setup="native";
      packButton.textContent="Set up English speech";
      packButton.disabled=false;
      packButton.hidden=false;
      micHint.textContent="Your browser may need to download a language pack once. Microphone audio stays on this device.";
      return;
    }
    return alternative(id);
  }
  packButton.onclick=async()=>{
    const id=generation;
    if(!activeSetup(id)||packButton.hidden||packButton.disabled)return;
    packButton.disabled=true;
    micHint.textContent="Setting up on-device speech…";
    try {
      if(setup==="native"){
        const installed=await Recognition.install({langs:[locale],processLocally:true});
        if(!activeSetup(id))return;
        if(installed!==false && await boundedCheck()==="available"){
          if(activeSetup(id))readyToStart("native");
          return;
        }
        throw Error();
      }
      await window.NewayLiveASR.prepare((part,label)=>{
        if(activeSetup(id))micHint.textContent=(label||"Loading speech")+" · "+Math.round(100*part)+"%";
      });
      if(activeSetup(id))readyToStart("pack");
    }catch{
      if(activeSetup(id))await alternative(id,"Setup didn’t finish. Check your connection and available storage.");
    }finally{if(activeSetup(id))packButton.disabled=false}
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
    if(!activeSetup(generation)||handsfree.hidden||!route||start.disabled||input.value.trim()||pendingReply)return;
    if(!model())return setupLocalVoice();
    unlock();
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
      if(!speaking&&!pendingReply)state("muted");
    }else if(!pendingReply&&!speaking)listen();
  };
  function quietAfterFinal(when=performance.now()){
    if(!live||muted||pendingWords||!lastWords)return;
    cancelQuiet();
    const id=generation;
    deadline=when+pauseMs;
    state("waiting");
    quietTimer=setTimeout(()=>{
      quietTimer=undefined;
      if(id!==generation||!live||muted||pendingReply||document.hidden||!chat.open||speaking)return;
      if(!recognition||recognition.pending||pendingWords||!lastWords)return;
      if(model()!==lockedVoice)return endWithNotice("Reconnect your voice in AI & voice.");
      const words=lastWords;
      releaseMic();
      thinking(true);
      Promise.resolve(onUtterance(words)).catch(()=>{
        if(live&&generation===id)endWithNotice("Voice call paused. Please reconnect.");
      });
    },Math.max(0,deadline-performance.now()));
  }
  function idleLimit(){
    clearTimeout(idleTimer);
    idleTimer=setTimeout(()=>{
      if(live&&!pendingWords&&!lastWords)endWithNotice("Microphone paused after a minute of silence.");
    },60000);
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
    let heard=false,interim=false,activeSpeech=false,segmentFinal=false;
    mic.onspeechstart=()=>{
      if(!valid())return;
      pendingWords=activeSpeech=true;
      segmentFinal=false;
      cancelQuiet();
      clearTimeout(idleTimer);
      state("heard");
    };
    mic.onspeechend=mic.onsoundend=()=>{
      if(!valid())return;
      if(!activeSpeech){
        // A short sound can briefly hold a pending send without becoming a word.
        if(route==="pack"&&!mic.pending&&!interim&&lastWords){
          pendingWords=false;
          quietAfterFinal(mic.lastSpeechEnd || deadline-pauseMs || performance.now());
        }
        return;
      }
      activeSpeech=false;
      if(!interim&&!mic.pending){
        pendingWords=false;
        if(heard||lastWords)quietAfterFinal();
        else {state("listening");idleLimit()}
      }
    };
    mic.onresult=event=>{
      if(!valid())return;
      const results=Array.from(event.results);
      const words=results.map(row=>row[0]?.transcript?.trim()||"").filter(Boolean).join(" ");
      if(!words)return;
      heard=true;
      rapidStops=0;
      clearTimeout(idleTimer);
      cancelQuiet();
      const draft=(existing+" "+words).trim();
      if(draft.length>2000)return endWithNotice("That was too long. Try a shorter question.");
      interim=results.some(r=>!r.isFinal);
      lastWords=draft;
      segmentFinal=!interim;
      pendingWords=interim||activeSpeech||!!mic.pending;
      if(pendingWords){state("heard");return}
      quietAfterFinal(route==="pack"&&Number.isFinite(mic.lastSpeechEnd)?mic.lastSpeechEnd:performance.now());
    };
    // A browser may finish recognition between sentences. Keep the five-second
    // deadline and the private draft across short, automatic restarts.
    function ended(){
      if(!valid())return;
      recognition=null;
      if(activeSpeech&&segmentFinal&&!mic.pending){
        pendingWords=activeSpeech=false;
        quietAfterFinal();
      }
      if(interim||activeSpeech||mic.pending)return endWithNotice("Listening was interrupted. Please start Live again.");
      if(heard||performance.now()-startedAt>1400)rapidStops=0;
      else if(++rapidStops>3)return endWithNotice("Your microphone stopped. Check microphone access.");
      const id=generation;
      retryMic=setTimeout(()=>{if(id===generation)listen()},140);
    }
    function failed(event){
      if(!valid())return;
      const code=event?.error||event?.name;
      if(code==="no-speech"&&!pendingWords){ended();return}
      endWithNotice(["not-allowed","service-not-allowed","NotAllowedError","SecurityError"].includes(code)
        ?"Microphone blocked. Allow microphone access for this site and reopen Live."
        :"Microphone unavailable. Check your microphone and try again.");
    }
    mic.onerror=failed;
    mic.onend=ended;
    mic.onstart=()=>{if(valid()&&!lastWords)state("listening")};
    try {
      if(!existing&&!idleTimer)idleLimit();
      const task=mic.start();
      task?.catch?.(failed);
      if(existing&&lastWords&&quietTimer===undefined)quietAfterFinal(deadline-pauseMs);
    }catch(error){failed(error)}
  }
  preview.onclick=()=>play("Hi, I’m Orbit. What would you like to learn today?",preview);
  get("stop").onclick=()=>stop();
  speed.onchange=()=>{
    stop();rate=speed.value;
    try{localStorage.setItem("neway-speech-v1",JSON.stringify({speed:rate}))}catch{}
  };
  window.addEventListener("neway:voice-change",()=>{
    if(live&&lockedVoice!==model())return endWithNotice("Voice changed. Reopen Live to continue.");
    if(!live&&speaking)clearPlaying();
    refresh();
    if(!confirm.hidden){generation++;if(model())inspectSpeech();else setupLocalVoice()}
    resize();
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
  chat.addEventListener("close",()=>{enabled=false;stop()});
  refresh();
  return {
    get enabled(){return enabled},
    get live(){return live},
    stop, play, thinking, unlock, endWithNotice,
    resetAccess(){enabled=false;stop()},
    prepare:stop,
    interrupt(){if(live||speaking||!confirm.hidden)stop()},
    stopPreview(){if(speaking?.button===preview)stop()}
  };
};
