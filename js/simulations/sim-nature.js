// Original classroom models. All quantities are local to the current drawing.
(() => {
  'use strict'
  const sims=window.newaySims
  const ink='#17344c',gold='#ffd16a',blue='#409bdb',teal='#08765f',lime='#b4eb78',cream='#fff5d9',paper='#fffdf8'
  const n=x=>Number(x.toFixed(2))
  const many=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('')
  const box=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
  const path=(d,fill,stroke='none',sw=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`
  const line=(d,c,w=2)=>path(d,'none',c,w)
  const txt=(x,y,s,c=ink,z=18)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" font-weight="700" fill="${c}">${s}</text>`
  const at=(x,y,s,a)=>`<g transform="translate(${x} ${y}) scale(${s})">${a}</g>`
  const bg=c=>box(0,0,500,300,c)
  const sun=(x,y)=>at(x,y,1,dot(0,0,34,'#fff5be90')+dot(0,0,24,gold)+dot(-6,-6,13,'#ffe897'))
  const cloud=(x,y,s=1)=>at(x,y,s,path('M-42 12a14 14 0 0 1 9-27a24 24 0 0 1 44-3a17 17 0 0 1 28 7a12 12 0 0 1 2 23Z',paper))
  const hill=path('M0 158L82 99 198 181 280 141 391 180 464 120 500 148V300H0Z','#7eb3af')+path('M0 165Q146 130 312 202Q395 156 500 175V300H0Z','#6aae76')+path('M0 199Q106 171 282 211Q385 186 500 202V300H0Z','#b7dd86')
  const tree=(x,y,s)=>at(x,y,s,box(-5,-49,10,50,'#784834',4)+dot(-9,-50,24,teal)+dot(13,-46,17,'#208c69')+dot(0,-64,19,'#47a765')+dot(-6,-68,8,'#76c86a'))
  const sprout=(x,y,s)=>at(x,y,s,line('M0 0v-22',teal,4)+path('M0-6Q-22-7-22-23Q-3-22 0-6',teal)+path('M0-14Q20-14 22-32Q2-32 0-14','#43ae58'))
  const seed={
    id:'nature-seed',title:'A bean wakes up',description:'Move through the stages of a bean seed becoming a seedling.',
    goal:'Which comes first, a root or a leaf? መጀመሪያ የሚበቅለው ሥሩ ነው ወይስ ቅጠሉ?',
    controls:[['Growth stage · ደረጃ',1,5,1,3,'']],
    draw(k){
      const labels=['Seed · ዘር','First root · ሥር','Shoot · ቡቃያ','First leaves · ቅጠሎች','Seedling · ችግኝ']
      const notes=['The bean holds a tiny plant and a food store.','After the seed takes up water, the first root grows down.','The young shoot grows up towards the light.','Green leaves use light to make food.','Branching roots take up water and minerals.']
      const size=[0,0,0,0.78,1.42,2.24][k]
      const root=k<2?'':at(250,179,[0,0,.34,.7,1,1.27][k],line('M0 0C19 22-11 37 3 74',cream,6)+many(k<3?0:k,i=>line(`M4 ${i*11+11}q${i%2?23:-22} 5 ${i%2?27:-28} 18`,cream,3)))
      const shoot=k<3?'':line(`M250 179 Q239 146 250 ${168-23*size}`,'#247551',8)+(k===3?line('M250 150 Q255 130 264 147','#247551',7):sprout(250,167-20*size,size)+(k>4?sprout(250,156,1.5):''))
      const bean=at(248,176,k<4?1:.65,path('M-19-7C3-32 29-2 13 12C-4 26 3 6-13 10Q-28 8-19-7Z','#d57852','#803a24',3)+line('M-11-6Q-6-11 2-9','#ffd395',5))
      return {art:bg('#c6eef4')+sun(410,55)+cloud(83,61)+box(0,160,500,140,'#ac6b4d')+box(0,159,500,12,'#87513e')+many(50,i=>dot((i*47)%500,180+(i*13)%113,2+i%4,i%2?'#c28157':'#854b3b'))+root+shoot+bean+box(132,9,236,35,paper,17)+txt(250,33,labels[k-1]),
        alt:labels[k-1]+'. '+notes[k-1],stats:[['Root',k>=2?'Visible':'Inside seed'],['Green leaves',String(k<4?0:k===4?2:4)]],note:notes[k-1]+' ዘሩ ለመብቀል ውሃ፣ አየርና ተስማሚ ሙቀት ያስፈልገዋል።'}
    }
  }
  const rain={
    id:'nature-rain',title:'Rain at school',description:'Catch rain in a tank and watch where the extra water goes.',
    goal:'Fill the tank without spilling water. ውሃ ሳይፈስ ማጠራቀሚያውን ሙሉ።',
    controls:[['Water collected · ውሃ',0,12,1,5,' L']],
    draw(v){
      const kept=Math.min(8,v),spill=v-kept
      return {art:bg('#c1e0ed')+hill+tree(72,218,.8)+tree(436,224,1.25)+(v?cloud(244,50,2.35):sun(250,41))+
        many(v*3,i=>line(`M${175+(i*41)%150} ${84+(i*19)%39}l-3 8`,blue,3))+
        box(154,130,192,144,ink,11)+box(159,135,182,134,paper,6)+box(159,269-16*kept,182,16*kept,'#5ec7e8',4)+
        many(8,i=>line(`M159 ${253-16*i}h17`,ink,2))+
        (spill?line('M313 144Q370 99 375 249','#4aabda',8)+`<ellipse cx="382" cy="258" rx="${16+8*spill}" ry="10" fill="#409bdb"/>`:'')+
        box(187,173,126,57,paper,15)+txt(250,211,kept+' / 8 L',ink,26)+txt(250,294,'የውሃ ማጠራቀሚያ'),
        alt:kept+' litres in an eight-litre tank, '+spill+' litres spilled.',stats:[['In tank',kept+' L'],['Spilled',spill+' L']],note:spill?'The tank is full. The extra water spills out. ውሃው ሞልቶ ፈሰሰ።':'The tank can hold eight litres. ማጠራቀሚያው ስምንት ሊትር ውሃ ይይዛል።'}
    }
  }
  const shadow={
    id:'nature-shadow',title:'Chase a shadow',description:'Move the sun over a post and follow the tip of its shadow.',
    goal:'Find the shortest shadow. ጥላው መቼ ያጥራል?',
    controls:[['Sun position · ፀሐይ',1,11,1,3,'']],
    draw(v){
      const a=(155-13*(v-1))*Math.PI/180,x=250+126*Math.cos(a),y=160-126*Math.sin(a),end=250-72/Math.tan(a)
      const side=v===6?'At base':v<6?'Right':'Left'
      return {art:bg('#c4efff')+hill+cloud(58,52,.75)+cloud(435,78,.8)+
        many(11,i=>dot(250+126*Math.cos((155-13*i)*Math.PI/180),160-126*Math.sin((155-13*i)*Math.PI/180),3,'#609fa6'))+
        line(`M${x} ${y}L${end} 232`,'#fffcbd',4)+sun(x,y)+line(`M250 232H${end}`,'#2a584e',10)+dot(end,232,6,'#2a584e')+box(244,156,12,78,ink,4)+box(243,158,14,12,'#f27848',4)+
        txt(250,280,v===6?'Overhead · ከላይ':'Shadow · ጥላ'),
        alt:v===6?'The sun is directly above the post. Its shadow is at the base.':'The shadow falls to the '+side.toLowerCase()+' of the post.',stats:[['Shadow',side],['Length',v===6?'Zero':n(Math.abs(end-250)/72)+' × height']],note:'A post blocks light. The higher the sun, the shorter the shadow on flat ground. ፀሐይ ከፍ ስትል ጥላው ያጥራል።'}
    }
  }
  const town=grade=>({
    id:'nature-streets',title:'Walk to school',description:'Move a school on a town map and trace a route from home.',
    goal:'Go east, then north. መጀመሪያ ወደ ምሥራቅ፣ ከዚያ ወደ ሰሜን ይሂዱ።',
    controls:[['East · ምሥራቅ',1,6,1,4,''],['North · ሰሜን',1,4,1,2,''],...(grade<4?[]:[['Metres per block',50,200,50,100,' m']])],
    draw(e,north,m){
      const x=60+50*e,y=245-50*north,blocks=e+north
      return {art:bg('#f8efd1')+many(24,i=>box(66+i%6*50,51+Math.floor(i/6)*50,38,38,i%5?'#a1cea2':'#a0dbe4',8))+
        many(7,i=>tree(82+(i*5%6)*50,85+(i*3%4)*50,.36))+
        line(`M60 245H${x}V${y}`,'#c55634',6)+many(blocks,i=>dot(i<e?60+50*i:x,i<e?245:245-50*(i-e),5,ink))+
        at(60,245,.8,box(-18,-27,36,27,paper)+path('M-26-27L0-50 26-27Z','#ce533d')+box(-6,-17,12,17,ink))+
        at(x,y,1,box(-22,-24,44,24,ink)+path('M-27-24L0-40 27-24Z','#d86241')+box(-5,-15,10,15,gold)+box(-17,-17,8,9,paper)+box(9,-17,8,9,paper))+
        txt(60,279,'Home')+txt(x,y+22,'School')+
        path('M439 52L453 104 439 94 425 104Z',ink)+txt(439,38,'N')+txt(439,128,'ሰሜን')+
        line('M411 193H468l-10-9m10 9-10 9',ink,4)+txt(439,230,'East')+txt(439,255,'ምሥራቅ'),
        alt:e+' blocks east then '+north+' north from home to school.',stats:[['Blocks',blocks],...(m?[['Route',blocks*m+' m']]:[['Turns',1]])],note:m?'Add the blocks walked, then multiply by the distance per block. This measures the street route.':'Follow the red line between corners. በቀይ መስመሩ ላይ ያሉትን የመንገድ ክፍሎች ይቁጠሩ።'}
    }
  })

  const tap={
    id:'nature-tap',title:'Save every drop',description:'Close a tap sooner and see how much water stays in the tank.',
    goal:'Fill just three one-litre bottles. ሦስት የአንድ ሊትር ጠርሙሶችን ብቻ ሙሉ።',
    controls:[['Seconds open',0,10,1,5,' s']],
    draw(t){
      const art=bg('#d6f2fa')+box(23,22,163,233,ink,16)+box(33,32,143,213,paper,10)+box(33,45+20*t,143,200-20*t,blue,6)+many(11,i=>line('M33 '+(45+20*i)+'h22',ink,2))+txt(112,151,10-t+' L')+
       line('M182 195H207V63H290V82',ink,16)+(t>0&&t<10?line('M290 87v14',blue,7):'')+box(242,45,15,19,ink,5)+box(225,38,48,11,teal,5)+
       many(10,i=>at(239+53*(i%5),123+89*Math.floor(i/5),1,path('M-8-12H8V-2Q18 2 18 14V49H-18V14Q-18 3-8-2Z',paper,teal,2)+(i<t?box(-15,6,30,40,blue,4):'')+txt(0,33,'1 L',ink,14)))
      return {art,alt:t+' full bottles and '+(10-t)+' litres left in the tank.',stats:[['Collected',t+' L'],['In the tank',10-t+' L']],note:'One bottle fills each second in this model. Turn off the tap when you have enough. እዚህ በየሰከንዱ አንድ ጠርሙስ ይሞላል። ሲበቃዎት ቧንቧውን ይዝጉ።'}
    }
  }
  const runnerPlant={
    id:'nature-stolon',title:'A strawberry patch',description:'Follow a stem across the soil and see where a new plant can root.',
    goal:'Compare a node resting on damp soil with a raised node. Advance the growth stages in each case.',
    controls:[['Growth stage',1,4,1,3,''],['Node height',0,1,1,0,'']],
    draw(t,raised){
      const y=183-42*raised,roots=t>=3&&!raised,independent=t===4&&roots
      const root=(x,k)=>at(x,183,k,line('M0 0Q-4 39 12 70 M0 4Q-28 18-31 57M3 8Q28 23 30 57M5 50L-8 70',cream,4))
      const art=bg('#d8f2fb')+sun(417,49)+cloud(185,44,.85)+hill+box(0,183,500,117,'#925f44')+
        root(96,1)+sprout(96,183,3)+sprout(96,141,2)+
        (t===1?line('M96 183Q143 122 225 143',teal,6):independent?line('M96 183Q147 126 209 148 M243 146Q294 136 346 183',teal,5):line('M96 183Q210 90 346 '+y,teal,6))+
        (t>1?sprout(346,y,roots?(independent?2.6:1.8):1.05)+dot(346,y,7,gold):'')+(roots?root(346,independent?.9:.48):'')+txt(244,282,['','Runner grows','A new node',roots?'Roots form':'No soil contact',independent?'Two rooted plants':'Still connected'][t],paper)
      return {art,alt:'Parent plant with a runner. '+(roots?'The new plant has roots.':'No new roots yet.'),stats:[['Rooted plants',roots?2:1],['Node position',raised?'Raised':'On soil'],['Seeds used',0]],note:'A runner is a horizontal stem. In this model, a node touching moist soil develops roots. '+(independent?'The rooted plantlet can now grow separately. Both plants came from the same parent without seeds.':'The parent supplies the developing plantlet through the runner.')}
    }
  }
  const spread={
    id:'nature-diffusion',title:'Across a membrane',description:'Open a barrier between equal volumes and trace net diffusion.',
    goal:'Move through the steps with the pores open. Close them, then compare the two sides.',
    controls:[['Step',0,5,1,2,''],['Open pores',0,1,1,1,'']],
    draw(t,open){
      const right=open?[0,5,8,10,11,12][t]:0
      const art=bg(ink)+box(19,23,462,212,'#e7f8fa',18)+many(8,i=>box(242,23+i*26.5,16,open?15:26.5,teal,open?5:0))+many(24,i=>{
        const x=(i<right?282:51)+45*(i%4)+11*Math.sin(t+i*11),y=50+31*Math.floor(i/4)+8*Math.cos(t+i*17)
        return dot(n(x),n(y),9,blue)+dot(n(x-2),n(y-2),3,paper)
      })+txt(132,272,'Left · '+(24-right),paper)+txt(368,272,'Right · '+right,paper)
      return {art,alt:(24-right)+' particles on the left, '+right+' on the right.',stats:[['Left',24-right],['Right',right],['Net movement',!open||right===12?'None':'To right']],note:!open?'The closed membrane blocks this solute. Its particles still move on each side.':right===12?'Both sides now have the same concentration. Particles continue moving both ways at equal average rates.':'Random motion carries particles through open pores. More travel from the concentrated side on average. These steps illustrate the trend rather than exact time intervals.'}
    }
  }
  const irrigation={
    id:'nature-irrigation',title:'Water for the field',description:'Plan how much irrigation water a rectangular plot needs after rain.',
    goal:'Set the area to 100 m². Compare water needs with 6 mm and 10 mm of useful rainfall.',
    controls:[['Field area',50,300,25,150,' m²'],['Target water depth',5,20,1,15,' mm'],['Useful rainfall',0,20,1,8,' mm']],
    draw(a,d,r){
      const gap=Math.max(0,d-r)
      const art=bg('#d6f2fa')+hill+box(0,168,500,132,'#9a6846')+sun(100,55)+cloud(197,70)+many(Math.round(r/2),i=>line('M'+(152+10*i)+' '+(93+9*(i%3))+'l-4 9',blue,4))+
        many(8,i=>sprout(29+77*(i%4),173+69*Math.floor(i/4),1.3))+box(317,15,167,270,paper,20)+box(355,48,90,200,'#dce6ee',4)+box(355,248-10*r,90,10*r,blue)+box(355,248-10*(r+gap),90,10*gap,lime)+line('M337 '+(248-10*d)+'h126',ink,4)+txt(400,37,'Target '+d+' mm',ink,16)+txt(399,271,'Rain + irrigation',ink,15)
      return {art,alt:'Blue rainfall '+r+' mm and green irrigation '+gap+' mm.',stats:[['Depth to add',gap+' mm'],['Water to add',gap*a+' L']],note:'One millimetre of water over a square metre equals one litre. Subtract useful rain from the target first. Multiply the remaining depth by field area. This assumes uniform coverage with no further loss.'}
    }
  }
  sims['Environmental Science']=g=>g<4?[seed,rain,shadow,town(g),tap]:[town(g),shadow,rain,seed,tap]
  const cell={
    id:'nature-cell',title:'How big can a cell get?',description:'Grow a cube-shaped model cell and compare its membrane with the volume inside.',
    goal:'Double the edge length and watch the exchange area per cubic micrometre change.',
    controls:[['Cell edge',1,10,1,4,' µm']],
    draw(s){
      const d=s*16,x=164-d*.62,y=150+d*.62,dx=d*.32
      return {art:bg('#153951')+many(32,i=>dot(i*89%500,i*67%300,2+i%5,'#ffffff16'))+
        at(x,y,1,path(`M0 0v-${d}h${d}v${d}Z`,'#47c7af','#e5fff8',2)+path(`M0 -${d}l${dx} -${dx}h${d}l-${dx} ${dx}Z`,'#bcf2db',paper,2)+path(`M${d} 0l${dx} -${dx}v-${d}l-${dx} ${dx}Z`,'#248890',paper,2)+
          many(s-1,i=>line(`M0 -${(i+1)*16}h${d}M${(i+1)*16} 0v-${d}`,'#238b84',1)))+
        line(`M${x} ${y+6}v8h${d}v-8`,gold,2)+txt(x+d/2,y+42,s+' µm',gold)+
        box(307,43,171,213,'#214e69',20)+txt(392,78,'Membrane',paper)+txt(392,110,'6 × '+s+'²',lime,24)+line('M334 142h116','#88b3bd')+txt(392,182,'Interior',paper)+txt(392,217,s+'³',gold,24),
        alt:'A cube with edge '+s+' µm and six square faces.',stats:[['Surface',6*s*s+' µm²'],['Volume',s**3+' µm³'],['Area / volume',n(6/s)+' µm⁻¹']],note:'The surface grows with the square of the edge, but the volume grows with its cube. A larger cell has less membrane per unit of volume for exchange.'}
    }
  }
  const ecology={
    id:'nature-energy',title:'Energy on the grassland',description:'Trace energy from grass to a grasshopper and then to a bird.',
    goal:'Keep plant energy fixed and double the transfer percentage. Compare the energy reaching birds.',
    controls:[['Plant energy',500,2000,100,1000,' kJ'],['Transfer per step',5,25,5,10,'%']],
    draw(a,p){
      const b=a*p/100,c=b*p/100
      const icons=[sprout(65,78,1.5),at(64,148,1,line('M-24 20L-4-4L13 21M11-8L27-27M10-6L37-17',ink,3)+path('M-32 7Q-9-19 16-6Q11 12-32 7','#6cb33e')+dot(14,-4,11,teal)+dot(17,-7,3,paper)),at(62,238,1,path('M-34-17L-16-7Q8-21 21-7Q8 31-34-17',ink)+dot(13,-13,13,ink)+dot(16,-17,3,paper)+path('M25-16L36-12 24-8Z',gold)+path('M-18-3Q-2-18 9-4Q0 8-18-3',blue))]
      return {art:bg('#e4f4eb')+[a,b,c].map((v,i)=>box(14,14+91*i,472,81,paper,17)+icons[i]+txt(198,46+i*91,['Grass','Grasshoppers','Birds'][i])+txt(394,46+i*91,n(v)+' kJ',teal)+box(116,61+i*91,343,14,'#e6e4ce',7)+box(116,61+i*91,343*v/2000,14,[teal,'#d46941',blue][i])).join(''),
        alt:'Food chain energy in kilojoules, grass '+a+', grasshoppers '+n(b)+', birds '+n(c)+'.',stats:[['First transfer',n(b)+' kJ'],['Second transfer',n(c)+' kJ'],['Share reaching birds',n(p*p/100)+'%']],note:'Each step transfers '+p+'% of the previous level’s energy to new biomass in this model. The rest goes to respiration, waste or uneaten material. Real transfer rates vary.'}
    }
  }
  const leaf={
    id:'nature-leaf',title:'A leaf breathes',description:'Balance oxygen made by photosynthesis against oxygen used in respiration.',
    goal:'Find the point of zero net gas exchange, then turn photosynthesis down to zero.',
    controls:[['Oxygen produced',0,12,1,7,' units'],['Oxygen used',1,6,1,3,' units']],
    draw(a,b){
      const diff=a-b,reading=diff>0?'Released':diff<0?'Taken in':'Balanced'
      return {art:bg('#dcf4ec')+
        path('M35 246Q-29 83 183 42Q240 205 35 246Z','#17946c')+line('M24 263Q107 164 162 77M69 204L53 137M69 204L145 187M108 152L92 97M108 152L174 136','#a8e486',5)+
        txt(357,42,'Photosynthesis',teal)+line('M214 72h244l-14-12m14 12-14 12',a?teal:'#b5d0cc',3)+
        many(a,i=>dot(227+18*i,72,8,teal))+txt(350,108,a+' O₂ made',teal)+
        txt(350,156,'Respiration')+line('M461 185H217l14-12m-14 12 14 12',ink,3)+many(b,i=>dot(443-18*i,185,8,ink))+txt(350,220,b+' O₂ used')+
        box(198,239,282,45,ink,19)+txt(339,268,'Net O₂   '+(diff>0?'+':'')+diff,paper,21),
        alt:'Leaf oxygen production '+a+', use '+b+'. Net '+diff+' units.',stats:[['Net O₂',diff+' units'],['Exchange',reading]],note:'Count oxygen over the same time interval. '+(diff===0?'Both processes are active, but the amounts cancel.':diff<0?'Respiration uses more oxygen than photosynthesis makes. The leaf takes in oxygen from the air.':'The leaf releases the oxygen left over after respiration.')}
    }
  }
  sims.Biology=g=>g===9?[cell,ecology,leaf,spread,runnerPlant]:g===11?[ecology,cell,leaf,spread,runnerPlant]:[leaf,cell,ecology,runnerPlant,spread]
  const spacing={
    id:'nature-spacing',title:'Plan the crop rows',description:'Lay out planting positions in a six-metre by four-metre field.',
    goal:'Try two spacing patterns that give the same number of planting positions.',
    controls:[['Between rows',40,100,10,80,' cm'],['Along a row',25,100,5,50,' cm']],
    draw(row,gap){
      const rows=Math.floor(400/row),cols=Math.floor(600/gap),size=Math.min(row,gap)*.012
      return {art:bg('#f6eccd')+box(70,34,360,240,'#995a42',6)+txt(250,24,'6 m')+txt(36,161,'4 m')+
        many(rows,i=>{const y=154+(i-(rows-1)/2)*row*.6
          return box(73,y-row*.23,354,row*.46,'#cb855a',8)+many(cols,j=>sprout(250+(j-(cols-1)/2)*gap*.6,y+size*15,size))}),
        alt:rows+' rows, '+cols+' positions in each row of a 24 square metre field.',stats:[['Rows',rows],['Per row',cols],['Positions',rows*cols]],note:'Each position gets a full rectangle of space. Divide 400 cm by the row spacing and 600 cm by the within-row spacing, rounding each down. More positions do not guarantee more yield.'}
    }
  }
  const trees={
    id:'nature-tree-strips',title:'Trees between fields',description:'Plant tree strips across a hectare and track how much land remains for annual crops.',
    goal:'Compare two wide tree strips with four narrower ones that use the same area.',
    controls:[['Tree strips',1,6,1,3,''],['Width per strip',2,10,1,4,' m']],
    draw(k,w){
      const fraction=k*w,strip=2.4*w,alley=(240-k*strip)/(k+1)
      return {art:bg('#fbf1d7')+box(26,30,240,240,'#e1b76a')+
        many(k+1,i=>at(26,30+i*(strip+alley),1,box(0,0,240,alley,'#c7dd82')+many(Math.floor(alley/11),j=>line(`M6 ${5+j*11}h228`,'#96b55a',4))))+
        many(k,i=>at(26,30+alley+i*(strip+alley),1,box(0,0,240,strip,teal)+many(16,j=>dot(7.5+j*15,strip/2,Math.min(6,strip*.45),'#5dc184'))))+
        txt(146,293,'100 m × 100 m')+tree(386,110,1.06)+sprout(430,110,1)+
        box(289,138,185,24,'#c7dd82',3)+box(289,138,185*fraction/100,24,teal,3)+
        txt(382,198,'Tree strips',teal)+txt(382,224,fraction+'% of land',ink,21)+txt(382,262,'Crops   '+(100-fraction)+'%'),
        alt:k+' parallel tree strips each '+w+' metres wide in a square hectare.',stats:[['Trees',fraction*100+' m²'],['Crops',(100-fraction)*100+' m²'],['Crop band',n((100-fraction)/(k+1))+' m']],note:'Each tree strip runs the full 100 m. The remaining width is split into '+(k+1)+' equal crop bands. This plan measures land use only, without estimating shade or yield.'}
    }
  }
  const drying={
    id:'nature-grain',title:'Where did the grain mass go?',description:'Compare a harvested batch before and after some of its water evaporates.',
    goal:'Reduce the water mass by half. Check whether the moisture percentage also halves.',
    controls:[['Initial water in 100 kg',10,35,5,25,' kg'],['Water removed',0,80,10,50,'%']],
    draw(w,p){
      const lost=w*p/100,after=w-lost,dry=100-w,total=100-lost
      const silo=(x,water,s)=>at(x,0,1,txt(0,29,s)+box(-70,52,140,188,'#dce4e7',15)+box(-64,232-1.72*dry,128,1.72*dry,gold,3)+many(18,i=>at(-47+(i%6)*19,152+Math.floor(i/6)*23,1,path('M0-9Q13 2 0 9Q-12 1 0-9','#e8a141')))+
        box(-64,232-1.72*(dry+water),128,1.72*water,blue,3)+txt(0,267,n(water)+' kg water',ink))
      return {art:bg('#fff7e2')+silo(108,w,'Harvest')+silo(392,after,'After drying')+
        line('M192 137H308l-13-12m13 12-13 12',ink,4)+txt(250,116,n(lost)+' kg')+txt(250,166,'removed')+txt(250,292,'Gold = dry matter',ink,16),
        alt:'The mass of dry matter remains '+dry+' kg while water falls from '+w+' to '+n(after)+' kg.',stats:[['Dry matter',dry+' kg'],['Final mass',n(total)+' kg'],['Moisture',n(100*after/total)+'%']],note:'Wet-basis moisture is the remaining water divided by the new total mass, multiplied by 100. Only water leaves in this model. The bars show masses, not separate layers inside a grain.'}
    }
  }
  const rotation={
    id:'nature-rotation',title:'Four seasons on one plot',description:'Plan a crop sequence and compare it with continuous maize.',
    goal:'Change the bean interval to see how often maize follows maize on this plot.',
    controls:[['Seasons of maize before beans',0,4,1,2,'']],
    draw(k){
      const crops=Array.from({length:4},(_,i)=>(i+1)%(k+1)===0?'Beans':'Maize')
      const count=crops.filter(x=>x==='Beans').length,repeats=crops.filter((c,i)=>i&&c===crops[i-1]).length
      const maize=at(0,0,1,line('M0 0V-86',teal,5)+path('M0-16Q-27-15-30-54Q-8-49 0-16 M0-47Q5-72 29-74Q21-45 0-47',teal)+path('M4-21Q2-59 19-55Q35-47 4-21',gold,'#ca7c32',2)+line('M-9-98L0-84 9-98M0-86V-103','#cd8048',3))
      const beans=sprout(0,0,1.28)+sprout(0,-23,1.28)+path('M-14-41Q-13-24-32-19Q-34-37-14-41','#74bb4f',teal,2)
      return {art:bg('#fcf3d7')+txt(250,34,'One field over four seasons')+crops.map((c,i)=>at(70+120*i,0,1,box(-54,53,108,169,'#c7eaf2',16)+box(-54,174,108,48,'#ad6c48',12)+at(0,191,1,c==='Beans'?beans:maize)+txt(0,248,c)+txt(0,276,'Season '+(i+1),teal,16))).join(''),
        alt:'On one plot, '+crops.join(', then ')+'.',stats:[['Maize',4-count],['Beans',count],['Same crop twice',repeats]],note:count===0||count===4?'All four seasons use the same crop. Keeping one crop on this plot is continuous cropping.':'Different crops follow one another on the same plot. A rotation can interrupt some pest cycles and change nutrient demand.'}
    }
  }
  sims.Agriculture=g=>g===11?[rotation,spacing,trees,drying,irrigation]:[trees,drying,rotation,spacing,irrigation]
})()
