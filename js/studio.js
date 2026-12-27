/* Study studio: keep working copies in memory; only an explicit save writes to Notes. */
(() => {
  "use strict";

  const kinds = {
    quiz: ["Build a quiz", "Test yourself with a printable answer key.", "Quiz"],
    plan: ["Study plan", "Set a timer and work through a mini lesson.", "Study plan"],
    explain: ["Explain a topic", "Unpack an example, then try it yourself.", "Explanation"]
  };
  const examples = [
    {
      kind: "quiz", grade: 8, subject: "Mathematics", title: "Linear equations",
      unit: "Extra practice · Linear equations",
      body: `## 20 minutes · 10 marks
Give yourself one mark for a clear method and one for the correct answer to each question. Show your working.

1. Solve 4x + 7 = 31. Check your answer in the original equation.

2. Solve 3(x − 2) = 15. Which operation did you undo first?

3. Find x if 5x + 8 = 2x − 4. Keep the two sides balanced at every step.

4. A classmate writes 2(x + 3) = 14, then 2x + 3 = 14. Explain the error and solve the original equation.

5. Three exercise books of the same price and one pen cost 105 birr. The pen costs 15 birr. Define your variable and write an equation to find the price of one book.`,
      key: `1. x = 6. Subtract 7 to get 4x = 24, then divide by 4. Check: 4 × 6 + 7 = 31.

2. x = 7. Divide both sides by 3 first to get x − 2 = 5. Add 2.

3. x = −4. Subtract 2x from both sides, then subtract 8. This gives 3x = −12. Divide by 3.

4. x = 4. Multiply both terms in the brackets by 2. That gives 2x + 6 = 14, so 2x = 8.

5. 30 birr per book. Let x be the price of one book in birr. Then 3x + 15 = 105. Subtract 15 and divide the remaining 90 by 3.`
    },
    {
      kind: "plan", grade: 9, subject: "Biology", title: "Photosynthesis",
      unit: "Photosynthesis",
      body: `## Your goal · 40 minutes
Trace a carbon atom from the air into the sugar made by a maize plant. You’ll need a pencil, paper and a leaf or a picture of one.

## Make a prediction · 5 min
Imagine a maize seedling growing taller. Where does the material for the new leaves come from? Write your first idea before you read on.

## Map the inputs · 10 min
Draw the roots, stem and a leaf. Trace water from the soil up to the leaf. Add tiny openings called stomata, where carbon dioxide enters from the air. Label the chlorophyll that absorbs light energy.

## Follow the carbon · 15 min
Copy this simplified equation:
Carbon dioxide + water → glucose + oxygen

Write “light energy” above the arrow. Light supplies energy. Carbon dioxide and water supply the atoms. Circle the source of the carbon in glucose, then trace its path through your picture.

## Check your prediction · 5 min
Look back at your first idea. Roots take up water and minerals. Green tissues make sugars. Which part of your prediction would you change?

## Exit question · 5 min
A maize plant has damp soil but receives no light. Can it continue making sugars by photosynthesis? Explain in two sentences.`,
      key: "The carbon in glucose comes from carbon dioxide in the air. Water alone is insufficient. Without light energy, the plant cannot continue photosynthesis, although it can use sugars it has stored."
    },
    {
      kind: "explain", grade: 7, subject: "General Science", title: "The water cycle",
      unit: "The water cycle",
      body: `## Where did the puddle go?
After a rain shower there’s a puddle beside the path. By the next afternoon it’s gone. Some of the water soaked into the soil. Some returned to the air. Both paths are part of the water cycle.

## From the ground to the air
Sunlight warms the puddle. Liquid water changes into invisible water vapour and mixes with the air. This is evaporation. The water doesn’t need to boil.

Think of a field of teff beside the path. The plants take in water through their roots and release water vapour through tiny openings in their leaves. This is transpiration.

## Back to the ground
As moist air rises and cools, some water vapour turns into tiny droplets. This is condensation. A cloud contains droplets or ice crystals. When drops grow heavy enough to fall as rain, that’s a form of precipitation.

## Draw two paths
Sketch a hillside with a stream at its foot. Draw a raindrop moving over the surface to the stream. Label this path “runoff”. Then draw water entering the soil. Label that path “infiltration”.

## Check yourself
Why might a stream keep flowing for weeks after the last rain? Add one arrow to your picture to explain.`,
      key: "Some of the water that soaked into the ground moves slowly through soil and rock. Draw an arrow from the underground water into the stream. That water can keep feeding the stream long after a shower."
    }
  ];

  const drawings = {
    quiz: '<g transform="rotate(-8 32 32)"><rect x="12" y="8" width="39" height="49" rx="6" fill="#b2bffe"/><rect x="17" y="13" width="29" height="39" rx="2" fill="white"/><rect x="24" y="5" width="16" height="11" rx="3" fill="#ffcf71"/><path d="m21 25 2.5 3 4.5-5m-7 12 2.5 3 4.5-5M32 26h9m-9 10h9m-19 9h14"/></g><circle cx="49" cy="47" r="11" fill="#8adabe"/><path d="m44 47 4 4 6-8"/>',
    plan: '<g transform="rotate(7 32 32)"><rect x="8" y="11" width="45" height="43" rx="6" fill="white"/><path d="M8 24v-7q0-6 6-6h33q6 0 6 6v7Z" fill="#86deb8"/><path d="M19 6v10M41 6v10M17 32h4m7 0h4m7 0h4m-26 9h4m7 0h4"/></g><circle cx="48" cy="44" r="12" fill="#ffb5d5"/><path d="M48 37v7l5 3"/>',
    explain: '<g transform="rotate(-10 32 32)"><path d="M24 44c0-8-10-9-10-20a18 18 0 0 1 36 0c0 11-10 12-10 20Z" fill="#ffcf64"/><path d="m29 44-3-21 6 5 6-5-3 21M26 53c2 8 10 8 12 0"/><rect x="23" y="44" width="18" height="9" rx="4" fill="white"/></g><path d="m51 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#ffa2c2"/><path d="m7 13 3 2M4 27l4-1M54 33l5 3"/>'
  };
  const icons = {
    star: "M12 2 15 8.5 22 9.5 17 14.5 18.2 21 12 18 5.8 21 7 14.5 2 9.5 9 8.5Z",
    copy: "M9 9h12v12H9zM15 6V3H3v12h3",
    print: "M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zm11-3h1",
    edit: "M4 15 16.5 2.5l5 5L9 20l-6 1ZM14 5l5 5",
    save: "M4 3h13l3 3v15H4zM8 3v6h7V3m1 18v-8H8v8",
    shelf: "M4 4v16M9 4v16M14 6v14m3-15 4 14",
    find: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6",
    remove: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7",
    done: "m3 13 6 6L21 5"
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
  const art = kind => `<svg aria-hidden="true" viewBox="0 0 64 64" class="st-art">${drawings[kind]}</svg>`;
  const describe = item => [kinds[item.kind][2], "Grade " + item.grade, item.subject].join(" · ");
  const clean = text => text.replace(/^## /gm, "");
  const shuffle = items => window.NewayQuiz.shuffle(items);
  const number = (text, i) => (i + 1) + ". " + text;
  const answer = q => [q.answer, q.explanation].filter(Boolean).join(" — ");
  const letter = i => String.fromCharCode(65 + i) + ") ";

  function buildQuiz(pool, count) {
    const questions = shuffle(pool).slice(0, count);
    const key = [];
    const prompts = questions.map((q, i) => {
      const options = shuffle([...new Set([q.answer, ...(q.distractors || [])])]);
      const hasChoices = options.length > 1;
      key.push(number((hasChoices ? letter(options.indexOf(q.answer)) : "") + answer(q), i));
      return [number((q.reviewUnit ? "Review · "+q.reviewUnit+" — " : "")+q.prompt, i), ...(hasChoices ? options.map((opt, j) => letter(j) + opt) : ["_______________"])].join("\n");
    });
    return {
      body: ["## Practice quiz", "Choose or write one answer for each question.", ...prompts].join("\n\n"),
      key: key.join("\n\n")
    };
  }

  function buildPlan(pool, time, title) {
    const [warm, ...rest] = shuffle(pool);
    const exercises = rest.slice(0, time < 20 ? 1 : time < 40 ? 2 : 3);
    const start = Math.max(2, Math.round(time * .12));
    const read = Math.round(time * .3);
    const check = Math.min(start + 1, 8);
    return {
      body: [
        "## My goal · " + time + " minutes",
        "Explain " + title + " in my own words and use it to solve a new problem.",
        "## Recall · " + start + " min",
        warm ? "Without opening your book, try this first:\n" + warm.prompt :
          "List three things you remember. Circle the one you are least sure about.",
        "## Work through an example · " + read + " min",
        warm ? answer(warm) + "\nCompare this with your first answer. Write out the missing step or explain why you were right." :
          "Find an example in your book. Cover the explanation and try to work it out. Compare each step with the original.",
        "## Practise · " + (time - start - read - check) + " min",
        exercises.length ? exercises.map((q, i) => number((q.reviewUnit ? "Review · "+q.reviewUnit+" — " : "")+q.prompt, i)).join("\n\n") :
          "Choose a related question from the end of your lesson. Work it out on a fresh page, then check it against your book.",
        "## Teach it back · " + check + " min",
        "Check your work. Close your notes and teach the idea to a friend in three sentences. Write one question to revisit tomorrow."
      ].join("\n\n"),
      key: exercises.map((q, i) => number(answer(q), i)).join("\n\n")
    };
  }

  function explain(pool, index) {
    const example = pool[index];
    const follow = pool[(index + 1) % pool.length];
    return {
      body: [
        "## Start with a question", example.prompt,
        example.hint && "## Think it through", example.hint,
        "## How it works", answer(example),
        "## In your own words", "Cover the example. Explain how you got the answer and what clue helped you most.",
        pool.length > 1 && "## Try another question", pool.length > 1 && follow.prompt
      ].filter(Boolean).join("\n\n"),
      key: pool.length > 1 ? answer(follow) : ""
    };
  }

  function blankTemplate(kind, count) {
    if (kind === "explain") return {
      body: "## The main idea\nDescribe the idea in one sentence.\n\n## My example\nShow how it works in a familiar situation.\n\n## A common mistake\nWhat might someone mix up?\n\n## Check yourself\nWrite a question that tests the idea.",
      key: "Write your answer here."
    };
    const lines = Array.from({ length: count }, (_, i) => number("", i)).join("\n\n");
    return { body: "## Questions\n\n" + lines, key: lines };
  }

  // Each paragraph is kept together when possible, particularly a question and its choices.
  function renderText(parent, value) {
    for (const block of value.replace(/^(## .+)\n(?!\n)/gm, "$1\n\n").split(/\n{2,}/)) {
      const line = document.createElement(/^## /.test(block) ? "h3" : "p");
      line.textContent = clean(block);
      parent.append(line);
    }
  }

  let drafts = [];
  const starred = new Set();
  let onLock;
  window.addEventListener("neway-vault-change", () => {
    if (window.NewayVault?.isOpen()) return;
    drafts = [];
    starred.clear();
    onLock?.();
  });

  window.mountStudio = (root, course) => {
    const { grade, subject, unit } = course;
    const current = window.NEWAY_UNITS.find(u => u.id === (course.unitId || document.getElementById("sp-unit")?.value));
    const pool = course.questions || current?.questions || [];
    const topic = current?.title || unit?.split(" · ").slice(1).join(" · ") || subject;
    root.classList.add("st-space");
    const get = selector => root.querySelector(selector);
    let search = "", onlyStars = false, preparePrint;
    const beforePrint = () => preparePrint?.();
    window.addEventListener("beforeprint", beforePrint);

    function focusPanel() {
      const heading = get("h2");
      heading.focus({ preventScroll: true });
      if (root.getBoundingClientRect().top < 85) root.scrollIntoView({ block: "start" });
    }

    function home() {
      preparePrint = null;
      root.innerHTML = `
        <div class="st-heading"><h2 tabindex="-1">Study studio</h2><p>Choose a template for this unit.</p></div>
        <div class="st-templates">${Object.entries(kinds).map(([id, [label, hint]]) => `
          <button data-template="${id}" aria-expanded="false" aria-controls="st-builder">
            ${art(id)}<span><strong>${label}</strong><small>${hint}</small></span>
          </button>`).join("")}
        </div>
        <form id="st-builder" autocomplete="off" hidden></form>
        <div class="st-shelf">
          <div class="st-row">
            <h3>Materials</h3>
            <div class="st-search">${icon("find")}<input type="search" aria-label="Search materials" autocomplete="off" placeholder="Search materials"></div>
            <button class="st-btn st-faves" aria-pressed="${onlyStars}">${icon("star")} Starred</button>
          </div>
          <div class="st-list"></div>
          <p class="st-info">Drafts and stars disappear when you reload, close the page or lock Notes. Save a copy to Notes to keep it.</p>
        </div>`;
      for (const button of root.querySelectorAll("[data-template]")) {
        button.onclick = () => {
          const open = button.getAttribute("aria-expanded") !== "true";
          for (const tab of root.querySelectorAll("[data-template]"))
            tab.setAttribute("aria-expanded", String(open && tab === button));
          get("#st-builder").hidden = !open;
          if (open) builder(button.dataset.template);
        };
      }
      get(".st-search input").value = search;
      get(".st-search input").oninput = e => { search = e.target.value; list(); };
      get(".st-faves").onclick = e => {
        onlyStars = !onlyStars;
        e.currentTarget.setAttribute("aria-pressed", String(onlyStars));
        list();
      };
      list();
    }

    function list() {
      const container = get(".st-list");
      const term = search.toLowerCase().trim();
      container.replaceChildren();
      for (const item of [...drafts, ...examples]) {
        if (onlyStars && !starred.has(item)) continue;
        if (term && ![item.title, item.body, item.unit, describe(item)].join(" ").toLowerCase().includes(term)) continue;
        const row = document.createElement("div");
        row.className = "st-item";
        row.innerHTML = `
          <button class="st-open">${art(item.kind)}<span><strong></strong><small></small></span></button>
          <button class="st-star" aria-pressed="${starred.has(item)}">${icon("star")}</button>`;
        const title = item.title || "Untitled " + kinds[item.kind][2].toLowerCase();
        row.querySelector("strong").textContent = title;
        row.querySelector("small").textContent = (examples.includes(item) ? "Example" : "Draft") + " · " + describe(item);
        row.querySelector(".st-open").onclick = () => open(item);
        const star = row.querySelector(".st-star");
        star.setAttribute("aria-label", "Star " + title);
        star.onclick = () => {
          if (starred.has(item)) starred.delete(item);
          else starred.add(item);
          if (onlyStars) { list(); get(".st-faves").focus(); }
          else star.setAttribute("aria-pressed", String(starred.has(item)));
        };
        container.append(row);
      }
      if (!container.childElementCount) {
        container.textContent = onlyStars && !starred.size ?
          "Use the star beside a material to find it here." : "No matches. Try a subject or a shorter title.";
      }
    }

    function builder(kind) {
      const form = get("#st-builder");
      const isQuiz = kind === "quiz";
      const isPlan = kind === "plan";
      form.innerHTML = `
        <label class="st-wide">${isQuiz ? "Quiz title" : "Topic"}
          <input name="topic" required maxlength="100" autocomplete="off">
        </label>
        ${isPlan ? '<label>Study time<select name="time"></select></label>' :
          '<label>Source<select name="source"><option value="unit">Unit questions</option><option value="own">Write my own</option></select></label>'}
        ${isQuiz ? '<label>Questions<select name="count"></select></label>' :
          !isPlan ? '<label class="st-wide">Worked example<select name="example"></select></label>' : ""}
        <button class="st-btn st-primary" type="submit"></button>
        <p class="st-info"></p>`;
      const fields = form.elements;
      fields.topic.value = topic;
      if (isPlan) {
        for (const n of [10, 15, 20, 30, 40, 45, 60, 90])
          fields.time.add(new Option(n + " minutes", n, false, n === 30));
      } else {
        if (!pool.length) {
          fields.source.value = "own";
          fields.source.disabled = true;
        }
        if (!isQuiz) pool.forEach((q, i) => fields.example.add(new Option(q.prompt, i)));
        fields.source.onchange = update;
      }
      function update() {
        const own = fields.source?.value === "own";
        if (isQuiz) {
          const max = own || current ? 40 : Math.min(pool.length, 40);
          fields.count.replaceChildren();
          for (let i = Math.min(10,max); i <= max; i++) fields.count.add(new Option(i, i, false, i === Math.min(10, max)));
        } else if (!isPlan) fields.example.parentElement.hidden = own;
        form.querySelector("button").textContent = own ? "Open template" :
          isPlan ? "Make study plan" : isQuiz ? "Build quiz" : "Explain example";
        form.querySelector("p").textContent = !pool.length ?
          "No questions for this subject yet. Use the editable template or choose another subject." :
          own ? "Fill in your own material and answer key." :
          (isQuiz ? "Questions come from " : "Examples come from ") + (unit || subject) + (isQuiz && current ? ". Longer quizzes include review from this subject." : ".");
      }
      update();
      form.onsubmit = e => {
        e.preventDefault();
        const title = fields.topic.value.trim();
        if (!title) { fields.topic.value = ""; fields.topic.reportValidity(); return; }
        const own = fields.source?.value === "own";
        const count = Number(fields.count?.value);
        const text = own ? blankTemplate(kind, count) :
          isPlan ? buildPlan(pool, Number(fields.time.value), title) :
          isQuiz ? buildQuiz(current ? window.NewayQuiz.select(current,count) : pool, count) : explain(pool, Number(fields.example.value));
        const item = { kind, title, grade, subject, unit, ...text };
        drafts.unshift(item);
        open(item, own, own);
      };
      if (form.getBoundingClientRect().bottom > window.innerHeight)
        form.scrollIntoView({ block: "nearest" });
    }

    function open(item, editing = false, showKey = false) {
      const sample = examples.includes(item);
      const hasKey = Boolean(item.key) || item.kind === "quiz" || editing;
      root.innerHTML = `
        <div class="st-row st-toolbar">
          <button class="st-btn st-home">${icon("shelf")} Materials</button>
          <button class="st-btn st-edit">${editing ? icon("done") + " Preview" : icon("edit") + " Edit"}</button>
          <button class="st-btn st-copy">${icon("copy")} Copy</button>
          <button class="st-btn st-print">${icon("print")} Print</button>
          <button class="st-btn st-primary st-save">${icon("save")} Save to Notes</button>
        </div>
        <div class="st-switch" ${hasKey ? "" : "hidden"}>
          <label><input type="checkbox" ${showKey ? "checked" : ""}>Show answer key</label>
          <small>Only visible answers are copied, printed or saved.</small>
        </div>
        <p role="status" class="st-status"></p>
        <article class="st-sheet">
          <strong class="st-meta"></strong>
          <h2 tabindex="-1"></h2>
          <div class="st-read"></div>
          <div class="st-write" hidden>
            <label>Title<input class="st-title" maxlength="100" autocomplete="off"></label>
            <label>Material<textarea class="st-body" autocomplete="off" maxlength="20000" rows="13"></textarea></label>
            <label>Answer key<textarea class="st-key" autocomplete="off" maxlength="20000" rows="7"></textarea></label>
          </div>
        </article>
        <div class="st-row st-footer">
          <p class="st-info"></p>
          ${sample ? "" : `<button class="st-btn st-remove">${icon("remove")} Delete draft</button>`}
        </div>`;
      const status = get(".st-status");
      const say = message => { status.textContent = message; };
      const heading = get("h2");
      const read = get(".st-read");
      const title = get(".st-title");
      const body = get(".st-body");
      const key = get(".st-key");
      get(".st-meta").textContent = describe(item);
      get(".st-info").textContent = sample ? "Example · Edit to make your own copy." :
        "Draft · Save a copy to Notes before reloading, closing the page or locking your notebook.";
      get(".st-write").hidden = !editing;
      if (editing) {
        title.value = item.title;
        body.value = item.body;
        key.value = item.key;
        get(".st-write").oninput = () => {
          Object.assign(item, { title: title.value, body: body.value, key: key.value });
          say("");
        };
      }
      const name = () => item.title.trim() || "Untitled " + kinds[item.kind][2].toLowerCase();
      function preview() {
        heading.textContent = name();
        read.replaceChildren();
        renderText(read, item.body);
        if (showKey && item.key.trim()) {
          const answers = document.createElement("section");
          answers.className = "st-answers";
          answers.innerHTML = "<h3>Answer key</h3>";
          renderText(answers, item.key);
          read.append(answers);
        }
      }
      function syncView() {
        key.parentElement.hidden = !showKey;
        heading.hidden = read.hidden = editing;
        if (!editing) preview();
      }
      syncView();
      get(".st-switch input").onchange = e => {
        showKey = e.target.checked;
        syncView();
        say("");
      };
      get(".st-home").onclick = () => { home(); focusPanel(); };
      get(".st-edit").onclick = () => {
        if (sample) { item = { ...item }; drafts.unshift(item); }
        open(item, !editing, showKey);
      };
      if (!sample) get(".st-remove").onclick = () => {
        if (!confirm("Delete this draft? Copies in Notes will stay there.")) return;
        starred.delete(item);
        drafts = drafts.filter(d => d !== item);
        home();
        focusPanel();
      };
      const visibleText = () => clean(item.body).trim() +
        (showKey && item.key.trim() ? "\n\nAnswer key\n" + clean(item.key).trim() : "");
      get(".st-copy").onclick = async () => {
        try {
          await navigator.clipboard.writeText([name(), describe(item), "", visibleText()].join("\n"));
          say("Copied to clipboard.");
        } catch { say("Copy unavailable. Select the text in Preview and copy it manually."); }
      };
      preparePrint = preview;
      get(".st-print").onclick = () => window.print();
      get(".st-save").onclick = async e => {
        const text = visibleText();
        if (!text.trim()) return say("Write some material before saving.");
        if (text.length > 20000) return say("Shorten the material to 20,000 characters or hide the answer key before saving.");
        const button = e.currentTarget;
        button.disabled = true;
        try {
          const saved = await window.NewayVault.saveMaterial({
            title: name(), body: text, grade: item.grade, subject: item.subject, unit: item.unit
          });
          say(saved === false ? "Save cancelled. Your draft is still here." : "Saved a copy to Notes.");
        } catch { say("Couldn’t save to Notes. Try again or copy the text."); }
        finally { button.disabled = false; }
      };
      focusPanel();
      if (editing) body.focus({ preventScroll: true });
    }

    onLock = () => { search = ""; onlyStars = false; home(); };
    home();
    return () => {
      window.removeEventListener("beforeprint", beforePrint);
      onLock = undefined;
      root.replaceChildren();
    };
  };
})();
