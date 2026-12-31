// Scenarios are selected by the wording and numeric relationships in the lesson.
// Unrecognized lessons stay with the original reading or story activity.
(() => {
'use strict'
const numbers=q=>(q.question.replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g)||[]).map(Number)
const names=['Acacia','Walia','Blue Nile','Simien','Rift Valley','Entoto','Awash','Bale','Lake Tana']
const at=(ctx)=>names[Math.max(0,ctx.unitLessons.indexOf(ctx.lesson))%names.length]
function identify(b,u,q) {
 const [a,c,d,e]=numbers(q),goal=Number(q.answer)
 if(b.subject==='Mathematics'){
  if(/pupils.*sing.*draw.*both/i.test(q.question)&&a-c-d+e===goal&&e<=Math.min(c,d))return 'festival'
  if(/The mean of .* and x|የx አማካይ/i.test(q.question)&&3*d-a-c===goal)return 'water'
  if(/^f\(x\) = \d+x − \d+\. Find x if/.test(q.question)&&goal*a-c===d)return 'press'
 }
 if(b.subject==='Physics'&&/resistor carries/i.test(q.question)&&a===0.5&&c/a===goal)return 'lights'
 if(/^(A walk is .*east.*north|Right triangle legs|Opposite = .*adjacent = |Find magnitude of \()/.test(q.question)&&Math.abs(Math.hypot(a,c)-goal)<1e-6&&goal>0&&c>0)return 'wire'
 return null
}
function title(type,q){
 const [a,b,c]=numbers(q)
 return {festival:`Festival badges · ${a} pupils`,water:/አማካይ/.test(q.question)?`ሦስት የውሃ ማጠራቀሚያዎች · ${c} ሊትር`:`The water station · ${c} L each`,
 lights:`Lantern parade · ${b} V`,press:`The print shop · ${c} posters`,wire:`The festival lights · ${a} × ${b}`}[type]
}
function scene(type,q){
 const [a,b,c,d]=numbers(q)
 if(type==='water'&&/አማካይ/.test(q.question))return ['የትምህርት ቤቱ አትክልት',`ሦስት ቡድኖች አትክልቱን ያጠጣሉ። በመጀመሪያው ዕቃ ${a} ሊትር፣ በሁለተኛው ${b} ሊትር ውሃ አለ። ለእያንዳንዱ ቡድን ${c} ሊትር እንዲደርሰው በሦስተኛው ዕቃ ውሃ ጨምሩ።`]
 const unit=/cm|Opposite/i.test(q.question)?'cm':'m'
 return {
 festival:['One badge each',`We have ${a} pupils at the festival. ${b} sing, ${c} draw and ${d} do both. Give each performer one badge. Everyone left over will help backstage.`],
 water:['Water for three gardens',`Three garden teams need ${c} litres each. We already have ${a} L and ${b} L. Fill the third tank, then open the valves to share the water equally.`],
 lights:['The lantern parade',`Our parade float needs a current of exactly 0.5 A. The model has a ${b} V battery. Adjust its resistance until the needle lines up with the gold mark.`],
 press:['The print shop',`Our art club needs ${c} good posters. The press makes ${a} prints per sheet, but ${b} prints in the whole batch go to colour testing. Set the feed so we have no waste.`],
 wire:['A string of lights',`The two posts on our festival ${unit==='cm'?'model':'map'} are ${Math.abs(a)} ${unit} ${a<0?'west':'east'} and ${b} ${unit} north apart. Unroll a single straight string of lights from the first post to the second. No slack!`]
 }[type]
}
const svg=(alt,body)=>`<svg class="ws-art" viewBox="0 0 440 212" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
const get=(root,key)=>root.querySelector('[data-ws="'+key+'"]')
function festival(root,ctx,report){
 const [p,s,d,both]=numbers(ctx.lesson)
 const vals=[0,0,0],needed=[s-both,both,d-both]
 const names=['Sing only','Both','Draw only']
 root.innerHTML=`<div class="ws"><h2>${at(ctx)} · Badge table</h2>
 <div data-ws="image"></div>
 <div class="ws-groups">${names.map((label,i)=>`<div><span>${label}</span><div class="ws-pair"><button type="button" data-ws="minus${i}" aria-label="Remove one from ${label}">−</button><output data-ws="value${i}">0</output><button type="button" data-ws="plus${i}" aria-label="Add one to ${label}">+</button></div></div>`).join('')}</div>
 <p class="ws-totals" data-ws="tally" aria-live="polite"></p>
 <div class="rowBtns"><button class="soft" data-ws="reset">Clear badges</button><button class="mainBtn" data-ws="go">Open the gates</button></div></div>`
 const count=()=>vals[0]+vals[1]+vals[2]
 // Each badge in the overlap counts for both groups. Read the current
 // board when the player asks, including after a reset or a correction.
 ctx.scene=()=>{
  const [sing,shared,drawOnly]=vals
  const task=names.map((name,i)=>name+' '+vals[i]).join(' · ')+' · Backstage '+(p-count())
  let tip
  if(shared!==both){
   tip=shared>both?'Take a badge out of Both. Each pupil in the middle gets just one badge.':
    count()===p?'Move a badge from an outside section into Both. The middle counts for both groups.':
    'Start in the middle. Put the '+both+' pupils who sing and draw in Both. You have '+shared+' there so far.'
  }else if(sing!==needed[0]||drawOnly!==needed[2]){
   const left=sing!==needed[0],total=left?s:d,placed=left?sing:drawOnly
   const label=left?'Sing only':'Draw only'
   tip='The overlap is right. '+shared+' of the '+total+' '+(left?'singers':'artists')+' are already in Both. '+
    (placed+shared>total?'Remove badges from ':count()===p?'Free a badge from the other side for ':'Add badges to ')+label+'.'
  }else tip='Both groups match. You gave each performer one badge. Open the gates to check your work.'
  const checkNumber=n=>{
   const performers=s+d-both,helpers=p-performers
   if(n===helpers)return 'Yes, '+helpers+' pupils help backstage. The '+performers+' performers each need one badge.'
   if(n===performers)return 'That’s the number of performers. How many of the '+p+' pupils are left backstage?'
   return 'For the backstage count, subtract the number of different performers from '+p+'. Count the '+both+' pupils in Both just once.'
  }
  return {name:'Miki',goal:scene('festival',ctx.lesson)[1],task,tip,checkNumber}
 }
 function draw(){
  const left=p-count()
  for(let i=0;i<3;i++){
   get(root,'value'+i).textContent=vals[i]
   get(root,'minus'+i).disabled=vals[i]===0
   get(root,'plus'+i).disabled=left===0
  }
  get(root,'image').innerHTML=svg('Singers and artists. Pupils who do both are in the overlap.',`
  <rect width="440" height="212" fill="#fff1ce"/>
  <path d="M0 0Q220 55 440 0" fill="none" stroke="#243953" stroke-width="2"/>
  ${Array.from({length:13},(_,i)=>`<path transform="translate(${28+i*32} ${28-0.00058*(i*32-192)**2})" d="M-8 0h16L0 14Z" fill="${['#df5547','#097b78','#e69e23'][i%3]}"/>`).join('')}
  <circle cx="152" cy="122" r="82" fill="#67cfcb" stroke="#075664" stroke-width="2"/>
  <circle cx="288" cy="122" r="82" fill="#f8a2a5" stroke="#8f344b" stroke-width="2"/>
  <path d="M220 76.2a82 82 0 0 1 0 91.6a82 82 0 0 1 0-91.6" fill="#724686"/>
  <g font-size="16" font-weight="900" text-anchor="middle" fill="#122941"><text x="139" y="84">SING</text><text x="301" y="84">DRAW</text>
  <text x="140" y="141" font-size="38">${vals[0]}</text><text x="300" y="141" font-size="38">${vals[2]}</text>
  <text x="220" y="129" font-size="20" fill="white">${vals[1]}</text></g>`)
  get(root,'tally').textContent=`Singers ${vals[0]+vals[1]}/${s} · Artists ${vals[1]+vals[2]}/${d} · Backstage ${left}`
 }
 for(let i=0;i<3;i++)for(const action of ['minus','plus'])get(root,action+i).onclick=()=>{
  report.changed();vals[i]+=action==='plus'?1:-1;draw()
 }
 get(root,'reset').onclick=()=>{report.changed();vals.fill(0);draw()}
 get(root,'go').onclick=()=>{
  if(vals[1]!==both)return report(false,`Put the ${both} pupils who sing and draw in the overlap first. They count towards both groups but need only one badge each.`)
  if(vals[0]!==needed[0]||vals[2]!==needed[2]){
   const sing=vals[0]!==needed[0]
   return report(false,`Adjust “${sing?'Sing':'Draw'} only”. Subtract the ${both} shared pupils from the group total of ${sing?s:d}. Each circle includes its overlap.`)
  }
  report(true,`The gates are open! ${s} + ${d} − ${both} = ${count()} pupils perform, so ${p} − ${count()} = ${p-count()} help backstage.`)
 }
 draw()
}
function water(ctx){
 const [a,b,c]=numbers(ctx.lesson),am=ctx.lang==='am',goal=c*3-a-b,max=Math.max(2*c,goal+6)
 const fmt=v=>Number(v.toFixed(2))
 return {min:0,max,step:1,initial:0,unit:am?'ሊትር':'L',label:am?'ሦስተኛ ዕቃ':'Third tank',button:am?'ውሃውን አካፍሉ':'Open valves',
 plot(value,test){
  const mean=(a+b+value)/3
  const levels=test?[mean,mean,mean]:[a,b,value]
  return svg(am?'የውሃ መጠን':'Water levels with the target shown by a gold line',`<rect width="440" height="212" fill="#def6f6"/>
  <path d="M0 92L80 66 180 109 311 76 440 111V212H0Z" fill="#afd8a3"/>
  <path d="M0 134Q125 87 250 138Q365 159 440 110V212H0Z" fill="#5aaf86"/>
  <rect y="166" width="440" height="46" fill="#bed59e"/>
  <path d="M80 164V185H360V164M220 165V185" stroke="#334969" stroke-width="11" fill="none"/>
  <path d="M80 164V185H360V164M220 165V185" stroke="${test?'#52d3f0':'#b7bfd0'}" stroke-width="5" fill="none"/>
  ${levels.map((v,i)=>`<g transform="translate(${35+i*140} 0)">
  <rect x="0" y="20" width="90" height="146" rx="8" fill="#f8fcff" stroke="#213750" stroke-width="3"/>
  <rect class="ws-water" x="3" y="${164-129*v/max}" width="84" height="${129*v/max}" rx="4" fill="#5bcbf3"/>
  <path d="M0 ${164-129*c/max}h90" stroke="#b6680b" stroke-width="4" stroke-dasharray="9 4"/>
  <text x="45" y="57" text-anchor="middle" font-size="19" font-weight="900" fill="#122a45">${fmt(v)} L</text></g>`).join('')}
  ${[150,290].map(x=>`<g stroke="#183959" stroke-width="2"><circle cx="${x}" cy="185" r="12" fill="#ffbd5b"/><path d="M${x-7} 185h14" transform="rotate(${test?0:90} ${x} 185)"/></g>`).join('')}`)
 },
 read(v,test){return am?`ድምር ${a+b+v} ሊትር · ግብ ${c} ሊትር ለእያንዳንዱ`:`Total ${a+b+v} L · ${test?'Shared '+fmt((a+b+v)/3)+' L each':'Target '+c+' L each'}`},
 check(v){
  if(am)return [v===goal,v===goal?`ጥሩ! (${a} + ${b} + ${v}) ÷ 3 = ${c} ሊትር።`:`አማካይ ለማግኘት ድምሩን ለቡድኖቹ ብዛት እናካፍላለን። መጀመሪያ 3 × ${c} አስሉ። ከዚያ ${a} እና ${b} ቀንሱ።`]
  return [v===goal,v===goal?`All three gardens can be watered! (${a} + ${b} + ${v}) ÷ 3 = ${c} L each.`:`The water is ${v<goal?'below':'above'} the gold lines. The mean is the total shared equally. Start with 3 × ${c}, then subtract ${a} and ${b} to find the third amount.`]
 }}
}
function lights(ctx){
 const [target,V]=numbers(ctx.lesson)
 return {min:4,max:36,initial:8,step:1,unit:'Ω',label:'Variable resistor',button:'Light the parade',
 plot(v){
  const current=V/v,theta=Math.min(current,1)*Math.PI,hot=current>0.5
  const bulbs=Array.from({length:7},(_,i)=>`<g transform="translate(${55+i*55} ${15+Math.sin(i*Math.PI/6)*12})"><circle r="12" fill="${hot?'#ffac6c':'#ffe697'}" opacity="${Math.min(current*1.45,1)}"/><circle r="6" fill="${hot?'#ff9965':'#ffe44f'}"/><path d="M-4 -6h8" stroke="#132c4d" stroke-width="6"/></g>`).join('')
  return svg('Model circuit and ammeter with a target of half an ampere',`
  <rect width="440" height="212" fill="#193459"/>
  <path d="M10 0Q220 38 430 0" fill="none" stroke="#91c4bf" stroke-width="2"/>${bulbs}
  <g fill="none" stroke="#d2f2fe" stroke-width="3" stroke-linejoin="round"><path d="M48 108V63H394V179H46V126M20 108H73M32 125H61"/>
  <path d="M142 179l15 -14 14 28 14 -28 14 28 14 -28 14 28 14 -28 14 14" stroke="#ffce57" stroke-width="4"/></g>
  <rect x="140" y="169" width="120" height="19" fill="#193459"/><path d="M140 179h7l10 -14 14 28 14 -28 14 28 14 -28 14 28 14 -28 14 14h7" fill="none" stroke="#ffce57" stroke-width="4"/>
  <path d="M48 108V63H394V179H264M137 179H46V126" fill="none" stroke="#5edec1" stroke-width="4" stroke-dasharray="3 14" stroke-linecap="round" style="animation:ws-charge ${(0.32/current).toFixed(3)}s linear infinite"/>
  <path d="M132 139a88 88 0 0 1 176 0Z" fill="#fff5d9" stroke="#0a203b" stroke-width="4"/>
  <path d="M220 52v21" stroke="#c47b08" stroke-width="8"/>
  <g text-anchor="middle" fill="white" font-size="18" font-weight="900"><text x="85" y="148">${V} V</text><text x="296" y="165">${v} Ω</text>
  <text x="349" y="110" fill="#ffde73" font-size="16">0.5 A</text><text x="149" y="130" fill="#183651">0</text><text x="287" y="130" fill="#183651">1</text></g>
  <path d="M220 136L${220-75*Math.cos(theta)} ${136-75*Math.sin(theta)}" stroke="#cc4231" stroke-width="3" stroke-opacity=".87" stroke-linecap="round"/>
  <circle cx="220" cy="136" r="7" fill="#b63028"/>`)
 },
 read(v){return `${V} V ÷ ${v} Ω = ${(V/v).toFixed(3)} A${V/v>1?' · Off scale':''}`},
 check(v){return [V/v===target,V/v===target?`The lanterns glow steadily. The same voltage across a larger resistance gives less current. R = ${V} V ÷ 0.5 A = ${v} Ω.`:`The current is too ${V/v>target?'high. Increase':'low. Decrease'} the resistance. Ohm’s law gives I = V ÷ R. Find the resistance by dividing ${V} volts by 0.5 amperes.`]}
 }
}
function wire(ctx){
 const [a,b]=numbers(ctx.lesson),x=Math.abs(a),y=b,target=Math.hypot(x,y)
 const unit=/cm|Opposite/.test(ctx.lesson.question)?'cm':'m',left=a>0?100:340,sign=a>0?1:-1,scale=Math.min(245/x,130/y),right=left+sign*x*scale,h=177-y*scale
 return {min:0,max:Math.ceil(target*1.35),step:1,initial:Math.round(target/2),unit,label:'String length',button:'Fasten both ends',
 plot(v){
 const end=left+(right-left)*Math.min(1,v/target),ey=177+(h-177)*Math.min(1,v/target)
 const sag=Math.max(0,(v/target-1)*215)
 return svg('Posts at two corners of a right triangle, with lights taking a diagonal route',`
 <rect width="440" height="212" fill="#1a365c"/>
 <circle cx="219" cy="43" r="23" fill="#ffeba8"/><circle cx="230" cy="36" r="21" fill="#1a365c"/>
 <path d="M0 120L90 64L230 144L380 103L440 62V212H0" fill="#286174"/>
 <path d="M0 171Q126 101 245 170T440 137V212H0" fill="#11615c"/>
 <path d="M${left} 177H${right}V${h}M${right-sign*12} 177v-12h${sign*12}" fill="none" stroke="#c3e5e1" stroke-width="2" stroke-dasharray="4 4"/>
 <g font-size="17" font-weight="900" fill="#fff" text-anchor="middle">
 <text x="${(left+right)/2}" y="201">${x} ${unit}</text><text x="${right+sign*41}" y="${(177+h)/2}">${y} ${unit}</text></g>
 <path d="M${left} 177L${right} ${h}" stroke="#a4c3d8" stroke-dasharray="3 5"/>
 <path d="M${left} 177Q${(left+end)/2} ${(177+ey)/2+sag} ${end} ${ey}" stroke="#fff0ab" stroke-width="3" fill="none"/>
 ${Array.from({length:11},(_,i)=>{let t=i/10;return `<circle cx="${left+(end-left)*t}" cy="${177+(ey-177)*t+2*t*(1-t)*sag}" r="5" fill="${v===target?'#ffdf54':'#b9d1eb'}"/>`}).join('')}
 <g fill="#f96f68" stroke="white" stroke-width="3"><circle cx="${left}" cy="177" r="7"/><circle cx="${right}" cy="${h}" r="7"/></g>`)
 },
 read(v){return `Horizontal ${x} ${unit} · Vertical ${y} ${unit} · String ${v} ${unit}`},
 check(v){return [target===v,target===v?`A perfect fit! The straight-line distance is √(${x}² + ${y}²) = ${target} ${unit}. The two legs would take ${x+y} ${unit}.`:`${v>target?'The string sags. Shorten it.':'The string falls short. Unroll more.'} The two directions meet at a right angle. Square ${x} and ${y}, add those squares, then take the square root for the diagonal.`]}
 }
}
function press(ctx){
 const [rate,loss,target]=numbers(ctx.lesson)
 return {min:0,max:25,initial:4,step:1,label:'Sheets fed',unit:'sheets',button:'Deliver posters',
 plot(v){
  const made=v*rate,good=Math.max(0,made-loss)
  return svg('Paper entering a printing press. Good posters stack on the right.',`
  <rect width="440" height="212" fill="#fae8cc"/><rect y="169" width="440" height="43" fill="#e0b67d"/>
  <path d="M35 166h370" stroke="#453426" stroke-width="7" stroke-linecap="round"/>
  ${Array.from({length:v},(_,i)=>`<rect x="30" y="${161-i*3}" width="95" height="4" rx="1" fill="white" stroke="#697898"/>`).join('')}
  <rect x="143" y="39" width="152" height="126" rx="14" fill="#167b76" stroke="#1a3248" stroke-width="4"/>
  <rect x="158" y="58" width="122" height="46" rx="7" fill="#122c40"/>
  <text x="219" y="87" fill="#ffee98" text-anchor="middle" font-weight="900" font-size="19">× ${rate}  −  ${loss}</text>
  <path d="M161 124H279" stroke="#133853" stroke-linecap="round" stroke-width="11"/>
  ${[167,191,215].map((x,i)=>`<circle cx="${x}" cy="147" r="7" fill="${['#ffb848','#f48683','#86e7cb'][i]}"/>`).join('')}
  ${Array.from({length:Math.min(15,Math.ceil(good/5))},(_,i)=>`<rect x="310" y="${160-4*i}" width="101" height="6" rx="1" fill="#f98279" stroke="#833750"/>`).join('')}
  <g font-size="16" text-anchor="middle" font-weight="900" fill="#19334d"><text x="79" y="61">${v} in</text><text x="359" y="61">${good} good</text><text x="218" y="196">${Math.min(loss,made)} of ${loss} test prints set aside</text></g>`)
 },
 read(v){return `${rate*v} printed · Order for ${target} good posters`},
 check(v){const good=v*rate-loss;return [good===target,good===target?`Order ready! f(${v}) = ${rate} × ${v} − ${loss} = ${target}. Each extra sheet changes the output by ${rate}.`:`${good>target?'Too many posters. Remove some sheets.':'We still need more posters.'} Work backwards. Add ${loss} test prints to the ${target} posters, then divide by ${rate} prints per sheet.`]}
 }
}
const models={press,water,lights,wire}
function mount(root,ctx,report){
 const type=ctx.workshop
 if(type==='festival')return festival(root,ctx,report)
 const m=models[type](ctx),am=ctx.lang==='am'
 root.innerHTML=`<div class="ws"><div data-ws="image"></div>
 <div class="ws-label"><label for="ws-range">${m.label}</label><output data-ws="value"></output></div>
 <div class="ws-adjust"><button class="soft" data-ws="less" aria-label="${am?'ቀንስ':'Decrease'}">−</button>
 <input type="range" min="${m.min}" max="${m.max}" step="${m.step}" value="${m.initial}" data-ws="slider" id="ws-range">
 <button class="soft" data-ws="more" aria-label="${am?'ጨምር':'Increase'}">+</button></div>
 <p data-ws="summary" class="ws-totals" aria-live="polite"></p>
 <div class="rowBtns"><button class="soft" data-ws="reset">${am?'እንደገና':'Reset'}</button><button class="mainBtn" data-ws="go">${m.button}</button></div></div>`
 const slider=get(root,'slider')
 const baseScene=ctx.scene
 if(baseScene)ctx.scene=()=>({
  ...baseScene(),task:m.label+' '+get(root,'value').textContent+' · '+get(root,'summary').textContent
 })
 function render(test=false){
  const v=+slider.value
  if(!test)report.changed()
  get(root,'image').innerHTML=m.plot(v,test)
  get(root,'value').textContent=v+' '+m.unit
  get(root,'summary').textContent=m.read(v,test)
  get(root,'less').disabled=v<=m.min
  get(root,'more').disabled=v>=m.max
 }
 slider.oninput=()=>render()
 get(root,'less').onclick=()=>{slider.stepDown();render()}
 get(root,'more').onclick=()=>{slider.stepUp();render()}
 get(root,'reset').onclick=()=>{slider.value=m.initial;render()}
 get(root,'go').onclick=()=>{render(true);report(...m.check(+slider.value))}
 render()
}
function illustrate(ctx){
 const model=models[ctx.workshop]?.(ctx)
 if(!model)return null
 return model.plot(Number(ctx.lesson.answer),true)
}
window.newayWorkshop=Object.freeze({identify,title,scene,mount,illustrate})
})()

