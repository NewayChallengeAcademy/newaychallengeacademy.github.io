// On-device activity shelves. All diagrams are built from numbers and local lesson labels.
(() => {
  'use strict'
  const ink='#152f4c', lake='#235978', jade='#14745f', mint='#61dfbb', sky='#8cddf5', gold='#ffca56', rose='#ff8575', purple='#b9afff', white='#ffffff', paper='#ecf6fa', fog='#c5deec'
  const paints=[mint,gold,sky,rose,purple,'#ffc4dc']
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const path=(d,fill='none',c='none',w=3)=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
  const line=(x,y,u,v,c=lake,w=3)=>path(`M${x} ${y}L${u} ${v}`,'none',c,w)
  const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
  const txt=(x,y,t,c=ink,s=18)=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="bold" text-anchor="middle" fill="${c}">${t}</text>`
  const chip=(x,y,t,c=ink,w=170)=>rect(x-w/2,y-17,w,34,c,17)+txt(x,y+6,t,c===ink||c===lake||c===jade?white:ink,17)
  const at=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
  const kid=(x,y,i,s=1)=>at(x,y,s,rect(-25,9,50,38,paints[i%6],17)+dot(0,-5,21,ink)+dot(0,0,18,[gold,'#d38b62','#f5b581','#a56347'][i%4])+dot(-7,-1,2.4,ink)+dot(7,-1,2.4,ink)+path('M-6 7Q0 12 6 7','none',ink,2))
  const meter=(x,y,size,f,c)=>rect(x,y,size,20,fog,9)+rect(x,y,size*f,20,c,9)
  const plant=(x,y,s=1)=>at(x,y,s,line(0,0,0,-32,jade,4)+path('M0 -14Q-19 -13 -22 -32Q-2 -33 0 -14M0 -21Q-1 -41 21 -46Q20 -26 0 -21',jade))
  const n=x=>+x.toFixed(2)
  const control=(name,min,max,start,unit='',step=1)=>[name,min,max,step,start,unit]
  const lab=(id,title,description,goal,controls,draw)=>{
    // Show named settings on discrete selectors while keeping numeric slider values.
    const options=controls.map(c=>{
      const [label,legend]=c[0].split(' · ')
      if(!legend)return
      if(legend==='do to high do'){
        c[0]=label
        return ['do','re','mi','fa','sol','la','ti','high do']
      }
      if(!/^\d+ /.test(legend))return
      c[0]=label
      return legend.split(' / ').map(v=>v.replace(/^\d+ /,''))
    })
    return {id,title,description,goal,controls,draw,valueText(i,v){return options[i]?.[v-controls[i][1]]}}
  }
  const scene=(art,stats,note,background=paper)=>({art:rect(0,0,500,300,background)+art,stats,alt:stats.map(([k,v])=>k+' '+v).join('. ')+'. '+note,note})
  function add(subject,items,first){
    const prev=window.newaySims[subject]
    window.newaySims[subject]=g=>{
      const i=first?.[g]||0
      return [...(prev?.(g)||[]),...items.slice(i),...items.slice(0,i)]
    }
  }

  add('Information Technology',[
    lab('it-bits','Binary light board','Represent an integer using eight weighted lights.','Make 64, then 63. Which lower lights replace a single large light?',
    [control('Decimal number',0,255,149)],a=>{
      const bits=a.toString(2).padStart(8,'0')
      const on=Array.from(bits,(e,i)=>e==='1'?2**(7-i):0).filter(Boolean)
      return scene(chip(250,42,a+' in eight bits',sky)+many(8,i=>{
        const x=54+56*i,active=bits[i]==='1'
        return txt(x,99,2**(7-i),white)+rect(x-23,116,46,80,lake,18)+dot(x,active?141:171,18,active?gold:fog)+txt(x,active?148:178,bits[i])
      })+txt(250,252,(on.join(' + ')||'0')+' = '+a,white,on.length>6?14:18),[['Binary',bits],['Lights on',on.length]],'Each bit has twice the value of the bit to its right. Add the weights of the lit bits to recover the original number.',ink)
    }),
    lab('it-logic','Logic gate bench','Connect two binary inputs to AND, OR or XOR.','Switch on both inputs. Compare OR with XOR.',
    [control('Gate · 1 AND / 2 OR / 3 XOR',1,3,1),control('Input A',0,1,1),control('Input B',0,1,0)],(g,a,b)=>{
      const name=['','AND','OR','XOR'][g],v=[0,a&b,a|b,a^b][g]
      return scene(many(2,i=>{
        const y=88+i*124,f=i?b:a
        return line(88,y,148,y,f?jade:lake,5)+line(148,y,148,123+i*54,f?jade:lake,5)+line(148,123+i*54,195,123+i*54,f?jade:lake,5)+chip(69,y,(i?'B ':'A ')+f,f?mint:fog,80)
      })+line(300,150,419,150,v?jade:lake,6)+rect(187,92,128,116,ink,26)+txt(251,159,name,white,27)+dot(414,150,42,ink)+dot(414,150,34,v?gold:fog)+txt(414,159,v,ink,28),[['Gate',name],['Output',v]],['','AND gives 1 only if both inputs are 1.','OR gives 1 if at least one input is 1.','Exclusive OR gives 1 only if exactly one input is 1.'][g])
    }),
    lab('it-raster','Pixel mosaic','Zoom in on a picture and change its colour depth.','Double the picture width and height. Compare how many bits the picture needs.',
    [control('Pixels per side',4,32,12,'',4),control('Bits per pixel',1,4,2)],(w,b)=>{
      const size=232/w,colours=2**b
      const palette=Array.from({length:colours},(_,i)=>`hsl(${198-159*i/(colours-1)},78%,${33+40*i/(colours-1)}%)`)
      let cells=''
      for(let k=0;k<colours;k++){
        let d=''
        for(let j=0;j<w;j++)for(let i=0;i<w;i++)if(Math.floor((i+j)*colours/(2*w-1))===k)d+=`M${i} ${j}h1v1h-1Z`
        cells+=path(d,palette[k],ink,.042)
      }
      return scene(at(33,34,size,cells)+txt(374,61,'Palette',white)+many(colours,i=>rect(299,84+i*154/colours,151,154/colours,palette[i])),[['Pixels',w*w],['Palette size',colours],['Raw size',w*w*b+' bits']],'Each pixel stores one colour code. Multiply width by height by bits per pixel for the uncompressed pixel data, excluding the palette and file header.',ink)
    }),
    lab('it-path','Find the file','Follow a folder tree to a document or photo.','Find the same file name in two different folders. Which part of the path changes?',
    [control('Folder · 1 Art / 2 Sport',1,2,1),control('File · 1 Notes / 2 Photo',1,2,2)],(a,b)=>{
      const dir=['Art','Sport'],file=['Notes.txt','Photo.jpg']
      const tree=many(2,i=>{
        const y=77+i*121,pick=i===a-1
        return line(85,138,212,y,pick?jade:fog,6)+many(2,j=>{
          const z=y-29+58*j,active=pick&&b-1===j
          return line(213,y,388,z,active?jade:fog,5)+chip(392,z,file[j],active?gold:fog,144)
        })+chip(208,y,dir[i],pick?mint:fog,92)
      })
      return scene(tree+chip(78,138,'School',ink,98)+txt(250,275,'School / '+dir[a-1]+' / '+file[b-1]),[['Parent folder',dir[a-1]],['Extension',b===1?'.txt':'.jpg']],'Read the path from the outer folder towards the file. Two files may have the same name in different folders.')
    }),
    lab('it-speed','Sending a class video','Separate waiting for a reply from transferring bytes.','Hold the delay still and double the link speed. Does the full wait halve?',
    [control('File size',1,20,8,' MB'),control('Link speed',2,80,16,' Mb/s',2),control('Initial delay',0,1000,300,' ms',100)],(file,rate,lag)=>{
      const transfer=file*8/rate,d=lag/1000,f=d/(d+transfer)
      return scene(chip(88,69,'Send',sky,124)+line(150,69,350,69,lake,4)+many(5,i=>rect(164+37*i,59,24,20,mint,5))+chip(412,69,'Receive',mint,124)+rect(34,134,432,58,mint,7)+rect(34,134,432*f,58,gold,6)+chip(127,241,'Initial delay',gold,187)+chip(358,241,'Video data',mint,187),[['Data',file*8+' Mb'],['Transfer',n(transfer)+' s'],['Total',n(transfer+d)+' s']],'A byte contains eight bits. Divide megabits by megabits per second and add the fixed delay. This model omits network overhead and retries.',ink)
    }),
    lab('it-loop','Step through a loop','Trace a program that adds the numbers from 1 to N.','Use four rounds. Move the step slider one step at a time and predict the next sum.',
    [control('Limit N',1,8,6),control('Completed rounds',0,8,3)],(limit,step)=>{
      const count=Math.min(limit,step),total=count*(count+1)/2,end=count===limit
      return scene(chip(250,42,'Start at 0',sky)+line(250,59,250,100)+many(limit,i=>rect(250-25*limit+i*50,94,46,46,i<count?mint:fog,9)+txt(273-25*limit+i*50,124,'+'+(i+1)))+txt(250,185,'sum = '+total,ink,25)+chip(250,242,end?'End of loop':'Next · add '+(count+1),end?mint:gold),[['Rounds run',count],['Sum',total],['Still to run',limit-count]],'The loop adds the next integer once each round. It stops when the counter reaches N, even if you move the slider further.')
    }),
    lab('it-sheets','Spreadsheet formulas','Edit a price and watch a row and its total recalculate.','Change the number of notebooks. Find the two cells in column C that change.',
    [control('Notebooks',1,10,4),control('Birr per notebook',5,50,20,'',5)],(q,p)=>{
      const rows=[['Count','Price','Cost'],[q,p,q*p],[3,8,24],['Total','',q*p+24]]
      return scene(many(3,i=>txt(144+i*128,38,'ABC'[i]))+many(4,j=>txt(43,79+46*j,j+1)+many(3,i=>rect(82+i*128,50+j*46,124,42,!j?ink:i===2?mint:j===1?gold:white,4)+txt(144+i*128,78+j*46,rows[j][i],j?ink:white)))+txt(250,271,'C2 = A2 × B2       C4 = C2 + C3'),[['Notebooks',q*p+' birr'],['With pens',q*p+24+' birr']],'The fixed row buys three pens at eight birr each. A formula refers to cells, so changing a yellow input updates both green calculations that depend on it.')
    }),
    lab('it-half','Library binary search','Find a book number by halving a sorted list.','Find book 15. Trace the middle book checked on each move.',
    [control('Book number',1,15,12),control('Checks',1,4,2)],(target,t)=>{
      let lo=1,hi=15,mid,found=false,trail=[]
      for(let i=0;i<t&&!found;i++){
        mid=Math.floor((lo+hi)/2);trail.push(mid)
        if(mid===target)found=true
        else if(mid<target)lo=mid+1
        else hi=mid-1
      }
      return scene(txt(250,52,'Find book '+target,white,23)+many(15,i=>{
        const j=i+1,x=26+30*i,h=97+15*(i%3)
        return rect(x,207-h,28,h,j===mid?gold:!found&&j>=lo&&j<=hi?mint:'#88a1b8',4)+txt(x+14,188,j,ink,16)
      })+line(20,209,480,209,white,4)+txt(250,262,'Checked   '+trail.join(' → '),white),[['Comparisons',trail.length],['Result',found?'Found':mid<target?'Go right':'Go left']],found?'The middle value matches the target. No further checks are needed.':'Compare the yellow book with your target. Only the green range can still hold the book because the numbers are in order.',ink)
    }),
    lab('it-samples','Sampling sound','Turn a smooth audio signal into a list of readings.','Use four cycles and four samples. Why do the dots all land on the centre line?',
    [control('Cycles in one second',1,5,3),control('Samples per second',3,40,10)],(a,b)=>{
      const y=t=>150-74*Math.sin(2*Math.PI*a*t)
      return scene(line(32,150,468,150,fog)+path('M32 150'+many(220,i=>'L'+(34+2*i)+' '+y((i+1)/220)),'none',sky,4)+many(b,i=>line(32+440*i/b,150,32+440*i/b,y(i/b),gold,2)+dot(32+440*i/b,y(i/b),5,gold))+txt(250,42,'One second of sound',white)+txt(250,269,'Blue wave · Gold samples',white),[['Frequency',a+' Hz'],['Sample interval',n(1000/b)+' ms']],b<=2*a?'Too few readings can make a wave look like a slower wave or even silence. Raise the sample rate to see the shape.':'A sample records the height of the wave at a particular instant. Closely spaced samples show this simple wave in more detail.',ink)
    }),
    lab('it-sort','Sorting by swaps','Swap neighbouring values into ascending order.','Choose a reversed list and step through all five passes. Where does the largest value go first?',
    [control('List · 1 mixed / 2 reversed / 3 sorted',1,3,1),control('Passes',0,5,2)],(k,p)=>{
      const a=[[3,6,1,5,2,4],[6,5,4,3,2,1],[1,2,3,4,5,6]][k-1]
      let swaps=0
      for(let r=0;r<p;r++)for(let i=0;i<5-r;i++)if(a[i]>a[i+1]){[a[i],a[i+1]]=[a[i+1],a[i]];swaps++}
      const sorted=a.every((x,i)=>x===i+1)
      return scene(chip(250,42,'Pass '+p)+a.map((v,i)=>rect(51+68*i,232-25*v,57,25*v,sorted||i>=6-p?mint:sky,5)+txt(80+68*i,224,v)).join('')+line(34,234,466,234)+txt(250,273,sorted?'In order':'Compare neighbours →'),[['Swaps',swaps],['In order',sorted?'Yes':'No']],'Bubble sort compares adjacent items and swaps pairs in the wrong order. Each pass places the largest remaining item at the right end of the unsorted part.')
    })
  ],{7:3,8:6,9:2,10:4,11:1,12:7})

  add('Career and Technical Education',[
    lab('cte-skills','Career workshop','Compare a sample job brief with your training plan.','Give the illustrator all four drawing blocks. Which skill still needs time?',
    [control('Brief · 1 illustrator / 2 clerk / 3 guide',1,3,1),control('Drawing blocks',0,4,3),control('Number skills blocks',0,4,2)],(b,d,m)=>{
      const [title,...goal]=[['Illustrator',4,1,2],['Clerk',1,4,2],['Guide',1,2,4]][b-1],time=[d,m,8-d-m],gap=goal.map((v,i)=>Math.max(0,v-time[i]))
      return scene(chip(250,38,title)+many(3,i=>txt(92,101+61*i,['Drawing','Numbers','Speaking'][i])+meter(168,84+61*i,291,time[i]/8,jade)+line(168+291*goal[i]/8,79+61*i,168+291*goal[i]/8,109+61*i,ink,4))+txt(250,274,'Dark marks show the brief'),[['Speaking blocks',time[2]],['Unmet blocks',gap.reduce((a,b)=>a+b,0)]],'Split eight blocks of practice across three skills. The remainder goes to speaking. Each brief is a classroom example. Real jobs draw on many skills.')
    }),
    lab('cte-ruler','Start at any mark','Measure a strip when the ruler has a broken end.','Slide the strip to the right without changing its length. What stays the same?',
    [control('Start mark',0,5,2,' cm',.5),control('Strip length',1,7,4.5,' cm',.5)],(a,l)=>{
      const b=a+l
      return scene(rect(26,135,448,92,gold,8)+many(25,i=>line(40+17.5*i,135,40+17.5*i,i%2?156:173,ink,2)+(i%2?'':txt(40+17.5*i,207,i/2)))+rect(40+35*a,81,35*l,41,jade,4)+many(2,i=>line(40+35*(i?b:a),76,40+35*(i?b:a),135,ink))+chip(250,261,b+' − '+a+' = '+l+' cm'),[['End mark',b+' cm'],['Length',l+' cm']],'Read the end and subtract the start. The result is the gap between the marks even when the start is away from zero.')
    }),
    lab('cte-paper','Bookmark layout','Plan equal bookmarks on a sheet of card.','Try width 7 and height 4. Swap them and compare the leftover card.',
    [control('Width',2,8,4,' cm'),control('Height',2,10,6,' cm')],(w,h)=>{
      const cols=Math.floor(24/w),rows=Math.floor(12/h),count=cols*rows
      return scene(rect(34,42,432,216,gold)+many(count,i=>rect(35+i%cols*w*18,43+Math.floor(i/cols)*h*18,18*w-2,18*h-2,[lake,jade][i%2],5))+txt(250,285,'24 cm × 12 cm · gold offcuts'),[['Bookmarks',count],['Unused',288-count*w*h+' cm²']],'Count whole rectangles across and down. An offcut may have enough area but the wrong shape. This layout uses one orientation at a time.')
    }),
    lab('cte-fold','Fold a paper tray','Raise the sides of a square sheet by changing its corner folds.','Increase the fold depth from 1 to 9. Does a taller tray always hold more?',
    [control('Square side',20,30,24,' cm',2),control('Corner size',1,9,4,' cm')],(w,a)=>{
      const b=w-2*a,k=206/w,q=a*k,r=b*k
      return scene(at(32,45,1,rect(0,q,206,r,mint)+rect(q,0,r,206,mint)+rect(q,q,r,r,jade)+many(4,i=>rect(i%2*(206-q),Math.floor(i/2)*(206-q),q,q,fog)))+txt(134,278,'Flat plan')+at(362,198,1,path(`M${-b*3} 0h${b*6}v${-a*8}h${-b*6}Z`,jade)+path(`M${-b*3} ${-a*8}l18 -24h${b*6}l-18 24Z`,mint)+path(`M${b*3} 0l18 -24v${-a*8}l-18 24Z`,lake))+txt(365,278,'Folded tray'),[['Base side',b+' cm'],['Volume',b*b*a+' cm³']],'The base loses one corner width at each end. Multiply the new side by itself and by the fold height to estimate capacity, ignoring paper thickness.')
    }),
    lab('cte-switch','Desk lamp circuit','Follow a simple path through a battery, a switch and a lamp.','Close the switch and then disconnect the battery. What does a complete circuit need?',
    [control('Battery · 0 out / 1 in',0,1,1),control('Switch · 0 open / 1 closed',0,1,0)],(b,s)=>{
      const on=b&&s,c=on?mint:fog
      return scene(path('M177 87H92V234H225M275 234H407V87H280','none',c,6)+dot(177,87,8,gold)+dot(280,87,8,gold)+line(177,87,280,s?87:36,gold,6)+(b?line(225,203,225,265,rose,8)+line(275,216,275,252,sky,8)+txt(205,224,'+',white)+txt(295,224,'−',white):txt(250,242,'?',white))+dot(407,145,48,on?gold:lake)+path('M387 125L427 165M387 165L427 125','none',on?ink:white,5)+txt(233,162,on?'Lamp on':'Lamp off',white,23),[['Power source',b?'In':'Out'],['Path',on?'Complete':'Broken']],'A battery supplies a potential difference. The lamp lights only when a continuous conducting path connects it to both terminals.',ink)
    }),
    lab('cte-queue','Find the bottleneck','Match two teams making and packing school cards.','Change one team at a time. Can both teams finish without a queue or spare capacity?',
    [control('Drawn per batch',1,10,8),control('Packing slots',1,10,5)],(a,b)=>{
      const done=Math.min(a,b)
      return scene(txt(250,43,'Cards drawn')+many(a,i=>rect(39+43*i,64,33,52,i<b?mint:gold,5)+dot(55+43*i,87,8,ink))+txt(250,165,'Packing slots')+many(b,i=>rect(36+43*i,185,39,65,lake,6)+rect(42+43*i,193,27,45,i<a?mint:fog,4))+txt(250,284,a>b?'Cards waiting':a<b?'Spare slots':'Matched'),[['Packed',done],['Left over',a-done],['Free slots',b-done]],'A batch can finish only as many items as the slower stage handles. Gold cards wait for another packing slot.')
    }),
    lab('cte-stock','Order before empty','Plan stock for a school stationery stall.','Start with 12 pens and use 3 a day. How long can a delivery take before sales are missed?',
    [control('Pens at opening',4,24,12),control('Daily requests',1,5,3),control('Days before delivery',1,6,5)],(p,d,t)=>{
      const demand=d*t
      return scene(chip(250,35,'Orders before delivery',sky,246)+many(t,i=>txt(64+74*i,259,'D'+(i+1),white)+many(d,j=>rect(42+74*i,202-32*j,44,23,i*d+j<p?mint:rose,7)))+line(28,230,472,230,white),[['Remaining',Math.max(0,p-demand)],['Unfilled',Math.max(0,demand-p)]],'Each block is one request. Green shows a pen in stock and red marks an unfilled request. Plan for the whole wait until new goods arrive.',ink)
    }),
    lab('cte-quote','Compare two quotations','Compare one fixed delivery charge with a higher price per copy.','Find the order size where both printers charge the same amount.',
    [control('Copies',1,24,8),control('Delivery fee at A',6,42,24,' birr',3)],(q,d)=>{
      const a=d+q*4,b=q*7
      return scene(txt(250,39,'A · delivery plus 4 birr each')+rect(40,61,d*2.5,51,gold,3)+rect(40+d*2.5,61,10*q,51,jade,3)+txt(250,155,'B · 7 birr each')+rect(40,176,b*2.5,51,lake,3)+chip(250,267,a===b?'Same cost':a<b?'A costs less':'B costs less'),[['Quote A',a+' birr'],['Quote B',b+' birr'],['Difference',Math.abs(a-b)+' birr']],'The yellow fee stays fixed. Printer A saves three birr per copy, so divide the fee by three to find the matching order size.')
    }),
    lab('cte-calendar','Plan a team project','Schedule design, writing and assembly with two teams.','Design and writing start together. Change the shorter task. When does the finish move?',
    [control('Design',1,7,3,' days'),control('Writing',1,7,5,' days'),control('Assembly',1,3,2,' days')],(a,b,c)=>{
      const start=Math.max(a,b)
      return scene(many(10,i=>txt(144+34*i,49,i+1)+line(144+34*i,68,144+34*i,258,fog,1))+many(3,i=>txt(67,105+64*i,['Design','Writing','Assembly'][i])+rect(127+(i===2?34*start:0),80+i*64,34*[a,b,c][i],37,[jade,lake,gold][i],6))+line(127+start*34,68,127+start*34,258,ink),[['Assembly starts','Day '+(start+1)],['Project length',start+c+' days']],'The two teams work in parallel. Assembly must wait for both jobs, so add its duration to the longer initial job.')
    }),
    lab('cte-check','Check the order','Sort a set of paper pieces by an agreed length tolerance.','Ask for 10 cm and vary the allowed difference. Which pieces still fit the order?',
    [control('Requested length',9,11,10,' cm',.5),control('Allowed difference',0,1.5,.5,' cm',.25)],(a,b)=>{
      const sizes=[9.25,10,9.75,10.5,11,10.25],ok=x=>Math.abs(x-a)<=b,count=sizes.filter(ok).length
      return scene(rect(28+(a-b)*30,21,2*b*30,245,fog)+sizes.map((v,i)=>rect(28,35+i*39,30*v,21,ok(v)?jade:rose,5)+txt(431,52+i*39,v+' cm')).join('')+line(28+a*30,21,28+a*30,265,ink,2),[['Accepted',count],['Range',a-b+'–'+(a+b)+' cm']],'Compare the difference from the requested length with the allowed difference. Green pieces meet the specification, including its exact boundaries.')
    })
  ],{8:5})

  const court=rect(20,20,460,260,white,12)+rect(24,24,452,252,jade,8)+line(250,24,250,276,white,2)
  const player=(x,y,i)=>dot(x,y,23,ink)+dot(x,y,19,paints[i%6])+txt(x,y+6,i+1)
  add('Health and Physical Education',[
    lab('hpe-balance','Balance point','Move a toy figure over its base of support.','Lean the figure to one side. Widen the base until the dot sits over it.',
    [control('Side shift',-90,90,45,' px',5),control('Foot spacing',30,150,60,' px',10)],(a,b)=>{
      const x=250+a,inside=Math.abs(a)<b/2
      return scene(rect(0,240,500,60,ink)+rect(250-b/2,225,b,15,mint)+many(2,i=>line(250+(i-.5)*b,225,x,144,lake,16)+line(x,104,x+88*(i-.5),125,jade,15))+line(x,95,x,147,jade,32)+dot(x,59,25,gold)+line(x,129,x,237,inside?gold:rose,4)+dot(x,129,10,ink)+dot(x,232,7,inside?gold:rose)+txt(250,276,'Green strip = base',white),[['Centre',inside?'Inside':Math.abs(a)===b/2?'At edge':'Outside'],['Base width',b+' px']],'In this still model the black dot marks the centre of mass. Follow its line straight down. A wider base gives the line more room to stay inside.')
    }),
    lab('hpe-space','Make space','Arrange a team in a line with room to move.','Move the two end players apart until the small circles stop overlapping.',
    [control('Players',2,6,4),control('Space between centres',30,75,55,' px',5)],(a,b)=>{
      const width=(a-1)*b
      return scene(court+many(a,i=>{
        const x=250-width/2+b*i
        return dot(x,152,31,b>=62?mint:rose)+player(x,152,i)
      })+chip(250,61,b>=62?'Space for each':'Circles overlap',white,202),[['End centres',width+' px'],['Between centres',b+' px']],'The circles show each player’s movement space in this drawing. They have a radius of 31 pixels. Two neighbours need at least two radii between centres to avoid overlap.',ink)
    }),
    lab('hpe-pass','Football passing lane','Move a teammate to create a clear route past a defender.','Hold the defender still. Find two passes that go around the shaded area.',
    [control('Teammate height on map',56,244,196,' px',4),control('Defender height on map',70,230,145,' px',5)],(a,b)=>{
      const delta=a-150,d=Math.abs(b-150-delta/2)/Math.hypot(1,delta/360),ok=d>36
      return scene(court+dot(250,b,36,rose)+line(70,150,430,a,ok?gold:white,5)+player(70,150,0)+player(430,a,1)+player(250,b,3),[['Pass',ok?'Clear':'Within reach'],['Closest gap',n(d)+' px']],'The red circle marks the reach of a stationary defender. A clear straight pass stays outside it. Real players can also move to intercept.',ink)
    }),
    lab('hpe-share','Time on the court','Rotate the substitutes so everyone gets a turn.','Play four equal rounds with three places each. Can all six players have the same number of turns?',
    [control('Rounds played',1,6,3),control('Places on court',2,5,3)],(r,k)=>{
      const total=k*r,turns=Array.from({length:6},(_,i)=>Math.floor((total+5-i)/6))
      return scene(many(6,i=>kid(65+i*74,80,i,.84)+txt(65+i*74,47,i+1)+many(6,j=>dot(65+i*74,149+j*22,9,j<turns[i]?jade:fog))),[['Fewest turns',Math.min(...turns)],['Most turns',Math.max(...turns)]],'The next group begins with whoever is next in line. A green dot marks a turn. Keeping the order across rounds gives everyone a chance.')
    }),
    lab('hpe-lanes','Curve around the track','Compare two paths through a semicircular bend.','Keep one lane fixed. Move the other further out and compare the two path lengths.',
    [control('Inside radius',10,20,15,' m'),control('Distance between lanes',1,5,3,' m')],(r,g)=>{
      const arc=(a,c)=>path(`M${250-a} 236a${a} ${a} 0 0 1 ${a*2} 0`,'none',c,6)+dot(250-a,236,7,c)+dot(250+a,236,7,c)
      return scene(arc(8*(r+g),gold)+arc(8*r,mint)+line(250,236,250+8*r,236,white,2)+txt(250,205,r+' m',white)+txt(250,272,'Half a turn',white),[['Inside',n(Math.PI*r)+' m'],['Outside',n(Math.PI*(r+g))+' m'],['Extra',n(Math.PI*g)+' m']],'A semicircle has length π times its radius. The longer outer path helps explain why curved track races can use staggered starting lines.',ink)
    }),
    lab('hpe-relay','Relay meeting zone','Coordinate two teammates within a marked exchange zone.','Move the meeting spot. Find the region where both teammates are inside the gold band.',
    [control('First player position',0,20,8,' m'),control('Gap to next player',1,5,3,' m')],(x,d)=>{
      const ok=x>=6&&x+d<=16
      return scene(rect(25,81,450,128,'#a74939')+rect(25+6*18,81,180,128,gold)+many(6,i=>txt(25+90*i,243,i*5,white)+line(25+i*90,205,25+i*90,218,white))+player(25+x*18,117,0)+player(25+(x+d)*18,170,2)+chip(250,44,'Practice zone · 6 to 16 m',sky,264),[['Player 1',x+' m'],['Player 2',x+d+' m'],['Both inside',ok?'Yes':'No']],'Read both positions against the band. This is a classroom practice zone with its own markings. Competition zones depend on the event.',ink)
    }),
    lab('hpe-volley','Volleyball rotation','Follow six players as the receiving team wins the serve.','Track player 2 from front right. Who serves after one change?',
    [control('Rotations',0,6,1),control('Follow player',1,6,2)],(r,f)=>{
      const spots=[[405,204],[405,94],[250,94],[95,94],[95,204],[250,204]],roles=['Back right','Front right','Front middle','Front left','Back left','Back middle']
      return scene(rect(23,29,454,226,lake,12)+line(25,40,475,40,white,4)+txt(250,24,'NET',white)+many(6,i=>{
        const [x,y]=spots[i],p=(i+r)%6
        return (p===f-1?dot(x,y,32,white):'')+player(x,y,p)
      })+txt(404,282,'Serve ↓',white)+txt(123,282,'Rotations · '+r,white),[['Next server',r%6+1],['Followed player',roles[(f-1-r+6)%6]]],'Each time the receiving team gains the serve it rotates clockwise. The front-right player moves to back right to serve. The white ring tracks your chosen player.',ink)
    }),
    lab('hpe-shot','Basketball shot path','Guide a model ball through a hoop on its downward path.','Keep the rim fixed and change the peak. Find a descending path that reaches the opening.',
    [control('Peak above release',45,160,65,' px',5),control('Distance to peak',140,220,180,' px',5)],(a,d)=>{
      const y=x=>225-a*(1-((x-d)/d)**2),hoop=d*(1+Math.sqrt(1-40/a)),hit=Math.abs(hoop-330)<=20
      return scene(line(427,118,427,271,ink,7)+line(351,185,419,185,rose,6)+path('M351 187l14 30h37l17-30','none',lake,2)+many(43,i=>y(10*i)<287?dot(55+i*10,y(10*i),3,jade):'')+dot(55,225,11,gold)+dot(55+hoop,185,10,hit?jade:rose)+chip(250,33,hit?'Through the rim':'Adjust the arc',hit?mint:gold),[['Rim crossing',n(hoop)+' px'],['Rim centre','330 px']],'The dots trace an ideal arc. The ball centre must cross rim height near the opening on the way down. This simplified view ignores contact with the rim and backboard.')
    }),
    lab('hpe-pattern','Movement directions','Combine steps on a floor grid to reach the flag.','Move right and then forward. Reach the flag in exactly six squares.',
    [control('Steps right',0,5,2),control('Steps forward',0,4,3)],(a,b)=>{
      const x=113+a*55,y=251-b*50
      return scene(many(30,i=>rect(89+i%6*55,228-50*Math.floor(i/6),49,45,[white,fog][(i+Math.floor(i/6))%2],6))+line(113,251,x,251,lake,5)+line(x,251,x,y,lake,5)+path('M333 168V134l21 11-21 10',rose,ink,3)+dot(x,y,13,jade),[['Squares moved',a+b],['Steps to flag',Math.abs(4-a)+Math.abs(2-b)]],'The green dot follows the two directions. Count the remaining horizontal and vertical squares separately and add them.')
    }),
    lab('hpe-bounce','Ball bounce trail','Compare how two model surfaces return a bouncing ball.','Set the return to half the old height. Watch what happens over four bounces.',
    [control('Return height',20,90,65,'%',5),control('Bounces',1,5,3)],(p,count)=>{
      const h=i=>200*(p/100)**i
      return scene(line(17,255,483,255,lake,5)+line(42,55,42,255,jade,3)+dot(42,55,10,gold)+many(count,i=>path(`M${42+84*i} 255q42 ${-2*h(i+1)} 84 0`,'none',jade,3)+dot(84+84*i,255-h(i+1),7,rose))+txt(250,33,'Start at 100 cm'),[['First bounce',p+' cm'],['Last bounce',n(h(count)/2)+' cm']],'Each bounce reaches the same fraction of the previous height in this model. A lower return means more energy went into things like sound and deformation.')
    })
  ],{2:3,3:2,4:4,5:1,6:5,7:8,8:6,9:7,10:9})

  add('Performing and Visual Arts',[
    lab('art-value','A line becomes shade','Make texture with parallel lines and cross-hatching.','Keep the line width fixed. Bring the lines closer, then cross them.',
    [control('Lines per direction',3,20,9),control('Cross lines · 0 off / 1 on',0,1,0)],(k,c)=>{
      const hatch=x=>many(k,i=>line(x+9,63+170*i/(k-1),x+179,63+170*i/(k-1),ink,4))
      return scene(many(2,i=>rect(29+i*227,49,215,202,white,13)+hatch(43+i*227))+(c?many(k,i=>line(279+170*i/(k-1),63,279+170*i/(k-1),233,ink,4)):'')+txt(136,279,'Parallel')+txt(364,279,c?'Crossed':'Parallel'),[['Lines on left',k],['Lines on right',k*(c+1)]],'More ink on the same area makes a darker value. Hatching uses parallel marks. Cross-hatching adds a second direction.')
    }),
    lab('art-face','The silent actor','Shape a theatre mask with eyebrows and a mouth.','Keep a smile but tilt the brows. What new feeling could the audience see?',
    [control('Smile',-4,4,3),control('Brow tilt',-4,4,-2)],(a,b)=>{
      return scene(path('M129 57Q250 -10 371 57Q381 257 250 279Q119 257 129 57Z',gold)+many(2,i=>dot(198+i*104,127,21,white)+dot(198+i*104,127,11,ink)+line(168+164*i,87-b*4,225+50*i,87+b*4,ink,10))+path(`M198 ${205-5*a}Q250 ${205+13*a} 302 ${205-5*a}`,'none',ink,10),[['Mouth',a>0?'Smile':a<0?'Frown':'Straight'],['Brows',b===0?'Level':b>0?'Inner ends low':'Inner ends high']],'Actors can tell a story without speaking. A smile and a pair of raised brows can suggest different feelings together. Describe your own reading of this mask.',lake)
    }),
    lab('art-still','Frame a still life','Arrange a vase and fruit using an optional thirds grid.','Place the fruit beside the vase. Then overlap them and decide which looks closer.',
    [control('Vase centre',91,409,169,' px',6),control('Fruit centre',70,430,320,' px',5),control('Guide lines · 0 off / 1 on',0,1,1)],(a,b,g)=>{
      return scene(rect(0,197,500,103,'#e7b280')+at(a,236,1,path('M-31 -176H31Q16 -126 40 -105Q92 -67 37 0H-37Q-92 -67 -40 -105Q-16 -126 -31 -176',lake)+path('M-54 -78Q0 -49 54 -78','none',sky,11))+dot(b,207,45,'#ca3d35')+path(`M${b} 168q2 -34 36 -26q-15 26 -36 26`,jade)+dot(b-18,189,8,'#ff9f6f')+(g?many(2,i=>line((i+1)*500/3,0,(i+1)*500/3,300,white,2)+line(0,100*(i+1),500,100*(i+1),white,2)):''),[['Centre gap',Math.abs(a-b)+' px'],['Front object','Fruit']],'The grid divides the frame into thirds. Compare arrangements with objects near its crossing points. Covering part of the vase can make the fruit read as closer.','#fbe7bb')
    }),
    lab('art-tints','Mix a tint ladder','Lighten a colour in equal digital steps.','Make five blue swatches. What stays constant as the swatches get lighter?',
    [control('Base · 1 blue / 2 red / 3 green',1,3,1),control('Swatches',3,8,5)],(k,b)=>{
      const raw=[[25,64,170],[181,38,58],[25,117,69]][k-1]
      return scene(many(b,i=>{
        const x=i*440/b,w=440/b,f=i/(b-1),c='rgb('+raw.map(a=>Math.round(a+(255-a)*f)).join(',')+')'
        return rect(31+x,59,w-2,148,c,6)+txt(30+x+w/2,241,Math.round(f*100)+'%',white,16)
      })+txt(250,33,'Share of white',white),[['Tint steps',b-1],['White added per step',n(100/(b-1))+'%']],'A tint lightens a base colour with white. These swatches interpolate the red, green and blue channel values. Real paint may mix differently.',ink)
    }),
    {...lab('art-solfa','Sing a three-note tune','Build a three-note tune between do and high do.','Listen to do, mi, high do. Change the middle to sol and listen again.',
    [control('Middle note · do to high do',1,8,3),control('Last note · do to high do',1,8,8)],(a,b)=>{
      const keys=[1,a,b],names=['','do','re','mi','fa','sol','la','ti','high do'],steps=[0,0,2,4,5,7,9,11,12]
      const s=scene(many(8,i=>line(33,201-22*i,467,201-22*i,fog,2))+keys.map((v,i)=>dot(104+146*i,223-22*v,17,[jade,lake,ink][i])+txt(104+146*i,261,names[v])).join(''),[['Middle',names[a]],['Ending',names[b]]],'Higher dots are higher notes. Follow the shape of the melody as you listen. The eight steps here use a major scale starting on C.')
      s.tones=keys.map((v,i)=>({time:.57*i,hz:261.626*2**(steps[v]/12),length:.49}))
      return s
    }),audio:true}
  ],{1:1,2:3,3:4,4:0,5:2,6:4,7:0,8:1})

  add('Citizenship Education',[
    lab('civ-quorum','Can the council meet?','Check whether a class council has enough members present.','Set the threshold to two thirds. Test eight and nine members in a council of thirteen.',
    [control('Council members',8,18,13),control('Absent',0,8,5),control('Rule · 1 half / 2 two thirds',1,2,2)],(size,a,k)=>{
      const threshold=Math.ceil(size*(k===1?.5:2/3)),p=size-a
      return scene(many(size,i=>{
        const row=Math.floor(i/6),x=250-35*(Math.min(6,size-6*row)-1)+70*(i%6),y=49+71*row
        return i<p?kid(x,y,i%6,.8):dot(x,y+7,21,fog)+line(x-10,y-3,x+10,y+17,ink,3)+line(x+10,y-3,x-10,y+17,ink,3)
      })+chip(250,265,p>=threshold?'Quorum reached':'Wait for members',p>=threshold?mint:gold,207),[['Present',p],['Required',threshold],['Short by',Math.max(0,threshold-p)]],'Quorum is the minimum attendance for a meeting to proceed. This example council uses at least the chosen fraction, rounded up to whole people. Attendance alone does not approve a proposal.')
    }),
    lab('civ-ledger','Follow public funds','Compare a club payment record with the cash remaining.','Start with 500 birr. Set recorded spending to 300. What cash balance agrees with the record?',
    [control('Recorded spending',0,500,300,' birr',25),control('Cash counted',0,500,125,' birr',25)],(s,c)=>{
      const gap=500-s-c
      return scene(txt(250,43,'500 birr at the start')+rect(40,66,420,62,mint,7)+rect(40,66,s*.84,62,lake,6)+txt(250,164,'Counted cash')+meter(40,184,420,c/500,jade)+chip(250,256,gap?'Check the entries':'Records agree',gap?gold:mint,204),[['Expected cash',500-s+' birr'],['Difference',Math.abs(gap)+' birr']],'Subtract recorded payments from the starting balance. Compare the light green part with the counted cash. A difference calls for checking receipts and entries before drawing conclusions.')
    }),
    lab('civ-voice','Representation by class','Compare class sizes with their shares of council seats.','With 30 students in A and 10 in B, apportion eight seats in the same ratio.',
    [control('Students in A out of 40',5,35,25),control('Seats for A out of 8',1,7,4)],(a,b)=>{
      const gap=100*(b/8-a/40)
      return scene(chip(128,35,'Class A',mint)+chip(365,35,'Class B',gold)+many(40,i=>dot(61+42*(i%10),83+29*Math.floor(i/10),11,i<a?mint:gold))+line(38,196,462,196,white,2)+many(8,i=>rect(37+54*i,218,46,48,i<b?mint:gold,9)+txt(60+54*i,249,i<b?'A':'B')),[['A · students',a*2.5+'%'],['A · seats',b*12.5+'%'],['Gap in points',Math.abs(gap)]],'Compare each group’s share of students with its share of seats. Whole seats can make a perfect proportional match impossible. What rule would you suggest when the shares fall between seats?',ink)
    }),
    lab('civ-sources','Trace a news report','Separate original witnesses from repeated copies of a report.','Set one source and eight posts. How much independent evidence do the copies add?',
    [control('Independent sources',1,4,2),control('Posts',4,8,6)],(s,p)=>{
      const x=i=>250+(i-(s-1)/2)*111,y=i=>250+(i-(p-1)/2)*58
      return scene(txt(250,38,'Original reports')+many(p,i=>line(x(i%s),93,y(i),210,lake,2)+rect(y(i)-22,197,44,36,paints[i%s],6)+txt(y(i),221,(i%s)+1))+many(s,i=>chip(x(i),87,'#'+(i+1),paints[i],74))+txt(250,271,'Posts that cite a source'),[['Distinct origins',s],['Posts per source',n(p/s)+' avg']],'Trace each post to its origin. Copies from one source repeat that source’s evidence. Independent accounts are worth comparing, but even several reports can be mistaken.')
    }),
    lab('civ-accord','A shared agreement','Find terms two clubs can both accept for a shared hall.','Leave room for both clubs. Then increase the first minimum until no deal is possible.',
    [control('Club A minimum',1,9,4,' hours'),control('Club B minimum',1,9,3,' hours')],(a,b)=>{
      const possible=11-b-a
      return scene(txt(250,45,'Ten available hours')+many(11,i=>dot(45+41*i,105,15,i>=a?mint:fog)+dot(45+41*i,165,15,i<=10-b?gold:fog)+txt(45+41*i,217,i,i>=a&&i<=10-b?jade:lake))+txt(250,261,'Hours offered to A'),[['Hours for A',possible>0?a+' to '+(10-b):'No overlap'],['Possible deals',Math.max(0,possible)]],'Green marks satisfy A and gold marks leave B enough hours. Look for both colours in one column. If there is no overlap, the groups need to discuss their needs or find more time.')
    })
  ],{8:4,9:3,10:1})

  add('Agriculture',[
    lab('agr-yield','Compare plot yields','Compare two fields by harvest per hectare.','The gold field yields two tonnes per hectare. Find a larger harvest with a lower yield.',
    [control('Green field area',1,5,3,' ha'),control('Green harvest',1,10,5,' t')],(a,t)=>{
      const draw=(y,count,bags,c)=>many(count,i=>rect(52+i*80,y,76,46,c,5)+txt(90+i*80,y+30,'1 ha'))+many(bags,i=>rect(53+40*i,y+54,34,35,ink,9)+txt(70+40*i,y+78,'1 t',white,15))
      return scene(draw(33,a,t,mint)+line(24,149,476,149)+draw(173,2,4,gold),[['Green yield',n(t/a)+' t/ha'],['Gold yield','2 t/ha'],['Higher yield',t===2*a?'Equal':t>2*a?'Green':'Gold']],'Divide the whole harvest by the area harvested. Comparing tonnes per hectare removes the effect of different field sizes.')
    }),
    lab('agr-soil','Soil particle mix','Change the proportions of sand, silt and clay in a soil sample.','Set sand at half the sample. Give equal parts of the remainder to silt and clay.',
    [control('Sand in sample',0,100,40,'%',5),control('Clay share of remainder',0,100,25,'%',5)],(a,b)=>{
      const c=(100-a)*b/100,s=100-a-c,v=[a,s,c]
      return scene(rect(47,35,158,228,white,16)+many(3,i=>rect(57,245-2*v.slice(0,i+1).reduce((x,y)=>x+y,0),138,2*v[i],[gold,'#d59161','#984d34'][i])+rect(252,51+71*i,27,26,[gold,'#d59161','#984d34'][i],6)+txt(373,71+71*i,['Sand','Silt','Clay'][i]+' '+v[i]+'%')), [['Sand',a+'%'],['Silt',s+'%'],['Clay',c+'%']],'These are mass fractions of fine mineral soil. Sand is the largest of the three particle groups and clay the smallest. This is a share diagram. Layer heights in a real jar need not match mass fractions.')
    }),
    lab('agr-slope','Break up a slope','Divide a model hillside with equally spaced contour strips.','Hold the hill steady and double the number of sections. Track the drop per section.',
    [control('Total vertical drop',2,10,6,' m'),control('Sections',1,6,3)],(a,k)=>{
      const y=i=>65+18*a*i/k
      return scene(dot(388,55,28,gold)+path('M0 65H45L455 '+y(k)+'H500V300H0Z','#bf8153')+line(45,65,455,y(k),jade,6)+many(k-1,i=>plant(45+410*(i+1)/k,y(i+1),.85))+line(45,65,455,65,lake,1)+line(455,65,455,y(k),lake)+chip(250,268,'60 m horizontal distance',ink,259),[['Spacing',n(60/k)+' m'],['Drop per section',n(a/k)+' m'],['Strips inside',k-1]],'The strips cross the slope at equal heights apart. Each section spans a smaller drop while the total drop stays fixed. Contour barriers can slow runoff. Real spacing depends on local soil and rainfall.','#d4eff8')
    }),
    lab('agr-grade','Fruit grading table','Sort one harvest into three sizes for packing.','Widen the medium grade until it includes every fruit from 45 to 65 mm.',
    [control('Minimum medium diameter',40,55,45,' mm',5),control('Maximum medium diameter',60,75,65,' mm',5)],(a,b)=>{
      const sizes=[35,40,45,45,50,55,55,60,65,70,75,80]
      const bins=[sizes.filter(v=>v<a),sizes.filter(v=>v>=a&&v<=b),sizes.filter(v=>v>b)]
      return scene(many(3,i=>rect(18+158*i,24,148,251,lake,12)+txt(92+i*158,56,['Small','Medium','Large'][i],white)+bins[i].map((v,j)=>{
        const x=54+i*158+74*(j%2),y=90+52*Math.floor(j/2)
        return dot(x,y,6+.225*v,[gold,mint,rose][i])+txt(x,y+5,v,ink,15)
      }).join('')),[['Small',bins[0].length],['Medium',bins[1].length],['Large',bins[2].length]],'The numbers show diameter in millimetres. Fruit exactly on either boundary counts as medium. Changing the sorting rule shifts the mix in each crate while the total harvest stays fixed.')
    }),
    lab('agr-carry','Farm collection route','Plan a load of crates for a trip to the collection centre.','Carry 17 crates with a six-crate cart. How many spaces remain on the final trip?',
    [control('Crates ready',1,24,17),control('Cart capacity',3,8,6)],(a,b)=>{
      const trips=Math.ceil(a/b),spare=b*trips-a
      return scene(many(trips,i=>{
        const x=31+112*(i%4),y=32+125*Math.floor(i/4)
        return at(x,y,1,many(b,j=>rect(6+j%4*23,32-26*Math.floor(j/4),21,24,i*b+j<a?gold:fog,3))+line(4,59,100,59,lake,5)+dot(25,69,9,ink)+dot(79,69,9,ink)+txt(52,101,'Trip '+(i+1)))
      }),[['Trips',trips],['Final load',b-spare],['Unused places',spare]],'Divide the crate count by the number that fit per trip. Any remainder needs another trip. Gold slots carry full crates and pale slots are empty.')
    })
  ],{12:3})

  add('Moral Education',[
    lab('moral-turns','One shared crayon','Pass a bright crayon around a small drawing circle.','Give three friends a turn each. Who should draw next?',
    [control('Friends',2,5,3),control('Turns taken',0,10,4)],(a,t)=>{
      const x=i=>250+88*(i-(a-1)/2)
      return scene(many(a,i=>kid(x(i),114,i)+txt(x(i),192,i+1)+many(Math.floor((t+a-1-i)/a),j=>line(x(i)-28+12*j,246,x(i)-19+12*j,219,jade,6)))+at(x(t%a),0,1,rect(-6,19,12,37,rose,3)+path('M-6 56L0 67 6 56Z',ink)),[['Next friend',t%a+1],['Full rounds',Math.floor(t/a)]],'Each green stroke is one turn. Follow the crayon from left to right, then go back to the first friend. Everyone gets a turn before anyone draws again.')
    }),
    lab('moral-found','The lost pencil case','Help a teacher match a case to its owner’s description.','Look for the blue case with two stars. Why ask about the stars as well as the colour?',
    [control('Case · 1 blue / 2 gold',1,2,1),control('Stars',1,3,1)],(c,k)=>{
      const art=(x,i,j)=>rect(x-88,111,176,94,ink,17)+rect(x-83,116,166,84,i===1?sky:gold,13)+line(x-81,137,x+81,137,ink,3)+many(j,a=>txt(x+40*(a-(j-1)/2),180,'★',ink,26))
      return scene(txt(130,77,'Description')+txt(370,77,'Found item')+art(130,1,2)+art(370,c,k)+chip(250,250,c===1&&k===2?'Both clues match':'Check both clues',c===1&&k===2?mint:gold,198),[['Colour',c===1?'Match':'Different'],['Stars',k===2?'Match':'Different']],'Give a lost item to a teacher or trusted adult. Let the owner describe it. Matching more than one clue helps the adult check before returning it.')
    }),
    lab('moral-welcome','Room in the circle','Offer a place to a new classmate and respect their reply.','Offer a seat. Change the reply and see how the group can still be welcoming.',
    [control('Offer a seat · 0 no / 1 yes',0,1,1),control('Reply if asked · 0 later / 1 yes',0,1,0)],(a,b)=>{
      const join=a&&b
      return scene(dot(194,158,75,mint)+kid(99,151,0)+kid(194,57,1)+kid(193,231,2)+kid(join?293:426,151,3)+chip(334,69,a?b?'Yes, thanks!':'Maybe later':'A free seat',a?gold:sky,164)+txt(192,165,a?'Join us?':'Our table',ink,20),[['Offer',a?'Made':'Not yet'],['In the group',join?4:3]],!a?'Let the new classmate know there is a place for them.':b?'Move over so the new friend has room and explain how to join the activity.':'A kind invitation leaves room to say no. Keep the seat available without pressuring your friend.')
    }),
    lab('moral-chores','Jobs for everyone','Match classroom duties to two helpers’ available time.','One helper can do only one job today. Find a plan that finishes all four.',
    [control('Jobs for first helper',0,4,2),control('Jobs first helper can do',1,3,1)],(a,b)=>{
      const lost=Math.max(0,a-b)+Math.max(0,1-a)
      return scene(many(2,i=>kid(104+292*i,96,i,1.3)+txt(104+292*i,192,'Room for '+(i?3:b))+many(i?4-a:a,j=>rect(104+292*i+38*(j-((i?4-a:a)-1)/2)-15,217,30,38,j<(i?3:b)?mint:rose,5))),[['Jobs covered',4-lost],['Need help',lost]],lost?'The red jobs are too many for one helper today. Ask what each person can manage and move a job to someone who has time.':'All four jobs have a helper. A fair plan can give people different jobs according to what they can manage.')
    }),
    lab('moral-consent','A class picture','Decide whose face belongs in a shared drawing.','Two friends agree to be included. What should happen to the third person’s face?',
    [control('Friends who agreed',0,3,2),control('Hide others · 0 no / 1 yes',0,1,0)],(a,b)=>{
      const risk=b?0:3-a
      return scene(rect(39,36,422,221,white,12)+rect(53,50,394,145,sky,7)+many(3,i=>{
        const x=132+118*i
        return (b&&i>=a?dot(x,129,33,ink)+txt(x,136,'?',white,22):kid(x,116,i,1.34))+chip(x,226,i<a?'Yes':'Private',i<a?mint:gold,104)
      }),[['Shown',b?a:3],['No permission',risk]],risk?'Some faces are visible without permission. Hide them and ask a trusted adult before sharing anything.':'Everyone shown agreed to be included in this drawing. Ask again before posting a picture and check with a trusted adult.',lake)
    }),
    lab('moral-corner','The quiet corner','Help two reading groups use one quiet corner.','Each group needs two blocks. Find different start times that work for both.',
    [control('First group starts',1,5,2),control('Second group starts',1,5,3)],(a,b)=>{
      const overlap=Math.max(0,2-Math.abs(a-b))
      return scene(many(6,i=>txt(70+i*72,53,i+1)+rect(38+i*72,68,64,146,white,8))+many(2,i=>rect(38+72*((i?b:a)-1),77+i*65,136,58,i?sky:mint,8)+txt(106+72*((i?b:a)-1),112+i*65,'Group '+(i+1)))+chip(250,257,overlap?'Times overlap':'Both have time',overlap?gold:mint),[['Shared blocks',overlap],['Free blocks',2+overlap]],'Each column is one time block. If both colours use a column, the groups need to talk and move one booking. Leave each group enough quiet time.')
    }),
    lab('moral-listen','Listen and respond','Build a conversation after a classmate spills water.','Try asking what happened, then offer help. How does the reply change?',
    [control('Opening · 1 blame / 2 ask / 3 ignore',1,3,2),control('Next · 1 offer help / 2 walk away',1,2,1)],(a,b)=>{
      const first=['Your fault!','What happened?','…'][a-1],reply=['It was an accident.','My bottle tipped.','I spilled some water.'][a-1]
      return scene(kid(68,128,0,1.23)+kid(428,128,1,1.23)+chip(133,50,first,sky,210)+chip(358,85,reply,gold,254)+path('M165 181Q210 156 248 173Q337 163 327 193Q208 222 165 181Z',sky)+chip(250,248,b===1?'Can I help?':'Walk away',ink,210),[['Opening',['Blame','Question','Silence'][a-1]],['Help offered',b===1?'Yes':'No']],'These are possible replies. Ask what happened before deciding who is at fault. Offer help and let an adult know about the wet floor.')
    }),
    lab('moral-access','Clear the path','Make a classroom route wide enough for a friend using wheels.','Slide the desks apart. Find a clear path from the entrance to the reading table.',
    [control('Desk gap',36,144,72,' px',6),control('Space needed',60,120,90,' px',6)],(a,b)=>{
      const clear=a>=b
      return scene(rect(250-b/2,54,b,223,clear?mint:rose,6)+many(2,i=>rect(i?250+a/2:20,108,230-a/2,78,lake,8)+txt(i?389:111,153,'Desk',white))+chip(250,43,'Reading table',ink,204)+txt(250,259,'↑',ink,28),[['Path',clear?'Clear':'Too narrow'],['Gap needed',Math.max(0,b-a)+' px']],'The coloured strip shows the space a friend says they need in this drawing. Ask what would help and make room so everyone can reach the table.')
    }),
    lab('moral-borrow','Bring it back','Compare the return day of a borrowed ball with a promise.','Promise to return the ball on day three. What could you do if you need it for longer?',
    [control('Promised day',1,6,3),control('Return day',1,6,5)],(p,t)=>{
      return scene(chip(250,39,'Promise',mint)+many(6,i=>rect(34+i*73,89,66,113,i+1===p?mint:white,5)+txt(67+i*73,124,i+1))+dot(67+73*(t-1),165,22,rose)+line(51+73*(t-1),165,83+73*(t-1),165,ink)+chip(250,256,t>p?'After the promise':t===p?'On the day':'Before the day',gold,213),[['Days late',Math.max(0,t-p)],['Promise kept',t<=p?'Yes':'No']],'The green day is the promise and the ball marks its return. If you need more time, ask before the agreed day and respect the owner’s answer.')
    }),
    lab('moral-care','Care for a shared park','Keep a park tidy and put waste in the right place.','Make room for six pieces of paper. If the bin is full, where could the rest go?',
    [control('Paper scraps',1,8,6),control('Free spaces in bin',0,8,4)],(a,b)=>{
      const inside=Math.min(a,b)
      return scene(rect(0,173,500,127,'#95d890')+dot(106,72,36,gold)+plant(76,220,1.55)+plant(428,229,1.84)+rect(160,99,180,155,jade,16)+rect(147,82,206,23,ink,6)+many(b,i=>rect(181+i%4*36,124+54*Math.floor(i/4),29,41,i<inside?white:mint,5))+many(a-inside,i=>rect(46+54*i,265,23,16,white,3)),[['In the bin',inside],['Need another bin',a-inside]],'Put your paper in the right bin. When it is full, carry your own scraps to another suitable bin or take them home. Everyone can help care for shared places.',sky)
    })
  ],{2:1,3:2,4:3,5:4,6:5})
})()
