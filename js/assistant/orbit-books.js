// Local excerpt search. Rebuild the book routing index with scripts/build-orbit-search.mjs.
(() => {
  "use strict";
  const stop = new Set(("a an the at of as by in into is are be being was were will has have had for from than to with on through " +
    "where why when how what which who whose or and also do does did that these this those about can could would should " +
    "me i my our you your it its they their there please tell explain define describe give show help teach study learn read " +
    "know understand meaning mean means definition lesson textbook book topic question answer grade briefly simple simply terms " +
    "more easy words detail details examples example some any difference between compare versus vs main key important " +
    "hi hello hey thanks thank ok yes no fine good morning afternoon night today now orbit neway school " +
    "ምን ነው ናቸው ማለት").split(" "));
  const variants = new Map([
    ["mohammed","muhammad"], ["mohammad","muhammad"], ["muhammed","muhammad"],
    ["ethiopian","ethiopia"], ["ethiopians","ethiopia"], ["menilek","menelik"], ["gravitational","gravity"],
    ["won","defeat"], ["defeated","defeat"], ["victory","defeat"],
    ["mitochondrion","mitochondria"], ["first","1st"], ["second","2nd"], ["third","3rd"]
  ]);
  function terms(text) {
    const words = text.toLowerCase().replace(/[’']s\b/g, "").replace(/\bgravitational force\b/g, "gravity").match(/[\p{L}\p{N}]+/gu) || [];
    return words.filter(w => w.length > 1 && !stop.has(w)).map(w => {
      if (variants.has(w)) return variants.get(w);
      if (w.length > 4 && /ies$/.test(w)) return w.slice(0,-3) + "y";
      return w.length > 3 ? w.replace(/(?<![siu])s$/, "") : w;
    });
  }

  // Exclude exercises, stray page headers and broken PDF extractions.
  function passage(raw) {
    const s = raw.trim()
      // PDF headings run into the sentence. Keep the *second* occurrence's
      // capitalization, e.g. "Measuring time Time is ...".
      .replace(/^.*?\b([a-z][a-z ]{2,25}?)\s+(\1)\s+(?=is |are |refers |means )/i, "$2 ")
      .replace(/^Figure [\d.]+ .{1,80}?(?=The SI unit of )/, "")
      .replace(/^.{0,110}?\b(?:Definition|Key Concept):\s*(?:t )?(?=[A-Z])/, "")
      .replace(/^(?:[•]\s*|(?:Key (?:term|concept)s?|Definition)\s*:\s*)+/i, "")
      .replace(/^t(?=[A-Z])/, "");
    if (s.length < 24 || s.length > 235 || !/^[\p{Lu}\p{Lo}]/u.test(s)) return "";
    if (/[\u0000-\u001f\u007f-\u009f\ue000-\uf8ff_<>•�]|(?:https?:|www\.|@)|\b[A-Da-d]\.$|\.{2}|[a-z][A-Z][a-z]|(?:\d+ ){3}/.test(s)) return "";
    if (/\b(?:e\.g|i\.e|i|Fig)\.$|[“"]\w["”]|\b(?:students|project work|key words)\b|^[Ii]nstructions?:|[a-z] [A-Z][a-z]+ \d+\.$/.test(s)) return "";
    if ((s.match(/\(/g) || []).length !== (s.match(/\)/g) || []).length) return "";
    if (/^(?:Then,|Now,|[A-Z]\w+(?: [a-z]+){1,3} [A-Z][a-z]+ (?:[a-z]+ )?[A-Z][a-z]+ )/.test(s)) return "";
    if (/\b(?:exercise|activities|activity|figure|illustration|worksheet|objectives?|table \d|questions?|grade \d|unit \d|textbook|chapter \d|answers?|student|printed by|publisher|copyright|authors?|writers?|contract|isbn|contributors|following|experiment \d|learning outcomes|you will be able|group work|true or false|fill in|discuss|choose the|read the|in pairs)\b/i.test(s)) return "";
    if (/^(?:[A-Z][A-Z ]{6}|I|You|It|This|They|These|Those|He|She|We|Its|Their|His|Her|There|Check|Explain|List|Write|Identify|Define|Read|Calculate|Describe|Find|Mention|Show|Give|What|Who|Why|How|Which|Let|Determine|Match|Compare|Suppose|Consider|Think|Draw|Name|To|Example|Note)\b/.test(s)) return "";
    return s;
  }

  function head(text) {
    const match = text.replace(/ \([^)]*\)/g, "").match(/^(?:An? |The )?(.{2,48}?)\s*[:–-]?\s+(?:is|are|means|refers to|consists of|describes|represents|includes|contains|involves|occurs|causes|converts|states|began|has|have)\b/i);
    if (!match || /[,“”]/.test(match[1])) return "";
    return terms(match[1]).join(" ");
  }

  // A true-or-false exercise may contain deliberately incorrect statements.
  function* excerpts(rows) {
    const exercises = new Set();
    for (const [page, , text] of rows) {
      if (/\b(?:true\b.{0,60}\bfalse|false\b.{0,60}\btrue|exercise \d|choose the (?:best|correct)|review questions|fill in the blanks)\b/i.test(text)) {
        exercises.add(page);
      }
    }
    for (const [page, number, raw] of rows) {
      if (exercises.has(page)) continue;
      const text = passage(raw);
      if (text) yield [page, number, text];
    }
  }

  // Look up the full subject, retaining words which the passage search
  // strips ("time" must never become "time-out" or "reaction time").
  function keyFor(term) {
    return term.toLowerCase().replace(/['’“”"]/g,"").replace(/[‐‑–-]/g, " ")
      .trim().replace(/^(?:an?|the) /,"").replace(/\s+/g," ");
  }
  function definition(text) {
    const parts = text.match(/^(?:An? |The )?([\p{L}][\p{L}’' ‐‑-]{0,54}?)(?: \([^)]{1,20}\))?\s*(?:[:–-]\s*)?\s+(is|are|means|refers? to|describes?|represents?|consist[s]? of)\s+(.{8,})[.!]$/iu);
    if (!parts) return;
    const [, heading, verb, body] = parts;
    const key = keyFor(heading);
    if (!key || key.length < 2 || key.split(" ").length > 5 || /\b(?:we|its|this|these|both|your|they|when|that|can|other|also|how|which|their|during|in|among|under|by|such|since|as|from|for|if|our|while|at|always|more|thus|therefore|then|one)\b/i.test(key)) return;
    if (/^(?:often|usually|always|sometimes|normally|not|generally|also|never|more|very|so|less|mainly|rather|now|only|either|commonly|done|produced|found|called|said to|given|shown|known|considered|located|important|divided)\b/i.test(body)) return;
    const strong = !/^(?:is|are)$/i.test(verb) || /^(?:an? |the |defined as |used to (?:measure|quantify) )/i.test(body);
    if (!strong) return;
    return {key, weight:/^(?:defined as |used to (?:measure|quantify) )/i.test(body) ? 6 :
      /^(?:a |an |the (?:ability|amount|rate|capacity|measure|process|change|study|ratio|force|energy) )/i.test(body) ? 4 : 2};
  }

  // The offline indexer uses the exact same tokenizer and excerpt filter.
  if (typeof window === "undefined") return { terms, passage, head, excerpts, definition };

  const cache = new Map();
  function load(path) {
    if (!cache.has(path)) {
      cache.set(path, window.NewayReader.load(path).then(data => {
        if (path === "/orbit-index.json" ? !(Array.isArray(data?.books) && data.routes) : !Array.isArray(data)) {
          throw Error("The reading file is incomplete.");
        }
        return data;
      }).catch(error => {
        cache.delete(path);
        if (error.code === "READING_HTTP_ERROR") throw error;
        throw Object.assign(Error(error.name === "SyntaxError" ? "The reading file is invalid." : error.message),
          { status:0, code:"READING_UNAVAILABLE" });
      }));
    }
    return cache.get(path);
  }

  window.orbitDefinition = async (term, {grade,subject} = {}) => {
    if (!term || term.length > 64) return;
    const key = keyFor(term);
    const {books,glossary} = await load("/orbit-index.json");
    if (!glossary) return;
    // Try an inflection only after an exact match. Never discard parts of a compound.
    const singular = key.replace(/ies$/, "y").replace(/(?<![siu])s$/, "");
    const rows = Object.hasOwn(glossary,key) ? glossary[key] :
      Object.hasOwn(glossary,singular) ? glossary[singular] : [];
    let best = null, rank = -Infinity;
    for (const [i,page,text,weight,si] of rows) {
      const [id,g,name,reference] = books[i];
      const score = weight + (subject && name.toLowerCase() === subject.toLowerCase() ? 2 : 0) +
        (grade ? 1/(1+Math.abs(g-grade)) : 0) + (si ? 1 : 0);
      if (score <= rank) continue;
      rank = score;
      best = {text, si, subject:name, grade:g, title:"Grade "+g+" "+name+" · PDF p. "+page,
        url:"/api/book?id="+id+(reference ? "&edition=reference" : "")+"#page="+page};
    }
    return best;
  };

  window.orbitBooks = async (question, { grade, subject, unit } = {}) => {
    if (typeof question !== "string" || question.length > 500) return [];
    if (/\b(?:today|tomorrow|yesterday|latest|currently|right now|current (?:president|prime minister)|your name|how old are you|who are you|friend|joke|story|passwords|capital (?:city )?of)\b/i.test(question)) return [];
    const raw = question.replace(/\bgrade\s*(1[0-2]|[1-9])\b/i, (_, n) => { grade = Number(n); return ""; })
      .replace(/\b(?:function|functions|role|purpose|importance|uses) of (?:the )?(?=\w+)/i, "");
    const pair = raw.match(/\b(?:compare|differences? between)\s+(.{2,45}?)\s+(?:and|with)\s+(.{2,45})$/i);
    if (pair) {
      const parts = await Promise.all(pair.slice(1).map(term => window.orbitBooks(term,{grade,subject,unit})));
      if (!parts.every(rows => rows.length)) return [];
      return parts[0][0].text === parts[1][0].text ? [parts[0][0]] : parts.map(rows => rows[0]);
    }
    const query = [...new Set(terms(raw))];
    if (!query.length || query.length > 12 || query.every(t => /^\d+$/.test(t))) return [];
    const index = await load("/orbit-index.json");
    const { books, routes } = index;
    const minimum = Math.ceil(query.length * 0.75);
    const known = query.filter(w => Object.hasOwn(routes, w));
    if (known.length < minimum) return [];

    // Search the few most promising books, favouring the current grade and subject.
    const requested = String(subject || "").toLowerCase();
    const closest = books.map(([id, g, name], i) => {
      const matches = known.map(w => routes[w].indexOf(i)).filter(rank => rank >= 0);
      const affinity = (name.toLowerCase() === requested ? 5 : 0) +
        (grade ? Math.max(0, 4 - Math.abs(g - Number(grade)) * 1.25) : 0);
      const priority = matches.reduce((v, rank) => v + 8 + 10 / (1 + rank), affinity * 0.55);
      return { id, g, name, affinity, priority, count:matches.length, info:books[i] };
    }).filter(book => book.count >= minimum).sort((a,b) => b.priority - a.priority).slice(0,5);

    const phrase = query.join(" ");
    const date = /\b(?:when|year|date)\b/i.test(question);
    const hits = [];
    function score(book, page, unitNo, text, term, label, unitId) {
      const words = terms(text);
      const matched = query.filter(w => words.includes(w));
      if (matched.length < minimum) return;
      const joined = " " + words.join(" ") + " ";
      const start = joined.indexOf(" " + phrase + " ");
      const exact = term && terms(term).join(" ") === phrase;
      const defines = head(text) === phrase &&
        !/^(?:If|When|At|Since|In|Some of|As|Where|While|For|During)\b/.test(text);
      const dated = /\b\d{3,4}\b/.test(text);
      const fullDate = /\b\d{1,2}\s+[A-Z][a-z]+\s+\d{4}\b/.test(text);
      if (query.length === 1 && !defines && !exact && start !== 0 && !date && routes[query[0]].length > 10) return;
      const sameUnit = unitNo && unit && (unit === label || (label && unit.endsWith?.(label)) ||
        String(unit).match(/^(?:Unit\s*)?(\d+)\b/i)?.[1] === String(unitNo));
      const rank = 20 * matched.length / query.length + book.affinity +
        (start === 0 ? 8 : start > 0 && query.length > 1 ? 6 : 0) +
        (defines ? 12 : exact ? 6 : 0) + (sameUnit ? 3 : 0) + (date && dated ? fullDate ? 18 : 10 : 0) +
        (/\b(?:(?:is|are) (?:an?|the)|refers to|consists of) \b/.test(text) ? 5 : 0) + (text.includes(" because ") ? 2 : 0) +
        (text.includes(": is") ? -1 : 0) +
        (page ? 2 : 0) + (text.length >= 55 && text.length <= 175 ? 2 : 0);
      const [id, grade, subject, reference] = book.info;
      const title = "Grade " + grade + " " + subject + " · " +
        (page ? "PDF p. " + page : "Unit " + unitNo + " practice");
      const url = page ? "/api/book?id=" + id + (reference ? "&edition=reference" : "") + "#page=" + page :
        "/study.html?book=" + id + "&unit=" + encodeURIComponent(unitId || id + "-u" + unitNo);
      hits.push({ rank, words, result: { title, text, url, grade, subject, unit:label || (unitNo ? "Unit " + unitNo : "") } });
    }
    const readings = await Promise.allSettled(closest.map(async book => {
      const [, , , , hasReadings, notes] = book.info;
      for (const [number, label, rows, unitId] of notes) {
        for (const [term, text] of rows) score(book, 0, number, text, term, label, unitId);
      }
      if (!hasReadings) return;
      const rows = await load("/read/" + book.id + ".json");
      for (const [page, number, text] of excerpts(rows)) score(book, page, number, text);
    }));
    const requestedFiles = readings.filter((_, i) => closest[i].info[4]);
    if (requestedFiles.length && requestedFiles.every(result => result.status === "rejected")) {
      throw requestedFiles[0].reason;
    }
    hits.sort((a,b) => b.rank - a.rank || a.result.title.localeCompare(b.result.title));
    const best = [];
    for (const hit of hits) {
      if (best.length === 3 || hit.rank < hits[0].rank - (date ? 4 : 9)) break;
      if (best.some(other => hit.result.url === other.result.url ||
        hit.words.filter(w => other.words.includes(w)).length >= 0.8 * Math.min(hit.words.length, other.words.length))) continue;
      best.push(hit);
    }
    return best.map(hit => hit.result);
  };
})();
