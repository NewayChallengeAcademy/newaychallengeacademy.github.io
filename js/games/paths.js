// Additive study routes. Existing book and score IDs remain unchanged.
(() => {
 'use strict'
 const common=['English','Mathematics','Information Technology']
 const tracks={natural:[...common,'Biology','Physics','Chemistry','Agriculture'],social:[...common,'History','Geography','Economics'],languages:['Amharic','Afaan Oromoo']}
 const stream=key=>Object.hasOwn(tracks,key)?key:'natural'
 const includes=(b,key)=>b.grade<11||tracks[stream(key)].includes(b.subject)
 const readings=[
  ['Taking turns','Two classmates share one box of crayons.','How can both children draw?','Put the crayons between them and agree on turns.','Taking turns gives both children the chance to finish.'],
  ['Looking after things','A pencil case is left on the school bus.','How can you help its owner?','Give it to the driver or a teacher and say where you found it.','Returning lost property shows honesty and care.'],
  ['Including others','A new classmate watches a group activity alone.','How could you welcome a new classmate?','Explain the activity and ask if they want to join.','An invitation includes someone while respecting their choice.'],
  ['Fair responsibilities','Only one member of a team cleans up every day.','How could this team share the work?','Agree on a rotating list and ask what each student can do.','Fairness means everyone contributes in a way they can manage.'],
  ['Respecting privacy','A team takes a class photograph. A friend wants to share it online.','Whose permission matters?','Check with the people in the picture and a trusted adult before sharing.','Permission for taking a photo does not automatically include publishing it.'],
  ['Resolving disagreements','Two groups need the same quiet corner for their projects.','How could the groups agree?','List what each group needs and compare the available times.','Listening to both sides makes it possible to agree on a fair schedule.']
 ]
 function catalog(books){
  return books.concat(readings.flatMap((_,i)=>books.some(b=>b.grade===i+1&&b.subject==='Moral Education')?[]:
   [{grade:i+1,subject:'Moral Education',language:'English',id:'g'+(i+1)+'-moral-education',reflection:true}]))
 }
 function unit(b){
  const [title,scene,question,answer,why]=readings[b.grade-1]
  return {id:b.id+'-reading',number:1,bookId:b.id,extra:true,title,questions:[{question:scene+' '+question,hint:'Consider who is affected and what each person needs.',answer,explanation:why}]}
 }
 // Locally drawn lesson illustrations. Text or data supplied by a student
 // is never interpolated into markup.
 function figure(body){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 154" font-family="sans-serif" font-size="15" fill="#133858" font-weight="bold" text-anchor="middle"><rect width="360" height="154" rx="14" fill="#ecf7fb"/>${body}</svg>`
 }
 function numberLine(start,count){
  if(!Number.isInteger(start)||!Number.isInteger(count)||count<1||count>10)return ''
  const w=294/count
  return figure(`<text x="180" y="26">One step per birthday</text><path d="M25 100H335" stroke="#163855" stroke-width="3"/>`+
    Array.from({length:count+1},(_,i)=>{
     const x=33+w*i
     return `<circle cx="${x}" cy="100" r="6" fill="#127866"/><text x="${x}" y="129">${start+i}</text>`+
      (i===count?'':`<path d="M${x} 87q${w/2} -70 ${w} 0l-8 -7m8 7 2 -11" fill="none" stroke="#187b67" stroke-width="3"/><text x="${x+w/2}" y="46">+1</text>`)
    }).join(''))
 }
 function diagram(topic){
  if(topic==='Gravity & free fall')return figure([['Earth',19.62],['Moon',3.24]].map(([place,weight],i)=>{
   const y=22+66*i
   return `<text x="20" y="${y}" text-anchor="start">${place} · 2 kg</text><rect x="20" y="${y+9}" width="${weight*12}" height="24" rx="6" fill="${i?'#4167ac':'#0d796a'}"/><text x="310" y="${y+26}">${weight} N</text>`
  }).join('')+'<text x="180" y="144">Same mass, different weights</text>')
  return figure(`<path stroke="#c2dce5" fill="none" d="M20 20H190M20 45H190M20 70H190M20 95H190M20 120H190M35 10V138M60 10V138M85 10V138M110 10V138M135 10V138M160 10V138M185 10V138"/><path stroke="#183b54" stroke-width="2" d="M20 70H190M60 10V138"/><path stroke="#08755e" stroke-width="4" d="M60 70H135V120" fill="none"/><circle cx="135" cy="120" r="6" fill="#d65446"/><text x="40" y="91">0</text><text x="98" y="60">+3</text><text x="155" y="101">−2</text><text x="273" y="54">Point (3, −2)</text><text x="273" y="83">3 right →</text><text x="273" y="109">2 down ↓</text>`)
 }

 function age(s){
  const names='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ')
  const value=s.trim().replace(/\s+/g,' ').toLowerCase().replace(/[a-z]+/g,w=>names.includes(w)?String(names.indexOf(w)):w)
  const m=value.match(/^(?:a birthday surprise[. ]+)?([a-z]+) (?:was|turned) (\d{1,2})(?: years? old)?[ ,]+(\d{1,2}) (?:years?|birthdays?) ago[.?!, ]+how old is (\1|he|she|the child)(?: now| today)?[?!. ]*$/i)
  if(!m||+m[2]+ +m[3]>120||+m[3]===0)return null
  const before=+m[2],elapsed=+m[3],now=before+elapsed
  return {visual:numberLine(before,elapsed),applied:'Worked example · Years since a birthday',question:s.trim(),hint:'Draw a number line starting at '+before+'. Move one step forward for each year.',answer:now+' years old',explanation:'The starting age is '+before+'. Since '+elapsed+' more year'+(elapsed===1?' has':'s have')+' passed, add the elapsed time. '+before+' + '+elapsed+' = '+now+'. Check by going back in time. '+now+' − '+elapsed+' = '+before+'.'}
 }
 const labs={
  'Gravity & free fall':[
   ['How does gravity change weight?','Weight = mass × gravitational acceleration.','Keep the mass fixed. Switch worlds and look at the weight in newtons.','A 2 kg ball on Earth weighs about 2 × 9.81 = 19.62 N. On the Moon its mass stays at 2 kg but its weight falls to about 3.24 N.'],
   ['How long does the ball take to fall?','For a drop from rest, time = √(2 × height ÷ gravity).','Use height in metres and acceleration in m/s².','In this model there is no air resistance. Multiply gravity by the fall time to get the impact speed. A greater mass changes weight but does not change the fall time.']
  ],
  'Coordinate point plotter':[
   ['How do I plot a point?','Go across first, then move vertically.','Find the origin, where both axes meet.','For (3, −2), move 3 units right and 2 down. A negative x would take you left.'],
   ['How do I graph a straight line?','Choose two x values, calculate y for each, and connect the two points.','In y = 2x + 1, start with x = 0.','Substitution gives (0, 1) and (1, 3). The line rises by 2 whenever x increases by 1.']
  ]
 }
 function assist(info){
  if(!info)return null
  const content=labs[info.topic]
  if(content){
   const unitLessons=content.map(([question,answer,hint,explanation])=>({question,answer,hint,explanation}))
   return {...info,bookOnly:true,visual:diagram(info.topic),unit:'Lab notes · Supplemental',extra:true,lang:'en',lesson:unitLessons[0],unitLessons}
  }
  const terms=info.topic.toLowerCase().match(/[a-z]{4,}/g)||[]
  const us=(window.NewayLessons[info.grade]||[]).filter(b=>b.bookId===info.bookId)
  const u=us.find(b=>terms.some(t=>b.title.toLowerCase().includes(t)))
  if(!u)return {...info,unit:'Simulations',bookOnly:true,extra:true}
  return {...info,unit:u.title,unitNumber:u.number,lesson:u.questions[0],unitLessons:u.questions,bookOnly:true}
 }
 window.NewayPaths={catalog,includes,unit,age,assist,stream,numberLine}
})()

