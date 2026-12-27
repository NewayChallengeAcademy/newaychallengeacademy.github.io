// Historical thinking tools. All quantities in the archive and travel scenarios are hypothetical.
(() => {
 'use strict'
 const ink='#203753',teal='#107162',gold='#f6b341',paper='#fff9e9',brick='#b34535',blue='#2772a7'
 const rect=(x,y,w,h,c,r=8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const txt=(x,y,t,z=20,c=ink)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${z}" font-weight="850" text-anchor="middle">${t}</text>`
 const line=(x,y,X,Y,c=ink,w=4)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const pick=(k,choices,start=0)=>[k,0,choices.length-1,1,start,'',choices]
 const m=(id,title,description,goal,controls,fn)=>({id:'hist-'+id,title,description,goal,controls,
  valueText:(i,n)=>controls[i][6]?.[n],draw(...args){
    const [art,heading,stats,note]=fn(...args)
    return {art:rect(0,0,500,300,'#f8e7c9',0)+rect(16,15,468,220,paper,15)+art+txt(250,272,heading,19),stats,note,alt:heading+'. '+stats.map(a=>a.join(' ')).join(', ')}
  }})
 const events=['Wuchale','Adwa','OAU founded','AU launched'],years=[1889,1896,1963,2002]
 const context=['The Treaty of Wuchale was signed by Ethiopia and Italy in 1889.','Ethiopia won the Battle of Adwa in 1896.','The Organisation of African Unity was founded in Addis Ababa in 1963.','The African Union was launched in 2002.']
 const labs=[
 m('timeline','From Wuchale to the AU','Place two events on a shared time scale.','Compare the gap from Wuchale to Adwa with the gap between the OAU and the AU.',[pick('Event A',events),pick('Event B',events,1)],(a,b)=>{
   const x=i=>54+(years[i]-1880)*3.11, gap=Math.abs(years[b]-years[a])
   const trace=(i,y,c)=>line(x(i),124,x(i),y,c,3)+dot(x(i),124,8,c)+rect(Math.max(22,Math.min(315,x(i)-81)),y-24,162,48,c)+txt(Math.max(103,Math.min(396,x(i))),y-4,events[i],17,'white')+txt(Math.max(103,Math.min(396,x(i))),y+16,years[i],15,'white')
   return [line(43,124,455,124)+repeat(14,j=>line(54+j*31.1,118,54+j*31.1,130))+trace(a,57,blue)+trace(b,193,teal),gap?'Year difference · '+gap:'Same event',[['A',years[a]],['B',years[b]],['Earlier',a===b?'Same':a<b?'A':'B']],context[a]+(b===a?'':' '+context[b])+' These are Gregorian year numbers.']
 }),
 m('century','The century dial','Find where years sit inside a century.','Compare 1900 with 1901. Slide to the final year of another century.',[['Year CE',100,2050,1,1896]],y=>{
   const n=Math.ceil(y/100),end=n*100,start=end-99,part=y-start
   return [repeat(100,i=>rect(97+(i%10)*31,29+Math.floor(i/10)*19,26,15,i===part?brick:i<part?teal:'#d7dad1',3))+txt(56,45,start,14)+txt(442,216,end,14),'Year '+y+' · century '+n,[['First year',start],['Last year',end],['Position',part+1]],'The first century CE ran from 1 through 100. Each century ends at a multiple of 100.']
 }),
 m('crossing','Across the BCE–CE boundary','Reconstruct a timeline that has no year zero.','Measure the gap between the start of 1 BCE and the start of 1 CE.',[['Start · BCE',1,8,1,4],['End · CE',1,8,1,3]],(a,b)=>{
   const x=250-(a-.5)*27,y=250+(b-.5)*27
   return [txt(134,53,'BCE',21,brick)+txt(360,53,'CE',21,teal)+line(250,68,250,200,ink,2)+line(x,108,y,108,gold,9)+repeat(16,i=>dot(47.5+i*27,108,7,i<8?brick:teal)+txt(47.5+i*27,147,i<8?8-i:i-7,17))+txt(250,213,a+' + '+b+' − 1',22),a+b-1+' year'+(a+b===2?'':'s')+' between year starts',[['Start',a+' BCE'],['End',b+' CE']], 'Count the spaces between marks. The next year after 1 BCE is 1 CE. Subtract one when adding the two year numbers.']
 }),
 m('treaty','The treaty desk','Explore the effect of “may” and “must” in diplomacy.','Test a direct message against both readings of Article XVII of the Treaty of Wuchale.',[pick('Reading',['Optional','Required']),pick('Route',['Direct','Via Italy'])],(required,via)=>{
   const bad=required&&!via,c=bad?brick:teal
   const art=via?line(86,161,250,66,c,7)+line(250,66,414,161,c,7):line(86,161,414,161,c,7)
   return [art+[[86,161,'Ethiopia'],[250,66,'Italy'],[414,161,'Other state']].map(([x,y,label],i)=>rect(x-60,y-24,120,48,i===1&&!via?'#c9d9d4':ink)+txt(x,y+6,label,16,i===1&&!via?ink:'white')).join(''),bad?'Direct route conflicts with this reading':'Route fits this reading',[['Interpretation',required?'Must':'May'],['Direct contact',required?'Restricted':'Possible']], 'In simplified terms, the Amharic version left use of Italy’s diplomatic channel optional. Italy treated its version as requiring that channel. This dispute concerned Ethiopian sovereignty.']
 }),
 m('dig','Layers of a settlement','Track the relative age of finds in an excavation.','Move the trench through a buried layer. When is depth alone unreliable?',[pick('Find',['Coin','Bead','Pot']),['Later pit depth',0,3,1,0]],(i,d)=>{
   const art=repeat(3,j=>rect(43,35+j*60,414,60,['#dbb77f','#b07854','#87513b'][j],0)+txt(95,72+j*60,['Upper','Middle','Lower'][j],15,j?'white':ink))+(d?rect(189,35,122,d*60,'#f6d698',0):'')+
   repeat(3,j=>dot(250,65+j*60,23,j===i?gold:paper)+dot(250,65+j*60,13,[teal,blue,brick][j])+txt(377,71+j*60,['Coin','Bead','Pot'][j],17,j?'white':ink))
   return [art,i<d?'Later digging disturbed this find':'Layer intact in this model',[['Layer',i+1],['Context',i<d?'Disturbed':'Intact']],'In an undisturbed sequence, lower layers were deposited first. A later pit may carry newer material down. This imaginary site gives relative order, not exact dates.']
 }),
 m('sources','One report or many?','Build a family tree of reports about a school exhibit.','Make five reports trace back to just one witness. Now add a second independent witness.',[['Witness accounts',1,4,1,2],['Copies per account',0,4,1,1]],(n,k)=>{
   const art=repeat(n,i=>{
     const x=250+(i-(n-1)/2)*111
     return repeat(k,j=>line(x,82,x+(j-(k-1)/2)*25,164,'#88a198',3)+rect(x+(j-(k-1)/2)*25-10,156,20,40,gold,3))+dot(x,71,27,teal)+txt(x,78,i+1,21,'white')
   })
   return [art,'Original accounts and later copies',[['Reports',n*(k+1)],['Independent origins',n]],'Copies preserve a report but share its original source. Compare independent accounts and their evidence before drawing conclusions.']
 }),
 m('memory','Oral history recorder','Check what a person could remember firsthand.','Set the interviewee’s age today. Move the event back beyond their birth.',[['Age at interview',18,90,1,64],['Years since event',1,90,1,45]],(age,past)=>{
   const n=age-past,x=t=>444-t*4.3
   return [line(48,125,446,125,'#ddd0b8',10)+line(x(age),125,444,125,teal,10)+dot(x(past),125,11,brick)+line(x(past),120,x(past),73,brick)+txt(Math.max(80,Math.min(420,x(past))),57,'Event',18,brick)+txt(x(age),177,'Birth',18)+txt(438,177,'Today',15),n<0?'Before the interviewee was born':'Age then · '+n,[['Elapsed',past+' years'],['Firsthand',n<0?'Impossible':'Check further']], 'A person can pass on a story learned from others. Being alive at the time does not prove someone witnessed the event. Ask where the story came from.']
 }),
 m('route','Caravan calendar','Model travel and rest on an imagined trade route.','Keep the route length fixed. Add a market stop and compare arrival times.',[['Route length',40,300,10,160,' km'],['Daily distance',10,40,5,20,' km'],['Market stop',0,6,1,2,' days']],(d,v,t)=>{
   const days=Math.ceil(d/v)
   return [repeat(days,i=>rect(37+i*425/days,84,Math.max(2,425/days-3),32,i%2?teal:blue,4))+txt(250,60,'Travel days',18)+repeat(t,i=>dot(250+31*(i-(t-1)/2),165,12,gold))+txt(250,210,'Rest days',16),'Arrival on day '+(days+t),[['Moving',days+' days'],['Stopped',t+' days']], 'Travel days are distance divided by daily distance, rounded up. Add the stop. Terrain and seasons also mattered, so this is a hypothetical journey.']
 }),
 m('samples','The museum collection','Compare a surviving collection with what was originally made.','Preserve all the stone objects and a few wooden ones. What story would the display tell?',[['Wood preserved',0,20,1,4],['Stone preserved',0,20,1,17]],(w,s)=>{
   const art=repeat(40,i=>rect(57+i%10*39,35+Math.floor(i/10)*47,32,33,i<20?(i<w?'#af6739':'#eedccb'):(i-20<s?blue:'#d9dfdf'),i<20?2:14))
   return [art,'20 wooden objects · 20 stone objects',[['Survivors',w+s],['Wood share',w+s?Math.round(100*w/(w+s))+'%':'No finds']], 'Dark marks are surviving objects. Both materials began equally common. Preservation can change which material seems more important to later observers.']
 }),
 m('copies','The manuscript workshop','Trace an omitted word through copies of an imagined record.','A scribe drops a word. Compare later copies with and without access to the original.',[['Copy number',1,6,1,4],['Omission at copy',1,6,1,3],pick('Check original',['No','Yes'])],(n,k,check)=>{
   const omitted=n>=k&&!check
   return [repeat(6,i=>rect(48+69*i,47,55,68,i>=n?'#dedcd7':i+1>=k&&!check?brick:teal)+txt(75+69*i,87,i+1,19,i>=n?ink:'white'))+txt(250,155,'Original · The river rose slowly.',17)+txt(250,198,omitted?'Copy · The river rose.':'Copy · The river rose slowly.',19,omitted?brick:teal),omitted?'A detail disappeared':'The detail survives',[['Copies made',n],['Words lost',Number(omitted)]],'Later copies can inherit an earlier omission. Checking a copy against a source may recover details. Here the scribe checks every word when that option is on.']
 })
 ]
 window.newaySims.History=()=>labs
})()

