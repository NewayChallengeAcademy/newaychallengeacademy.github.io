// Shared by the study lab and the element reference cards in Orbit.
  window.NewayAtoms = [
    ["H","Hydrogen",[1],"H has one letter. Hydrogen has one proton."],
    ["He","Helium",[2],"HElium starts with He. Two letters, two protons."],
    ["C","Carbon",[2,4],"A pencil’s dark core is graphite. Think C for carbon."],
    ["N","Nitrogen",[2,5],"N starts nitrogen. Add e and it becomes neon, Ne."],
    ["O","Oxygen",[2,6],"O for oxygen. O₂ means two oxygen atoms in a molecule."],
    ["Ne","Neon",[2,8],"NEon signs light up the first two letters."],
    ["Na","Sodium",[2,8,1],"Na comes from natrium. Find it in NaCl, table salt."],
    ["Mg","Magnesium",[2,8,2],"MaGnesium: take the first two consonants."],
    ["Al","Aluminium",[2,8,3],"ALuminium foil starts with Al. The second letter is a small L."],
    ["Si","Silicon",[2,8,4],"SIlicon chips start with Si. S alone means sulfur."],
    ["P","Phosphorus",[2,8,5],"P for phosphorus in phosphates."],
    ["S","Sulfur",[2,8,6],"S for sulfur. Think of yellow sulfur crystals."],
    ["Cl","Chlorine",[2,8,7],"ChLorine in table salt: NaCl ends with Cl."],
    ["K","Potassium",[2,8,8,1],"Kalium gives potassium its K. P is phosphorus."],
    ["Ca","Calcium",[2,8,8,2],"CAlcium begins with Ca. Think of calcium in bones."],
    ["Fe","Iron",[2,8,14,2],"Fe comes from ferrum. Ferrous means related to iron."],
    ["Cu","Copper",[2,8,18,1],"Cu comes from cuprum. Picture a copper cup."],
    ["Ag","Silver",[2,8,18,18,1],"Ag comes from argentum. Picture a silver medal."],
    ["I","Iodine",[2,8,18,18,7],"I for iodine. Iron uses Fe, so the single I is free."],
    ["Au","Gold",[2,8,18,32,18,1],"Au comes from aurum. Say “Au!” when you spot gold."]
  ];

(() => {
  const atoms = window.NewayAtoms;
  const patterns = [
    ['physics',/\b(projectiles?|gravity|trajectory|launch angle|parabola|free fall|ballistic)\b/i,'Projectile motion'],
    ['biology',/\b(osmosis|membrane transport|hypertonic|isotonic|hypotonic|semipermeable|water potential)\b/i,'Osmosis'],
    ['math',/\b(area|perimeter|rectangle|rectangles)\b/i,'Area and perimeter'],
    ['english',/\b(past tense|simple past|past simple|present tense|verb tenses?|irregular verbs?)\b/i,'English tenses'],
    ['atom',/\b(atom|atoms|atomic|electrons?|protons?|elements?|periodic table)\b/i,'Inside an atom']
  ];
  const number = atom => atom[2].reduce((total,value)=>total+value,0);
  function findAtom(text){
    const q=text.trim().replace(/\baluminum\b/ig,'aluminium').replace(/\bsulphur\b/ig,'sulfur');
    if (/\b(iron (man|age|shirts?|clothes|deficiency)|carbon (tax|footprint|cycle|dioxide|monoxide)|gold (price|medal|rush)|silver medal|hydrogen (peroxide|bond|fuel)|blood iron|lead (a|the|us)|silicon valley)\b/i.test(q)) return;
    const names=atoms.filter(([,name]) => new RegExp('\\b'+name+'\\b','i').test(q));
    if(names.length===1) return names[0];
    return atoms.find(([s])=>new RegExp('^(?:'+s+'|.*(?:symbol|element|atom) (?:for )?'+s+')[?.! ]*$').test(q) && (s!=='I' || /\b(symbol|element|atom)\b/i.test(q)));
  }
  function link(lab,grade,atom) {
    const subject = {atom:"chemistry",math:"mathematics",physics:"physics",biology:"biology",english:"english"}[lab];
    const subjectId = grade<9 && !['math','english'].includes(lab) ? grade<7?'environmental-science':'general-science':subject;
    return '/study.html?book=g'+grade+'-'+subjectId+'&lab='+lab+(atom?'&element='+atom[0]:'')+'#explore';
  }
  window.orbitLabMatch = (query,grade) => {
    const atom=findAtom(query);
    const found=atom ? ['atom',null,atom[1]+' · '+atom[0]] : patterns.find(([,rx])=>rx.test(query));
    if(!found) return;
    const [lab,,title]=found;
    const source={title:'Try the simulation: '+title,url:link(lab,grade,atom)};
    return {source,atom,lab};
  };
  window.orbitElement = (query,grade,atom) => {
    if(!atom || query.length>125 || /\b(difference|compare|boil|conduct|define|use[sd]?|react\w*|bond|isotope|neutrons?|happens|melt|combine|mass|discover\w*|cost|price|how (?:do|does|can|to))\b/i.test(query))return;
    const [symbol,name,shells,cue]=atom;
    const n=number(atom);
    const singular=n===1;
    const basic=name+' uses the symbol '+symbol+'. Its atomic number is '+n+', so it has '+n+' proton'+(singular?'':'s')+' in its nucleus.';
    const charge='A neutral atom has '+n+' electron'+(singular?'':'s')+' because the positive and negative charges balance.';
    const outer=grade>=7?'\n\nElectrons per shell, from inside out: '+shells.join(' → ')+'. '+(n===2?'The first shell is full with two electrons.':'The outer shell holds '+shells.at(-1)+' electron'+(shells.at(-1)===1?'':'s')+'.'):'';
    return {tool:'Element guide · Grade '+grade,answer:basic+' '+charge+outer+'\n\nMemory cue: '+cue,sources:[
      {title:'Royal Society of Chemistry · '+name,url:'https://periodic-table.rsc.org/element/'+n+'/'+name.toLowerCase()}]};
  };
  window.orbitAtomCard=(symbol)=>{
    const atom=atoms.find(a=>a[0]===symbol);
    if(!atom)return;
    const [s,name,shells,cue]=atom;
    const n=number(atom);
    const card=document.createElement('div');
    card.className='orbit-atom-card';
    const orbit=(count,i)=>{
      const radius=24+(i+1)*(48/shells.length);
      return '<circle r="'+radius+'" fill="none" stroke="#b4bed9"/>'+
        Array.from({length:count},(_,j)=>{
          const angle=2*Math.PI*j/count+i*.72;
          return '<circle cx="'+(radius*Math.cos(angle))+'" cy="'+(radius*Math.sin(angle))+'" r="'+(count>18?2.4:3.5)+'" fill="#2952bc"/>';
        }).join('');
    };
    card.innerHTML='<svg viewBox="-80 -80 160 160" aria-label="'+name+' atom with '+n+' electrons" role="img">'+
      shells.map(orbit).join('')+'<circle r="24" fill="#11624f"/><text text-anchor="middle" y="7" font-size="19" font-weight="800" fill="white">'+s+'</text></svg>';
    const details=document.createElement('details');
    const summary=document.createElement('summary');summary.textContent='Recall: how many protons?';
    details.append(summary,document.createTextNode(n+' · '+cue));
    card.append(details);
    return card;
  };
})();

// Readers review the public topic before looking it up. No automatic search.
window.orbitReference = function(query){
  const form=document.createElement('form');
  form.action="https://www.google.com/search";
  form.method="get"; form.target="_blank"; form.rel="noopener noreferrer";
  form.style="display:grid;gap:8px;margin-top:12px";
  form.innerHTML='<label>Search topic<input type="search" name="q" required maxlength="160" autocomplete="off" style="display:block;width:100%;padding:10px;border-radius:9px;border:1px solid #7185ac;background:white;color:#102042" placeholder="Enter a public topic"></label><input type="hidden" name="safe" value="active"><small>Only the text above goes to Google when you press Search. Internet required.</small><button type="submit" style="border:none;padding:10px;background:#2452ce;color:white;border-radius:10px">Search Google ↗</button>';
  const field=form.querySelector("input");
  const privateText=/@|https?:|\d[\d ()+-]{6,}\d|\b(?:my name|my address|password|phone number|i live|my email)\b/i;
  if(!privateText.test(query)&&query.length<=160)field.value=query.trim();
  field.oninput=()=>field.setCustomValidity("");
  form.onsubmit=e=>{
    if(privateText.test(field.value)||!field.value.trim()){
      e.preventDefault();field.setCustomValidity("Enter a topic without private details.");field.reportValidity();
    }
  };
  return form;
};
