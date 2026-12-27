// Additional offline labs for the existing subject shelves.
// Distances and object sizes on schematic diagrams are illustrative unless the drawing gives a scale.
(() => {
 'use strict'
 const sims=window.newaySims
 function extend(subject,additions) {
   const before=sims[subject]
   sims[subject]=g=>[...(before(g)||[]),...(typeof additions==='function'?additions(+g):additions)]
 }
 const lab=(id,title,description,goal,controls,draw)=>({id,title,description,goal,controls,draw})
 const ctl=(name,min,max,start,unit='',step=1)=>[name,min,max,step,start,unit]
 const fmt=(v,places=2)=>String(+v.toFixed(places))
 const show=(art,stats,note)=>({art,stats,note,alt:stats.map(([k,v])=>k+' '+v).join('. ')+'. '+note})
 const N='#17344c',B='#2879bc',T='#08765f',A='#6ad6bf',G='#ffd16a',P='#f28775',V='#9782ea',W='#fffdf7',ice='#e4f4f8',pale='#fff3d8',green='#95d580'
 const pi=Math.PI,deg=pi/180
 const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const bg=(c=ice)=>rect(0,0,500,300,c)
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const oval=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`
 const path=(d,c,s='none',w=2)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
 const line=(d,c=N,w=3)=>path(d,'none',c,w)
 const txt=(x,y,s,c=N,z=18)=>`<text x="${x}" y="${y}" font-size="${z}" font-weight="700" text-anchor="middle" fill="${c}">${s}</text>`
 const tag=(x,y,s,w=160,c=N)=>rect(x-w/2,y-17,w,34,c,17)+txt(x,y+6,s,W,17)
 const at=(x,y,art,r=0,k=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${art}</g>`
 const ring=(x,y,r,c,w=3)=>dot(x,y,r,c)+dot(x,y,r-w,W)
 const polar=(a,r)=>[fmt(r*Math.cos(a)),fmt(r*Math.sin(a))]
 const polygon=(n,r,c)=>path(rep(n,i=>(i?'L':'M')+polar(i*2*pi/n-pi/2,r).join(' '))+'Z',c,N,3)
 const arrow=(x,y,X,Y,c=N)=>line(`M${x} ${y}L${X} ${Y}`,c,4)+at(X,Y,path('M-13 -7L3 0 -13 7Z',c),Math.atan2(Y-y,X-x)/deg)
 const hill=path('M0 196Q140 80 315 188T500 150V300H0Z','#7fb89b')+path('M0 172Q95 237 270 188T500 200V300H0Z','#b9e18a')
 const sun=(x,y,r=30)=>dot(x,y,r+8,'#fff2bb')+dot(x,y,r,G)+dot(x-r*.24,y-r*.24,r*.52,'#ffe99e')
 const cloud=(x,y,k=1)=>at(x,y,dot(-30,0,17,W)+dot(0,-9,26,W)+dot(29,0,17,W)+rect(-29,-7,58,24,W),0,k)
 const house=(x,y,k=1,c=P)=>at(x,y,rect(-22,-32,44,32,W)+path('M-29 -32L0 -55 29 -32Z',c)+rect(-4,-19,10,19,N)+rect(-17,-26,9,9,B),0,k)
 const tree=(x,y,k=1)=>at(x,y,rect(-4,-42,8,42,'#744a35')+dot(-10,-43,18,T)+dot(12,-43,16,T)+dot(0,-59,18,'#42aa68')+dot(-6,-65,7,green),0,k)
 const grid=(x,y,w,h,dx,dy)=>rep(w+1,i=>line(`M${x+i*dx} ${y}v${h*dy}`,'#aecdd9',1))+rep(h+1,i=>line(`M${x} ${y+i*dy}h${w*dx}`,'#aecdd9',1))

 // Elementary mathematics
 const steps=lab('math-path','The number trail','Count steps along a number line in either direction.','Start at 6. Walk back 4 spaces, then compare with walking forward 4.',
  [ctl('Start · መጀመሪያ',5,15,9),ctl('Steps · እርምጃ',-5,5,-3)],(a,b)=>{
    const n=a+b,x=i=>30+22*i
    return show(bg()+hill+sun(437,55)+cloud(90,65)+rect(10,154,480,76,W,20)+line('M30 178H470')+
      rep(21,i=>line(`M${x(i)} 171v15`)+txt(x(i),210,i,N,15))+
      rep(Math.abs(b),i=>line(`M${x(a+i*Math.sign(b))} 164q${11*Math.sign(b)} -42 ${22*Math.sign(b)} 0`,T,4))+
      dot(x(a),178,8,P)+dot(x(n),178,6,T)+at(x(n),130,path('M-9 -10H9L0 6Z',N))+
      tag(250,49,`${a} ${b<0?'−':'+'} ${Math.abs(b)} = ${n}`),[['Start',a],['Move',Math.abs(b)+(b<0?' left':b?' right':'')],['Finish',n]],
      'Each gap counts as one step. Move right to add and left to subtract. ለመደመር ወደ ቀኝ፣ ለመቀነስ ወደ ግራ ይሂዱ።')
  })
 const pattern=lab('math-chain','The next bead','Build a repeating colour pattern and find the next bead.','Use a pattern of three. Check which colour begins every new group.',
  [ctl('Colours · ቀለሞች',2,4,3),ctl('Beads · ዶቃዎች',1,12,8)],(p,n)=>{
    const names=['Blue','Gold','Green','Pink'],bead=i=>dot(0,0,16,[B,G,T,P][i%p])+dot(-4,-5,4,W)
    return show(bg(pale)+txt(250,42,'One group · አንድ ቡድን')+
      rep(p,i=>at(250+38*(i-(p-1)/2),74,bead(i)))+line('M17 160H483',N,5)+
      rep(n,i=>at(34+36*i,160,bead(i)))+rep(Math.floor(n/p),i=>line(`M${19+36*p*i} 186v7h${36*p-6}v-7`,T))+
      tag(224,251,'Next · የሚቀጥለው',180)+at(345,251,bead(n)),[['Full groups',Math.floor(n/p)],['Extra beads',n%p],['Next colour',names[n%p]]],
      'Start the colour order again after each full group. በእያንዳንዱ ቡድን የቀለሞቹን ቅደም ተከተል ይድገሙ።')
  })
 const ruler=lab('math-ruler','A moving pencil','Read a ruler even when the pencil starts away from zero.','Pin a 5 cm pencil. Move its start mark and compare its length.',
  [ctl('Start mark · መነሻ',0,5,2,' cm'),ctl('Length · ርዝመት',1,10,7,' cm')],(a,l)=>{
    const x=40+28*a,w=28*l
    return show(bg()+tag(250,44,`${a+l} − ${a} = ${l} cm`)+rect(22,153,456,89,G,8)+
      rep(31,i=>line(`M${40+14*i} 154v${i%2?14:32}`,N,2)+(i%2?'':txt(40+14*i,216,i/2)))+
      at(x,115,rect(0,-12,w-21,24,T,3)+rect(0,-12,7,24,P)+path(`M${w-21} -12L${w} 0 ${w-21} 12Z`,'#d79d64')+path(`M${w} 0l-8 -5v10Z`,N))+
      line(`M${x} 133v18M${x+w} 133v18`,P,4)+txt(250,273,'Centimetres · ሴንቲሜትር'),[['Start',a],['End',a+l],['Length',l+' cm']],
      'Subtract the start mark from the end mark. Count the spaces to check. ከመጨረሻው ቁጥር የመነሻውን ቁጥር ይቀንሱ።')
  })
 const shapes=lab('math-shape','Shape workshop','Trace sides and corners while the shape turns.','Turn a square until a corner points down. Count the sides again.',
  [ctl('Sides · ጎኖች',3,8,4),ctl('Turn · ዙር',0,180,45,'°',15)],(n,a)=>{
   const name=['Triangle','Square','Pentagon','Hexagon','Heptagon','Octagon'][n-3]
   return show(bg(pale)+at(250,140,polygon(n,108,A)+rep(n,i=>dot(...polar(i*2*pi/n-pi/2,108),9,N)),a)+
    tag(250,275,name),[['Sides',n],['Corners',n],['Shape',name]],'Follow the outline once. Each straight side ends at a corner. Turning a shape keeps its sides and corners. ቅርጹን ስናዞር የጎኖቹ ብዛት አይለወጥም።')
  })
 const share=lab('math-share','Share the oranges','Give each child the same number of whole oranges.','Try 12 oranges for three children. Now add one orange. Where does it go?',
  [ctl('Oranges · ብርቱካን',1,20,14),ctl('Children · ልጆች',2,5,4)],(n,k)=>{
    const q=Math.floor(n/k),r=n%k
    const fruit=(x,y)=>dot(x,y,12,'#ed9333')+dot(x-4,y-4,4,G)+oval(x+5,y-12,6,3,T)
    return show(bg()+rep(k,i=>at(250+(i-(k-1)/2)*94,35,rect(-41,0,82,195,W,17)+txt(0,26,i+1,T)+
     rep(q,j=>fruit(j%2?17:-17,53+32*Math.floor(j/2)))))+txt(128,272,'Extra · ቀሪ')+rep(r,i=>fruit(223+i*36,264)),
     [['Total',n],['Each',q],['Left over',r]],'Give one orange to each child in turn. Stop when there are too few for another round. ለሁሉም እኩል አካፍሉ።')
  })
 const area=lab('math-fence','Tiles and fencing','Cover a garden with squares and fence its outer edges.','Make a 3 by 4 garden, then a 2 by 6 garden. Compare the perimeter.',
  [ctl('Length',1,12,7,' m'),ctl('Width',1,7,4,' m')],(l,w)=>{
    const x=250-l*15,y=140-w*15
    return show(bg(pale)+rect(x,y,l*30,w*30,green)+rep(w,i=>rep(l,j=>at(x+15+j*30,y+15+i*30,oval(-4,-1,6,4,T)+oval(4,2,6,4,T))))+
     grid(x,y,l,w,30,30)+line(`M${x} ${y}h${l*30}v${w*30}h-${l*30}Z`,N,4)+txt(250,y-11,l+' m')+txt(x-33,146,w+' m')+tag(250,274,'1 tile = 1 m²'),
     [['Area',w*l+' m²'],['Perimeter',2*(w+l)+' m']],`Count ${w} rows of ${l} tiles for the area. The fence uses both lengths and both widths, so add ${l} + ${w} + ${l} + ${w}.`)
  })
 const decimal=lab('math-hundred','Hundred square','Connect tenths, hundredths, decimals and percentages.','Make 0.35 and pin it. Change just the tenths digit. How many squares changed?',
  [ctl('Tenths',0,9,3),ctl('Hundredths',0,9,5)],(a,b)=>{
   const n=a*10+b
   return show(bg()+rect(34,30,240,240,W)+rect(34,30,240,a*24,T)+rect(34,30+a*24,b*24,24,G)+grid(34,30,10,10,24,24)+
     txt(382,86,n+' / 100',N,24)+txt(382,155,(n/100).toFixed(2),T,38)+tag(382,220,n+'%'),
     [['Shaded',n+'/100'],['Decimal',(n/100).toFixed(2)],['Percent',n+'%']],'Each full row is one tenth, or ten hundredths. Every extra gold square adds one hundredth. Percent counts parts per hundred.')
  })
 const balance=lab('math-unknown','The mystery parcel','Find a hidden mass using equal arms on a scale.','Change the right pan until the beam is level, then work out one parcel’s mass.',
  [ctl('Parcels',1,4,3),ctl('Extra mass',0,4,2,' kg'),ctl('Right pan',0,16,10,' kg')],(n,x,y)=>{
    const a=Math.sign(y-x-3*n)*10,k=154*Math.sin(a*deg)
    return show(bg(pale)+path('M250 108L212 244H288Z',T)+rect(178,244,144,12,N,5)+at(250,109,line('M-156 0H156',N,10),a)+dot(250,109,9,G)+
      rep(2,i=>at(250+(i?1:-1)*154*Math.cos(a*deg),109+(i?k:-k),line('M0 0L-74 102H74Z',N,2)+rect(-78,100,156,9,T,4)+
       (i?rect(-40,100-4*y,80,4*y,B,3)+rect(-36,57-4*y,72,27,W,7)+txt(0,77-4*y,y+' kg',N,16):rep(n,j=>rect(j*29-66,67,27,33,P,3)+txt(j*29-52,91,'?'))+rect(-35,34,70,26,W,7)+txt(0,52,'+ '+x+' kg',N,15))))+
       tag(250,278,a===0?'Balanced':a>0?'Right heavier':'Left heavier'),[['Left',n+'x + '+x],['Right',y+' kg'],['Scale',a?'Unequal':'Equal']],
       a===0?`Both sides have the same mass. Subtract ${x} from ${y} and split the remaining ${y-x} kg among ${n} identical parcels. Each weighs 3 kg.`:'A lower pan is heavier. Choose a mass on the right that balances the parcels and the extra mass on the left.')
  })
 const ratios=lab('math-mix','A recipe in equal batches','Scale a fruit drink without changing the fruit-to-water ratio.','Make two batches of 2 parts fruit to 3 parts water. Double the batches and compare the drink.',
  [ctl('Fruit per batch',1,4,2,' cups'),ctl('Water per batch',1,5,3,' cups'),ctl('Batches',1,4,2)],(f,w,b)=>{
    const q=f/(f+w)
    return show(bg()+rep(b,j=>rep(f+w,i=>at(48+i*27,65+j*54,path('M-11 -16H11L8 14H-8Z',i<f?P:B))))+
      rect(320,29,135,239,W,12)+rect(330,39,115,219,B)+rect(330,258-219*q,115,219*q,P)+txt(387,285,fmt(q*100)+'% fruit')+
      tag(152,270,f+' : '+w),[['Fruit',f*b+' cups'],['Water',w*b+' cups'],['Total',(f+w)*b+' cups']],
      'Multiply both amounts by the same number of batches. The bars show the share of each ingredient in the whole drink.')
  })
 const factors=lab('math-factor','Pack the tiles','Fit whole rows into a rectangle to discover factors.','Try 24 tiles. Find every row length that leaves none outside.',
  [ctl('Tiles',1,48,26),ctl('Tiles in each row',2,12,6)],(n,w)=>{
    const h=Math.floor(n/w),left=n%w,d=Math.min(33,208/Math.ceil(n/w))
    return show(bg(pale)+at(250-w*d/2,26,rep(n,i=>rect((i%w)*d,Math.floor(i/w)*d,d-2,d-2,i>=h*w?P:T,2)))+
      tag(250,267,`${n} = ${w} × ${h} + ${left}`,230),[['Full rows',h],['Remaining',left],['Factor?',left?'No':'Yes']],
      'A factor divides a number exactly. The coral tiles show the remainder after making as many complete rows as possible.')
  })


 // Secondary mathematics
 const sets=lab('math-sets','Two school clubs','Use a Venn diagram to count pupils in at least one club.','Keep each club at 12 members. Increase the overlap. Watch how the total changes.',
  [ctl('Art club',8,20,12),ctl('Music club',8,20,14),ctl('Both clubs',0,8,4)],(a,b,c)=>show(
   bg()+dot(185,142,112,A)+'<g opacity="0.7">'+dot(315,142,112,'#ffa641')+'</g>'+txt(147,103,'Art')+txt(351,103,'Music')+
   [a-c,c,b-c].map((v,i)=>txt(135+i*115,160,v,N,30)+rep(v,j=>dot(103+115*i+j%5*16,180+Math.floor(j/5)*11,3,N))).join('')+tag(250,273,'Union = '+(a+b-c)),
   [['Art only',a-c],['Both',c],['At least one',a+b-c]],'Adding both club sizes counts the shared members twice. Subtract the intersection once to get the union.'))
 const similar=lab('math-scale','Scale a sail','Enlarge similar triangles and track lengths and area.','Double the scale factor from 1 to 2. Check whether area also doubles.',
  [ctl('Base',3,6,5,' m'),ctl('Height',2,5,4,' m'),ctl('Scale factor',0.5,3,2,'×',0.5)],(b,h,k)=>{
   const sail=(x,r,c)=>at(x,217,path(`M0 0h${13*b*r}L0 ${-13*h*r}Z`,c,N,3)+line('M-18 7H'+(13*b*r+14),T,8)+txt(b*r*6.5,37,fmt(b*r)+' m'))
   return show(bg()+cloud(136,53)+sun(66,61)+rect(0,224,500,76,'#a0d9ed')+sail(64,1,G)+sail(215,k,P),
    [['Base',b*k+' m'],['Height',h*k+' m'],['Area',b*h*k*k/2+' m²']],'Both base and height scale by the same factor k. Area is half their product, so the area multiplier is k² = '+k*k+'.')
  })
 const probability=lab('math-chance','Draw one counter','Calculate the probability of choosing a colour from a bag.','Make green twice as likely as gold. Find two ways to do it.',
  [ctl('Green counters',0,10,6),ctl('Gold counters',1,10,3)],(g,y)=>{
   const n=g+y,p=g/n
   return show(bg(pale)+path('M105 27H395L356 77Q495 218 360 230H140Q5 218 144 77Z',N)+line('M134 74H366',P,8)+
     rep(n,i=>dot(148+i%5*51,101+Math.floor(i/5)*35,15,i<g?A:G))+rect(50,253,400,25,G,5)+rect(50,253,400*p,25,T,4),
     [['Green',g+'/'+n],['Gold',y+'/'+n],['P(green)',fmt(p*100)+'%']],'Assume each counter has an equal chance. Divide the count of the chosen colour by the total. The green and gold probabilities add to one.')
  })
 const trig=lab('math-sine','Turn through a circle','Track sine and cosine as a radius turns counterclockwise.','Try 30°, 150° and 210°. Which coordinates share the same sign?',
  [ctl('Angle',0,360,45,'°',5)],a=>{
    const c=Math.cos(a*deg),s=Math.sin(a*deg),x=154+c*118,y=150-s*118
    return show(bg()+ring(154,150,120,N)+line('M18 150H290M154 14V286','#b5bfcc')+line(`M154 150H${x}V${y}`,T,6)+line(`M${x} 150V${y}`,P,6)+
      line(`M154 150L${x} ${y}`)+dot(x,y,8,N)+tag(389,92,a+'°')+txt(389,152,'cos = '+fmt(c,3),T)+txt(389,196,'sin = '+fmt(s,3)),
     [['x = cos θ',fmt(c,3)],['y = sin θ',fmt(s,3)],['tan θ',Math.abs(c)<1e-8?'Undefined':fmt(s/c,3)]],
     'The radius has length one. Its horizontal component is cosine and its upward component is sine. Tangent is sine divided by cosine when cosine is nonzero.')
  })
 const sequence=lab('math-terms','A staircase of terms','Change the first term and common difference in an arithmetic sequence.','Find a sequence whose fifth term is 20. Change the first term and find another.',
  [ctl('First term',0,10,3),ctl('Common difference',-4,5,3),ctl('Term number',1,8,5)],(a,d,n)=>{
    const end=a+7*d,sc=160/Math.max(10,Math.abs(end-a)),Y=i=>205-(a+i*d-Math.min(a,end))*sc
    return show(bg()+line('M24 247H480')+rep(8,i=>rect(23+i*58,Y(i),47,247-Y(i),i===n-1?G:A,4)+txt(46+i*58,Y(i)-9,a+d*i)+txt(46+i*58,273,i+1)),
     [['Term',n],['Value',a+(n-1)*d],['Sum so far',(2*a+(n-1)*d)*n/2]],'Term 1 is the starting value. Each new step adds the common difference. To reach term n take n − 1 steps. Read term numbers along the bottom and values above each step.')
  })
 const matrix=lab('math-matrix','A square under a matrix','See how a linear transformation scales and shears a square.','Set both scales to 1. Slide the shear. Observe the area, then reverse a scale.',
  [ctl('Horizontal scale a',-2,2,1),ctl('Vertical scale b',-2,2,2),ctl('Shear entry c',-2,2,1)],(a,b,c)=>show(
   bg()+grid(40,45,12,6,35,35)+line('M40 150H460M250 45V255')+rect(250,115,35,35,G)+'<g opacity="0.75">'+at(250,150,path(`M0 0h${35*a}l${35*c} ${-35*b}h${-35*a}Z`,'#51c7af',T,4))+'</g>'+
    txt(250,28,'(x, y) → (ax + cy, by)')+txt(250,282,'Original unit square in gold'),
    [['Determinant',a*b],['Area',Math.abs(a*b)],['Orientation',a*b<0?'Reversed':a*b===0?'Collapsed':'Preserved']],
    'The two edge vectors become (a, 0) and (c, b). The absolute determinant |ab| gives the area. If a or b is zero the square collapses to a line or point.'))
 extend('Mathematics',g=>g<=3?[steps,ruler,pattern,shapes,share]:g<=6?[area,decimal,ratios,balance,factors]:
  g===7?[sets,balance,ratios,area,similar]:g===8?[probability,similar,factors,ratios,balance]:g===9?[sets,probability,similar,trig,sequence]:[trig,similar,probability,matrix,sequence])

 // Environmental science
 const day=lab('env-day','Across the daylight line','Spin Earth to see sunrise, noon and sunset at the equator.','Put the red mark at noon. Move forward six hours. ከቀትር በኋላ ስድስት ሰዓት ይቁጠሩ።',
  [ctl('Hours after midnight · ሰዓት',0,24,10,' h')],h=>{
    const a=h*15,stage=h===6?'Sunrise · ፀሐይ መውጫ':h===18?'Sunset · ፀሐይ መግቢያ':h===12?'Noon · ቀትር':h>6&&h<18?'Day · ቀን':'Night · ሌሊት'
    return show(bg(N)+rep(45,i=>dot((41*i)%500,11+(i*113)%272,1.4,W))+sun(66,145,43)+rep(3,i=>arrow(132,99+46*i,190,99+46*i,G))+
     dot(324,145,107,'#33558a')+path('M324 38A107 107 0 0 0 324 252Z','#83dcf4')+
     at(324,145,path('M-86 -15L-69 -52 -15 -73 -25 -14 -67 -2ZM18 42L51 8 75 24 43 73Z','#53ad8e')+dot(107,0,11,W)+dot(107,0,7,'#ce3f35'),-a)+tag(250,275,stage,283,T),
     [['Hour',h%24+':00'],['Light',stage]],'The side facing the Sun has day. The other side has night. This model looks down from the North Pole. የፀሐይ ብርሃን በሚያገኘው የምድር ክፍል ቀን ይሆናል።')
  })
 const litter=lab('env-litter','A cleaner playground','Separate used paper from bottles and count what remains.','Collect eight pieces altogether in two different ways. ስምንት ቆሻሻዎችን ሰብስቡ።',
  [ctl('Paper collected · ወረቀት',0,6,3),ctl('Bottles collected · ጠርሙስ',0,6,4)],(p,b)=>{
    const piece=(i,x,y)=>at(x,y,i?rect(-8,-10,16,24,B,4)+rect(-4,-15,8,7,N,2)+rect(-7,-4,14,10,W):rect(-11,-11,22,22,W)+line('M-6 -5h12M-6 2H6',B,2))
    return show(bg()+hill+tree(55,130)+tree(442,126)+rep(2,i=>at(140+i*220,67,txt(0,-24,i?'Bottles':'Paper')+rect(-73,0,146,100,i?A:G,12)+rect(-80,-6,160,14,N,6)+
      rep(6,j=>piece(i,-42+j%3*42,(j<[p,b][i]?34:147)+Math.floor(j/3)*38)))),
     [['Paper',p],['Bottles',b],['Still on ground',12-p-b]],'Put each kind of material in its own bin. Count the pieces still on the grass. ወረቀትና ጠርሙስን ለይተው ይሰብስቡ።')
  })
 const weather=lab('env-weather','Our weather week','Match a seven-day sky diary with a simple chart.','Make three rainy days and two cloudy days. How many days are sunny?',
  [ctl('Rainy · ዝናብ',0,4,3),ctl('Cloudy only · ደመና',0,3,2)],(r,c)=>{
    const data=[r,c,7-r-c]
    return show(bg('#c9eafb')+rep(7,i=>at(45+i*68,56,i>=r+c?sun(0,0,15):cloud(0,0,.62)+(i<r?line('M-15 18l-6 9M0 18l-6 9M15 18l-6 9',B,4):'')))+
     rect(20,102,460,176,W,16)+rep(3,i=>txt(94,142+51*i,['Rainy','Cloudy','Sunny'][i])+rep(data[i],j=>rect(148+j*46,119+51*i,40,32,[B,A,G][i],5))),
     [['Rainy days',r],['Cloudy days',c],['Sunny days',7-r-c]],'Count each day once. The three rows must add up to seven. አንድ ሳምንት ሰባት ቀናት አሉት።')
  })
 const waterLoop=lab('env-cycle','A water drop travels','Follow water through evaporation, clouds, rain and rivers.','Follow the drop back to the lake. Which stage needs heat from the Sun?',
  [ctl('Stage · ደረጃ',1,4,2)],s=>{
    const stages=['Evaporation · ትነት','Condensation · መጤዝ','Rain · ዝናብ','Runoff · ፍሳሽ']
    const [x,y]=[[105,135],[243,65],[380,136],[280,235]][s-1]
    return show(bg()+sun(47,52,23)+hill+path('M500 256L376 187 290 224 95 234 0 231V300H500Z','#68b7e1')+cloud(198,74)+cloud(368,67,1.5)+
     arrow(105,211,105,75,B)+arrow(143,65,303,65,B)+arrow(380,94,380,179,B)+arrow(360,217,180,244,B)+
     dot(x,y,19,G)+txt(x,y+7,s)+tag(250,277,stages[s-1],296),
     [['Step',s],['Stage',stages[s-1].split(' ·')[0]]],
     ['Sunlight warms the lake. Some water becomes invisible water vapour.','Water vapour cools and forms tiny liquid drops in a cloud.','Drops grow large enough to fall as rain.','Some rain flows downhill into streams and lakes.'][s-1]+' ውሃ በተፈጥሮ ዑደት ውስጥ ይንቀሳቀሳል።')
  })
 const wind=lab('env-wind','Which way is the wind?','Turn a windsock and compare wind direction with where air goes.','Choose wind from the east. Which side of the pole does the cloth point to?',
  [ctl('Direction number · አቅጣጫ',1,4,2),ctl('Wind strength · ኃይል',1,3,2)],(d,s)=>{
    const compass=['North','East','South','West'],a=(d-1)*90
    return show(bg()+dot(250,150,111,W)+rep(4,i=>txt(250+144*Math.sin(i*pi/2),156-128*Math.cos(i*pi/2),compass[i]))+
     at(250,150,path(`M-19 9H19L9 ${s*24+19}H-9Z`,P)+rect(-13,21,26,10,W)+arrow(0,-86,0,-32,T),a)+dot(250,150,10,N),
     [['From',compass[d-1]],['Towards',compass[(d+1)%4]],['Strength',['Light','Medium','Strong'][s-1]]],
     'Wind is named for the direction it comes from. The sock points downwind. A stronger wind stretches it farther in this overhead model. ነፋስ በመጣበት አቅጣጫ ይሰየማል።')
  })
 extend('Environmental Science',[day,litter,weather,waterLoop,wind])


 // Science and physics
 const orbit=lab('gen-moon','Moon phase dial','Connect the Moon’s position and its sunlit fraction as seen from Earth.','Move a quarter of the way around Earth. Which part of the Moon looks bright?',
  [ctl('Orbit angle',0,360,120,'°',15)],a=>{
    const k=Math.cos(a*deg),f=(1-k)/2
    const face=a===0||a===360?'New':a===180?'Full':a===90||a===270?'Half':a<180?'Waxing':'Waning'
    return show(bg(N)+sun(42,146,22)+dot(180,146,24,B)+at(180,146,at(-87,0,dot(0,0,17,'#576981')+path('M0 -17A17 17 0 0 0 0 17Z',W),a),-a)+
     at(388,146,dot(0,0,70,'#415470')+path(`M0 -70A70 70 0 0 1 0 70A${Math.abs(k)*70} 70 0 0 ${k>0?0:1} 0 -70`,W),a>180?180:0)+
     txt(169,275,'View from above',W)+txt(388,275,'Seen from Earth',W),
     [['Bright fraction',fmt(f*100)+'%'],['Phase',face]],'Half the Moon faces the Sun. As it orbits Earth, we see more or less of that bright half. Sizes are schematic and eclipses are omitted.')
  })
 const floatLab=lab('gen-float','Float or sink?','Test a solid block in liquids with different densities.','Raise the block’s density until it just matches the liquid.',
  [ctl('Block density',200,1500,700,' kg/m³',100),ctl('Liquid density',800,1300,1000,' kg/m³',100)],(b,l)=>{
   const k=b/l,h=k>1?130:k===1?93:70*k
   return show(bg()+rect(50,115,400,145,'#8bd4ee')+rect(188,45+h,124,70,G,6)+txt(250,90+h,b+' kg/m³')+'<g opacity="0.25">'+rect(50,115,400,145,'#388fc3')+'</g>'+
    line('M50 59V260H450V59',N,5)+line('M50 115H450',B,3)+tag(250,29,k<1?'Floats':k>1?'Sinks':'Neutral'),
    [['Submerged',fmt(100*Math.min(1,k))+'%'],['Density ratio',fmt(k)]],
    'A freely floating block displaces liquid of equal weight. For a denser block, even full submersion provides too little buoyant force. Equal densities give neutral buoyancy.')
  })
 const thermal=lab('gen-thermal','Meet in the middle','Mix two portions of water in an insulated container.','Combine equal portions. Double the warm portion and compare.',
  [ctl('Cool water',10,30,20,' °C'),ctl('Warm water',40,60,50,' °C'),ctl('Warm portion',1,4,2,' cups')],(c,h,n)=>{
    const t=(2*c+n*h)/(n+2)
    const cup=(x,v,m)=>at(x,230,rect(-50,-m*25,100,m*25,`hsl(${210-4*(v-10)},75%,66%)`)+line('M-50 -165V0H50V-165')+txt(0,-185,fmt(v)+' °C')+txt(0,30,m+(m===1?' cup':' cups')))
    return show(bg(pale)+cup(82,c,2)+cup(247,h,n)+cup(414,t,n+2)+txt(164,155,'+',N,32)+txt(330,155,'=',N,32),
     [['Water',2+n+' cups'],['Final',fmt(t)+' °C']], 'Assume each cup contains the same mass of water and no heat escapes. Multiply each temperature by its number of cups, add and divide by all cups.')
  })
 const echo=lab('gen-echo','Echo in a valley','Follow a sound pulse out to a cliff and back.','Double the distance. Move the pulse until it returns to the source.',
  [ctl('Cliff distance',17,170,85,' m',17),ctl('Time',0,1,.25,' s',.05)],(d,t)=>{
   const X=70+d*2,s=Math.min(2*d,t*340)
   return show(bg()+hill+path(`M${X} 270V57l29 -19 22 50L500 87V300H${X}Z`,'#9a7556')+rect(26,113,44,86,N,8)+dot(48,159,15,G)+
    line(`M70 130H${X}V182H70`,W,4)+dot(70+Math.min(s,2*d-s)*2,s<d?130:182,10,T)+tag(250,277,s>=2*d?'Returned':s>=d?'Returning':'Outgoing'),
    [['Round trip',2*d+' m'],['Echo after',fmt(2*d/340)+' s'],['Pulse travel',fmt(s)+' m']],'At 340 m/s, sound travels to the cliff and back in twice the one-way distance divided by speed. The two lines separate the outward and return paths.')
  })
 const spring=lab('gen-spring','A spring scale','Watch a hanging spring stretch when the load changes.','Double the force. Then double stiffness and compare the extension.',
  [ctl('Load',1,10,6,' N'),ctl('Spring stiffness',50,200,100,' N/m',25)],(f,k)=>{
   const h=65+540*f/k
   return show(bg()+rect(70,18,198,15,N,5)+line('M164 33'+rep(15,i=>`L${i===14?164:i%2?118:210} ${33+h*(i+1)/15}`),B,5)+
    rect(121,33+h,86,40,G,8)+txt(164,59+h,f+' N')+line('M278 98V'+(33+h),N,4)+line('M270 98h16M270 '+(33+h)+'h16',N,2)+tag(389,130,fmt(f/k*100)+' cm'),
    [['Extension',fmt(f/k*100)+' cm'],['Stiffness',k+' N/m']],'Inside its elastic range an ideal spring obeys F = kx. Divide the load by stiffness to find extension in metres.')
  })
 extend('General Science',[orbit,floatLab,thermal,echo,spring])

 const ramp=lab('phys-ramp','Lift or push?','Compare an ideal ramp with a vertical lift.','Keep height fixed and double ramp length. Compare force and work.',
  [ctl('Load weight',50,400,200,' N',25),ctl('Rise',1,4,3,' m'),ctl('Ramp length',5,10,8,' m')],(w,h,l)=>{
    const d=Math.sqrt(l*l-h*h),a=-Math.asin(h/l)/deg
    return show(bg()+line('M30 253H470')+path(`M55 253h${39*d}v-${39*h}Z`,A,N,3)+at(55,253,rect(l*16,-47,51,46,P,3)+arrow(l*16+52,-24,l*16+120,-24),a)+tag(250,34,fmt(w*h/l)+' N uphill',199),
    [['Force',fmt(w*h/l)+' N'],['Advantage',fmt(l/h)+'×'],['Work',w*h+' J']],'Ignoring friction and moving at constant speed, force × ramp length equals weight × rise. A longer ramp spreads the same work over more distance.')
  })
 const pendulum=lab('phys-pendulum','Time a pendulum','Change length and gravity, then trace the swing in time.','Compare a 0.5 m pendulum and a 2 m pendulum. How does the period change?',
  [ctl('Length',.5,2,.9,' m',.1),ctl('Gravity',2,12,9.8,' m/s²',.2),ctl('Elapsed',0,8,.5,' s',.05)],(l,g,t)=>{
    const period=2*pi*Math.sqrt(l/g),a=10*Math.cos(2*pi*t/period)
    return show(bg()+rect(100,20,300,15,N,5)+line('M250 35V270','#bed6dc',2)+at(250,35,line('M0 0V'+108*l)+dot(0,108*l,17,G)+dot(-5,108*l-6,5,W),a)+tag(115,88,fmt(a)+'°',120),
     [['Period',fmt(period)+' s'],['Frequency',fmt(1/period)+' Hz'],['Swings',fmt(t/period)]],
     'In this small-angle model, period T = 2π√(length ÷ gravity). Quadrupling length doubles the time for one complete swing. Air resistance is ignored.')
  })
 const lens=lab('phys-bend','Light bends at a surface','Trace refraction from air into a transparent medium.','Hold the angle at 45°. Compare refractive indices 1.33 and 1.50.',
  [ctl('Incident angle',0,80,45,'°',5),ctl('Refractive index',1,2,1.33,'',.01)],(a,n)=>{
    const b=Math.asin(Math.sin(a*deg)/n)/deg
    return show(bg()+rect(0,150,500,150,'#8fd5ed')+line('M250 12V288M0 150H500',N,2)+
      at(250,150,arrow(0,-141,0,-2,'#bd422c'),-a)+at(250,150,arrow(0,0,0,141,T),-b)+txt(419,46,'Air')+txt(87,266,'n = '+fmt(n)),
      [['Incidence',a+'°'],['Refraction',fmt(b)+'°'],['Deflection',fmt(a-b)+'°']],
      'Measure angles from the vertical normal. With air approximated by index 1, sin(refraction) = sin(incidence) ÷ n. Increasing the index bends the transmitted ray toward the normal.')
  })
 const energy=lab('phys-energy','Energy down a hill','Exchange gravitational potential energy for kinetic energy.','Move halfway down from rest and compare the two energies.',
  [ctl('Starting height',2,10,8,' m'),ctl('Descent',0,100,40,'%',5),ctl('Mass',1,10,3,' kg')],(h,f,m)=>{
   const E=m*h*9.81
   return show(bg()+path(`M28 ${245-20*h}L276 245H28Z`,green,N,3)+dot(28+2.48*f,232-20*h*(1-f/100),12,N)+
     tag(169,24,m+' kg',105)+rect(335,35,100,210,G)+rect(335,35,100,2.1*f,T)+txt(385,276,'Total energy')+txt(125,272,'Height '+fmt(h*(1-f/100))+' m'),
     [['Potential • gold',fmt(E*(1-f/100))+' J'],['Kinetic • green',fmt(E*f/100)+' J'],['Speed',fmt(Math.sqrt(2*9.81*h*f/100))+' m/s']],
     'The block starts at rest and slides without friction. Potential energy mgh falls by the same amount that kinetic energy ½mv² rises.')
  })
 const impact=lab('phys-join','Two carts stick','Model a completely inelastic collision along one track.','Set equal masses. Adjust the speed and compare momentum before and after.',
  [ctl('Moving cart',1,6,2,' kg'),ctl('Stationary cart',1,6,3,' kg'),ctl('Initial speed',1,10,5,' m/s')],(a,b,v)=>{
   const u=a*v/(a+b),cart=(x,y,m,c)=>at(x,y,rect(0,-40,80,40,c,7)+dot(18,5,9,N)+dot(62,5,9,N)+txt(40,-14,m+' kg'))
   return show(bg()+line('M25 118H475M25 250H475')+cart(48,104,a,P)+cart(363,104,b,A)+arrow(133,82,133+20*v,82)+
   cart(93,236,a,P)+cart(173,236,b,A)+arrow(256,214,256+20*u,214)+txt(250,35,'Before')+txt(250,163,'After'),
   [['Momentum',a*v+' kg·m/s'],['Final speed',fmt(u)+' m/s'],['Kinetic loss',fmt((a*v*v-(a+b)*u*u)/2)+' J']],
   'With no external impulse, total momentum is conserved. Divide the initial momentum by the combined mass. Some kinetic energy becomes internal energy and sound.')
  })
 extend('Physics',[ramp,pendulum,lens,energy,impact])


 // Chemistry
 const shells=lab('chem-shells','Build an ion','Compare the proton count to a changing electron arrangement.','Select oxygen (8). Add electrons until the second shell fills. What is the net charge?',
  [ctl('Protons',3,10,8),ctl('Electrons',2,10,9)],(p,e)=>{
   const name=['Li','Be','B','C','N','O','F','Ne'][p-3],q=p-e
   return show(bg(N)+rep(2,i=>at(178,148,`<circle r="${65+i*53}" fill="none" stroke="#749eae" stroke-width="2"/>`+
     rep(i?e-2:2,j=>dot(...polar(j*2*pi/(i?e-2:2),65+i*53),10,A))))+dot(178,148,39,G)+txt(178,157,name,N,29)+
     txt(393,108,'Charge',W)+txt(393,166,(q>0?'+':'')+q,G,42)+txt(393,209,'e⁻ = '+e,W),
    [['Element',name],['Shells','2, '+(e-2)],['Net charge',(q>0?'+':'')+q]],
    'Each proton contributes +1 and each electron −1. The first shell takes two electrons. This simple shell model includes hypothetical arrangements that may be unstable.')
  })
 const isotope=lab('chem-average','A mixture of isotopes','Use a weighted mean for a sample of two isotopes.','Give the two isotopes equal abundance. Now reduce the proportion of heavy atoms.',
  [ctl('Heavy isotope',0,100,25,'%',5)],p=>{
    const m=35*(1-p/100)+37*p/100
    return show(bg(pale)+rep(20,i=>at(83+i%5*81,53+54*Math.floor(i/5),dot(0,0,24,i<p/5?T:G)+txt(0,6,i<p/5?'37':'35',i<p/5?W:N)))+
      line('M72 265H428')+txt(44,270,'35')+txt(455,270,'37')+dot(72+3.56*p,265,11,P),
     [['Light fraction',100-p+'%'],['Heavy fraction',p+'%'],['Mean mass',fmt(m)+' u']],
     'Here the two isotope masses are rounded to 35 and 37 u. Multiply each mass by its fraction of the sample, then add. The result lies between the two masses.')
  })
 const mole=lab('chem-moles','From moles to mass','Weigh equal amounts in moles of three different substances.','Set one mole. Switch between water, carbon dioxide and oxygen. Which measurement stays unchanged?',
  [ctl('Substance number',1,3,2),ctl('Amount',.25,2,1,' mol',.25)],(s,n)=>{
    const [name,M]=[['H₂O',18],['CO₂',44],['O₂',32]][s-1]
    const unit=s===1?dot(0,0,16,P)+dot(-15,13,10,W)+dot(15,13,10,W):s===2?dot(-23,0,14,P)+dot(0,0,14,N)+dot(23,0,14,P):dot(-12,0,15,P)+dot(12,0,15,P)
    return show(bg()+rep(4*n,j=>at(68+j%2*107,55+60*Math.floor(j/2),unit))+rect(253,65,196,155,N,12)+
      rect(274,86,154,78,A,8)+txt(351,133,fmt(n*M)+' g',N,27)+txt(351,202,name,W,26)+txt(250,282,'One symbol represents 0.25 mol'),
      [['Molar mass',M+' g/mol'],['Mass',fmt(n*M)+' g'],['Molecules',fmt(6.022*n,3)+' × 10²³']],
      'Mass equals amount in moles times molar mass. One mole always contains about 6.022 × 10²³ molecules. The molar masses here are rounded.')
  })
 const mixture=lab('chem-solute','A saturated solution','Explore how a solubility limit changes the amount of undissolved solid.','Add 60 g of the model solute to 100 g of water. Increase water until all of it dissolves.',
  [ctl('Water',50,200,100,' g',10),ctl('Added solute',0,100,60,' g',5),ctl('Solubility per 100 g water',20,60,40,' g',5)],(w,s,k)=>{
    const cap=w*k/100,sol=Math.min(cap,s),r=s-sol
    return show(bg()+rect(109,250-w,282,w,'#9eddf3')+rep(Math.ceil(sol/2),i=>dot(125+i*71%240,245-i*29%(w-8),4,T))+
      rep(Math.ceil(r/2),i=>rect(118+i%22*12,240-Math.floor(i/22)*10,9,9,'#7451bd',2))+line('M109 31V250H391V31',N,5)+tag(250,274,s>=cap?'Saturated':'Unsaturated'),
      [['Capacity',cap+' g'],['Dissolved',sol+' g'],['Solid left',r+' g']],
      'At equilibrium this imaginary solute can dissolve up to the stated limit for every 100 g of water. Beyond that capacity, extra solute remains solid. Symbols indicate relative amounts.')
  })
 const periodic=lab('chem-period','Between two periods','Compare main-group elements in periods 2 and 3.','Keep the group fixed and switch periods. Which electrons follow the same pattern?',
  [ctl('Period',2,3,2),ctl('Main-group position',1,8,5)],(p,i)=>{
    const group=i<=2?i:i+10,els=['Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar']
    return show(bg(pale)+rep(8,j=>txt(53+j*56,51,j<2?j+1:j+11))+rep(16,j=>{
      const chosen=j%8+1===i,y=76+Math.floor(j/8)*74
      return rect(28+56*(j%8),y,50,62,chosen?(Math.floor(j/8)===p-2?T:A):W,8)+txt(53+56*(j%8),y+39,els[j],chosen&&Math.floor(j/8)===p-2?W:N,20)
    })+rep(i,j=>dot(250+(j-(i-1)/2)*27,253,10,T)),
    [['Element',els[(p-2)*8+i-1]],['Group',group],['Valence e⁻',i]],
    'These rows show two complete short periods. The columns represent groups 1, 2 and 13–18. In each column the neutral atoms have the same number of outer electrons.')
  })
 extend('Chemistry',[shells,isotope,mole,mixture,periodic])

 // Biology — illustrations and field observations
 const scope=lab('bio-scope','Focus on a plant cell','Inspect a labeled plant cell and vary the microscope magnification.','Find the nucleus, cell wall and green chloroplasts. Then change the objective.',
  [ctl('Objective number',1,3,2),ctl('Structure number',1,4,3)],(j,s)=>{
    const m=[4,10,40][j-1],name=['Cell wall','Nucleus','Chloroplast','Central vacuole'][s-1]
    
    return show(bg()+at(222,149,rect(-135,-88,270,176,s===1?G:T,24)+rect(-125,-78,250,156,green,14)+
      rect(-55,-53,152,106,s===4?G:'#b8eff2',18)+dot(-90,0,26,s===2?G:V)+dot(-97,-3,9,N)+
      rep(7,i=>oval(-105+i*34,69,12,6,T)+oval(-85+i*32,-68,12,6,s===3?G:T)),0,[.62,1,1.29][j-1])+
      tag(250,23,name,206)+tag(250,277,m+'× lens',154),
     [['Eyepiece','10×'],['Magnification',10*m+'×'],['Highlighted',name]],
     ['The rigid outer wall supports the cell. A membrane lies just inside.','The nucleus contains most of the cell’s genetic information.','Chloroplasts capture light energy for photosynthesis.','A large central vacuole stores cell sap and helps support the plant.'][s-1]+' Multiply the lens powers. Cell drawing is schematic.')
  })
 const breath=lab('bio-air','How lungs expand','Move the diaphragm and follow air during a breathing cycle.','Slide through one complete breath. When does air enter?',
  [ctl('Breathing cycle',0,100,30,'%',5)],p=>{
    const v=(1-Math.cos(2*pi*p/100))/2,inflow=p>0&&p<50,outflow=p>50&&p<100
    return show(bg()+rep(2,i=>at(i?334:166,151,oval(0,0,57+v*13,60+v*23,P)+line('M0 -26V24M0 -2L27 18M0 1L-29 22',W,6)))+
      line('M250 25V80L166 125M250 80L334 125',N,13)+
      line(`M83 262Q250 ${136+110*v} 417 262`,T,10)+(inflow?arrow(278,25,278,79,T):outflow?arrow(278,79,278,25,T):'')+
      txt(250,292,'Diaphragm',T)+tag(102,34,inflow?'Inhale':outflow?'Exhale':'Turning point',160),
     [['Air',inflow?'Enters':outflow?'Leaves':'No flow'],['Volume',p===50?'Highest':p===0||p===100?'Lowest':inflow?'Rising':'Falling']],
     'As the diaphragm contracts and flattens, chest volume increases. The pressure inside the lungs falls and air enters. As the diaphragm relaxes, the lungs recoil and air leaves.')
  })
 const bird=lab('bio-birds','Birdwatch survey','Compare species richness and evenness in a bird survey.','Keep richness at three. Make all species equally common, then make one dominant.',
  [ctl('Blue birds',0,8,4),ctl('Gold birds',0,8,4),ctl('Green birds',1,8,3)],(a,b,c)=>{
    const counts=[a,b,c],n=a+b+c,k=counts.filter(Boolean).length
    return show(bg()+hill+rep(3,i=>line(`M35 ${84+76*i}h430`,N,3)+rep(counts[i],j=>at(59+j*54,67+i*76,
      oval(0,0,17,13,[B,G,T][i])+dot(9,-10,10,[B,G,T][i])+dot(12,-11,2,N)+path('M18 -12l10 4 -10 3Z',P)+path('M-4 1L-24 -9 -13 5Z',N)))),
     [['Birds',n],['Richness',k],['Most common',fmt(100*Math.max(...counts)/n)+'%']],
     'Richness counts the different species seen. Evenness compares their relative numbers. Equal counts give maximum evenness for a fixed number of species. One survey cannot count every bird in a habitat.')
  })
 const roots=lab('bio-water','Water through a plant','Track a plant’s water balance from root uptake to leaf loss.','Keep uptake fixed. Raise transpiration until the plant begins to lose stored water.',
  [ctl('Root uptake',0,9,7,' mL/h'),ctl('Transpiration',0,9,5,' mL/h')],(u,t)=>show(
   bg()+sun(422,55)+rect(0,197,500,103,'#c89871')+line('M250 197V70',T,10)+
   path('M250 127Q147 137 143 64Q224 46 250 127M250 103Q357 113 359 41Q283 25 250 103',T)+
   rep(5,i=>line(`M250 197L${151+50*i} 262`,W,4))+rep(u,i=>dot(125+i*31,275,6,'#4dafed'))+
   rep(t,i=>dot(142+i*24,18+i%2*14,6,B))+(u?arrow(215,222,232,169,B):'')+(t?arrow(301,80,311,28,A):'')+tag(83,160,(u-t>0?'+':'')+(u-t)+' mL/h',133),
   [['In',u+' mL/h'],['Out',t+' mL/h'],['Net',u-t+' mL/h']],
   'Roots absorb water. Water vapour leaves mainly through stomata. Over this one-hour model, uptake minus transpiration gives the change in stored water. Other flows are ignored.'))
 const web=lab('bio-range','A habitat in pieces','Divide a woodland patch and compare habitat edge with interior.','Keep 36 squares of woodland. Split the patch into four equal squares. Count exposed edges.',
  [ctl('Side of original habitat',6,12,6,' km',6),ctl('Pieces per side',1,3,2)],(l,k)=>{
    const n=l/k,d=210/l,width=210+(k-1)*14,inner=k*k*Math.max(0,n-2)**2
    return show(bg(pale)+at(250-width/2,137-width/2,rep(k*k,i=>at(i%k*(n*d+14),Math.floor(i/k)*(n*d+14),
      rect(0,0,n*d,n*d,green)+rect(d,d,(n-2)*d,(n-2)*d,T)+grid(0,0,n,n,d,d))))+
      txt(250,283,'Dark green = interior'),
     [['Area',l*l+' km²'],['Boundary',4*k*l+' km'],['Interior',inner+' km²']],
     'The edge is the outer one-kilometre band of every patch. Smaller isolated patches of the same total area have more boundary and less interior in this model.')
  })
 extend('Biology',[scope,breath,bird,roots,web])


 // Geography
 const longitude=lab('geo-solar','Sun time by longitude','Compare local mean solar times along the equator.','Start at noon on the prime meridian. Move 45° east. Then move 45° west.',
  [ctl('Longitude east (+) or west (−)',-180,180,45,'°',15),ctl('Prime meridian time',0,23,12,' h')],(l,t)=>{
    const h=t+l/15,b=(h+24)%24
    return show(bg()+rect(34,78,432,131,'#a3d7e9')+grid(34,78,24,6,18,131/6)+line('M250 78V209')+
      rect(241+1.2*l,78,18,131,G)+txt(250,49,'0° · '+t+':00')+tag(Math.max(68,Math.min(432,250+l*1.2)),245,b+':00',118)+
      txt(68,290,'West')+txt(434,290,'East'),
     [['Offset',l/15+' h'],['Local mean time',b+':00'],['Day',h<0?'Previous':h>=24?'Next':'Same']],
     'Earth turns 360° in about 24 hours. Each 15° east adds one hour of mean solar time. Legal time zones follow political boundaries too.')
  })
 const river=lab('geo-river','Downstream gradient','Connect elevation loss and channel length to river gradient.','Keep the drop constant and double channel length. Compare slopes.',
  [ctl('Source elevation',500,2000,1500,' m',100),ctl('Mouth elevation',0,400,200,' m',100),ctl('River length',20,100,70,' km',10)],(s,m,l)=>{
   const x=62+3.8*l,y=245-.1*s,z=245-.1*m
   return show(bg()+path(`M0 300V${y}H62L${x} ${z}H500V300Z`,green)+line(`M62 ${y}L${x} ${z}`,B,7)+dot(62,y,8,N)+dot(x,z,8,N)+txt(65,y-16,s+' m')+txt(x,z+33,m+' m')+
     tag(347,53,fmt((s-m)/l)+' m/km'),[['Drop',s-m+' m'],['Length',l+' km'],['Gradient',fmt((s-m)/l)+' m/km']],
     'Subtract the mouth elevation from the source elevation. Divide by channel length for the mean gradient. Vertical scale is exaggerated.')
  })
 const rainShadow=lab('geo-rainshadow','Cross a mountain','Track moisture removed by rain on a windward slope.','Keep incoming moisture fixed. Raise the fraction that falls as rain. What reaches the other side?',
  [ctl('Incoming moisture',20,100,80,' units',10),ctl('Falls as rain',0,100,60,'%',10)],(m,p)=>{
   const drops=m*p/100
   return show(bg()+path('M0 250L264 88 500 250V300H0Z','#d7a16a')+path('M0 250L264 88 234 300H0Z',green)+
      cloud(104,74,.6+m/100)+cloud(399,98,.6+(m-drops)/100)+arrow(159,50,326,50,T)+
      rep(Math.ceil(drops/3),i=>line(`M${28+i*47%134} ${116+i*17%32}l-4 9`,B,3))+
      txt(113,263,'Windward')+txt(383,263,'Leeward'),
      [['Incoming',m],['Rain',drops],['Remaining',m-drops]],
      'Moist air cools as it rises, and some moisture falls as rain. Descending air warms and is often drier. This simplified budget omits new evaporation.')
  })
 const population=lab('geo-growth','Population through time','Compare births and deaths in a closed population.','Choose equal rates. Increase the birth rate by ten per thousand and inspect year ten.',
  [ctl('Births per 1,000 per year',5,40,30),ctl('Deaths per 1,000 per year',5,30,10),ctl('Years',1,20,12)],(b,d,n)=>{
    const r=(b-d)/1000,p=i=>10000*(1+r)**i,Y=i=>260-p(i)/100
    return show(bg()+grid(50,35,10,5,40,45)+line('M50 160H450','#7796ab',2)+
      line(rep(n+1,i=>(i?'L':'M')+(50+20*i)+' '+Y(i)),T,5)+dot(50+20*n,Y(n),8,N)+txt(96,288,'Year 0')+txt(405,288,'Year 20')+
      tag(141,59,'Start · 10,000'),
     [['Natural increase',fmt(100*r)+'% / yr'],['Year',n],['Population',Math.round(p(n))]],
     'Each year, multiply the previous population by 1 plus the net rate. This illustration assumes constant rates and no migration. Real rates change over time.')
  })
 const bearing=lab('geo-bearing','Compass bearings','Plot a destination from a compass bearing and a distance.','Try 90°, then 270°. Which component changes direction?',
  [ctl('Bearing clockwise from north',0,360,60,'°',5),ctl('Distance',1,10,7,' km')],(a,d)=>{
    const x=d*Math.sin(a*deg),y=d*Math.cos(a*deg)
    return show(bg(pale)+grid(140,40,10,10,22,22)+line('M140 150H360M250 40V260',N,2)+
      arrow(250,150,250+x*11,150-y*11,T)+dot(250,150,5,N)+txt(250,28,'N')+txt(250,285,'S')+txt(384,156,'E')+txt(117,156,'W'),
     [['East',fmt(x)+' km'],['North',fmt(y)+' km'],['Bearing',a+'°']],
     'Start at north and turn clockwise. Eastward displacement is distance × sin(bearing) and northward displacement is distance × cos(bearing). Negative values point west or south.')
  })
 extend('Geography',[longitude,river,rainShadow,population,bearing])

 // Social studies
 const routes=lab('soc-route','A market across the river','Compare a bridge route with a shorter crossing that has a wait.','Keep the crossing short. Increase waiting time until the bridge becomes faster.',
  [ctl('Bridge route',6,12,9,' km'),ctl('Crossing wait',0,60,25,' min',5)],(d,t)=>{
   const a=d*10,b=50+t,h=140-20*(d-6)
   return show(bg('#d4ecb1')+path('M230 0L266 155 226 300H287L318 168 280 0Z','#5da8e0')+
     line(`M63 178L195 ${h}H338L448 178`,a<=b?T:W,10)+line('M63 178L448 178',a>=b?T:W,9)+house(61,176,1.1)+house(448,176,1.1,G)+
     tag(250,212,'Crossing · 5 km',192)+tag(250,275,a===b?'Equal time':a<b?'Bridge faster':'Crossing faster'),
     [['Bridge',a+' min'],['Crossing',b+' min'],['Difference',Math.abs(a-b)+' min']],
     'At a model travel pace of 10 minutes per kilometre, multiply each route length by 10. Add the delay at the crossing. The map is schematic.')
  })
 const ages=lab('soc-age','Three generations','Read an age distribution in a sample of 100 people.','Keep the older group fixed. How does the middle group change as the youngest group grows?',
  [ctl('Aged 0–14',10,50,35,'%'),ctl('Aged 65+',5,25,15,'%')],(y,o)=>{
    const m=100-y-o
    return show(bg()+rep(100,i=>dot(47+i%10*22,42+Math.floor(i/10)*24,9,i<y?T:i<y+m?B:P))+
     rep(3,i=>rect(288,71+i*62,20,20,[T,B,P][i],5)+txt(391,87+i*62,['0–14','15–64','65+'][i]+' · '+[y,m,o][i]+'%')),
     [['0–14',y],['15–64',m],['65+',o]],'Age groups must add to 100% of the population. Subtract the youngest and oldest groups from 100 to find the remaining group.')
  })
 const chronology=lab('soc-timeline','Build a timeline','Locate two dated sources and measure their age difference.','Move the two sources to opposite sides of 1900. Then reverse their order.',
  [ctl('Letter year CE',1800,2000,1850,'',5),ctl('Photo year CE',1900,2000,1960,'',5)],(l,p)=>{
    const x=40+(l-1800)*2.1,y=40+(p-1800)*2.1
    return show(bg(pale)+line('M40 150H460')+rep(5,i=>line(`M${40+105*i} 140v20`)+txt(40+105*i,186,1800+50*i))+
      line(`M${x} 104V150`,T)+rect(x-35,50,70,54,W,5)+line(`M${x-33} 52l33 28 33 -28`,T)+
      line(`M${y} 150v17M${y} 193V215`,B)+rect(y-36,215,72,61,W,4)+house(y,265,.75)+
      dot(x,150,6,T)+dot(y,150,5,B),
     [['Earlier',l===p?'Same year':l<p?'Letter':'Photo'],['Year gap',Math.abs(p-l)]],
     'The line represents years from left to right. Subtract the earlier year from the later year. These are sample sources, not dates of actual events.')
  })
 const land=lab('soc-land','A village land plan','Allocate a fixed area among crops, woodland and homes.','Leave at least 20 plots for homes while keeping half the land wooded.',
  [ctl('Farm plots',10,50,30,'',5),ctl('Wooded plots',10,50,45,'',5)],(f,w)=>show(
    bg(pale)+rep(100,i=>at(47+i%20*21,72+Math.floor(i/20)*33,i<f?rect(-9,-20,18,22,G,2)+line('M-5 -17V0M4 -17V0',T,2):i<f+w?tree(0,0,.34):house(0,0,.33)))+
      tag(250,258,'100 equal plots'),[['Farms',f],['Woodland',w],['Homes',100-f-w]],
      'The village boundary stays fixed. One more plot used for a farm or woodland leaves one fewer for housing, unless another use gives up space.'))
 const samples=lab('soc-sample','Who was interviewed?','See how a survey changes when one neighborhood is overrepresented.','Sample equally from two equally large neighborhoods. Then survey just one.',
  [ctl('Sample from A',0,100,70,'%',10),ctl('Support in A',10,90,80,'%',10),ctl('Support in B',10,90,20,'%',10)],(s,a,b)=>{
    const estimate=(s*a+(100-s)*b)/100,actual=(a+b)/2
    return show(bg()+rep(3,i=>at(50,72+87*i,txt(200,-12,['Sample share from A','Sample supporting the plan','Town supporting the plan'][i])+
      rect(0,0,400,28,W,5)+rect(0,0,[s,estimate,actual][i]*4,28,[B,T,G][i],5))),
      [['Sample',estimate+'%'],['Town',actual+'%'],['Gap',fmt(Math.abs(actual-estimate))+' pp']],
      'The two neighborhoods have the same population. Their average gives town support. A sample drawn unevenly can misrepresent the town. The gap is in percentage points.')
  })
 extend('Social Studies',[routes,ages,chronology,land,samples])

 // Economics
 const value=lab('econ-value','From wheat to bread','Track value added at three stages of production.','Keep the final loaf price fixed. Raise the flour price and see where value added moves.',
  [ctl('Wheat',1,5,3,' birr'),ctl('Flour',6,10,8,' birr'),ctl('Bread',11,20,15,' birr')],(w,f,b)=>{
   const values=[w,f-w,b-f]
   return show(bg(pale)+rep(3,i=>at(98+i*152,211,rect(-46,-values[i]*12,92,values[i]*12,[T,B,P][i],6)+txt(0,-values[i]*12-10,'+'+values[i])+
     txt(0,29,['Farmer','Mill','Baker'][i])))+tag(250,275,'Total · '+b+' birr'),
     [['Farmer',w],['Mill',f-w],['Baker',b-f]],
     'Subtract purchases of intermediate goods from sales at each stage. In this simple chain the farm has no purchased inputs. Adding all three contributions gives the final bread price.')
  })
 const elasticity=lab('econ-elastic','Price and response','Compare two prices and quantities with midpoint demand elasticity.','Double price to 20 birr. Find a quantity where total revenue stays unchanged.',
  [ctl('New price',11,20,15,' birr'),ctl('New quantity',20,95,60,' units',5)],(p,q)=>{
    const e=(100-q)/(100+q)*(10+p)/(p-10)
    return show(bg()+grid(61,25,10,10,40,22)+line('M61 25V245H461')+line(`M461 135L${61+4*q} ${245-p*11}`,T,5)+dot(461,135,9,B)+dot(61+4*q,245-p*11,9,P)+
      txt(250,278,'Quantity sold →')+txt(52,19,'Price')+txt(346,166,'100 at 10 birr'),
     [['|Elasticity|',fmt(e,3)],['Revenue',p*q+' birr'],['Revenue change',p*q-1000]],
     'Start at 100 units sold for 10 birr each. Divide each change by its two-point average. Divide the absolute percentage change in quantity by that in price. Above one means elastic demand.')
  })
 const work=lab('econ-output','One more worker','Discover marginal product in a shared workshop.','Hold the number of benches fixed. Keep adding workers. When does extra output start shrinking?',
  [ctl('Workers',1,10,5),ctl('Workbenches',1,5,3)],(w,b)=>{
   const output=n=>Array.from({length:n},(_,i)=>Math.max(0,10-2*Math.max(0,i-b+1))).reduce((a,v)=>a+v,0)
   return show(bg(pale)+rep(10,i=>rect(25+i*46,242-output(i+1)*3,36,output(i+1)*3,i+1===w?T:G,4)+txt(43+i*46,265,i+1))+
     txt(250,32,'Total pieces per day'),
     [['Output',output(w)],['Extra pieces',output(w)-output(w-1)],['Per worker',fmt(output(w)/w)]],
     'The bars show illustrative daily output. Marginal product is the change from one more worker. Once all benches are occupied, each additional worker produces fewer extra pieces in this model.')
  })
 const trade=lab('econ-trade','Goods across a border','Compare exports and imports in a model economy.','Keep total trade at 100 million birr. Find a surplus, a deficit and a balanced case.',
  [ctl('Exports',0,100,65,' M birr',5),ctl('Imports',0,100,45,' M birr',5)],(x,m)=>show(
    bg()+rect(242,0,16,300,W)+house(75,143,1.5)+house(425,143,1.5,G)+
    (x?arrow(250-x*1.7,55,250+x*1.7,55,T):'')+(m?arrow(250+m*1.7,195,250-m*1.7,195,B):'')+
    txt(248,31,'Exports')+txt(248,176,'Imports')+tag(250,261,x>m?'Surplus':x<m?'Deficit':'Balanced'),
    [['Balance',x-m+' M'],['Total trade',x+m+' M']],
    'Viewed from the left country, exports leave and imports enter. Subtract imports from exports for the trade balance in goods. Adding the two gives total goods trade.'))
 const real=lab('econ-real','Prices or production?','Separate nominal and real output in a one-good economy.','Leave output at 50 units and double price from the base of 5 birr. Compare the bars.',
  [ctl('Units produced',10,100,60,'',5),ctl('Current price',1,10,7,' birr')],(q,p)=>show(
    bg()+rep(2,i=>at(41,90+110*i,txt(198,-13,i?'Real output at base prices':'Nominal output at current prices')+
     rect(0,0,418,49,W,6)+rect(0,0,.418*q*(i?5:p),49,i?T:B,6))),
    [['Nominal',q*p+' birr'],['Real',5*q+' birr'],['Price index',p*20]],
    'Value current production at today’s price for nominal output, or at the base price of 5 birr for real output. The price index is 100 in the base year.'))
 extend('Economics',[value,elasticity,work,trade,real])
})()
