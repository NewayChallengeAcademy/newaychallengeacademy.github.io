// On-device interpretation. Keep the learner's original words in the transcript.
// A suggestion changes only the query used to find a reply.
(() => {
  'use strict';
  const academic = new Set(('addition subtraction multiplication division fraction fractions decimal decimals denominator numerator percentage perimeter radius diameter circumference triangle geometry algebra quadratic equation equations inequality function graph calculus probability statistics average square circle rectangle parallel perpendicular volume length distance speed acceleration velocity density gravity momentum friction pressure energy power electricity current resistance circuit magnetism temperature radiation wavelength frequency reflection refraction oxygen carbon hydrogen electron neutron proton element molecule compound chemistry chemical periodic reaction solution evaporation condensation freezing melting water photosynthesis chlorophyll chloroplast mitochondria nucleus organism bacteria biology diffusion osmosis respiration circulation digestion skeleton lungs heart ecosystem environment biodiversity adaptation evolution pollination reproduction earthquake volcano mountain geography climate weather atmosphere continent country capital planet galaxy universe asteroid astronomy quasar pulsar satellite earth moon eclipse language pronunciation grammar adjective adverb pronoun sentence paragraph punctuation spelling vocabulary economics inflation demand supply scarcity democracy citizenship history computer internet algorithm binary science mathematics textbook homework lesson meaning').split(' '));
  const known=new Set([...(window.NewayTopics||[]),...academic]);
  const substitutions=new Map(Object.entries({
    waht:'what', whaht:'what', whta:'what', whaat:'what', wht:'what', wat:'what', hwta:'what',
    woh:'who', hwo:'how', whre:'where', wher:'where', whne:'when', wich:'which',
    explan:'explain', expalin:'explain', exlain:'explain', explane:'explain', explian:'explain', exaplin:'explain',
    deifne:'define', defin:'define', defne:'define', defien:'define', discribe:'describe',
    plese:'please', plase:'please', plesae:'please', pls:'please', sience:'science',
    mathmatics:'mathematics', scince:'science', grammer:'grammar', mathemetics:'mathematics',
    theiopia:'Ethiopia', ethiopa:'Ethiopia', ethopia:'Ethiopia', etiopia:'Ethiopia', ethipia:'Ethiopia',
    geograpy:'geography', engilish:'English', englis:'English', amharc:'Amharic',
    gravty:'gravity', grvity:'gravity', quaser:'quasar', quarser:'quasar',
    photosinthesis:'photosynthesis', fotosynthesis:'photosynthesis', photosyntesis:'photosynthesis'
  }));
  const greetings=new Map();
  function register(personal,forms){
    for(const form of forms.split('|'))greetings.set(form,personal);
  }
  register('Good morning','good morning|goodmorning|gud morning|goood morning|goof morning|god morning|good moring|good mroning|good mornign|good morngin|good mrning|good mrng|goood moring|good mormimg|good moning|good mornig|good morinng|good morinig|good morining|good morniing|good morrnig|good moorning|good mornin|good morming|good mornng|gud moring|good mornning|good morng|gud moning');
  register('Good afternoon','good afternoon|goodafternoon|good afternon|good afternooon|good aftternoon|good after noon|gud afternoon');
  register('Good evening','good evening|goodevening|good evning|good evenig|good evenin|good eveing|gud evening');
  register('Good night','good night|goodnight|good nite|good nigth|good nigt|gud night');
  register('Hello','hello|helo|helllo|helloo|hallo|hillo|hlo|hellow|helol|hello there');
  register('Hey','hey|heyy|heyyy|hey there');
  register('Hi','hi|hii|hiii|hi there');
  register('Morning','morning|moring|mornig|moning|mornin');
  const clean=s=>s.toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ').trim();
  const cap=s=>s.replace(/^[a-z]/,c=>c.toUpperCase());
  const bare=s=>clean(s).replace(/[\s.,!?።፧]+$/g,'');
  const plain=s=>bare(s).replace(/[,!?]+/g,' ').replace(/\s+/g,' ').trim();
  const personal=/[@<>:/\\{}=+#*^%\d\u0000-\u001f]|https?|www\.|\b(?:password|phone|account|email|address|my name|i live|secret|student id|my friend)\b/i;
  const exercise=/["“”‘’](?:.*["“”‘’])|['"]\w+['"]|\b(?:translate|proofread|spell(?:ing)?|rephrase|rewrite|correct|grammar check|check grammar|is this right|quote|quoted)\b|^(?:fix|edit|check|debug)\b/i;
  // Accept one insertion, deletion, substitution or adjacent swap. Only
  // rewrite a longer school word if it has one unambiguous candidate.
  function oneEdit(a,b){
    if(Math.abs(a.length-b.length)>1)return false;
    if(a.length>b.length)return oneEdit(b,a);
    let i=0;
    while(i<a.length&&a[i]===b[i])i++;
    if(a.length<b.length)return a.slice(i)===b.slice(i+1);
    if(i===a.length)return false;
    return a.slice(i+1)===b.slice(i+1)||
      (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
  }
  function schoolWord(word){
    if(word.length<5||word.length>20||known.has(word))return word;
    let candidate;
    for(const target of academic){
      if(target.length<6||word[0]!==target[0]||!oneEdit(word,target))continue;
      if(candidate)return word;
      candidate=target;
    }
    return candidate||word;
  }
  function repairStudy(text){
    if(!text||personal.test(text)||exercise.test(text)||!/^[a-z ,.!?'-]+$/i.test(text))return text;
    const inquiry=/^(?:what(?:'s)?|who|where|when|why|how|which|explain|define|describe|tell me|can you|please|give me|google|search|look up)\b/i;
    let draft=text.replace(/^[a-z]+/i,w=>substitutions.get(w.toLowerCase())||w);
    const standalone=/^[a-z]{5,20}[.?!]?$/i.test(text);
    if(!standalone&&!inquiry.test(draft))return text;
    let changes=0;
    draft=draft.replace(/\b[a-z]+\b/gi,(input,offset)=>{
      const key=input.toLowerCase();
      if(input===input.toUpperCase()||changes>=2)return input;
      if(offset>0&&input!==key&&!substitutions.has(key))return input;
      let fixed=substitutions.get(key);
      if(!fixed&&(/^(?:what|where|who|how|when|which)\s+$/i.test(draft.slice(0,offset)))){
        if(key==='si'||key==='iz'||key==='iis')fixed='is';
        else if(key==='aer'||key==='ar')fixed='are';
      }
      if(!fixed&&/^(?:teh|hte|thhe)$/.test(key))fixed='the';
      if(!fixed&&(!standalone||input===key))fixed=schoolWord(key);
      if(fixed&&fixed!==key){changes++;return fixed}
      return input;
    });
    return draft;
  }
  function prepare(raw,lang='en'){
    const original=String(raw??'').trim();
    const result={question:original,notice:'',answer:''};
    if(!original||original.length>180)return result;
    // Quoted words in a direct definition request are data. Keep the words
    // untouched, and forward the term to the same local lookup as a definition.
    const definition=original.match(/^what (?:does (?:this|that) mean|is the meaning of this)\s*[:?]\s*["“']?([a-z][a-z -]{0,57})[”"']?[?!.]?$/i)
      || original.match(/^what (?:does|do) ["“']([a-z][a-z -]{0,57})[”"'] mean[?!.]?$/i);
    if(definition&&!personal.test(definition[1])){
      result.question="What is "+definition[1].trim()+"?";
      return result;
    }
    // A mixed greeting and sum may contain digits. Avoid touching free-form
    // personal text, and only accept the remainder if the calculator can read
    // the entire request.
    if(personal.test(original)&&/\d/.test(original)){
      const start=original.match(/^([a-z]+(?: [a-z]+)?)[, !.]+(.+)$/i);
      const greeting=start&&greetings.get(clean(start[1]));
      const numeric=greeting?start[2]:original;
      const revised=numeric.replace(/^[a-z]+/i,w=>substitutions.get(w.toLowerCase())||w);
      if((greeting||revised!==numeric)&&window.orbitCalculate?.(revised)){
        result.question=revised;
        if(greeting&&clean(greeting)!==clean(start[1]))result.notice='I think you meant “'+greeting+'!”';
        else if(revised!==numeric)result.notice='I think you meant “'+cap(revised)+'”';
      }
      return result;
    }
    if(personal.test(original)||exercise.test(original))return result;
    const simple=plain(original);
    if(!simple)return result;
    // Each of these is a whole message, never a prefix for a longer question.
    const regional={
      'ሰላም':'ሰላም! ምን ልርዳዎት?', 'እንዴት ነህ':'ደህና ነኝ፣ አመሰግናለሁ! ምን ልርዳዎት?',
      'ምን እያደረግክ ነው':'ጥያቄዎን እያነበብኩ ነው። ዛሬ ምን እንማር?',
      'akkam':'Akkam! Maal si gargaaru?', 'akkam jirta':'Nagaan jira. Maal si gargaaru?',
      'maal gochaa jirta':'Gaaffii kee dubbisaa jira. Maal si gargaaru?'
    };
    if(Object.hasOwn(regional,simple)){result.answer=regional[simple];return result}
    const notice=corrected=>{
      result.notice=lang==='am'?'“'+corrected+'” ማለትዎ ይመስለኛል።':
        lang==='om'?'“'+corrected+'” jechuu barbaadde natti fakkaata.':'I think you meant “'+corrected+'”';
    };
    const meaning=original.match(/^what (does|dose) (.{1,55}) (mean|means)[.? !]*$/i);
    if(meaning&&(/dose/i.test(meaning[1])||/means/i.test(meaning[3]))){
      result.question='What does '+meaning[2]+' mean?';
      notice(result.question);
      return result;
    }
    let rest=original, salutation='',changed=false;
    // Test the longest greeting first. Keep a following question intact.
    const prefix=original.match(/^([a-z]+)(?:\s+([a-z]+))?(?=[\s,.!?]|$)/i);
    if(prefix){
      const first=prefix[1].toLowerCase();
      let greeting=greetings.has(clean(prefix[0]))?clean(prefix[0]):greetings.has(first)?first:'';
      if(!greeting&&first==='good'&&prefix[2]&&/^m/i.test(prefix[2])&&oneEdit(prefix[2].toLowerCase(),'morning')&&!['mourning','moaning','moving'].includes(prefix[2].toLowerCase())){
        greeting=clean(prefix[0]);
        salutation='Good morning';
      }
      if(greeting){
        salutation=salutation||greetings.get(greeting);
        changed=!['hello there','hey there','hi there','hi','hey','hello','morning','good morning','good afternoon','good evening','good night','goodnight','heyy','heyyy','hii','hiii','helloo','hallo'].includes(greeting);
        rest=original.slice(greeting.includes(' ')?prefix[0].length:first.length).replace(/^[\s,.!?]+/,'');
      }
    }
    const s=plain(rest).replace(/^orbit[ ,]+|(?:,? )orbit$/g,'').trim();
    const finish=(canonical,response,fix=false)=>{
      const phrase=salutation&&canonical?salutation+', '+canonical.replace(/^[A-Z]/,c=>c.toLowerCase()):canonical||salutation+'!';
      result.question=phrase;
      if(fix||changed)notice(phrase);
      result.answer=response;
      return result;
    };
    if(salutation&&(!s||s==='orbit'||s==='there')){
      const en=salutation==='Good night'?'Good night! Rest well.':
        /morning/i.test(salutation)?'Good morning! How’s your day starting?':
        /afternoon|evening/.test(salutation)?salutation+'! How’s your day going?':salutation+'! How can I help?';
      const am=/morning/i.test(salutation)?'እንደምን አደሩ! ዛሬ ምን እንማር?':salutation==='Good night'?'ደህና ይደሩ!':'ሰላም! ምን ልርዳዎት?';
      const om=/morning/i.test(salutation)?'Akkam bulte! Har’a maal baranna?':salutation==='Good night'?'Nagaan buli!':'Akkam! Maal si gargaaru?';
      return finish('',lang==='am'?am:lang==='om'?om:en);
    }
    const now=s.match(/ (right now|rn|today|now|at the moment|this morning|tonight)$/)?.[1];
    const main=now?s.slice(0,-now.length-1):s;
    const when=now==='rn'?' right now':now?' '+now:'';
    const local=(en,am,om)=>lang==='am'?am:lang==='om'?om:en;
    const response=local((salutation?salutation+'! ':'')+'I’m chatting with you. What are you up to?',
      'መልእክትዎን እያነበብኩና ለጥያቄዎ መልስ እየሰጠሁ ነው። እርስዎስ?',
      'Ergaa kee dubbisee deebii siif kennaan jira. Ati hoo maal gochaa jirta?');
    if(/^(?:(?:what|wat|wht|waht|whta)(?: are| ar| aer| r|'re|re)?(?: you| u| yu| yuo| ya)? (?:doing|doin|dong|doign|doig|doimg|doingg)|what are doing it|wyd|wya doing)$/.test(main)){
      return finish('What are you doing'+when+'?',response,!/^(?:what are you doing|what're you doing|wyd)$/.test(main));
    }
    if(/^(?:what (?:is|s) (?:your|ur) name|what's (?:your|ur) name|who are you|who r u|what are you)$/.test(main))
      return finish('Who are you?',local('I’m Orbit, the study helper for Neway Challenge Academy.','እኔ ኦርቢት ነኝ። በትምህርትዎ ላይ እረዳዎታለሁ።','Ani Orbit, gargaaraa barnootaa keessan.'));
    if(/^(?:how old are you|what is your age|what's your age)$/.test(main))
      return finish('How old are you?','I’m software, so I don’t have a birthday or an age like a person does.');
    if(/^(?:what (?:are you|r u) up to|what(?:'s| is|s) (?:going on|up)|sup|whatsup)$/.test(main))return finish('What are you up to'+when+'?',response);
    if(/^(?:how|hwo|hw) (?:(?:are|aer|ar|r)(?: you| u| yu| yuo)?|you|u)(?: doing| doin| doign)?$/.test(main)||/^(?:how is it going|how's it going|how's your day|how is your day|how was your day)$/.test(main)){
      const informal=/^(?:how (?:are you|r u|are u)(?: doing)?|how(?:'s| is| was) .+)$/.test(main);
      return finish('How are you'+(main.includes('do')?' doing':'')+when+'?',local('I’m doing well, thanks for asking! How are you?','ደህና ነኝ፣ አመሰግናለሁ! እርስዎስ?','Nagaan jira. Ati hoo?'),!informal);
    }
    if(/^(?:are (?:you|u) there|can you (?:hear|read|see) me|are you online)$/.test(main))return finish('Are you there?','Yes, I can read your messages. What would you like to talk about?');
    if(/^(?:what (?:can'?t|cannot|can not|don'?t|do not) you (?:do|answer|know)|what (?:are|is) your (?:limits?|limitations?)|is there anything you can'?t do|can you do everything)$/.test(s))
      return finish('What can’t you do?',local('I can make mistakes, especially with recent facts. I can’t open private accounts or see your screen. I can work through math, explain lessons and check your writing.',
        'ልሳሳት እችላለሁ። የግል መለያዎን መክፈት ወይም ማያዎን ማየት አልችልም። የሂሳብና የቋንቋ ጥያቄዎችን ለመፍታት እረዳዎታለሁ።',
        'Dogoggoruu nan danda’a. Herrega dhuunfaa kee banuu yookaan iskiriinii kee ilaaluu hin danda’u. Gaaffii herregaa fi afaanii irratti si gargaaruu nan danda’a.'));
    if(/^(?:what (?:can|do) you do|what are your (?:skills|capabilities)|what can you help (?:me )?with|can you help me|help me)$/.test(s))return finish('Can you help me?','I can explain a lesson, work through a problem with you or check your English. What are you working on?');
    if(/^(?:i(?: am|'m|m) |doing )?(?:good|great|fine|ok|okay|well|not bad)(?: (?:thanks|thank you))?(?: (?:and you|how about you))?$/.test(s))return finish('I’m doing well.','Glad to hear it! What would you like to talk about?');
    if(/^(?:thank you|thanks|thank u|thx|thankyou|tahnk you|thnak you)(?: so much| a lot)?$/.test(s))return finish('Thank you!','You’re welcome!',/^(?:tahnk|thnak|thankyou)/.test(s));
    if(/^(?:bye|goodbye|see you|see you later)$/.test(s))return finish('Goodbye!','Take care!');
    if(!rest||exercise.test(rest))return result;
    // Keep questions about names and free-form stories out of fuzzy matching.
    if(/^(?:who (?:is|was|are|were)|what (?:is|was) (?:his|her|my|their|your) name)\b/i.test(rest)){
      result.question=rest;
      return result;
    }
    if(salutation&&!/^(?:what|wat |wht |waht |whta |who|why|when|where|how|which|tell |can |could |please |help |i |explain|expalin|define|describe|search |google |look |give |show |check |translate |is |are |do |does |solve )/i.test(rest)&&!known.has(bare(rest)))return result;
    const revised=repairStudy(rest);
    result.question=revised;
    if(changed||revised!==rest){
      let preview=revised;
      if(/^(?:what|who|how|where|when|why|which|can|could|is|are)\b/i.test(preview)&&!/[.!?]$/.test(preview))preview+='?';
      notice(salutation?salutation+', '+preview.replace(/^[A-Z]/,c=>c.toLowerCase()):cap(preview));
    }
    return result;
  }
  window.NewayPhrasing=Object.freeze({prepare});
})();

