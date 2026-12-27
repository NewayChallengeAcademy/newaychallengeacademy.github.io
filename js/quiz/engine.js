/* Deterministic quiz rules shared by the UI and regression tests. */
(function (root) {
  const normalize = (value) =>
    String(value ?? "")
      .normalize("NFKC")
      .trim()
      .toLocaleLowerCase()
      .replace(/\s+/g, " ")
      .replace(/[.!?。።፧]+$/, "");
  function numeric(value) {
    const v = normalize(value).replace(/^−/, "-").replace(/⁄/g, "/");
    if (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(v)) return Number(v);
    if (/^[+-]?\d+\s*\/\s*\d+$/.test(v)) {
      const [n, d] = v.split("/").map(Number);
      return d ? n / d : NaN;
    }
    return NaN;
  }
  function matches(value, answers) {
    const v = normalize(value);
    if (!v) return false;
    return answers.some(
      (answer) =>
        v === normalize(answer) ||
        (Number.isFinite(numeric(v)) &&
          Number.isFinite(numeric(answer)) &&
          Math.abs(numeric(v) - numeric(answer)) < 1e-9),
    );
  }
  function shuffle(items, random = Math.random) {
    const a = [...items];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const order = ["mcq", "blank", "short", "match", "work"];
  function grouped(deck) {
    return order.flatMap((type) => deck.filter((q) => q.type === type));
  }
  function reshuffle(deck, random = Math.random) {
    return grouped(shuffle(deck, random)).map((q) => ({
      ...q,
      choices: q.choices ? shuffle(q.choices, random) : [],
    }));
  }
  function select(unit, limit, random = Math.random) {
    const requested = Math.max(10, Math.min(40, Math.floor(Number(limit)) || 20));
    const selected = [], seen = new Set(), used = new Set();
    const add = (q,u) => {
      const key = normalize(q.prompt);
      if (!key || seen.has(key) || selected.length >= requested) return;
      seen.add(key);
      selected.push(u===unit ? q : {...q, reviewUnit: u.title, sourceUnit: u.id, sourceLanguage: u.language});
    };
    const mix = u => {
      const more = [];
      for (const q of shuffle(u.questions,random)) {
        if (q.group && used.has(q.group)) more.push(q);
        else {add(q,u); if (q.group) used.add(q.group);}
      }
      more.forEach(q=>add(q,u));
    };
    mix(unit);
    // Only expand with questions from this same book. Personal cards stay private.
    if (!unit.local && selected.length < requested) {
      const others = (root.NEWAY_UNITS || []).filter(u=>u.id!==unit.id && !u.local && u.bookId===unit.bookId);
      const review = shuffle(others, random).map(u=>[u,shuffle(u.questions,random)]);
      while (review.length && selected.length < requested) {
        for (let i=review.length-1;i>=0;i--) {
          const [u,rows] = review[i];
          if (rows.length) add(rows.pop(),u);
          else review.splice(i,1);
        }
      }
    }
    return selected;
  }
  function build(unit, attempt = 0, random = Math.random, level = "medium", limit = 20) {
    const picked = select(unit,limit,random);
    const items = picked.map((item, index) => {
      const calculation =
        item.calculation ||
        ((unit.bookId.includes("physics") || unit.bookId.includes("mathematics")) &&
          Number.isFinite(numeric(item.answer)));
      const modes =
        level === "easy"
          ? [
              "mcq",
              "mcq",
              "mcq",
              "mcq",
              "mcq",
              "mcq",
              "mcq",
              "blank",
              "short",
              calculation ? "work" : "mcq",
            ]
          : level === "hard"
            ? [
                "mcq",
                "blank",
                "short",
                calculation ? "work" : "short",
                "mcq",
                "blank",
                "short",
                calculation ? "work" : "blank",
                "mcq",
                "mcq",
              ]
            : [
                "mcq",
                "mcq",
                "mcq",
                "mcq",
                "mcq",
                "blank",
                "short",
                "mcq",
                calculation ? "work" : "short",
                calculation ? "work" : "blank",
              ];
      let type = item.force || modes[(index + attempt) % modes.length];
      if (type === "blank" && !item.blank) type = "short";
      const prompt = attempt % 2 && item.alternate ? item.alternate : item.prompt;
      return {
        ...item,
        type,
        display: type === "blank" ? item.blank : prompt,
        accepted: [item.answer, ...(item.aliases || [])],
        choices: shuffle([...new Set([item.answer, ...item.distractors])], random),
      };
    });
    // Add matching only when all three clues can be reserved for that card.
    // This avoids accidentally giving away answers earlier in the same round.
    if (!unit.bookId.includes("mathematics") && unit.questions.length >= picked.length+2) {
      const candidates = shuffle(
        unit.questions.filter(
          (q) =>
            !q.force &&
            !q.calculation &&
            !Number.isFinite(numeric(q.answer)) &&
            q.answer.length < 90,
        ),
        random,
      );
      const distinct = candidates.filter(
        (q, i) =>
          candidates.findIndex((t) => normalize(t.answer) === normalize(q.answer)) === i,
      );
      const extras = distinct.filter(q=>!picked.some(t=>t.id===q.id));
      const primary = distinct.find(q=>picked.some(t=>t.id===q.id));
      if (primary && extras.length >= 2) {
        const am = unit.language === "Amharic";
        const pairs = [primary,...extras.slice(0,2)].map((q) => ({ clue: q.prompt, answer: q.answer }));
        items.splice(items.findIndex(item=>item.id===primary.id),1);
        items.push({
          id: unit.id + "-match",
          type: "match",
          display: am
            ? "እያንዳንዱን ጥያቄ ከትክክለኛው መልስ ጋር አዛምዱ።"
            : "Match each question with its answer.",
          prompt: am ? "ጥያቄዎቹን ከመልሶቹ ጋር አዛምዱ።" : "Match the concepts",
          pairs,
          choices: shuffle(
            pairs.map((p) => p.answer),
            random,
          ),
          accepted: [JSON.stringify(pairs.map((p) => p.answer))],
          hint: am
            ? "በጣም ግልጽ ከሆነው ጥያቄ ጀምሩ። የቀሩትን ሁለት መልሶች ቦታ ቀይራችሁ ሞክሩ።"
            : "Start with the most specific clue. Set that answer aside, then try the last two both ways.",
          explanation: pairs.map((p) => p.clue + " — " + p.answer).join(" / "),
        });
      }
    }
    const deck = items;
    const workout = deck.find((q) => q.calculation && Number.isFinite(numeric(q.answer)));
    if (workout && !deck.some((q) => q.type === "work")) {
      const index = deck.findIndex((q) => q.id === workout.id);
      if (index >= 0 && !workout.force)
        deck[index] = { ...deck[index], type: "work", display: workout.prompt };
    }
    return grouped(deck);
  }
  function grade(item, value) {
    if (item.type === "match") {
      try {
        const a = JSON.parse(value);
        return item.pairs.every((p, i) => matches(a[i], [p.answer]));
      } catch {
        return false;
      }
    }
    return matches(value, item.accepted);
  }
  function letterGrade(score, total) {
    const p = total > 0 ? (score / total) * 100 : 0;
    return p >= 90
      ? "A+"
      : p >= 85
        ? "A"
        : p >= 80
          ? "B+"
          : p >= 70
            ? "B"
            : p >= 60
              ? "C"
              : p >= 50
                ? "D"
                : "F";
  }
  function award(score, total = 30) {
    const p = total > 0 ? (score / total) * 100 : 0;
    return {
      tier: p >= 85 ? "gold" : p >= 70 ? "silver" : p >= 60 ? "bronze" : "practice",
      title:
        p >= 90
          ? "Excellent! Congratulations!"
          : p >= 80
            ? "Very good!"
            : p >= 70
              ? "Good work!"
              : "Keep building your understanding",
      message:
        "Practice grade: " +
        letterGrade(score, total) +
        ". Gold: 85%+, silver: 70%+, bronze: 60%+. Review the explanations and try again. These are website practice grades, not official school marks.",
    };
  }
  root.NewayQuiz = {
    normalize,
    matches,
    shuffle,
    build,
    select,
    grouped,
    reshuffle,
    grade,
    award,
    letterGrade,
  };
})(typeof window === "undefined" ? globalThis : window);
