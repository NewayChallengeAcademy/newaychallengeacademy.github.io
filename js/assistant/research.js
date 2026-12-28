// Shared fallback for Orbit and Book AI. No redirects, frames, cookies, or raw questions.
// Only terms from the static subject catalogue can leave this page.
(() => {
  'use strict';
  const terms=new Set(window.NewayTopics||[]);
  const memory=new Map();
  const local='http://127.0.0.1:8765';
  // Automatic after a book miss. Ignore the retired per-browser off switch.
  // A local school search service is independent of the current speaking voice.
  const serviceKey='neway.schoolSearch.connected';
  function localSearch(){
    if(location.origin===local||window.NewayQwen?.searchReady)return true;
    try{return sessionStorage.getItem(serviceKey)==='yes'}catch{return false}
  }
  function configured(){
    return typeof window.fieldWebSearch==='function'||!!window.newaySearchEndpoint||localSearch();
  }
  const languages={en:'English',am:'Amharic',om:'Afaan Oromoo'};
  const words={
    en:['I couldn’t verify an answer. Which term or part of the lesson should I explain?', 'Reference','Checking references','Thinking on this device'],
    am:['መልሱን ማረጋገጥ አልቻልኩም። የትኛውን ቃል ወይም ርዕስ ላብራራ?','ምንጭ','ምንጮችን በማጣራት ላይ','በማሰብ ላይ'],
    om:['Deebii mirkaneessuu hin dandeenye. Jecha ykn mata duree kam siif ibsu?','Madda','Madda ilaalan jira','Yaadaa jira']
  };
  const langOf=(q,s='')=>/[\u1200-\u135a]|amharic/i.test(q)||/amharic|environmental science/i.test(s)?'am':
    /af[ao]+n\s*orom|\b(maal|maali|maalidha|akkam|eessa|maaliif|naaf ibsi)\b/i.test(q+' '+s)?'om':'en';
  const norm=x=>String(x||'').normalize('NFC').toLowerCase().replace(/[’]/g,"'").replace(/\s+/g,' ').trim();
  // An explicit search uses the same public-term filter as automatic lookups.
  // Do not use a local model's output as a substitute for a cited search result.
  const searchStart=/^(?:(?:can you|could you|please)\s+)*(?:(?:use\s+)?google(?:\s+ai\s+mode)?(?:\s+(?:to\s+)?search)?|search(?:\s+(?:on|with))?(?:\s+google(?:\s+ai\s+mode)?)?|look up)(?:\s+for)?(?:\s*[:,]\s*|\s+)/i;
  const searchEnd=/\s+(?:on|using|with)\s+google(?:\s+ai\s+mode)?[.?!]*$/i;
  const explicit=q=>searchStart.test(norm(q))||searchEnd.test(norm(q));
  function plan(question,lang){
    let q=norm(question);
    if(explicit(q))q=q.replace(searchStart,'').replace(searchEnd,'').trim();
    if(!q||q.length>180||/[<>{}@:/\\=]|\d[\d ().+-]{4,}\d|(?:www\.)|\b(i am|i live|my|me at|name is|school id|password|secret|private|email|phone|home address|account number|friend|classmate|diagnose|dose|symptoms|hurt|kill|adult|porn|suicide|drugs|betting)\b/i.test(q))return null;
    let intent=/\bcapital(?: city)?\b|ዋና ከተማ/.test(q)?'capital':/\b(population|how many people|inhabitants)\b/.test(q)?'population':
      /\b(chemical symbol|symbol for|symbol of)\b/.test(q)?'symbol':/\b(invented|inventor|discovered|discoverer)\b/.test(q)?'discovery':
      /\b(born|birth)\b/.test(q)?'birth':/\b(where is|located|location of)\b/.test(q)?'location':
      /\b(what is|what are|who is|who was|meaning|means?|define|definition)\b|ምን|maal/i.test(q)?'definition':'explanation';
    q=q.replace(/[.?!።፧,]+$/g,'').replace(/^(?:(?:can you|could you|please|search google for|google search for|search for|look up|google|tell me|help me understand|explain|describe|give me information about|give me a definition of|show me|more about|about|what is|what's|what are|what does|what|why is|why do|why does|where is|where was|who is|who was|who|when was|how does|how do|how many people|live in|is|are|give me|the|an|a|meaning of|definition of|define|capital city of|capital of|population of|symbol for|symbol of|chemical symbol (?:of|for)|invented|discovered|inventor of|location of|date of birth of|current|latest|የ|እባክህ)\s+)+/u,'')
      .replace(/(?:\s+(?:mean|stand for|work|works|form|happen|born|located|please|today|now|in simple words|in simple terms|ምንድን ነው|ምን ነው|ዋና ከተማ|maal|maali|maalidha))+$|[?፧]$/u,'')
      .replace(/^የ(?=[ሀ-ፚ])/,'').trim();
    if(/^(?:capital|population|birth|chemical symbol|discovery|location)$/.test(q))intent='definition';
    const aliases={us:'united states',usa:'united states',volcanoes:'volcano','volcanoes erupt':'volcanic eruption','volcano erupt':'volcanic eruption','tallest mountain in the world':'mount everest','highest mountain in the world':'mount everest','lightbulb':'light bulb',uk:'united kingdom',einstein:'albert einstein',newton:'isaac newton',shakespeare:'william shakespeare',quasars:'quasar',exoplanets:'exoplanet',galaxies:'galaxy',supernovae:'supernova',planets:'planet'};
    if(Object.hasOwn(aliases,q))q=aliases[q];
    if(!terms.has(q)&&q.endsWith('s')&&terms.has(q.slice(0,-1)))q=q.slice(0,-1);
    if(!terms.has(q)||q.length>90)return null;
    return {topic:q,lang,intent};
  }
  const clean=(s,n=550)=>typeof s==='string'&&!/[<>\u0000-\u0008]|https?:|(?:pornograph|disambiguation|adult film|erotic|explicit sex|gambling|suicide method)/i.test(s)?s.trim().replace(/\s+/g,' ').slice(0,n):'';
  function checked(entry,provider){
    if(!entry)return null;
    try{
      const url=new URL(entry.url);
      const title=clean(entry.title,120),answer=clean(entry.answer);
      if(!answer||!title||url.protocol!=='https:'||url.username||url.password||url.port||url.href.length>1200)return null;
      return {answer,tool:provider,sources:[{url:url.href,title}]};
    }catch{return null}
  }
  async function request(url,signal,post){
    const opts={cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal};
    if(post)Object.assign(opts,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(post)});
    if(post){
      const loopback=url===local+'/api/web-search';
      const token=loopback?await window.NewayAPI.localToken(signal):window.NewayAPI.csrf;
      if(!token)throw Error('Search session unavailable');
      opts.headers['X-Neway-CSRF']=token;
      if(!loopback)opts.credentials='same-origin';
    }
    const res=await fetch(url,opts);
    if(!res.ok||Number(res.headers?.get?.('content-length'))>1800000)throw Error('Source unavailable');
    return window.NewayAPI.json(res,1800000);
  }
  async function host(query,signal){
    if(typeof window.fieldWebSearch==='function'){
      const item=await window.fieldWebSearch({...query,signal});
      return checked(item,'School search');
    }
    const base=location.origin;
    const configured=window.newaySearchEndpoint;
    let url;
    if(configured){
      const u=new URL(configured,location.href);
      if(u.origin!==base||u.protocol!=='https:'||u.username||u.password)return null;
      url=u.href;
    }else if(localSearch())url=local+'/api/web-search';
    else return null;
    const item=await request(url,signal,query);
    return checked(item,configured?'School search':'Google results · SerpApi');
  }
  function wd(params,signal){
    return request('https://www.wikidata.org/w/api.php?'+new URLSearchParams({origin:'*',format:'json',...params}),signal);
  }
  const entityID=v=>/^Q[1-9]\d*$/.test(String(v))?v:null;
  async function facts({topic,lang,intent},signal){
    const result=await wd({action:'wbsearchentities',search:topic,type:'item',language:/[ሀ-ፚ]/.test(topic)?'am':lang==='om'?'om':'en',uselang:lang,limit:'5'},signal);
    const hit=result.search?.find(x=>entityID(x.id)&&[x.label,x.match?.text].some(w=>norm(w)===topic)&&!/(disambiguation|surname|given name|Wikimedia|family name|film|album|single by|song by|video game)/i.test(x.description||''));
    if(!hit)return null;
    const label=clean(hit.label,90)||topic;
    const id=hit.id;
    let desc=clean(hit.description,250);
    const prop={capital:'P36',population:'P1082',symbol:'P246',discovery:'P61',birth:'P569',location:'P17'}[intent];
    if(prop){
      const data=await wd({action:'wbgetclaims',entity:id,property:prop},signal);
      const list=(data.claims?.[prop]||[]).filter(it=>it.rank!=='deprecated'&&it.mainsnak?.datavalue);
      const date=r=>r.qualifiers?.P585?.[0]?.datavalue?.value?.time?.match(/^\+(\d{4})-/)?.[1]||'';
      const preferred=list.filter(it=>it.rank==='preferred');
      const rows=(preferred.length?preferred:list).sort((a,b)=>date(b).localeCompare(date(a)));
      const value=rows[0]?.mainsnak.datavalue.value;
      if(value==null && intent==='location' && /\b(?:country|state|continent|island|region) (?:of |located )?in\b/i.test(desc))
        return checked({answer:label+' — '+desc,title:'Wikidata · '+label,url:'https://www.wikidata.org/wiki/'+id},'Wikidata');
      if(value==null)return null;
      if(intent==='population'){
        const year=date(rows[0]);
        if(!year||!Number.isSafeInteger(Number(value.amount)))return null;
        desc=({en:'Population',am:'የሕዝብ ብዛት',om:'Baay’ina ummataa'})[lang]+' ('+year+') · '+Number(value.amount).toLocaleString('en-US');
      }else if(intent==='symbol'){
        if(!/^[A-Z][a-z]?$/.test(value))return null;
        desc=({en:'Chemical symbol',am:'ኬሚካላዊ ምልክት',om:'Mallattoo keemikaalaa'})[lang]+' · '+value;
      }else if(intent==='birth'){
        const year=value.time?.match(/^\+(\d{4})-/)?.[1];
        if(!year||value.precision<9)return null;
        desc=({en:'Year of birth',am:'የትውልድ ዓመት',om:'Bara dhalootaa'})[lang]+' · '+year;
      }else{
        const ids=[...new Set(rows.map(x=>entityID(x.mainsnak.datavalue.value?.id)).filter(Boolean))].slice(0,4);
        if(!ids.length)return null;
        const {entities}=await wd({action:'wbgetentities',ids:ids.join('|'),props:'labels',languages:lang+'|en'},signal);
        const values=ids.map(i=>clean((entities?.[i]?.labels?.[lang]||entities?.[i]?.labels?.en)?.value,90)).filter(Boolean);
        if(!values.length)return null;
        const tag={capital:{en:'Capital',am:'ዋና ከተማ',om:'Magaalaa guddoo'}[lang],discovery:{en:'Discovery or invention credited to',am:'ፈላጊ ወይም ፈጣሪ',om:'Argataa ykn kalaqaa'}[lang],location:{en:'Country',am:'አገር',om:'Biyya'}[lang]}[intent];
        desc=tag+' · '+values.join(', ');
      }
    }
    if(!desc||norm(label)===norm(desc))return null;
    return checked({answer:label+' — '+desc,title:'Wikidata · '+label,url:'https://www.wikidata.org/wiki/'+id},'Wikidata');
  }
  async function dictionary({lang,topic,intent},signal){
    if(lang!=='en'||!/^[a-z]{3,32}$/.test(topic)||!['definition','explanation'].includes(intent))return null;
    const url='https://api.dictionaryapi.dev/api/v2/entries/en/'+topic;
    const entries=await request(url,signal);
    const entry=entries.find(x=>norm(x.word)===topic);
    const choices=entry?.meanings?.flatMap(x=>x.definitions||[])||[];
    const first=choices.find(x=>clean(x.definition).length>=12&&!/\b(?:vulgar|offensive|slur|obscene|archaic|obsolete|derogatory)\b/i.test(x.definition));
    if(!first)return null;
    const def=clean(first.definition,350);
    return checked({answer:topic.charAt(0).toUpperCase()+topic.slice(1)+' — '+def,title:'Free Dictionary API · '+topic,url},'Dictionary');
  }
  async function timed(fn,ms,parent){
    if(parent?.aborted)return null;
    const task=new AbortController();
    const abort=()=>task.abort();
    parent?.addEventListener('abort',abort,{once:true});
    let timer;
    try{
      const cancelled=new Promise(resolve=>{
        task.signal.addEventListener('abort',()=>resolve(null),{once:true});
        timer=setTimeout(abort,ms);
      });
      return await Promise.race([fn(task.signal),cancelled]);
    }catch{return null}
    finally{clearTimeout(timer);parent?.removeEventListener('abort',abort)}
  }
  async function search(q,signal,spoken){
    if(!q||navigator.onLine===false||signal?.aborted)return null;
    const id=JSON.stringify(q);
    if(memory.has(id))return memory.get(id);
    let found;
    if(!signal?.aborted){
      const sources=q.intent==='definition'&&q.lang==='en'&&/^[a-z]+$/.test(q.topic)?[dictionary,facts]:[facts,dictionary];
      // Educational references share one budget. Cancel the other request
      // when either returns a checked definition and HTTPS source.
      found=await timed(async s=>{
        const race=new AbortController();
        const stop=()=>race.abort();
        s.addEventListener('abort',stop,{once:true});
        try{
          return await Promise.any(sources.map(async source=>{
            const item=await source(q,race.signal);
            if(!item)throw Error('No match');
            return item;
          }));
        }catch{return null}
        finally{s.removeEventListener('abort',stop);stop()}
      },spoken?1350:2500,signal);
    }
    if(!found||signal?.aborted)return null;
    if(memory.size>=50)memory.delete(memory.keys().next().value);
    memory.set(id,found);
    return found;
  }
  const uncertain=s=>!s||/\[LOOKUP\]|(?:I (?:don.t know|can.t (?:find|check|verify|answer)|cannot (?:answer|verify|access)|am not sure|don.t understand|do not know|don.t have (?:access|enough|that information))|I.m (?:not sure|unsure)|search (?:for .+ on )?google|አላውቅም|hin beeku)/iu.test(s);
  async function resolve({question,lang='en',context='',signal,status,skipAI=false,spoken=false}){
    // Give voice lookups one shared turn budget. Keep the written tutor's longer explanations.
    const modelReply=()=>timed(s=>window.NewayExtras.backup(question,'Use '+languages[lang]+'. '+context,s,spoken),
      spoken?3200:13500,signal);
    if(!Object.hasOwn(words,lang))lang='en';
    const messages=words[lang],q=plan(question,lang);
    const requested=explicit(question);
    if(requested)skipAI=true;
    const factual=q&&['capital','symbol','population','birth','discovery','location'].includes(q.intent);
    const current=/\b(?:latest|current|today|right now|this week|this year|tonight)\b/i.test(question)&&!/electric current|current account/i.test(question);
    // Retry the configured provider on every eligible miss, even if an earlier
    // fallback is cached. Only the server caches its successful Google replies.
    if(q&&navigator.onLine!==false&&!signal?.aborted&&configured()){
      status?.(messages[2]);
      const primary=await timed(s=>host(q,s),spoken?1500:3600,signal);
      if(primary&&!signal?.aborted)return primary;
    }
    if(!skipAI&&!factual&&!q&&!current&&window.NewayPhi?.ready&&!signal?.aborted){
      status?.(messages[3]);
      const answer=await modelReply();
      if(!uncertain(answer)&&!signal?.aborted)return {answer,tool:window.NewayPhi.label+' · Check with your book',sources:[]};
    }
    if(q&&navigator.onLine!==false&&!signal?.aborted){
      status?.(messages[2]);
      const found=await search(q,signal,spoken);
      if(found&&requested&&/\bgoogle\b/i.test(question)){
        const message={en:'Google results weren’t available. I used the source linked below.',am:'የጉግል ውጤት ስላልተገኘ ከታች ያለውን ምንጭ ተጠቅሜአለሁ።',om:'Bu’aan Google hin argamne. Madda armaan gadii fayyadame.'};
        return {...found,answer:found.answer+'\n\n'+message[lang]};
      }
      if(found)return found;
    }
    if(q&&!current&&!skipAI&&window.NewayPhi?.ready&&!signal?.aborted&&q.intent!=='population'){
      status?.(messages[3]);
      const answer=await modelReply();
      if(!uncertain(answer)&&!signal?.aborted)return {answer,tool:window.NewayPhi.label+' · Check with your book',sources:[]};
    }
    let answer=messages[0];
    if(lang==='en'){
      if(spoken&&!requested&&!q)answer='Could you say that again?';
      else if(spoken&&!q)answer='Which school topic should I look up?';
      else if(spoken&&navigator.onLine===false)answer='I’m offline. Could you reconnect?';
      else if(spoken)answer='I couldn’t verify that. Which subject is it?';
      else if(!q)answer=requested?'I can check approved school topics. Try a short term like “quasar” or a question like “What is the capital of Kenya?”':
        'I’m not sure what you mean yet. Can you say it another way or give me an example?';
      else if(navigator.onLine===false)answer='You’re offline. I couldn’t check “'+q.topic+'” online. Try again after you reconnect.';
      else answer='I couldn’t confirm a source for “'+q.topic+'”. Can you add the subject or a sentence from your book?';
    }
    // This is an optional link, never a claimed search result. Never
    // include private free text or open another page automatically.
    const sources=[];
    if(q&&!spoken&&!signal?.aborted){
      const term=[q.topic, q.intent==='definition'?'meaning':q.intent].join(' ');
      const title={en:'Search Google',am:'በጉግል ይፈልጉ',om:'Google irratti barbaadi'}[lang];
      sources.push({title:title+' · '+q.topic,url:'https://www.google.com/search?safe=active&q='+encodeURIComponent(term)});
    }
    return {tool:messages[1],answer,sources};
  }
  window.NewayResearch=Object.freeze({resolve,uncertain,langOf,plan,explicit,enabled:true,
    get provider(){
      if(window.newaySearchEndpoint||typeof window.fieldWebSearch==='function')return 'school';
      if(window.NewayQwen?.searchReady)return 'google';
      return localSearch()?'local':'public';
    }
  });
})();
