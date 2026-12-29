// Each drawer attaches to the current tab’s notebook. Nothing is opened at page load.
(() => {
  "use strict";
  let drawer;
  const clean = value => String(value ?? "").trim().slice(0, 220);
  function contextFor(source) {
    const unit = clean(source.unit), topic = clean(source.topic);
    const prefix = unit.split(" · ").slice(1).join(" · ") + " · ";
    return {
      grade: Number(clean(source.grade).match(/\d+/)?.[0]) || "",
      subject: clean(source.subject),
      lang: source.practiceEnglish ? "en" : clean(source.lang),
      unit, topic: prefix.length > 3 && topic.startsWith(prefix) ? topic.slice(prefix.length) : topic
    };
  }
  const locationText = note => [
    note.grade && "Grade " + note.grade, note.subject, note.unit, note.topic
  ].filter(Boolean).join(" · ") || "General notes";

  function workspace(root, vault, context, host) {
    root.innerHTML = `
      <div class="fn-profile">
        <div><small>Local profile</small><strong data-fn="name"></strong></div>
        <button type="button" data-fn="lock">Lock &amp; log out</button>
      </div>
      <div class="fn-pair"><strong data-fn="topic"></strong>
        <button type="button" data-fn="new">＋ New note</button></div>
      <div class="fn-paper">
        <input type="text" data-fn="title" placeholder="Note title" aria-label="Note title" maxlength="100" autocomplete="off" spellcheck="false">
        <textarea data-fn="body" placeholder="What did you notice? Write it in your own words…" aria-label="Note text" maxlength="20000" rows="6" autocomplete="off" spellcheck="false"></textarea>
        <div data-fn="photos"></div>
        <div class="fn-actions">
          <button type="button" data-fn="save">Save note</button>
          <button type="button" data-fn="delete" hidden>Delete</button>
        </div>
      </div>
      <div data-fn="status" role="status" aria-live="polite"></div>
      <div class="fn-pair"><strong data-fn="count">All notes</strong></div>
      <input type="search" autocomplete="off" spellcheck="false" data-fn="search" placeholder="Search notes, subjects or topics" aria-label="Search notes">
      <div data-fn="list"></div>
      <p class="fn-privacy">Locked after 5 minutes of inactivity. Save an encrypted backup below to move your profile to another device.</p>`;
    const el = key => root.querySelector('[data-fn="' + key + '"]');
    const title = el("title"), body = el("body"), search = el("search");
    const lock = el("lock"), add = el("new"), save = el("save"), remove = el("delete");
    const status = el("status"), list = el("list");
    let current, disposed = false, saving = false, failed = false, pending = null, version = 0, switching = 0;
    const all = () => {
      const ids = new Set(vault.drafts.map(d => d.id));
      return [...vault.drafts, ...vault.notes.filter(n => !ids.has(n.id))].sort((a,b) => b.date-a.date);
    };
    const draft = id => vault.drafts.find(n => n.id === id);
    const say = (message, warn = false) => {
      status.textContent = message;
      status.classList.toggle("fn-warn", warn);
    };
    const failure = "Couldn’t save here. Check browser storage and other tabs. Copy your changes before leaving.";
    async function switchNote(id) {
      if (disposed) return;
      const request = ++switching;
      // Wait for the latest draft before resolving a tapped list entry.
      // In particular, a cached row may still show an older saved copy.
      while (pending && !disposed) await pending;
      if (disposed || switching !== request || saving) return;
      if (failed && !confirm("Your changes could not be saved. Discard them and switch notes?")) return;
      failed = false;
      const chosen = id && all().find(n => n.id === id);
      if (!id) search.value = "";
      show(chosen || null);
    }
    function listNotes() {
      const q = search.value.trim().toLowerCase(), notes = all();
      el("count").textContent = "All notes · " + notes.length;
      list.replaceChildren();
      for (const note of notes) {
        const label = locationText(note);
        if (![note.title, note.body, label].join(" ").toLowerCase().includes(q)) continue;
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = note.title || note.body?.slice(0, 60) || (note.photos?.length?"Photo note":"Untitled");
        const meta = document.createElement("small");
        meta.textContent = (draft(note.id) ? "Draft · " : "") + label + " · " + new Date(note.date).toLocaleDateString();
        b.append(meta);
        b.setAttribute("aria-pressed", String(note.id === current.id));
        b.onclick = () => switchNote(note.id);
        list.append(b);
      }
      if (!list.childElementCount) list.textContent = q ? "No matching notes." : "Your notes and drafts will appear here.";
    }
    const refreshPhotos = window.NewayPhoto?.notebook(el("photos"),body,()=>current,edited,()=>saving||disposed)
    const mic=window.NewayMic?.attach(el("photos").querySelector(".nx-photoTools")||el("photos"),body,()=>current||context,{blocked:()=>saving||disposed})
    function show(note, userAction = true) {
      mic?.cancel();
      current = note ? {...note} : {...context, id: crypto.randomUUID()};
      mic?.label();
      title.value = current.title || "";
      body.value = current.body || "";
      refreshPhotos?.();
      el("topic").textContent = locationText(current);
      remove.hidden = !note;
      say(draft(current.id) ? "Restored your draft." : note ? "Saved on this device." : "Your draft saves as you write.");
      listNotes();
      root.scrollTop = 0;
      if (userAction) (note ? body : title).focus({preventScroll:true});
    }
    function snapshot() {
      return {...current, title: title.value.trim(), body: body.value, date: Date.now()};
    }
    const others = rows => rows.filter(n => n.id !== current.id);
    function edited() {
      if (saving || disposed) return;
      const revision = ++version;
      say("Saving draft…");
      pending = vault.write({drafts: [snapshot(), ...others(vault.drafts)]}).then(ok => {
        if (disposed || version !== revision) return;
        pending = null;
        failed = !ok;
        if (ok) {
          host.changed = true;
          remove.hidden = false;
          listNotes();
        }
        say(ok ? "Draft saved on this device." : failure, !ok);
      });
    }
    async function commit(deleting) {
      if (saving || disposed) return;
      if (!deleting && !body.value.trim() && !current.photos?.length) {
        say("Write something in the note first.", true);
        body.focus();
        return;
      }
      if (deleting && !confirm("Delete this note and its draft from your device?")) return;
      ++version;
      saving = title.readOnly = body.readOnly = save.disabled = remove.disabled = add.disabled = true;
      const note = snapshot();
      const notes = others(vault.notes);
      if (!deleting) notes.unshift(note);
      say(deleting ? "Deleting…" : "Saving…");
      pending = vault.write({notes, drafts: others(vault.drafts)});
      const ok = await pending;
      if (disposed) return;
      pending = null;
      saving = title.readOnly = body.readOnly = save.disabled = remove.disabled = add.disabled = false;
      failed = !ok;
      if (!ok) return say(failure, true);
      host.changed = true;
      search.value = "";
      show(deleting ? null : note, false);
      say(deleting ? "Note deleted." : "Saved and encrypted in this browser.");
    }
    host.leave = async () => {
      while (pending && !disposed) await pending;
      return !disposed && (!failed || confirm("Your latest changes haven’t been saved. Discard them?"));
    };
    el("name").textContent = window.NewayVault.profileName();
    lock.onclick = async () => { if (await host.leave()) window.NewayVault.lock(); };
    add.onclick = () => switchNote();
    save.onclick = () => commit(false);
    remove.onclick = () => commit(true);
    title.oninput = body.oninput = edited;
    search.oninput = listNotes;
    const hotkey = event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        commit(false);
      }
    };
    root.addEventListener("keydown", hotkey);
    show(vault.drafts.find(n => locationText(n) === locationText(context)), false);
    return () => {
      mic?.cancel();
      disposed = true;
      host.leave = null;
      title.value = body.value = search.value = "";
      list.replaceChildren();
      root.removeEventListener("keydown", hotkey);
      root.replaceChildren();
      root.scrollTop = 0;
    };
  }

  window.fieldNotes = function (context = {}) {
    if (drawer?.open) return;
    const host = {leave: null, changed: false};
    const dialog = document.createElement("dialog");
    drawer = dialog;
    dialog.id = "field-notes-drawer";
    dialog.setAttribute("aria-label", "My notes");
    dialog.innerHTML = `
      <div class="fn-bar">
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <rect x="5" y="2.8" width="16" height="18.4" rx="3"/><path d="M3 7h4M3 12h4M3 17h4M11 8h6m-6 4h4"/>
        </svg>
        <strong>My notes</strong>
        <button type="button" aria-label="Close notes" autofocus>×</button>
      </div>
      <div class="fn-root"></div>`;
    const root = dialog.querySelector(".fn-root");
    document.body.append(dialog);
    const profile = window.NewayVault;
    const place = contextFor(context || {});
    const detach = profile.mount(root, vault => workspace(root, vault, place, host));
    const trigger = document.activeElement?.closest('button,a') || document.getElementById('field-shortcut');
    let closing=false;
    const close = async () => {
      if(closing)return;
      if (!host.leave || await host.leave()) {
        closing=true;
        if(window.NewayGlassMotion)window.NewayGlassMotion.morph(dialog,trigger,true,()=>dialog.close());else dialog.close();
      }
    };
    dialog.querySelector(".fn-bar button").onclick = close;
    dialog.oncancel = e => { e.preventDefault(); close(); };
    dialog.onkeydown = e => e.stopPropagation();
    dialog.onclose = () => {
      detach();
      dialog.remove();
      if (drawer === dialog) drawer = null;
      if (host.changed && profile.isOpen()) dispatchEvent(new Event("neway-notes-refresh"));
    };
    dialog.showModal();
    window.NewayGlassMotion?.morph(dialog,trigger);
  };
})();

// Open notes from school pages without any inline event attributes.
document.getElementById("field-shortcut")?.addEventListener("click", () => {
  window.fieldNotes(window.newayStudyContext || {});
});
