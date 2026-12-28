// Match the question on the device. Only the catalogue and one grade file are requested.
// The explanations are written for the school. They are not model-generated at runtime.
(() => {
  'use strict';
  const copy = {
    en:['Study guide','Example','Quick check','Type “show answer” when you’re ready.','Type “quiz me” for a practice question.'],
    am:['የጥናት ማብራሪያ','ምሳሌ','የልምምድ ጥያቄ','መልሱን ለማየት «መልስ» ብለው ይጻፉ።','ለመለማመድ «ጠይቀኝ» ብለው ይጻፉ።'],
    om:['Qajeelfama barnootaa','Fakkeenya','Gaaffii shaakalaa','Deebii ilaaluuf “deebii” jedhii barreessi.','Shaakaluuf “na gaafadhu” jedhii barreessi.']
  };
  const normalize = s => String(s||'').normalize('NFKC').toLowerCase()
    .replace(/[’']/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
  const strip = q => normalize(q).replace(/^(?:(?:please|hi|hello|hey|orbit|can you|could you|would you|i want to know|help me understand|teach me|walk me through|explain to me|explain|tell me about|describe|what is meant by|what is|what are|whats|the definition of|definition of|meaning of|define|give me an example of|show me an example of|example of|the|a|an|quiz me on|test me on|in simple words|ስለ|እባክህ)\s+)+/u,'')
    .replace(/(?:\s+(?:please|in simple words|in simple terms|simply|in detail|with an example|with examples|for me|in economics|in physics|in biology|in chemistry|in maths|ምንድን ነው|ምን ነው|ምንድን ናቸው|ምን ማለት ነው|አስረዳኝ|maal jechuudha|maalidha|maali|maal))+$|[?]$/u,'')
    .replace(/^የ(?=[ሀ-ፚ])/,'').trim();
  const common = new Set(('the why what which does do a of in and vs is are how happens happen cause causes from when explain about me you we it for to please between difference compare with get make affect affects important have has form forms on by').split(' '));
  const tokens = x => new Set(strip(x).split(' ').filter(w=>w&&!common.has(w)).map(w=>w.length>4?w.replace(/ies$/,'y').replace(/(?<![siu])s$/,''):w));
  // Prefer an exact phrase. A rephrasing must have matching content terms.
  // Reject ambiguous and low-confidence results instead of guessing.
  function score(query, wanted, raw) {
    const phrase=strip(raw);
    if (!phrase) return 0;
    if (query===phrase) return 1;
    const seen=tokens(phrase);
    if (!seen.size || !wanted.size) return 0;
    let match=0;
    for (const w of wanted) if(seen.has(w)) match++;
    if(match===wanted.size && match===seen.size && match>=2) return .95;
    if(match>=3 && wanted.size===match && seen.size===match+1) return .81;
    return 0;
  }
  function eligible(row,options) {
    if(options.lang && row.lang!==options.lang) return false;
    if(!options.scoped)return true;
    if(options.grade && Number(options.grade)!==row.grade)return false;
    if(!options.bookId || options.bookId!==row.book)return false;
    for(const list of [options.pages,options.bounds]){
      if(list!=null && (!Array.isArray(list)||list.length!==2||!list.every(Number.isInteger)||
          list[0]<1||row.page<list[0]||row.page>list[1]))return false;
    }
    if(!options.bounds && options.unit && row.unit!==Number(options.unit) && !(options.pages && row.unit===0))return false;
    return true;
  }
  async function find(question, options={}, signal) {
    if (signal?.aborted || typeof question!=='string' || question.length>200 ||
        /[<>=@_\/\\#]|https?:|\d{5,}|(?:my name is|my phone|password|my address|translate|check grammar|^search |google|today|latest|this year|who am i)/i.test(question))return;
    const plain=normalize(question), query=strip(question), last=options.previous;
    if(!plain||!query)return;
    const more=/^(?:quiz me|test me|ask me a question|quick check|practice question|ጠይቀኝ|na gaafadhu)$/.test(plain);
    const reveal=/^(?:show answer|show the answer|tell me the answer|answer|solution|መልስ|መልሱን አሳየኝ|deebii)$/.test(plain);
    const again=/^(?:example|give me an example|show me an example|explain simply|simpler please|ምሳሌ|fakkeenya)$/.test(plain);
    const follow=more||reveal||again;
    if (follow && (!last?.id || (reveal && last.step!=='check')))return;
    if (!options.scoped && options.lang==='en' &&
        (/^(?:maqaa|gochima|maqaa fi gochima)$/.test(plain) ||
         (follow && last.lang==='om' && /^(?:na gaafadhu|deebii|fakkeenya)$/.test(plain)))) {
      options={...options,lang:'om'};
    }
    const catalogue=await window.NewayReader.load('guides/catalog');
    if(signal?.aborted)return;
    const wanted=tokens(query);
    let chosen,best=0,tie=false;
    for (const row of catalogue) {
      if(!eligible(row,options))continue;
      if(follow) {
        if (row.id===last.id) { chosen=row;break; }
        continue;
      }
      const value=Math.max(...row.aliases.map(a=>score(query,wanted,a)));
      if(value>best){best=value;chosen=row;tie=false}
      else if(value>0 && value===best)tie=true;
    }
    if(!chosen || tie)return;
    const set=await window.NewayReader.load('guides/g'+chosen.grade);
    const item=set.find(r=>r.id===chosen.id);
    if(!item || signal?.aborted)return;
    const {id,topic,explain,example,prompt,solution,label,edition}=item;
    const lang=chosen.lang;
    const [source,eg,quick,ask,invite]=copy[lang];
    const link=window.newayExternalURL(window.NewayBookLinks?.[chosen.book]?.[edition]);
    const sources=link ? [{title:label,url:link.split('#')[0]+'#page='+chosen.page}]:[];
    const step=more||/^(?:quiz|test) me on /.test(plain)?'check':reveal?'answer':again?'example':'lesson';
    const short=options.level==='simple'||(lang==='en'&&options.grade&&Number(options.grade)<6);
    const shown=follow && (last.step==='example'||last.hasExample);
    const answer=step==='check'?[shown?'':eg+' · '+example,prompt,ask]:step==='answer'?[solution,explain]:
      step==='example'?[example,invite]:
      [explain,short?'':eg+' · '+example,short&&lang==='en'?'Type “example” to see this in action.':invite];
    return {answer:answer.filter(Boolean).join('\n\n'),tool:source+' · '+topic,
      lang,lessonRef:{id,step,lang,topic,hasExample:step==='lesson'?!short:step!=='answer'||!!shown},sources};
  }
  window.NewayReader.register('guides/lookup',find);
})();
