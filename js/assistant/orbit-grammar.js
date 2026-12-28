// A small, local English proofreader. Only suggest edits matched by a rule.
(() => {
  "use strict";

  // Base, third-person singular, past, past participle. A closed vocabulary
  // avoids treating every word ending in "s" as an inflected verb.
  const verbs = new Map();
  const overregularized = new Map();
  function verb(base, third, past, participle = past) {
    const entry = {base, third, past, participle};
    for (const form of [base, third, past, participle]) verbs.set(form, entry);
    const regular = base + (base.endsWith("e") ? "d" : "ed");
    if (regular !== past && !base.endsWith("y")) overregularized.set(regular, entry);
  }
  for (const base of ("ask call clean cook enjoy finish help jump learn like listen live look love need open " +
    "play rain remember smile start talk use visit wait walk want wash watch work answer explain solve change dance move arrive close travel").split(" ")) {
    verb(base, base + (/sh$|ch$/.test(base) ? "es" : "s"), base + (base.endsWith("e") ? "d" : "ed"));
  }
  [
    ["mean","means","meant"],["say","says","said"],["hear","hears","heard"],["drive","drives","drove","driven"],["fly","flies","flew","flown"],["choose","chooses","chose","chosen"],
    ["send","sends","sent"],["build","builds","built"],["catch","catches","caught"],["sell","sells","sold"],
    ["wear","wears","wore","worn"],["draw","draws","drew","drawn"],["grow","grows","grew","grown"],
    ["ride","rides","rode","ridden"],["sit","sits","sat"],["stand","stands","stood"],["understand","understands","understood"],
    ["lose","loses","lost"],["pay","pays","paid"],["meet","meets","met"],["keep","keeps","kept"],
    ["study","studies","studied"], ["try","tries","tried"], ["carry","carries","carried"],
    ["do","does","did","done"], ["have","has","had"], ["go","goes","went","gone"],
    ["come","comes","came","come"], ["eat","eats","ate","eaten"], ["see","sees","saw","seen"],
    ["take","takes","took","taken"], ["give","gives","gave","given"], ["get","gets","got"],
    ["make","makes","made"], ["write","writes","wrote","written"], ["read","reads","read"],
    ["speak","speaks","spoke","spoken"], ["sing","sings","sang","sung"], ["run","runs","ran","run"],
    ["drink","drinks","drank","drunk"], ["know","knows","knew","known"], ["think","thinks","thought"],
    ["bring","brings","brought"], ["teach","teaches","taught"], ["tell","tells","told"],
    ["buy","buys","bought"], ["find","finds","found"], ["feel","feels","felt"], ["leave","leaves","left"],
    ["sleep","sleeps","slept"], ["win","wins","won"], ["break","breaks","broke","broken"],
    ["swim","swims","swam","swum"], ["begin","begins","began","begun"], ["fall","falls","fell","fallen"],
  ].forEach(forms => verb(...forms));
  overregularized.set("buyed", verbs.get("buy"));
  overregularized.set("runned", verbs.get("run"));
  overregularized.set("swimmed", verbs.get("swim"));

  function extract(input) {
    const request = input.replace(/^(?:please |can you |could you |would you |help me )+/i, "");
    const follow = request.match(/^(?:is (?:this|the following)(?: sentence| text)? (?:grammatically )?(?:correct|right)|(?:fix|check|correct) this|(?:check|correct|fix) (?:my |the )?(?:grammar|grammer))\s*[:?,–-]\s*(.+)$/i);
    if(follow)return follow[1];
    const quoted = request.match(/^is\s+(.+?)\s+grammatically correct\s*\??$/i);
    if (quoted) return /^this(?: sentence)?$/i.test(quoted[1]) ? "" : quoted[1];
    const plain = request.match(/^(?:is |which is correct[ :,]+)["“‘']?(.+?)["”’']? (?:correct|right|proper English)\s*\??$/i);
    if(plain && !/^(this|that|it|this sentence)$/i.test(plain[1])) return plain[1];
    const direct = request.match(/^(?:fix|correct|check)(?: this)?[,: ]+((?:i|you|he|she|they|we|it|the|my|our|a|an) .+)$/i);
    if (direct && !/^(?:the|my) (?:sentence|grammar|english|text)\b/i.test(direct[1])) return direct[1];
    const prefix = request.match(/^(?:grammar check|(?:correct|fix|check|edit) (?:(?:my|the|this) )?(?:english )?(?:grammar|sentence|text)|(?:correct|fix) this(?=:)|proofread(?: (?:this|my)(?: sentence| text)?)?|is this(?: sentence)? grammatically correct)\b/i);
    if (!prefix) return null;
    return request.slice(prefix[0].length)
      .replace(/^ (?:of|in|for) (?:(?:this|the|my) )?(?:sentence|text)\b/i, "")
      .replace(/^ (?:of|in|for)\b/i, "")
      .replace(/^[\s:?,—-]+/, "");
  }

  function articleFor(word) {
    // Base this choice on sound, skipping initials and uncertain pronunciations.
    if (/[A-Z]/.test(word.slice(1)) || /^(?:herb|historic|u[nm][a-z]{0,2}$)/i.test(word)) return null;
    if (/^(?:hour|honest|hono[u]?r|heir)/i.test(word)) return "an";
    if (/^(?:one(?:$|-)|once|euro|ewe|uni(?:vers|form|on|que|t|corn)|use|usual|utility)/i.test(word)) return "a";
    if (/^u/i.test(word) && !/^(?:un|up|ug|um|ur[g])/i.test(word)) return null;
    return /^[aeiou]/i.test(word) ? "an" : "a";
  }

  const subjectPattern = /^(?:(yesterday|last (?:night|week|month|year)),?\s+)?(i|you|we|they|he|she|it|(?:my |our |the |a |an )?(?:boy|girl|student|teacher|child|friend|brother|sister|mother|father|dog|cat|children|boys|girls|students|teachers|friends|dogs|cats))\s+(?:(?:always|usually|often|sometimes|never|already)\s+)?([a-z]+(?:['’]t)?)\b/i;
  const pastEnd = /\b(?:yesterday|last (?:night|week|month|year)|\d+ days? ago)[.!]?$/i;
  function checkVerb(sentence, change) {
    const match = sentence.match(subjectPattern);
    if (!match) return sentence;
    const [, time, subject, word] = match;
    const who = subject.toLowerCase();
    const third = !/^(?:i|you|we|they)$|(?:children|s)$/.test(who);
    const first = who === "i";
    const form = word.toLowerCase().replace("’", "'");
    const tail = sentence.slice(match[0].length);
    const past = time || (tail && pastEnd.test(tail) && !/[,;:]|\b(?:i|you|he|she|it|we|they|when|that|because|and|but|since|until)\b/i.test(tail));
    const agreement = third
      ? "“" + subject + "” takes the third-person singular form in the simple present."
      : "Use the present form for “" + subject + "”, not the he/she/it form.";
    const tense = "Use the simple past for a finished time in the past.";
    if(past && /^(?:have|has)$/.test(form)){
      const matchWord=tail.match(/^\s+([a-z]+)\b/i);
      const v=matchWord && verbs.get(matchWord[1].toLowerCase());
      if(v && [v.past,v.participle].includes(matchWord[1].toLowerCase()))
        return match[0].slice(0,-word.length)+change(word+matchWord[0],v.past,tense)+tail.slice(matchWord[0].length);
    }
    let next = form, reason = agreement;
    if (/^(?:am|is|are|was|were)(?:n't)?$/.test(form)) {
      const negative = form.endsWith("n't");
      if (past || /^(?:was|were)/.test(form)) {
        next = third || first ? "was" : "were";
        reason = past ? tense : "Use “" + next + "” with “" + subject + "” in the past.";
      } else {
        next = first ? "am" : third ? "is" : "are";
        reason = "The present form of “be” for “" + subject + "” is “" + next + "”.";
      }
      if (negative) next += next === "am" ? " not" : "n't";
    } else if (/^(?:don't|doesn't|didn't)$/.test(form)) {
      next = past || form === "didn't" ? "didn't" : third ? "doesn't" : "don't";
      if (past) reason = tense;
    } else if (overregularized.has(form)) {
      next = overregularized.get(form).past;
      reason = "This verb has an irregular past tense.";
    } else if (verbs.has(form)) {
      const v = verbs.get(form);
      if (form === v.base || form === v.third) {
        if (past) { next = v.past; reason = tense; }
        else if (form !== v.past || /\bevery (?:day|week|month|year)\b/i.test(tail)) next = third ? v.third : v.base;
      }
    }
    const prefix = match[0].slice(0, -word.length);
    return prefix + (next === form ? word : change(word, next, reason)) + tail;
  }

  function checkAuxiliaries(sentence, change) {
    // Require a recognizable helper and a known verb. Avoid replacing nouns
    // in valid phrases such as "I have work" or "I can paint".
    return sentence.replace(/\b(do|does|did|don['’]t|doesn['’]t|didn['’]t|can|could|will|would|should|must|have|has|had)(\s+(?:not\s+)?)([a-z]+)\b/gi,
      (phrase, helper, gap, word) => {
        const form = word.toLowerCase();
        const v = verbs.get(form) || overregularized.get(form);
        if (!v) return phrase;
        const perfect = /^ha/i.test(helper);
        if (perfect && form !== v.past && !overregularized.has(form)) return phrase;
        const expected = perfect ? v.participle : v.base;
        if (form === expected) return phrase;
        const reason = "Use the " + (perfect ? "past participle" : "base form") + " after “" + helper + "”.";
        return helper + gap + change(word, expected, reason);
      });
  }

  function checkArticles(sentence, change) {
    return sentence.replace(/\b(an?)(\s+)([a-z][a-z-]+)\b/gi, (phrase, article, gap, noun) => {
      const expected = articleFor(noun);
      if (!expected || article.toLowerCase() === expected) return phrase;
      const sound = expected === "a" ? "consonant" : "vowel";
      const replacement = article[0] === "A" ? expected[0].toUpperCase() + expected.slice(1) : expected;
      return change(article, replacement, "“" + noun + "” starts with a " + sound + " sound.") + gap + noun;
    });
  }

  const apostrophes={
    dont:"don’t",doesnt:"doesn’t",didnt:"didn’t",isnt:"isn’t",arent:"aren’t",wasnt:"wasn’t",
    werent:"weren’t",cant:"can’t",couldnt:"couldn’t",shouldnt:"shouldn’t",wouldnt:"wouldn’t",
    havent:"haven’t",hasnt:"hasn’t",hadnt:"hadn’t",im:"I’m",youre:"you’re",theyre:"they’re"
  };
  function checkContractions(sentence,change){
    return sentence.replace(/\b[a-z]+\b/gi,word=>{
      const key=word.toLowerCase();
      if(!Object.hasOwn(apostrophes,key)||word===word.toUpperCase())return word;
      const fixed=apostrophes[key];
      return change(word,word[0]===word[0].toUpperCase()?fixed[0].toUpperCase()+fixed.slice(1):fixed,
        "An apostrophe marks the letters left out of a contraction.");
    });
  }
  function checkQuestion(sentence,change){
    return sentence.replace(/^((?:(?:who|what|when|where|why|how) )?)(do|does|did|could|would|can|will|should|must) (he|she|it|you|i|we|they) ([a-z]+)\b/i,
      (all,opener,helper,who,word)=>{
        const v=verbs.get(word.toLowerCase());
        if(!v)return all;
        const lower=helper.toLowerCase();
        let expected=/^does?$/.test(lower)?(/^(he|she|it)$/i.test(who)?"does":"do"):lower;
        if(lower===expected)expected=helper;
        else {
          if(helper[0]===helper[0].toUpperCase())expected=expected[0].toUpperCase()+expected.slice(1);
          expected=change(helper,expected,"Use “does” with he, she or it and “do” with I, you, we or they.");
        }
        const main=word.toLowerCase()===v.base?word:change(word,v.base,"Use the base verb after “"+expected+"” and the subject.");
        return opener+expected+" "+who+" "+main;
      });
  }
  window.orbitGrammar = function (question,{spoken=false}={}) {
    if (typeof question !== "string" || question.length > 1600) return null;
    const input = question.trim();
    if(/^(?:(?:please|can you|could you|would you) )*(?:(?:fix|correct|check|edit) (?:my |the |this )?(?:english|english grammar|grammar|grammer|sentence|spelling|text)|proofread this|is this(?: sentence)? (?:grammatically )?correct|grammar check)\s*[?.!]*$/i.test(input))
      return "Send me the sentence you want to check. I’ll suggest a correction and explain the rule.";
    const provided = extract(input);
    const explicit = provided !== null;
    const text = (explicit ? provided : input).trim()
      .replace(/^(?:"(.*)"|“(.*)”|'(.*)'|‘(.*)’)$/s, "$1$2$3$4").trim();
    const words = text.match(/\b[a-z]+(?:['’][a-z]+)?\b/gi);
    if (!words || words.length < 2 || /https?:\/\/|[<>{}]/i.test(text)) return null;
    // An ordinary question, command or topic must not take the proofreading route.
    if (!explicit && (/\?|[.!]\s+\S/.test(text) || /\b(?:who|how|what|why|when|where|which)\b/i.test(text) ||
        /^i (?:need|want|would like|have a question)\b/i.test(text) ||
        (!subjectPattern.test(text) && !/^(?:an?|this is|that is|there is)\s/i.test(text)))) return null;

    const edits = new Set();
    let firstRule;
    function change(from, to, reason) {
      firstRule=firstRule||reason;
      edits.add("“" + from + "” → “" + to + "”: " + reason);
      return to;
    }
    const corrected = text.replace(/[^.!?\n]+[.!?]*/g, chunk => {
      let sentence = chunk.trim();
      if (!sentence) return chunk;
      sentence=checkContractions(sentence,change);
      if(explicit){
        sentence=checkQuestion(sentence,change);
        sentence=sentence.replace(/^good (?:moring|mornig|mornign|moning|mrning)\b/i,
          bad=>change(bad,"Good morning","The greeting uses the word “morning.”"));
        sentence=sentence.replace(/\b(your|their|there) (going|coming|reading|doing|studying|working|playing|talking|running|walking)\b(?= (?:to|at|in|on|a|the|my|your|their|home|now|today)\b|[.,?!]|$)/gi,
          (raw,word,verb,pos)=>{
            if(pos>0)return raw;
            const next=/your/i.test(word)?"You’re":"They’re";
            return change(word,next,next+" means “"+(next==="You’re"?"you":"they")+" are.”")+" "+verb;
          });
      }
      sentence = checkVerb(sentence, change);
      sentence = checkAuxiliaries(sentence, change);
      sentence = checkArticles(sentence, change);
      if (explicit || edits.size) {
        sentence = sentence.replace(/\bi\b/g, w => change(w, "I", "Capitalize the pronoun “I”."));
        sentence = sentence.replace(/^[a-z][a-z'-]*/g, w =>
          change(w, w[0].toUpperCase() + w.slice(1), "Capitalize the first word of a sentence."));
        if (subjectPattern.test(sentence) && !/[.!?]$/.test(sentence) && !/[,;:"]$/.test(sentence)) {
          edits.add("End the statement with a period.");
          sentence += ".";
        }
      }
      return chunk.replace(chunk.trim(), () => sentence);
    });
    if(spoken && edits.size && corrected.length<=200)
      return "Try “"+corrected+"” "+(firstRule||"End the statement with a period.");
    if (!edits.size) return explicit
      ? "No clear issue found in the verb forms, articles, capitalization and sentence endings checked. This limited check can miss other errors."
      : null;
    return "Suggested correction: " + corrected + "\n" + Array.from(edits, item => "• " + item).join("\n");
  };
})();
