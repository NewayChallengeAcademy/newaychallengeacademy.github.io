// A notebook is one authenticated, encrypted record. The key exists only in
// the current document; no profile list, password, draft or title is stored separately.
(() => {
  "use strict";
  const prefix = "neway-vault-v2:";
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const random = size => crypto.getRandomValues(new Uint8Array(size));
  const bytes = str => Uint8Array.from(atob(str), c => c.charCodeAt(0));
  function base64(data) {
    const values = new Uint8Array(data);
    let result = "";
    for (let i = 0; i < values.length; i += 8192)
      result += String.fromCharCode(...values.subarray(i, i + 8192));
    return btoa(result);
  }
  async function derive(password, salt) {
    const material = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      {name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256"}, material,
      {name: "AES-GCM", length: 256}, false, ["encrypt", "decrypt"]
    );
  }
  async function decrypt(profile, record) {
    const {iv, data} = JSON.parse(record);
    const plain = await crypto.subtle.decrypt({
      name: "AES-GCM", iv: bytes(iv), additionalData: encoder.encode(profile.id)
    }, profile.key, bytes(data));
    return decoder.decode(plain);
  }

  // Serialize writes per tab and check for another tab's changes inside the
  // same browser lock, after (potentially slow) encryption finishes.
  let active = null, idleTimer, modal, pending = 0, generation = 0;
  // Off-device copies contain only the encrypted notebook envelope.
  // No filename, account name, key, password or record is sent to GitHub.
  const backupName=()=>"Neway-"+new Date().toISOString().replace(/[:.]/g,"-")+".neway";
  const maxBackup=12*1024*1024;
  async function readBackup(file){
    if(!file||file.size<32||file.size>maxBackup)throw Error("Invalid backup");
    const {salt,iv,data}=JSON.parse(await file.text());
    if(![salt,iv,data].every(x=>typeof x==="string")||bytes(salt).length!==16||
       bytes(iv).length!==12||bytes(data).length<17)throw Error("Incomplete file");
    return JSON.stringify({salt,iv,data});
  }
  function validContent(c){
    const row=r=>r&&typeof r.id==="string"&&r.id.length>0;
    return c&&["notes","drafts","practice"].every(k=>Array.isArray(c[k])&&c[k].every(row))&&
      [...c.notes,...c.drafts].every(n=>!n.photos||(Array.isArray(n.photos)&&n.photos.every(x=>
        typeof x==="string"&&/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(x))))&&
      (!c.orbit||(Array.isArray(c.orbit.chats)&&c.orbit.chats.every(t=>row(t)&&Array.isArray(t.messages)&&
        t.messages.every(m=>["user","model"].includes(m.role)&&typeof m.text==="string"&&
          (!m.sources||Array.isArray(m.sources))))));
  }
  function status(owner,text){
    owner.backupStatus=text;
    for(const label of owner.labels||[]){
      label.textContent=text;
      const toggle=label.parentNode?.querySelector('[data-nv="sync"]');
      if(toggle)toggle.textContent=owner.link?"Stop file updates":"Save to a folder";
    }
  }
  // Only write to a new file explicitly picked by its owner. A copy
  // modified by another tab or a cloud sync client is never replaced.
  async function copyToFile(owner,link,record){
    if(owner.link!==link||owner!==active)return;
    const check=await link.handle.getFile();
    if(check.size>maxBackup||await check.text()!==link.last)throw Error("File changed");
    if(owner.link!==link||owner!==active)return;
    const stream=await link.handle.createWritable();
    try{
      if(owner.link!==link||owner!==active){await stream.abort();return}
      await stream.write(record);
      await stream.close();
      link.last=record;
      if(owner.link===link)status(owner,"Saved to the selected file. Changes update it until you log out or leave this page.");
    }catch(error){try{await stream.abort()}catch{}throw error}
  }
  function mirror(owner,link){
    if(owner!==active||owner.link!==link)return;
    const record=owner.last;
    return link.queue=link.queue.then(()=>copyToFile(owner,link,record)).catch(()=>{
      if(owner.link===link){
        owner.link=null;
        status(owner,"Backup stopped. The file changed or is unavailable. Choose a new file to continue.");
      }
    });
  }
  function backupControls(root,owner){
    const box=document.createElement("details");
    box.className="nv-backup";
    box.innerHTML=`
      <summary>Back up my profile</summary>
      <p>Save a private copy in your own cloud folder. It includes notes, drafts, personal practice sets and signed-in text chats. Keep your profile name and password to restore it.</p>
      <div><button type="button" data-nv="download">Download backup</button>
      <button type="button" data-nv="sync">Save to a folder</button></div>
      <p role="status" data-nv="status"></p>`;
    const find=name=>box.querySelector('[data-nv="'+name+'"]');
    const out=find("status"), download=find("download"), sync=find("sync");
    (owner.labels??=new Set()).add(out);
    out.textContent=owner.backupStatus||"On another device, open Notes, choose Restore and select your file.";
    function available(){
      if(owner!==active)return false;
      if(owner.saved!==JSON.stringify(owner.content)||owner.failed){
        status(owner,"The latest edit hasn’t saved yet. Wait for it to save or check your storage.");return false;
      }
      return true;
    }
    download.onclick=async()=>{
      await owner.queue;
      if(!available())return;
      try{
        const a=document.createElement("a");
        a.href=URL.createObjectURL(new Blob([owner.last],{type:"application/octet-stream"}));
        a.download=backupName();
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
        out.textContent="Keep the downloaded .neway file in a private folder. Download again after making changes.";
      }catch{out.textContent="Couldn’t download. Allow file downloads and try again."}
    };
    sync.hidden=typeof window.showSaveFilePicker!=="function";
    sync.onclick=async()=>{
      if(owner!==active)return;
      if(owner.link){
        owner.link=null;sync.textContent="Save to a folder";
        status(owner,"File updates stopped. Your encrypted copy is still in the folder.");return;
      }
      sync.disabled=true;
      try{
        const handle=await window.showSaveFilePicker({suggestedName:backupName()});
        if((await handle.getFile()).size!==0){out.textContent="Choose a new filename to keep both copies.";return}
        await owner.queue;
        if(!available())return;
        const link=owner.link={handle,last:"",queue:Promise.resolve()};
        await mirror(owner,link);
      }catch(e){if(e.name!=="AbortError")out.textContent="Couldn’t open that folder. Use Download backup instead."}
      finally{sync.disabled=false;sync.textContent=owner.link?"Stop file updates":"Save to a folder"}
    };
    sync.textContent=owner.link?"Stop file updates":"Save to a folder";
    root.append(box);
    return ()=>{owner.labels.delete(out);box.remove()};
  }
  function persist(profile, verify = false) {
    const snapshot = JSON.stringify(profile.content);
    pending++;
    const task = profile.queue.then(async () => {
      const iv = random(12);
      const encrypted = await crypto.subtle.encrypt({
        name: "AES-GCM", iv, additionalData: encoder.encode(profile.id)
      }, profile.key, encoder.encode(snapshot));
      const record = JSON.stringify({salt: base64(profile.salt), iv: base64(iv), data: base64(encrypted)});
      const commit = async () => {
        if (localStorage.getItem(profile.id) !== profile.last) throw Error("changed");
        localStorage.setItem(profile.id, record);
        profile.last = record;
        if (verify && await decrypt(profile, localStorage.getItem(profile.id)) !== snapshot)
          throw Error("verification failed");
        profile.saved = snapshot;
      };
      if (navigator.locks?.request) await navigator.locks.request(profile.id, commit);
      else await commit();
    }).then(() => {
      profile.failed=false;
      if(profile.link)mirror(profile,profile.link);
      return true;
    }, () => {profile.failed=true;return false}).finally(() => { pending--; });
    profile.queue = task;
    return task;
  }

  // Prior releases had no owner information. Do not show records or claim
  // them for a profile without the person's explicit choice.
  function legacyRows() {
    const draft = "neway-notebook-v1-draft";
    const sources = [
      [localStorage, "neway-notebook-v1", "notes"],
      [localStorage, "neway-quiz-custom", "practice"],
      [localStorage, "neway-quiz-session", "practiceSession"]
    ];
    // Some browsers allow the notebook but block session data. Leave any
    // inaccessible legacy drafts untouched.
    try {
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key === draft || key.startsWith(draft + ":")) sources.push([sessionStorage, key, "drafts"]);
      }
    } catch {}
    const rows = [];
    for (const [store, key, field] of sources) {
      const raw = store.getItem(key);
      if (!raw) continue;
      let value = JSON.parse(raw);
      if (field === "practiceSession") {
        if (!value?.unitId?.startsWith("notes-")) continue;
      } else {
        if (key === draft && value?.id) value = [value];
        if (!Array.isArray(value) || !value.every(item => item?.id)) throw Error("invalid legacy records");
        if (!value.length) continue;
      }
      rows.push({store, key, field, raw, value});
    }
    return rows;
  }
  async function migrate(profile) {
    let rows;
    try { rows = legacyRows(); }
    catch {
      alert("Some older records couldn’t be read. They have not been moved or removed.");
      return;
    }
    if (!rows.length || !confirm("Older unprotected notes, drafts or practice sets were found on this browser. Are they all yours? OK moves them into this private notebook and removes the old copies. Cancel leaves them unprotected for their owner.")) return;
    const content = profile.content;
    for (const {field, value} of rows) {
      if (field === "practiceSession") {
        if (content.practiceSession && content.practiceSession.unitId !== value.unitId) throw Error("conflict");
        content.practiceSession = value;
        continue;
      }
      for (const item of value) {
        const existing = content[field].find(row => row.id === item.id);
        if (!existing) content[field].push(item);
        else if (JSON.stringify(existing) !== JSON.stringify(item))
          content[field].push({...item, id: crypto.randomUUID()});
      }
    }
    if (!await persist(profile, true)) throw Error("not saved");
    for (const {store, key, raw} of rows)
      if (store.getItem(key) === raw) store.removeItem(key);
  }

  function resetIdle() {
    if (!active) return;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(lock, 5 * 60 * 1000);
  }
  const notify = () => dispatchEvent(new Event("neway-vault-change"));
  function lock() {
    generation++;
    clearTimeout(idleTimer);
    modal?.close();
    if (!active) {
      document.querySelectorAll(".nv-card").forEach(form => form.reset());
      return;
    }
    active.link=null;
    active = null;
    notify();
  }
  for (const event of ["pointerdown", "keydown", "input", "wheel"])
    addEventListener(event, resetIdle, {passive: true});
  addEventListener("pagehide", lock);
  addEventListener("beforeunload", event => {
    if (pending) { event.preventDefault(); event.returnValue = true; }
  });
  function hasProfiles() {
    try {
      for (let i = 0; i < localStorage.length; i++)
        if (localStorage.key(i).startsWith(prefix)) return true;
    } catch {}
    return false;
  }

  function gate(root) {
    let create = !hasProfiles(),restoring=false;
    root.innerHTML = `
      <form class="nv-card" autocomplete="off">
        <div class="nv-art" aria-hidden="true">
          <svg viewBox="0 0 94 80" width="87" height="74" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path d="M8 54q9-2 10-11 1 9 10 11-9 1-10 11-1-10-10-11Z" fill="#f4c44c"/>
            <path d="M73 7v14m-7-7h14" stroke="#e65188" stroke-width="4"/>
            <g transform="rotate(-9 45 40)" stroke="#244995" stroke-width="2.4">
              <rect x="22" y="11" width="42" height="56" rx="7" fill="#fff"/>
              <rect x="22" y="8" width="42" height="53" rx="6" fill="#9ec2ff"/>
              <path d="M31 9v51M19 19h6m-6 10h6m-6 10h6m-6 10h6"/>
              <path d="M39 20h17m-17 7h10" stroke="#fff" stroke-width="3"/>
            </g>
            <g stroke="#12523f" stroke-width="3">
              <path d="M57 50v-6a9 9 0 0 1 18 0v6" fill="#fff"/>
              <rect x="51" y="49" width="30" height="23" rx="6" fill="#8cdeb0"/>
              <path d="M66 59v5" stroke-width="4"/>
            </g>
          </svg>
        </div>
        <h2>Private notebook</h2>
        <p class="nv-lead">Your notes and signed-in text chats are encrypted here. Use a private backup to move them to another device.</p>
        <div class="nv-modes">
          <button type="button" data-nv="create">Sign up</button>
          <button type="button" data-nv="unlock">Log in</button>
          <button type="button" data-nv="restore">Restore</button>
        </div>
        <label data-nv="source" hidden>Encrypted backup (.neway)<input type="file" data-nv="file"></label>
        <label>Profile name<input data-nv="name" maxlength="48" placeholder="Choose a nickname" autocapitalize="off" spellcheck="false" required></label>
        <label>Password<input data-nv="pass" type="password" minlength="8" maxlength="256" required></label>
        <label data-nv="repeat">Confirm password<input data-nv="confirm" type="password" autocomplete="new-password" maxlength="256"></label>
        <p class="nv-note"></p>
        <p class="nv-error" role="alert"></p>
        <button type="submit" class="nv-submit"></button>
        ${root.tagName === "DIALOG" ? '<button class="nv-skip" type="button">' + "Cancel" + '</button>' : ""}
      </form>`;
    const form = root.querySelector("form");
    const field = name => form.querySelector('[data-nv="' + name + '"]');
    const name = field("name"), pass = field("pass"), repeat = field("confirm");
    const error = form.querySelector(".nv-error"), submit = form.querySelector(".nv-submit");
    function choose(make,restore=false) {
      create = make;
      restoring=restore;
      field("restore").setAttribute("aria-pressed",String(restore));
      field("source").hidden=!restore;
      field("file").required=restore;
      field("file").value="";
      field("create").setAttribute("aria-pressed", String(make));
      field("unlock").setAttribute("aria-pressed", String(!make&&!restore));
      field("repeat").hidden = !make;
      repeat.required = make;
      repeat.value = pass.value = "";
      pass.autocomplete = make ? "new-password" : "off";
      pass.placeholder = make ? "At least 8 characters" : "Enter your password";
      form.querySelector(".nv-note").textContent = make
        ? "Use a unique password and remember both details. Clearing this browser’s data erases your notes. There is no password reset."
        : "Use your local profile name and password. Your old notebook name works here too.";
      if(restore)form.querySelector(".nv-note").textContent="Select your encrypted file and enter the original name and password. Existing profiles are never overwritten.";
      submit.textContent = restore?"Restore profile":make ? "Create profile" : "Open notebook";
      error.textContent = "";
    }
    choose(create);
    field("create").onclick = () => choose(true);
    field("unlock").onclick = () => choose(false);
    field("restore").onclick = () => choose(false,true);
    const skip = form.querySelector(".nv-skip");
    if (skip) skip.onclick = () => root.close();
    let blocked = "";
    try { localStorage.getItem(prefix); }
    catch { blocked = "This browser blocks local storage. Allow site data and reopen the file to use notes."; }
    if (!window.crypto?.subtle || !window.crypto?.randomUUID)
      blocked = "Open this file directly in a recent browser or use a secure connection to unlock encrypted notes.";
    if (blocked) {
      error.textContent = blocked;
      for (const control of form.querySelectorAll("input,button:not(.nv-skip)")) control.disabled = true;
      return () => { form.reset(); form.remove(); };
    }
    form.onsubmit = async event => {
      event.preventDefault();
      if (submit.disabled) return;
      const nickname = name.value.trim().normalize("NFKC").toLowerCase();
      if (!nickname) { name.focus(); error.textContent = "Choose a profile name."; return; }
      if (create && !pass.value.trim()) {
        pass.focus(); error.textContent = "Choose a password containing more than spaces."; return;
      }
      if (create && pass.value !== repeat.value) {
        repeat.focus(); error.textContent = "The passwords don’t match."; return;
      }
      if (!window.crypto?.subtle) {
        error.textContent = "Use a secure connection and a browser with encryption support."; return;
      }
      const validAt = generation;
      const current = () => validAt === generation && form.isConnected && (!skip || root.open) &&
        !form.closest?.("dialog:not([open])");
      const label = submit.textContent;
      submit.disabled = field("restore").disabled = field("file").disabled = field("create").disabled = field("unlock").disabled = true;
      name.readOnly = pass.readOnly = repeat.readOnly = true;
      submit.textContent = create ? "Creating…" : "Unlocking…";
      error.textContent = "";
      let failure = "Can’t access storage. Allow site data and check free space.";
      try {
        const id = prefix + base64(await crypto.subtle.digest("SHA-256", encoder.encode(nickname)));
        let last = localStorage.getItem(id);
        if(restoring){
          failure="Couldn’t restore. Check the file, original name and password.";
          if(last!==null){error.textContent="A profile with this name already exists here. Log in here or restore in another browser to keep both copies.";return}
          last=await readBackup(field("file").files?.[0]);
          if(!current())return;
        }
        if (create && last !== null) {
          error.textContent = "That name is taken here. Choose another name or unlock it."; return;
        }
        const mismatch = "Can’t log in. Check your profile name and password on this browser.";
        if (!create && last === null) { error.textContent = mismatch; return; }
        if (!create&&!restoring) failure = mismatch;
        const salt = create ? random(16) : bytes(JSON.parse(last).salt);
        const key = await derive(pass.value, salt);
        if (!current()) return;
        const profile = {id, salt, key, last, queue: Promise.resolve(), displayName: name.value.trim()};
        if (create) {
          profile.content = {notes: [], drafts: [], practice: [], practiceSession: null};
          if (!await persist(profile, true)) throw Error();
        } else {
          profile.saved = await decrypt(profile, last);
          profile.content = JSON.parse(profile.saved);
          if(restoring){
            if(!validContent(profile.content)||!current())throw Error("Invalid data");
            failure="Couldn’t save the restored copy. Check storage and other tabs. Your file is unchanged.";
            profile.last=null;
            if(!await persist(profile,true))throw Error("Restore failed");
          }
        }
        if (!current()) return;
        failure = "Your notebook is set up. Couldn’t import the old data. Its originals were kept. Try again or cancel the import.";
        await migrate(profile);
        if (!current()) return;
        form.reset();
        generation++;
        active = profile;
        resetIdle();
        if (skip) root.close("open");
        notify();
      } catch {
        error.textContent = failure;
      } finally {
        submit.disabled = field("restore").disabled = field("file").disabled = field("create").disabled = field("unlock").disabled = false;
        name.readOnly = pass.readOnly = repeat.readOnly = false;
        submit.textContent = label;
      }
    };
    return () => { form.reset(); form.remove(); };
  }
  function open() {
    if (active) return Promise.resolve(true);
    if (modal) return Promise.resolve(false);
    const dialog = document.createElement("dialog");
    modal = dialog;
    dialog.className = "nv-dialog";
    dialog.setAttribute("aria-label", "Private notebook");
    document.body.append(dialog);
    const clean = gate(dialog);
    return new Promise(resolve => {
      dialog.onclose = () => {
        const ok = dialog.returnValue === "open" && !!active;
        clean();
        dialog.remove();
        modal = null;
        resolve(ok);
      };
      dialog.showModal();
    });
  }

  // All consumers share the same in-memory state. Persist a snapshot and
  // roll back failed explicit saves unless a newer edit superseded them.
  async function update(profile, fields) {
    if (!profile || profile !== active) return false;
    const old = profile.saved || JSON.stringify(profile.content);
    const sequence = profile.sequence = (profile.sequence || 0) + 1;
    Object.assign(profile.content, fields);
    if (await persist(profile)) return profile === active;
    // Several edits can be pending together. A failed write must never
    // promote an earlier failed draft to the last saved version.
    if (profile.sequence === sequence) profile.content = JSON.parse(profile.saved || old);
    return false;
  }

  function mount(root, render) {
    let clear;
    function refresh() {
      clear?.();
      const owner = active;
      if(!owner){clear=gate(root);return}
      const clearView=render({
        get notes() { return owner.content.notes; },
        get drafts() { return owner.content.drafts; },
        write: fields => update(owner, fields)
      });
      const clearBackup=backupControls(root,owner);
      clear=()=>{clearBackup();clearView?.()};
    }
    addEventListener("neway-vault-change", refresh);
    refresh();
    return () => {
      removeEventListener("neway-vault-change", refresh);
      clear?.();
    };
  }
  window.NewayVault = Object.freeze({
    mount, lock,
    open: () => open(),
    isOpen: () => Boolean(active),
    profileName: () => active?.displayName || "",
    progressId: () => active?.id || "",
    history: () => structuredClone(active?.content.orbit || {chats:[]}),
    saveHistory: data => update(active,{orbit:structuredClone(data)}),
    practice: () => structuredClone(active?.content.practice || []),
    practiceSession: () => structuredClone(active?.content.practiceSession || null),
    savePractice: rows => update(active, {practice: structuredClone(rows)}),
    savePracticeSession: session => update(active, {practiceSession: structuredClone(session)}),
    async saveMaterial({title = "", body, grade, subject, unit = ""}) {
      if (!body?.trim() || body.length > 20000 || title.length > 100 || !await open()) return false;
      const note = {id: crypto.randomUUID(), date: Date.now(), title, body, grade, subject, unit};
      return update(active, {notes: [note, ...active.content.notes]});
    }
  });
})();
