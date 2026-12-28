// Only activity IDs, position and calendar counters are saved here, never a reply.
(()=>{
  'use strict';
  const root=new URL('../',document.currentScript.src),host=document.querySelector('[data-study-summary]');
  const panel=document.createElement('div');panel.className='study-ring-card';host?.append(panel);
  const day=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000};
  const key=()=>'neway.study16.'+(window.NewayVault?.progressId?.()||'guest');
  const int=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const ident=s=>typeof s==='string'&&/^[\w.-]{1,150}$/.test(s);
  const list=a=>Array.isArray(a)?a.filter(ident).slice(-800):[];
  let memory={};
  function load(){
    let p=memory[key()];
    try{p=JSON.parse(localStorage.getItem(key()))||p}catch{}
    const today=day(),gap=today-int(p?.day),canFreeze=today-int(p?.freeze)>=7;
    return {day:today,done:gap===0?list(p?.done):[],awards:list(p?.awards),
      streak:gap>=0&&(gap<=1||gap===2&&canFreeze)?int(p?.streak):0,
      freeze:int(p?.freeze),last:p?.last,gap};
  }
  function safe(href){
    try{
      const url=new URL(href,root);
      if(['games.html','pages/practice.html','pages/study.html','pages/tools.html'].some(file=>url.origin===root.origin&&url.pathname===root.pathname+file&&!url.username&&!url.password)&&url.href.length<450)return url.href;
    }catch{}
    return new URL('games.html',root).href;
  }
  function render(){
    if(!host)return;
    const p=load();
    panel.replaceChildren();
    const el=(tag,text,cls='',parent=panel)=>{
      const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n;
    };
    const ring=el('strong',Math.min(3,p.done.length)+'/3','study-ring');
    ring.style.setProperty('--arc',Math.min(3,p.done.length)*120+'deg');
    ring.setAttribute('aria-label',Math.min(3,p.done.length)+' of 3 daily steps');
    const info=el('div','');
    el('strong',p.done.length>=3?'Daily goal met':'Today’s study goal','',info);
    el('p',p.streak+' day'+(p.streak===1?'':'s')+' in a row  ·  '+p.awards.length+' unit badge'+(p.awards.length===1?'':'s'),'',info);
    el('small',p.freeze===p.day?'A rest day kept your streak going.':p.gap===2&&p.streak?'One step today will preserve your streak.':'Three steps a day. One rest day is covered each week.','',info);
    if(p.awards.length){
      const d=el('details','','',info);el('summary','Mastered units','',d);
      for(const name of p.awards)el('span','✓ '+name.replace(/-u(\d+)$/,' · unit $1').replace(/-/g,' '),'unit16-badge',d);
    }
    const resume=el('a',p.last?'Resume study →':'Start a lesson →','study-next');
    resume.href=safe(p.last);
  }
  function log(d){
    if(!ident(d?.id))return;
    const p=load();
    if(p.gap===2&&p.streak)p.freeze=p.day;
    if(p.gap!==0||!p.streak)p.streak++;
    if(!p.done.includes(d.id))p.done.push(d.id);
    const unit=d.bookId+'-u'+d.unitNumber;
    if(d.mastered&&ident(unit)&&!p.awards.includes(unit))p.awards.push(unit);
    const url=new URL(safe(d.href));p.last=url.pathname.slice(root.pathname.length)+url.search+url.hash;
    delete p.gap;memory[key()]=p;
    try{localStorage.setItem(key(),JSON.stringify(p))}catch{}
    render();
  }
  window.addEventListener('neway:study-progress',e=>log(e.detail));
  window.addEventListener('neway:experiment',e=>{
    const id=e.detail?.id;
    if(!ident(id))return;
    log({id,href:location.href});
  });
  for(const event of ['neway-vault-change','pageshow','storage'])window.addEventListener(event,render);
  render();
})();
