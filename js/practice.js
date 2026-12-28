/* Neway practice studio: prewritten questions, browser-local progress, no AI dependency. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    Q = window.NewayQuiz,
    units = window.NEWAY_UNITS || [],
    catalog = [...window.NEWAY_BOOKS].sort(
      (a, b) => a.grade - b.grade || a.subject.localeCompare(b.subject),
    );
  const storage = {
    get(k, f = null) {
      try {
        return JSON.parse(localStorage.getItem("neway-quiz-" + k)) ?? f;
      } catch {
        return f;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem("neway-quiz-" + k, JSON.stringify(v));
        return true;
      } catch {return false;}
    },
    remove(k) {
      try {
        localStorage.removeItem("neway-quiz-" + k);
      } catch {}
    },
  };
  let state = null,
    selected = "",
    audio = null;
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  // Notes are local, so use a reasoning prompt rather than spelling out the answer.
  function noteHint(clue) {
    if (/[ሀ-ፚ]/.test(clue)) return "የጥያቄውን ዋና ሐሳብ በራሳችሁ ቃላት ግለጹ። በክፍል የተነገረውን ምሳሌ አስታውሱ።";
    if (/\b(why|causes?|result|effect)\b/i.test(clue))
      return "Draw an arrow from cause to effect. Which side does this clue describe?";
    if (/\b(when|before|after|date)\b/i.test(clue))
      return "Place it between two events you remember. Which event came just before it?";
    if (/\b(where|location|place)\b/i.test(clue))
      return "Make a mental map. What would be next to the place you need?";
    if (/\b(compare|difference|unlike)\b/i.test(clue))
      return "Name one shared feature, then find a detail that fits just one of the two.";
    if (/\d/.test(clue))
      return "Label the known quantities and the missing one. Which relationship connects them?";
    return "Think of a classroom example. What detail separates it from the most similar idea in your notes?";
  }
  const vault = window.NewayVault;
  const privateSession = value => value?.unitId?.startsWith("notes-");
  function savedQuiz(){
    const practice = vault.practiceSession();

    const bookId = $("practice-book").value;
    if (practice && units.some(u=>u.id===practice.unitId && u.bookId===bookId)) return practice;
    const regular = storage.get("session:"+bookId) || storage.get("session");
    return !privateSession(regular) && units.some(u=>u.id===regular?.unitId && u.bookId===bookId) ? regular : null;
  }
  function forgetQuiz(value) {
    if (privateSession(value)) void vault.savePracticeSession(null);
    else if(value) {
      const book = units.find(u=>u.id===value.unitId)?.bookId;
      if(!book)return;
      storage.remove("session:"+book);
      if(units.some(u=>u.id===storage.get("session")?.unitId && u.bookId===book))storage.remove("session");
    }
  }
  const baseCount = units.length;
  const ready = units.filter((u) => u.questions.length > 0);
  const currentUnit = () => units.find((u) => u.id === state?.unitId);
  const currentBook = () => catalog.find((b) => b.id === currentUnit()?.bookId);
  const score = () => state.records.filter((r) => r.correct).length;
  function show(id) {
    for (const name of ["picker", "session", "results"]) $(name).hidden = name !== id;
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function save() {
    if (privateSession(state)) {
      void vault.savePracticeSession(state).then(ok => {
        if (!ok && vault.isOpen()) $("session-label").textContent = "Could not save your place. Keep this tab open.";
      });
    } else if (state) {
      const ok=storage.set("session:"+currentUnit().bookId,state);
      $("progress-warning").hidden=ok;
    }
  }
  function sound(kind) {
    if (!$("sound-on").checked) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      audio.resume().catch(() => {});
      const notes =
        kind === "finish"
          ? [523, 659, 784, 1047]
          : kind === "right"
            ? [523, 659, 784]
            : [294, 196];
      notes.forEach((hz, i) => {
        const oscillator = audio.createOscillator(),
          gain = audio.createGain(),
          start = audio.currentTime + i * 0.13;
        oscillator.type = kind === "wrong" ? "triangle" : "sine";
        oscillator.frequency.value = hz;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.08, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
        oscillator.connect(gain);
        gain.connect(audio.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.24);
      });
    } catch {}
  }
  function buzz(right) {
    try {
      if ($("haptics-on").checked && navigator.vibrate)
        navigator.vibrate(right ? 35 : [45, 35, 45]);
    } catch {}
  }
  for (const id of ["sound-on", "haptics-on"]) {
    $(id).checked = storage.get(id, true);
    $(id).addEventListener("change", () => storage.set(id, $(id).checked));
  }
  const requestedBook = new URLSearchParams(location.search).get("book") || storage.get("last-book");
  const requested = typeof requestedBook === "string" ? requestedBook : "";
  const selectedGrade = Number(requested?.match(/^g(\d+)-/)?.[1]);
  const initial =
    catalog.find((b) => b.id === requested) ||
    catalog.find((b) => b.grade === selectedGrade && b.subject === "General Science") ||
    catalog.find((b) => b.grade === selectedGrade) ||
    catalog.find((b) => b.id === "g9-chemistry");
  for (let i = 1; i <= 12; i++) $("practice-grade").add(new Option("Grade " + i, i));
  $("practice-grade").value = initial.grade;
  function fillBooks(id) {
    const grade = Number($("practice-grade").value),
      select = $("practice-book");
    const choices = catalog.filter((b) => b.grade === grade);
    select.replaceChildren(...choices.map((b) => new Option(b.subject, b.id)));
    select.value =
      id || choices.find((b) => ready.some((u) => u.bookId === b.id))?.id || choices[0].id;
  }
  fillBooks(initial.id);
  $("practice-grade").onchange = () => {
    fillBooks();
    renderPicker();
  };
  function renderPicker(keepNotes = false) {
    show("picker");
    const book = catalog.find((b) => b.id === $("practice-book").value),
      list = units.filter((u) => u.bookId === book.id).sort((a, b) => a.number - b.number),
      count = list.filter((u) => u.questions.length > 0).length;
    $("practice-title").textContent = `${book.subject} · Grade ${book.grade}`;
    $("coverage").textContent = `${count} ready ${count === 1 ? "unit" : "units"}`;
    $("coverage-note").textContent = count
      ? "Pick 10–40 questions. Longer rounds include labeled review from other units of this subject. Personal sets use your own cards only."
      : "Add notes from your assigned book below to practise this subject.";
    if (keepNotes !== true) {
      $("notes-form").reset();
      $("notes-status").textContent = "";
    }
    const grid = $("unit-grid");
    grid.replaceChildren();
    if (keepNotes !== true) $("notes-panel").open = !count || location.hash === "#notes-panel";
    const limit = Number($("limit").value) || 20;
    for (const unit of list) {
      const available = unit.questions.length > 0,
        button = el("button", undefined, "unit-card"),
        localCount = Math.min(unit.questions.length,limit),
        size = unit.local ? localCount : limit;
      button.type = "button";
      button.disabled = !available;
      button.append(
        el("span", String(unit.number).padStart(2, "0"), "unit-no"),
        el("small", unit.supplement ? "EXTRA PRACTICE" : unit.local ? "MY NOTES" : `UNIT ${unit.number}`),
        el("h3", unit.title),
        el(
          "p",
          available
            ? `${size} questions · ${size>localCount ? localCount+" here + "+(size-localCount)+" review" : unit.local ? "My notes" : unit.supplement ? "Supplementary practice" : unit.coverage === "Text recall" ? "Reading recall" : "Unit practice"}${unit.pages ? " · Book pp. " + unit.pages : ""}`
            : "A checked question set is still needed.",
        ),
        el("span", available ? "Start this unit →" : "Not ready yet", "unit-go"),
      );
      button.addEventListener("click", () => start(unit));
      // Personal practice sets consist of plain text, never external links.
      const sourceURL = !unit.local && unit.sourceUrl && window.newayPublisherPDF(unit.bookId, unit.sourceUrl);
      if (sourceURL) {
        const wrapper = el("div"),
          ref = el(
            "a",
            unit.coverage?.includes("excerpt")
              ? "Book contents (PDF excerpt)"
              : unit.supplement ? "Related reading" : "Unit source",
          );
        ref.href = sourceURL;
        ref.target = "_blank";
        ref.rel = "noopener noreferrer";
        wrapper.append(button, ref);
        grid.append(wrapper);
      } else grid.append(button);
    }
    if (!count) {
      const box = el("div", undefined, "empty-units");
      const notes = el("button", "Start with your own unit notes", "button");
      notes.type = "button";
      notes.onclick = () => {
        $("notes-panel").open = true;
        $(vault.isOpen() ? "notes-title" : "notes-unlock").focus();
      };
      box.append(
        el("h3", "No prewritten quiz for " + book.subject + " · Grade " + book.grade),
        el(
          "p",
          "Make a private quiz from the terms and clues in your assigned book, or choose a subject with ready-made practice.",
        ),
        notes,
      );
      const choices = catalog
        .filter(
          (b) => b.grade === book.grade && ready.some((u) => !u.local && u.bookId === b.id),
        )
        .sort((a, b) => +(b.grade === book.grade) - +(a.grade === book.grade))
        .slice(0, 5);
      const links = el("ul");
      for (const choice of choices) {
        const li = el("li"),
          link = el("a", "Grade " + choice.grade + " · " + choice.subject);
        link.href = "?book=" + encodeURIComponent(choice.id);
        li.append(link);
        links.append(li);
      }
      box.append(links);
      grid.append(box);
    }
    $("legacy-activities").replaceChildren();
    const saved = savedQuiz();
    $("resume-banner").hidden =
      !validSaved(saved) || units.find((u) => u.id === saved?.unitId)?.bookId !== book.id;
    storage.set("last-book",book.id);
    {
      const url = new URL(location.href);
      url.searchParams.set("book", book.id);
      try {
        history.replaceState(null, "", url);
      } catch {}
    }
  }
  function validSaved(s) {
    return (
      s?.version === 2 &&
      ready.some((u) => u.id === s.unitId) &&
      Array.isArray(s.deck) &&
      s.deck.length > 0 &&
      s.deck.length <= 40 &&
      Number.isInteger(s.index) &&
      s.index >= 0 &&
      s.index < s.deck.length &&
      Array.isArray(s.records) &&
      s.records.length >= s.index && s.records.length <= s.index+1 &&
      s.records.every(r=>r && typeof r.correct==="boolean") &&
      Array.isArray(s.hints) && Number.isFinite(s.startedAt) &&
      s.deck.every(
        (q) =>
          q && typeof q.display === "string" &&
          Array.isArray(q.accepted) &&
          typeof q.hint === "string" &&
          typeof q.explanation === "string",
      )
    );
  }
  function start(unit, review = null) {
    if (unit.bookId !== $("practice-book").value) return;
    const attempt = storage.get("attempt-" + unit.id, 0);
    if (!review) storage.set("attempt-" + unit.id, attempt + 1);
    state = {
      level: $("level").value,
      version: 2,
      unitId: unit.id,
      deck:
        review ||
        Q.build(unit, attempt, Math.random, $("level").value, Number($("limit").value)),
      records: [],
      index: 0,
      hints: [],
      startedAt: Date.now(),
      review: !!review,
    };
    save();
    show("session");
    renderQuestion();
  }
  function showHintLabel() {
    const am = (state.deck[state.index].sourceLanguage || currentUnit().language) === "Amharic";
    $("show-hint").textContent = $("hint-text").hidden
      ? am
        ? "ፍንጭ ይፈልጋሉ?"
        : "Need a small hint?"
      : am
        ? "ፍንጩን ደብቅ"
        : "Hide hint";
  }
  function renderQuestion() {
    const item = state.deck[state.index],
      lang = item.sourceLanguage || currentUnit().language,
      am = lang === "Amharic",
      record = state.records[state.index];
    selected = record?.answer || "";
    $("session-label").textContent =
      `${item.reviewUnit ? "Review · "+item.reviewUnit : currentUnit().title} · ${state.level || "practice"}${state.review ? " · Mistake review" : ""}`;
    $("question-count").textContent = `Question ${state.index + 1} of ${state.deck.length}`;
    $("score-count").textContent = `${score()} correct`;
    const bar = document.querySelector(".quiz-progress");
    bar.setAttribute("aria-valuemax", String(state.deck.length));
    bar.setAttribute("aria-valuenow", String(state.records.length));
    $("progress-fill").style.width = `${(state.records.length / state.deck.length) * 100}%`;
    $("question-type").textContent = am
      ? {
          mcq: "ክፍል ሀ · ምርጫ",
          blank: "ክፍል ለ · ክፍት ቦታ ሙሉ",
          short: "ክፍል ሐ · አጭር መልስ",
          match: "ክፍል መ · አዛምዱ",
          work: "ክፍል ሠ · አሠራር አሳዩ",
        }[item.type]
      : {
          mcq: "Part A · Choice",
          blank: "Part B · Fill in the blank",
          short: "Part C · Short answer",
          match: "Part D · Matching",
          work: "Part E · Workout",
        }[item.type];
    $("question-title").lang =
      $("hint-text").lang =
      $("answer-options").lang =
        am ? "am" : lang === "Afaan Oromoo" ? "om" : "";
    $("question-title").textContent = item.display;
    const options = $("answer-options");
    options.className = item.type === "tf" ? "answer-options tf-options" : "answer-options";
    options.replaceChildren();
    if (item.type === "match") {
      let values = record ? JSON.parse(record.answer) : item.pairs.map(() => "");
      item.pairs.forEach((pair, i) => {
        const label = el("label", pair.clue, "match-row"),
          select = el("select");
        select.add(new Option(am ? "መልስ ይምረጡ" : "Select answer", ""));
        item.choices.forEach((c) => select.add(new Option(c, c)));
        select.value = values[i] || "";
        select.disabled = !!record;
        select.onchange = () => {
          values[i] = select.value;
          selected = values.every(Boolean) ? JSON.stringify(values) : "";
          $("check-answer").disabled = !selected || new Set(values).size !== values.length;
        };
        if (record)
          select.classList.add(Q.matches(values[i], [pair.answer]) ? "correct" : "wrong");
        label.append(select);
        options.append(label);
      });
    } else if (["blank", "short", "work"].includes(item.type)) {
      if (item.type === "work") {
        const scratch = el("textarea", undefined, "blank-input");
        scratch.placeholder = am
          ? "አሠራራችሁን እዚህ አሳዩ (አይታረምም)"
          : "Show your working here (not graded)";
        scratch.setAttribute("aria-label", "Working space");
        scratch.value = state.working?.[item.id] || "";
        scratch.disabled = !!record;
        scratch.oninput = () => {
          state.working ??= {};
          state.working[item.id] = scratch.value;
          save();
        };
        options.append(scratch);
      }
      const label = el(
        "label",
        am
          ? item.type === "work"
            ? "የመጨረሻውን ቁጥር ብቻ ጻፉ"
            : "መልሳችሁን ጻፉ"
          : item.type === "work"
            ? "Final number (no unit)"
            : "Your answer (short term or number)",
        "blank-label",
      );
      label.htmlFor = "blank-answer";
      const input = el("input", undefined, "blank-input");
      input.id = "blank-answer";
      input.autocomplete = "off";
      input.maxLength = 160;
      input.value = selected;
      input.disabled = !!record;
      if (record) input.classList.add(record.correct ? "correct" : "wrong");
      input.addEventListener("input", () => {
        selected = input.value;
        $("check-answer").disabled = !selected.trim();
      });
      options.append(label, input);
    } else {
      options.setAttribute("role", "group");
      options.setAttribute("aria-label", "Answer choices");
      item.choices.forEach((choice, i) => {
        const button = el("button", undefined, "answer-choice");
        button.type = "button";
        button.setAttribute("aria-pressed", String(choice === selected));
        button.disabled = !!record;
        if (item.type === "mcq") button.append(el("span", "ABCD"[i], "choice-letter"));
        button.append(el("span", choice));
        button.addEventListener("click", () => {
          selected = choice;
          for (const b of options.children) {
            b.setAttribute("aria-pressed", String(b === button));
          }
          $("check-answer").disabled = false;
        });
        if (record) {
          if (Q.matches(choice, item.accepted)) button.classList.add("correct");
          else if (choice === selected) button.classList.add("wrong");
        }
        options.append(button);
      });
    }
    $("hint-text").textContent = item.hint;
    $("hint-text").hidden = !state.hints.includes(item.id);
    $("show-hint").setAttribute("aria-expanded", String(!$("hint-text").hidden));
    showHintLabel();
    $("check-answer").hidden = !!record;
    $("check-answer").disabled = !selected.trim();
    $("answer-feedback").hidden = !record;
    if (record) feedback(record);
    else {
      $("correct-answer").replaceChildren();
      $("explanation").replaceChildren();
      $("ask-tutor").onclick = null;
    }
    const card = $("question-card");
    card.classList.remove("enter", "shake", "success-pop");
    void card.offsetWidth;
    card.classList.add("enter");
    $("question-title").focus({ preventScroll: true });
  }
  function feedback(record) {
    const item = state.deck[state.index],
      box = $("answer-feedback");
    box.classList.toggle("incorrect", !record.correct);
    $("feedback-symbol").textContent = record.correct ? "✓" : "×";
    $("feedback-title").textContent = record.correct
      ? ["You’ve got it!", "Good thinking!", "Nicely done!", "That’s right!"][state.index % 4]
      : [
          "Let’s learn from this.",
          "A useful moment to learn.",
          "Keep going — you can build on this.",
        ][state.index % 3];
    $("correct-answer").textContent =
      `Correct answer: ${item.type === "match" ? item.pairs.map((p) => p.answer).join(" · ") : item.accepted[0]}`;
    $("explanation").textContent = item.explanation;
    const b = currentBook();
    $("read-book").hidden = !!b.reflection;
    $("read-book").textContent = window.newayPublisherPDF(b.id)
      ? "Open the bureau textbook ↗"
      : "Check this book in the library ↗";
    // Prepare an editable question. Nothing is sent until the student presses Send.
    $("ask-tutor").hidden = !!currentUnit().local;
    $("ask-tutor").onclick = currentUnit().local ? null : () => {
      window.openOrbit({
        question:
          "Can you explain this question? " +
          item.prompt +
          "\n" +
          $("correct-answer").textContent,
        grade: b.grade,
        subject: b.subject,
      });
    };
    $("read-book").href = window.newayPublisherPDF(b.id) ||
      "library.html?grade=" + encodeURIComponent(b.grade);
    $("next-question").textContent =
      state.index === state.deck.length - 1 ? "See my results ✦" : "Next question →";
  }
  $("answer-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state || state.records[state.index] || !selected.trim()) return;
    const item = state.deck[state.index],
      correct = Q.grade(item, selected);
    state.records.push({ id: item.id, answer: selected, correct });
    if(correct&&!currentUnit().local){
      const u=currentUnit();
      window.dispatchEvent(new CustomEvent("neway:study-progress",{detail:{
        id:"practice-"+String(item.id).replace(/[^a-zA-Z0-9_.-]/g,"-").slice(0,130),
        bookId:u.bookId,unitNumber:u.number,href:"pages/practice.html?book="+encodeURIComponent(u.bookId),
        mastered:state.records.length===state.deck.length&&score()===state.records.length&&!state.review
      }}));
    }
    state.deck.splice(
      state.index + 1,
      state.deck.length - state.index - 1,
      ...Q.reshuffle(state.deck.slice(state.index + 1)),
    );
    save();
    renderQuestion();
    $("question-card").classList.add(correct ? "success-pop" : "shake");
    sound(correct ? "right" : "wrong");
    buzz(correct);
    $("next-question").focus({ preventScroll: true });
  });
  $("show-hint").addEventListener("click", () => {
    const item = state.deck[state.index];
    if (!state.hints.includes(item.id)) state.hints.push(item.id);
    $("hint-text").hidden = !$("hint-text").hidden;
    $("show-hint").setAttribute("aria-expanded", String(!$("hint-text").hidden));
    showHintLabel();
    save();
  });
  $("next-question").addEventListener("click", () => {
    if (!state.records[state.index]) return;
    if (state.index + 1 >= state.deck.length) {
      finish();
      return;
    }
    state.index++;
    save();
    renderQuestion();
  });
  function finish() {
    show("results");
    forgetQuiz(state);
    const total = state.deck.length,
      correct = score(),
      award = Q.award(correct, total);
    $("result-title").textContent = award.title;
    $("result-message").textContent = award.message;
    $("final-score").textContent = `${correct} / ${total} · ${Q.letterGrade(correct, total)}`;
    $("result-accuracy").textContent = `${Math.round((correct / total) * 100)}% accuracy`;
    $("result-hints").textContent = `${state.hints.length} hints used`;
    $("result-time").textContent =
      `${Math.max(1, Math.round((Date.now() - state.startedAt) / 60000))} min elapsed`;
    $("review-mistakes").hidden = correct === total;
    const colors = {
        gold: ["#ffdf70", "#d79d22"],
        silver: ["#e4eaf1", "#91a2b5"],
        bronze: ["#efb78b", "#a96d42"],
        practice: ["#92d1b2", "#338565"],
        review: ["#a9c5ff", "#446fbd"],
      },
      [light, dark] = colors[award.tier];
    $("trophy").innerHTML =
      `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cup" x2="1" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs><circle cx="100" cy="95" r="83" fill="${light}" opacity=".16"/><path d="M58 45H30v20c0 28 20 42 45 42M142 45h28v20c0 28-20 42-45 42" fill="none" stroke="${dark}" stroke-width="10"/><path d="M55 32h90v43c0 29-18 49-38 53v26h27v17H66v-17h27v-26c-20-4-38-24-38-53z" fill="url(#cup)"/><path d="m100 54 7 15 17 2-12 12 3 17-15-8-15 8 3-17-12-12 17-2z" fill="white" opacity=".8"/><rect x="57" y="171" width="86" height="12" rx="6" fill="${dark}"/></svg>`;
    $("celebration").replaceChildren();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      for (let i = 0; i < 32; i++) {
        const bit = el("span", undefined, "confetti");
        bit.style.left = `${Math.random() * 100}%`;
        bit.style.background = ["#db528e", "#3263ca", "#67a483", "#e9b943"][i % 4];
        bit.style.animationDelay = `${Math.random() * 0.5}s`;
        $("celebration").append(bit);
      }
    sound("finish");
    $("result-title").focus({ preventScroll: true });
  }
  $("retry-quiz").addEventListener("click", () => start(currentUnit()));
  $("review-mistakes").addEventListener("click", () => {
    const wrong = state.deck.filter((q, i) => !state.records[i].correct);
    if (wrong.length) start(currentUnit(), Q.reshuffle(wrong));
  });
  $("leave-quiz").addEventListener("click", () => {
    save();
    $("practice-book").value = currentUnit().bookId;
    renderPicker();
  });
  $("back-to-units").addEventListener("click", renderPicker);
  $("practice-book").addEventListener("change", renderPicker);
  $("limit").addEventListener("change", () => renderPicker(true));
  $("resume-quiz").addEventListener("click", () => {
    const saved = savedQuiz();
    if (validSaved(saved)) {
      state = saved;
      // Keep saved marks, order and working. Refresh unanswered cards by ID.
      const unit = currentUnit();
      for (const [index, item] of state.deck.entries()) {
        const fresh = unit.questions.find((q) => q.id === item.id);
        if (!fresh) continue;
        item.hint = fresh.hint;
        if (state.records[index] || fresh.prompt === item.prompt) continue;
        const alternate = item.alternate && item.display === item.alternate;
        Object.assign(item, fresh, {
          accepted: [fresh.answer, ...(fresh.aliases || [])],
          choices: Q.shuffle([...new Set([fresh.answer, ...fresh.distractors])]),
          display:
            item.type === "blank"
              ? fresh.blank
              : (alternate && fresh.alternate) || fresh.prompt,
        });
      }
      $("practice-book").value = currentUnit().bookId;
      show("session");
      renderQuestion();
    }
  });
  $("discard-quiz").addEventListener("click", () => {
    forgetQuiz(savedQuiz());
    $("resume-banner").hidden = true;
  });
  function syncVault(){
    $("notes-form").hidden = !vault.isOpen();
    $("notes-unlock").textContent = vault.isOpen() ? "Lock notebook" : "Unlock private practice sets";
    const wasPrivate = privateSession(state);
    units.length = baseCount;
    for (const unit of vault.practice().filter(u => u.local && Array.isArray(u.questions))) {
      for (const item of unit.questions) item.hint = noteHint(item.prompt);
      units.push(unit);
    }
    ready.splice(0, ready.length, ...units.filter(u => u.questions.length));
    if (!vault.isOpen()) {
      // The hidden picker can still hold private titles while a public quiz runs.
      $("unit-grid").replaceChildren();
      $("notes-status").textContent = "";
    }
    if (wasPrivate) {
      state = null;
      selected = "";
      $("ask-tutor").onclick = null;
      for (const id of ["answer-options","session-label","question-title","hint-text","correct-answer","explanation"]) $(id).replaceChildren();
    }
    $("notes-form").reset();
    if (wasPrivate || !$("picker").hidden) {
      const expanded = $("notes-panel").open;
      renderPicker();
      if (expanded) $("notes-panel").open = true;
    }
  }
  $("notes-unlock").onclick = async () => {
    if (vault.isOpen()) vault.lock();
    else if (await vault.open()) $("notes-title").focus();
  };
  window.addEventListener("neway-vault-change", syncVault);
  $("notes-form").onsubmit = async (e) => {
    e.preventDefault();
    const bookId = $("practice-book").value,
      title = $("notes-title").value.trim();
    const pairs = $("notes-lines")
      .value.trim()
      .split(/\r?\n/)
      .map((line) => line.split("|").map((v) => v.trim()));
    const status = $("notes-status");
    if (
      !title ||
      pairs.length < 10 ||
      pairs.length > 40 ||
      pairs.some((p) => p.length !== 2 || !p[0] || !p[1]) ||
      new Set(pairs.map((p) => Q.normalize(p[0]))).size !== pairs.length ||
      new Set(pairs.map((p) => Q.normalize(p[1]))).size !== pairs.length
    ) {
      status.textContent = "Use 10–40 unique term | clue pairs, one per line.";
      return;
    }
    const id = "notes-" + bookId + "-" + Date.now();
    const questions = pairs.map(([answer, clue], i) => ({
      id: id + "-" + i,
      prompt: clue,
      answer,
      blank: clue + " — ___",
      hint: noteHint(clue),
      explanation: answer + " — " + clue,
      distractors: Q.shuffle(pairs.filter((p) => p[0] !== answer).map((p) => p[0])).slice(
        0,
        3,
      ),
    }));
    const unit = {
      local: true,
      id,
      bookId,
      title,
      number:
        units.filter((u) => u.bookId === bookId).reduce((m, u) => Math.max(m, u.number), 0) +
        1,
      questions,
    };
    const submit = $("notes-form").querySelector("button");
    submit.disabled = true;
    const ok = await vault.savePractice([...vault.practice(),unit]);
    submit.disabled = false;
    if (!ok || !vault.isOpen()) {
      status.textContent = "Could not save this set. Unlock your notebook and check device storage.";
      return;
    }
    units.push(unit);
    ready.push(unit);
    renderPicker();
    start(unit);
  };
  syncVault();
  renderPicker();
})();
