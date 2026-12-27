// The page supplies the current lesson. No chat history is stored or sent.
// Optional host search hook: fieldWebSearch({topic,subject,grade,lang,signal})
// returns a Promise for {answer,url,title}. Only curriculum metadata is shared.
(() => {
  "use strict";
  let current;
  // Optional self-hosting: set window.newaySearchEndpoint to a same-origin
  // HTTPS route before loading this file. This is idle until Search online.
  if(!window.fieldWebSearch && window.newaySearchEndpoint) {
    try{
      const endpoint=new URL(window.newaySearchEndpoint,location.href);
      if(endpoint.protocol==="https:" && endpoint.origin===location.origin &&
          !endpoint.username&&!endpoint.password){
        window.fieldWebSearch=async ({topic,subject,grade,lang,signal})=>{
          const result=await fetch(endpoint.href,{
            method:"POST",mode:"same-origin",credentials:"omit",redirect:"error",
            headers:{"Content-Type":"application/json"},cache:"no-store",signal,
            body:JSON.stringify({topic,subject,grade,lang})
          });
          if(!result.ok)throw Error("Search unavailable");
          return result.json();
        };
      }
    }catch{} // Files and public static sites keep the direct search link.
  }
  const locale = {
    en: {
      related:"A related exercise in this unit", back:"Back to my lesson", missing:"There isn’t a diagram for this example.",
      heading:"Book AI", close:"Close", thinking:"Thinking", book:"From this lesson", clue:"Start here", answer:"Answer", because:"How it works", hint:"Give me a hint",
      more:"I still don’t understand", example:"Another example", explain:"Explain this", placeholder:"Ask about this lesson…", send:"Ask", grade:"Grade", video:"Watch a lesson", youtube:"Find a lesson on YouTube", web:"Search online", google:"Search Google",
      no:"I couldn’t match that to this unit. Try a key word from the book, or look up the lesson topic.", offline:"Online search is unavailable. Try Google when you’re connected.", external:"Only this public topic is shared when you open a link or search online.", source:"Web source", figure:"Illustration for this lesson", original:"Open the textbook diagram", retry:"Try this first. Then compare your answer.", show:"Show the solution", videoTip:"Watch for this idea in the video, then try the example again.", search:"Topic", look:"Look up this topic", noMore:"Here’s the same problem in smaller steps."
    },
    am: {
      related:"ከዚህ ምዕራፍ ተዛማጅ መልመጃ", back:"ወደ ትምህርቴ ልመለስ", missing:"ለዚህ ምሳሌ ሥዕል የለም።",
      heading:"የመጽሐፍ ረዳት", close:"ዝጋ", thinking:"በማሰብ ላይ", book:"ከዚህ ትምህርት", clue:"እዚህ ይጀምሩ", answer:"መልስ", because:"ማብራሪያ", hint:"ፍንጭ ስጠኝ",
      more:"አሁንም አልገባኝም", example:"ሌላ ምሳሌ", explain:"አብራራልኝ", placeholder:"ስለ ትምህርቱ ይጠይቁ…", send:"ጠይቅ", grade:"ክፍል", video:"ቪዲዮውን ይመልከቱ", youtube:"ትምህርቱን በዩቲዩብ ይፈልጉ", web:"በኢንተርኔት ፈልግ", google:"በጉግል ፈልግ",
      no:"በዚህ ምዕራፍ ውስጥ ተዛማጅ መልስ አላገኘሁም። ከመጽሐፉ ቁልፍ ቃል ይጠቀሙ ወይም ርዕሱን ይፈልጉ።", offline:"አሁን መፈለግ አልተቻለም። ኢንተርኔት ሲኖር ጉግልን ይሞክሩ።", external:"ሊንኩን ሲከፍቱ ወይም ሲፈልጉ የሚላከው የትምህርቱ ርዕስ ብቻ ነው።", source:"የድረ ገጽ ምንጭ", figure:"የትምህርቱ ሥዕላዊ ማብራሪያ", original:"የመጽሐፉን ሥዕል ይክፈቱ", retry:"መጀመሪያ ራስዎ ይሞክሩ። ከዚያ መልስዎን ያወዳድሩ።", show:"መልሱን አሳይ", videoTip:"ቪዲዮውን ሲመለከቱ በዚህ ሐሳብ ላይ ያተኩሩ። ከዚያ ምሳሌውን እንደገና ይሞክሩ።", search:"ርዕስ", look:"ርዕሱን ፈልግ", noMore:"ጥያቄውን ደረጃ በደረጃ እንመልከት።"
    },
    om: {
      related:"Shaakala boqonnaa kana keessaa", back:"Gara barnoota kootti deebi’i", missing:"Fakkeenya kanaaf fakkiin hin jiru.",
      heading:"Gargaaraa kitaabaa", close:"Cufi", thinking:"Yaadaa jira", book:"Barnoota kana keessaa", clue:"Asii jalqabi", answer:"Deebii", because:"Ibsa", hint:"Kallattii naaf kenni",
      more:"Ammas naaf hin galle", example:"Fakkeenya biraa", explain:"Naaf ibsi", placeholder:"Waa’ee barnoota kanaa gaafadhu…", send:"Gaafadhu", grade:"Kutaa", video:"Viidiyoo barnootaa ilaali", youtube:"YouTube irratti barbaadi", web:"Intarneetii irratti barbaadi", google:"Google irratti barbaadi",
      no:"Boqonnaa kana keessatti deebii hin arganne. Jecha ijoo kitaaba keessaa yaali ykn mata duree barbaadi.", offline:"Amma barbaaduun hin danda’amu. Yeroo intarneetii argattu Google yaali.", external:"Yeroo geessituu bantan ykn barbaaddan mata duree qofa ergina.", source:"Madda", figure:"Fakkii barnootaa", original:"Fakkii kitaabaa bani", retry:"Dura ofii keetii yaali. Sana booda deebii kee wal bira qabi.", show:"Deebii agarsiisi", videoTip:"Viidiyoo keessatti yaada kana ilaali. Sana booda irra deebi’ii yaali.", search:"Mata duree", look:"Mata duree barbaadi", noMore:"Gaaffii kana tartiibaan ilaalla."
    }
  };
  const text = v => String(v ?? "").trim();
  const words = v => text(v).normalize("NFKC").toLowerCase().match(/[\p{L}\p{M}\d]+/gu) || [];
  const filler = new Set(words("is an a and or did are be on does that the what which who for how explain about at an in give of to this can you me why it please answer my from as with tell do by define where when show find question have has had did gets ምን ማለት ነው እንዴት ምንድን አብራራልኝ maal akkam naaf ibsi"));
  const keyWords = str => [...new Set(words(str).filter(w=>!filler.has(w)))];
  const linkURL = v => {
    try {
      const u = new URL(v);
      if (u.protocol==="https:" && !u.username && !u.password) return u.href;
    } catch {}
    return "";
  };
  function element(parent,tag,content,cls) {
    const el=document.createElement(tag);
    if(cls) el.className="fai-"+cls;
    if(content!=null) el.textContent=content;
    parent.append(el); return el;
  }
  function button(parent,name,fn,cls="action") {
    const b=element(parent,"button",name,cls);
    b.type="button"; b.onclick=fn; return b;
  }
  function link(parent,title,url) {
    const a=element(parent,"a",title+" ↗","link");
    a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.referrerPolicy="no-referrer";return a;
  }
  const pause = ms => new Promise(done=>setTimeout(done,ms));
  // Compare complete questions before token matching. Repeated letters, signs,
  // powers and number order are meaningful in spelling and maths problems.
  function normalized(s) {
    return text(s).normalize("NFC").replace(/[−–]/g,"-").replace(/[’‘]/g,"'")
      .replace(/[“”]/g,'"').replace(/^[\s]+|[?.!፧።\s]+$/g,"").replace(/\s+/g," ").toLowerCase();
  }
  function baseQuestion(q) {
    return text(q).replace(/^Check this proposed answer: “.*?”\. /,"")
      .replace(/^Complete the answer: /,"").replace(/ Give the correct answer\.$/,"");
  }
  function promptFor(l,lang) {
    const q=text(l?.question);
    if(lang==="en")return q;
    return q.replace(/^Check this proposed answer: “(.*?)”\. /,lang==="am"?"ይህን መልስ ይፈትሹ፦ «$1»። ":"Deebii kana mirkaneessi. “$1”. ")
      .replace(/^Complete the answer: /,lang==="am"?"መልሱን ያሟሉ። ":"Deebii guuti. ")
      .replace(/ Give the correct answer\.$/,lang==="am"?" ትክክለኛውን መልስ ይስጡ።":" Deebii sirrii kenni.");
  }
  function exact(q,lessons,lang) {
    const needle=normalized(q);
    if(!needle)return null;
    const direct=lessons.find(l=>text(l.question)===text(q)||promptFor(l,lang)===text(q));
    if(direct)return direct;
    return lessons.find(l=>normalized(l.question)===needle||normalized(promptFor(l,lang))===needle) || null;
  }
  const mathText=s=>normalized(s).replace(/(\d)\s*[x×]\s*(?=\d)/g,"$1*").replace(/÷/g,"/").replace(/\s+/g,"").replace(/=$/,"");
  function matching(q,lessons) {
    const expr=mathText(q.replace(/^(?:(?:calculate|evaluate|solve|what is)\s+|ደምሩ፦?\s*)/i,""));
    if(/^[-+]?\d+(?:\.\d+)?(?:[-+*/][-+]?\d+(?:\.\d+)?)+$/.test(expr)){
      // Only compare a complete arithmetic exercise. Never match a term in a longer one.
      const found=lessons.filter(l=>mathText(baseQuestion(l.question).replace(/^[^\d+−(\-]+/,""))===expr);
      return found.length && found.every(l=>l.answer===found[0].answer)?{lesson:found[0]}:null;
    }
    if(/[\d+*=<>÷×−²³√]/.test(q))return null;
    if(/\b(?:isn['’]?t|aren['’]?t|not|except|never|false|untrue)\b/i.test(q))return null;
    const keys=tokens(q);
    if(!keys.length || (keys.length===1&&keys[0].length<3))return null;
    const matches=[];
    for(const l of lessons){
      const a=tokens(l.answer), source=tokens(baseQuestion(l.question)), explanation=tokens(l.explanation);
      const all=new Set([...source,...a,...explanation]);
      if(!keys.every(w=>all.has(w)))continue;
      const isConcept=a.length===keys.length&&keys.every((w,i)=>a[i]===w)&&!/[\d]/.test(l.answer);
      if(!isConcept&&keys.length===1&&!source.includes(keys[0]))continue;
      const score=(isConcept?100:0)+keys.filter(w=>a.includes(w)).length*3+keys.filter(w=>source.includes(w)).length;
      if(score>0)matches.push({lesson:l,score,related:!isConcept});
    }
    matches.sort((a,b)=>b.score-a.score);
    const first=matches[0];
    if(!first||matches.some(m=>m.score===first.score&&m.lesson.answer!==first.lesson.answer))return null;
    return first;
  }

  // A subject may have lessons without a local reading extract. Avoid 404s.
  const localBooks = new Set(["g1-english", "g1-environmental-science", "g10-biology", "g10-chemistry", "g10-citizenship-education", "g10-economics", "g10-english", "g10-geography", "g10-health-and-physical-education", "g10-history", "g10-information-technology", "g10-mathematics", "g10-physics", "g11-agriculture", "g11-biology", "g11-chemistry", "g11-economics", "g11-geography", "g11-history", "g11-information-technology", "g11-mathematics", "g11-physics", "g12-agriculture", "g12-chemistry", "g12-economics", "g12-english", "g12-geography", "g12-history", "g12-information-technology", "g12-mathematics", "g12-physics", "g2-english", "g2-environmental-science", "g3-english", "g3-environmental-science", "g4-amharic", "g4-english", "g4-environmental-science", "g4-performing-and-visual-arts", "g5-english", "g5-environmental-science", "g5-mathematics", "g6-english", "g6-environmental-science", "g7-afaan-oromo", "g7-career-and-technical-education", "g7-citizenship-education", "g7-english", "g7-general-science", "g7-health-and-physical-education", "g7-information-technology", "g7-mathematics", "g7-performing-and-visual-arts", "g7-social-studies", "g8-english", "g8-general-science", "g8-information-technology", "g8-mathematics", "g8-social-studies", "g9-afaan-oromo", "g9-amharic", "g9-biology", "g9-chemistry", "g9-citizenship-education", "g9-economics", "g9-english", "g9-geography", "g9-health-and-physical-education", "g9-history", "g9-information-technology", "g9-mathematics", "g9-physics"]);
  // Several PDFs lost their unit breaks during text extraction. Use only
  // page intervals confirmed by the unit headings in those editions.
  const checkedRanges = {
    "g9-chemistry":[[9,22],[27,50],[60,110],[118,142],[150,165]],
    "g9-geography":[[16,38],[44,57],[64,86],[90,122],[126,150],[158,180],[184,196],[200,230]],
    "g4-environmental-science":[[11,43],[47,83],[87,111],[121,161],[163,185]]
  };
  // A translated search term must still match the current lesson or a
  // verified passage. These are aliases only, never a separate answer key.
  const termsAm={
    "map key":"የካርታ ቁልፍ","map legend":"የካርታ ቁልፍ","map scale":"የካርታ ስኬል",
    "relative location":"አንጻራዊ አቀማመጥ","compass":"ኮምፓስ","south":"ደቡብ",
    "physical change":"ፊዚካላዊ ለውጥ","lungs":"ሳንባዎች","climate":"የአየር ንብረት",
    "composting":"ኮምፖስት ማዘጋጀት","recycling":"መልሶ ማቀነባበር",
    "agriculture":"ግብርና","culture":"ባህል","heritage":"ቅርስ","direction":"አቅጣጫ",
    "verb":"ግስ","noun":"ስም","adjective":"ቅጽል","past tense":"ያለፈ ጊዜ",
    "riddle":"እንቆቅልሽ","dialogue":"ውይይት","repetition":"ድግግሞሽ","feedback":"ግብረ መልስ"
  };
  function topicQuery(s,lang,lessons) {
    const raw=normalized(s).replace(/^(?:can you |could you |please )?(?:explain |tell me about |what is |what's |what are |define |what does )?(?:a |an |the )?/i,"")
      .replace(/ (?:mean|please|in simple words|in amharic|ምንድነው|ምንድን ነው|ምን ማለት ነው|ማለት ምንድነው|ማለት ምንድን ነው)$/i,"");
    if(lang==="am"&&Object.hasOwn(termsAm,raw))return termsAm[raw];
    // Recognize plural forms only if the exact singular occurs in this unit.
    const same=lessons.find(l=>/^[a-z ]{3,}$/i.test(l.answer)&&normalized(l.answer)+"s"===raw);
    return same?.answer || raw || s;
  }
  // Page anchors are for the bundled source editions. A schematic can
  // supplement the original, but is always labelled as an illustration.
  const sourceFigures={
    "g4-environmental-science:1":[[/ካርታ/,16,"1.5"]],
    "g9-chemistry:3":[[/^electron$/i,93,"3.24"]],
    "g9-physics:6":[[/longitudinal wave/i,138,"6.8"],[/superposition/i,145,"6.12"]]
  };
  function figureSource(ctx,l) {
    if(ctx.extra||ctx.supplemental||ctx.supplement)return;
    const pdf=linkURL(ctx.pdfUrl);
    const row=sourceFigures[ctx.bookId+":"+Number(ctx.unitNumber)]?.find(([rx])=>rx.test(l.answer));
    if(!pdf||!row||ctx.pages&&(row[1]<ctx.pages[0]||row[1]>ctx.pages[1]))return;
    return {href:pdf.split("#")[0]+"#page="+row[1],id:row[2]};
  }
  const lessonClips={
    "g1-mathematics:3":"4DNPvkxe-y4",
    "g1-mathematics:4":"tbWIzE9lBCM",
    "g1-mathematics:6":"tbWIzE9lBCM",
    "g2-mathematics:2":"tbWIzE9lBCM",
    "g3-mathematics:2":"9d98gCr82pM",
    "g5-mathematics:6":"KlxiHwbsMtE",
    "g6-mathematics:6":"KlxiHwbsMtE",
    "g7-mathematics:1":"xwK--rNDI9E",
    "g7-mathematics:7":"qpbaglogObM",
    "g10-mathematics:1":"pJjcqlGUPg4",
    "g11-mathematics:1":"pJjcqlGUPg4",
    "g11-mathematics:7":"qpbaglogObM",
    "g12-mathematics:3":"qpbaglogObM",
    "g10-physics:4":"F_vLWkkOETI",
    "g1-mathematics:1":"AkxGFi-RkqE",
    "g8-mathematics:1":"QBl2LPRL9DE",
    "g9-biology:3":"upxXjoKi1Ns",
    "g9-biology:6":"UlfUhR2cuYI",
    "g9-chemistry:3":"dCuPgXuaChM",
    "g9-geography:1":"waZv8vMhI04",
    "g9-physics:6":"hsyY3drRtjQ"
  };
  function lessonClip(ctx,l) {
    const key=ctx.bookId+":"+Number(ctx.unitNumber), concept=text(l?.answer);
    let id=l && lessonClips[key];
    if(ctx.videoId&&/^[A-Za-z0-9_-]{11}$/.test(ctx.videoId))id=ctx.videoId;
    if(l && /^(A walk is .*east.*north|Right triangle legs|Opposite = .*adjacent = |Find magnitude of )/.test(l.question))id="GyYH2LMs4bk";
    if(key==="g9-biology:1" && /variable|hypothesis|control group/i.test(concept))id="x6ESiSrWvv8";
    if(key==="g9-physics:5" && /inclined plane/i.test(concept))id="XDZ24_KXVEE";
    return id?"https://www.youtube.com/watch?v="+id:"";
  }
  const sourceLabel={en:"Textbook · PDF p. ",am:"የተማሪ መጽሐፍ · የፒዲኤፍ ገጽ ",om:"Kitaaba barataa · fuula PDF "};
  const ignore=new Set(words("students student textbook exercise lesson learning introduction reading grade unit explain describe use question answers what means complete correct statement read write choose following missing word true false from explain place term definition called result activities example identify find describe demonstrate does when there point explain after where know using into also things section think many chapter how text PDF page number የትኛው የትኛውን የሚከተሉት ስንት እንደ ነው ሲሆን ውስጥ መሠረት ይሆናል ነዎት ናቸው kan akka keessaa irratti"));
  const tokens=v=>keyWords(v).filter(k=>k.length>1 && /\p{L}/u.test(k) && !ignore.has(k));
  async function unitText(ctx,lang) {
    const id=text(ctx.bookId), unit=Number(ctx.unitNumber), range=ctx.pages;
    if(ctx.extra||ctx.supplement||ctx.supplemental||/-supplement\b/i.test(ctx.id)||
      !/^g\d{1,2}-[a-z0-9-]+$/.test(id)||!id.startsWith("g"+Number(ctx.grade)+"-")||
      !Number.isInteger(unit)||unit<1||!window.NewayReader)return [];
    if((lang==="om")!==id.includes("afaan-oromo") || (lang!=="am"&&id.endsWith("-amharic")))return [];
    const book=window.NEWAY_BOOKS?.find?.(entry=>entry.id===id);
    if(!localBooks.has(id) || !book || book.subject!==ctx.subject || Number(book.grade)!==Number(ctx.grade))return [];
    const bounds=checkedRanges[id]?.[unit-1];
    if(checkedRanges[id]&&!bounds)return [];
    const pages=Array.isArray(range)&&range.length===2&&range.every(Number.isInteger)&&range[0]>0&&range[1]>=range[0];
    if(range!=null&&!pages)return [];
    try {
      const rows=await window.NewayReader.load("read/"+id), candidates=[];
      if(!Array.isArray(rows))return [];
      const skip=new Set(rows.filter(row=>Array.isArray(row)&&/true.{0,45}false|false.{0,45}true|choose the (best|correct)|review questions|fill in the blanks|exercise \d/i.test(row[2])).map(row=>row[0]));
      for(const row of rows){
        if(!Array.isArray(row))continue;
        const [page,n,raw]=row;
        if(!Number.isInteger(page)||page<1||skip.has(page)||typeof raw!=="string")continue;
        if(bounds ? page<bounds[0]||page>bounds[1] : n!==unit&&!(n===0&&pages))continue;
        if(id==="g9-biology" && unit===4 && page>=112)continue;
        if(pages&&(page<range[0]||page>range[1]))continue;
        const body=raw.replace(/\s+/g," ").trim().replace(/(፡፡|።)\s*\d+\.$/,"$1");
        if(body.length<22||body.length>275||/[?፧_<>\uFFFD\uE000-\uF8FF]|https?:|@|\b(?:activities|exercise|answer|choose|grade \d|unit \d|gilgaala|gaaffiiwwan|textbook)\b|መልመጃ|ጥያቄ/i.test(body))continue;
        if(/^(?:write|list|name|read|describe|explain|identify|compare|study|discuss|calculate|match|complete|select|fill|draw|find|give|what|how|which|why|who)\b/i.test(body))continue;
        if(lang==="am" && /(?:ዘርዝሩ|ተወያዩ|መመሪያ|ተግባር|ፍተሻ|ምዕራፍ|አቅርቡ|የትኛው|አስረዱ)/.test(body))continue;
        if(lang==="am" ? (body.match(/[\u1200-\u135a]/g)||[]).length<8 : /[\u1200-\u135a]/.test(body))continue;
        candidates.push({body,page,terms:new Set(tokens(body))});
      }
      return candidates;
    } catch{return []}
  }
  function chooseText(rows,l,q) {
    const query=tokens(q),answer=tokens(l?.answer),context=tokens([l?.question,l?.explanation,l?.hint].join(" "));
    if(!l&&/\b(?:isn['’]?t|aren['’]?t|not|except|never|false|untrue)\b/i.test(q))return null;
    if(!rows.length || (!l&&(!query.length||/[\d+*=<>÷×−²³√]/.test(q))))return null;
    const statedPage=Number(text(l?.explanation).match(/PDF\s*p\.\s*(\d+)/i)?.[1]);
    let best=null,rank=0;
    for(const item of rows){
      const count=list=>list.filter(w=>item.terms.has(w)).length;
      const a=count(answer),c=count(context),k=count(query);
      if(!l && (k!==query.length||query.length===1&&query[0].length<3))continue;
      if(l && !(a>0&&a===answer.length&&(c>=1||answer.length>1) || c>=Math.max(3,Math.ceil(context.length*.50))))continue;
      if(l && statedPage && item.page!==statedPage)continue;
      if(text(l?.explanation).includes(item.body))continue;
      const topicFirst=query.length&&tokens(item.body)[0]===query[0];
      const score=a*5+c+k*3+(statedPage===item.page?5:0)+(topicFirst?2:0)+(/\b(is|are|means|refers to)\b|ማለት|ነው/i.test(item.body)?1:0);
      if(score>rank){best=item;rank=score}
    }
    return best;
  }

  window.fieldAI = function fieldAI(ctx) {
    if(!ctx)return;
    current?.close();
    const subject=text(ctx.subject), topic=text(ctx.topic)||text(ctx.unit)||subject;
    const bookLanguage=window.NEWAY_BOOKS?.find(b=>b.id===ctx.bookId)?.language;
    const lang=ctx.practiceEnglish?"en":/amharic|አማርኛ/i.test(subject)?"am":/afaan|oromo/i.test(subject)?"om":
      /[\u1200-\u137f]/.test([ctx.lesson?.question,ctx.lesson?.explanation,ctx.unit].join(" "))||/amharic/i.test(bookLanguage)||/^(?:am|amharic)$/i.test(ctx.lang)?"am":(Object.hasOwn(locale,ctx.lang)?ctx.lang:"en");
    const t=locale[lang], grade=Number(ctx.grade)||1;
    const lessons=[ctx.lesson,...(ctx.unitLessons||[])].filter((v,i,a)=>v?.question && a.findIndex(k=>k?.question===v.question)===i);
    // Never send a student's typed question, a note, or any identifying text.
    const safeTerm=s=>/@|https?:|[+]?\d[\d ()-]{7,}\d|\b(?:my address|my name|password|phone number|i live|my email)\b/i.test(s)?"":s.slice(0,200);
    const publicSubject=safeTerm(subject),publicName=safeTerm(topic);
    const publicTopic=[publicSubject,publicName].filter((s,i,a)=>s&&a.indexOf(s)===i).join(" · ");
    const searchTerms=["Ethiopia",t.grade,grade,publicTopic,lang==="am"?"አማርኛ":lang==="om"?"Afaan Oromoo":""].join(" ").trim();
    const google="https://www.google.com/search?safe=active&q="+encodeURIComponent(searchTerms);
    const youtube=l=>{
      const term=safeTerm(text(l?.answer));
      // Avoid sending the full question or a student's message to YouTube.
      const target=term&&term.length<42&&/\p{L}/u.test(term)&&!/[\d]/.test(term)?term:"";
      const title=publicName.split(" · ")[0];
      const lookup=[t.grade,grade,publicSubject,title,target,lang==="am"?"አማርኛ":lang==="om"?"Afaan Oromoo":"Ethiopia"].filter(Boolean);
      return "https://www.youtube.com/results?search_query="+encodeURIComponent(lookup.join(" "));
    };
    const visualSubject=/math|science|physics|chemistry|biology|geography|agriculture|health|physical education|technology|art|economics|ሒሳብ|ሂሳብ|ሳይንስ/i.test(subject);
    const plates=window.NewayPlates;
    let currentPlate=null;
    const reading=unitText(ctx,lang);
    let active=lessons[0], busy=false, controller;
    const dialog=element(document.body,"dialog",null,"box");
    current=dialog; dialog.lang=lang;dialog.setAttribute("aria-label",t.heading);
    const pageAbort=new AbortController();
    dialog.onclose=()=>{window.NewayExtras?.stop();pageAbort.abort();controller?.abort();dialog.remove();if(current===dialog)current=null};
    const shell=element(dialog,"div",null,"shell"),head=element(shell,"div",null,"head");
    const meta=element(head,"div");element(meta,"strong",t.heading,"title");
    element(meta,"div",[t.grade+" "+grade,subject,text(ctx.unit)].filter(Boolean).join(" · "),"meta");
    if(window.NewayExtras) {
      const settings=button(head,lang==="am"?"ድምፅ":"AI & voice",()=>window.NewayExtras.open());
      settings.className="nl-entry";settings.title="Voice and optional local AI";
    }
    button(head,"×",()=>dialog.close(),"close").setAttribute("aria-label",t.close);
    const log=element(shell,"div",null,"log");log.setAttribute("role","log");log.setAttribute("aria-live","polite");
    const panel=element(shell,"div",null,"panel");
    const actions=element(panel,"div",null,"actions");
    const photoUI=window.NewayPhoto?.buttons(panel,{lang,context:ctx,limit:400,
      accept({text:value}){
        const next=[input.value.trim(),value.trim()].filter(Boolean).join(" ").replace(/\s+/g," ");
        if(next.length>input.maxLength)return "Crop to one short question, or shorten the text.";
        input.value=next;
        input.focus();
      }});
    const form=element(panel,"form",null,"form");
    const input=element(form,"input");input.enterKeyHint="send";input.maxLength=400;input.placeholder=t.placeholder;input.setAttribute("aria-label",t.placeholder);input.autocomplete="off";
    const send=element(form,"button",t.send,"send");send.type="submit";
    window.NewayMic?.attach(photoUI,input,()=>({...ctx,lang}),{blocked:()=>busy});
    const scroll=()=>{log.scrollTop=log.scrollHeight};
    function note(el,title,body) {
      if(!text(body))return;
      element(el,"strong",title,"label");element(el,"p",text(body));
    }
    function illustrate(el,l) {
      if(!visualSubject||plates?.language(subject))return false;
      const figureKey=l?.plate||plates?.topic(l?.question,ctx);
      if(figureKey&&plates?.show(el,figureKey,{...ctx,lang},l))return true;
      const first=l===lessons[0],exact=linkURL(l.diagram || (first?ctx.diagram:null));
      const original=exact?null:figureSource(ctx,l);
      let svg=text(l.visual)||(first?text(ctx.visual):"");
      if(!svg && typeof window.conceptIllustration==="function"){
        try{svg=text(window.conceptIllustration({id:ctx.bookId,grade,subject},{number:Number(ctx.unitNumber)},l))}catch{}
      }
      if(!exact&&!original&&!/^<svg[\s>]/i.test(svg))return;
      const fig=element(el,"figure",null,"figure");
      if(original)link(fig,t.original+" · "+original.id,original.href);
      if(exact){
        link(fig,t.original,exact);
        if(!/\.(?:png|jpe?g|webp|svg|gif)(?:$|[?#])/i.test(exact))return true;
        // Never contact a third-party image server until explicitly requested.
        const load=button(fig,t.figure,()=>{
          load.remove(); const img=element(fig,"img");img.alt=t.original;img.referrerPolicy="no-referrer";
          img.onerror=()=>img.remove();img.src=exact;
        });
      } else if(/^<svg[\s>]/i.test(svg)) {
        const img=element(fig,"img");img.alt=text(l.explanation)||promptFor(l,lang);
        img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg.replace(/^<svg(?![^>]*xmlns=)/i,'<svg xmlns="http://www.w3.org/2000/svg"'));
        const caption=element(fig,"figcaption",t.figure);
        img.onerror=()=>{if(original){caption.remove();img.remove()}else fig.remove()};
      }
      return true;
    }
    function lookup(el) {
      if(ctx.unit)element(el,"small",t.grade+" "+grade+" · "+subject+" · "+ctx.unit,"privacy");
      note(el,t.search,searchTerms);
      element(el,"small",t.external,"privacy");
      const links=element(el,"div",null,"links");
      if(typeof window.fieldWebSearch==="function")button(links,t.web,()=>respond("web",t.web));
      link(links,t.google,currentPlate?"https://www.google.com/search?safe=active&q="+encodeURIComponent(plates.title(currentPlate)+" Grade "+grade):google);
    }
    async function online(el) {
      const abort=new AbortController();controller=abort;
      let timer;
      try{
        const result=await Promise.race([
          window.fieldWebSearch({topic:plates?.title(currentPlate)||publicName,subject:publicSubject,grade,lang,signal:abort.signal}),
          new Promise((_,reject)=>{timer=setTimeout(()=>{abort.abort();reject(Error("timeout"))},8500)})
        ]);
        const url=linkURL(result?.url);
        if(!url||!text(result?.answer))throw Error("source missing");
        note(el,t.source,text(result.answer).slice(0,1800));
        link(el,text(result.title)||new URL(url).hostname,url);
      } catch {
        element(el,"p",t.offline);link(el,t.google,google);
      } finally {clearTimeout(timer)}
    }
    function quote(el,item) {
      const label=sourceLabel[lang]+item.page,url=linkURL(ctx.pdfUrl);
      const box=element(el,"div",null,"figure");
      element(box,"p",item.body);
      if(url)link(box,label,url.split("#")[0]+"#page="+item.page);
      else element(box,"small",label,"privacy");
    }
    function present(el,l,kind,excerpt) {
      if(kind==="more"){
        let url;
        try{url=plates?.clip(l?.plate||currentPlate||plates.topic(l?.question,ctx))||lessonClip(ctx,l)||linkURL(window.fieldVideo?.(publicSubject,publicName))}catch{}
        link(el,url?t.video:t.youtube,url||youtube(l));
        element(el,"p",t.videoTip);
      }
      if(!l){
        if(excerpt)quote(el,excerpt);
        else if(kind!=="more"){element(el,"p",t.no);lookup(el)}
        return;
      }
      const prompt=promptFor(l,lang);
      if(l.applied)element(el,"strong",l.applied,"label");
      if(kind==="example")element(el,"p",t.retry);
      note(el,kind==="related"?t.related:t.book,prompt);
      if(kind==="example" || kind==="related")return;
      if(kind==="hint"){
        note(el,t.clue,l.hint||l.explanation);
        return;
      }
      if(l.hint!==l.explanation)note(el,t.clue,l.hint);
      const restored=prompt.replace(/_{3,}/,()=>text(l.answer));
      const solution=restored===prompt?text(l.answer):restored;
      note(el,t.answer,solution);
      // A restored reading sentence often duplicates the entire PDF solution.
      // Keep its page reference without repeating the sentence.
      const page=text(l.explanation).match(/^(?:PDF\s*p\.\s*|ገጽ\s*)(\d+)\s*·\s*(.+)$/i);
      if(page && normalized(page[2])===normalized(solution)){
        const n=Number(page[1]), url=linkURL(ctx.pdfUrl), title=sourceLabel[lang]+n;
        if(url && !ctx.extra)link(el,title,url.split("#")[0]+"#page="+n);
        else element(el,"small",title,"privacy");
      }else if(text(l.explanation)!==solution)note(el,t.because,l.explanation);
      if(!illustrate(el,l)&&kind==="diagram")element(el,"p",t.missing);
      if(excerpt)quote(el,excerpt);
    }
    function tools(kind) {
      actions.replaceChildren();
      if(active) {
        if(["example","hint","related"].includes(kind))button(actions,t.show,()=>respond("solution",t.show));
        if(kind!=="hint"&&active.hint)button(actions,t.hint,()=>respond("hint",t.hint));
        if(lessons.length>1)button(actions,t.example,()=>respond("example",t.example));
      }
      if(lessons[0]&&active!==lessons[0])button(actions,t.back,()=>respond("back",t.back));
      button(actions,t.more,()=>respond("more",t.more));
      if(kind!=="lookup"&&kind!=="web")button(actions,t.look,()=>respond("lookup",t.look));
    }
    const confusion=/(?:\b(?:still|don[’']?t|do not|didn[’']?t|not|can[’']?t|cannot)\b.{0,20}(?:understand|get it|clear|follow)|\b(?:i(?:’m|'m| am)? )?(?:confused|lost)\b|\b(?:this|that|it)(?:’s|'s| is) confusing\b|አልገባኝም|አልተረዳሁም|hin galle|hin hubanne|አልገባኝ|ግልጽ አይደለም|በድጋሚ አስረዳኝ|still unclear|not making sense|doesn[’\x27]?t make sense|don[’\x27]?t get (?:this|that)|explain (?:it |this )?(?:more simply|in simpler words))/i;
    const commands=[
      ["more",/^(?:(?:(?:can you )?(?:show|give|find|send|play)(?: me)? )?(?:a |the )?(?:(?:topic|lesson|explanation) )?(?:video|youtube(?: video)?)(?: on (?:this|it))?|ቪዲዮ(?: አሳየኝ)?|viidiyoo|explain again|explain it again|simpler please)$/i],
      ["diagram",/^(?:(?:(?:can you )?(?:show|give|draw)(?: me)? )?(?:a |the )?(?:picture|image|diagram|illustration)|ሥዕል|ስዕል|fakkii)$/i],
      ["example",/^(?:(?:give me |show me )?(?:an? |another |one more )?example|ሌላ ምሳሌ|fakkeenya biraa)$/i],
      ["hint",/^(?:hint|give me a hint|a hint|ፍንጭ(?: ስጠኝ)?|mala|kallattii naaf kenni)$/i],
      ["solution",/^(?:why|how|explain(?: this| it| the answer)?|solution|answer|(?:what is|show me|give me) the (?:answer|solution)|እንዴት|ለምን|አብራራልኝ|መልሱን አሳይ|naaf ibsi|deebii agarsiisi)$/i]
    ];
    async function respond(kind,query) {
      if(busy||!dialog.open)return;
      window.NewayExtras?.stop();
      busy=true;send.disabled=true;actions.replaceChildren();
      if(query)element(log,"div",query,"student");
      const status=element(log,"div",null,"thinking");status.setAttribute("role","status");element(status,"span",t.thinking);
      for(let i=0;i<3;i++)element(status,"i","·");
      scroll();
      const el=document.createElement("div");el.className="fai-reply";
      try {
        let picked=active, searchQuery=query;
        if(kind==="question"){
          const direct=exact(query,lessons,lang);
          const phrase=normalized(query).replace(/^please /,"").replace(/[, ]+please$/,"");
          const plate=plates?.topic(query,ctx);
          if(!confusion.test(phrase)&&!commands.some(([,test])=>test.test(phrase)))currentPlate=plate;
          const applied=!direct&&(ctx.applyLesson?.(query)||plates?.matched(plate,ctx));
          if(direct)picked=direct;
          else if(applied)picked=applied;
          else if(confusion.test(phrase))kind="more";
          else{
            const command=commands.find(([,test])=>test.test(phrase));
            if(command)kind=command[0];
            else{
              searchQuery=topicQuery(query,lang,lessons);
              const best=matching(searchQuery,lessons);
              picked=best?.lesson || null;
              if(best?.related)kind="related";
              if(plate&&plates?.topic(picked?.question,ctx)!==plate){kind="question";picked=null}
            }
          }
        }
        if(kind==="back"||kind==="example")currentPlate=null;
        if(kind==="back")picked=lessons[0];
        if(kind==="example"){
          // Some decks wrap the same problem in two extra instructions.
          // Give the learner a different problem whenever one is available.
          const i=lessons.indexOf(active);
          picked=[...lessons.slice(i+1),...lessons.slice(0,i+1)]
            .find(l=>baseQuestion(l.question)!==baseQuestion(active?.question)) || active;
        }
        const operation=kind==="web"?online(el):Promise.resolve();
        const [rows]=await Promise.all([reading,operation,pause(520+Math.min(380,text(picked?.question).length*2))]);
        if(!dialog.open)return;
        let excerpt=chooseText(rows,picked,kind==="question"||kind==="related"?searchQuery:"");
        if(kind==="related"){
          const closer=chooseText(rows,null,searchQuery);
          if(closer){excerpt=closer;picked=null;kind="question"}
        }
        if(picked?.plate)excerpt=null;
        active=picked;
        if(kind==="question"&&!picked&&!excerpt&&typeof window.fieldWebSearch==="function"&&window.newayAutomaticSearch===true)await online(el);
        else if(kind==="lookup")lookup(el);
        else if(kind==="question"&&!picked&&!excerpt&&window.NewayGemma?.ready&&!ctx.bookOnly) {
          const detail=await window.NewayExtras.backup(query,
            "Grade "+grade+", "+publicTopic+". Use "+({en:"English",am:"Amharic",om:"Afaan Oromoo"})[lang]+".",pageAbort.signal);
          if(!dialog.open)return;
          if(detail) {
            note(el,window.NewayGemma.label+" · Check with your book",detail);
            lookup(el);
          } else present(el,picked,kind,excerpt);
        }
        else if(kind!=="web")present(el,picked,kind,excerpt);
        // Unmatched topics stay separate from answers attributed to the chosen unit.
        if(currentPlate&&!picked&&kind!=="lookup"&&kind!=="web"){
          if(!excerpt)element(el,"strong",lang==="am"?"ተዛማጅ ሥዕል":"Related study illustration","label");
          plates.show(el,currentPlate,{...ctx,lang},null);
        }
      } catch {
        el.replaceChildren();
        element(el,"p",t.no);lookup(el);
      } finally {
        busy=false;send.disabled=false;
        if(dialog.open){
          if(window.NewayExtras){
            const readout=Array.from(el.querySelectorAll("p,blockquote")).map(n=>n.textContent).join(". ")||el.textContent;
            if(readout.trim())window.NewayExtras.reader(el,readout,lang);
          }
          status.replaceWith(el);tools(kind);
          while(log.children.length>25)log.firstElementChild.remove();
          log.scrollTop+=el.getBoundingClientRect().top-log.getBoundingClientRect().top-12;
        }
      }
    }
    form.onsubmit=e=>{e.preventDefault();const q=input.value.trim();if(!q||busy)return;input.value="";respond("question",q)};
    dialog.showModal();respond(ctx.practiceEnglish?"hint":"explain");
  };
})();
