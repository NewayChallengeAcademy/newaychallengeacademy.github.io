/* Standalone physics, chemistry and general science models. All quantities use the indicated units. */
(()=>{
'use strict'
const sims=window.newaySims,ink='#132e48',milk='#fff9ed',sun='#ffd169',leaf='#55ddbd',coral='#ff8876',lilac='#bfafff',sky='#c1eefe'
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const fmt=(n,d=2)=>+n.toFixed(d)
const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const line=(d,c=ink,w=3,dash='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash||'none'}"/>`
const area=(d,c)=>`<path d="${d}" fill="${c}"/>`
const txt=(x,y,t,c=milk,s=18)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-weight="700" font-family="system-ui,sans-serif" font-size="${s}">${t}</text>`
const tag=(x,y,t,w=122,c=milk)=>box(x-w/2,y-17,w,34,c,17)+txt(x,y+6,t,ink,17)
const graph=(bg=ink)=>box(0,0,500,300,bg)+rep(21,i=>line('M'+(i*25)+' 0v300','#ffffff13',1))+rep(13,i=>line('M0 '+(i*25)+'h500','#ffffff13',1))
const arrow=(x,y,x2,y2,c,w=4)=>line(`M${x} ${y}L${x2} ${y2}`,c,w)+`<g transform="translate(${x2} ${y2}) rotate(${Math.atan2(y2-y,x2-x)*180/Math.PI})">`+area('M3 0L-11 -7L-8 0L-11 7Z',c)+'</g>'
const landscape=()=>box(0,0,500,300,sky)+dot(402,66,33,sun)+area('M0 70q13 -20 31 -18q19 -38 48 -5q27 -9 42 23ZM277 95q8 -23 30 -22q33 -39 55 4q16 -4 25 18Z',milk)+area('M0 202L80 120L125 143L196 84L299 169L389 133L500 195V300H0Z','#72b5b0')+area('M0 171Q150 119 293 183Q410 130 500 159V300H0Z','#238472')
const lab=(id,title,description,goal,controls,draw)=>({id:'ps-'+id,title,description,goal,controls,draw})
const speed=lab('rail','Highland train','Change the distance and journey time to compare average speeds.','Keep the distance fixed. What happens when you double the travel time?',[['Distance',50,400,25,200,' m'],['Travel time',5,40,1,20,' s']],(d,t)=>{
 const v=d/t,x=40+1.05*d
 const art=landscape()+tag(116,33,'Average speed',180)+tag(330,33,fmt(v)+' m/s',130,sun)+
 box(0,202,500,98,ink)+rep(23,i=>box(4+i*22,200,13,19,'#967269',3))+box(0,198,500,6,milk)+
 line(`M40 230H${x}`,sun,5)+dot(x,230,6,sun)+rep(9,i=>line(`M${40+i*52.5} 226v12`,milk,2)+(i%2?'':txt(40+i*52.5,265,i*50,milk,16)))+txt(250,289,'metres',sky,16)+
 `<g transform="translate(${x},188)">`+box(-33,-36,63,40,coral,9)+box(-28,-32,20,16,ink,3)+area('M3 -32H21L29 -16H3Z',ink)+box(-34,-9,65,6,sun)+box(-35,-40,61,6,ink,3)+dot(-18,4,9,ink)+dot(17,4,9,ink)+dot(-18,4,4,milk)+dot(17,4,4,milk)+'</g>'
 return {art,alt:`The train covers ${d} metres in ${t} seconds.`,stats:[['Speed',fmt(v)+' m/s'],['In km/h',fmt(v*3.6)]],note:`Divide total distance by total time. Here ${d} m ÷ ${t} s gives about ${fmt(v)} metres per second on average.`}
})
const lever=lab('lever','Balance the beam','Move a pair of loads along a beam to find its tipping point.','Make the lighter load balance the heavier one by changing its distance from the pivot.',[['Left arm',1,5,1,2,' m'],['Right arm',1,5,1,3,' m'],['Left mass',1,8,1,6,' kg']],(l,r,m)=>{
 const a=m*l,b=4*r,angle=Math.sign(b-a)*9
 const block=(x,mass,c)=>box(x-20,-9-9*mass,40,9*mass,c,4)+txt(x,-22-9*mass,mass+' kg',ink,17)
 const art=landscape()+box(0,249,500,51,ink)+area('M250 175L201 249H299Z','#ef9750')+
 `<g transform="translate(250 175) rotate(${angle})">`+box(-225,-10,450,20,ink,6)+rep(11,i=>box(40*(i-5)-1.5,-8,3,9,milk))+block(-40*l,m,sun)+block(40*r,4,coral)+'</g>'+dot(250,175,11,milk)+dot(250,175,5,ink)+tag(250,30,a===b?'Balanced':a>b?'Left tips down':'Right tips down',178)+txt(128,281,'Left · '+l+' m',sun)+txt(372,281,'Right · '+r+' m',coral)
 return {art,alt:`${m} kg at ${l} m on the left and 4 kg at ${r} m on the right. ${a===b?'Balanced':a>b?'Left tips down':'Right tips down'}.`,stats:[['Left torque',fmt(a*9.8,1)+' N·m'],['Right torque',fmt(b*9.8,1)+' N·m']],note:'Initial torque equals weight times distance from the pivot. The two torques balance when the products match. Tilt shows direction only.'}
})
const vector=lab('route','The two-leg trip','Map a journey east and north, then compare the route with a straight line.','Set the legs to 6 m east and 8 m north. Compare displacement with the distance travelled.',[['East',1,18,1,6,' m'],['North',1,10,1,8,' m']],(x,y)=>{
 const px=62+x*19,py=240-y*19,h=Math.hypot(x,y)
 const art=graph('#143d54')+rep(19,i=>line(`M${62+i*19} 50v190`,'#42637b',1))+rep(11,i=>line(`M62 ${240-i*19}h342`,'#42637b',1))+
 txt(110,29,'Each square · 1 m',sky,16)+arrow(62,240,px,240,sun)+arrow(px,240,px,py,coral)+line(`M62 240L${px} ${py}`,leaf,4,'7 6')+dot(62,240,7,milk)+dot(px,py,10,leaf)+dot(px,py,4,ink)+txt(234,280,x+' m east',sun)+`<g transform="translate(457 148)rotate(-90)">`+txt(0,0,y+' m north',coral)+'</g>'+tag(335,25,fmt(h)+' m direct',180,leaf)
 return {art,alt:`The diagonal displacement measures ${fmt(h)} metres.`,stats:[['Travelled',x+y+' m'],['Displacement',fmt(h)+' m'],['North of east',fmt(180/Math.PI*Math.atan2(y,x),1)+'°']],note:`The legs are perpendicular, so the straight-line distance is √(${x}² + ${y}²). Changes of direction make the path longer than the displacement.`}
})
const wave=lab('wave','Ripple studio','Shape a wave by changing its frequency, amplitude and speed.','Hold wave speed constant and double the frequency. Watch the spacing of the crests.',[['Frequency',1,5,1,2,' Hz'],['Wave speed',4,12,1,8,' m/s'],['Amplitude',1,4,1,3,' cm']],(f,c,a)=>{
 const lambda=c/f,dx=35*lambda,y=155-17*a
 const path=rep(421,i=>(i?'L':'M')+(40+i)+' '+fmt(155-17*a*Math.cos(2*Math.PI*i/dx)))
 const art=graph()+area(path+'V155H40Z','#194f69')+line('M40 155H460',milk,2,'6 6')+line(path,leaf,4)+line(`M40 ${y-9}V65H${40+dx}V${y-9}`,sun,2,'4 3')+dot(40,y,5,sun)+dot(40+dx,y,5,sun)+tag(250,30,'Wavelength · '+fmt(lambda)+' m',250,sun)+line('M40 246H460',milk,2)+rep(7,i=>line(`M${40+70*i} 246v8`,milk,2)+txt(40+70*i,277,i*2+' m',milk,16))
 return {art,alt:`Wave crests are ${fmt(lambda)} metres apart with amplitude ${a} cm.`,stats:[['Wavelength',fmt(lambda)+' m'],['Period',fmt(1/f,3)+' s'],['Amplitude',a+' cm']],note:'Wavelength equals wave speed divided by frequency. Changing amplitude alters the height of a crest above the centre line. Vertical scale is enlarged.'}
})
const mirror=lab('mirror','Mirror workshop','Tilt a light beam and track its reflection in a flat mirror.','Set the angle to 30°. Count from the dashed line perpendicular to the mirror.',[['Angle of incidence',0,80,5,40,'°']],deg=>{
 const t=deg*Math.PI/180,x=206*Math.sin(t),y=206*Math.cos(t),p=250-x,q=250+x,b=246-y
 const art=graph('#23235b')+line('M250 20V245','#c9ccea',2,'6 6')+box(14,245,472,13,sky,5)+rep(19,i=>line(`M${28+24*i} 259l-9 8`,sky,2))+
 arrow(p,b,250-x*.35,246-y*.35,sun,6)+line(`M${250-x*.35} ${246-y*.35}L250 246`,sun,6)+arrow(250,246,q,b,leaf,deg===0?3:6)+dot(250,245,6,milk)+
 tag(91,23,'In · '+deg+'°',122,sun)+tag(409,23,'Out · '+deg+'°',122,leaf)+txt(250,23,'Normal',sky,16)+txt(250,290,'Plane mirror')
 return {art,alt:`Light hits the mirror at ${deg}° from the normal and reflects at ${deg}°.`,stats:[['Incident',deg+'°'],['Reflected',deg+'°'],['To mirror',90-deg+'°']],note:deg?'Measure both angles from the normal. Light leaves at the same angle at which it arrives.':'At zero degrees the beam travels straight back along its incoming path.'}
})
const circuit=lab('current','Circuit bench','Vary a battery and a resistor, then follow the current around one loop.','Double resistance without changing voltage. What happens to current and power?',[['Voltage',0,12,1,6,' V'],['Resistance',2,30,1,10,' Ω']],(v,r)=>{
 const i=v/r,p=v*i,path='M80 169V225H420V76H80V116'
 const art=graph('#183f48')+line(path,'#8bb9c3',8)+(v?line(path,sun,4,'3 15'):'')+
 line('M51 169H109',milk,6)+line('M66 116H94',milk,6)+txt(33,170,'+',sun,22)+txt(33,120,'−',milk,22)+tag(152,143,v+' V',75,sky)+
 box(165,51,170,50,'#ecce94',12)+line('M187 76l10-13 20 26 20-26 20 26 20-26 20 26 15-13',ink,4)+txt(250,36,r+' Ω',sun)+
 dot(420,151,42,milk)+dot(420,151,34,ink)+txt(420,158,'A',milk,22)+(v?arrow(166,225,304,225,sun,5):'')+txt(250,274,v?'Conventional current':'No current',sun)
 return {art,alt:`A ${v} V source and ${r} ohm resistor give ${fmt(i,3)} A.`,stats:[['Current',fmt(i,3)+' A'],['Power',fmt(p,3)+' W']],note:'For this ideal loop, current is voltage divided by resistance. Electrical power is voltage times current. The meter has negligible resistance.'}
})
const depth=lab('depth','Below the surface','Lower a pressure sensor through liquids of different densities.','Set density to 1,000 kg/m³ for water. Double the depth and watch the added pressure.',[['Depth',0,20,1,8,' m'],['Density',800,1200,25,1000,' kg/m³']],(h,rho)=>{
 const p=h*rho*9.8/1000,y=44+10*h
 const art=box(0,0,500,300,sky)+rep(24,i=>box(0,44+i*11,500,12,`hsl(198 70% ${48-i*1.25}%)`))+area('M0 284Q150 246 300 278Q370 255 500 269V300H0Z','#cca878')+
 rep(5,i=>line(`M84 ${44+50*i}H410`,'#ffffff55',2,'3 6')+txt(45,50+50*i,i*5+' m'))+
 line(`M239 0V${y}`,ink,4)+dot(239,y,19,milk)+dot(239,y,14,ink)+dot(239,y,8,sun)+tag(366,y,fmt(p,1)+' kPa',138,sun)+rep(9,i=>dot(114+i*9,242-i*20,3+i%5,'#ffffff70'))
 return {art,alt:`At ${h} metres the pressure above atmospheric pressure is ${fmt(p)} kPa.`,stats:[['Gauge pressure',fmt(p)+' kPa'],['Absolute',fmt(101.3+p)+' kPa']],note:'Pressure added by a liquid equals density × gravity × depth. Surface pressure is taken as 101.3 kPa and gravity as 9.8 m/s².'}
})
const density=lab('density','Mystery cubes','Change a cube’s mass and volume and see whether it floats in water.','Make the cube stay suspended by matching the density of water.',[['Mass',10,120,10,40,' g'],['Volume',20,120,10,80,' cm³']],(m,v)=>{
 const d=m/v,s=22*Math.cbrt(v),y=d<1?140-s*(1-d):d===1?148:260-s
 const art=box(0,0,500,300,sky)+box(25,53,450,219,milk,21)+box(35,140,430,120,'#3c9fcc',8)+box(35,140,430,18,'#3c9fcc')+rep(6,i=>line(`M56 ${158+i*16}h22`,sky,3))+box(250-s/2,y,s,s,ink,9)+box(254-s/2,y+4,s-8,s-8,sun,7)+txt(250,y+s/2+6,m+' g',ink,16)+line('M35 140H465',leaf,3,'5 6')+tag(390,175,'Water',93)+tag(250,28,d<1?'Floats':d>1?'Sinks':'Suspended',177,leaf)
 return {art,alt:`Cube density is ${fmt(d)} grams per cubic centimetre. It ${d<1?'floats':d>1?'sinks':'stays suspended'}.`,stats:[['Cube density',fmt(d)+' g/cm³'],['Water density','1 g/cm³']],note:'Density is mass divided by volume. A less dense cube floats with only part of its volume submerged. A denser one sinks.'}
})
const precision=lab('precision','Measurement detective','Compare repeated readings against a known mass.','Set scatter to zero, then change the offset. Can readings agree with each other and still be inaccurate?', [['Instrument offset',-5,5,1,2,' g'],['Scatter',0,5,1,2,' g']],(b,s)=>{
 const art=graph()+tag(250,28,'Reference mass · 50 g',249)+line('M250 55V230',leaf,4,'4 6')+rep(5,i=>{
 const x=250+20*(b+(i-2)*s/2)
 return line(`M50 ${73+i*33}H450`,'#3e5a70',1)+dot(x,73+i*33,10,sun)+dot(x,73+i*33,4,ink)
 })+line('M50 230H450',milk,3)+rep(5,i=>line(`M${50+100*i} 230v9`,milk,3)+txt(50+100*i,266,40+5*i+' g'))
 return {art,alt:`Five readings centred at ${50+b} g with a total spread of ${2*s} g.`,stats:[['Mean',50+b+' g'],['Mean error',Math.abs(b)+' g'],['Range',2*s+' g']],note:'Precision describes agreement among repeated readings. Accuracy concerns closeness to the reference value. Here the offset shifts all five readings equally.'}
})
const salt=lab('salt','Ion partners','Balance positive magnesium ions with negative chloride ions.','Build a neutral group with three magnesium ions. Look for the simplest whole-number ratio.',[['Magnesium ions',1,5,1,2,''],['Chloride ions',1,10,1,3,'']],(m,c)=>{
 const q=2*m-c
 const art=graph('#24374f')+tag(250,31,'Magnesium · +2 each',230,leaf)+rep(m,i=>dot(250+(i-(m-1)/2)*84,93,32,leaf)+txt(250+(i-(m-1)/2)*84,99,'Mg²⁺',ink,19))+
 line('M42 141H458','#7693ac',2,'5 6')+rep(c,i=>dot(250+(i-(c-1)/2)*47,185,21,lilac)+txt(250+(i-(c-1)/2)*47,191,'Cl⁻',ink,17))+tag(250,236,'Chloride · −1 each',213,lilac)+txt(250,284,q===0?'Neutral · MgCl₂':q>0?'Excess positive charge':'Excess negative charge',sun)
 return {art,alt:`${m} magnesium ions and ${c} chloride ions have a net charge of ${q} elementary charges.`,stats:[['Positive','+'+2*m],['Negative','−'+c],['Net charge',(q>0?'+':'')+q]],note:'Each Mg²⁺ needs two Cl⁻ for a neutral formula unit of MgCl₂. The rows show ion counts only.'}
})
const dilute=lab('solution','Dye in water','Watch the colour of a model solution respond to changes in concentration.','Keep the amount of dye fixed and double the final volume. Compare the concentration before and after.',[['Dye amount',1,12,1,6,' mg'],['Solution volume',100,500,50,250,' mL']],(m,v)=>{
 const c=1000*m/v,y=252-v*.39
 const art=graph('#253453')+box(122,43,256,218,'#e5f8ff',13)+box(132,y,236,252-y,`hsl(250 74% ${89-54*Math.sqrt(c/120)}%)`,4)+line('M112 42H388',milk,9)+rep(5,i=>line('M132 '+(213-i*39)+'h23',ink,3)+txt(82,219-i*39,(i+1)*100+' mL',milk,16))+rep(m,i=>dot(169+((i*61)%178),y+(252-y)*(.21+(i*37%59)*.01),5,ink))+txt(250,289,'One dot represents 1 mg',sky,16)
 return {art,alt:`${m} mg in ${v} mL gives ${fmt(c)} mg per litre.`,stats:[['Concentration',fmt(c)+' mg/L'],['Volume',v/1000+' L']],note:'Divide the mass of dissolved dye by the total solution volume in litres. More water spreads the same amount of dye through a larger volume.'}
})
const gas=lab('gas','Piston chamber','Compress a fixed amount of ideal gas and change its temperature.','Keep temperature constant and halve the volume. Compare the pressure readings.',[['Volume',1,5,0.5,3,' L'],['Temperature',200,500,10,300,' K']],(v,t)=>{
 const p=.1*8.314*t/v,y=249-36*v
 const art=graph()+box(101,25,298,234,'#456283',13)+box(111,y,278,249-y,'#1d3448')+box(225,0,50,y-12,sky)+box(111,y-20,278,21,sun,5)+rep(20,i=>{
 const x=126+(i*53%241),ay=y+10+(i*17%51)/50*(239-y-10)
 return line(`M${x} ${ay}l${9*Math.sqrt(t/200)} ${i%2?4:-4}`,coral,2)+dot(x,ay,5,t>=350?coral:leaf)
 })+tag(328,27,v+' L',88)+txt(250,286,'Fixed sample · 0.10 mol')
 return {art,alt:`Ideal gas at ${t} kelvin and ${v} litres exerts ${fmt(p)} kilopascals.`,stats:[['Pressure',fmt(p)+' kPa'],['PV',fmt(p*v)+' J']],note:'For an ideal gas, pressure equals nRT divided by volume. Warmer particles move faster on average, while compression increases collision frequency at the walls.'}
})
const acid=lab('ph','The pH lens','Explore how hydrogen ion concentration changes the colour of a model indicator.','Compare pH 5 with pH 6. Which has ten times as many hydrogen ions per litre?', [['H⁺ concentration · 10⁻ⁿ M, n',0,14,1,7,'']],ph=>{
 const hue=n=>`hsl(${n*20} 72% 56%)`
 const art=graph('#242d48')+tag(250,29,ph===7?'Neutral':ph<7?'Acidic':'Basic',150)+box(201,61,98,115,milk,22)+box(208,92,84,77,hue(ph),17)+box(208,92,84,21,hue(ph))+box(186,57,128,12,sky,6)+box(217,101,7,46,'#ffffff80',4)+
 rep(15,i=>box(26+30*i,213,28,23,hue(i),4)+txt(40+30*i,263,i,milk,16))+area(`M${40+30*ph} 210l-10 -16h20Z`,milk)+txt(250,289,'pH scale at 25 °C',sky,16)
 return {art,alt:`The sample has pH ${ph} and is ${ph===7?'neutral':ph<7?'acidic':'basic'}.`,stats:[['pH',ph],['H⁺',ph?'10^−'+ph+' M':'1 M'],['OH⁻',ph===14?'1 M':'10^−'+(14-ph)+' M']],note:'In this simplified aqueous model, a hydrogen ion concentration of 10 to the power −n mol/L gives pH n. Each pH step changes concentration tenfold. Colours are illustrative.'}
})
const chains=lab('chain','Polymer workshop','Connect repeating units into short model polymer chains.','Build the same total number of repeating units with two different chain lengths.',[['Units per chain',2,12,1,6,''],['Chains',1,5,1,3,'']],(n,k)=>{
 const art=graph('#2d3257')+tag(250,29,'Polyethylene · [–CH₂–CH₂–]ₙ',325,sky)+rep(k,i=>{
 const y=157+40*(i-(k-1)/2),x=250-(n-1)*19
 return line(`M${x-20} ${y}h${38*(n-1)+40}`,milk,4)+rep(n,j=>box(x+38*j-16,y-12,32,24,i%2?sun:leaf,12)+dot(x+38*j-6,y,5,ink)+dot(x+38*j+6,y,5,ink))
 })+txt(250,285,'One coloured link = one repeat unit',milk,17)
 return {art,alt:`${k} chains with ${n} repeat units each.`,stats:[['Repeat units',n*k],['Carbon atoms',2*n*k],['C atoms per chain',2*n]],note:'Each polyethylene repeat unit contributes two carbon atoms. This short schematic omits the end groups. Real polymer chains can contain many thousands of units.'}
})
const balance=lab('balance','Conserve every atom','Match the atoms on both sides of a model equation for forming water.','Find the smallest whole-number coefficients that give the same atom counts on both sides.',[['H₂ coefficient',1,4,1,1,''],['O₂ coefficient',1,3,1,1,''],['H₂O coefficient',1,4,1,1,'']],(a,b,c)=>{
 const good=a===c&&2*b===c,atom=(x,y,o)=>dot(x,y,o?15:11,o?coral:sky)+txt(x,y+5,o?'O':'H',ink,14)
 const art=graph('#19495b')+tag(250,29,`${a}H₂ + ${b}O₂ → ${c}H₂O`,265)+
 rep(a,i=>atom(58,80+i*42)+atom(81,80+i*42))+rep(b,i=>atom(151,100+i*51,true)+atom(182,100+i*51,true))+arrow(227,149,292,149,leaf,6)+rep(c,i=>atom(396,77+i*43,true)+atom(371,90+i*43)+atom(421,90+i*43))+tag(250,266,good?'Atoms conserved':'Counts differ',207,good?leaf:sun)
 return {art,alt:`Hydrogen atoms ${2*a} on left and ${2*c} on right. Oxygen atoms ${2*b} on left and ${c} on right.`,stats:[['H left / right',2*a+' / '+2*c],['O left / right',2*b+' / '+c]],note:'A coefficient multiplies every atom in the formula. The equation is balanced when each element has the same number of atoms on both sides.'}
})

const cart=lab('push','The delivery cart','Change the net force on a cart and track its motion from rest.','Pin the results. Double the mass while keeping force and elapsed time fixed. What happens to the distance?',[['Net force',0,10,1,6,' N'],['Mass',1,8,1,2,' kg'],['Time since start',0,4,.25,2,' s']],(f,m,t)=>{
 const a=f/m,d=a*t*t/2,v=a*t,x=60+4.75*d
 const art=landscape()+box(0,216,500,84,ink)+rep(9,i=>line('M'+(60+47.5*i)+' 217v13',milk,2)+(i%2?'':txt(60+47.5*i,253,i*10+' m',milk,16)))+
   line('M60 276H'+x,leaf,5)+dot(x,276,6,leaf)+
   '<g transform="translate('+x+' 0)">'+box(-40,177,80,19,coral,6)+box(-31,161-7*m,62,16+7*m,sun,4)+txt(0,170-3*m,m+' kg',ink,16)+rep(2,i=>dot(46*i-23,204,12,ink)+dot(46*i-23,204,5,milk))+'</g>'+
   (f?arrow(60,36,60+23*f,36,ink,6):dot(60,36,5,ink))+tag(393,36,f+' N',110)
 return {art,alt:'Cart moved '+fmt(d)+' metres from rest under a net force of '+f+' newtons.',stats:[['Acceleration',fmt(a)+' m/s²'],['Speed',fmt(v)+' m/s'],['Distance',fmt(d)+' m']],note:'The cart starts at rest. Constant net force gives a = F ÷ m. At time t, its speed is a × t and its distance is ½ × a × t². Move the time slider to trace its path.'}
})
const atom=lab('atom','Inside an atom','Count protons and neutrons to build different isotopes of an element.','Build carbon with six protons. Change only the neutrons and watch what stays the same.',[['Protons',1,10,1,6,''],['Neutrons',0,12,1,6,'']],(p,n)=>{
 const names=['','Hydrogen','Helium','Lithium','Beryllium','Boron','Carbon','Nitrogen','Oxygen','Fluorine','Neon']
 const element=names[p]+'-'+(p+n)
 const art=graph()+tag(250,33,element,210)+rep(p+n,i=>{
   const x=250+33*(i%5-(Math.min(5,p+n-5*Math.floor(i/5))-1)/2),y=151+(Math.floor(i/5)-Math.floor((p+n-1)/5)/2)*34
   return dot(x,y,16,i<p?coral:sky)+txt(x,y+6,i<p?'+':'0',ink,20)
 })+tag(147,270,'Protons · '+p,155,coral)+tag(345,270,'Neutrons · '+n,166,sky)
 return {art,alt:element+' nucleus model with '+p+' protons and '+n+' neutrons.',stats:[['Atomic number',p],['Mass number',p+n],['Neutral atom electrons',p]],note:'The proton count identifies the element. The mass number counts protons plus neutrons. This drawing shows only the nucleus and lets you try combinations that may be unstable or impossible in nature.'}
})
sims['General Science']=g=>+g===7?[speed,density,dilute,balance,cart]:[mirror,precision,salt,density,atom]
sims.Physics=g=>({9:[lever,speed,wave,vector,cart],10:[vector,circuit,wave,mirror,cart],11:[vector,circuit,lever,gas,cart],12:[depth,circuit,wave,mirror,cart]})[g]||[wave,vector,lever]
sims.Chemistry=g=>({9:[salt,precision,density,balance,atom],10:[balance,dilute,acid,salt,atom],11:[gas,dilute,salt,balance,atom],12:[acid,chains,dilute,balance,atom]})[g]||[salt,balance,dilute]
})()
