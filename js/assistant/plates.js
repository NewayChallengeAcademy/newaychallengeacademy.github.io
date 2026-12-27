// Small, local visual index. PDF pages use the edition bundled with each unit.
(() => {
 'use strict'
 const base=new URL('../../images/lessons/',document.currentScript.src)
 const pages={
  lungs:{title:'How lungs work',video:'8NUxvJS-_0k',alt:'Trachea branching into bronchi, bronchioles and alveoli, with the diaphragm below the lungs and gas exchange at a capillary.',
    ref:'https://www.nhlbi.nih.gov/health/lungs/respiratory-system',publisher:'NHLBI',book:'g10-biology',unit:5,page:139,figure:'5.21',
    question:'What are the parts of the lungs and what do they do?',hint:'Trace one breath. Follow each branch from the windpipe to the smallest air sac.',
    answer:'Air goes down the trachea, through the two main bronchi and into smaller bronchioles. These lead to tiny air sacs called alveoli.',
    explanation:'Oxygen moves from the alveoli into nearby blood vessels. Carbon dioxide moves the other way and leaves when you breathe out. The diaphragm below the lungs helps draw air in when it contracts.'},
  'animal-cell':{title:'Inside an animal cell',video:'8IlzKri08kk',alt:'An animal cell with labelled organelles, the nucleus, cytoplasm, mitochondria and cell membrane.',
    ref:'https://openstax.org/books/biology/pages/4-3-eukaryotic-cells',publisher:'OpenStax Biology',book:'g9-biology',unit:3,page:61,
    question:'How do the parts of an animal cell work together?',hint:'Start with the outer boundary, then look inside for the nucleus.',
    answer:'The cell membrane controls what moves in and out. The cytoplasm surrounds the organelles. In a typical animal cell, the nucleus contains DNA.',
    explanation:'Mitochondria help supply energy for cell activities. Animal cells share these structures with plant cells, but have no cell wall or chloroplasts.'},
  'plant-cell':{title:'Inside a plant cell',video:'8IlzKri08kk',alt:'A plant cell with a cell wall, membrane, central vacuole, chloroplasts, mitochondria and nucleus.',
    ref:'https://openstax.org/books/biology/pages/4-3-eukaryotic-cells',publisher:'OpenStax Biology',book:'g9-biology',unit:3,page:61,
    question:'What makes a plant cell different from an animal cell?',hint:'Find the firm outer wall, the green structures and the large fluid-filled space.',
    answer:'The wall outside the membrane supports the cell. In green plant cells, chloroplasts use light energy to help make sugars. A large central vacuole stores water.',
    explanation:'Water in the vacuole helps the cell stay firm. Like animal cells, plant cells also have mitochondria and use cellular respiration.'},
  forces:{title:'Free-body diagram',video:'MaabUHLIIXA',alt:'Forces on a sliding box. Weight points down, the normal force points up, the applied push is to the right and friction is to the left.',
    ref:'https://openstax.org/books/university-physics-volume-1/pages/5-7-drawing-free-body-diagrams',publisher:'OpenStax Physics',book:'g9-physics',unit:4,page:81,
    question:'How do I draw a free-body diagram?',hint:'Isolate the object. Draw one arrow for each force acting on it.',
    answer:'On a level surface the weight points down and the support force points up. For this box sliding to the right, kinetic friction acts to the left.',
    explanation:'Compare the opposing horizontal forces. If the push is larger, the box accelerates to the right. If they balance, its horizontal velocity stays constant.'},
  'water-cycle':{title:'The water cycle',video:'TD3XSIE4ymo',alt:'Water moves from a body of water to the air, forms clouds, falls as rain, and returns by runoff and groundwater.',
    ref:'https://www.usgs.gov/water-science-school/water-cycle',publisher:'USGS',book:'g8-general-science',unit:5,page:147,figure:'5.18',
    question:'How does water move through the water cycle?',hint:'Follow one drop from the surface to the air, then back to the ground.',
    answer:'Liquid water evaporates into water vapour. As moist air cools, water vapour can condense into tiny droplets that form clouds.',
    explanation:'Precipitation brings water back to the ground. It can flow into rivers or soak into the soil. The cycle continues without a fixed starting point.'}
 }
 const language=(s='')=>/english|amharic|af[ao]+n\s*orom|አማርኛ|language\s*arts/i.test(s)
 const avoid=q=>/\b(?:translate|translation|pronouns?|spelling|grammar|correct the sentence|verb|adjective|tense|in a sentence|spreadsheet|prison cell|jail cell|cell phone|cellphone|mobile phone|battery|fuel cell|solar cell|excel|military force|armed forces|air force|law enforcement)\b/i.test(q)
 function topic(q,ctx={}){
  if(!q||language(ctx.subject)||avoid(q))return
  const exact=Object.keys(pages).find(k=>pages[k].title===q)
  if(exact)return exact
  if(/\b(?:lungs?|bronchi(?:oles)?|bronchus|trachea|alveol(?:i|us|ar)|respiratory system|diaphragm|breath(?:e|ing)|somba\w*)\b|ሳንባ|የመተንፈሻ/i.test(q))return 'lungs'
  if(/\b(?:water cycle|hydrologic(?:al)? cycle|cycle of water|marsaa bishaan\w*)\b|የው[ሃኃ]\s*ዑደት/i.test(q))return 'water-cycle'
  if(/\b(?:plant cells?|chloroplasts?|cell walls?|central vacuole|seelii biqiltuu)\b|የዕ?ፅዋት ሕዋስ/i.test(q))return 'plant-cell'
  if(/\b(?:animal cells?|structure of (?:a |the )?cells?|cell (?:structure|membrane|organelles?|parts?|diagram|biology)|parts of (?:a |the )?cell|eukaryotic cells?|mitochondria|organelles?|seelii bineensaa)\b|[ሕህ]ዋስ/i.test(q))return 'animal-cell'
  if(/\b(?:free[ -]?body|force diagram|friction(?:al force)?|normal force|forces? on (?:a |the )?(?:box|block)|applied force|balanced forces)\b/i.test(q))return 'forces'
 }
 const clip=k=>Object.hasOwn(pages,k)?'https://www.youtube.com/watch?v='+pages[k].video:''
 const title=k=>Object.hasOwn(pages,k)?pages[k].title:''
 function matched(k,ctx){
  if(!Object.hasOwn(pages,k)||language(ctx.subject)||ctx.extra)return
  const p=pages[k]
  let item=p
  if(k==='lungs'&&ctx.bookId==='g8-general-science'&&+ctx.unitNumber===4)
   item={...p,book:ctx.bookId,unit:4,page:130,figure:null,question:'Which organs carry air into the lungs?',answer:'Air passes through the nose, pharynx, larynx and trachea. The bronchi enter the lungs and divide into bronchioles.',explanation:'Follow the smaller tubes to the alveoli. These tiny air sacs are the sites of gas exchange.'}
  if(k==='lungs'&&ctx.bookId==='g6-environmental-science'&&+ctx.unitNumber===2)
   item={...p,book:ctx.bookId,unit:2,page:40,figure:null,question:'ሳንባና ልብ እንዴት አብረው ይሠራሉ?',hint:'ደም ከልብ ወደ ሳንባ ሲሄድና ሲመለስ የሚከተለውን መንገድ ተከታተሉ።',answer:'ከልብ ወደ ሳንባ የሚሄደው ደም ኦክስጂን ይቀበላል።',explanation:'ኦክስጂን የያዘው ደም ወደ ልብ ግራ ክፍል ይመለሳል። ልብም ወደ ሰውነት ክፍሎች ያሰራጨዋል።'}
  if(ctx.bookId!==item.book||+ctx.unitNumber!==item.unit||
    ctx.pages&&(item.page<+ctx.pages[0]||item.page>+ctx.pages[1]))return
  return {...item,plate:k}
 }
 function link(el,href,label){
  const a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;el.append(a);return a
 }
 function source(k,ctx={},lesson){
  const row=lesson?.plate?lesson:matched(k,ctx)
  if(row&&/^https:\/\//.test(ctx.pdfUrl))return {url:ctx.pdfUrl.split('#')[0]+'#page='+row.page,title:(ctx.lang==='am'?'መጽሐፍ · ገጽ ':'Textbook · PDF p. ')+row.page+(row.figure?' · Fig. '+row.figure:'')}
  if(lesson?.plate)return
  const p=pages[k]
  const b=window.NEWAY_BOOKS?.find(b=>b.id===p.book),url=b?.referenceCopy?.url||b?.pdfUrl
  if(/^https:\/\//.test(url))return {url:url.split('#')[0]+'#page='+p.page,title:'Grade '+b.grade+' · '+b.subject+' · PDF p. '+p.page}
 }
 function show(container,k,ctx={},lesson){
  if(!Object.hasOwn(pages,k)||language(ctx.subject))return false
  const p=pages[k],am=ctx.lang==='am'
  const fig=document.createElement('figure');fig.className='ny-plate'
  const src=source(k,ctx,lesson)
  if(src)link(fig,src.url,src.title+' ↗')
  const imageLink=link(fig,'','')
  imageLink.className='ny-zoom'
  const img=document.createElement('img')
  img.alt=p.alt;img.referrerPolicy='no-referrer';imageLink.append(img)
  const tag=document.createElement('figcaption');fig.append(tag);container.append(fig)
  const custom=()=>{
   img.onerror=null;img.onload=null
   img.src=new URL(k+'.svg',base).href;imageLink.href=img.src
   tag.textContent=am?'የማብራሪያ ሥዕል · ለማጉላት ይጫኑ':'Neway illustration · Open to enlarge ↗'
   if(!src&&lesson?.plate)tag.textContent+=' · '+(am?'ገጽ ':'PDF p. ')+lesson.page
  }
  // The bundled readings are text and page anchors. Only reviewed actual image
  // files qualify for the first slot. An unreadable or partial file falls back.
  const primary=lesson?.diagram||ctx.textbookImages?.[k]||
    (ctx.diagram&&(ctx.lesson===lesson||topic(ctx.lesson?.question||ctx.topic,ctx)===k)?ctx.diagram:null)
  const data=typeof primary==='string'?{url:primary}:primary
  if(!data?.url||data.clear===false||data.detailed===false||data.accurate===false||data.blurry===true){custom();return true}
  let url
  try{
   url=new URL(data.url,document.baseURI)
   if(!/^(?:https:|file:|http:)$/.test(url.protocol)||url.origin!==location.origin||
     !/\.(?:png|webp|jpg|jpeg|svg)$/i.test(url.pathname))throw Error()
  }catch{custom();return true}
  const timer=setTimeout(custom,2200)
  img.onerror=()=>{clearTimeout(timer);custom()}
  img.onload=()=>{
   clearTimeout(timer)
   if(!/\.svg$/i.test(url.pathname)&&(!data.clear||!data.detailed||Math.max(img.naturalWidth,img.naturalHeight)<800)){custom();return}
   tag.textContent=am?'የመጽሐፉ ሥዕል':'Textbook diagram · Open to enlarge ↗'
  }
  img.src=imageLink.href=url.href
  return true
 }
 function orbit(q,grade,ctx={}){
  const k=topic(q,ctx)
  if(!k)return
  const p=pages[k],element=document.createElement('div')
  element.className='orbit-guide'
  show(element,k)
  const refs=[{url:p.ref,title:p.publisher},{url:clip(k),title:'Watch a lesson · '+p.title}]
  for(const ref of refs)link(element,ref.url,ref.title+' ↗')
  const young=grade<=5
  const prompt=young&&k==='lungs'?'Air comes down a tube called the windpipe. It splits into two tubes, one for each lung. Smaller branches lead to tiny air sacs. There, oxygen moves into your blood.':p.answer+'\n\n'+p.explanation
  return {element,topic:p.title,explanation:prompt,sources:refs}
 }
 window.NewayPlates={topic,language,avoid,title,matched,show,orbit,clip}
})()

