// External destinations only. Render using plain anchors with target="_blank" and rel="noopener noreferrer".
(() => {
  'use strict';
  const link = (title, url, description) => ({title, url, description});
  const phet = (title, slug, note) => link('PhET · ' + title, 'https://phet.colorado.edu/en/simulations/' + slug, note);
  const places = link('Ethiopia · UNESCO', 'https://whc.unesco.org/en/statesparties/et', 'Locate Ethiopian heritage sites and discover their histories.');
  const atlas = link('National Geographic MapMaker', 'https://education.nationalgeographic.org/resource/mapmaker/', 'Compare maps of landforms, people and places.');
  const stories = (lang, name, text) => link('Storybooks · ' + name, 'https://global-asp.github.io/storybooks-minnesota/stories/' + lang + '/', text);
  const tales = link('Ethiopian Folktales', 'https://ethiopianfolktales.com/', 'Read stories collected across Ethiopia and compare the storytellers’ voices.');
  const atoms = phet('Build an Atom', 'build-an-atom', 'Move particles to see how an atom’s identity and charge change.');
  const forces = phet('Forces and Motion', 'forces-and-motion-basics', 'Try different pushes and see how friction changes motion.');
  const skills = link('LearnFree', 'https://www.learnfree.org/', 'Follow short practical lessons on computers and workplace skills.');
  const directory = {
    'Afaan Oromoo': [
      stories('om', 'Afaan Oromoo', 'Dubbisa shaakaluuf seenaa gabaabaa filadhu.'),
      link('Oromia · Ethiopian Folktales', 'https://ethiopianfolktales.com/regions/oromia/', 'Read a translated tale and retell it in Afaan Oromoo.')
    ],
    'Amharic': [
      stories('am','አማርኛ','አጫጭር ታሪኮችን በማንበብ አዳዲስ ቃላትን ተማር።'),
      link('የኢትዮጵያ ተረቶች', 'https://ethiopianfolktales.com/regions/amhara/', 'ተረት አዳምጥ። ዋናውን ሐሳብ በራስህ ቃል ግለጽ።')
    ],
    'English': [
      link('Cambridge Dictionary','https://dictionary.cambridge.org/dictionary/english/', 'Hear a word, read its meaning and see it in a sentence.'),
      tales
    ],
    'Environmental Science': [
      link('NASA Kids Science', 'https://science.nasa.gov/kids/', 'በስዕሎችና በእንቅስቃሴዎች ስለ ምድርና ሕዋ ተማር። ይዘቱ በእንግሊዝኛ ነው።'),
      link('EPA · Environment', 'https://www.epa.gov/students', 'ስለ ውሃ፣ አየርና አካባቢ ጥበቃ በእንግሊዝኛ አንብብ።')
    ],
    'Health and Physical Education': [
      link('Olympic Museum · Fair play', 'https://stillmed.olympics.com/media/Document%20Library/Museum/Visit/TOM-Schools/Teaching-Resources/2019/Fair-play-and-the-Olympic-values/TOM-Fair-play-et-valeurs-olympiques-EN.pdf', 'Use sports examples to discuss fairness and respect. PDF.'),
      link('CDC · Clean hands','https://www.cdc.gov/clean-hands/about/index.html','Review the steps of handwashing and why they matter.')
    ],
    'Mathematics': [
      link('Khan Academy · Mathematics', 'https://www.khanacademy.org/math', 'Review a worked example and practise a related problem.'),
      phet('Area Builder', 'area-builder', 'Build shapes with equal area and compare their perimeters.')
    ],
    'Performing and Visual Arts': [
      link('Chrome Music Lab','https://musiclab.chromeexperiments.com/', 'Build a melody and hear how rhythm changes it.'),
      link('The Met · MetKids','https://archived.metmuseum.org/art/online-features/metkids/', 'Explore artworks by time and place in a museum archive.')
    ],
    'Career and Technical Education': [
      skills,link('My Next Move','https://www.mynextmove.org/', 'Explore careers and their everyday tasks using US examples.')
    ],
    'Citizenship Education': [
      link('UNICEF · Children’s rights','https://www.unicef.org/child-rights-convention/convention-text-childrens-version', 'Read the rights of children in student-friendly language.'),
      link('UNICEF Ethiopia', 'https://www.unicef.org/ethiopia/about-unicef','See how children’s rights connect to local projects.')
    ],
    'General Science': [forces,atoms],
    'Information Technology': [
      link('Scratch · Project ideas','https://scratch.mit.edu/ideas','Try block coding with an animated story or a music project.'),
      skills,link('Code.org', 'https://code.org/en-US/students', 'Explore computer science lessons by your experience level.')
    ],
    'Social Studies': [places,atlas,tales],
    'Biology': [
      link('Khan Academy · Biology','https://www.khanacademy.org/science/biology','Study cells, heredity and ecosystems with worked examples.'),
      phet('Natural Selection','natural-selection','Compare how inherited traits spread under different conditions.')
    ],
    'Chemistry': [link('Royal Society of Chemistry', 'https://periodic-table.rsc.org/', 'Explore the properties and uses of each element.'),atoms,
      phet('Balancing Equations','balancing-chemical-equations','Match the number of atoms on each side of an equation.')],
    'Economics': [
      link('Khan Academy · Economics','https://www.khanacademy.org/economics-finance-domain','Explore scarcity, incentives and the graphs of supply and demand.'),
      link('CORE Econ','https://www.core-econ.org/', 'Connect economic models with real data and open textbooks.')
    ],
    'Geography': [atlas, link('World Geography Games','https://world-geography-games.com/', 'Practise locating African countries, rivers and mountain ranges.'),places],
    'History': [places,link('World History Encyclopedia','https://www.worldhistory.org/', 'Trace a historical event through articles, maps and timelines.')],
    'Physics': [forces,link('The Physics Classroom · Projectile motion','https://www.physicsclassroom.com/Physics-Video-Tutorial/Vectors-and-Projectiles/Projectile-Motion-Characteristics', 'Watch how the horizontal and vertical parts of a projectile’s motion fit together.')],
    'Agriculture': [
      link('FAO · Soil data','https://www.fao.org/global-soil-partnership/soil-data/en','Explore the maps and measurements used to compare soils.'),
      link('FAOSTAT','https://www.fao.org/faostat/en/','Select Ethiopia to compare crop yields across years.')
    ]
  };
  window.fieldLinks = (subject,grade) => {
    const result = Object.hasOwn(directory,subject) ? [...directory[subject]] : [];
    if (subject==='English') result.unshift(Number(grade)<7
      ? link('British Council · LearnEnglish Kids', 'https://learnenglishkids.britishcouncil.org/','Practise English through songs, stories and games.')
      : link('British Council · Reading skills', 'https://learnenglishteens.britishcouncil.org/exams/reading-exams/how-read-text','Learn to skim for meaning and scan for details.'));
    if(subject==='Mathematics' && Number(grade)===5) result.reverse();
    result.push(link('Ethiopia · Ministry of Education','https://moe.gov.et/resources/digital-library-e-learning?lang=en','Browse Ethiopian digital library and e-learning resources.'));
    return result.map(row=>({...row}));
  };
  window.fieldVideo = (subject,topicTitle='') => {
    let id;
    if(subject==='Mathematics'){
      if(/ስፋት|ሬክታን?ግል/.test(topicTitle)) id='A4M4AHh1AOg';
      else if(/\b(area|perimeter|rectangles?)\b/i.test(topicTitle)) id='ZMEaXHlfLac';
    }
    if(subject==='Amharic'&&/ግስ|ግሶች|\bverbs?\b/i.test(topicTitle)) id='jSDmH_enQJg';
    if(subject==='Environmental Science'&&/የከተማችንን? (መገኛ|አቀማመጥ)/.test(topicTitle)) id='jy_4Whnm8Cg';
    return id ? 'https://www.youtube.com/watch?v='+id : null;
  };
})();
