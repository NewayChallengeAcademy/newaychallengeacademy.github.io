// A selected voice identifies the actual reader used for both preview and replies.
window.orbitVoice = function (get, resize, reportError) {
  const synth = window.speechSynthesis;
  const rootScript=document.currentScript?.src || document.querySelector?.('script[src*="assistant/voice.js"]')?.src;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  const bundled = "file:" === "file:";
  const speaker = get("speaker"), speed = get("speed");
  const talk = get("talk"), preview = get("preview"), status = get("voice-status");
  const read = get("read"), start = get("start"), end = get("end");
  const confirm = get("confirm"), input = get("input");
  const adultConfirmed = false, cloud = get("cloud"), online = get("online"), providerStatus = get("provider-status");
  const quickAzure = get("quick-azure"), readerLabel = get("reader-label");
  const recheck = get("plan-check");
  const previewHint = document.createElement("p");
  previewHint.setAttribute("role","status");
  preview.parentElement.after(previewHint);

  const key = "neway-speech-v1";
  const languages = { en: "English", am: "Amharic", om: "Afaan Oromoo" };
  const language = v => v.lang.toLowerCase().split(/[-_]/)[0];
  const deviceLanguage = navigator.language.split(/[-_]/)[0].toLowerCase();
  const voiceKey = v => (v.localService ? "local:" : "web:") + v.lang + ":" + (v.voiceURI || v.name);
  const cloudIds = ["f1", "f2", "f3", "m1", "m2", "m3"];
  const readers = new Map(), cloudVoices = new Map();
  let live = false, turns = 0, followUp, enabled = false,
    recognition, speaking, playingButton, saved = {};
  try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  let browserSpeed = ["0.88","1","1.12"].includes(saved.speed) ? saved.speed : "1";
  // Neither an old sample selection nor a previous session grants online consent.
  cloud.checked = online.checked = false;
  let needsSelection = false, dismissed = false;
  let preferred = typeof saved.speaker === "string" && saved.speaker.startsWith("local:") ? saved.speaker : "";
  let preferredCloud = cloudIds.includes(saved.azureVoice) ? saved.azureVoice : "";
  function save() {
    try { localStorage.setItem(key, JSON.stringify({ speaker: preferred, azureVoice: preferredCloud, speed: browserSpeed })); } catch {}
  }
  function cloudChoice() {
    return cloudVoices.has(preferredCloud) ? preferredCloud : cloudVoices.keys().next().value;
  }
  function voices() {
    if (!synth?.getVoices || !window.SpeechSynthesisUtterance) return [];
    return synth.getVoices().filter(v => v.name && v.lang && Object.hasOwn(languages, language(v)));
  }
  function readerScore(v) {
    return (language(v) === (Object.hasOwn(languages, deviceLanguage) ? deviceLanguage : "en") ? 100 : 0)
      + (/natural|premium|enhanced|neural|siri|high quality|wavenet/i.test(v.name) ? 35 : 0)
      + (v.lang === navigator.language ? 6 : 0) + (v.default ? 4 : 0)
      - (/compact|legacy|espeak|festival|basic/i.test(v.name) ? 24 : 0);
  }
  function describeVoice() {
    const reader = readers.get(speaker.value);
    preview.disabled = !reader;
    get("draft").hidden = !reader || !input.value.trim();
    speaker.disabled = !readers.size;
    speed.disabled = !reader;
    speed.value = browserSpeed;
    const label = reader?.label || "No voice";
    if (readerLabel.textContent !== label) {
      readerLabel.textContent = label;
      readerLabel.dataset.provider = !reader ? "none" : reader.provider ? "azure"
        : reader.localModel ? "local-ai" : speaker.value.startsWith("local:") ? "device" : "browser";
      readerLabel.dispatchEvent(new Event("change"));
    }
    const offered = adultConfirmed && cloudVoices.get(cloudChoice());
    quickAzure.hidden = !offered || cloud.checked || dismissed;
    if (offered) {
      const name = offered.split(" · ")[0];
      quickAzure.textContent = "Use Azure · " + name;
      providerStatus.textContent = reader?.provider
        ? label + " selected. Previews and readings send text to Microsoft."
        : cloud.checked ? "Azure is enabled. Choose an Azure voice above to use it."
        : "Enable Azure to select " + name + " for this session.";
    }
    get("voice-info").textContent = reader
      ? reader.info
      : offered && !cloud.checked ? "Enable Azure below or choose another voice."
      : readers.size ? "Choose a voice to preview it and read replies."
      : "No English, Amharic or Afaan Oromoo voice is available here. You can still use text.";
  }
  function populateVoices(current = speaker.value) {
    const list = voices().sort((a,b) => readerScore(b)-readerScore(a) || a.name.localeCompare(b.name));
    get("online-option").hidden = !adultConfirmed || !list.some(v => v.localService === false);
    get("cloud-option").hidden = !adultConfirmed || !cloudVoices.size;
    if (get("online-option").hidden) online.checked = false;
    if (get("cloud-option").hidden) cloud.checked = false;
    readers.clear();
    speaker.replaceChildren();
    const groups = new Map();
    function add(groupLabel, id, title, reader) {
      if (readers.has(id)) return;
      readers.set(id, reader);
      if (!groups.has(groupLabel)) {
        const group = document.createElement("optgroup");
        group.label = groupLabel;
        groups.set(groupLabel, group);
        speaker.append(group);
      }
      groups.get(groupLabel).append(new Option(title, id));
    }
    const localName=window.NewayExtras?.localName?.();
    if(localName){
      add('Local AI voice','reader',localName,{
        label:localName,lang:'en',localModel:true,
        info:'Previews and English replies use '+localName+'. Change the voice in AI & voice.'
      });
    }
    if (cloud.checked) {
      for (const [id, title] of cloudVoices) {
        const group = id.startsWith("f") ? "Female" : "Male";
        add("Azure · " + group, id, title, {
          provider: true, lang: id.endsWith("3") ? "am" : "en", label: "Azure · " + title.split(" · ")[0],
          info: "Azure · " + group + (id.endsWith("3") ? " · Amharic." : " · English.") + " Up to 3,000 characters."
        });
      }
    }
    for (const local of [true, false]) {
      if (!local && !online.checked) continue;
      const source = local ? "Device" : "Browser online";
      for (const voice of list) {
        if (voice.localService !== local) continue;
        const lang = language(voice), name = languages[lang];
        add(source + " · " + name, voiceKey(voice), voice.name + " · " + voice.lang, {
          lang, label: source + " · " + voice.name,
          info: local ? "Previews and " + name + " replies use this device voice."
            : "Previews and " + name + " replies go to your browser’s voice provider."
        });
      }
    }
    // Only choose a local reader automatically. Losing a selected reader
    // must not cause a different voice to take over an active conversation.
    if(localName){current='reader';needsSelection=false}
    else if(current==='reader'){current='';needsSelection=false}
    if (current && !readers.has(current)) {
      needsSelection = true;
      if (speaking) warn(problem("voice-unavailable", "The selected reader is no longer available."));
      if (enabled) audio(false);
    }
    let selected = readers.has(current) ? current : "";
    if (!selected && !needsSelection && !(adultConfirmed && preferredCloud)) {
      const best = list.find(v => v.localService === true);
      selected = readers.has(preferred) ? preferred : best ? voiceKey(best) : "";
    }
    if (!selected) {
      const empty = new Option(readers.size ? "Choose a voice" : "No voice", "");
      empty.disabled = true;
      speaker.prepend(empty);
    }
    speaker.value = selected;
    describeVoice();
  }
  let context, timer;
  const sounds = new Set();
  function audioReady() {
    if (!AudioEngine) return;
    context ||= new AudioEngine();
    if (context.state !== "running") context.resume().catch(() => {});
  }
  // Unlock playback in the tap event, before waiting for a reply or voice data.
  function unlock() {
    try {
      audioReady();
      if (!context) return;
      const click = context.createBufferSource();
      click.buffer = context.createBuffer(1, 1, context.sampleRate);
      click.connect(context.destination);
      click.start();
    } catch {}
  }
  const visual = get("visual");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let analyser, frame, emphasis = 0;
  function output() {
    if (!analyser) {
      analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      analyser.connect(context.destination);
    }
    return analyser;
  }
  const wave = visual.querySelector(".voice-wave path");
  let pendingReply = false;
  function thinking(on) {
    pendingReply = on;
    if (!recognition && !speaking) {
      animate(on ? "thinking" : "idle");
      status.textContent = hint();
    }
  }
  function pulse() {
    emphasis = 1;
  }
  // Audio buffers expose real levels. Browser readers and dictation expose
  // speech events instead, so no second microphone stream is needed.
  function animate(state, signal = false) {
    cancelAnimationFrame(frame);
    state ||= pendingReply ? "thinking" : "idle";
    visual.dataset.state = state;
    if (state === "idle") return;
    const data = signal ? new Float32Array(analyser.fftSize) : null;
    let level = 0.55;
    emphasis = 0;
    function update(ms) {
      const t = reduceMotion.matches ? 0 : ms / 1000;
      let power = 0.35 + 0.16 * Math.sin(t * 5) + 0.55 * emphasis;
      emphasis *= 0.93;
      if (data) {
        analyser.getFloatTimeDomainData(data);
        let sum = 0;
        for (const x of data) sum += x * x;
        power = Math.sqrt(sum / data.length) * 7;
      }
      level += (Math.min(1, power) - level) * (power > level ? 0.44 : 0.14);
      const height = state === "thinking" ? 7 : 13 + 26 * level;
      let d = "M5 45";
      for (let x = 8; x < 335; x += 3) {
        const u = Math.PI * (x - 5) / 330;
        const curve = 0.72 * Math.sin(7 * u - 5 * t) + 0.28 * Math.sin(13 * u + 3 * t);
        d += " L" + x + " " + (45 + height * Math.sin(u) * curve).toFixed(1);
      }
      wave.setAttribute("d", d + " L335 45");
      if (reduceMotion.matches) return;
      frame = requestAnimationFrame(update);
    }
    update(performance.now());
  }
  function hint() {
    if (pendingReply) return "\u00a0";
    if (!adultConfirmed) return "Live Voice waits 5 seconds after you finish speaking.";
    if (!Recognition) return "Type or use the mic on your keyboard.";
    return "Your browser may process speech online.";
  }
  function labelButton(button, label) {
    button.setAttribute("aria-label", label);
    button.title = label;
  }
  function labelMic(text) {
    labelButton(talk, text);
    const span = talk.querySelector("span");
    if (span) span.textContent = text;
  }
  function setPlaying(button, on) {
    if (!button) return;
    if (button === get("draft")) {
      button.textContent = on ? "Stop reading" : "Read draft aloud";
      return;
    }
    if (button === preview) {
      button.textContent = on ? "Stop" : "Preview";
      return;
    }
    button.classList.toggle("is-playing", on);
    button.setAttribute("aria-pressed", String(on));
    labelButton(button, on ? "Stop reading" : "Read answer aloud");
  }
  function fill() {
    labelMic(Recognition || !adultConfirmed ? "Dictate" : "Keyboard mic");
    start.hidden = live || !!speaking || !!recognition || !confirm.hidden;
    talk.hidden = live || !confirm.hidden;
    if (!recognition && !speaking) status.textContent = hint();
  }
  function stop(keepLive = false) {
    generation++;
    cancelQuiet();
    clearTimeout(retryMic);
    clearTimeout(idleTimer);
    idleTimer=undefined;
    lastWords="";
    pendingWords=false;
    rapidStops=0;
    status.hidden = false;
    confirm.hidden = true;
    start.setAttribute("aria-expanded","false");
    clearTimeout(followUp);
    clearTimeout(timer);
    if (keepLive !== true) {
      live = false;
      route="";
      turns = 0;
      end.hidden = true;
    }
    const mic = recognition;
    recognition = null;
    try { mic?.abort(); } catch {}
    const wasPlaying = speaking;
    speaking = null;
    clearTimeout(wasPlaying?.offer);
    if(wasPlaying?.localModel)window.NewaySpeech.stop();
    wasPlaying?.controller?.abort();
    if (wasPlaying?.native) synth?.cancel();
    for (const sound of sounds) {
      sound.onended = null;
      sound.stop();
    }
    sounds.clear();
    setPlaying(playingButton, false);
    playingButton = null;
    talk.classList.remove("listening");
    talk.setAttribute("aria-pressed", "false");
    get("stop").hidden = true;
    previewHint.textContent = "";
    fill();
    animate("");
  }
  function problem(code, message, status) {
    return Object.assign(new Error(message), { code, status, source: "speech" });
  }
  function warn(error) {
    const previewing = playingButton === preview;
    const provider = speaking?.provider;
    stop();
    const message = window.orbitErrorText(error);
    if (previewing) previewHint.textContent = message;
    if (provider) providerStatus.textContent = message;
    reportError(error);
  }
  function finish() {
    stop(true);
    if (!live) return;
    if (route==="keyboard" && get().open && !document.hidden) return manualEntry();
    if (!get().open || document.hidden || input.value || ++turns >= 8) {
      stop();
      status.textContent = "Conversation paused. Tap Live Voice to talk again.";
      return;
    }
    // Leave a short gap so the microphone does not hear the last spoken word.
    status.textContent = "Your turn…";
    followUp = setTimeout(() => { if (live) listen(); }, 460);
  }
  function voiceLabel(label) {
    (playingButton === preview ? previewHint : status).textContent = label;
  }
  function audio(on) {
    if (on && !readers.has(speaker.value)) return warn(unavailable());
    enabled = on;
    read.setAttribute("aria-pressed", String(on));
    const span = read.querySelector("span");
    if (span) span.textContent = on ? "Audio on" : "Audio off";
    read.title = on ? "Turn off spoken replies" : "Read replies aloud";
    if (on) unlock();
    else stop();
  }
  read.onclick = () => audio(!enabled);
  const handsfree=get("handsfree"),packButton=get("mic-pack"),manual=get("manual"),micHint=get("mic-hint");
  const pauseMs=5000;
  let generation=0, route="", setup="", locale="", quietTimer, retryMic, idleTimer;
  let pendingWords=false, lastWords="", rapidStops=0, deadline=0;
  let fallbackLoader;
  function liveLanguage() {
    const lang=readers.get(speaker.value)?.lang || deviceLanguage;
    return lang==="am"?"am-ET":lang==="om"?"om-ET":"en-US";
  }
  const canDictate=()=>!!Recognition && typeof Recognition.available==="function";
  function idlePrompt() {
    return readers.has(speaker.value)
      ? "Orbit reads replies aloud and listens again for up to eight turns."
      : "You’ll see replies as text until you choose a device voice.";
  }
  function readyToStart(path) {
    route=path;
    handsfree.hidden=false;
    packButton.hidden=manual.hidden=true;
    micHint.textContent=languages[locale.slice(0,2)]+" · Speech stays on this device. "+idlePrompt();
  }
  const activeSetup=id=>id===generation&&!confirm.hidden&&get().open&&!document.hidden;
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
    manual.hidden=false;
    micHint.textContent=reason || "Checking other on-device options…";
    if(locale==="en-US" && !window.NewayLiveASR && rootScript && window.isSecureContext!==false &&
        navigator.mediaDevices?.getUserMedia && typeof Worker==="function"){
      try {
        fallbackLoader ||= new Promise((resolve,reject)=>{
          const script=document.createElement("script");
          script.src=new URL("live-asr.js",rootScript).href;
          script.onload=()=>{script.remove();resolve()};
          script.onerror=()=>{script.remove();reject(Error())};
          document.head.append(script);
        });
        await fallbackLoader;
      }catch{fallbackLoader=null}
    }
    if(!activeSetup(id))return;
    const backup=window.NewayLiveASR;
    if(locale==="en-US" && backup?.supported){
      if(backup.ready)return readyToStart("pack");
      setup="pack";
      packButton.disabled=false;
      packButton.hidden=false;
      packButton.textContent="Load English speech";
      micHint.textContent=reason+" Use an English speech pack ("+backup.sizeLabel+" on first use). Audio stays on your device.";
    }else{
      micHint.textContent=(reason||"Hands-free speech isn’t supported here for "+languages[locale.slice(0,2)]+".")+
        " Use your keyboard’s mic or type, then tap Send. "+idlePrompt();
    }
  }
  async function inspectSpeech(){
    const id=generation;
    locale=liveLanguage();
    setup=route="";
    handsfree.hidden=packButton.hidden=manual.hidden=true;
    micHint.textContent="Checking speech support…";
    let state;
    try { state=await boundedCheck(); }catch{}
    if(!activeSetup(id))return;
    if(state==="available") return readyToStart("native");
    if(locale==="en-US"&&window.NewayLiveASR?.ready)return readyToStart("pack");
    if(["downloadable","downloading"].includes(state)&&typeof Recognition.install==="function"){
      setup="native";
      packButton.textContent="Set up "+languages[locale.slice(0,2)]+" speech";
      packButton.disabled=false;
      packButton.hidden=manual.hidden=false;
      micHint.textContent="Your browser may need to download a language pack once. Your voice stays on this device.";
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
  labelButton(start,"Live Voice");
  start.onclick=()=>{
    stop();
    if(!get().open || document.hidden || pendingReply || input.value.trim())return;
    confirm.hidden=false;
    status.hidden=talk.hidden=start.hidden=true;
    start.setAttribute("aria-expanded","true");
    get("cancel").focus();
    inspectSpeech();
  };
  get("cancel").onclick=()=>{stop();start.focus()};
  function begin(path){
    if(confirm.hidden || !path || !get().open || document.hidden || input.value.trim() || pendingReply)return;
    stop();
    route=path;
    if(readers.has(speaker.value))audio(true);
    live=true;
    start.hidden=talk.hidden=true;
    end.hidden=false;
    end.focus();
    listen();
  }
  handsfree.onclick=()=>{if(!handsfree.hidden)begin(route)};
  manual.onclick=()=>{if(!manual.hidden)begin("keyboard")};
  end.onclick=()=>{
    audio(false);
    status.textContent="Live conversation ended. Mic and audio are off.";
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
    return groupSpeech(clean);
  }
  // Read in short paragraphs. Splitting at every full stop restarts the
  // synthesizer mid-thought, which creates long gaps on some phones.
  function groupSpeech(clean) {
    if (!clean) return [];
    const parts = [];
    let remaining = clean;
    // Start native playback at the first short sentence of a longer answer.
    const lead=remaining.slice(0,100).match(/^.{12,}?[.!?።](?=\s)/u);
    if(lead && remaining.length>115){
      parts.push(lead[0]);
      remaining=remaining.slice(lead[0].length).trimStart();
    }
    while (remaining.length > 220) {
      const head = remaining.slice(0, 220);
      const natural = [...head.matchAll(/[.!?።;:,](?=\s)/gu)].at(-1);
      let cut = natural && natural.index > 85 ? natural.index + 1 : head.lastIndexOf(" ");
      if (cut < 1) cut = 220;
      parts.push(remaining.slice(0,cut));
      remaining = remaining.slice(cut).trimStart();
    }
    if (remaining) parts.push(remaining);
    return parts;
  }

  function playBrowser(job) {
    // Check that this exact reader is still present before asking the browser
    // to speak. An unassigned utterance could use an unrelated default voice.
    const voice = voices().find(v => voiceKey(v) === job.id);
    if (!voice || (voice.localService !== true && (!adultConfirmed || !online.checked))) return warn(unavailable());
    job.native = true;
    let first = 0;
    function next() {
      if (job !== speaking) return;
      if (first >= job.parts.length) return finish();
      const line = new SpeechSynthesisUtterance(job.parts[first]);
      job.line = line;
      line.voice = voice;
      line.lang = voice.lang;
      line.rate = Number(speed.value) || 1;
      if (!first) voiceLabel("Starting " + voice.name + "…");
      const active = () => job === speaking && job.line === line;
      function failed(event) {
        if (!active()) return;
        clearTimeout(timer);
        job.line = null;
        warn(problem(event?.error || event?.name || "speech-timeout",
          event?.message || (event ? "The selected reader could not speak. Choose another voice in settings."
            : "The selected reader did not start in time.")));
      }
      line.onstart = () => {
        if (!active()) return;
        clearTimeout(timer);
        voiceLabel("Speaking · " + voice.name);
        animate("speaking");
      };
      line.onboundary = () => { if (active()) pulse(); };
      line.onend = () => {
        if (!active()) return;
        clearTimeout(timer);
        first++;
        next();
      };
      line.onerror = failed;
      try {
        timer = setTimeout(failed, 8000);
        if (synth.paused) synth.resume();
        synth.speak(line);
      } catch (error) { failed(error); }
    }
    next();
  }

  async function speechResponse(response) {
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.error) {
      const detail = result?.error || result;
      const code = detail?.code || "speech-request-failed";
      const message = detail?.message || response.statusText || "The speech request failed.";
      const context = code === "invalid_api_key" ? "Azure rejected the API key."
        : code === "missing_permissions" ? "Check the Azure key’s permissions."
        : "Azure:";
      throw problem(code, context + " " + message, detail?.status || response.status);
    }
    if (!result || typeof result.available !== "boolean") {
      throw problem("invalid-speech-response", "The speech service returned an unexpected response.", response.status);
    }
    return result;
  }
  async function playCloud(job) {
    const engine = context;
    const text = job.parts.join(" ");
    if (!engine || bundled) throw problem("speech-unsupported", "This browser can’t play Azure audio.");
    if (!adultConfirmed || !cloud.checked || !cloudVoices.has(job.id))
      throw problem("voice-unavailable", "Enable Azure and choose an available voice.");
    if (text.length > 3000)
      throw problem("speech-too-long", "Azure reads up to 3,000 characters. Choose a device voice for longer replies.");
    job.controller = new AbortController();
    animate("thinking");
    voiceLabel("Preparing " + job.label + "…");
    const timeout = setTimeout(() => job.controller.abort(), 23000);
    try {
      const response = await fetch("/api/speech", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({text, voice: job.id, provider:"Azure", consent:cloud.checked, adultConfirmed:adultConfirmed, speed:browserSpeed}), credentials: "same-origin",
        redirect: "error", signal: job.controller.signal
      });
      if (response.status !== 200 || !response.headers.get("content-type")?.startsWith("audio/")) {
        await speechResponse(response);
        throw problem("missing-audio", "The speech service did not return audio.", response.status);
      }
      const buffer = await engine.decodeAudioData(await response.arrayBuffer());
      if (job !== speaking) return;
      job.controller.signal.throwIfAborted();
      // If a phone blocks playback, don't leave the microphone waiting forever.
      if (engine.state !== "running") {
        await Promise.race([
          engine.resume(),
          new Promise(resolve => job.controller.signal.addEventListener("abort", resolve, {once:true}))
        ]);
      }
      if (job !== speaking) return;
      job.controller.signal.throwIfAborted();
      if (engine.state !== "running") throw problem("audio-blocked", "Tap the speaker to allow playback.");
      const source = engine.createBufferSource();
      source.buffer = buffer;
      source.connect(output());
      source.onended = () => { sounds.delete(source); if (job === speaking) finish(); };
      source.start();
      sounds.add(source);
      animate("speaking", true);
      voiceLabel("Speaking · " + job.label);
    } finally { clearTimeout(timeout); }
  }
  function playbackError(error) {
    return typeof error.code === "string" ? error : problem(error.name, error.message);
  }
  async function speak(job) {
    try {
      if(job.localModel){
        voiceLabel('Preparing · '+job.label);
        if(live)job.offer=setTimeout(()=>{
          if(speaking!==job)return;
          const local=voices().find(v=>v.localService&&language(v)==="en");
          if(!local)return;
          const useDevice=document.createElement("button");
          useDevice.type="button";
          useDevice.className="orbit-text";
          useDevice.textContent="Use device voice now";
          useDevice.onclick=()=>{
            if(speaking!==job)return;
            // Switch just this reply. Ignore cancellation callbacks from the slow reader.
            const native={parts:job.parts,id:voiceKey(local)};
            speaking=native;
            window.NewaySpeech.stop();
            playBrowser(native);
          };
          status.replaceChildren(useDevice);
        },2200);
        await window.NewayExtras.playSelected(job.parts.join(' '),{
          speed:Number(browserSpeed),
          onstart(){clearTimeout(job.offer);if(job===speaking){voiceLabel('Speaking · '+job.label);animate('speaking')}},
          onend(){if(job===speaking)finish()},
          onerror(){if(job===speaking){warn(problem('voice-unavailable','Cannot play '+job.label+'. Check AI & voice.'));populateVoices()}}
        });
      } else if (job.provider) await playCloud(job);
      else playBrowser(job);
    } catch (error) {
      if (job !== speaking) return;
      warn(job.controller?.signal.aborted
        ? problem("speech-timeout", "The audio request timed out.") : playbackError(error));
      if (job.provider && [401, 402, 403, 429, 503].includes(error.status)) {
        cloudVoices.clear();
        check = null;
        recheck.hidden = false;
        populateVoices();
      }
    }
  }
  let check;
  recheck.onclick = () => {
    previewHint.textContent = "";
    checkVoices();
  };
  async function checkVoices() {
    if (!adultConfirmed) return;
    if (bundled || !AudioEngine) {
      providerStatus.textContent = "Azure playback is unavailable here.";
      return;
    }
    if (check) return;
    recheck.hidden = true;
    const request = check = new AbortController();
    providerStatus.textContent = "Checking Azure availability…";
    const timeout = setTimeout(() => request.abort(), 13000);
    try {
      const response = await fetch("/api/speech", {
        credentials: "same-origin", redirect: "error", cache: "no-store", signal: request.signal
      });
      const result = await speechResponse(response);
      if (request !== check || !adultConfirmed) return;
      cloudVoices.clear();
      if (result.provider === "Azure" && result.available && result.status === "ready" && Array.isArray(result.voices)) {
        for (const id of cloudIds) {
          if (result.voices.includes(id)) cloudVoices.set(id, result.labels?.[id] || "Voice " + id.toUpperCase());
        }
      }
      if (!cloudVoices.size) {
        check = null; // Recheck when settings reopen, including after sign-in.
        get("owner").hidden = result.status !== "sign-in-required";
        recheck.hidden = false;
        providerStatus.textContent = {
          "sign-in-required": "Sign in to check Azure voice access.",
          "owner-only": "Azure Speech is not enabled for this account.",
          "not-configured": "Azure Speech is not connected. Available browser voices are listed below."
        }[result.status] || "No online voices are available for this account.";
      }
      populateVoices();
    } catch (cause) {
      if (request !== check) return;
      check = null;
      const error = request.signal.aborted
        ? problem("speech-timeout", "The voice availability check timed out.") : playbackError(cause);
      recheck.hidden = false;
      providerStatus.textContent = window.orbitErrorText(error);
      if (get().open) reportError(error);
    } finally { clearTimeout(timeout); }
  }
  function unavailable() {
    return problem("voice-unavailable", "No voice selected. Choose an available reader in Voice settings.");
  }
  function play(text, button) {
    const toggled = button && button === playingButton;
    stop(!button);
    if (toggled) return;
    const id = speaker.value, reader = readers.get(id);
    if (!reader) return warn(unavailable());
    // English and Afaan Oromoo share a script. Honor the selected Latin voice.
    const lang =
      (text.match(/[ሀ-ፚ]/g) || []).length > (text.match(/[a-z]/gi) || []).length
        ? "am" : reader.lang === "om" ? "om" : "en";
    playingButton = button;
    if (live && reader.lang !== lang) {
      status.textContent="See the reply on screen. Choose a matching voice for audio.";
      return finish();
    }
    if (reader.lang !== lang)
      return warn(problem("voice-language", "Choose an " + languages[lang] + " voice to read this reply."));
    const parts = phrases(text, lang);
    if (!parts.length) return warn(problem("speech-empty", "There is no text to read aloud."));
    const job = (speaking = { ...reader, id, parts });
    get("stop").hidden = button === preview || live;
    start.hidden = true;
    unlock();
    setPlaying(button, true);
    return speak(job);
  }

  // Keep one draft across recognition sessions. Some mobile browsers end a
  // continuous session at each sentence. Only a completed utterance may send.
  function cancelQuiet(){
    clearTimeout(quietTimer);
    quietTimer=undefined;
  }
  function quietAfterFinal(when=performance.now()){
    if(!live||pendingWords||!lastWords||route==="keyboard")return;
    cancelQuiet();
    const id=generation, draft=input.value;
    deadline=when+pauseMs;
    status.textContent="Listening · Continue speaking or pause for 5 seconds";
    quietTimer=setTimeout(()=>{
      if(id!==generation||!live||pendingReply||document.hidden||!get().open||speaking)return;
      quietTimer=undefined;
      if(!recognition||recognition.pending||pendingWords||!draft.trim()||input.value!==draft)return;
      stop(true);
      get("form").requestSubmit();
    },Math.max(0,deadline-performance.now()));
  }
  function manualEntry(message){
    stop(true);
    route="keyboard";
    start.hidden=talk.hidden=true;
    status.textContent=message || "Use your keyboard’s mic or type. Tap Send when you’re finished.";
    input.focus();
  }
  function idleLimit(){
    clearTimeout(idleTimer);
    // Inactivity only. There is no time limit on a person speaking.
    idleTimer=setTimeout(()=>{
      if(!live||pendingWords||input.value.trim())return;
      stop();
      status.textContent="Live paused after a minute without speech. Tap Live Voice to resume.";
    },60000);
  }
  function listen(){
    if(!get().open||document.hidden||pendingReply)return stop();
    if(route==="keyboard")return manualEntry();
    const existing=input.value.trim();
    const lang=live?locale:liveLanguage();
    let mic;
    try{
      mic=route==="pack"?window.NewayLiveASR.create():new Recognition();
      mic.lang=lang;
      if(route!=="pack"){
        if(!("processLocally" in mic))throw Error();
        mic.processLocally=true;
        if(!mic.processLocally)throw Error();
      }
      mic.continuous=live;
      mic.interimResults=true;
    }catch{
      if(live)return manualEntry("Speech couldn’t start. Use your keyboard’s mic or type, then tap Send.");
      input.focus();
      status.textContent="Use your keyboard’s mic or type a message.";
      return;
    }
    recognition=mic;
    const valid=()=>recognition===mic&&get().open&&!document.hidden&&!pendingReply;
    const startedAt=performance.now();
    let heard=false, interim=false, activeSpeech=false, segmentFinal=false;
    function activity(){
      if(!valid())return;
      pulse();
      if(!live)return;
      pendingWords=activeSpeech=true;
      segmentFinal=false;
      cancelQuiet();
      clearTimeout(idleTimer);
      status.textContent="Listening…";
    }
    mic.onspeechstart=activity;
    mic.onspeechend=mic.onsoundend=()=>{
      if(!valid()||!live||!activeSpeech)return;
      activeSpeech=false;
      if(!interim&&!mic.pending){
        pendingWords=false;
        if(heard||lastWords)quietAfterFinal();
        else idleLimit();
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
      pulse();
      const draft=(existing+" "+words).trim();
      const limit=input.maxLength>0?input.maxLength:2000;
      input.value=draft.slice(0,limit);
      resize();
      if(draft.length>limit){
        stop();
        status.textContent="This message is full. Check the draft and send it in shorter parts.";
        return;
      }
      interim=results.some(r=>!r.isFinal);
      if(!live){
        if(!interim){stop();status.textContent="Check your words, then tap Send."}
        return;
      }
      lastWords=draft;
      // Some engines finalize a sentence while the person is still talking.
      // A final transcript alone cannot end a speech segment that is still open.
      segmentFinal=!interim;
      pendingWords=interim||activeSpeech||!!mic.pending;
      if(pendingWords){ status.textContent="Listening…";return }
      // A local model can still be transcribing while the speaker is quiet.
      quietAfterFinal(route==="pack"&&Number.isFinite(mic.lastSpeechEnd)?mic.lastSpeechEnd:performance.now());
    };
    function ended(){
      if(!valid())return;
      recognition=null;
      if(!live)return stop();
      if(activeSpeech&&segmentFinal&&!mic.pending){
        pendingWords=activeSpeech=false;
        quietAfterFinal();
      }
      // Never submit an uncertain transcript following a broken connection.
      if(interim||activeSpeech||mic.pending)return manualEntry("Listening stopped. Check your words and tap Send when ready.");
      if(heard||performance.now()-startedAt>1400)rapidStops=0;
      else if(++rapidStops>3)return manualEntry("Your microphone stopped. Use your keyboard’s mic or type, then tap Send.");
      const id=generation;
      retryMic=setTimeout(()=>{
        if(id!==generation||!live||recognition||speaking||pendingReply)return;
        listen();
      },140);
    }
    function failed(event){
      if(!valid())return;
      const code=event?.error||event?.name;
      if(code==="no-speech"&&live&&!pendingWords){ended();return}
      const note=["not-allowed","service-not-allowed","NotAllowedError","SecurityError"].includes(code)
        ?"Microphone blocked. Allow it in site permissions and reopen Live, or type and tap Send."
        :"Microphone unavailable. Use your keyboard’s mic or type, then tap Send.";
      if(live)return manualEntry(note);
      stop();status.textContent=note;
    }
    mic.onerror=failed;
    mic.onend=ended;
    mic.onstart=()=>{
      if(valid()&&!input.value.trim())status.textContent=live?"Listening · 5 seconds of quiet before sending":"Listening…";
    };
    try{
      input.blur();
      talk.hidden=live;
      start.hidden=true;
      labelMic("Stop mic");
      talk.setAttribute("aria-pressed","true");
      talk.classList.add("listening");
      animate("listening");
      if(!existing)status.textContent="Starting microphone…";
      if(live&&!existing&&!idleTimer)idleLimit();
      const startTask=mic.start();
      startTask?.catch?.(failed);
      if(existing&&live&&lastWords&&quietTimer===undefined)quietAfterFinal(deadline-pauseMs);
    }catch(error){failed(error)}
  }
  talk.onclick=()=>{
    if(recognition)return stop();
    stop();
    if(!canDictate()){
      input.focus();
      status.textContent="Use Live Voice to set up speech, or use your keyboard’s mic.";
      return;
    }
    listen();
  };
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
  const samples = {
    am: "ሰላም፣ እኔ ኦርቢት ነኝ። ድምፄ እንዴት ነው?",
    om: "Akkam! Ani Oorbiti. Deebii kee akkanatti nan dubbisa.",
    en: "Hi, I’m Orbit. This is how I’ll read your answers."
  };
  preview.onclick = () => play(samples[readers.get(speaker.value)?.lang], preview);
  speaker.onchange = () => {
    if (readers.get(speaker.value)?.provider) audio(false);
    else stop();
    needsSelection = false;
    dismissed = true;
    preferredCloud = cloudVoices.has(speaker.value) ? speaker.value : "";
    if (speaker.value.startsWith("local:")){
      preferred = speaker.value;
      window.NewayExtras?.useDevice?.(preferred);
    }
    save();
    describeVoice();
    resize();
  };
  speed.onchange = () => { stop(); browserSpeed = speed.value; save(); };
  online.onchange = () => {
    stop();
    const best = online.checked && voices().filter(v => !v.localService)
      .sort((a,b) => readerScore(b)-readerScore(a))[0];
    if (best) {
      audio(false);
      needsSelection = false;
      populateVoices(voiceKey(best));
      speaker.focus();
    } else populateVoices();
  };
  // These two explicit actions are the only paths to an Azure selection.
  // Neither starts playback nor carries over automatic audio from a device.
  function selectCloud() {
    const id = cloudChoice();
    if (!adultConfirmed || !id) {
      cloud.checked = false;
      return;
    }
    audio(false);
    cloud.checked = true;
    needsSelection = false;
    preferredCloud = id;
    populateVoices(id);
    save();
    resize();
  }
  quickAzure.onclick = () => {
    selectCloud();
    read.focus();
  };
  cloud.onchange = () => {
    if (cloud.checked) {
      selectCloud();
      speaker.focus();
    } else {
      dismissed = true;
      stop();
      populateVoices();
      resize();
    }
  };
  synth?.addEventListener?.("voiceschanged", () => {
    populateVoices();
    if (!speaking && !recognition && confirm.hidden) fill();
  });
  function resetAccess() {
    audio(false);
    check?.abort();
    check = null;
    speaker.value = "";
    needsSelection = dismissed = false;
    online.checked = cloud.checked = false;
    cloudVoices.clear();
    recheck.hidden = true;
    providerStatus.textContent = "";
    populateVoices();
  }
  get().addEventListener("close", () => {
    resetAccess();
    if (context) context.close().catch(() => {});
    analyser = null;
    context = null;
  });
  get("stop").onclick = stop;

  window.addEventListener('neway:voice-change',()=>{
    if(speaking)stop();
    populateVoices();
    resize();
  });
  populateVoices();
  fill();
  return {
    get enabled() {
      return enabled;
    },
    prepare() { stop(true); },
    get live() {return live},
    textReply() {if(live&&!speaking)finish()},
    interrupt() {
      if(live){
        // Editing takes ownership of the draft. Never send typed text on a timer.
        manualEntry("Editing · Tap Send when you’re ready.");
      } else if (!confirm.hidden || recognition || speaking) stop();
    },
    stopPreview() { if (playingButton === preview) stop(); },
    checkVoices,
    resetAccess,
    thinking,
    unlock,
    play,
    stop,
  };
};
