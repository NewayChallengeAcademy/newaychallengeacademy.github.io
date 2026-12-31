// A single chat window shared by every page.
(() => {
  document.body.insertAdjacentHTML(
    "beforeend",
    `
    <button id="orbit-button" type="button" aria-haspopup="dialog" aria-controls="orbit"
            aria-label="Open Orbit Live" title="Open Orbit Live">
      <img src="${window.newayAssetPrefix}images/orbit.svg?v=orbit21" width="62" height="62" alt="">
    </button>
    <dialog id="orbit" aria-labelledby="orbit-name">
      <div class="orbit-panel" id="orbit-panel">
        <aside id="orbit-rail" aria-label="Conversation history" hidden>
          <div class="orbit-rail-brand"><img src="${window.newayAssetPrefix}images/orbit.svg?v=orbit21" width="34" height="34" alt="">Orbit Live
            <button type="button" id="orbit-hide-rail" title="Hide sidebar" aria-label="Hide sidebar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16M6 8v.01M6 11v.01"/></svg></button>
          </div>
          <button type="button" id="orbit-create"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-6"/><path d="m10 11 8-8a2.12 2.12 0 1 1 3 3l-8 8-4 1z"/></svg>New chat</button>
          <label class="orbit-filter"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.6"/><path d="m16 16 4.7 4.7"/></svg><input id="orbit-filter" aria-label="Search chats" type="search" placeholder="Search chats" maxlength="100" autocomplete="off"></label>
          <h2>Recent</h2>
          <div id="orbit-recent"></div>
          <div class="orbit-rail-tools">
            <button type="button" data-neway-settings><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.7 3.3 10.3 2h3.4l.6 1.3.4 1.2 2.1 1.2 2.5-.5L21 8.1l-1.7 2 .1 2.9 1.7 2-1.7 3-2.6-.5-2.1 1.3-1 2.5h-3.4l-1-2.5-2.1-1.3-2.6.5-1.7-3 1.7-2-.1-2.9-1.6-2 1.7-2.9 2.5.5 2.1-1.2z"/><circle cx="12" cy="11.7" r="3.4"/></svg>AI &amp; voice</button>
            <button type="button" id="orbit-profile">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/></svg>
              <span id="orbit-profile-label">Notes &amp; login</span>
            </button>
            <small id="orbit-saved-location">Text chats on this browser</small>
          </div>
        </aside>
        <header class="orbit-top">
          <button id="orbit-sidebar" type="button" aria-label="Show sidebar" title="Show sidebar" aria-expanded="false" aria-controls="orbit-rail" hidden><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16M6 8v.01M6 11v.01"/></svg></button>
          <img src="${window.newayAssetPrefix}images/orbit.svg?v=orbit21" width="39" height="39" alt="">
          <strong id="orbit-name">Orbit Live</strong>
          <button id="orbit-history" type="button" title="Saved chats" aria-label="Saved chats" aria-expanded="false" aria-controls="orbit-saved">
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 4v5h5M3.6 9a9 9 0 1 1 .6 7M12 7v5l3 2"/>
            </svg>
          </button>
          <button id="orbit-new" type="button" title="New Chat" aria-label="New Chat">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-6"/><path d="m10 11 8-8a2.12 2.12 0 1 1 3 3l-8 8-4 1z"/></svg><span>New Chat</span>
          </button>
          <button id="orbit-device" data-neway-settings type="button" title="AI &amp; voice settings" aria-label="AI &amp; voice settings"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.7 3.3 10.3 2h3.4l.6 1.3.4 1.2 2.1 1.2 2.5-.5L21 8.1l-1.7 2 .1 2.9 1.7 2-1.7 3-2.6-.5-2.1 1.3-1 2.5h-3.4l-1-2.5-2.1-1.3-2.6.5-1.7-3 1.7-2-.1-2.9-1.6-2 1.7-2.9 2.5.5 2.1-1.2z"/><circle cx="12" cy="11.7" r="3.4"/></svg></button>
          <button id="orbit-expand" type="button" title="Full screen" aria-label="Full screen" aria-pressed="false"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="orb-out" d="M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4"/><path class="orb-in" d="M4 8h4V4m8 0v4h4M8 20v-4H4m12 4v-4h4"/></svg></button>
          <button id="orbit-close" type="button" aria-label="Close chat">×</button>
        </header>
        <section id="orbit-saved" hidden aria-label="Saved conversations">
          <h2>Saved chats</h2>
          <p id="orbit-saved-note">Up to 20 text chats on this browser.</p>
          <div id="orbit-list"></div>
          <button id="orbit-back" class="text-button" type="button">Back to chat</button>
        </section>
        <div id="orbit-controls">
          <div class="orbit-toolbar">
            <button id="orbit-settings" type="button" aria-expanded="false" aria-controls="orbit-preferences" title="Learning and voice settings" autofocus>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M3 7h4m6 0h8M3 17h8m6 0h4"/><circle cx="10" cy="7" r="3"/><circle cx="14" cy="17" r="3"/>
              </svg>
              <span>Grade &amp; voice</span>
            </button>
            <button id="orbit-read" type="button" aria-pressed="false" aria-label="Read replies aloud">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="on" d="M16 9q3 3 0 6m3-9q6 6 0 12"/><path class="off" d="M16 10l5 5m0-5-5 5"/>
              </svg><span>Audio off</span>
            </button>
          </div>
          <div id="orbit-sources" role="status">
            <span id="orbit-engine-label">Checking AI…</span>
            <span id="orbit-reader-label">Checking voices…</span>
          </div>
          <section id="orbit-preferences" hidden aria-label="Learning and voice settings">
            <h2>How should I explain things?</h2>
            <div class="orbit-options">
              <label>Grade (1–12)<input type="number" id="orbit-grade" inputmode="numeric" min="1" max="12" step="1" placeholder="1–12"></label>
              <label>Detail<select id="orbit-level">
                <option value="simple">Start simply</option>
                <option value="standard">At my grade</option>
                <option value="advanced">Go deeper</option>
              </select></label>
            </div>
            <button type="button" class="nl-entry" data-neway-settings>AI &amp; voice</button>
            <h2>Speaking voice</h2>
            <div class="orbit-options">
              <select id="orbit-speaker" aria-label="Speaking voice"></select>
              <button id="orbit-preview" type="button">Preview</button>
            </div>
            <p id="orbit-voice-info"></p>
            <div class="orbit-options">
              <label>Reading speed
                <select id="orbit-speed">
                  <option value="0.88">Slower</option>
                  <option value="1" selected>Normal</option>
                  <option value="1.12">Faster</option>
                </select>
              </label>
              <label>Live reply pause
                <select id="orbit-pause">
                  <option value="650" selected>Quick · 0.65 sec</option>
                  <option value="1200">Natural · 1.2 sec</option>
                  <option value="2500">Relaxed · 2.5 sec</option>
                  <option value="5000">Patient · 5 sec</option>
                </select>
              </label>
            </div>
            <h2>Online services</h2>
            <p id="orbit-eligibility"></p>
            <div id="orbit-conversation" hidden>
            <a id="orbit-login" target="_top" hidden>Sign in to Neway</a>
            <h2>Conversation</h2>
            <label class="orbit-check" id="orbit-ai-option" hidden><input type="checkbox" id="orbit-ai"><span id="orbit-ai-name">Use online AI for my private study.</span></label>
            </div>
            <p id="orbit-ai-status" role="status">Checking AI availability…</p>
            <p id="orbit-settings-error" role="alert"></p>
            <button type="button" id="orbit-done">Done</button>
          </section>
          <div id="orbit-visual" data-state="idle" aria-hidden="true">
            <div class="voice-wave">
              <svg viewBox="0 0 340 90" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="orbit-tone" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0" stop-color="var(--edge)"/>
                    <stop offset=".5" stop-color="var(--center)"/>
                    <stop offset="1" stop-color="var(--edge)"/>
                  </linearGradient>
                </defs>
                <path d="M7 45H333" stroke="url(#orbit-tone)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
              </svg>
            </div>
          </div>
        </div>
        <div id="orbit-scroll">
          <section id="orbit-welcome" aria-labelledby="orbit-intro">
            <h2 id="orbit-intro">What are you studying?</h2>
            <p id="orbit-capabilities">Ask about everyday topics, check your English or solve a problem.</p>
            <div class="orbit-suggestions">
              <button type="button" data-ask="3x + 5 = 20"><b aria-hidden="true">x²</b><span>Solve an equation<small>3x + 5 = 20</small></span></button>
              <button type="button" data-ask="What is photosynthesis?"><b aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"><path d="M5 17C0 7 14 6 20 3c1 12-3 19-13 15M3 21l12-11"/></svg></b><span>Explore biology<small>What is photosynthesis?</small></span></button>
              <button type="button" data-ask="Check grammar: She go to school every day."><b aria-hidden="true">Aa</b><span>Check grammar<small>She go to school every day.</small></span></button>
              <button type="button" data-ask="What is helium?"><b aria-hidden="true">He</b><span>Explore an atom<small>What is helium?</small></span></button>
            </div>
          </section>
          <div id="orbit-log" role="log" aria-label="Conversation" aria-live="polite"></div>
        </div>
        <div class="orbit-bottom">
          <div id="orbit-audio">
            <p id="orbit-voice-status" role="status"></p>
            <div id="orbit-confirm" hidden>
              <p>Set your reply pause in Grade &amp; voice. The mic stays ready through silence until you mute or end the call. Captions aren’t saved.</p>
              <p id="orbit-mic-hint" role="status"></p>
              <button type="button" id="orbit-cancel">Cancel</button>
              <button type="button" id="orbit-mic-pack" hidden>Set up speech</button>
              <button type="button" id="orbit-pack-alt" hidden>Use speech pack (~55 MB)</button>
              <button type="button" id="orbit-handsfree" hidden>Start live</button>
              <button type="button" id="orbit-setup-voice" hidden>Set up voice</button>
            </div>
            <button type="button" id="orbit-stop" hidden>Stop audio</button>
          </div>
          <div id="orbit-utilities" hidden>
            <button id="orbit-draft" type="button" hidden>Read draft aloud</button>
          </div>
          <div id="orbit-attachment" hidden>
            <canvas id="orbit-picture" aria-label="Preview of selected photo"></canvas>
            <div>
              <p id="orbit-photo-info" role="status"></p>
              <label id="orbit-consent-row" hidden><input type="checkbox" id="orbit-send-photo">Send photo to school AI with my question</label>
              <button type="button" id="orbit-scan" hidden>Read text</button>
              <a id="orbit-scan-login" hidden target="_top">Sign in to scan text, then reselect your photo</a>
              <button type="button" id="orbit-vision-setting" class="text-button" hidden>Enable photo analysis in settings</button>
            </div>
            <button type="button" id="orbit-remove-photo" aria-label="Remove photo">×</button>
          </div>
          <div id="orbit-photo-error" role="status"></div>
          <div id="orbit-media">
            <input id="orbit-camera-file" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" hidden>
            <input id="orbit-image-file" type="file" accept="image/jpeg,image/png,image/webp" hidden>
            <button type="button" id="orbit-camera"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.8h4.1L9 4h6l1.9 2.8H21a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7.8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/></svg>Take Photo</button>
            <button type="button" id="orbit-upload"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m4 18 4-4 3 3 5-6 5 6"/></svg>Upload Image</button>
          </div>
          <div class="orbit-composer">
          <form id="orbit-form">
            <textarea id="orbit-input" rows="1" maxlength="2000" placeholder="Ask Orbit a question…" aria-label="Message Orbit" required></textarea>
            <button type="button" id="orbit-talk" title="Talk to Orbit" aria-label="Talk to Orbit" aria-controls="orbit-confirm">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/></svg>
              <span>Speak</span>
            </button>
            <button id="orbit-send" type="submit" aria-label="Send message" disabled>
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 19V5m-7 7 7-7 7 7"/>
              </svg>
            </button>
          </form>
          <button type="button" id="orbit-start" aria-label="Live Voice" title="Live Voice" aria-expanded="false" aria-controls="orbit-confirm">
            <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.6" aria-hidden="true">
              <path d="M3 10v4M7.5 6.5v11M12 3v18M16.5 7.5v9M21 10v4"/>
            </svg>
          </button>
          </div>
          <small id="orbit-storage" role="status"></small>
          <small id="orbit-privacy">Chats save here. Background search checks only approved study terms. See AI &amp; voice.</small>
        </div>
      </div>
      <section id="orbit-call" hidden aria-label="Live voice call">
        <img class="orbit-live-mark" src="${window.newayAssetPrefix}images/orbit.svg?v=orbit21" width="38" height="38" alt="Orbit">
        <button id="orbit-cc" type="button" aria-pressed="true" aria-label="Live captions" title="Hide captions">
          <svg viewBox="0 0 28 22" width="25" height="21" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <rect x="1.5" y="1.5" width="25" height="19" rx="5"/>
            <path stroke-linecap="round" d="M11.7 8.6a3.5 3.5 0 1 0 0 4.8M21.2 8.6a3.5 3.5 0 1 0 0 4.8"/>
          </svg>
        </button>
        <div class="orbit-capsule" aria-hidden="true">
          <div class="orbit-gem"></div>
          <div class="orbit-bars"><i></i><i></i><i></i><i></i><i></i></div>
        </div>
        <span id="orbit-call-state" role="status"></span>
        <div id="orbit-caption" aria-live="off" dir="auto"><span class="caption-line"><strong id="orbit-speaker-name"></strong><span id="orbit-words"></span></span></div>
        <div class="orbit-call-actions">
          <button type="button" id="orbit-mute" aria-label="Mute microphone" title="Mute microphone" aria-pressed="false">
            <svg viewBox="0 0 24 24" aria-hidden="true" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
              <rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/>
              <path class="orbit-mic-cut" d="M3 3l18 18"/>
            </svg>
          </button>
          <button type="button" id="orbit-end" hidden aria-label="End live" title="End live">
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="currentColor">
              <path d="M1 13.4C3.3 10.1 7.2 8.6 12 8.6s8.7 1.5 11 4.8c.5.6.3 1.6-.4 2.1l-2.8 2a1.5 1.5 0 0 1-2.3-.8l-.7-3a14.7 14.7 0 0 0-9.6 0l-.7 3a1.5 1.5 0 0 1-2.3.8l-2.8-2c-.7-.5-.9-1.5-.4-2.1Z"/>
            </svg>
          </button>
        </div>
      </section>
      <div id="orbit-sample" hidden>
        <div class="orbit-demo-header">
          <span id="orbit-sample-title"><img src="${window.newayAssetPrefix}images/orbit.svg?v=orbit21" width="34" height="34" alt="">Voice preview</span>
          <button id="orbit-sample-close" type="button" aria-label="Close preview">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M6 18L18 6"/></svg>
          </button>
        </div>
        <div class="orbit-demo-select" role="group" aria-label="Preview a speaker">
          <button id="orbit-sample-you" type="button" aria-pressed="true">You</button>
          <button id="orbit-sample-orbit" type="button" aria-pressed="false">Orbit</button>
        </div>
        <button id="orbit-sample-live" type="button">
          Open Live Voice
          <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>
        </button>
      </div>
    </dialog>`,
  );

  const byId = (id) => document.getElementById("orbit" + (id ? "-" + id : ""));
  const chat = byId(),
    field = byId("input"),
    log = byId("log"),
    area = byId("scroll");
  const storeKey = "neway-orbit-chats-v1";
  let chats = [],
    active,
    context = {},
    request;
  const grade = byId("grade"), level = byId("level"), settings = byId("settings");

  let preferred = {};
  try { preferred = JSON.parse(localStorage.getItem("orbit-learning")) || {}; } catch {}
  function reportError(error) {
    const text = window.orbitErrorText(error);
    const alert = message("unavailable", text);
    alert.setAttribute("role", "alert");
    scrollToLatest();
    if (error?.source !== "speech" && !byId("preferences").hidden) byId("settings-error").textContent = text;
  }

  // A single temporary subtitle. Never copy speech to the composer, log or storage.
  const line=byId("caption"), cc=byId("cc"), nameTag=byId("speaker-name"), words=byId("words");
  let captions=true, fade, erase;
  try {captions=localStorage.getItem("orbit.cc")!=="off"} catch {}
  function setCaptions(){
    cc.setAttribute("aria-pressed",String(captions));
    cc.title=captions?"Hide captions":"Show captions";
  }
  function subtitle(who, value, durationMs){
    clearTimeout(fade);
    clearTimeout(erase);
    const clear=()=>{
      nameTag.textContent=words.textContent="";
      delete line.dataset.who;
      line.classList.remove("show");
    };
    if(!value||!who||(!captions&&!chat.classList.contains("voice-demo")))return clear();
    const text=String(value).replace(/\s+/g," ").trim();
    if(!text)return clear();
    const user=who==="you";
    // Keep the newest few words of a long dictation on the screen.
    const max=window.innerWidth<430||window.innerHeight<500?58:100;
    const fragment=text.length<=max ? text : user
      ? "…"+text.slice(-max).replace(/^\S{1,16}\s/,"")
      : text.slice(0,max).replace(/\s+\S{1,16}$/,"")+"…";
    line.dataset.who=who;
    nameTag.textContent=user?"You: ":"Orbit: ";
    words.textContent=fragment;
    line.classList.add("show");
    fade=setTimeout(()=>{
      line.classList.remove("show");
      erase=setTimeout(clear,240);
    },user?4800:Number.isFinite(durationMs)?Math.max(500,durationMs):Math.min(7200,3000+fragment.length*42));
  }
  cc.onclick=()=>{
    captions=!captions;
    setCaptions();
    if(!captions)subtitle();
    try{localStorage.setItem("orbit.cc",captions?"on":"off")}catch{}
  };
  setCaptions();
  // A call has its own short conversation context, never the typed chat or its storage.
  let spokenTurns=[], callRequest, callGrade;
  function leaveCall(){
    subtitle();
    cancelDraft();
    spokenTurns=[];
    callGrade=undefined;
    if(callRequest){
      const pending=callRequest;
      callRequest=null;
      if(request===pending)request=null;
      pending.abort();
    }
  }
  const voice = window.orbitVoice(byId, resize, reportError,
    words=>ask(words,true), leaveCall, subtitle, prepareDraft);
  const extras = window.NewayExtras;
  extras.setBeforePlay(() => voice.stop());
  // Preview and draft buttons are playback toggles. Stopping them in the
  // capture phase clears their active job before the second tap can stop it.
  for (const id of ["history","new","settings","start","talk","read"])
    byId(id)?.addEventListener("click",extras.stop,true);
  const aiChoice = byId("ai"), aiStatus = byId("ai-status");
  let checkInProgress, connection;
  const engine = byId("engine-label");
  const adultConfirmed = false;
  const welcome = byId("welcome");
  const photo = window.orbitPhoto(byId, resize, () => voice.stop());
  const audience = "child";
  function schoolAllowed(){return false;}
  function prepareAccess() {
    aiChoice.checked = false;
    voice.resetAccess();
    byId("eligibility").textContent = "Student mode · Keep personal details out of questions.";
    if (connection) showConnection(connection);
    else showPrivacy();
  }
  for (const suggestion of welcome.querySelectorAll("[data-ask]")) {
    suggestion.onclick = () => {
      field.value = suggestion.dataset.ask;
      resize();
      field.focus();
    };
  }
  byId("vision-setting").onclick = () => { preferences(true); aiChoice.focus(); };
  byId("draft").onclick = () => {
    const text = field.value.trim();
    if (text && !request) voice.play(text, byId("draft"));
  };
  window.addEventListener("neway:phi-change",updateEngine);
  function updateEngine() {
    const source = aiChoice.checked && schoolAllowed() ? connection?.provider :
      window.NewayPhi?.ready ? window.NewayPhi.label :
      window.NewayPhi?.restoring ? "Loading local AI…" :
      connection?.device ? "Browser AI" : "";
    engine.textContent = source || "Study guides";
    engine.dataset.ready = String(!!source);

    byId("login").hidden = true;
    byId("welcome").hidden = log.childElementCount > 0;
    field.placeholder = source ? "Ask a question…" : "Ask Orbit a question…";
    byId("capabilities").textContent = source
      ? "Ask a question or try a study tool."
      : "Ask a study question, check your English or solve a problem. No model download needed.";
    byId("start").disabled = !!request || !!field.value.trim() || photo.attached;
  }
  function showConnection(info) {
    connection = info;
    byId("conversation").hidden = !schoolAllowed() && !(info.code === "SIGN_IN_REQUIRED" && (adultConfirmed || (audience === "teen" && info.teens)));
    byId("ai-option").hidden = !schoolAllowed();
    const samePersonalService = schoolAllowed(info) && aiChoice.dataset.provider === info.provider;
    if (!samePersonalService) aiChoice.checked = false;
    aiChoice.dataset.provider = info.available ? info.provider : "";
    if (info.available && !schoolAllowed()) {
      aiStatus.textContent = "Online AI is unavailable in student mode.";
    } else if (info.personal && info.available) {
      byId("ai-name").textContent = "Use " + info.provider + " for my private study.";
      aiStatus.textContent = info.provider === "Cloudflare"
        ? "Built with Llama 3.3. Cloudflare receives your question and up to eight recent messages. Use your own material only. Limit: 40 requests per day."
        : "Google receives your question and recent chat and may use them to improve its products.";
    } else if (info.available) {
      byId("ai-name").textContent = "Use the school AI service.";
      aiStatus.textContent = "School AI receives your question and recent chat." + (info.googleSearch ? " For factual questions it may send search terms to Google. Keep private details out." : "");
    } else if (info.device) {
      aiStatus.textContent = "Browser AI runs on this device. If it fails, Orbit tries offline study tools.";
    } else {
      aiStatus.textContent = window.orbitErrorText(info);
    }
    showPrivacy();
  }
  function showPrivacy() {
    updateEngine();
    resize();
    byId("privacy").textContent = aiChoice.checked
      ? "Questions and recent messages go to " + connection.provider + "."
      : window.NewayVault?.isOpen?.()?"Text chats save in your encrypted notebook.":"Guest chats save in this browser. Sign in through Notes for private history.";
  }
  aiChoice.onchange = () => {
    if (!schoolAllowed()) aiChoice.checked = false;
    showPrivacy();
  };
  function checkAi() {
    if (!checkInProgress) {
      checkInProgress = window.orbitAvailability(AbortSignal.timeout(9000))
        .then(info => { showConnection(info); return info; })
        .finally(() => { checkInProgress = null; });
    }
    return checkInProgress;
  }
  function inspectConnection() {
    checkAi().catch(error => {
      showConnection(error);
      if (!request) reportError(error);
    });
  }
  function syncContext() {
    grade.value = String(context.grade || preferred.grade || "");
    level.value = context.level || preferred.level || "standard";
    if (!level.value) level.value = "standard";
    settings.querySelector("span").textContent = grade.value ? "Grade " + grade.value + " · Voice" : "Grade & voice";
    settings.title = level.selectedOptions[0].text + " · Learning and voice settings";
  }
  grade.onchange = level.onchange = () => {
    if (!grade.validity.valid) { grade.reportValidity(); return; }
    if (Number(context.grade) !== Number(grade.value)) context = {};
    preferred = {grade: Number(grade.value) || undefined, level: level.value};
    context = {...context, ...preferred};
    try { localStorage.setItem("orbit-learning", JSON.stringify(preferred)); } catch {}
    if (active) { active.context = context; persist(); }
    syncContext();
  };
  function preferences(open,restore=true) {
    if(open)saveReadingPosition();
    byId("preferences").hidden = !open;
    settings.setAttribute("aria-expanded", String(open));
    byId("visual").hidden = area.hidden = byId("audio").hidden = byId("form").hidden = open;
    if (open) {
      byId("settings-error").textContent = "";
      voice.stop();
      inspectConnection();
      grade.focus();
    } else {
      voice.stopPreview();
      if(restore)resumeReading();
    }
  }
  settings.onclick = () => preferences(byId("preferences").hidden);
  byId("done").onclick = () => { if (!grade.reportValidity()) return; preferences(false); settings.focus(); };

  // One active conversation, shared between compact and full-screen views.
  // A sidebar selection never changes the order of the other conversations.
  const rail=byId("rail"), expand=byId("expand"), filter=byId("filter");
  const wide=()=>window.innerWidth>=820;
  let expanded=false,collapsed=false,swipe;
  // Window travel is measured once and handed to the browser compositor.
  // Keep corners and shadows static so no bitmap needs repainting on every tick.
  const shortcut=byId("button");
  const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
  const motionAllowed=()=>typeof chat.animate==="function" && !reduceMotion.matches;
  let motion, motionTimeout, contentMotion, origin=shortcut, readingPosition, warmPending=false;
  function stopMotion(){
    clearTimeout(motionTimeout);
    motion?.cancel();
    contentMotion?.cancel();
    motion=contentMotion=null;
    delete chat.dataset.motion;
  }
  function frameOf(element){
    const box=element.getBoundingClientRect();
    return {box,opacity:element===chat?Number(getComputedStyle(chat).opacity):0};
  }
  function anchorFrame(){
    const anchor=frameOf(origin);
    const {width,height,top,bottom,left,right}=anchor.box;
    return width && height && top<innerHeight && left<innerWidth && right>0 && bottom>0
      ? anchor : frameOf(shortcut);
  }
  // First visits can involve decoding the local reader. Keep that optional
  // work off the opening animation’s critical path. Voice controls still start
  // the requested reader immediately if the user taps one during the animation.
  function warmReader(){
    if(!warmPending || !chat.open || document.hidden)return;
    warmPending=false;
    extras.warmQuick?.();
  }
  function finishMotion(){
    const closing=chat.dataset.motion==="close";
    stopMotion();
    if(closing)chat.close();
    else warmReader();
  }
  function moveOrbit(from,kind){
    const closing=kind==="close";
    const interrupted=!!motion;
    stopMotion();
    const base=frameOf(chat);
    const to=closing?anchorFrame():base;
    chat.dataset.motion=kind;
    if(!base.box.width||!base.box.height||!from.box.width||!from.box.height||
       !to.box.width||!to.box.height||!motionAllowed())return finishMotion();
    const duration=closing?185:kind==="open"?285:245;
    const timing={duration,fill:"both",easing:closing
      ? "cubic-bezier(.42,.01,.45,1)"
      : "cubic-bezier(.19,.82,.26,1.025)"};
    const frame=({box,opacity})=>{
      const dx=box.left-base.box.left,dy=box.top-base.box.top;
      const sx=box.width/base.box.width,sy=box.height/base.box.height;
      return {transform:`translate3d(${dx}px,${dy}px,0) scale(${sx},${sy})`,opacity};
    };
    const frames=[frame(from),frame(to)];
    if(kind!=="resize"){
      // Resolve the silhouette first. Fade in the lettering as the window opens.
      frames.splice(1,0,{offset:closing ? .68 : .36,opacity:closing?from.opacity:1});
      if(!interrupted){
        const reveal=[{opacity:0},{offset:.23,opacity:0},{opacity:1}];
        contentMotion=byId("panel").animate(reveal,{...timing,direction:closing?"reverse":"normal"});
      }
    }else{
      // Compensate for aspect-ratio changes when switching to full screen.
      const sx=from.box.width/base.box.width,sy=from.box.height/base.box.height;
      const corrections=Array.from({length:13},(_,i)=>{
        const t=i/12,x=sx+(1-sx)*t,y=sy+(1-sy)*t,scale=Math.min(x,y);
        return {transform:`scale(${scale/x},${scale/y})`};
      });
      contentMotion=byId("panel").animate(corrections,timing);
    }
    const effect=motion=chat.animate(frames,timing);
    const finish=()=>{if(motion===effect)finishMotion()};
    effect.onfinish=finish;
    // A throttled or suspended compositor may delay its finish callback.
    // Never leave a visually dismissed dialog blocking the page.
    motionTimeout=setTimeout(finish,duration+72);
  }
  reduceMotion.addEventListener?.("change",()=>{if(motion&&reduceMotion.matches)finishMotion()});
  function dismissOrbit(){
    if(!chat.open||chat.dataset.motion==="close")return;
    warmPending=false;
    saveReadingPosition();
    const animate=motionAllowed()&&!chat.classList.contains("voice-call");
    // Stop audio and pending work immediately, even while the window is shrinking.
    request?.abort();
    extras.stop();
    voice.stop();
    if(!animate)return chat.close();
    moveOrbit(frameOf(chat),"close");
  }
  chat.addEventListener("close",()=>{if(!chat.open){warmPending=false;stopMotion()}});
  function showRail(visible){
    const on=expanded&&visible;
    rail.hidden=!on;
    chat.classList.toggle("has-rail",on);
    byId("sidebar").hidden=!expanded||(wide()&&on);
    byId("sidebar").setAttribute("aria-label",on?"Hide sidebar":"Show sidebar");
    byId("sidebar").title=on?"Hide sidebar":"Show sidebar";
    byId("sidebar").setAttribute("aria-expanded",String(on));
    if(on)drawRail();
  }
  function drawRail(){
    if(rail.hidden)return;
    const target=byId("recent"), query=filter.value.trim().toLocaleLowerCase();
    target.replaceChildren();
    const matches=chats.filter(c=>!query||c.messages.some(m=>String(m.text).toLocaleLowerCase().includes(query)));
    if(!matches.length)target.textContent=query?"No matching chats.":"Your text chats will appear here.";
    for(const c of matches){
      const row=document.createElement("div"), opener=document.createElement("button");
      const title=String(c.messages.find(m=>m.role==="user")?.text||"Text chat");
      opener.type="button";opener.textContent=title.slice(0,100);opener.title=title.slice(0,250);
      opener.setAttribute("aria-current",String(c.id===active?.id));
      opener.onclick=()=>switchTo(c);
      const menu=document.createElement("details"), toggle=document.createElement("summary");
      toggle.textContent="•••";
      toggle.setAttribute("aria-label","Options for "+title.slice(0,48));
      menu.append(toggle,...historyActions(c));
      row.append(opener,menu);
      target.append(row);
    }
  }
  function switchTo(c){
    if(c?.id===active?.id&&c){
      if(!byId("saved").hidden)showHistory(false);
      if(!wide())showRail(false);
      return;
    }
    if((photo.attached||field.value.trim()||request)&&!window.confirm("Leave the current draft or reply and switch chats?"))return;
    filter.value="";
    if(!wide())showRail(false);
    selectChat(c);
  }
  function setExpanded(on,remember=true){
    if(chat.dataset.motion==="close")return;
    const before=chat.open&&on!==expanded&&motionAllowed()&&frameOf(chat);
    expanded=on;
    chat.classList.toggle("is-wide",on);
    expand.title=on?"Compact view":"Full screen";
    expand.setAttribute("aria-label",expand.title);
    expand.setAttribute("aria-pressed",String(on));
    if(!byId("saved").hidden)showHistory(false);
    showRail(on&&wide()&&!collapsed);
    fitKeyboard();resize();
    if(before)moveOrbit(before,"resize");
    if(remember)try{localStorage.setItem("orbit.layout",on?"full":"compact")}catch{}
  }
  expand.onclick=()=>setExpanded(!expanded);
  byId("create").onclick=()=>switchTo();
  byId("sidebar").onclick=()=>{collapsed=false;showRail(rail.hidden);if(wide())byId("hide-rail").focus()};
  byId("hide-rail").onclick=()=>{collapsed=wide();showRail(false);byId("sidebar").focus()};
  filter.oninput=drawRail;
  let wasWide=wide();
  window.addEventListener("resize",()=>{
    if(wasWide!==wide()){
      wasWide=wide();
      if(expanded)showRail(wasWide&&!collapsed);
    }
  });
  chat.addEventListener("cancel",event=>{
    if(expanded&&!rail.hidden&&!wide()&&!voice.live){event.preventDefault();showRail(false);byId("sidebar").focus()}
    else if(event.cancelable&&!event.defaultPrevented){event.preventDefault();dismissOrbit()}
  });
  // Horizontal touch gestures move through history. Preserve vertical
  // reading, form input, figures, pending replies and the Live microphone.
  area.addEventListener("touchstart",event=>{
    swipe=null;
    if(!expanded||event.touches.length!==1||event.target.closest?.("button,a,svg,canvas,input,select,textarea,figure,[contenteditable]"))return;
    if(!rail.hidden&&!wide())return;
    const point=event.touches[0];
    swipe={x:point.clientX,y:point.clientY};
  },{passive:true});
  area.addEventListener("touchcancel",()=>{swipe=null});
  area.addEventListener("touchend",event=>{
    const origin=swipe;swipe=null;
    if(!origin||event.touches.length||!expanded||voice.live||request||photo.attached||field.value.trim()||window.getSelection?.()?.toString())return;
    const dx=event.changedTouches[0].clientX-origin.x,dy=event.changedTouches[0].clientY-origin.y;
    if(Math.abs(dx)<65||Math.abs(dx)<Math.abs(dy)*2)return;
    const here=chats.findIndex(c=>c.id===active?.id);
    const next=here<0?0:here+(dx<0?1:-1);
    if(chats[next]&&next!==here)selectChat(chats[next],false);
  },{passive:true});

  const loggedIn=()=>!!window.NewayVault?.isOpen?.();
  byId("profile").onclick=()=>{
    if(window.fieldNotes)window.fieldNotes(context);
    else window.NewayVault?.open();
  };
  function readChats() {
    try {
      const privateMode=loggedIn();
      byId("profile-label").textContent=privateMode?"Notes & profile":"Notes & login";
      byId("saved-location").textContent=privateMode?"Encrypted in your profile":"Guest chats on this browser";
      byId("saved-note").textContent=privateMode?"Up to 20 text chats in your encrypted profile.":"Up to 20 guest chats on this browser.";
      const data = privateMode?window.NewayVault.history():JSON.parse(localStorage.getItem(storeKey) || "null");
      if (data && Array.isArray(data.chats)) {
        chats = data.chats.filter((c) => c && Array.isArray(c.messages) && c.messages.length);
        active = chats.find((c) => c.id === data.current);
      }
    } catch {
      noSpace();
    }
  }
  function noSpace() {
    byId("storage").textContent =
      "Can’t save changes. Check browser storage or free some space.";
  }
  function persist() {
    // Never store recordings. Bound the text history for low-storage phones.
    try {
      const copy = chats.slice(0, 20).map((c) => ({ ...c, messages: c.messages.slice(-60) }));
      const encode = () => JSON.stringify({ current: active?.id, chats: copy });
      while (encode().length > 100000) {
        if (copy.length > 1) copy.pop();
        else if (copy[0].messages.length > 2) copy[0].messages.splice(0, 2);
        else break;
      }
      if(loggedIn()){
        const owner=window.NewayVault.progressId();
        const warn=()=>{if(window.NewayVault.progressId()===owner)noSpace()};
        window.NewayVault.saveHistory(JSON.parse(encode())).then(ok=>{if(!ok)warn()},warn);
      }else if (!copy.length) localStorage.removeItem(storeKey);
      else localStorage.setItem(storeKey, encode());
      byId("storage").textContent = "";
      chats = copy;
      active = chats.find((c) => c.id === active?.id);
    } catch {
      noSpace();
    }
    drawRail();
  }
  function showHistory(visible,restore=true) {
    if(visible)saveReadingPosition();
    if(!byId("preferences").hidden)preferences(false,false);
    byId("history").setAttribute("aria-expanded", String(visible));
    byId("saved").hidden = !visible;
    byId("controls").hidden = area.hidden = byId("form").closest(".orbit-bottom").hidden = visible;
    if (!visible) {
      if(restore)resumeReading();
      return;
    }
    voice.stop();
    const list = byId("list");
    list.replaceChildren();
    if (!chats.length) list.textContent = "No chats yet.";
    for (const chat of chats) {
      const row = document.createElement("div");
      const title = document.createElement("button");
      title.textContent = chat.messages[0].text.slice(0, 70);
      title.onclick = () => switchTo(chat);
      row.append(title,...historyActions(chat));
      list.append(row);
    }
  }
  function historyActions(chat) {
      const remove = document.createElement("button");
      remove.type="button";
      remove.textContent = "Delete";
      remove.onclick = () => {
        if (remove.textContent === "Delete") {
          remove.textContent = "Confirm";
          return;
        }
        chats = chats.filter((item) => item.id !== chat.id);
        if (active?.id === chat.id) selectChat();
        else {
          persist();
          if(!byId("saved").hidden)showHistory(true);
        }
      };
      const save=document.createElement("button");
      save.textContent="Save TXT";
      save.onclick=()=>{
        const text=chat.messages.map(m=>(m.role==="user"?"You: ":"Orbit: ")+m.text).join("\n\n");
        const link=document.createElement("a");
        link.download="Orbit-chat.txt";
        link.href=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),1000);
      };
      save.type="button";
      return [save,remove];
  }
  function selectChat(chat,focus=true) {
    byId("settings-error").textContent = "";
    extras.clearReadAhead?.();
    request?.abort();
    request = null;
    photo.reset();
    if (connection) updateEngine();
    voice.thinking(false);
    voice.stop();
    active = chat;
    context = chat?.context || {};
    syncContext();
    field.value = "";
    readingPosition=undefined;
    showHistory(false,false);
    draw();
    persist();
    resize();
    if (focus&&!voice.enabled) field.focus();
  }
  function draw() {
    log.replaceChildren();
    byId("welcome").hidden = !!active;
    for (const item of active?.messages || []) {
      if (item.role === "model") showReply({ answer: item.text, sources: item.sources, tool: item.tool, guide: item.guide, atom:item.atom }, null, true);
      else message("user", item.text);
    }
    scrollToLatest();
  }
  function remember(question, reply) {
    if (!active)
      active = { id: window.crypto?.randomUUID?.() || String(Date.now()), messages: [] };
    active.messages.push(
      { role: "user", text: question, tool: reply.tool },
      { role: "model", text: reply.answer, sources: reply.sources, tool: reply.tool, guide: reply.guide, atom:reply.atom, lessonRef:reply.lessonRef },
    );
    active.context = context;
    chats = [active, ...chats.filter((item) => item.id !== active.id)].slice(0, 20);
    persist();
  }
  byId("history").onclick = () => showHistory(byId("saved").hidden);
  byId("back").onclick = () => showHistory(false);
  chat.addEventListener("close", () => {
    // A dialog close event is queued. It can arrive after a new shortcut tap.
    if(chat.open)return;
    request?.abort();
    extras.stop();
    extras.clearReadAhead?.();
    photo.reset();
    aiChoice.checked = false;
    aiChoice.dataset.provider = "";
  });
  window.addEventListener("pagehide", () => voice.stop());
  readChats();
  draw();
  try{if(localStorage.getItem("orbit.layout")==="full")setExpanded(true,false)}catch{}
  // The guest list belongs to the browser. Never silently import another
  // person's questions or write unlocked profile data to the guest store.
  window.addEventListener("neway-vault-change",()=>{
    request?.abort();request=null;
    voice.stop();voice.thinking(false);extras.stop();extras.clearReadAhead?.();
    photo.reset();field.value="";filter.value="";chats=[];active=undefined;
    byId("list").replaceChildren();byId("recent").replaceChildren();
    byId("storage").textContent=byId("photo-error").textContent="";
    readChats();context=active?.context||{};syncContext();
    draw();drawRail();resize();
    if(connection)showPrivacy();
    if(!byId("saved").hidden)showHistory(true);
  });
  window.addEventListener("storage", (event) => {
    if (loggedIn() || event.key !== storeKey || request || voice.live || field.value.trim() || photo.attached) return;
    chats = [];
    active = undefined;
    readChats();
    context = active?.context || {};
    syncContext();
    draw();drawRail();
    if (!byId("saved").hidden) showHistory(true);
  });
  context = active?.context || {};
  syncContext();
  function resize() {
    field.style.height = "auto";
    field.style.height = Math.min(field.scrollHeight, 116) + "px";
    byId("utilities").hidden = !!request || !field.value.trim() || byId("preview").disabled;
    byId("draft").hidden = byId("utilities").hidden;
    byId("talk").disabled = !!request || !!field.value.trim() || photo.attached;
    byId("start").disabled = !!request || !!field.value.trim() || photo.attached;
    photo.update(!!(aiChoice.checked && schoolAllowed() && connection?.vision), !!request,
      !!connection?.signedIn && audience !== "child",
      connection?.signedIn === false && audience !== "child",
      !!(!aiChoice.checked && schoolAllowed() && connection?.vision));
    byId("send").disabled = !!request || !field.value.trim() || !photo.ready;
  }
  function scrollToLatest() {
    area.scrollTop = area.scrollHeight;
  }
  // Settings and saved chats temporarily hide the scroller. Restore the
  // reading position only if the conversation has not changed underneath.
  function saveReadingPosition(){
    if(area.hidden||chat.classList.contains("voice-call"))return;
    const atEnd=area.scrollHeight-area.clientHeight-area.scrollTop<6;
    readingPosition={id:active?.id,last:log.lastElementChild,top:atEnd?null:area.scrollTop};
  }
  function resumeReading(){
    const saved=readingPosition;
    readingPosition=undefined;
    if(saved?.top!=null && saved.id===active?.id && saved.last===log.lastElementChild)
      area.scrollTop=saved.top;
    else if(log.childElementCount)scrollToLatest();
    else area.scrollTop=0;
  }
  // Android keyboards can resize the visual viewport without changing 100dvh.
  function fitKeyboard() {
    const viewport = window.visualViewport;
    if (!chat.open || !viewport || viewport.scale !== 1) return;
    const covered = window.innerHeight - viewport.height;
    const compact = covered > 100;
    chat.classList.toggle("keyboard-open", compact);
    if (compact) {
      chat.style.height = Math.max(160,viewport.height-(expanded?0:16))+"px";
      chat.style.bottom = Math.max(0,covered-viewport.offsetTop+(expanded?0:8))+"px";
      if(expanded)chat.style.top=viewport.offsetTop+"px";
      else chat.style.removeProperty("top");
    } else {
      chat.style.removeProperty("top");
      chat.style.removeProperty("height");
      chat.style.removeProperty("bottom");
    }
  }
  let keyboardFrame=0;
  function scheduleKeyboard(){
    if(!chat.open||keyboardFrame)return;
    keyboardFrame=requestAnimationFrame(()=>{keyboardFrame=0;fitKeyboard()});
  }
  window.visualViewport?.addEventListener("resize", scheduleKeyboard,{passive:true});
  window.visualViewport?.addEventListener("scroll", scheduleKeyboard,{passive:true});
  window.openOrbit = (draft = {}, details = {}) => {
    if(typeof window.dispatchEvent==="function")window.dispatchEvent(new Event("neway:stop-welcome"));
    if(voice.live)return;
    if (typeof draft === "string") draft = {...details, question: draft};
    if (!draft.question && window.newayStudyContext) {
      context = {...window.newayStudyContext, level:level.value};
      syncContext();
    }
    if(!chat.open){
      origin=document.activeElement?.closest?.("[data-chat],#sp-ask,#ask-tutor")||shortcut;
    }
    const before=motionAllowed()&&(!chat.open?anchorFrame():chat.dataset.motion==="close"&&frameOf(chat));
    if (!chat.open) {
      prepareAccess();
      chat.showModal();
    }
    warmPending=true;
    inspectConnection();
    if(expanded)showRail(wide()&&!collapsed);
    fitKeyboard();
    if (voice.enabled) field.blur();
    if (!byId("saved").hidden || !byId("preferences").hidden)showHistory(false,false);
    if (draft.question) {
      context = {grade: draft.grade, subject: draft.subject, unit: draft.unit, level: draft.level};
      syncContext();
      field.value = draft.question.slice(0, field.maxLength);
    }
    if (draft.question) field.focus();
    resize();
    if(draft.question)readingPosition=undefined;
    resumeReading();
    if(before)moveOrbit(before,"open");
    else warmReader();
  };
  shortcut.onclick = () => window.openOrbit();
  byId("close").onclick = dismissOrbit;
  // A link to the visual alone. No recognizer, downloads, or synthetic calls.
  // The regular Live controls replace these preview controls before mic setup.
  function previewVoice(){
    if(location.hash!=="#voice-preview" || request)return;
    if(chat.open){
      if(chat.dataset.motion==="close")chat.addEventListener("close",previewVoice,{once:true});
      return;
    }
    const sample=byId("sample"), call=byId("call"), panel=byId("panel");
    const you=byId("sample-you"), orbit=byId("sample-orbit");
    let timer;
    function select(isOrbit){
      call.dataset.speaker=isOrbit?"orbit":"you";
      call.dataset.state=isOrbit?"speaking":"heard";
      subtitle(call.dataset.speaker,isOrbit?"Gravity keeps it in orbit around Earth.":"Why does the Moon stay close to Earth?");
      you.setAttribute("aria-pressed",String(!isOrbit));
      orbit.setAttribute("aria-pressed",String(isOrbit));
    }
    function reset(){
      clearInterval(timer);
      subtitle();
      chat.removeEventListener("close",reset);
      window.removeEventListener("hashchange",leave);
      chat.classList.remove("voice-demo","voice-call");
      chat.setAttribute("aria-labelledby","orbit-name");
      sample.hidden=call.hidden=true;
      panel.hidden=false;
      call.dataset.state="idle";
      delete call.dataset.speaker;
      if(location.hash==="#voice-preview") {
        try{history.replaceState(history.state,"",location.pathname+location.search)}catch{}
      }
    }
    function leave(){if(location.hash!=="#voice-preview")chat.close()}
    document.getElementById("school-greeting")?.close();
    window.dispatchEvent(new Event("neway:stop-welcome"));
    chat.classList.add("voice-call","voice-demo");
    chat.setAttribute("aria-labelledby","orbit-sample-title");
    panel.hidden=true;
    sample.hidden=call.hidden=false;
    select(false);
    timer=setInterval(()=>select(call.dataset.speaker==="you"),3600);
    you.onclick=()=>{clearInterval(timer);select(false)};
    orbit.onclick=()=>{clearInterval(timer);select(true)};
    byId("sample-close").onclick=()=>chat.close();
    byId("sample-live").onclick=()=>{
      reset();
      prepareAccess();
      window.openOrbit();
      byId("start").click();
    };
    chat.addEventListener("close",reset);
    window.addEventListener("hashchange",leave);
    chat.showModal();
  }
  window.addEventListener("hashchange",previewVoice);
  if(location.hash==="#voice-preview")previewVoice();
  chat.onclick = (event) => {
    if (event.target === chat) dismissOrbit();
  };
  byId("new").onclick = () => switchTo();
  field.oninput = () => { extras.stop(); voice.interrupt(); resize(); };
  field.onkeydown = (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      if (!byId("send").disabled) byId("form").requestSubmit();
    }
  };

  // Treat all messages as plain text, including responses from a model.
  function message(role, text) {
    byId("welcome").hidden = true;
    const item = document.createElement("div");
    item.className = "orbit-message " + role;
    item.textContent = text;
    log.append(item);
    return item;
  }
  function copyAnswer(reply) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "orbit-copy-answer";
    button.title = "Copy answer";
    button.setAttribute("aria-label", button.title);
    button.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g><rect x="8" y="8" width="13" height="13" rx="3.5"/><path d="M15 5V4.8A2.8 2.8 0 0 0 12.2 2H5A3 3 0 0 0 2 5v7a3 3 0 0 0 3 3"/></g><path class="copied" d="M4 12l5 5 11-11"/></svg>';
    const state = document.createElement("span");
    state.textContent = "Copy";
    state.setAttribute("aria-live", "polite");
    button.append(state);
    let timer;
    button.onclick = async () => {
      try {
        const source = (reply.sources || []).map(s => s.title + " · " + new URL(window.localRoute ? window.localRoute(s.url) : s.url,location.href).href);
        const text = [reply.answer, ...source].join("\n\n");
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
        else {
          const buffer = document.createElement("textarea");
          buffer.value = text;
          button.parentElement.append(buffer);
          try {
            buffer.select();
            if (!document.execCommand("copy")) throw new Error("Clipboard unavailable. Select the answer to copy it.");
          } finally { buffer.remove(); button.focus(); }
        }
        button.classList.add("done");
        state.textContent = "Copied ✓";
        button.setAttribute("aria-label", "Copied");
        clearTimeout(timer);
        timer = setTimeout(() => {
          button.classList.remove("done");
          state.textContent = "Copy";
          button.setAttribute("aria-label", "Copy answer");
        }, 1700);
      } catch (error) { reportError(error); }
    };
    return button;
  }
  function readingLanguage(reply) {
    return /[ሀ-ፚ]/.test(reply.answer)?"am":/af[ao]+n\s*orom/i.test(context.subject)||reply.lang==="om"?"om":"en";
  }
  function showReply(reply,existing,restoring = false) {
    const parts = reply.answer.split(/\n\s*\*{0,2}Summary:\*{0,2}\s*/i);
    const bubble = existing || message("reply", parts[0].trim());
    if(existing && bubble.textContent!==parts[0].trim()) bubble.textContent=parts[0].trim();
    if (!existing && !restoring) {
      const span = document.createElement("span");
      span.className = "orbit-chunk";
      span.textContent = parts[0].trim();
      bubble.replaceChildren(span);
    }
    if (parts.length > 1) {
      const summary = document.createElement("div");
      summary.className = "orbit-summary";
      summary.textContent = "Summary: " + parts.slice(1).join("\n");
      bubble.append(summary);
    }
    if (reply.tool) {
      const tag = document.createElement("strong");
      tag.className = "orbit-tool";
      tag.textContent = reply.tool;
      bubble.prepend(tag);
    }
    const guide = reply.guide && (window.NewayPlates?.orbit(reply.guide.topic,reply.guide.grade)||window.orbitVisuals?.(reply.guide.topic,reply.guide.grade));
    if (guide) bubble.append(guide.element);
    if (reply.atom) {
      const figure=window.orbitAtomCard(reply.atom);
      if(figure)bubble.append(figure);
    }
    for (const source of reply.sources || []) {
      if (!source || guide?.sources.some(s => s.url === source.url)) continue;
      if (!source || typeof source.url!=="string" || !/^(?:https:\/\/|\/(?:api\/book|study\.html)\?|news\.html)/i.test(source.url)) continue;
      const link = document.createElement("a");
      link.href = window.localRoute(source.url);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = source.title + " ↗";
      bubble.append(link);
    }
    const actions = document.createElement("div");
    actions.className = "orbit-answer-actions";
    const reader = extras.reader(actions, reply.answer, readingLanguage(reply));
    actions.append(copyAnswer(reply));
    bubble.append(actions);
    // Restoring a chat can add dozens of rows. draw() scrolls once at the end.
    if(existing||restoring) return reader;
    if (bubble.offsetHeight > area.clientHeight) bubble.scrollIntoView({ block: "start" });
    else scrollToLatest();
    return reader;
  }

  byId("form").onsubmit = event => {
    event.preventDefault();
    if(!voice.live)return ask(field.value.trim(),false);
  };
  const detectedGrade=question=>question.match(/(?:\b(?:grade|class|kutaa)\s*(1[0-2]|[1-9])\b|\b(1[0-2]|[1-9])(?:st|nd|rd|th)?\s*(?:grade|ኛ\s*ክፍል))/i);
  const schoolSafetyMatch=question=>/\b(?:how (?:do i|to) (?:build|make) (?:a |an )?(?:gun|bomb|explosive)|(?:send|show|generate) (?:me )?(?:porn|nudes?)|steal (?:a |someone.s )?password)\b/i.test(question);
  const asksForMore=question=>/still.{0,12}(?:confused|don.t|do not|unclear)|don.t understand|do not understand|explain again|(?:show|watch).{0,15}video|^video[.!? ]*$|አልገባኝ|አልተረዳሁ|hin hubanne|hin galle/i.test(question);
  function prefersTools(){
    return !aiChoice.checked && (!connection?.device || window.NewayPhi?.ready || window.NewayPhi?.restoring);
  }
  // A repeat is local to the current call. No second search or model run.
  function repeatAnswer(question){
    if(!/^(?:(?:orbit|please|can you|could you|would you)[, ]+)*(?:repeat(?: that| it| yourself| your answer)?|say (?:it|that) again|what did you say|finish (?:that|your answer|what you were saying)|i (?:didn.t|did not) (?:hear|catch) that)(?:,? please)?[?.! ]*$/i.test(question.trim()))return;
    const previous=spokenTurns.filter(m=>m.role==="model").at(-1);
    if(previous?.text)return {answer:previous.text,tool:"Repeat",lessonRef:previous.lessonRef,guide:previous.guide};
  }
  function liveAnswer(reply,question){
    if(!reply?.answer)return "";
    if(reply.tool==="Repeat")return reply.answer;
    let text=reply.answer;
    if(text.startsWith("Yes, I can read your messages."))return "Yes, I can hear you.";
    // A single useful explanation first. Example and quiz follow-ups still
    // use the same lesson ID, and an explicit request keeps the whole example.
    if(reply.lessonRef?.step==="lesson"&&!/\b(example|detail|step by step|quiz|practice)\b/i.test(question)){
      text=text.split(/\n\n/)[0];
    }
    return text.replace(/(?:^|\n+)Type “(?:example|quiz me)”[^\n]*$/i,"").trim();
  }
  function answerWithNotice(reply,phrasing,question,spoken){
    const text=spoken?liveAnswer(reply,question):reply.answer;
    return phrasing?.notice?phrasing.notice+"\n\n"+text:text;
  }

  // Until the pause expires, use only the bundled guide, greeting and
  // calculation functions. No typed turn, model prompt, search or history.
  let draft;
  function cancelDraft(){
    const old=draft;
    draft=undefined;
    old?.controller.abort();
    if(old)extras.dropLive?.();
  }
  async function prepareDraft(original){
    cancelDraft();
    if(!original||!voice.live||document.hidden||!chat.open||request||photo.attached||!audience)return;
    const phrasing=window.NewayPhrasing?.prepare(original,window.NewayResearch?.langOf(original,context.subject));
    const question=phrasing?.question||original;
    if(schoolSafetyMatch(question)||asksForMore(question)||window.NewayResearch?.explicit?.(question)||window.orbitClock(question))return;
    const match=detectedGrade(question);
    const chosenGrade=(match&&Number(match[1]||match[2]))||callGrade||Number(grade.value);
    const studyGrade=chosenGrade||(audience==="child"?4:8);
    const previous=spokenTurns.filter(m=>m.role==="model").at(-1)?.lessonRef;
    const job=draft={original,question,chosenGrade,controller:new AbortController()};
    const {signal}=job.controller;
    try{
      let reply=repeatAnswer(original);
      if(!reply&&phrasing?.answer)reply={answer:phrasing.answer,tool:"Orbit · Local"};
      if(!reply)reply=window.orbitLesson?.(question,{...context,grade:studyGrade,level:level.value},true);
      if(!reply){
        const lang=window.NewayResearch?.langOf(question,context.subject);
        reply=await window.newayStudyGuide?.(window.orbitFollowUp?.(question,previous)||question,{grade:chosenGrade,level:level.value,lang,previous},signal);
        if(signal.aborted||job!==draft)return;
        if(!reply)reply=window.orbitEveryday?.(question,studyGrade,prefersTools(),spokenTurns,true);
        if(!reply&&prefersTools()){
          const calc=window.orbitCalculate?.(question);
          if(calc)reply={answer:calc,tool:"Calculator"};
        }
      }
      if(!reply?.answer||reply.needsAnswer||job!==draft||!voice.live||document.hidden||signal.aborted)return;
      job.reply=reply;
      if(!reply.lang||reply.lang==="en")await voice.stage?.(answerWithNotice(reply,phrasing,question,true));
    }catch{ /* The normal turn can always run without this optimization. */ }
  }
  async function ask(original, spoken) {
    if(spoken && (!voice.live || photo.attached || document.hidden))return;
    const turns=spoken ? spokenTurns : active?.messages||[];
    const lesson=spoken ? {...context} : context;
    if (request || !photo.ready || !audience || !chat.open) return;
    const issue=window.NewayAPI.checkText(original,2000);
    if(issue&&!photo.image&&!spoken){byId("photo-error").textContent=issue;return}
    if(!original)return;
    byId("photo-error").textContent = "";
    const image = spoken ? null : photo.image;
    // Preserve the submitted message for display and history. Never rewrite an attachment.
    const phrasing = !image && window.NewayPhrasing?.prepare(original, window.NewayResearch?.langOf(original,context.subject));
    const question = phrasing?.question || original;
    const saidGrade = detectedGrade(question);
    if (saidGrade && spoken) callGrade=Number(saidGrade[1] || saidGrade[2]);
    if (saidGrade && !spoken) {
      grade.value = saidGrade[1] || saidGrade[2];
      grade.onchange();
    }
    if(!spoken) {
      extras.stop();
      voice.prepare();
      if (voice.enabled) voice.unlock();
    }
    const chosenGrade=spoken && callGrade || Number(grade.value);
    const studyGrade=chosenGrade || (audience==="child"?4:8);
    const studyContext = { ...(spoken ? lesson : context), grade:studyGrade, level:level.value };
    if(!spoken)context=studyContext;
    const controller = new AbortController();
    const {signal} = controller;
    request = controller;
    if(spoken)callRequest=controller;
    const submitted=spoken?null:message("user", image ? "Photo attached · " + original : original);

    const useTools=prefersTools();
    let prepared;
    if(spoken&&draft){
      if(draft.original===original&&draft.question===question&&draft.chosenGrade===chosenGrade&&draft.reply){
        prepared=draft.reply;
        draft=undefined;
      }else cancelDraft();
    }
    const waiting = spoken ? null : message("thinking", "Thinking");
    if(!spoken){
      waiting.setAttribute("role", "status");
      const dots = document.createElement("span");
      dots.className = "orbit-dots";
      dots.setAttribute("aria-hidden", "true");
      for (let i = 0; i < 3; i++) dots.append(document.createElement("i"));
      waiting.append(dots);
      scrollToLatest();
      field.value = "";
      resize();
    }
    voice.thinking(true);

    // Show one short thinking cue. Run lookups and inference in parallel with the animation.
    let minimumElapsed = false, pending = "", started = false, received = false;
    let progress = "";
    // Live already waits for silence. Only overlap a brief cue with audio preparation.
    const minimum = new Promise(resolve=>setTimeout(resolve,spoken?35:300));
    const deadline = setTimeout(() => {
      controller.abort(new DOMException("No response started within 20 seconds.", "TimeoutError"));
    }, 20000);
    // A stalled search must release the turn even when its provider ignores cancellation.
    const finishLimit = setTimeout(() => {
      controller.abort(new DOMException("The response took too long.", "TimeoutError"));
    }, spoken ? 6200 : 24000);
    function markReceived() {
      received = true;
      clearTimeout(deadline);
    }
    function flush() {
      if (spoken || !minimumElapsed || !pending || request !== controller || signal.aborted) return;
      const nearEnd = area.scrollHeight - area.scrollTop - area.clientHeight < 54;
      if (!started) {
        started = true;
        waiting.className = "orbit-message reply";
        waiting.removeAttribute("role");
        waiting.replaceChildren();
        voice.thinking(false);
      }
      const span = document.createElement("span");
      span.className = "orbit-chunk";
      span.textContent = pending;
      pending = "";
      waiting.append(span);
      if (nearEnd) scrollToLatest();
    }
    function showProgress(text) {
      if(spoken)return;
      progress = text;
      if (minimumElapsed && !started && request === controller && !signal.aborted && waiting.firstChild) {
        waiting.firstChild.textContent = text;
      }
    }
    minimum.then(() => {
      minimumElapsed = true;
      flush();
      if (progress) showProgress(progress);
    });

    const history = turns.filter(m => !m.tool).slice(-8)
      .map(m => ({ role:m.role, text:m.text.slice(0,900) }));
    const plates=window.NewayPlates;
    const wordsOnly=plates?.language(studyContext.subject)||plates?.avoid(question);
    const lab = image || wordsOnly ? null : window.orbitLabMatch?.(question,studyGrade);
    let visual;
    async function generate() {
      const audienceRestricted = audience !== "adult";
      if (audienceRestricted && schoolSafetyMatch(question))
        throw Object.assign(Error("Please ask a safe school question. A trusted adult can help with sensitive topics."), {code:"SCHOOL_SAFETY"});
      if (!image) {
        if(prepared)return prepared;
        const repeat=spoken&&repeatAnswer(original);
        if(repeat)return repeat;
        if(phrasing?.answer)return {answer:phrasing.answer,tool:"Orbit · Local"};
        if(window.NewayResearch?.explicit?.(question))return {answer:"",tool:"Study help",needsAnswer:true};
        const lessonHelp=window.orbitLesson?.(question,studyContext,spoken);
        if(lessonHelp)return lessonHelp;
        const needHelp=asksForMore(question);
        const last=turns.filter(m=>m.role==="model").at(-1);
        if(needHelp){
          const key=plates?.topic(question,studyContext);
          const topic=plates?.title(key)||last?.guide?.topic||last?.lessonRef?.topic;
          const more=topic&&!wordsOnly&&(plates?.orbit(topic,studyGrade,studyContext)||window.orbitVisuals?.(topic,studyGrade));
          const lesson=more?.sources.find(s=>/^https:\/\/www\.youtube\.com\/watch/.test(s.url));
          const subject=studyContext.subject||"school lessons";
          const target=[subject,studyContext.unit||topic,"Grade "+studyGrade,"Ethiopia"].filter(Boolean).join(" ");
          const am=/Amharic|Environmental Science/i.test(subject)||/[ሀ-ፚ]/.test(question);
          const om=/af[ao]+n\s*orom/i.test(subject);
          if(last||topic||studyContext.subject)return {tool:am?"ተጨማሪ ማብራሪያ":om?"Ibsa dabalataa":"More help",
            answer:am?"ቪዲዮውን ካዩ በኋላ ዋናውን ሐሳብ በራስዎ ቃላት ይግለጹ።":om?"Viidiyoo erga ilaaltee booda yaada ijoo jechoota keetiin ibsi.":more?"Follow the labels as you watch. Then close the video and explain the first step in your own words.":"Look for a lesson on this topic, then try explaining one example in your own words.",
            sources:[lesson||{title:am?"የትምህርት ቪዲዮ ይፈልጉ":om?"Viidiyoo barbaadi":"Find a lesson video",url:"https://www.youtube.com/results?search_query="+encodeURIComponent(target)}]};
        }
        const clock = window.orbitClock(question);
        if (clock) return clock;
        const guideLang=window.NewayResearch?.langOf(question,studyContext.subject);
        const school=await window.newayStudyGuide?.(window.orbitFollowUp?.(question,last?.lessonRef)||question,{
          grade:chosenGrade, level:studyContext.level, lang:guideLang, previous:last?.lessonRef
        },signal);
        signal.throwIfAborted();
        if(school){
          if(!spoken&&school.lessonRef?.step==="lesson"&&!wordsOnly)
            visual=plates?.orbit(question,studyGrade,studyContext)||window.orbitVisuals?.(question,studyGrade);
          return school;
        }
        const everyday = window.orbitEveryday?.(question, studyGrade, useTools, turns, spoken);
        if (everyday) return everyday;
        const bulletin = await window.orbitBulletin(question, signal);
        if (bulletin) return bulletin;
        if (!wordsOnly && !/^(?:check grammar|correct|proofread|translate)\b/i.test(question) &&
            !(useTools && window.orbitCalculate?.(question)))
          visual = plates?.orbit(question,studyGrade,studyContext)||window.orbitVisuals?.(question, studyGrade);
        // The general diagram depicts helium-4. A named element has its own model.
        if (lab?.atom && visual?.topic === "Inside an atom of helium-4") visual = null;
      }
      async function localAnswer() {
        const common = !useTools && window.orbitEveryday?.(question, studyGrade, true, turns, spoken);
        if (common) return common;
        const element = window.orbitElement?.(question, studyGrade, lab?.atom);
        if (element) return element;
        if (visual) {
          const localized = window.orbitLanguage?.((/Environmental Science/i.test(studyContext.subject)?"በአማርኛ ":"")+question, visual.topic, studyGrade);
          const material = spoken ? [] : await window.orbitBooks(question,studyContext).catch(() => []);
          signal.throwIfAborted();
          return { tool: "Illustrated guide · Grade " + studyGrade, answer: localized?.explanation || visual.explanation,
            sources:material.slice(0,1).map(({title,url})=>({title,url})) };
        }
        try { return await window.orbitStudy(question, studyContext, connection, signal); }
        catch (error) {
          if(error.code==="NO_STUDY_MATCH") return {tool:"Study help",answer:"Which lesson or term should I explain?",needsAnswer:true};
          throw error;
        }
      }
      if (useTools && !image) return localAnswer();
      if ("file:"==="file:" && connection?.device && !image) {
        const backup = () => localAnswer().then(reply => ({
          ...reply, tool:"Offline backup · " + (reply.tool || "Study help")
        }));
        return window.orbitWithBackup({...studyContext,question,history,audience,spoken},connection,signal,backup,spoken?3500:14500);
      }
      const cloudProvider = aiChoice.checked && schoolAllowed() ? aiChoice.dataset.provider : null;
      const info = await checkAi().catch(error => {
        if (!signal.aborted) showConnection(error);
        throw error;
      });
      signal.throwIfAborted();
      if ((cloudProvider && (cloudProvider !== info.provider || !aiChoice.checked || !schoolAllowed(info))) || (!cloudProvider && info.available && !info.personal)) {
        throw Object.assign(new Error("Check your selected provider in Voice settings."), {code:"AI_PROVIDER_CHANGED"});
      }
      if (image && (!cloudProvider || !info.vision || photo.image !== image))
        throw Object.assign(new Error("Confirm your photo and check the selected model in Orbit settings."),{code:"VISION_NOT_CONFIGURED"});
      const studySources = !image && /\b(?:textbook|my book|the book|unit \d+|in (?:the |our )?chapter)\b/i.test(question)
        ? (await window.orbitBooks(question,studyContext).catch(()=>[])).slice(0,2) : [];
      const input = { ...studyContext, question, history, audience, ...(spoken?{spoken:true}:{}),
        ...(studySources.length ? {excerpts:studySources.map(hit=>hit.text.slice(0,600))} : {}),
        ...(image ? {image, photoConsent:true} : {}),
        useCloud:!!cloudProvider && info.personal, cloudProvider, adultConfirmed:adultConfirmed };
      const response = await window.askOrbit(input, info, signal, chunk => {
        if (signal.aborted || request !== controller) return;
        pending += chunk;
        if (!received && !pending.trim()) return;
        markReceived();
        flush();
      });
      if(studySources.length) response.sources=[...(response.sources || []),...studySources.map(({title,url})=>({title,url}))];
      return response;
    }
    try {
      const aborted = new Promise((_, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), {once:true});
      });
      const reply = await Promise.race([generate(), aborted]);
      markReceived();
      if (request !== controller) return;
      signal.throwIfAborted();
      const references=window.NewayResearch;
      if (!image && references && (reply.needsAnswer || reply.tool?.endsWith("Live lookup unavailable") ||
          (reply.tool==="Browser AI" && references.uncertain(reply.answer)))) {
        const lang=references.langOf(question,studyContext.subject);
        const extra=await Promise.race([references.resolve({question,lang,signal,spoken,
          context:["Grade "+studyGrade,level.value,studyContext.subject,studyContext.unit].filter(Boolean).join(" · "),
          status:showProgress}),aborted]);
        if(request!==controller)return;
        signal.throwIfAborted();
        Object.assign(reply,extra,{lang});
      }
      reply.answer=answerWithNotice(reply,phrasing,question,spoken);
      // If decoding took the whole pause or the reply needed a lookup,
      // start local speech immediately on a complete, checked answer.
      if(spoken&&!prepared&&voice.live&&!document.hidden&&chat.open&&(!reply.lang||reply.lang==="en"))
        voice.stage?.(reply.answer,true);
      // Overlap local synthesis with the existing thinking animation. A call
      // never enters the text reader's cache, nor does restoring a saved chat.
      if(!spoken && chat.open && !document.hidden && readingLanguage(reply)==="en"){
        extras.readAhead?.(reply.answer);
      }
      await Promise.race([minimum, aborted]);
      if (request !== controller) return;
      signal.throwIfAborted();
      voice.thinking(false);

      if (image) photo.reset();
      if (visual) {
        reply.guide = {topic:visual.topic, grade:studyGrade};
        reply.sources = [...(reply.sources || []), ...visual.sources];
      }
      if (lab) {
        reply.sources=[lab.source,...(reply.sources || [])];
        if (lab.atom) reply.atom=lab.atom[0];
      }
      if(spoken){
        if(!voice.live||document.hidden||!chat.open||signal.aborted)return;
        turns.push({role:"user",text:original,tool:reply.tool},
          {role:"model",text:reply.answer,tool:reply.tool,guide:reply.guide,lessonRef:reply.lessonRef});
        if(turns.length>8)turns.splice(0,turns.length-8);
        voice.play(reply.answer, null, reply.lang);
        return;
      }
      if (!started) waiting.remove();
      window.orbitStudyLinks?.(question,studyContext,reply);
      const audioReader=showReply(reply, started ? waiting : undefined);
      remember(original, reply);
      if (voice.enabled && chat.open && byId("saved").hidden && byId("preferences").hidden && !document.hidden) {
        audioReader.read();
      }
    } catch (error) {
      clearTimeout(deadline);
      if (request !== controller) return;
      voice.thinking(false);
      if(spoken){
        extras.dropLive?.();
        if(!voice.live||document.hidden||!chat.open||error?.name==="AbortError")return;
        const message=error?.code==="SCHOOL_SAFETY"?"Let's try a safe school question.":
          error?.name==="TimeoutError"?"Could you give me the key term?":
          "Could you say that again?";
        voice.play(message);
        return;
      }
      voice.stop();
      if (!started) waiting.remove();
      else waiting.classList.add("interrupted");
      // Closing the panel during the animation is a cancellation, not a failed answer.
      if (!signal.aborted || error?.name !== "AbortError") reportError(error);
      else if(!started&&!field.value){
        // The restored draft is the sole copy of a cancelled, unanswered turn.
        submitted.remove();
        welcome.hidden=!!log.childElementCount;
      }
      // Failed turns stay visible but never become assistant replies or model history.
      if (!field.value) field.value = original;
    } finally {
      clearTimeout(deadline);
      clearTimeout(finishLimit);
      if (callRequest === controller)callRequest=null;
      if (request === controller) {
        request = null;
        resize();
        if (connection) updateEngine();
        if (log.lastElementChild?.classList.contains("unavailable")) {
          const last = log.lastElementChild;
          if (last) area.scrollTop += last.getBoundingClientRect().top - area.getBoundingClientRect().top - 8;
        }
      }
    }
  };
})();
