// A selected voice identifies the actual reader used for both preview and replies.
window.orbitVoice = function (get, resize, reportError) {
  const synth = window.speechSynthesis;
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
    if (!adultConfirmed) return window.NewayMic && Recognition ? "Dictate checks for on-device speech first. Live Voice stays on this device." : (canDictate() ? "Voice input stays on this device." : localUnavailable);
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
    start.hidden = live || !!speaking || !!recognition;
    talk.hidden = live;
    if (!recognition && !speaking) status.textContent = hint();
  }
  function stop(keepLive = false) {
    status.hidden = false;
    confirm.hidden = true;
    start.setAttribute("aria-expanded","false");
    clearTimeout(followUp);
    clearTimeout(timer);
    if (keepLive !== true) {
      live = false;
      turns = 0;
      end.hidden = true;
    }
    const mic = recognition;
    recognition = null;
    try { mic?.abort(); } catch {}
    const wasPlaying = speaking;
    speaking = null;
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
  labelButton(start, "Live Voice");
  start.onclick = () => {
    stop();
    if (!adultConfirmed && !canDictate()) return warn(problem("local-only", localUnavailable));
    if (!readers.has(speaker.value)) return warn(unavailable());
    if (!Recognition) return warn(problem("speech-recognition-unavailable",
      "Live Voice isn’t supported in this browser. Type or use your keyboard’s microphone."));
    confirm.hidden = false;
    status.hidden = talk.hidden = start.hidden = true;
    start.setAttribute("aria-expanded","true");
    get("cancel").focus();
  };
  get("cancel").onclick = () => { stop(); start.focus(); };
  get("handsfree").onclick = () => {
    stop();
    if (input.value.trim() || pendingReply) return;
    audio(true);
    if (!enabled) return;
    live = true;
    end.hidden = false;
    listen();
    end.focus();
  };
  end.onclick = () => {
    stop();
    audio(false);
    status.textContent = "Live conversation ended. Mic and audio are off.";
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
        await window.NewayExtras.playSelected(job.parts.join(' '),{
          speed:Number(browserSpeed),
          onstart(){if(job===speaking){voiceLabel('Speaking · '+job.label);animate('speaking')}},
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

  const localUnavailable = "On-device dictation is unavailable. You can still type or use your keyboard microphone.";
  function canDictate() {
    return Recognition && (adultConfirmed || typeof Recognition.available === "function");
  }
  async function listen() {
    if (!get().open || document.hidden || pendingReply) return stop();
    const localOnly = !adultConfirmed;
    if (localOnly && !canDictate()) return warn(problem("local-only", localUnavailable));
    input.blur();
    const existing = input.value.trim();
    const selected = readers.get(speaker.value)?.lang;
    const preferredLanguage = selected || deviceLanguage;
    const lang = /[ሀ-ፚ]/.test(existing) || (!existing && preferredLanguage === "am") ? "am-ET"
      : preferredLanguage === "om" ? "om-ET" : "en-US";
    let mic;
    try {
      mic = recognition = new Recognition();
      mic.lang = lang;
      if (localOnly) {
        // Do not request a download or fall back to remote recognition.
        if (!("processLocally" in mic)) throw new Error(localUnavailable);
        mic.processLocally = true;
        status.textContent = "Checking on-device dictation…";
        const state = await Recognition.available({langs:[lang], processLocally:true});
        if (recognition !== mic) return;
        if (state !== "available" || mic.processLocally !== true) {
          audio(false);
          return warn(problem("local-only", localUnavailable));
        }
        if (!get().open || document.hidden || pendingReply) return stop();
      }
    } catch (error) {
      if (mic && recognition !== mic) return;
      if (localOnly) {
        audio(false);
        return warn(problem("local-only", localUnavailable));
      }
      warn(problem(error.name, error.message || "Use the microphone on your keyboard, or type your question."));
      return;
    }
    mic.continuous = false;
    mic.interimResults = true;
    mic.onspeechstart = () => { if (recognition === mic) pulse(); };
    mic.onresult = (event) => {
      if (recognition !== mic) return;
      const results = Array.from(event.results);
      const words = results.map(result => result[0].transcript).join(" ").trim();
      input.value = (existing + " " + words).trim().slice(0, input.maxLength);
      pulse();
      resize();
      if (!results.every(result => result.isFinal)) return;
      stop(true);
      if (live && words && !existing && words.length <= input.maxLength) {
        get("form").requestSubmit();
      } else {
        stop();
        status.textContent = "Check your words, then tap Send.";
      }
    };
    mic.onerror = (event) => {
      if (recognition !== mic) return;
      if (localOnly) return warn(problem(event.error, event.error === "not-allowed"
        ? "Allow microphone access for on-device dictation, or type instead."
        : "On-device dictation couldn’t hear you. Try again or type instead."));
      warn(problem(event.error, event.message || (["not-allowed","service-not-allowed"].includes(event.error)
        ? "Allow microphone access in your browser or type a message."
        : "Couldn’t hear that. Try again or use your keyboard’s mic.")));
    };
    mic.onend = () => { if (recognition === mic) stop(); };
    try {
      mic.start();
      talk.hidden = live;
      start.hidden = true;
      labelMic("Stop mic");
      talk.setAttribute("aria-pressed", "true");
      talk.classList.add("listening");
      animate("listening");
      status.textContent = live ? "Listening · Sends when you pause" : "Listening…";
      timer = setTimeout(() => { if (mic === recognition) stop(); }, 45000);
    } catch (error) {
      warn(problem(error.name, error.message || "Microphone unavailable. You can type instead."));
    }
  }
  talk.onclick = () => {
    if (recognition) return stop();
    stop();
    if (!adultConfirmed && !canDictate()) {
      input.focus();
      status.textContent = localUnavailable;
      return;
    }
    if (!Recognition) {
      input.focus();
      status.textContent = "Use your keyboard’s microphone, then tap Send.";
      return;
    }
    listen();
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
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
    interrupt() { if (!confirm.hidden || live || recognition || speaking) stop(); },
    stopPreview() { if (playingButton === preview) stop(); },
    checkVoices,
    resetAccess,
    thinking,
    unlock,
    play,
    stop,
  };
};
