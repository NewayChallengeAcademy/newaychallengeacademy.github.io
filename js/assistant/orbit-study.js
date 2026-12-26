// These local tools are always labelled separately from model-generated chat.
(() => {
  const clean = s => s.trim().toLowerCase().replace(/’/g,"'").replace(/\s+/g," ")
    .replace(/^(?:(?:okay|hi|hey|hello|orbit|please|can you|could you|would you|tell me|i want to know)\b[\s,!.:]+)+/,"")
    .replace(/[?.!, ]+$/,"").replace(/ please$/,"").trim();

  // A clock reading requires evidence of a request for "now". The bare
  // question "What is time?" asks for a concept just like "What is energy?".
  window.orbitClock = (question, now = new Date()) => {
    const q = clean(question);
    const time = /^(?:what time (?:is it|is it now|is it right now|is it currently|is it today)|(?:what(?:'s| is) |give me |show me )?(?:(?:the |(?:the )?(?:current|local) )time|time (?:now|right now))(?: (?:now|right now))?|time check|current time|what time)$/.test(q);
    const date = /^(?:what(?:'s| is) (?:the |today's |the current )?date(?: today| now)?|what day is (?:today|it)(?: today)?|today's date|what date is it|what is today)$/.test(q);
    if (!time && !date) return;
    return {tool:"Device clock", answer:new Intl.DateTimeFormat("en-GB",
      time ? {timeStyle:"short"} : {dateStyle:"full"}).format(now)};
  };

  function topicOf(query) {
    const q = clean(query).replace(/\b(?:for |at )?grade\s*(?:1[0-2]|[1-9])\b/g,"")
      .replace(/\s+(?:in (?:simple (?:words|terms)|physics|science|biology|chemistry|english|maths?|mathematics|geography)|as a concept|with an? example|and give (?:me )?an? example)$/,"").trim();
    const patterns = [
      /^what (?:does|do|is) (.+?) (?:mean|means|stand for)$/,
      /^(?:what (?:do you mean|is meant) by|what(?:'s| is) (?:the )?(?:definition|meaning) of|(?:give me |give )?(?:the )?(?:definition|meaning) of|define|what exactly is|what(?:'s| is| are))\s+(.+)$/,
      /^(.+?) (?:meaning|definition)$/,
      /^explain (?:the )?(?:meaning of )?(.+)$/,
    ];
    for (const pattern of patterns) {
      const found = q.match(pattern);
      if (!found) continue;
      const term = found[1].replace(/^(?:the |a |an |word |term )+/,"").replace(/["“”‘']/g,"").trim();
      if (/^(?:the )?(?:difference|differences|function|importance|purpose|causes?|uses?|role|types?|examples?|parts?|effects?|properties|kinds?) (?:of|between)\b/.test(term)) return;
      if (term.length <= 64 && /^[a-z][a-z -]*$/.test(term))
        return {term, strict: !q.startsWith("explain ")};
    }
    if (/^[a-z]+(?:[- ][a-z]+){0,2}$/.test(q)) return {term:q,strict:false};
  }

  const minutes = (h,m) => Number(h)*60 + Number(m);
  const stamp = m => String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
  function elapsed(from,to) {
    const n = to-from;
    return stamp(from)+" to "+stamp(to)+" lasts "+n+(n===1?" minute":" minutes")+
      ". That’s "+n+" × 60 = "+(n*60).toLocaleString("en-US")+" seconds.";
  }
  function interval(q) {
    const m = q.match(/^(?:(?:(?:how much time|how long|how many minutes|time|duration|elapsed time)(?: is (?:it|there))? )?(?:between |from )?)([01]?\d|2[0-3]):([0-5]\d) (?:to|and|until|-) ([01]?\d|2[0-3]):([0-5]\d)$/);
    if (!m) return;
    const start=minutes(m[1],m[2]), end=minutes(m[3],m[4]);
    if (end>start) return {tool:"Elapsed time",answer:elapsed(start,end)};
  }
  function exampleFor(unit,grade) {
    const n = grade <= 5 ? 2 : grade <= 8 ? 5 : 15;
    switch (unit) {
      case "s": return elapsed(9*60,9*60+n);
      case "m": return n+" metres = "+n+" × 100 = "+n*100+" centimetres.";
      case "kg": return n+" kilograms = "+n+" × 1,000 = "+(n*1000).toLocaleString("en-US")+" grams.";
      case "m/s": return "Covering "+(n*4)+" metres in "+n+" seconds gives an average speed of "+(n*4)+" ÷ "+n+" = 4 m/s.";
      case "N": return "Near Earth’s surface, a "+n+" kg object weighs about "+n+" × 9.8 = "+Number((n*9.8).toFixed(1))+" N.";
      case "J": return "Push with "+n+" N for 2 metres in the direction of motion. The work done is "+n+" × 2 = "+(n*2)+" J.";
      case "kg/m³": return "A "+(2*n)+" kg object with a volume of 2 m³ has a density of "+(2*n)+" ÷ 2 = "+n+" kg/m³.";
      default: return "";
    }
  }

  window.orbitStudy = async function(question,context,connection,signal) {
    signal.throwIfAborted();
    const query = question.trim();
    const reading = window.orbitClock(query) || interval(clean(query));
    if (reading) return reading;
    const math = window.orbitCalculate?.(query);
    if (math) return {tool:"Calculator",answer:math};
    const grammar = window.orbitGrammar?.(query);
    if (grammar) return {tool:"Grammar check",answer:grammar};

    const requested = topicOf(query);
    if (requested) {
      const concept = await window.orbitDefinition(requested.term,context);
      signal.throwIfAborted();
      if (concept) {
        const {text,si,title,url} = concept;
        const lines = [text];
        if (si) {
          const [name,symbol]=si;
          lines.push("The standard unit is the "+name+" ("+symbol+").");
          const example=exampleFor(symbol,context.grade);
          if (example) lines.push("\nExample: "+example);
        }
        return {tool:"Textbook definition",answer:lines.join(" ").replace(" \n","\n"),sources:[{title,url}]};
      }
    }
    // Do not turn an unanswered definition into a collection of keywords.
    // Deliberate book searches and questions about dates still use excerpts.
    const clue = query.match(/(?:\bCorrect answer:|\bAnswer:)\s*([^\n]+)$/i);
    const topic = clue && !/^[\d.\s+-]+$/.test(clue[1]) ? clue[1] : query;
    const hits = requested?.strict ? [] : await window.orbitBooks(topic,context);
    signal.throwIfAborted();
    if (hits.length) {
      const matches = hits.slice(0,2);
      return {
        tool:"Book & practice search",
        answer:matches.map((hit,i) => (matches.length>1 ? "["+(i+1)+"] " : "")+hit.text).join("\n\n"),
        sources:matches.map((hit,i)=>({title:(matches.length>1 ? "["+(i+1)+"] " : "")+hit.title,url:hit.url}))
      };
    }
    const reason = connection?.code==="SIGN_IN_REQUIRED" ? " Sign in to use the school’s online AI if it’s enabled for your school." : "";
    const message = "I don’t have a reliable local answer for that yet. Try naming the topic, or send a sentence starting with “Check grammar”.";
    throw Object.assign(new Error(message+reason),{code:"NO_STUDY_MATCH"});
  };
})();
