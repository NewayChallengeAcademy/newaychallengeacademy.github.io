// A language workshop. Each scene has native word order and a spoken or written outcome.
// The picture is the situation to describe. It is never attached to a grammar answer in chat.
(() => {
 'use strict'
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
 const ink='#193752',blue='#1d6dae',teal='#0d806b',rose='#cc4b67',gold='#ffbf52',paper='#fffbed'
 const rect=(x,y,w,h,c,r=9)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const txt=(x,y,t,z=20,c=ink)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${Math.min(z,690/Math.max(String(t).length,1))}" font-weight="850" text-anchor="middle">${esc(t)}</text>`
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const pose=(x,y,s,art)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`
 const kid=(x,y,k=0,s=1)=>pose(x,y,s,rect(-35,13,70,45,[blue,teal,rose][k],20)+dot(0,-8,34,'#392734')+dot(0,-2,28,'#ab613a')+dot(0,-26,14,'#392734')+dot(-17,-24,10,'#392734')+dot(17,-24,10,'#392734')+dot(-10,-2,3,'#281f2c')+dot(10,-2,3,'#281f2c')+'<path d="M-8 10Q0 18 8 10" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"/>')
 const book=(x,y,c=teal)=>rect(x-25,y-30,50,60,c,4)+rect(x-18,y-16,35,12,paper,1)+rect(x-23,y+22,46,6,paper,2)
 const desk=(x,y)=>rect(x-76,y-3,18,95,ink)+rect(x+58,y-3,18,95,ink)+rect(x-100,y-14,200,20,'#b7693c')
 const sun=(x,y,c=gold)=>dot(x,y,32,c)+repeat(8,i=>dot(x+42*Math.cos(i*Math.PI/4),y+42*Math.sin(i*Math.PI/4),4,c))
 const scene=(pic,line,caption)=>rect(0,0,500,300,'#d9f2fb',0)+dot(435,36,93,'#bee8f7')+rect(0,171,500,129,'#a2d9ba',0)+pic+rect(15,205,470,81,paper,17)+txt(250,242,line,26)+txt(250,269,caption,16,teal)
 const arrow=(x,y,right=true)=>pose(x,y,1,`<path d="M-28 0H28M16 -12L28 0L16 12" transform="scale(${right?1:-1} 1)" fill="none" stroke="${teal}" stroke-width="6" stroke-linecap="round"/>`)
 const school=(x,y)=>pose(x,y,1,rect(-50,-26,100,66,paper,4)+'<path d="M-60 -24L0 -58L60 -24Z" fill="#c95541"/>'+rect(-11,2,22,38,blue,3)+rect(-36,-10,15,21,teal,2)+rect(21,-10,15,21,teal,2))
 const c=(name,opts,start=0)=>[name,0,opts.length-1,1,start,'',opts]
 const make=(id,title,description,goal,controls,draw)=>({id,title,description,goal,controls,draw,valueText:(i,n)=>String(controls[i][6][n])})
 function set(l,grade){
   const lang=['English','Amharic','Afaan Oromoo'][l],id=['eng','amh','orm'][l]+'-'
   const pick=(...rows)=>rows[l], upper=grade>=7
   const outcome=(pic,line,caption,note,stats)=>({art:scene(pic,line,caption),alt:caption+'. '+line,note,stats})
   const voice=['I','She','We'], roles=pick(voice,['እኔ','እሷ','እኛ'],['Ani','Isheen','Nuti'])
   const reading=pick(['read','reads','read'],['አነባለሁ','ታነባለች','እናነባለን'],['nan dubbisa','ni dubbisti','ni dubbisna'])
   const writing=pick(['write','writes','write'],['እጽፋለሁ','ትጽፋለች','እንጽፋለን'],['nan barreessa','ni barreessiti','ni barreessina'])
   const actions=['Read','Write']
   const join=(...words)=>words.join(' ')+(l===1?'።':'.')
   const first=pick('I','እኔ','Ani')
   const nums=pick(['one','two','three','four','five','six'],['አንድ','ሁለት','ሦስት','አራት','አምስት','ስድስት'],['tokko','lama','sadii','afur','shan','jaha'])
   const dates=pick(['Yesterday','Today','Tomorrow'],['ትናንት','ዛሬ','ነገ'],['Kaleessa','Har’a','Boru'])
   const things=pick(['book','pen'],['መጽሐፍ','ብዕር'],['kitaaba','qalama'])
   const colorNames=pick(['red','blue','green'],['ቀይ','ሰማያዊ','አረንጓዴ'],['diimaa','cuquliisa','magariisa'])
   const marker=(x,y,col)=>rect(x-6,y-30,12,60,col,3)+rect(x-8,y-34,16,17,ink,4)
   const paint=(k,x,y,col)=>k?marker(x,y,col):book(x,y,col)
   const ownership=pick(['my','your','our'],['የእኔ','ያንተ','የእኛ'],['koo','kee','keenya'])
   const caption=pick('Words in context','ቃላት በዐውድ','Jechoota')
   return [
    make(id+'speakers','The reading club','Take the narrator’s seat and change who is speaking.','Pin the first line. Change the speaker and compare the endings.',[c('Speaker',roles),c('Activity',actions)],(p,a)=>{
      const v=(a?writing:reading)[p],line=join(roles[p],v)
      const pic=(p===2?kid(190,102)+kid(310,102,2):kid(250,102,p))+desk(250,177)+paint(a,250,132,teal)
      return outcome(pic,line,lang,upper?'Keep the activity fixed. Compare how the subject and verb work together in the three statements.':'Say the line for one person, then let the whole group speak.',[['Who',roles[p]],['Verb',v]])
    }),
    make(id+'count','The supply shelf','Order classroom supplies by number and name.','Order two books. Where does the number go in the phrase?',[c('Item',things),c('Quantity',nums,1)],(k,n)=>{
      const phrase=pick(nums[n]+' '+things[k]+(n?'s':''),nums[n]+' '+things[k],things[k]+' '+nums[n])
      const art=rect(31,155,438,11,ink)+repeat(n+1,i=>paint(k,250+(i-n/2)*67,120,[teal,rose,blue][i%3]))
      return outcome(art,phrase,n+1+'',pick('Use a plural noun after a number greater than one here.','The number comes before the item. Count each object once.','Put the item first, then the number. Compare kitaaba tokko and kitaaba lama.'),[['Number',nums[n]],['Noun',things[k]]])
    }),
    make(id+'location','Find the ball','Move a ball around a desk and describe its position.','Move the ball under the desk, then to the side. Say only the words that change.',[c('Position',['On','Under','Beside'],1),c('Ball',['Red','Blue'])],(i,k)=>{
      const place=pick(['on the table','under the table','beside the table'],['ጠረጴዛው ላይ','ከጠረጴዛው ሥር','ከጠረጴዛው አጠገብ'],['minjaala irra','minjaala jala','minjaala bira'])[i]
      const line=pick(join('The',colorNames[k],'ball is',place),join(colorNames[k]+' ኳስ',place,'አለ'),join('Kubbaa',colorNames[k],place,'jirti'))
      const x=i===2?375:221,y=i===0?68:161
      return outcome(desk(221,108)+dot(x,y,26,[rose,blue][k])+dot(x-8,y-8,6,paper),line,caption,'The desk is the reference point. A change of colour leaves the position unchanged.',[['Position',place],['Colour',colorNames[k]]])
    }),
    make(id+'time','Three pages of a diary','Slide between a memory, a plan for today and a future visit.','Compare yesterday with tomorrow. Read the time word and verb together.',[c('Day',dates,1),c('Destination',['School','Market'])],(d,k)=>{
      const dest=pick(['school','the market'],['ትምህርት ቤት','ገበያ'],['mana barumsaa','gabaa'])[k]
      const act=pick(['I went to','I am going to','I will go to'],['ሄድኩ','እሄዳለሁ','እሄዳለሁ'],['dhaqe','nan deema','nan deema'])[d]
      const line=pick(join(dates[d],act,dest),join(dates[d],dest,act),join(dates[d],dest,act))
      const art=repeat(3,i=>rect(39+i*147,33,129,139,i===d?paper:'#b8d8e8')+rect(39+i*147,33,129,39,i===d?teal:ink)+txt(103+i*147,60,dates[i],16,'white'))+
        pose(103+147*d,130,.68,k?rect(-52,-2,104,42,'#b36943')+repeat(3,i=>dot(-28+i*27,-12,17,[rose,gold,teal][i])):school(0,0))
      return outcome(art,line,caption,'A time word locates the visit. Compare how this language describes plans for today and tomorrow.',[['Time',dates[d]],['Action',act]])
    }),
    make(id+'paint','A label for the art show','Repaint two objects and write a matching caption.','Paint the pen green. Swap the item and compare the position of the colour word.',[c('Colour',colorNames),c('Object',things,1)],(i,k)=>{
      const col=[rose,blue,teal],line=l===2?things[k]+' '+colorNames[i]:colorNames[i]+' '+things[k]
      return outcome(repeat(3,j=>dot(115,45+j*56,25,i===j?ink:paper)+dot(115,45+j*56,19,col[j]))+rect(186,22,221,158,paper)+pose(296,105,1.9,paint(k,0,0,col[i])),line,caption,l===2?'The colour follows the object it describes.':'The colour comes before the object it describes.',[['Object',things[k]],['Description',colorNames[i]]])
    }),
    make(id+'belong','Lost and found','Pass an object between friends and claim it.','Give the book to the listener. Then make it shared property.',[c('Owner',ownership),c('Lost item',things)],(p,k)=>{
      const line=l===2?things[k]+' '+ownership[p]:ownership[p]+' '+things[k]
      const x=[118,382,250][p]
      return outcome(kid(118,79)+kid(382,79,1)+dot(x,150,46,paper)+paint(k,x,150,rose)+(p===2?arrow(158,158)+arrow(342,158,false):''),line,caption,'The speaker stays on the left. The ownership word depends on who the item belongs to.',[['Owner',ownership[p]],['Item',things[k]]])
    }),
    make(id+'weather','The weather desk','Report what you see and change a positive report into a negative one.','Announce rain, then move the cloud away. Read both reports aloud.',[c('Weather',['Rain','Sun']),c('Visible',['No','Yes'],1)],(k,p)=>{
      const line=pick([['It is not raining.','It is raining.'],['The sun is not shining.','The sun is shining.']],[['ዝናብ አይዘንብም።','ዝናብ ይዘንባል።'],['ፀሐይ አታበራም።','ፀሐይ ታበራለች።']],[['Roobni hin roobu.','Roobni ni rooba.'],['Aduun hin baatu.','Aduun ni baati.']])[k][p]
      let sky=dot(267,62,38,'#8ba7bd')+rect(184,52,167,47,'#8ba7bd',24)
      if(k&&p)sky=sun(278,84)
      if(!k&&p)sky+=repeat(16,j=>rect(196+(j%8)*20,105+29*(j>>3),5,18,blue))
      return outcome(school(103,143)+sky,line,lang,'A negative sentence says something is absent or is not happening. Locate the word or ending that signals this change.',[['Report',p?'Positive':'Negative'],['Weather',k?'Sun':'Rain']])
    }),
    make(id+'greet','A greeting at the gate','Welcome a friend at a different time of day.','Move the sun across the sky. Which greeting fits the end of the school day?',[c('Meeting',['Morning','Afternoon','Evening']),c('Friend',['Sara','Aman'])],(i,k)=>{
      const greet=pick(['Good morning','Good afternoon','Good evening'],[k?'እንደምን አደርክ':'እንደምን አደርሽ',k?'እንደምን ዋልክ':'እንደምን ዋልሽ',k?'እንደምን አመሸህ':'እንደምን አመሸሽ'],['Akkam bulte','Akkam oolte','Akkam galgaleeffatte'])[i]
      const name=pick(['Sara','Aman'],['ሳራ','አማን'],['Saaraa','Amaan'])[k]
      return outcome(sun([65,250,438][i],[105,45,110][i],i===2?'#fa834e':gold)+kid(165,131)+kid(334,131,k+1),greet+', '+name+(l?'?':'!'),caption,l===1?'The greeting changes with time and with the person addressed. Look closely at the ending.':'Greet the listener by name. Change the time and compare the words before the name.',[['Listener',name],['Time',['Morning','Afternoon','Evening'][i]]])
    }),
    make(id+'garden','A story in three scenes','Tend a school garden and narrate the order of events.','Move from seed to flower. Which words introduce the last event?',[c('Scene',['Plant','Water','Bloom']),c('Garden beds',['One','Two','Three'],1)],(s,n)=>{
      const seq=pick(['First','Next','Finally'],['መጀመሪያ','ቀጥሎ','በመጨረሻ'],['Jalqaba','Itti aansuun','Dhuma irratti'])[s]
      const line=pick(['we plant seeds','we water the soil','we see flowers'],['ዘር እንዘራለን','ውሃ እናጠጣለን','አበቦችን እናያለን'],['sanyii facaafna','bishaan obaafna','daraaraa argina'])[s]
      const art=repeat(n+1,i=>pose(250+135*(i-n/2),157,1,rect(-46,-16,92,49,'#aa603e')+(s===2?rect(-4,-90,8,74,teal)+repeat(6,j=>dot(Math.cos(j*1.047)*20,Math.sin(j*1.047)*20-90,14,rose))+dot(0,-90,14,gold):s===1?repeat(5,j=>rect(-26+12*j,-90+j%2*31,6,15,blue)):dot(0,-20,7,gold))))
      return outcome(art,join(seq,line),caption,'Sequence words link events in time. Cover the line and retell the scene in your own words.',[['Link',seq],['Step',(s+1)+' / 3']])
    }),
    make(id+'interview','The school reporter','Interview a classmate about a journey.','Ask for a place. Switch to a time question and see which detail answers it.',[c('Ask about',['Place','Time','Person']),c('Interview',['A','B'])],(q,k)=>{
      const questions=pick(['Where did you go?','When did you go?','Who went with you?'],['ወዴት ሄድክ?','መቼ ሄድክ?','ከማን ጋር ሄድክ?'],['Eessa dhaqxe?','Yoom dhaqxe?','Eenyu wajjin dhaqxe?'])
      const answer=pick([['To school','To the market'],['Yesterday','On Monday'],['With my sister','With my friend']],[['ወደ ትምህርት ቤት','ወደ ገበያ'],['ትናንት','ሰኞ'],['ከእህቴ ጋር','ከጓደኛዬ ጋር']],[['Mana barumsaa','Gabaa'],['Kaleessa','Guyyaa Wiixataa'],['Obboleettii koo wajjin','Hiriyaa koo wajjin']])[q][k]
      return outcome(kid(90,136,1)+kid(410,136)+rect(40,16,420,58,paper)+txt(250,53,questions[q],22)+arrow(250,133),answer,caption,'The question word determines the kind of detail a listener needs. Form a full sentence from the short answer.',[['Detail',['Place','Time','Person'][q]],['Reply',answer]])
    })
   ]
 }
 ;['English','Amharic','Afaan Oromoo'].forEach((s,i)=>window.newaySims[s]=g=>set(i,g))
})()

