// Orbit's subject shelf. Never turn the student's text into a URL.
// Each entry is a learning activity, separate from the sources of an answer.
(() => {
  'use strict';
  const link=(title,url)=>Object.freeze({title,url});
  const phet=(name,id)=>link('PhET · '+name,'https://phet.colorado.edu/en/simulations/'+id);
  const bio=(name,id)=>link('OpenStax · '+name,'https://openstax.org/books/biology-2e/pages/'+id);
  const forces=phet('Forces and motion','forces-and-motion-basics');
  const gravity=phet('Gravity Force Lab','gravity-force-lab-basics');
  const circuit=phet('Build a circuit','circuit-construction-kit-dc');
  const energy=phet('Energy Skate Park','energy-skate-park');
  const waves=phet('Wave on a string','wave-on-a-string');
  const springs=phet('Masses and springs','masses-and-springs-basics');
  const atom=phet('Build an atom','build-an-atom');
  const balance=phet('Balance equations','balancing-chemical-equations');
  const acid=phet('Explore pH','ph-scale-basics');
  const periodic=link('Royal Society of Chemistry · Periodic table','https://periodic-table.rsc.org/');
  const graph=phet('Graphing lines','graphing-lines');
  const equality=phet('Explore equations','equality-explorer');
  const area=phet('Build a shape','area-builder');
  const fractions=phet('Match fractions','fraction-matcher');
  const numberLine=phet('Number line','number-line-integers');
  const visualMath=link('Math Learning Center · Visual models','https://www.mathlearningcenter.org/apps');
  const geometry=link('GeoGebra · Draw and measure','https://www.geogebra.org/geometry');
  const plot=link('Desmos · Plot your function','https://www.desmos.com/calculator');
  const arithmetic=link('GeoGebra · Check a calculation','https://www.geogebra.org/calculator');
  const cells=bio('Cell structures','4-3-eukaryotic-cells');
  const plant=bio('Photosynthesis','8-1-overview-of-photosynthesis');
  const breathing=bio('Gas exchange','39-1-systems-of-gas-exchange');
  const traits=phet('Natural selection','natural-selection');
  const earth=link('NASA · Earth and weather','https://spaceplace.nasa.gov/menu/earth/');
  const water=link('NASA · Water on Earth','https://spaceplace.nasa.gov/water/en/');
  const climate=phet('Greenhouse effect','greenhouse-effect');
  const map=link('Google Earth · Explore a map','https://earth.google.com/web/');
  const aksum=link('UNESCO · Explore Aksum','https://whc.unesco.org/en/list/15/');
  const park=link('UNESCO · Simien National Park','https://whc.unesco.org/en/list/9/');
  const code=link('micro:bit · Build a project','https://microbit.org/projects/make-it-code-it/');
  const stories=(tag,title,path='')=>link('Storybooks Canada · '+title,'https://www.storybookscanada.ca/stories/'+tag+'/'+path);
  const juniorEnglish=[
    link('British Council · Grammar games','https://learnenglishkids.britishcouncil.org/grammar-vocabulary/grammar-practice'),
    link('British Council · Short stories','https://learnenglishkids.britishcouncil.org/listen-watch/short-stories')
  ];
  const subjects={
    'Afaan Oromoo':[stories('om','Seenaawwan Afaan Oromoo'),stories('om','Namicha baayyee dheeraa','0001/')],
    Amharic:[stories('am','ታሪኮች በአማርኛ'),stories('am','በጣም ረጅም ሰውዬ','0001/')],
    English:[
      link('British Council · Grammar','https://learnenglishteens.britishcouncil.org/grammar'),
      link('British Council · Reading','https://learnenglishteens.britishcouncil.org/skills/reading')
    ],
    'Environmental Science':[earth,water],
    'Health and Physical Education':[
      link('NHS · Active games','https://www.nhs.uk/healthier-families/activities/'),
      link('CDC · Handwashing','https://www.cdc.gov/clean-hands/about/index.html')
    ],
    Mathematics:[equality,plot],
    'Performing and Visual Arts':[
      link('National Gallery of Art · Art games','https://www.nga.gov/fun-and-games'),
      link('Chrome Music Lab · Make a melody','https://musiclab.chromeexperiments.com/')
    ],
    'Career and Technical Education':[code,link('My Next Move · Explore careers','https://www.mynextmove.org/')],
    'Citizenship Education':[
      link('UNICEF · Children’s rights','https://www.unicef.org/child-rights-convention/convention-text-childrens-version'),
      link('UNICEF · Projects in Ethiopia','https://www.unicef.org/ethiopia/about-unicef')
    ],
    'General Science':[forces,atom],
    'Information Technology':[link('Scratch · Create a project','https://scratch.mit.edu/ideas'),code],
    'Social Studies':[map,aksum],
    Biology:[cells,traits],
    Chemistry:[balance,periodic,atom],
    Economics:[
      link('CORE Econ · Interactive economics','https://www.core-econ.org/'),
      link('OpenStax · Supply and demand','https://openstax.org/books/principles-economics-3e/pages/3-introduction-to-demand-and-supply')
    ],
    Geography:[map,park],
    History:[aksum,link('World History Encyclopedia · Timelines and maps','https://www.worldhistory.org/')],
    Physics:[forces,energy],
    Agriculture:[
      link('FAO · Soil activities','https://www.fao.org/yunga/activities/challenge-badges/soils-challenge-badge/en'),
      link('FAOSTAT · Compare crops and yields','https://www.fao.org/faostat/en/')
    ]
  };
  // Match multi-word subject labels before more general words like "science".
  const aliases=[
    ['Afaan Oromoo',/\b(?:afaa?n\s+oromoo?|oromoo?)\b|ኦሮምኛ/i],
    ['Amharic',/\bamharic\b|አማርኛ|ሰዋስው/i],
    ['Environmental Science',/\b(?:environmental science|environmental studies|our environment)\b|አካባቢ ሳይንስ/i],
    ['Health and Physical Education',/\b(?:hpe|physical education|handwashing|sportsmanship)\b/i],
    ['Performing and Visual Arts',/\b(?:pva|visual arts?|performing arts?|music|rhythm|painting|sculpture|drawing)\b/i],
    ['Career and Technical Education',/\b(?:cte|career and technical education|vocational education|careers?)\b/i],
    ['Citizenship Education',/\b(?:civics|citizenship|democracy|child(?:ren(?:’s|'s)?)? rights|moral education)\b/i],
    ['Information Technology',/\b(?:ict|information technology|computers?|programming|algorithms?|coding|binary numbers?)\b/i],['Information Technology',/\bIT\b/],
    ['Social Studies',/\bsocial (?:studies|science)\b/i],
    ['English',/\b(?:english|grammar|nouns?|pronouns?|verbs?|adverbs?|punctuation|adjectives?|passive voice|active voice|tenses?|vocabulary)\b/i],
    ['Mathematics',/\b(?:mathematics|maths?|arithmetic|algebra|geometry|calculus|fractions?|circumference|radius|diameter|quadratics?|percentages?|pythagoras|statistics|mean and median|slope of a line|integers?)\b|ሒሳብ|ሂሳብ/i],
    ['Physics',/\bphysics\b|ፊዚክስ/i],
    ['Chemistry',/\bchemistry\b|ኬሚስትሪ/i],
    ['Biology',/\bbiology\b|ባዮሎጂ/i],
    ['Economics',/\b(?:economics|economy|scarcity|inflation|competition|markets?|comparative advantage|opportunity cost|supply and demand|elasticity|oligopoly|taxation|income inequality|gdp|gini coefficient|lorenz curve)\b/i],
    ['Geography',/\b(?:geography|latitude|longitude|rivers?|continents?|mountains?|volcano(?:es)?|earthquakes?|climate|map scale|capital (?:city )?of)\b/i],
    ['History',/\b(?:history|historical|adwa|aksum|axum|ancient|civilization|world war|paleolithic|industrial revolution)\b/i],
    ['Agriculture',/\b(?:agriculture|farming|farmers?|crops?|irrigation|fertilizer|crop rotation|soil types?)\b/i],
    ['General Science',/\bgeneral science\b/i]
  ];
  const topicLinks=[
    [/\b(?:electri(?:c|city|cal)|ohm(?:'s|’s)?|resistors?|circuits?|voltage|current flow)\b/i,'Physics',circuit],
    [/\b(?:gravity|gravitational|free fall|orbits?)\b/i,'Physics',gravity],
    [/\b(?:mass and springs?|springs?|hooke['’]s)\b/i,'Physics',springs],
    [/\b(?:waves?|wavelength|amplitude|frequency)\b/i,'Physics',waves],
    [/\b(?:kinetic|potential energy|conservation of energy|mechanical energy)\b/i,'Physics',energy],
    [/\b(?:forces?|friction|acceleration|newton|velocity|momentum|motion)\b/i,'Physics',forces],
    [/\b(?:acids?|bases?|alkali|alkaline|ph scale|ph values?|neutralization)\b|\bpH\b/i,'Chemistry',acid],
    [/\b(?:chemical equations?|balanc(?:e|ing) (?:an? |the )?(?:chemical )?equations?|chemical reactions?|conservation of mass)\b/i,'Chemistry',balance],
    [/\b(?:atoms?|isotopes?|ions?|protons?|neutrons?|electrons?|atomic structure)\b/i,'Chemistry',atom],
    [/\b(?:periodic table|elements?|atomic number)\b/i,'Chemistry',periodic],
    [/\b(?:photosynthesis|chlorophy(?:ll|l)|chloroplasts?)\b/i,'Biology',plant],
    [/\b(?:cells?|mitochondria|organelles?|cell membranes?)\b/i,'Biology',cells],
    [/\b(?:lungs?|gas exchange|breathing|respiratory system)\b/i,'Biology',breathing],
    [/\b(?:evolution|selection pressure|genetics|adaptation|natural selection)\b/i,'Biology',traits],
    [/\b(?:climate change|global warming|greenhouse effect)\b/i,'Geography',climate],
    [/\b(?:earth|weather|water cycle|evaporation|condensation)\b/i,'Environmental Science',earth],
    [/\b(?:fractions?|halves|thirds|numerator|denominator)\b|\d\s*\/\s*\d/i,'Mathematics',fractions],
    [/\b(?:circles?|radius|diameter|circumference|pythagoras|angles?|triangles?|geometry)\b/i,'Mathematics',geometry],
    [/\b(?:perimeter|area|rectangles?)\b/i,'Mathematics',area],
    [/\b(?:graphing lines|linear graphs?|slope|intercept)\b/i,'Mathematics',graph],
    [/\b(?:functions?|quadratics?|graphs?|derivatives?|integrals?|calculus)\b|[a-z][²³]|[a-z]\^\d/i,'Mathematics',plot],
    [/\b(?:algebra|equations?|inequalities)\b|[a-z]\s*[+-].*=|=/i,'Mathematics',equality],
    [/\b(?:integers?|negative numbers?)\b/i,'Mathematics',numberLine],
    [/\b(?:supply|demand|equilibrium price)\b/i,'Economics',subjects.Economics[1]],
    [/\b(?:clean hands|handwashing)\b/i,'Health and Physical Education',subjects['Health and Physical Education'][1]],
    [/\b(?:music|rhythm|melody|solfeggio)\b/i,'Performing and Visual Arts',subjects['Performing and Visual Arts'][1]]
  ];
  function match(query,context={},reply={}){
    const topic=(query+' '+(reply.lessonRef?.topic||reply.guide?.topic||'')).trim();
    const type=(reply.tool||'').toLowerCase();
    const named=aliases.find(([,pattern])=>pattern.test(topic))?.[0];
    const selected=Object.hasOwn(subjects,context.subject)?context.subject:null;
    const calculated=type.includes('calculator')||type.includes('worked example');
    const skill=topicLinks.find(([pattern,subject])=>pattern.test(topic)&&(!calculated||subject==='Mathematics'));
    let subject=calculated?'Mathematics':type.includes('grammar')?'English':named||skill?.[1]||selected;
    if(!subject&&/ቃላት|ሰዋስው|ስም|ግስ|አረፍተ ነገር/u.test(topic))subject='Amharic';
    if(!subject&&(reply.lang==='om'||/\b(?:maqaa|gochima)\b/i.test(topic)))subject='Afaan Oromoo';
    if(!subject&&/\bscience\b/i.test(topic))subject='General Science';
    if(!subject)return;
    const primary=Number(context.grade)>0&&Number(context.grade)<7;
    let links=subjects[subject];
    if(subject==='English'&&primary)links=juniorEnglish;
    if(subject==='Mathematics'){
      if(primary)links=[visualMath,fractions];
      else if(calculated&&!skill)links=[arithmetic,numberLine];
    }
    if(skill && (skill[1]===subject || (subject==='General Science'&&['Biology','Chemistry','Physics'].includes(skill[1]))))links=[skill[2],...links];
    if(subject==='Biology'&&/photosynthesis/i.test(topic))links=[plant,cells];
    if(subject==='History'&&!/axum|aksum/i.test(topic))links=[...links].reverse();
    return {subject,links:[...new Set(links)]};
  }
  const wantsResources=q=>/\b(?:websites?|web sites?|sites?|simulations?|virtual labs?|interactive labs?|learning resources?|study resources?|study tools?|study links?|resources? for|links? (?:for|to))\b|ድረ ?ገጽ|ማስፈንጠሪያ|\bmarsariitii\b/i.test(q)
    && !/\b(?:build|create|program|design|code|debug|meaning of|define|translate|grammar check|proofread|edit|spell)\b|https?:|www\./i.test(q);
  function lesson(query,context={},spoken=false){
    if(typeof query!=='string'||!query.trim())return;
    if(wantsResources(query)||Object.keys(subjects).some(s=>s.toLowerCase()===query.trim().toLowerCase())){
      const result=match(query,context);
      if(!result)return;
      const {subject,links}=result;
      const am=subject==='Amharic'||subject==='Environmental Science'||/[ሀ-ፚ]/u.test(query);
      const om=subject==='Afaan Oromoo';
      const answer=am?(subject==='Environmental Science'?'ስለ ምድርና ውሃ በስዕሎች ለመማር ከታች ያሉትን ድረ ገጾች ክፈት። ይዘቱ በእንግሊዝኛ ነው።':'ከታች ካሉት ድረ ገጾች አንዱን ክፈት። የተማርከውን በራስህ ቃል ግለጽ።'):
        om?'Marsariitii armaan gadii keessaa tokko bani. Seenaa gabaabaa dubbisiitii yaada isaa jecha keetiin ibsi.':
        links[0].title.startsWith('PhET')?'Open the simulation. Predict what will happen, change one setting and compare the result with your prediction.':
        'Try '+links[0].title.split(' · ')[0]+' first. Look for an example you can explain in your own words.';
      if(spoken)return {tool:'Study tools',answer:'Try '+links[0].title.replace(' · ', ', ')+'. I can show you the link in text chat.'};
      return {tool:subject+' · Study tools',answer,sources:links.slice(0,2).map(row=>({...row}))};
    }
    const worked=window.orbitCalculate?.(query,{spoken});
    if(worked)return {tool:'Calculator · Worked example',answer:worked};
  }
  function addLinks(question,context,reply){
    if(!reply?.answer||reply.tool?.endsWith('Study tools'))return;
    const result=match(question,context,reply);
    if(!result)return;
    if(!result.subject || /^(?:hi|hey|hello|good (?:morning|evening|night|afternoon)|thanks?|thank you|who are you|what time is it|what is your name|bye|goodbye)[.!? ]*$/i.test(question.trim()))return;
    const urls=new Set((reply.sources||[]).map(s=>s?.url));
    const row=result.links.find(x=>!urls.has(x.url));
    if(!row)return;
    reply.sources=[...(reply.sources||[]), {...row}];
  }
  window.orbitLesson=lesson;
  window.orbitStudyLinks=addLinks;
})();
