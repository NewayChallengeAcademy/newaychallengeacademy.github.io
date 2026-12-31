// The discovery labs live here. Subject shelves still use the book catalogue.
(() => {
 'use strict'
 const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const fmt=(n,d=2)=>n!==0&&Math.abs(n)<10**-d?String(+n.toPrecision(4)):String(+n.toFixed(d))
 const path=(d,color='#173454',width=2,dash='none')=>`<path fill="none" d="${d}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round" stroke-linejoin="round"/>`
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const label=(x,y,t,size=16,c='#183252',align='middle')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${align}" font-weight="900" fill="${c}">${esc(t)}</text>`
 const resetButton='<button type="button" class="ns-soft" data-part="reset">↺ Reset</button>'
 const part=(host,key)=>host.querySelector('[data-part="'+key+'"]')
 const meter=(id,name,min,max,step,start)=>`<label class="ns-control"><span>${name}<output data-part="${id}Value"></output></span><input data-part="${id}" aria-label="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${start}"></label>`
 const show=(root,id,n,units)=>{
  const description=fmt(n)+units
  part(root,id+'Value').textContent=description
  part(root,id).setAttribute('aria-valuetext',description)
 }
 function panel(root,title,help,controls,canvasClass=''){
  root.innerHTML=`<section class="ns" aria-label="${title}">
    <header class="ns-heading"><h2 tabindex="-1" data-part="title">${title}</h2>${resetButton}</header>
    <div class="ns-columns"><div class="ns-left">
      <div class="ns-picture graph-holder"><svg data-part="svg" class="${canvasClass}" role="img" viewBox="0 0 500 300"></svg></div>
      <p class="ns-tip"><b>Try this</b>${help}</p>
    </div><div class="ns-right">${controls}</div></div>
   </section>`
 }
 const worlds=[
  ['Earth',9.81,'#a9e3fb','#62b491','#31785e','#95df91'],
  ['Moon',1.62,'#142d53','#9dabc5','#50597a','#cdd8e9'],
  ['Mars',3.72,'#ffd4aa','#d77c56','#8d493e','#f8a877'],
  ['Venus',8.87,'#fdd77a','#b47952','#824632','#f6b55b']
 ]
 function dropArtwork(i,h,m){
  const [name,g,sky,hills,soil,top]=worlds[i]
  const y=247-h*5
  return `<rect width="500" height="300" fill="${sky}"/>
   ${i===1?repeat(36,n=>dot((19+n*73)%500,(n*37)%230,n%3===0?1.8:1,'#fffbdd'))+dot(386,76,45,'#77d9ed')+path('M355 54l21-9 18 19 15 4 -10 25 -21 -13 -6 16 -14 -23','#1e9873',12):dot(392,64,37,'#fff2af')+path('M367 115h54m-73-6h33m-200-35h39m-48 7h34','#fff9db',6)}
   <path fill="${hills}" d="M0 180l77 -43 34 9 47 -44 85 94 59 -36 24 12 73 -58 52 32 49 -30V300H0Z"/>
   <path fill="${top}" d="M0 218Q135 151 256 221T500 178V300H0Z"/>
   <rect y="263" width="500" height="37" fill="${soil}"/>
   ${repeat(9,n=>dot(25+n*59,276+(n%3)*6,3,top))}
   <path fill="#19395b" d="M30 244h160l12 19H17Z"/>
   <rect x="95" y="34" width="31" height="214" fill="#fff5d5" stroke="#183756" stroke-width="4" rx="6"/>
   ${repeat(9,n=>label(77,252-n*25,(5*n)+'',15,i===1?'#fff5dc':'#193351')+path(`M95 ${247-n*25}h${n%2===0?27:15}`))}
   <rect x="23" y="8" width="173" height="28" rx="13" fill="#173755"/>
   ${label(110,28,'Height in metres',15,'white')}
   <rect x="130" y="${y-4}" width="38" height="9" fill="#f5a728" stroke="#152e47" stroke-width="2" rx="4"/>
   ${path(`M244 ${y}V247`,'#163855',2,'4 7')}
   <rect x="196" y="247" width="96" height="16" rx="5" fill="#17364d"/>
   <rect x="201" y="247" width="86" height="7" rx="3" fill="#ffcf4e"/>
   <g transform="translate(244 ${y})" data-part="ball">
    <circle cx="0" cy="-15" r="15" stroke="#47283b" fill="#f66a55" stroke-width="3"/>
    ${dot(-6,-21,4,'#ffd3b5')}
   </g>
   <g transform="translate(335 164)"><rect width="146" height="73" fill="#fff9e7" rx="14" stroke="#183550" stroke-width="2"/>
    ${label(73,24,name+' · '+m+' kg',17)}${label(73,50,'g = '+g+' m/s²',16,'#106c63')}</g>`
 }
 function drop(root){
  panel(root,'Weight on four worlds','Drop the ball on Earth and on the Moon from the same height. Change just the mass for a second drop. Which measurements change?',
   `<label class="hub-control">World<select data-part="world">${worlds.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
    ${meter('mass','Mass',1,25,1,3)}${meter('height','Starting height',1,40,1,25)}
    <div class="ns-figures">
     <div><small>Weight</small><strong data-part="weight"></strong></div>
     <div><small>Fall time</small><strong data-part="elapsed"></strong></div>
     <div><small>Speed</small><strong data-part="speed"></strong></div>
    </div>
    <div class="ns-line"><button type="button" data-part="go" class="ns-cta">Drop ball</button><button class="ns-soft" data-part="rewind" type="button">Return to top</button></div>
    <p class="ns-why" role="status" data-part="note"></p>`)
  const el=k=>part(root,k),svg=el('svg'),go=el('go')
  let frame=null,running=false,t=0,h,m,i,g,landing,ball,origin,previous=null
  function stop(){
   running=false
   if(frame!=null)cancelAnimationFrame(frame)
   frame=null
  }
  function position(){
   const travel=Math.min(h,g*t*t/2)
   ball.setAttribute('transform',`translate(244 ${fmt(247-5*(h-travel),5)})`)
   el('elapsed').textContent=t.toFixed(2)+' s'
   el('speed').textContent=(g*t).toFixed(2)+' m/s'
   el('rewind').disabled=!running&&t===0
  }
  function reset(){
   stop()
   t=0;i=+el('world').value;g=worlds[i][1];h=+el('height').value;m=+el('mass').value
   landing=Math.sqrt(2*h/g)
   show(root,'height',h,' m');show(root,'mass',m,' kg')
   el('weight').textContent=fmt(m*g)+' N'
   svg.innerHTML=dropArtwork(i,h,m)
   ball=el('ball')
   svg.setAttribute('aria-label',`${m} kg ball, ${h} m above the landing pad on ${worlds[i][0]}`)
   go.textContent='Drop ball'
   el('note').textContent=`Weight = mass × gravity. ${m} × ${g} = ${fmt(m*g)} N. The ball starts at rest. This model ignores air resistance.`
   position()
  }
  function advance(now){
   if(!running)return
   if(origin===null)origin=now-t*1000
   t=Math.min(landing,Math.max(0,(now-origin)/1000))
   position()
   if(t<landing){frame=requestAnimationFrame(advance);return}
   stop()
   go.textContent='Drop again'
   const record=`${worlds[i][0]} · ${h} m · ${m} kg · ${t.toFixed(2)} s`
   svg.setAttribute('aria-label',`Ball landed on ${worlds[i][0]} after ${t.toFixed(2)} seconds.`)
   el('note').textContent=`Landed! Time = √(2 × ${h} ÷ ${g}) ≈ ${t.toFixed(2)} s. Mass changes weight, but both light and heavy balls fall at the same rate here.`+(previous?' Last drop · '+previous:'')
   previous=record
  }
  go.onclick=()=>{
   if(running){stop();go.textContent='Resume';return}
   if(t>=landing)reset()
   origin=null;running=true;go.textContent='Pause'
   frame=requestAnimationFrame(advance)
  }
  el('rewind').onclick=reset
  el('world').onchange=el('height').oninput=el('mass').oninput=reset
  el('reset').onclick=()=>{previous=null;el('world').value='0';el('mass').value='3';el('height').value='25';reset()}
  reset()
  return stop
 }
 // Only signed constants, x and x² terms are accepted. No script evaluation.
 function polynomial(raw){
  if(!raw.trim())return null
  const s=raw.toLowerCase().replace(/[−–]/g,'-').replace(/²/g,'^2')
  if(s.length>72||/\d\s+\d/.test(s))return false
  const terms=s.replace(/\s/g,'').replace(/^y=/,'').replace(/×/g,'*')
  if(!terms)return false
  let a=0,b=0,c=0
  const rex=/([+-]?)(?:(\d+(?:\.\d*)?|\.\d+)(?:\*?(x)(\^2)?)?|(x)(\^2)?)/y
  let at=0
  while(at<terms.length){
   const match=rex.exec(terms)
   if(!match||at>0&&!match[1])return false
   const k=(match[1]==='-'?-1:1)*Number(match[2]??1)
   if(!Number.isFinite(k)||Math.abs(k)>100)return false
   if(match[4]||match[6])a+=k
   else if(match[3]||match[5])b+=k
   else c+=k
   at=rex.lastIndex
  }
  return x=>a*x*x+b*x+c
 }
 const X=x=>250+21*x,Y=y=>150-21*y
 function grid(){
  return `<rect width="500" height="300" fill="#143150"/>
  ${repeat(23,i=>path(`M${X(i-11)} 0V300`,'#325472',1))}
  ${repeat(15,i=>path(`M0 ${Y(i-7)}H500`,'#325472',1))}
  ${path('M6 150H492l-8-6m8 6 -8 6M250 295V7l-6 8m6-8 6 8','#c6e1e9',1.6)}
  ${repeat(11,i=>i===5?'':label(X(2*i-10),170,String(2*i-10),15,'#dcf1f5'))}
  ${repeat(7,i=>i===3?'':label(238,Y(2*i-6)+5,String(2*i-6),15,'#dcf1f5','end'))}
  ${label(237,168,'0',15,'#dcf1f5')}${label(487,138,'x',17,'#dcf1f5')}${label(263,16,'y',17,'#dcf1f5')}`
 }
 function curve(fn){
  if(!fn)return ''
  // A quadratic Bézier represents a polynomial of degree ≤ 2 exactly.
  const y0=fn(-12),y2=fn(12),y1=2*fn(0)-(y0+y2)/2
  return path(`M${X(-12)} ${Y(y0)} Q250 ${Y(y1)} ${X(12)} ${Y(y2)}`,'#5fe4c3',3.5)
 }
 function marker(x,y){
  const a=X(x),b=Y(y)
  return path(`M250 ${b}H${a}V150`,'#ffe09e',2,'4 4')+dot(a,b,10,'#ffca54')+dot(a,b,4,'#47371b')
 }
 function plot(root){
  panel(root,'Coordinate point plotter','Drag the yellow dot, tap the grid or enter x and y. Can you put the dot on the green graph? Try x² − 4 and find both points where the graph crosses the x-axis.',
   `<div class="ns-pair hub-axes">${['x','y'].map((k,i)=>`<label>${k} coordinate<input type="number" inputmode="text" step="0.5" data-part="${k}" value="${i?2:3}" min="${i?-6:-10}" max="${i?6:10}"></label>`).join('')}</div>
    <label class="hub-control">Equation<input type="text" data-part="formula" autocomplete="off" spellcheck="false" maxlength="72" value="y = 0.5x + 1"></label>
    <div class="ns-line"><button type="button" class="ns-soft" data-part="linear">Line</button><button type="button" class="ns-soft" data-part="square">Quadratic</button><button type="button" class="ns-soft" data-part="plain">Points only</button></div>
    <div class="ns-figures"><div><small>Point</small><strong data-part="point"></strong></div><div><small>Graph at x</small><strong data-part="ordinate"></strong></div></div>
    <p data-part="warning" role="alert" class="ns-warning" hidden></p>
    <p data-part="insight" role="status" class="ns-why"></p>`,'ns-drag')
  const el=k=>part(root,k),svg=el('svg')
  svg.innerHTML=grid()+'<g data-part="ink"></g>'
  function update(){
   const x=el('x').valueAsNumber,y=el('y').valueAsNumber,fn=polynomial(el('formula').value)
   const valid=Number.isFinite(x)&&Math.abs(x)<=10&&Number.isFinite(y)&&Math.abs(y)<=6
   const warning=!valid?'Choose an x from −10 to 10 and a y from −6 to 6.':fn===false?'Use a line or quadratic such as 2x + 1 or x^2 − 4. Each coefficient can be at most 100 in size.':''
   el('warning').textContent=warning;el('warning').hidden=!warning
   el('formula').setAttribute('aria-invalid',String(fn===false))
   const point=valid?`(${fmt(x,5)}, ${fmt(y,5)})`:'—',val=valid&&fn?fn(x):null
   el('point').textContent=point
   el('ordinate').textContent=val===null?'—':'y = '+fmt(val,6)
   el('ink').innerHTML=curve(fn)+(valid?marker(x,y):'')
   const desc=valid&&fn?Math.abs(y-val)<1e-9?'Your point lies on the graph. Substituting its x gives exactly its y.':`At x = ${fmt(x,5)}, the dot is ${y>val?'above':'below'} the graph. Move it ${y>val?'down':'up'} by ${fmt(Math.abs(y-val),6)} to meet the curve.`:'Start at the origin. The first number moves left or right, and the second moves down or up.'
   el('insight').textContent=val!==null&&Math.abs(val)>6?'The graph at this x is outside the movable range. Try a different x or change the equation.':desc
   svg.setAttribute('aria-label','Point '+point+'. '+el('insight').textContent)
  }
  const setFormula=s=>{el('formula').value=s;update()}
  el('linear').onclick=()=>setFormula('y = 0.5x + 1')
  el('square').onclick=()=>setFormula('y = x² − 4')
  el('plain').onclick=()=>setFormula('')
  el('x').oninput=el('y').oninput=el('formula').oninput=update
  el('reset').onclick=()=>{el('x').value='3';el('y').value='2';el('linear').onclick()}
  let pointer
  function move(e){
   if(e.pointerId!==pointer)return
   const mat=svg.getScreenCTM();if(!mat)return
   const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(mat.inverse())
   const round=(k,r)=>Math.max(-r,Math.min(r,Math.round(k*2)/2))
   el('x').value=round((p.x-250)/21,10)
   el('y').value=round((150-p.y)/21,6)
   update()
  }
  svg.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;pointer=e.pointerId;svg.setPointerCapture(pointer);move(e)}
  svg.onpointermove=move
  svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=()=>{pointer=undefined}
  update()
  return ()=>{pointer=undefined}
 }
 const custom=[
  {id:'gravity-scale',title:'Weight on four worlds',subject:'Physics',description:'Drop a ball on four worlds and compare weight, speed and fall time.',draw:()=>dropArtwork(0,27,3),run:drop,keywords:'mass forces motion planet Earth Moon Mars Venus gravity free-fall'},
  {id:'point-plotter',title:'Coordinate point plotter',subject:'Mathematics',description:'Move a point on a grid and draw your own line or quadratic curve.',draw:()=>grid()+curve(x=>x*x/4-4)+marker(4,0),run:plot,keywords:'algebra equations graphs plotter coordinates linear quadratic geometry Cartesian'}
 ]
 const signs={'Mathematics':['π','#ffe08f','math maths ሒሳብ ሂሳብ'],'Physics':['λ','#a0ddfb','ፊዚክስ'],'Chemistry':['Fe','#8adfcb','ኬሚስትሪ'],'Biology':['✿','#aee3a5','ባዮሎጂ'],'Environmental Science':['☀','#ffdca2','አካባቢ ሳይንስ'],'General Science':['⚗','#bcaef8','ሳይንስ'],'Geography':['◎','#8ce3cb','maps ጂኦግራፊ'],'Economics':['↗','#fbc1d7','ኢኮኖሚክስ'],'Agriculture':['♧','#bce7a8','farm'],'Social Studies':['⌖','#ffbd9f','social science'],'Citizenship Education':['⚖','#a7dfed','civics citizenship'],'Performing and Visual Arts':['♫','#f5bfda','pva art music']}
 Object.assign(signs,{
  'Health and Physical Education':['♥','#fec9d7','hpe sports fitness'],
  'Moral Education':['♡','#ffe08f','morals manners kindness'],
  'Information Technology':['01','#8adfcb','it ict digital'],
  'Career and Technical Education':['✎','#fbd4a4','cte tools'],
  'English':['Aa','#c1dbfb','language grammar reading'],
  'Amharic':['ሀ','#ffe08f','አማርኛ language grammar'],
  'Afaan Oromoo':['Q','#bce7a8','afan oromo afaan oromo language grammar'],
  'History':['⌛','#fbd4a4','history ታሪክ events timeline']
 })
 const heading=s=>s==='Mathematics'?'Math':s
 const lower=s=>String(s).trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 const topics={
  'ps-atom':'atom builder periodic table atomic structure isotope',
  'ps-balance':'balancing chemical equations reaction',
  'ps-push':'force motion newton acceleration f ma',
  'ps-current':'electric electricity simple circuits',
  'ps-rail':'speed distance time', 'ps-mirror':'optics light reflection',
  'ps-wave':'waves','ps-density':'float sink buoyancy',
  'geo-contours':'topography topographic map',
  'map-trail':'map scale', 'nature-leaf':'photosynthesis plants oxygen',
  'nature-rain':'rainfall water', 'econ-market':'supply demand prices',
  'injera':'fractions ratios','line-rise':'equations graph linear',
  'parabola':'quadratic graph','circle':'geometry area circumference perimeter'
 }
 const searchTokens=value=>lower(value).split(/\s+/).filter(k=>k&&!/^(simulations?|labs?|and|the|for|of)$/.test(k))
 function catalog(grade){
  const table=new Map()
  for(const book of (window.NewayPaths?.catalog(window.NEWAY_BOOKS) || window.NEWAY_BOOKS)){
   if(grade&&Number(book.grade)!==grade)continue
   const subject=book.subject
   const extras=custom.filter(m=>m.subject===subject&&(subject!=='Mathematics'||Number(book.grade)>=7))
   const entries=[...extras,...window.newayLabUI.models(subject,book.grade)]
   for(const model of entries){
    const key=subject+'/'+model.id
    if(!table.has(key)){
     const description=lower([subject,signs[subject]?.[2],model.title,model.description,model.keywords,topics[model.id],model.goal,model.id,...(model.controls||[]).map(c=>c[0])].join(' '))
     table.set(key,{key,book,model,description,grades:[]})
    }
    table.get(key).grades.push(+book.grade)
   }
  }
  return [...table.values()]
 }
 function preview(entry){
  const {book,model:m,grades}=entry
  const art=m.run?m.draw():m.draw(...m.controls.map(c=>c[4])).art
  const span=grades.length===1?`Grade ${grades[0]}`:grades.at(-1)-grades[0]+1===grades.length?`Grades ${grades[0]}–${grades.at(-1)}`:'Grades '+grades.join(', ')
  return `<button type="button" class="ns-tile" data-hub-open="${esc(entry.key)}" aria-label="Open ${esc(m.title)} · ${esc(book.subject)}">
   <span class="ns-thumb"><svg viewBox="0 0 500 300" aria-hidden="true">${art}</svg><span aria-hidden="true">▶︎</span></span>
   <span class="ns-caption"><small>${esc(heading(book.subject))} · ${span}</small><b>${esc(m.title)}</b><small>${esc(m.description)}</small></span>
  </button>`
 }
 function matches(entry,tokens){
  return tokens.every(k=>entry.description.includes(k))
 }
 const icon=`<svg aria-hidden="true" class="sicon" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>`
 function mount(app,api={}){
  let grade=Number(api.grade||api.book?.grade)
  if(!Number.isInteger(grade)||grade<1||grade>12)grade=0
  let items=catalog(grade)
  let chosen=items.some(e=>e.book.subject===api.book?.subject)?api.book.subject:''
  let cleanup=null,last=null
  app.innerHTML=`<section class="board neway-hub" aria-label="Simulation library">
   <div class="hub-rail">
    <div class="crumbs"><button data-jump="grades" type="button">Grades</button><span>›</span><button data-part="all" type="button">Simulations</button></div>
    ${api.openStory?'<button class="soft hub-story" data-part="story" type="button">Birthday surprise ↗</button>':''}
   </div>
   <h1 data-part="heading" tabindex="-1">Simulations Hub</h1>
   <div class="hub-filters" data-part="filters">
    <label class="search">${icon}<input type="search" aria-label="Search simulations or subjects" placeholder="Search simulations or subjects…" autocomplete="off" maxlength="100" data-part="query"></label>
    <select data-part="grade" aria-label="Filter simulations by grade"><option value="0">All grades</option>${repeat(12,i=>`<option value="${i+1}">Grade ${i+1}</option>`)}</select>
   </div>
   <div data-part="tools" class="hub-rail">
    <p role="status" class="muted" data-part="tally"></p>
    <button type="button" class="soft" data-part="clear" hidden>Clear filters</button>
   </div>
   <div data-part="cards"></div>
   <aside class="ny-sponsor" data-sponsor-slot="lab-directory" aria-label="School sponsor space"><small>School sponsor</small><span>Space available</span></aside>
   <div data-part="detail" hidden>
    <button type="button" class="soft hub-return" data-part="back">← Back to simulations</button>
    <div data-part="lab"></div>
    <div data-part="references"></div>
   </div>
  </section>`
  const el=k=>part(app,k),query=el('query'),grades=el('grade'),cards=el('cards'),lab=el('lab'),title=el('heading')
  const groups=()=>[...new Set(items.map(e=>e.book.subject))].sort()
  grades.value=String(grade)
  function current(entry){
   if(!entry){api.context?.(null);return}
   const {book,model}=entry
   api.context?.({grade:book.grade,subject:book.subject,topic:model?.title||'Simulations',bookId:book.id})
  }
  function close(){
   if(cleanup){const old=cleanup;cleanup=null;old()}
   lab.replaceChildren()
  }
  function showLab(open){
   el('detail').hidden=!open
   for(const block of [cards,el('tools'),el('filters')])block.hidden=open
  }
  function up(){
   title.focus({preventScroll:true})
   window.scrollTo(0,0)
  }
  function links(book){
   const refs=(window.fieldLinks?.(book.subject,book.grade)||[]).filter(l=>/^https:\/\//i.test(l.url))
   if(!refs.length)return ''
   return `<h2>Extra Study Tools &amp; Simulations</h2><div class="resources">${refs.map(l=>`<a class="repo" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><span><strong>${esc(l.title)} ↗</strong><small>${esc(l.description)}</small></span></a>`).join('')}</div>`
  }
  function activate(entry){
   if(!entry)return
   close();showLab(true)
   last=entry
   const {model,book}=entry
   title.textContent=heading(book.subject)+' Simulations'
   current(entry)
   el('references').innerHTML=links(book)
   if(model.run)cleanup=model.run(lab)
   else cleanup=window.newayLabUI.mount(lab,book,model.id,id=>{
    const model=window.newayLabUI.models(book.subject,book.grade).find(m=>m.id===id)
    if(model)activate({book,model,key:book.subject+'/'+id})
   })
   // A long subject picker can push the experiment below the first screen.
   // Keep the original buttons and their listeners in a single disclosure.
   const choices=lab.querySelector('.ns-picker')
   if(choices&&choices.childElementCount>4){
     const list=document.createElement('details'),label=document.createElement('summary')
     list.className='hub-switch'
     label.textContent='Switch simulation'
     choices.before(list)
     list.append(label,choices)
   }
   // Land below the sticky header with the model and first controls in
   // view. The return button and subject switcher stay directly above it.
   const back=el('back')
   back.focus({preventScroll:true})
   requestAnimationFrame(()=>{
     if(back.isConnected&&!el('detail').hidden)
       back.scrollIntoView({block:'start',behavior:'instant'})
   })
  }
  function render(){
   close();showLab(false)
   const tokens=searchTokens(query.value)
   const subjectAliases={math:'Mathematics',maths:'Mathematics',pva:'Performing and Visual Arts',hpe:'Health and Physical Education',cte:'Career and Technical Education',it:'Information Technology',ict:'Information Technology','afan oromo':'Afaan Oromoo','afaan oromo':'Afaan Oromoo',citizenship:'Citizenship Education',moral:'Moral Education'}
   const term=tokens.join(' ')
   const exact=chosen||groups().find(s=>searchTokens(s).join(' ')===term)||(Object.hasOwn(subjectAliases,term)?subjectAliases[term]:'')
   const found=items.filter(e=>exact?e.book.subject===exact:matches(e,tokens))
   const subjects=[...new Set(found.map(e=>e.book.subject))]
   const subject=chosen||(subjects.length===1?subjects[0]:'')
   const home=!chosen&&!tokens.length
   const n=new Set(found.map(e=>e.model.id)).size
   title.textContent=subject?heading(subject)+' Simulations':'Simulations Hub'
   el('clear').hidden=home&&!grade
   el('tally').textContent=`${n} ${n===1?'lab':'labs'}${!subject?' across '+subjects.length+' subjects':''} · ${grade?'Grade '+grade:'All grades'}`
   current(subject&&found.length?{book:found[0].book}:null)
   if(!found.length){
    cards.innerHTML='<p class="hub-empty">No matching labs. Search another topic or clear the grade filter.</p>'
    return
   }
   const tiles=(rows,cls='')=>`<div class="ns-list"><div class="ns-tiles hub-grid ${cls}">${rows.map(preview).join('')}</div></div>`
   if(home){
    const featured=['solar-system','gravity-drop','point-plotter'].map(id=>found.find(e=>e.model.id===id)).filter(Boolean)
    cards.innerHTML=(featured.length?`<h2>Featured labs</h2>${tiles(featured,'hub-featured')}`:'')+`<h2>Browse by subject</h2>
     <div class="subjects">${groups().map(s=>{
      const [glyph,tint]=signs[s]||['✦','#cdeadf']
      const count=items.filter(e=>e.book.subject===s).length
      return `<button class="subject" type="button" data-hub-subject="${esc(s)}"><span class="badge" aria-hidden="true" style="--tint:${tint}">${glyph}</span><span><strong>${esc(s)}</strong><small>${count} simulations</small></span></button>`
     }).join('')}</div>`
   }else{
    cards.innerHTML=subjects.map(s=>(subject?'':`<h2>${esc(heading(s))} Simulations</h2>`)+tiles(found.filter(e=>e.book.subject===s))).join('')+(subject?links(found[0].book):'')
   }
  }
  cards.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.hubSubject){
    chosen=b.dataset.hubSubject;query.value='';render();up()
   }else if(b.dataset.hubOpen)activate(items.find(x=>x.key===b.dataset.hubOpen))
  }
  el('all').onclick=()=>{chosen='';query.value='';render();up()}
  el('clear').onclick=()=>{grade=0;grades.value='0';chosen='';query.value='';items=catalog(grade);render();query.focus()}
  el('back').onclick=()=>{
   render()
   const b=[...cards.querySelectorAll('[data-hub-open]')].find(x=>x.dataset.hubOpen===last?.key)
   if(b){b.focus({preventScroll:true});b.scrollIntoView({block:'center'})}
   else up()
  }
  if(api.openStory)el('story').onclick=()=>api.openStory()
  grades.onchange=()=>{
   grade=+grades.value;items=catalog(grade)
   if(!groups().includes(chosen))chosen=''
   render()
  }
  query.oninput=()=>{chosen='';render()}
  const selected=api.lab&&items.find(e=>e.model.id===api.lab&&(!chosen||chosen===e.book.subject))
  if(selected)activate(selected);else render()
  return close
 }
 window.newayHub=Object.freeze({mount})
})()

