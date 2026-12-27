// Notes stay local. The photo editor and dictation request permission for optional online processing.
(() => {
  "use strict";
  const sameCourse = (a, b) => a.grade === b.grade && a.subject === b.subject && (a.unit || "") === (b.unit || "");
  window.mountNotes = (root, course) => window.NewayVault.mount(root, vault => edit(root, course, vault));

  function edit(root, course, vault) {
    root.innerHTML=`
      <div class="nt-row nt-secure">
        <span><strong>Private notebook</strong> · Locks after 5 minutes of inactivity</span>
      </div>
      <div class="nt-grid">
        <section class="nt-paper">
          <div class="nt-row"><strong id="nt-course"></strong><button id="nt-new">New note</button></div>
          <input autocomplete="off" spellcheck="false" id="nt-title" aria-label="Note title" maxlength="100" placeholder="Untitled note">
          <div id="nt-photos"></div>
          <textarea autocomplete="off" spellcheck="false" id="nt-body" aria-label="Note text" placeholder="Type here or add a scan…" maxlength="20000" rows="7"></textarea>
          <div class="nt-row nt-start"><button id="nt-save">Save note</button><button id="nt-explain">Explain my notes</button><button id="nt-delete" hidden>Delete</button></div>
          <p id="nt-status" role="status"></p>
          <div id="nt-help" hidden></div>
        </section>
        <section class="nt-library"><h3>My notes & drafts</h3>
          <input type="search" autocomplete="off" id="nt-search" aria-label="Search all notes" placeholder="Search all notes">
          <select id="nt-order" aria-label="Sort notes"><option value="date">Recently edited</option><option value="subject">Subject</option><option value="title">Title</option><option value="grade">Grade</option></select>
          <div id="nt-list"></div>
        </section>
      </div>`;
    const get=id=>root.querySelector("#nt-"+id),body=get("body"),title=get("title");
    const status=get("status"),message=t=>status.textContent=t;

    let current, revision = 0, busy = false, disposed = false, unsaved = false;
    let pending = null, switching = 0, savedCopy;
    const label = note => [note.grade && "Grade " + note.grade, note.subject, note.unit, note.topic].filter(Boolean).join(" · ") || "General notes";
    const draftFor = id => vault.drafts.find(d => d.id === id);
    const latest = id => draftFor(id) || vault.notes.find(n => n.id === id);
    async function switchTo(id) {
      const requestId = ++switching;
      while (pending && !disposed) await pending;
      if (disposed || switching !== requestId || busy) return;
      if (unsaved && !confirm("Changes could not be saved. Discard them and switch notes?")) return;
      unsaved = false;
      if (!id) get("search").value = "";
      open(id ? latest(id) : null);
      if (!id) title.focus();
    }
    async function refreshFromDrawer() {
      while (pending && !disposed) await pending;
      if (disposed) return;
      const next = latest(current.id);
      if (next !== savedCopy && !busy && !unsaved) {
        open(next);
        message(next ? "Updated from My notes." : "This note was deleted in My notes.");
      } else render();
    }
    function render() {
      const list = get("list"), sort = get("order").value, q = get("search").value.trim().toLowerCase();
      list.replaceChildren();
      const drafts = new Set(vault.drafts.map(d => d.id));
      const all = [...vault.drafts, ...vault.notes.filter(n => !drafts.has(n.id))];
      const items = all.filter(n => [label(n), n.title, n.body].join(" ").toLowerCase().includes(q));
      items.sort((a,b) => sort === "date" ? b.date-a.date : sort === "grade" ? a.grade-b.grade :
        String(a[sort]).localeCompare(String(b[sort])));
      for (const note of items) {
        const button = document.createElement("button");
        const meta = document.createElement("small");
        button.textContent = note.title || note.body?.slice(0,45) || "Untitled note";
        meta.textContent = (drafts.has(note.id) ? "Draft · " : "") + label(note) + " · " + new Date(note.date).toLocaleDateString();
        button.append(meta);
        button.setAttribute("aria-pressed", String(note.id === current.id));
        button.onclick = () => switchTo(note.id);
        list.append(button);
      }
      if (!items.length) list.textContent = q ? "No notes found." : "Your notes and drafts will appear here.";
    }
    const refreshPhotos=window.NewayPhoto?.notebook(get("photos"),body,()=>current,edited,()=>busy||disposed)
    const mic=window.NewayMic?.attach(get("photos").querySelector(".nx-photoTools")||get("photos"),body,()=>current||course,{blocked:()=>busy||disposed})
    function open(note) {
      if (busy || unsaved) return;
      mic?.cancel();
      revision++;
      savedCopy = note || undefined;
      current = note ? {...note} : {...course, id: crypto.randomUUID()};
      mic?.label();
      title.value = current.title || "";
      body.value = current.body || "";
      get("course").textContent = label(current);
      get("help").hidden = true;
      get("help").replaceChildren();
      get("delete").hidden = !note;
      refreshPhotos?.();
      render();
      message(draftFor(current.id) ? "Encrypted draft restored." : "");
    }
    const draft = () => ({...current, title: title.value.trim(), body: body.value, date: Date.now()});
    const otherDrafts = () => vault.drafts.filter(d => d.id !== current.id);
    const otherNotes = () => vault.notes.filter(n => n.id !== current.id);
    const saveError = "Couldn’t save. Check storage or changes in another tab. Copy edits before leaving.";
    async function edited() {
      const id = ++revision;
      get("help").hidden = true;
      message("Encrypting draft…");
      pending = vault.write({drafts: [draft(), ...otherDrafts()]});
      const ok = await pending;
      if (disposed || revision !== id) return;
      pending = null;
      unsaved = !ok;
      if (ok) { savedCopy = latest(current.id); get("delete").hidden = false; render(); }
      message(ok ? "Draft encrypted in this browser." : saveError);
    }
    async function commit(remove) {
      if (busy) return;
      if (!remove && !body.value.trim() && !current.photos?.length) {
        message("Add some text first.");
        body.focus();
        return;
      }
      if (remove && !confirm("Delete this note and its draft from this notebook?")) return;
      revision++;
      const note = draft();
      busy = title.readOnly = body.readOnly = get("save").disabled = true;
      pending = vault.write({notes: remove ? otherNotes() : [note, ...otherNotes()], drafts: otherDrafts()});
      const ok = await pending;
      if (disposed) return;
      pending = null;
      busy = title.readOnly = body.readOnly = get("save").disabled = false;
      if (!ok) { unsaved = true; message(saveError); return; }
      unsaved = false;
      if (remove) { open(); return; }
      current = note;
      savedCopy = note;
      get("delete").hidden = false;
      render();
      message("Saved and encrypted in this browser.");
    }
    open(vault.drafts.find(d => sameCourse(d, course)));
    get("new").onclick = () => switchTo();
    addEventListener("neway-notes-refresh", refreshFromDrawer);
    body.oninput = title.oninput = edited;
    get("order").onchange = get("search").oninput = render;
    get("save").onclick = () => commit(false);
    get("delete").onclick = () => commit(true);
    get("explain").onclick = () => {
      if (!body.value.trim()) { message("Add some notes first."); return; }
      const panel = get("help");
      studyGuide(panel, draft());
      panel.hidden = false;
      panel.scrollIntoView({block: "nearest"});
    };
    return () => {
      mic?.cancel();
      disposed = true;
      removeEventListener("neway-notes-refresh", refreshFromDrawer);
      title.value = body.value = get("search").value = "";
      root.replaceChildren();
    };
  }

  // Extract important sentences without inventing facts. Use the current
  // course's question bank for explanations and make a cloze from the notes.
  function studyGuide(panel, note) {
    panel.replaceChildren();
    function add(tag, value, parent = panel) {
      const el = document.createElement(tag);
      el.textContent = value;
      parent.append(el);
      return el;
    }
    const ignore = new Set(("these their there that this have were been what they some from into with about which when where will then also such uses most because between each than them through your other only used").split(" "));
    const words = text => (text.toLowerCase().match(/[\p{L}\p{M}]{3,}/gu) || [])
      .filter(w => !ignore.has(w) && !["the", "for", "can", "and", "are", "was", "its", "has", "but"].includes(w));
    const weights = new Map();
    for (const term of words(note.body + " " + note.title + " " + note.title))
      weights.set(term, (weights.get(term) || 0) + 1);
    const sentences = note.body.split(/\n+|(?<=[.!?።])\s+/u).map(s => s.trim()).filter(Boolean);
    const scored = sentences.map((text, index) => {
      const terms = [...new Set(words(text))];
      const score = terms.reduce((sum, term) => sum + weights.get(term), 0) / Math.sqrt(1 + terms.length);
      return {score, text, index, terms};
    }).sort((a, b) => b.score - a.score);
    add("h3", "Key ideas from your notes");
    const list = add("ul", "");
    for (const {text} of scored.slice(0, 3).sort((a, b) => a.index - b.index))
      add("li", text.length > 420 ? text.slice(0, 419) + "…" : text, list);
    function review(prompt, hint, answer, explanation) {
      add("p", prompt);
      for (const [label, value] of [["Hint", hint], ["Check answer", answer]]) {
        const details = add("details", "");
        add("summary", label, details);
        add("p", value, details);
        if (label === "Check answer" && explanation) add("p", explanation, details);
      }
    }
    const candidate = scored.find(row => row.terms.length && row.text.length <= 420);
    if (candidate) {
      const answer = candidate.terms.sort((a, b) => weights.get(b) - weights.get(a))[0];
      const prompt = candidate.text.replace(/[\p{L}\p{M}]+/gu, word => word.toLowerCase() === answer ? "____" : word);
      add("h4", "Fill the gap from memory");
      const related = candidate.terms.filter(w => w !== answer);
      review(prompt, related.length ? "How does the missing idea connect to “"+related[0]+"”? Try explaining that relationship first." : "Picture the example you learned in class. What is it called?", answer);
    }
    const book = window.NEWAY_BOOKS?.find(b => b.grade === note.grade && b.subject === note.subject);
    let best, top = 0;
    for (const unit of window.NEWAY_UNITS || []) {
      if (!book || unit.bookId !== book.id || unit.local) continue;
      for (const question of unit.questions || []) {
        const terms = new Set(words(question.prompt + " " + question.answer + " " + question.explanation));
        const shared = [...terms].filter(t => weights.has(t));
        if (!shared.length) continue;
        const score = shared.length + (note.unit?.includes(unit.title) ? 2 : 0)
          + (weights.has(question.answer.toLowerCase()) ? 3 : 0);
        if (score > top) { top = score; best = {question, unit}; }
      }
    }
    if (best) {
      const {question, unit} = best;
      add("h4", "Related practice · " + unit.title);
      review(question.prompt, question.hint || "Think of an example from this unit.", question.answer, question.explanation);
    }
    add("small", "Made on this device. Your notes stay private.");
  }
})();
