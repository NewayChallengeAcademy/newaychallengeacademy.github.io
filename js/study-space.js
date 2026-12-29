/* Study space shares the existing question bank. Study history never leaves this page. */
(() => {
  "use strict";
  const $ = id => document.getElementById("sp-" + id);
  const day = 86_400_000;
  // Calendar days only: keep the student's local date across daylight-saving changes.
  function today() {
    const d = new Date();
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / day;
  }
  const iso = d => new Date(d * day).toISOString().slice(0, 10);
  const label = d => new Date(d * day).toLocaleDateString(undefined, {
    month: "short", day: "numeric", timeZone: "UTC"
  });
  const spacing = [1, 3, 7, 14, 28];
  function nextReview(previous, rating, date) {
    const success = rating === "good";
    const level = success ? Math.min(previous?.level || 0, spacing.length - 1) : 0;
    const interval = rating === "again" ? 0 : spacing[level];
    return { due: date + interval, level: success ? level + 1 : 0, rating };
  }
  const storage = {
    read(key, fallback) {
      try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
      catch { return fallback; }
    },
    write(key, value) {
      try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(value));
      } catch {
        $("alert").hidden = false;
        $("alert").textContent = "This browser couldn’t save your changes. Keep the page open to continue.";
      }
    }
  };
  const quiz = window.NewayQuiz;
  const vault = window.NewayVault;
  const getUnits = () => [...window.NEWAY_UNITS, ...vault.practice().filter(u=>u?.local)]
    .filter(u => Array.isArray(u.questions) && u.questions.length)
    .sort((a, b) => a.number - b.number);
  let units = getUnits();
  const books = [...window.NEWAY_BOOKS].sort((a, b) => a.subject.localeCompare(b.subject));
  const first = storage.read("neway-study-space", {});
  const params = new URLSearchParams(location.search);
  const initial = books.find(b => b.id === (params.get("book") || first.book)) ||
    books.find(b => b.id === "g9-biology") || books[0];
  const questionCard = q => ({
    id: q.id, question: q.prompt, answer: q.answer, explanation: q.explanation, hint: q.hint,
    choices: quiz.shuffle([...new Set([q.answer, ...q.distractors])])
  });
  const title = u => u.supplement ? "Extra practice · " + u.title : u.local ? "My set · " + u.title : "Unit " + u.number + " · " + u.title;
  const bookUnits = id => units.filter(u => u.bookId === id);
  const reviewKey = u => "neway-review-v1:" + u.id;
  const planKey = () => "neway-plan-v1:" + book.id;
  const modes = ["cards", "notes", "exam", "studio", "explore", "labs"];
  const activeMode = () => ["#gravity", "#circle-tool"].includes(location.hash) ? "labs" : modes.find(m => "#" + m === location.hash) || "cards";
  let cleanup, book, unit, reviews, cards, queue, reviewed, attempted, mode, plan;
  const toUrl = (tab, chosen = unit) => {
    const url = new URL(location.href);
    url.searchParams.set("book", book.id);
    if (chosen && !chosen.local) url.searchParams.set("unit", chosen.id);
    else url.searchParams.delete("unit");
    url.hash = tab==="labs" && ["#gravity","#circle-tool"].includes(location.hash) ? location.hash : tab;
    return url;
  };
  function gradeChanged(preferred) {
    const options = books.filter(b => b.grade === Number($("grade").value));
    $("book").replaceChildren(...options.map(b => new Option(b.subject, b.id)));
    const pick = options.find(b => b.id === preferred) ||
      options.find(b => b.subject === book?.subject && bookUnits(b.id).length) ||
      options.find(b => bookUnits(b.id).length) || options[0];
    $("book").value = pick.id;
    bookChanged();
  }
  function bookChanged(preferred) {
    book = books.find(b => b.id === $("book").value);
    const rows = bookUnits(book.id);
    $("unit").replaceChildren(...rows.map(u => new Option(title(u), u.id)));
    $("unit").disabled = !rows.length;
    if (!rows.length) $("unit").add(new Option("No question set", ""));
    const wanted = preferred || storage.read("neway-study-unit:" + book.id, "");
    if (rows.some(u => u.id === wanted)) $("unit").value = wanted;
  }
  function show(target) {
    if (typeof cleanup === "function") cleanup();
    cleanup = null;
    mode = target;
    unit = bookUnits(book.id).find(u => u.id === $("unit").value);
    reviews = unit ? storage.read(reviewKey(unit), {}) : {};
    cards = unit?.questions.map(questionCard) || [];
    const context = { grade: book.grade, subject: book.subject, unit: unit ? title(unit) : "" };
    window.newayStudyContext = unit?.local ? {...context,unit:""} : context;
    $("private").hidden = !vault.isOpen();
    $("arcade").href = "../games.html?book=" + encodeURIComponent(book.id) +
      (unit && !unit.local ? "&unit=" + encodeURIComponent(unit.id) : "");
    storage.write("neway-study-space", { book: book.id });
    if (unit) storage.write("neway-study-unit:" + book.id, unit.id);
    try { history.replaceState(null, "", toUrl(mode)); } catch {}
    for (const tab of document.querySelectorAll(".sp-tabs button[data-mode]"))
      tab.setAttribute("aria-pressed", String(tab.dataset.mode === mode));
    for (const id of ["cards", "summary", "info", "exam", "explore", "studio"]) $(id).hidden = true;
    const notes = document.getElementById("study-notes");
    notes.hidden = mode !== "notes";
    $("labs").hidden = mode !== "labs";
    document.querySelector(".sp-controls").hidden = mode === "labs";
    if (mode === "labs" && ["#gravity","#circle-tool"].includes(location.hash)) {
      const section = document.getElementById(location.hash.slice(1));
      requestAnimationFrame(() => { if (mode === "labs") section.scrollIntoView({behavior:"instant"}); });
    }
    if (mode === "explore" || mode === "studio") {
      const root = $(mode);
      root.hidden = false;
      const mount = mode === "studio" ? window.mountStudio : window.mountExplore;
      cleanup = mount(root, {...context, unitId:unit?.id, bookId:book.id, questions:unit?.questions});
    }
    if (mode === "cards") startRound();
    if (mode === "notes") cleanup = window.mountNotes(notes, context);
    if (mode === "exam") {
      $("exam").hidden = false;
      plan = storage.read(planKey(), null);
      if (plan) showPlan();
      else editPlan();
    }
  }

  // A small, finite deck. Don't mark a skipped question as failed or understood.
  function startRound(early = false) {
    if (!cards.length) return finishRound("empty");
    $("info").hidden = false;
    $("edition").textContent = unit.local ? "This is a set from your own practice notes." :
      "These are practice questions, not official exams. Check your assigned textbook for differences.";
    queue = quiz.shuffle(cards).filter(c => early || !reviews[c.id] || reviews[c.id].due <= today())
      .sort((a,b) => Number(!!reviews[b.id]?.fromGame) - Number(!!reviews[a.id]?.fromGame) ||
        (reviews[a.id]?.due ?? Infinity) - (reviews[b.id]?.due ?? Infinity))
      .slice(0, 8);
    reviewed = 0;
    attempted = new Set();
    if (!queue.length) return finishRound("later");
    $("summary").hidden = true;
    $("cards").hidden = false;
    drawCard();
  }
  function drawCard() {
    const item = queue[0];
    if (!item) return finishRound("done");
    $("count").textContent = "Card " + (reviewed + 1) + " of " + (reviewed + queue.length);
    $("progress").max = reviewed + queue.length;
    $("progress").value = reviewed;
    $("question").textContent = item.question;
    $("question").previousElementSibling.textContent = reviews[item.id]?.fromGame ? "From your game" : "Question";
    $("answer").textContent = item.answer;
    $("reason").textContent = item.explanation;
    const delay = nextReview(reviews[item.id], "good", today()).due - today();
    $("next-date").textContent = delay === 1 ? "Tomorrow" : "In " + delay + " days";
    $("ask").hidden = !!unit.local;
    $("flip").classList.add("sp-instant");
    flip(false);
    void $("flip").offsetWidth;
    $("flip").classList.remove("sp-instant");
  }
  function flip(answer) {
    $("flip").setAttribute("aria-pressed", String(answer));
    $("flip").firstElementChild.setAttribute("aria-hidden", String(answer));
    $("flip").lastElementChild.setAttribute("aria-hidden", String(!answer));
    $("rate").hidden = !answer;
    $("before").hidden = answer;
  }
  function advance(rating) {
    const item = queue.shift();
    reviewed++;
    if (rating) {
      if (rating === "again" && !attempted.has(item.id)) queue.push(item);
      attempted.add(item.id);
      reviews[item.id] = nextReview(reviews[item.id], rating, today());
      storage.write(reviewKey(unit), reviews);
    }
    drawCard();
    if (queue.length) $("flip").focus({ preventScroll: true });
  }
  function finishRound(status) {
    $("cards").hidden = true;
    $("summary").hidden = false;
    const due = cards.filter(c => !reviews[c.id] || reviews[c.id].due <= today()).length;
    const empty = status === "empty";
    const later = !empty && !due;
    $("summary-title").textContent = empty ? "Create cards from your notes" :
      later ? "You’re up to date" : "Round complete";
    const howMany = status === "done" ? "You reviewed " + attempted.size + (attempted.size === 1 ? " card. " : " cards. ") : "";
    $("summary-text").textContent = empty ?
      "This subject has no ready-made set yet. Make a term-and-clue set in Practice, then return here to flip your cards." :
      howMany + (later ? "Next review: " + label(Math.min(...cards.map(c => reviews[c.id].due))) + "." :
        due + (due === 1 ? " card is" : " cards are") + " ready whenever you want to continue.");
    $("more").hidden = empty;
    $("more").textContent = later ? "Practise early" : "Another round";
    $("more").onclick = () => { startRound(later); $("flip").focus(); };
    $("practice").textContent = empty ? "Make a practice set" : "Practice questions";
    $("practice").href = "practice.html?book=" + encodeURIComponent(book.id) + (empty ? "#notes-panel" : "");
    if (status === "done") $("summary-title").focus();
  }
  $("flip").onclick = () => flip($("flip").getAttribute("aria-pressed") !== "true");
  for (const rating of ["again", "hard", "good"]) $(rating).onclick = () => advance(rating);
  $("pass").onclick = () => advance();
  $("finish").onclick = () => finishRound("done");
  $("reset").onclick = () => {
    if (!confirm("Remove the review dates and ratings for this unit? Your notes will stay.")) return;
    storage.write(reviewKey(unit), null);
    reviews = {};
    startRound();
  };
  $("ask").onclick = () => window.openOrbit({
    ...window.newayStudyContext,
    question: "Explain this in a simple example: " + queue[0].question + " Answer: " + queue[0].answer
  });

  // Make a subject plan, starting with the selected unit and weaker recall topics.
  function editPlan() {
    $("schedule").hidden = true;
    $("form").hidden = false;
    $("plan-context").textContent = book.subject + " · Grade " + book.grade +
      (unit ? ". Start with " + title(unit) + ". Include other units with tricky cards." : ".");
    $("date").min = iso(today());
    $("date").value = plan && plan.date >= today() ? iso(plan.date) : "";
    $("minutes").value = plan?.minutes || 20;
    $("focus").value = plan?.focus || "";
    $("save").textContent = plan ? "Update plan" : "Make my plan";
  }
  function weakUnits() {
    return bookUnits(book.id).map(u => {
      const records = storage.read(reviewKey(u), {});
      const weak = u.questions.filter(q => ["again", "hard"].includes(records[q.id]?.rating));
      return { u, count: weak.length };
    }).filter(row => row.count && row.u !== unit).sort((a,b) => b.count - a.count).map(row => row.u.id);
  }
  $("form").onsubmit = event => {
    event.preventDefault();
    const date = Date.parse($("date").value) / day;
    if (!Number.isFinite(date) || date < today()) return;
    const order = [unit?.id, ...weakUnits()].filter(Boolean);
    plan = { date, start: today(), minutes: +$("minutes").value, focus: $("focus").value.trim(), order, done: {} };
    storage.write(planKey(), plan);
    showPlan();
    $("plan-title").focus();
  };
  function showPlan() {
    $("schedule").hidden = false;
    $("form").hidden = true;
    const current = today();
    const left = plan.date - current;
    const active = plan.order.map(id => bookUnits(book.id).find(u => u.id === id)).filter(Boolean);
    const primary = active[0] || unit;
    $("plan-title").textContent = book.subject + " · " + (left > 0 ?
      left + (left === 1 ? " day left" : " days left") : left === 0 ? "Exam day" : "Exam date passed");
    $("plan-lead").textContent = left < 0 ? "Choose another exam date when you’re ready." :
      "Exam on " + label(plan.date) + ". " + plan.minutes + " minutes per day. " +
      (left >= 7 ? "Showing the next seven days. " : "") +
      (plan.focus ? "Focus: " + plan.focus + "." : "Start from memory, then check your work.");
    $("days").replaceChildren();
    const unitForDay = date => active.length ? active[Math.max(0, date - plan.start) % active.length] : primary;
    for (let offset = 0; offset < 7 && offset <= left; offset++) {
      const date = current + offset;
      const target = unitForDay(date);
      const topic = target ? title(target) : book.subject;
      const time = plan.minutes;
      const warmup = Math.round(time / 4);
      const step = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = !!plan.done[date];
      box.onchange = () => {
        plan.done[date] = box.checked;
        storage.write(planKey(), plan);
      };
      const detail = document.createElement("span");
      const when = document.createElement("strong");
      when.textContent = (offset === 0 ? "Today · " : "") + label(date) + " · " + topic;
      const activity = date === plan.date ?
        "Take a few minutes to recall the essentials. Check your supplies, then take a break." :
        (date - plan.start) % 2 === 0 ?
          warmup + " min: recall " + (plan.focus || "the main ideas") + " without looking. " +
          (time - 2 * warmup) + " min: try questions. " + warmup + " min: check mistakes and explain one correction." :
          warmup + " min: review a worked example. " + (time - 2 * warmup) +
          " min: solve a similar question on your own. " + warmup + " min: teach back " +
          (plan.focus || "what you learned") + " in your own words.";
      detail.append(when, activity);
      step.append(box, detail);
      $("days").append(step);
    }
    const target = unitForDay(current);
    $("revise").textContent = target ? "Review flashcards" : "Review notes";
    $("revise").href = toUrl(target ? "cards" : "notes", target);
    $("revise").onclick = e => {
      e.preventDefault();
      if (target) $("unit").value = target.id;
      show(target ? "cards" : "notes");
      $("book").scrollIntoView({ block: "start" });
    };
    $("quiz").href = "practice.html?book=" + encodeURIComponent(book.id);
  }
  $("edit").onclick = () => { editPlan(); $("date").focus(); };
  $("delete").onclick = () => {
    if (!confirm("Remove this subject’s exam plan from this browser?")) return;
    storage.write(planKey(), null);
    plan = null;
    editPlan();
  };
  for (let i = 1; i <= 12; i++) $("grade").add(new Option("Grade " + i, i));
  $("grade").value = initial.grade;
  gradeChanged(initial.id);
  if (params.has("unit")) bookChanged(params.get("unit"));
  else if (params.get("lab")==="atom" && book.id==="g9-chemistry")
    bookChanged("g9-chemistry-u3");
  function clearLab(){
    const url = new URL(location.href);
    for (const k of ["lab","element"]) url.searchParams.delete(k);
    try {history.replaceState(null, "", url);} catch {}
  }
  $("private").onclick = () => vault.lock();
  window.addEventListener("neway-vault-change", () => {
    const wasPrivate = unit?.local;
    units = getUnits();
    bookChanged(unit?.id);
    $("private").hidden = !vault.isOpen();
    if (vault.isOpen()) return;
    // The most recent card, plan and game may belong to different units.
    if (wasPrivate && cleanup) {
      cleanup();
      cleanup = null;
    }
    if (wasPrivate || mode !== "cards" || $("cards").hidden) {
      for (const id of ["question","answer","reason"]) $(id).replaceChildren();
      queue = [];
    }
    for (const id of ["studio","explore"])
      if (wasPrivate || mode !== id) $(id).replaceChildren();
    $("days").replaceChildren();
    $("plan-context").replaceChildren();
    $("revise").onclick = null;
    if (wasPrivate) show(mode);
    else if (mode === "exam") {
      if (!$("schedule").hidden && plan) showPlan();
      else $("plan-context").textContent = book.subject + " · Grade " + book.grade;
    }
  });
  $("grade").onchange = () => { clearLab(); gradeChanged(); show(mode); };
  $("book").onchange = () => { clearLab(); bookChanged(); show(mode); };
  $("unit").onchange = () => show(mode);
  for (const tab of document.querySelectorAll(".sp-tabs button[data-mode]"))
    tab.onclick = () => { if (mode !== tab.dataset.mode) show(tab.dataset.mode); };
  window.addEventListener("hashchange", () => {
    if ((modes.includes(location.hash.slice(1)) || ["#gravity","#circle-tool"].includes(location.hash)) && mode !== activeMode()) show(activeMode());
  });
  show(activeMode());
})();
