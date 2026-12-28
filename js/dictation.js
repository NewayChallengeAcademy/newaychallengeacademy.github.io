// The microphone supplies editable text only. No audio, transcript or preference
// goes into storage here. Notes are saved by the existing encrypted editor.
(() => {
  'use strict';
  const locales={en:'en-US',am:'am-ET',om:'om-ET'};
  const words={
    en:{
      mic:'Dictate',close:'Close dictation',language:'Spoken language',insert:'Insert text',review:'Check these words before inserting them.',
      checking:'Checking for on-device speech…',local:'This phrase can be recognized on your device.',
      browser:'On-device speech is unavailable. Your browser may send audio to its speech service. Keep private details out. You can also type.',
      unsupported:'Speech input is unavailable here. Type instead or use the microphone on your keyboard.',
      begin:'Start dictation',online:'Use browser speech once',opening:'Waiting for microphone permission…',listening:'Listening…',stop:'Finish speaking',processing:'Converting speech to text…',
      denied:'Microphone access was denied. Check the microphone permission for this site or type instead.',
      failed:'No words were recognized. Check your language, microphone and connection, or type instead.',
      long:'This will not fit in the text box. Shorten your phrase first.',busy:'Please wait until the current task finishes.'
    },
    am:{
      mic:'በድምፅ ጻፍ',close:'ዝጋ',language:'የንግግር ቋንቋ',insert:'ጽሑፉን ጨምር',review:'ከመጨመርዎ በፊት ጽሑፉን ያረጋግጡ።',
      checking:'የድምፅ አገልግሎት በመፈተሽ ላይ…',local:'ንግግርዎ በዚህ መሣሪያ ላይ ወደ ጽሑፍ ይቀየራል።',
      browser:'በመሣሪያዎ ላይ የድምፅ ማወቂያ የለም። አሳሹ ድምፅዎን በኢንተርኔት ሊልክ ይችላል። የግል መረጃ አይናገሩ። መጻፍም ይችላሉ።',
      unsupported:'በድምፅ መጻፍ አይቻልም። ይጻፉ ወይም የቁልፍ ሰሌዳውን ማይክሮፎን ይጠቀሙ።',
      begin:'መናገር ይጀምሩ',online:'የአሳሹን ድምፅ አገልግሎት አንድ ጊዜ ተጠቀም',opening:'የማይክሮፎን ፈቃድ በመጠበቅ ላይ…',listening:'በማዳመጥ ላይ…',stop:'ጨርስ',processing:'ወደ ጽሑፍ በመቀየር ላይ…',
      denied:'የማይክሮፎን ፈቃድ የለም። ፈቃዱን ይፈትሹ ወይም ይጻፉ።',
      failed:'ቃላት አልተለዩም። ቋንቋውን፣ ማይክሮፎኑን እና ግንኙነቱን ይፈትሹ ወይም ይጻፉ።',
      long:'ጽሑፉን ያሳጥሩ።',busy:'እባክዎ ትንሽ ይጠብቁ።'
    },
    om:{
      mic:'Sagaleen barreessi',close:'Cufi',language:'Afaan dubbii',insert:'Barruu dabali',review:'Dabaluu dura jechoota kana mirkaneessi.',
      checking:'Tajaajila sagalee sakatta’aa jira…',local:'Sagaleen kee meeshaa kana irratti gara barruutti jijjiirama.',
      browser:'Tajaajilli meeshaa kana irratti hin jiru. Biraawzarri sagalee kee interneetiin erguu danda’a. Odeeffannoo dhuunfaa hin dubbatin. Barreessuus ni dandeessa.',
      unsupported:'Sagaleen barreessuun hin danda’amu. Barreessi ykn maayikiroofoona gabatee furtuu fayyadami.',
      begin:'Dubbachuu jalqabi',online:'Tajaajila sagalee biraawzarii al tokko fayyadami',opening:'Eeyyama maayikiroofoonaa eegaa jira…',listening:'Dhaggeeffachaa jira…',stop:'Xumuri',processing:'Gara barruutti jijjiiraa jira…',
      denied:'Eeyyamni maayikiroofoonaa hin kennamne. Eeyyama ilaali ykn barreessi.',
      failed:'Sagaleen hin hubatamne. Afaan, maayikiroofoonaa fi qunnamtii kee ilaali ykn barreessi.',
      long:'Mee barruu gabaabsi.',busy:'Mee hanga xumuramutti eegi.'
    }
  };
  const icon='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6"/></svg>';
  const language=(ctx={})=>{
    const code=v=>/^(?:am(?:-|$)|amharic|አማርኛ)/i.test(v)?'am':/^(?:om(?:-|$)|af+a?an|oromo)/i.test(v)?'om':/^(?:en(?:-|$)|english)/i.test(v)?'en':'';
    const book=window.NEWAY_BOOKS?.find(b=>ctx.bookId?b.id===ctx.bookId:b.grade===Number(ctx.grade)&&b.subject===ctx.subject);
    // These six integrated science books have Amharic lessons but no
    // language field in the original catalogue. Explicit editions take priority.
    const env=ctx.subject==='Environmental Science'&&ctx.grade>=1&&ctx.grade<=6;
    return code(ctx.lang)||code(ctx.subject)||code(ctx.language)||code(book?.language)||(env?'am':'')||
      (/[\u1200-\u137f]/.test(ctx.unit||'')?'am':!ctx.subject&&code(navigator.language))||'en';
  };
  let cancelActive;
  function attach(row,field,context=()=>({}),options={}){
    if(!row||!field)return;
    const button=options.button||document.createElement('button');
    if(!options.button){
      button.type='button';button.className='nm-trigger';button.innerHTML=icon;
      row.append(button);
    }
    function label(){
      const title=words[language(context())].mic;
      button.title=title;button.setAttribute('aria-label',title);
      button.setAttribute('aria-haspopup','dialog');
    }
    // Reuse the normal Orbit dictation button, replacing its single onclick.
    // Hands-free Live Voice has its own, separate, explicit start control.
    button.onclick=()=>{
      cancelActive?.();
      if(!field.isConnected||field.disabled||field.readOnly)return;
      options.before?.();window.NewayExtras?.stop();
      open(field,context,options.blocked);
    };
    label();
    return {label,cancel:()=>{if(cancelActive?.field===field)cancelActive()}};
  }
  function open(field,context,blocked){
    const original=context()||{},id=original.id,oldText=field.value;
    const lang=language(original),t=words[lang];
    const parent=field.closest('dialog'),dialog=document.createElement('dialog');
    dialog.className='nx-photo nm-voice';dialog.lang=lang;
    dialog.setAttribute('aria-label',t.mic);
    dialog.innerHTML=`<div class="nx-head"><strong>${t.mic}</strong><button type="button" data-nm="close" aria-label="${t.close}">×</button></div>
      <section class="nx-content">
        <label>${t.language}<select data-nm="language"><option value="en">English</option><option value="am">አማርኛ</option><option value="om">Afaan Oromoo</option></select></label>
        <p data-nm="privacy"></p><p class="nx-State" data-nm="status" role="status" aria-live="polite"></p>
        <textarea data-nm="text" rows="3" aria-label="${t.review}" hidden autocomplete="off" spellcheck="false"></textarea>
        <div class="nx-row"><button class="nx-accent" type="button" data-nm="start" hidden></button>
          <button type="button" data-nm="insert" hidden>${t.insert}</button></div>
      </section>`;
    document.body.append(dialog);
    const get=key=>dialog.querySelector('[data-nm="'+key+'"]');
    const select=get('language'),privacy=get('privacy'),status=get('status'),review=get('text'),start=get('start'),insert=get('insert');
    select.value=lang;
    const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    let mic, timer, epoch=0, local=false, destroyed=false,finalizing=false;
    const valid=()=>!destroyed&&dialog.open&&field.isConnected&&!field.disabled&&!field.readOnly&&(!parent||parent.open)&&
      !document.hidden&&field.value===oldText&&context()?.id===id;
    function stop(){
      clearTimeout(timer);
      const old=mic;mic=null;finalizing=false;
      if(old){old.onresult=old.onerror=old.onend=old.onstart=null;try{old.abort()}catch{}}
    }
    function cancel(){
      if(destroyed)return;
      destroyed=true;epoch++;stop();
      if(cancelActive===cancel)cancelActive=null;
      observer.disconnect();
      for(const [target,event,fn] of events)target.removeEventListener(event,fn);
      review.value='';
      if(dialog.open)dialog.close();
      dialog.remove();
    }
    const observer=new MutationObserver(()=>{if(!valid())cancel()});
    const events=[[document,'visibilitychange',()=>{if(document.hidden)cancel()}],[window,'pagehide',cancel],
      [window,'hashchange',cancel],[window,'neway-vault-change',cancel],[field,'input',cancel],[dialog,'close',cancel]];
    if(parent)events.push([parent,'close',cancel]);
    for(const [target,event,fn] of events)target.addEventListener(event,fn);
    cancel.field=field;cancelActive=cancel;
    get('close').onclick=cancel;
    dialog.showModal();
    observer.observe(document.body,{childList:true,subtree:true});
    function say(text,busy=false){
      status.textContent=text;
      status.classList.toggle('nx-busy',busy);
    }
    function ready(message){
      stop();select.disabled=false;start.disabled=false;
      start.textContent=local?t.begin:t.online;
      review.readOnly=false;insert.hidden=review.hidden;
      say(message);
    }
    async function check(){
      const phase=++epoch;
      stop();privacy.textContent='';start.hidden=true;
      if(!Recognition||window.isSecureContext===false){say(t.unsupported);return}
      local=false;say(t.checking,true);
      if(location.protocol!=='file:'&&!/HeadlessChrome/.test(navigator.userAgent)&&typeof Recognition.available==='function'){
        try{
          const state=await Promise.race([
            Recognition.available({langs:[locales[select.value]],processLocally:true}),
            new Promise(resolve=>{timer=setTimeout(()=>resolve('unavailable'),3500)})
          ]);
          if(phase!==epoch||!valid())return;
          clearTimeout(timer);
          local=state==='available'&&'processLocally' in new Recognition();
        }catch{if(phase!==epoch||!valid())return;clearTimeout(timer)}
      }
      if(phase!==epoch||!valid())return;
      privacy.textContent=local?t.local:t.browser;
      start.hidden=false;ready(review.hidden?'':t.review);
    }
    select.onchange=check;
    start.onclick=()=>{
      if(!valid())return cancel();
      if(mic){
        if(finalizing)return;
        finalizing=true;start.disabled=true;say(t.processing,true);
        clearTimeout(timer);timer=setTimeout(()=>ready(t.failed),5500);
        try{mic.stop()}catch{ready(t.failed)}
        return;
      }
      if(blocked?.()){say(t.busy);return}
      let rec;
      try{
        rec=mic=new Recognition();rec.lang=locales[select.value];
        if(local){rec.processLocally=true;if(!rec.processLocally)throw Error()}
        rec.continuous=false;rec.interimResults=true;
        select.disabled=true;review.readOnly=true;insert.hidden=true;
        say(t.opening,true);start.textContent=t.stop;
        const current=()=>mic===rec&&valid();
        rec.onstart=()=>{if(current()&&!finalizing)say(t.listening,true)};
        rec.onresult=event=>{
          if(!current())return;
          const rows=Array.from(event.results);
          const phrase=rows.map(row=>row[0]?.transcript||'').join(' ').trim();
          if(!phrase)return;
          review.hidden=false;review.value=phrase;
          if(rows.every(row=>row.isFinal))ready(t.review);
        };
        rec.onerror=e=>{
          if(current())ready(['not-allowed','service-not-allowed'].includes(e.error)?t.denied:t.failed);
        };
        rec.onend=()=>{if(current())ready(review.hidden?t.failed:t.review)};
        timer=setTimeout(()=>{if(current())ready(t.failed)},45000);
        rec.start();
      }catch(e){ready(['SecurityError','NotAllowedError'].includes(e.name)?t.denied:t.failed)}
    };
    insert.onclick=()=>{
      if(!valid())return cancel();
      if(blocked?.()){say(t.busy);return}
      const phrase=review.value.trim();
      if(!phrase){say(t.failed);return}
      const next=oldText+(oldText&&!/\s$/.test(oldText)?' ':'')+phrase;
      if(field.maxLength>0&&next.length>field.maxLength){say(t.long);return}
      cancel();field.value=next;
      field.dispatchEvent(new Event('input',{bubbles:true}));
      field.focus({preventScroll:true});
    };
    check();
  }
  window.NewayMic=Object.freeze({attach,language});
})();

