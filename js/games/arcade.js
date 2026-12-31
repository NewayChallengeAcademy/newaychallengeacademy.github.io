(()=>{
'use strict';
const $=id=>document.getElementById(id),app=$('app'),art=window.storyArt,paths=window.NewayPaths,books=paths?.catalog(window.NEWAY_BOOKS)||window.NEWAY_BOOKS,
esc=x=>String(x??'').replace(/[&<>"']/g,y=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[y])),
icons={notes:'M6 3H20V21H6ZM3 7H8M3 12H8M3 17H8M12 8H16M12 12H16',user:'M16 8A4 4 0 1 1 8 8A4 4 0 1 1 16 8M4 21Q4 15 12 15T20 21',arrow:'M4 12H20M14 5L21 12L14 19',star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',ai:'M10 3Q10 12 2 13Q10 13 10 21Q11 13 19 13Q11 12 10 3M19 2V8M16 5H22',ext:'M9 5H4V20H19V15M13 4H20V11M20 4L10 14',find:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',back:'M20 12H4M11 5L4 12L11 19',home:'M2 11L12 3L22 11M5 9V21H19V9M10 21V15H14V21',book:'M12 6Q7 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q17 2 12 6V21',check:'M3 12L9 18L21 5',sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M16 15L22 9',grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z'},
ico=(n,cl='')=>`<svg class="sicon ${cl}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[n]}"/></svg>`,
colors=['#ffcb65','#83dfc9','#ff9c84','#beaff8','#a7df9c','#ffb8d8','#93d7fc','#ffcf79','#bdbaff','#93e5d2','#ffb690','#a9d6fb'],
keys=['Aa','አ','Ab','☀','♡','π','♫','⚙','§','⚗','⌨','◎','✿','Fe','↗','◉','∑','⚡','♧'],
subjects=[...new Set(books.map(x=>x.subject))],
supplement=(book)=>{
 const oromo=book.subject==='Afaan Oromoo',rows=oromo?[
 ['Akkam ___?','jirta','Odeeffannoo fayyaa nama tokkoo gaafachuuf jecha kana fayyadami.','Akkam jirta? Jecha nagaa gaafachuuf itti fayyadamnu dha.'],
 ['Ani barataa ___.','dha','Maqaa fi eenyummaa walitti hidhi.','Ani barataa dha.'],
 ['Ani mana barumsaa ___.','deema','Gocha gara mana barumsaatti socho’uu agarsiisu filadhu.','Ani mana barumsaa deema.']]:
 [['የትናንት ተቃራኒ በጊዜ አቅጣጫ ___ ነው።','ነገ','ከዛሬ በኋላ የሚመጣውን ቀን አስቡ።','ትናንት ያለፈው ቀን ሲሆን ነገ የሚመጣው ቀን ነው።'],['የብርሃን ተቃራኒ ___ ነው።','ጨለማ','መብራት ሲጠፋ ምን እንደሚሆን አስቡ።','ጨለማ የብርሃን እጥረት ነው።'],['የቀኝ ተቃራኒ ___ ነው።','ግራ','ሁለቱን እጆች አስቡ።','ግራና ቀኝ ተቃራኒ አቅጣጫዎች ናቸው።']]
 return {id:book.id+'-supplement',number:1,title:oromo?'Hima guutuu':'ተቃራኒ ቃላት',extra:true,questions:rows.map(([question,answer,hint,explanation])=>({question,answer,hint,explanation,wrong:rows.map(r=>r[1]).filter(a=>a!==answer)}))}
}
const unitsFor=b=>{if(b.reflection)return [paths.unit(b)];let us=(window.NewayLessons[b.grade]||[]).filter(u=>u.bookId===b.id).sort((a,b)=>a.number-b.number);return us.length?us:[supplement(b)]}
function special(b,u,q){
 if(window.wordBindery?.isCopy(b,u,q))return 'spelling'
 if(window.marketStory?.matches(b,u,q))return 'market'
 if(window.newayWorkshop?.identify(b,u,q))return 'workshop'
 if(b.id==='g4-environmental-science'&&u.number===1)return 'map'
 if(b.subject==='Mathematics'){
 if(b.grade===1&&u.number===1)return 'bus'
 if(b.grade===8&&u.number===1)return 'weather'
 if(b.grade===5&&u.number===1||b.grade===7&&u.number===5)return 'garden'
 }
 if(b.subject==='Biology'&&b.grade===9&&u.number===4&&q.answer==='Vegetative propagation')return 'plant'
 return 'archive'
}
function codeFor(u,i){
 const num=u.number+'.'+(1+Math.floor(i/3))
 return i%3?num+'.'+(i%3+1):num
}
function titleFor(b,u,i){
 const q=u.questions[i],k=special(b,u,q)
 if(k==='workshop')return window.newayWorkshop.title(window.newayWorkshop.identify(b,u,q),q)
 if(k==='spelling')return window.wordBindery.title(q)
 if(k==='market')return window.marketStory.title(q)
 if(k==='map')return ['የካርታ ቁልፍ','የካርታ ስኬል','አንጻራዊ አቀማመጥ','የካርታ ቁልፍ','የካርታ ስኬል','አንጻራዊ አቀማመጥ','ኮምፓስ','ኮምፓስ','አቅጣጫ'][i]
 if(k==='plant')return 'New shoots from rhizomes'
 if(k==='garden')return ['The school garden','The seedling nursery','The herb patch','The maize field','The onion patch','The bean garden','The school orchard','The coffee plot','The tomato harvest'][i]
 if(k==='bus')return 'The lamb bus · Stop '+(i+1)
 if(k==='weather')return 'Simien weather station · Day '+(i+1)
 let a=q.question.replace(/^Complete the statement:\s*/i,'').replace(/_{2,}/g,'…')
 return a.length>68?a.slice(0,65).replace(/\s+\S*$/,'')+'…':a
}
let grade=0,book,unit,curr,points={},streak=0,sound=true,audio,previous
const baseKey='neway-story-stars-v1',filters=new Map(),sessionScores=new Map()
let scoreKey='',updateScore=null
try{sound=localStorage.getItem('neway-story-sound')!=='off'}catch{}
const total=()=>Object.keys(points).length*10
const keyAt=(u,i)=>u.id+'-topic-'+i
const nav=(name,...args)=>{const hash=[name,...args].map(encodeURIComponent).join('/');if(location.hash==='#'+hash)route();else location.hash=hash}
const chip=(label,hash)=>`<button data-jump="${esc(hash)}">${esc(label)}</button>`
function heading(stage){
 let suffix=''
 if(stage>1&&grade>=11&&paths&&book){
  let track='natural'
  try{track=paths.stream(sessionStorage.getItem('neway-track-'+grade))}catch{}
  suffix='/'+(paths.includes(book,track)?track:paths.includes(book,'social')?'social':paths.includes(book,'natural')?'natural':'languages')
 }
 let list=[chip('Grades','grades')];if(stage>1)list.push(chip('Grade '+grade,'grade/'+grade+suffix));if(stage>2)list.push(chip(book.subject,'subject/'+book.id))
 return '<div class="crumbs">'+list.join('<span>›</span>')+'</div>'
}
function ext(url,label){return /^https?:\/\//i.test(url)?`<a class="soft line" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${ico('book')}${esc(label)} ${ico('ext')}</a>`:''}
const topicIds=new Set(books.flatMap(b=>unitsFor(b).flatMap(u=>u.questions.map((_,i)=>keyAt(u,i)))))
topicIds.add('birthday-v1')
function readScores(){
 const saved=sessionScores.get(scoreKey)||{}
 try{
 const data=JSON.parse(localStorage.getItem(scoreKey))
 if(data&&typeof data==='object'&&!Array.isArray(data)){
 for(const [id,val] of Object.entries(data))if(val===1&&topicIds.has(id))saved[id]=1
 }
 }catch{}
 sessionScores.set(scoreKey,saved)
 return saved
}
function refreshScores(changed=false){
 if(labContext)return
 if(curr){updateScore?.(changed);return}
 if(unit)chooseTopic()
 else if(book)chooseUnit()
}
function profile(){
 const name=window.NewayVault.profileName(),owner=window.NewayVault.progressId()
 const nextKey=owner?baseKey+':'+owner:baseKey
 if(scoreKey!==nextKey){
 scoreKey=nextKey;streak=0;points=readScores()
 refreshScores(true)
 }
 $('profile').innerHTML=ico('user')+'<span>'+esc(name||'Log in')+'</span>'
 $('profile').setAttribute('aria-label',name?'Open profile and notes for '+name:'Sign up or log in')
}
let labCleanup=null,labContext=null
function notes(){window.fieldNotes(labContext||curr||{grade:grade||'',subject:book?.subject||'',unit:unit?.title||''})}
$('vista').innerHTML=art.landscape()
$('notes').innerHTML=ico('notes')+'<span>Notes</span>'
$('notes').onclick=$('profile').onclick=notes
// Capture the active turn when the student asks. This lets a character
// talk about the actual selection without changing the board or score.
let coachSessions=new WeakMap()
function askCoach(name){
 const context=curr||labContext
 if(!context)return
 const scene=context.scene?.()||{}
 const player=name||scene.name||''
 const lesson=scene.lesson||context.lesson
 if(!coachSessions.has(context))coachSessions.set(context,{turns:[]})
 const session=coachSessions.get(context)
 window.fieldAI({...context,lesson,coach:{...scene,player,session}})
}
window.NewayGameCoach=Object.freeze({ask:askCoach})
window.addEventListener('neway-vault-change',()=>{
 coachSessions=new WeakMap()
 document.querySelector('dialog.fai-box[open]')?.close()
})
$('askTop').innerHTML=ico('ai')+'<span>Orbit</span>'
$('askTop').setAttribute('aria-label','Ask Orbit about this activity')
$('askTop').setAttribute('aria-haspopup','dialog')
$('askTop').onclick=()=>askCoach()
$('brand').onclick=()=>nav('grades')
$('navOpen').onclick=()=>{
 $('navlinks').innerHTML=`<a href="index.html">${ico('home')} Home</a><a href="pages/school.html">${ico('user')} Our school</a><a href="pages/news.html">${ico('arrow')} School life</a><a href="pages/library.html">${ico('book')} Library</a><a href="pages/study.html">${ico('star')} Study tools</a><button data-jump="grades" aria-current="page">${ico('grid')} Story Lab</button><button data-jump="hub">${ico('grid')} Simulations</button>`
 $('side').showModal()
}
$('sideClose').onclick=()=>$('side').close()
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-jump]');if(!b)return
 $('side').close();nav(...b.dataset.jump.split('/'))
})
addEventListener('storage',e=>{if(e.key===scoreKey&&e.newValue){points=readScores();refreshScores()}})
addEventListener('neway-vault-change',profile);profile()
function home(){
 app.innerHTML=`<section class="home"><div class="choose"><div class="overline">Neway Challenge Academy</div><h1>Choose your <em>grade</em></h1>
 <p class="intro">Pick a subject to play a story or try a simulation.</p>
 <div class="grades">${Array.from({length:12},(_,i)=>`<button class="pick" aria-label="Grade ${i+1}" style="--tint:${colors[i]}" data-jump="grade/${i+1}"><span>Grade</span><b>${i+1}</b>${art.gradePin(i)}</button>`).join('')}</div>
 <div class="ns-entry"><button class="feature" data-jump="birthday">${ico('star','gold')} Birthday surprise ${ico('arrow')}</button><button class="ns-fast" data-jump="hub">${ico('grid')} Simulations</button><button class="ns-fast" data-jump="circle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 12h9"/><circle cx="12" cy="12" r="1"/></svg>Circle lab</button></div></div>${art.balloon()}</section>`
}
function chooseSubject(){
 const stream=paths?.stream(location.hash.split('/')[2])||'natural'
 const booksHere=books.filter(b=>b.grade===grade&&(!paths||paths.includes(b,stream)))
 const tabs=grade<11?'':`<div class="stream-choice" role="group" aria-label="Choose stream">${[['natural','Natural sciences'],['social','Social sciences'],['languages','More language books']].map(([key,name])=>`<button class="soft" data-jump="grade/${grade}/${key}" aria-pressed="${key===stream}">${name}</button>`).join('')}</div>`
 if(grade>=11)try{sessionStorage.setItem('neway-track-'+grade,stream)}catch{}
 app.innerHTML=`<section class="board">${heading(1)}<div class="sectionHead"><div><div class="overline">Grade ${grade}</div><h1>Choose a subject</h1></div><span class="muted" id="subcount" role="status"></span></div>
 <label class="search">${ico('find')}<input type="search" id="search" aria-label="Search subjects" placeholder="Search subjects…" autocomplete="off"></label>${tabs}<div class="subjects" id="subjects"></div></section>`
 function filter(){
 const term=$('search').value.toLowerCase().trim()
 filters.set(grade+"/"+stream,$('search').value)
 const aliases={'Afaan Oromoo':'afan oromo afaan oromo oromoo', 'General Science':'science ሳይንስ', 'Performing and Visual Arts':'arts music pva', 'Career and Technical Education':'cte', 'Health and Physical Education':'hpe pe', 'English':'እንግሊዝኛ', 'Social Studies':'social science', 'Citizenship Education':'civics', 'Moral Education':'moral citizenship ethics', 'Environmental Science':'environment አካባቢ ሳይንስ'}
 const matches=booksHere.filter(b=>['it','ict'].includes(term)?b.subject==='Information Technology':(b.subject+' '+(aliases[b.subject]||'')+' '+(b.subject==='Mathematics'?'maths ሒሳብ ሂሳብ':b.subject==='Amharic'?'አማርኛ':b.subject==='Environmental Science'?'አካባቢ ሳይንስ':b.subject==='Information Technology'?'ict it':'')).toLowerCase().includes(term))
 $('subcount').textContent=(term?matches.length+' of ':'')+booksHere.length+' subjects'
 $('subjects').innerHTML=matches.map(b=>{let i=subjects.indexOf(b.subject),n=unitsFor(b).length,labs=window.newayLabUI?.models(b.subject,b.grade).length||0;return `<button class="subject" data-jump="subject/${b.id}"><span class="badge" style="--tint:${colors[i%12]}">${keys[i]||"♡"}</span><span><strong>${esc(b.subject)}</strong><small>${n} ${n===1?'level':'levels'}${labs?' · '+labs+' simulations':''}</small></span><span class="push"></span>${ico('arrow')}</button>`}).join('')||'<p>No matches. Try another subject name.</p>'
 }
 $('search').value=filters.get(grade+"/"+stream)||'';$('search').oninput=filter;filter()
}
function chooseUnit(){
 const dialogueUnit=window.NewayDialogue?.supported(book.subject)
 const us=unitsFor(book),links=fieldLinks(book.reflection?'Citizenship Education':book.subject,grade),gallery=window.newayLabUI?.previews(book)||''
 app.innerHTML=`<section class="board">${heading(2)}<div class="sectionHead"><div><div class="overline">Grade ${grade} · Choose a unit${gallery?" or simulation":""}</div><h1>${esc(book.subject)}</h1></div>${ext(book.pdfUrl||book.sourceUrl,book.pdfUrl?'Textbook':'Book source')}</div>
 ${gallery}${(['Mathematics','Physics'].includes(book.subject)&&grade>=(book.subject==='Mathematics'?7:9))?`<button class="soft path-hub" data-jump="hub/${book.subject==='Mathematics'?'point-plotter':'gravity-drop'}/${book.id}">${ico('grid')} ${book.subject==='Mathematics'?'Coordinate point plotter':'Gravity &amp; free fall'} ${ico('arrow')}</button>`:''}${gallery?'<h2 class="ns-lesson-title">Units</h2>':''}
 <div class="unitGrid">${us.map(u=>{let n=dialogueUnit?window.NewayDialogue.completed(book,u.number):u.questions.filter((_,i)=>points[keyAt(u,i)]).length;const count=dialogueUnit?9:u.questions.length;return `<button class="unit" data-jump="unit/${book.id}/${u.number}"><span class="badge" style="--tint:${colors[(u.number-1)%12]}">${u.number}</span><span><strong>${esc(window.NewayDialogue?.topic(book,u.number)||u.title)}</strong><small>Unit ${u.number} · Level ${u.number} · ${n}/${count} complete${dialogueUnit&&n===9?" · ✓ Mastered":""}${u.extra?' · Supplemental':''}</small><progress class="path-progress" aria-label="Unit ${u.number} progress" value="${n}" max="${count}"></progress></span><div class="push"></div>${ico('arrow')}</button>`}).join('')}</div>
 <h2>Extra Study Tools${dialogueUnit?"":" &amp; Simulations"}</h2><p class="muted">${esc(book.subject)} study sites · Each opens in a new tab.</p>
 <div class="resources">${links.map(l=>`<a class="repo" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><span><strong>${esc(l.title)}</strong><small>${esc(l.description)}</small></span><div class="push"></div>${ico('ext')}</a>`).join('')}</div></section>`
}
function dialogue(start){
 app.innerHTML=`<section class="board">${heading(3)}<div id="d16-host"></div></section>`
 $('askTop').hidden=false
 if(start!=null)try{history.replaceState(null,'','#unit/'+book.id+'/'+unit.number)}catch{}
 labCleanup=window.NewayDialogue.mount($('d16-host'),book,unit.number,{
  start,
  onSelect(i,step,title,checkDraft){
   const scene=()=>({name:app.querySelector('.d16-speaker strong')?.textContent,goal:step.setup,
     tip:step.hint,checkDraft,task:step.line})
   curr={grade,subject:book.subject,lang:'en',bookId:book.id,unit:window.NewayDialogue.topic(book,unit.number),unitNumber:unit.number,id:keyAt(unit,i),topic:title,lesson:{question:step.line,answer:step.answer,hint:step.hint,explanation:step.why},unitLessons:unit.questions,extra:true,bookOnly:true}
   curr.scene=scene
  },
  onComplete(i,fresh){
   chime(true)
   if(!fresh)return
   points=readScores();points[keyAt(unit,i)]=1
   try{localStorage.setItem(scoreKey,JSON.stringify(points))}catch{}
  }
 })
}
function chooseTopic(){
 app.innerHTML=`<section class="board">${heading(3)}<div class="overline">Unit ${unit.number} · Level ${unit.number}</div><h1>${esc(unit.title)}</h1>
 <p class="muted">Choose a topic. The smaller steps are practice activities grouped for this level.${unit.extra?' This lesson supplements the textbook.':''}</p>
 ${book.id==='g4-mathematics'&&unit.number===2?`<button class="topic ${points['birthday-v1']?'won':''}" data-jump="birthday"><span class="badge">★</span><strong>Birthday surprise · Bonus story${points['birthday-v1']?' · Complete':''}</strong><span class="push"></span>${ico(points['birthday-v1']?'check':'arrow')}</button>`:''}
 ${unit.questions.map((q,i)=>{let done=!!points[keyAt(unit,i)];return `<button class="topic ${i%3?'sub':''} ${done?'won':''}" data-jump="play/${book.id}/${unit.number}/${i}"><span class="badge">${codeFor(unit,i)}</span><strong>${esc(book.reflection?unit.title:titleFor(book,unit,i))}${done?'<span class="path-done"> ✓ Complete</span>':''}</strong><span class="push"></span>${ico(done?'check':'arrow')}</button>`}).join('')}</section>`
}
function lab(id){
 const selected=window.newayLabUI?.models(book.subject,grade).find(m=>m.id===id)
 if(!selected)return chooseUnit()
 labContext={grade,subject:book.subject,topic:selected.title,unit:'Simulations'}
 app.innerHTML=`<section class="board ns-board">${heading(3)}<div id="labHost"></div></section>`
 labCleanup=window.newayLabUI.mount($('labHost'),book,id,next=>nav('sim',book.id,next))
}
function birthday(){
 grade=4;book=books.find(b=>b.id==='g4-mathematics');unit=unitsFor(book).find(u=>u.number===2)
 const lesson=window.birthdayStory.make()
 curr={id:'birthday-v1',grade,bookId:book.id,subject:book.subject,lang:'en',unitNumber:2,unit:'Unit 2 · Addition and subtraction',topic:'Birthday surprise · Age word problems',lesson,unitLessons:[lesson],extra:true,practiceEnglish:true,bookOnly:true,visual:paths.numberLine(lesson.then,lesson.years),applyLesson:paths.age,videoId:'EQrCdEF3vNE'}
 curr.scene=()=>{
   const candles=parseInt(app.querySelector('[data-bd="count"]')?.textContent,10)||0
   const goal=Number(lesson.answer)
   const tip=candles===goal?'Your candles match! Choose Surprise! to celebrate.':
     candles<lesson.then?'Tap the cake until you reach the age in the photo. Then add a candle for each birthday since.':
     candles<goal?'Keep adding candles. Count a new year for every step after '+lesson.then+'.':
     'Try removing a candle at a time. Count the birthdays since the photo again.'
   const checkNumber=n=>n===goal?'That matches the age in the photo plus the birthdays since. Try it on the cake.':
     n<goal?'That’s a little low. Start with the age in the photo and count forward once for every birthday.':
     'That’s too many. Count the birthdays after the photo, without counting the starting year twice.'
   return {goal:lesson.question,task:app.querySelector('[data-bd="count"]')?.textContent,tip,checkNumber}
 }
 document.body.classList.add('playing');$('askTop').hidden=false
 labCleanup=window.birthdayStory.mount(app,lesson,{
  back:()=>nav('unit',book.id,'2'),replay:()=>nav('birthday'),
  sound,total,streak:()=>streak,
  toggleSound(){sound=!sound;try{localStorage.setItem('neway-story-sound',sound?'on':'off')}catch{}chime(true);return sound},
  report(ok){
   chime(ok)
   let awarded=false
   if(!ok)streak=0
   else{
    burst();points=readScores()
    ++streak
    if(!points['birthday-v1']){
     awarded=true;points['birthday-v1']=1
     try{localStorage.setItem(scoreKey,JSON.stringify(points))}catch{}
    }
   }
   return {total:total(),streak,awarded}
  }
 })
 updateScore=()=>{const el=app.querySelector('[data-bd="score"]');if(el)el.textContent=total()+' pts · '+streak+' streak'}
}
function reading(){
 const lesson=unit.questions[0],id=keyAt(unit,0)
 curr={grade,subject:book.subject,unit:unit.title,unitNumber:1,bookId:book.id,id,topic:unit.title,lesson,extra:true,bookOnly:true}
 $('askTop').hidden=false
 app.innerHTML=`<section class="board">${heading(3)}<div class="overline">Grade ${grade} · Supplemental reading</div><h1>${esc(unit.title)}</h1><div class="path-read"><h2>${esc(lesson.question)}</h2><p>${esc(lesson.hint)}</p><details><summary>One way to help</summary><p>${esc(lesson.answer)} ${esc(lesson.explanation)}</p></details><button id="reflect" class="soft">Write a reflection</button><button id="finished" class="mainBtn">Mark as read</button></div></section>`
 $('reflect').onclick=notes
 $('finished').onclick=()=>{points=readScores();points[id]=1;try{localStorage.setItem(scoreKey,JSON.stringify(points))}catch{}nav('unit',book.id,'1')}
}
function route(){
 labCleanup?.();labCleanup=null;labContext=null
 const [state,id,num,item]=location.hash.slice(1).split('/')
 $('side').close();document.querySelectorAll('dialog[open]').forEach(d=>{
 if(d.id==='field-notes-drawer')d.querySelector('.fn-bar button').click()
 else d.close()
 })
 updateScore=null
 document.body.classList.remove('playing');$('askTop').hidden=true;curr=null;book=null;unit=null;grade=0
 window.scrollTo(0,0)
 if(state==='birthday'&&window.birthdayStory)return birthday()
 if(state==='hub'&&window.newayHub){
  const ref=books.find(b=>b.id===num)
  if(ref&&window.NewayDialogue?.supported(ref.subject)){book=ref;grade=ref.grade;return chooseUnit()}
  labCleanup=window.newayHub.mount(app,{lab:id,grade:ref?.grade,book:ref,openStory:()=>nav('birthday'),context:info=>{
   labContext=paths.assist(info)
   $('askTop').hidden=!labContext
  }})
  return
 }
 if(state==='circle'&&window.newayCircle){
 labContext={subject:'Mathematics',topic:'Circle lab',unit:'Simulations'}
 app.innerHTML=`<section class="board ns-board"><div class="crumbs">${chip('Grades','grades')}<span>›</span>Mathematics</div><div id="labHost"></div></section>`
 labCleanup=window.newayCircle.mount($('labHost'))
 return
 }
 if(state==='grade'&&Number(id)>=1&&Number(id)<=12&&Number.isInteger(+id)){grade=+id;return chooseSubject()}
 if(!['subject','unit','play','sim'].includes(state)||!(book=books.find(b=>b.id===id)))return home()
 grade=book.grade;if(state==='sim')return lab(num);if(state==='subject'||!(unit=unitsFor(book).find(u=>u.number===Number(num))))return chooseUnit()
 if(window.NewayDialogue?.supported(book.subject))return dialogue(state==='play'&&/^[0-8]$/.test(item)?+item:undefined)
 if(state!=='play'||!/^\d+$/.test(item)||!unit.questions[+item])return chooseTopic()
 if(book.reflection)return reading()
 play(+item)
}
function chime(positive){
 if(!sound)return
 try{audio??=new AudioContext();audio.resume();(positive?[523,659,784]:[330,261]).forEach((n,i)=>{
 const o=audio.createOscillator(),v=audio.createGain(),at=audio.currentTime+i*.105;o.type='sine';o.frequency.value=n;o.connect(v);v.connect(audio.destination);v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(.075,at+.025);v.gain.exponentialRampToValueAtTime(.0001,at+.38);o.start(at);o.stop(at+.4)
 })}catch{}
}
function burst(){
 const sparks=document.createElement('div');sparks.className='starburst';sparks.setAttribute('aria-hidden','true')
 sparks.innerHTML=Array.from({length:29},(_,i)=>`<i style="--x:${Math.random()*99}%;--d:${.65+Math.random()}s;--c:${colors[i%12]}">${i%2?'✦':'★'}</i>`).join('')
 document.body.append(sparks);setTimeout(()=>sparks.remove(),1750)
}
const archive={
 'Afaan Oromoo':['Sagalee keenya','Raadiyoon mana barumsaa ergaa gabaabaa dabarsa. Jechoota walitti hidhi.'],
 Amharic:['የትምህርት ቤታችን ጋዜጣ','የጋዜጣችን ጽሑፍ ተዘበራርቋል። ከማተማችን በፊት ቃላቱን በትክክል አስቀምጡ።'],
 English:['The morning edition','A gust of wind scattered our print proofs. Help me rebuild the school paper before the editor arrives.'],
 'Environmental Science':['የአካባቢያችን መሪ መጽሐፍ','የመስክ ማስታወሻዎቻችን ተደበላልቀዋል። ለክፍላችን ትክክለኛውን መረጃ እናስቀምጥ።'],
 Biology:['The field journal','Our nature club is printing a field guide. Help me match the loose labels to the observations.'],
 Chemistry:['The science exhibit','The labels came loose from our science exhibit. Restore the display so visitors can follow the evidence.'],
 Physics:['The workshop log','We’re sending a new workshop manual to the science club. Repair the entries before I bind the pages.'],
 Mathematics:['The makers’ ledger','Our school makers’ club needs its calculations back in order. Let’s repair the ledger together.'],
 Geography:['Atlas makers','I found the missing notes for our atlas. Help me place them on the right entries.'],
 History:['The museum opening','Our class is curating a history exhibit. Use the evidence to put the captions back in order.'],
 Agriculture:['Farm radio','Our school garden club is recording a radio guide. Put the growers’ notes back together.'],
 Economics:['Market report','It’s market day. Rebuild the key facts in our student newspaper’s market column.'],
 'Information Technology':['The file rescue','I recovered our club’s files. Can you match their labels with the right records?'],
 'Social Studies':['The travelling exhibit','Our display is visiting another school. Help me restore the captions before we pack it.'],
 'Citizenship Education':['Class council','Our class council needs a clear guide for its next meeting. Restore the missing notes.'],
 'Health and Physical Education':['Team handbook','Our captain has a stack of mixed-up training notes. Help us finish the team handbook.'],
 'Performing and Visual Arts':['Backstage','The programme for our arts festival is mixed up. Help me restore the entries.'],
 'Career and Technical Education':['The repair shop','The workshop team lost some labels. Help us put our project log back in order.']
}
function archiveGame(root,ctx,report){
 const lesson=ctx.lesson,library=ctx.unitLessons,pos=library.indexOf(lesson)
 const others=[...library.slice(pos+1),...library.slice(0,pos)].filter(q=>q.answer!==lesson.answer&&q.question!==lesson.question&&q.question.length<105)
 const rows=[lesson]
 if(others.length&&lesson.question.length<105)rows.push(others[0])
 const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const options=mix([...new Set([...rows.map(q=>String(q.answer)),...lesson.wrong.slice(0,2).map(String)])])
 const am=ctx.lang==='am',om=ctx.lang==='om',chosen=rows.map(()=>''),word=am?'መልስ':om?'Deebii':'Label'
 const directions=am?'ቦታውን ይምረጡ፤ ከዚያ ተስማሚውን መልስ ይንኩ።':om?'Bakka duwwaa filadhu. Achiin deebii isaa tuqi.':'Pick a space, then tap a label or drag it into place.'
 let active=0
 ctx.scene=()=>{
   const item=rows[active],value=chosen[active]
   const task=word+' '+(active+1)+(value?' · '+value:'')
   let tip=item.hint||directions
   if(!am&&!om){
     if(!value)tip=directions+' '+tip
     else if(value!==String(item.answer))tip='Take another look at that label. '+tip
     else tip=chosen.includes('')?'That label fits! Select an empty space to work on the next one.':'That label fits. Print the page to check all your choices.'
   }
   return {name:'Miki',lesson:item,task,goal:item.question,tip}
 }
 root.innerHTML=`<div class="formrow"><strong>${esc(unit.title)}</strong><small>${am?'መዝገብ':om?'Galmee':'Entry'} ${ctx.code}</small></div><p class="instructions">${directions}</p><div id="proof"></div>
 <div class="tokens" id="tokens"></div><div class="rowBtns"><button class="soft" id="clear">${am?'አጽዳ':om?'Haqi':'Clear'}</button><button class="mainBtn" id="publish">${am?'አረጋግጡ':om?'Mirkaneessi':'Print page'} ${ico('check')}</button></div>`
 function patch(value){
 report.changed?.()
 const used=chosen.indexOf(value);if(used!==-1)chosen[used]=chosen[active]
 chosen[active]=value
 const free=chosen.indexOf('');if(free!==-1)active=free
 redraw()
 }
 function redraw(){
 const current=document.activeElement?.dataset
 const selector=current?.slot!==undefined?'[data-slot="'+current.slot+'"]':current?.label!==undefined?'[data-label="'+current.label+'"]':null
 $('proof').innerHTML=rows.map((q,i)=>{
 const field=`<button type="button" data-slot="${i}" class="slot" aria-label="${word} ${i+1}${chosen[i]?', '+esc(chosen[i]):''}" aria-pressed="${i===active}">${esc(chosen[i]||word+' '+(i+1))}</button>`
 const prompt=esc(q.question).replace(/^Complete the statement: /,'')
 return `<div class="paper">${/_{3,}/.test(prompt)?prompt.replace(/_{3,}/,()=>field):prompt+' '+field}</div>`
 }).join('')
 $('tokens').innerHTML=options.map((v,i)=>`<button type="button" data-label="${i}" draggable="true" class="${chosen.includes(v)?'chosen':''}">${esc(v)}</button>`).join('')
 for(let b of $('tokens').children){b.onclick=()=>patch(options[+b.dataset.label]);b.ondragstart=e=>e.dataTransfer.setData('text/plain',b.dataset.label)}
 for(let b of root.querySelectorAll('[data-slot]')){
 b.onclick=()=>{active=+b.dataset.slot;redraw()}
 b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();const i=e.dataTransfer.getData('text/plain');if(/^\d+$/.test(i)&&options[i]){active=+b.dataset.slot;patch(options[i])}}
 }
 if(selector)root.querySelector(selector)?.focus({preventScroll:true})
 }
 $('clear').onclick=()=>{report.changed?.();active=0;chosen.fill('');redraw()}
 $('publish').onclick=()=>{
 const blank=chosen.indexOf('')
 if(blank!==-1){
 active=blank;redraw()
 $('feedback').hidden=false;$('feedback').textContent=word+' '+(blank+1)+' · '+directions
 root.querySelector('[data-slot="'+blank+'"]')?.focus()
 return
 }
 const wrong=rows.findIndex((r,i)=>chosen[i]!==String(r.answer))
 if(wrong>=0){active=wrong;redraw();const q=rows[wrong];report(false,word+' '+(wrong+1)+' · '+q.hint+'\n'+q.explanation)}
 else report(true,lesson.explanation)
 }
 redraw()
}
function garden(root,ctx,report){
 const [p,w]=ctx.lesson.question.match(/\d+/g).map(Number),goal=p/2-w,max=goal+4
 let width=goal-4,phase=0,drag=false,packs=0
 ctx.scene=()=>{
   const delta=p-2*(width+w)
   const task=phase?packs+' packets · '+goal+' m × '+w+' m':width+' m long · '+w+' m wide'
   const tip=phase?(packs===goal*w?'Every bed has one packet. Choose Plant seeds.':
     (packs<goal*w?'There are empty beds. ':'You have extra packets. ')+'Count '+w+' rows of '+goal+' beds. You need one packet per bed.'):
     delta===0?'The fence fits exactly. Choose Set fence to start planting.':
       'Your fence uses '+(p-delta)+' m of the '+p+' m available. '+(delta>0?'Increase':'Reduce')+' the length. Each metre changes two opposite sides of the fence.'
   const checkNumber=n=>{
     if(phase)return n===goal*w?'That covers every bed. Try planting!':
       'Check your packet count against '+w+' rows with '+goal+' beds in each.'
     const used=2*(n+w)
     return used===p?'Exactly. Both lengths and both widths fit the fence. Try setting it now.':
       'A length of '+n+' m would use 2 × ('+n+' + '+w+') = '+used+' m of fencing. That’s '+Math.abs(p-used)+' m '+(used<p?'short.':'too much.')
   }
   return {name:'Miki',task,goal:$('storyText').textContent,tip,checkNumber}
 }
 const am=ctx.lang==='am'
 const render=()=>{
 const cols=phase?goal:max
 root.innerHTML=`<div class="formrow"><strong>${phase?'2 · Fill the beds':'1 · Set the fence'}</strong><small>${w} m wide · ${p} m of fencing</small></div>
 <div class="garden" aria-label="Garden plot" id="garden" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${w},1fr)">${'<i></i>'.repeat(cols*w)}</div>
 <div class="gardenControls"><button class="icon" id="less" aria-label="Decrease">−</button><input id="size" type="range" aria-label="${phase?'Seed packets':'Plot length'}" min="${phase?0:1}" max="${phase?w*goal+20:max}" value="${phase?packs:width}"><button class="icon" id="more" aria-label="Increase">+</button><strong id="measure"></strong></div>
 <div class="formrow"><span id="used"></span><button id="apply" class="mainBtn">${phase?'Plant seeds':'Set fence'} ${ico('arrow')}</button></div>`
 const bar=$('size'),plot=$('garden')
 function change(v){
 report.changed?.()
 bar.value=v;if(phase)packs=+bar.value;else width=+bar.value
 $('measure').textContent=phase?packs+' packs':width+' m'
 $('used').textContent=phase?width+' m × '+w+' m':2*(width+w)+' / '+p+' m used'
 for(let j=0;j<plot.children.length;j++){
 const col=j%cols,row=Math.floor(j/cols),inside=col<width
 const name=(inside?(!phase?'marked ':row*goal+col<packs?'in ':''):'')+(col===width-1?'edge':'')
 if(plot.children[j].className!==name)plot.children[j].className=name
 }
 }
 bar.oninput=()=>change(bar.value);$('less').onclick=()=>change(+bar.value-1);$('more').onclick=()=>change(+bar.value+1)
 function paint(e){
 const r=plot.getBoundingClientRect(),col=Math.max(1,Math.min(cols,Math.ceil((e.clientX-r.left)*cols/r.width))),row=Math.max(0,Math.min(w-1,Math.floor((e.clientY-r.top)*w/r.height)))
 change(phase?row*goal+Math.min(goal,col):col)
 }
 plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);drag=true;paint(e)}
 plot.onpointermove=e=>{if(drag)paint(e)};plot.onpointerup=plot.onpointercancel=()=>drag=false
 $('apply').onclick=()=>{
 if(!phase){
 if(width!==goal)return report(false,`${width>goal?'You need '+2*(width-goal)+' m more fence. Reduce':'You have '+2*(goal-width)+' m of fence left. Increase'} the length by half the difference. Perimeter counts both lengths and both widths. Halve ${p}, then subtract ${w} to find the length.`)
 phase=1;drag=false;chime(true);render();$('size').focus({preventScroll:true});$('storyText').textContent='The fence fits! Each square metre needs one seed packet. Slide or drag to fill every bed without wasting a packet.'
 $('feedback').textContent='The length is '+goal+' m. Count rows and columns to find the area.';$('feedback').hidden=false;$('scene').classList.remove('miss');return
 }
 if(packs!==goal*w)return report(false,`You have ${packs<goal*w?'empty beds':'extra packets'}. Area counts squares inside the fence. Multiply ${goal} metres by ${w} metres for the number of 1 m² plots.`)
 report(true,`${goal} × ${w} = ${goal*w} m². Every bed has seeds. ${am?'ስፋት = ርዝመት × ወርድ።':'The fence measures the boundary and the seeds cover the area.'}`)
 }
 change(phase?0:width)
 }
 render()
}
function diagram(q){
 const [p,w]=q.question.match(/\d+/g).map(Number),n=p/2-w
 return `<svg viewBox="0 0 330 166"><rect x="37" y="32" width="260" height="110" rx="3" fill="#d5f3de" stroke="#168676" stroke-width="2"/>${Array.from({length:n-1},(_,j)=>`<path d="M${37+(j+1)*260/n} 32v110" stroke="#85bca4"/>`).join('')}${Array.from({length:w-1},(_,j)=>`<path d="M37 ${32+(j+1)*110/w}h260" stroke="#85bca4"/>`).join('')}<g font-size="14" text-anchor="middle" fill="#14264a"><text x="166" y="22">${n} m</text><text x="17" y="92">${w} m</text><text x="166" y="161">${n} × ${w} = ${n*w} m²</text></g></svg>`
}
function play(i){
 const lesson=unit.questions[i],kind=special(book,unit,lesson),id=keyAt(unit,i)
 const lang=book.subject==='Afaan Oromoo'?'om':book.subject==='Amharic'||/[\u1200-\u137f]/.test(lesson.question)?'am':'en'
 const title=titleFor(book,unit,i),code=codeFor(unit,i)
 curr={id,grade,subject:book.subject,lang,unit:'Unit '+unit.number+' · '+unit.title,topic:unit.title+' · '+code+' · '+title,bookId:book.id,lesson,unitLessons:unit.questions,code,
 unitNumber:unit.number,pages:unit.title.match(/(\d+)\s*[–-]\s*(\d+)/)?.slice(1).map(Number),extra:!!unit.extra,
 pdfUrl:window.readRef.includes(book.id)?book.referenceCopy?.url:book.pdfUrl,
 diagram:lesson.diagram||null,visual:kind==='plant'?window.plantDiagram:kind==='garden'?diagram(lesson):kind==='map'?window.mapDiagram:window.conceptIllustration(book,unit,lesson)}
 if(kind==='plant'){
 curr.lesson={question:'How does a rhizome produce new shoots?',answer:'Buds at nodes along the underground stem can grow into shoots.',hint:'Look for the small buds on the horizontal stem.',explanation:'The shoots can become independent plants when the connecting rhizome dies. This is vegetative propagation. Grade 9 Biology, PDF page 86.'}
 }
 const [P,W]=lesson.question.match(/\d+/g)||[]
 if(kind==='workshop'){
  curr.workshop=window.newayWorkshop.identify(book,unit,lesson)
  curr.visual=window.newayWorkshop.illustrate(curr)||curr.visual
 }
 const custom={
 spelling:kind==='spelling'?window.wordBindery.scene(lesson):null,
 market:kind==='market'?window.marketStory.scene(lesson):null,
 workshop:kind==='workshop'?window.newayWorkshop.scene(curr.workshop,lesson):null,
 map:['የከተማችን ካርታ','ሳራ አዲስ ነች። መንገዷን እንድታገኝ ካርታውን አሟሉ።'],
 garden:[title,`Our school has ${P} m of fencing and a garden ${W} m wide. Drag across the soil to use all the fencing. Then we can plant!`],
 bus:['የጠቦቶቹ ጉዞ','ጠቦቶቹን ወደ እርሻው እንውሰዳቸው። ከመነሳታችን በፊት በአውቶቡሱ ውስጥ ያሉትን ጠቦቶች እንቁጠር።'],
 plant:['The hidden garden','Our class found a rhizome under the soil. Mark two places where its buds could send up new shoots.'],
 weather:['Simien weather station','Gela needs a midday temperature for the mountain weather report. Follow the morning rise on the number line.']
 }
 const [name,story]=custom[kind]||(lang==='am'&&book.subject!=='Environmental Science'&&book.subject!=='Amharic'?['የክፍላችን መዝገብ','የትምህርት ማስታወሻችን ተዘበራርቋል። የጎደሉትን መረጃዎች በትክክለኛው ቦታ እናስቀምጥ።']:archive[book.subject])||['The lost pages','Repair the mixed-up entries before our school exhibition opens.']
 document.body.classList.add('playing');$('askTop').hidden=false
 app.innerHTML=`<section class="stage"><div class="scene" id="scene"><div class="story">
 <div class="score"><button data-jump="unit/${book.id}/${unit.number}">${ico('back')} Topic ${code}</button><span id="score"></span><button id="audio" aria-label="Sound effects"></button></div>
 <h1>${esc(name)}</h1>
 <div class="speech"><b>Miki · Grade ${grade} · ${esc(book.subject)}</b><div id="storyText">${esc(story)}</div></div>
 <div class="storyPerson"><button type="button" id="askMiki" class="cast-guide" aria-label="Ask Miki for help">${art.face()}<span>Ask Miki</span></button></div></div>
 <div class="work"><div class="bench"><div id="workbench"></div><div class="outcome" role="status" id="feedback" hidden></div><div class="rowBtns" id="steps"></div></div></div>
 </div></section>`
 window.NewayDialogue.guide($('askMiki'),'Miki',()=>{ $('storyText').textContent=lesson.hint||story })
 const meter=()=>{$('score').innerHTML=ico('star','gold')+total()+' pts · '+streak+' streak';$('audio').innerHTML=ico(sound?'sound':'mute');$('audio').setAttribute('aria-pressed',sound)}
 $('audio').onclick=()=>{sound=!sound;try{localStorage.setItem('neway-story-sound',sound?'on':'off')}catch{}meter();chime(true)}
 meter()
 const root=$('workbench')
 curr.scene=()=>{
   const task=root.querySelector('[data-ws="summary"],[data-word="read"],[data-sm="reading"],.mk-manifest output,output')?.textContent
   const goal=$('storyText').textContent
   const tip=root.querySelector('.sm-story,.map-task > div')?.textContent||curr.lesson.hint||goal
   return {name:'Miki',goal,task,tip}
 }
 let done=false
 updateScore=(changed)=>{if(root.isConnected){if(done&&changed)play(i);else meter()}}
 function report(ok,info){
 if(done||!root.isConnected)return
 const scene=$('scene')
 scene.classList.toggle('miss',!ok);scene.classList.toggle('win',ok)
 $('feedback').hidden=false;$('feedback').textContent=info
 chime(ok)
 if(!ok){
 streak=0;const b=scene.querySelector('.bench');b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')
 }else{
 done=true;root.inert=true;burst()
 points=readScores()
 if(!points[id]){
 streak++;points[id]=1;$('feedback').textContent='★ +10   '+info
 try{localStorage.setItem(scoreKey,JSON.stringify(points))}catch{$('feedback').textContent+='\nPoints will only last until this page closes. Browser storage is unavailable.'}
 }
 const j=unit.questions.findIndex((_,k)=>k>i&&!points[keyAt(unit,k)])
 const next=j>=0?j:unit.questions.findIndex((_,k)=>!points[keyAt(unit,k)])
 $('steps').innerHTML=`<button class="soft" id="again">Replay</button><button class="mainBtn" data-jump="${next<0?'subject/'+book.id:'play/'+book.id+'/'+unit.number+'/'+next}">${next<0?'Level complete':'Next topic'} ${ico('arrow')}</button>`
 $('again').onclick=()=>play(i)
 }
 meter()
 requestAnimationFrame(()=>{if(root.isConnected)$('feedback').scrollIntoView({block:'nearest',behavior:'smooth'})})
 }
 report.changed=()=>{
 if(done||!root.isConnected)return
 const scene=$('scene')
 if(!scene.classList.contains('miss')&&kind!=='archive')return
 scene.classList.remove('miss');scene.querySelector('.bench').classList.remove('shake')
 $('feedback').hidden=true;$('feedback').textContent=''
 }
 const games={spelling:window.wordBindery?.mount,workshop:window.newayWorkshop?.mount,market:window.marketStory,garden,map:window.mapStory,bus:window.countStory,weather:window.tempStory,plant:window.plantStory,archive:archiveGame}
 games[kind](root,curr,report)
}
if(!location.hash){
 const args=new URLSearchParams(location.search)
 const linked=books.find(b=>b.id===args.get('book'))
 if(linked){
 const chosen=unitsFor(linked).find(u=>u.id===args.get('unit'))
 const dest=chosen?'unit/'+linked.id+'/'+chosen.number:'subject/'+linked.id
 try{history.replaceState(null,'','#'+dest)}catch{location.hash=dest}
 }
}
addEventListener('hashchange',route);route()
})()
