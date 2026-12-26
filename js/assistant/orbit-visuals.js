// Local illustrations of the concepts in the linked lessons. No remote media or student input in markup.
(() => {
  "use strict";
  const blue = "#2963c8", ink = "#193251", green = "#158161", red = "#c63552";
  const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const line = (d,c=ink,w=2,f="none") => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
  const label = (x,y,t,a="middle",c=ink,s=14) =>
    `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" font-size="${s}">${t}</text>`;
  const arrow = (x,y,angle,c=blue) =>
    `<path transform="translate(${x} ${y}) rotate(${angle})" d="M-8-5L1 0L-8 5Z" fill="${c}"/>`;
  const cloud = (x,y,c) =>
    `<path transform="translate(${x} ${y})" fill="${c}" d="M-33 0a12 12 0 0 1 0-24a19 19 0 0 1 36-4a15 15 0 0 1 26 8a10 10 0 0 1 0 20Z"/>`;
  const biology = "https://pressbooks-dev.oer.hawaii.edu/biology/chapter/";
  const natGeo = "https://education.nationalgeographic.org/resource/";
  const topics = [
    {
      match: /\b(lungs?|breathing|breathe|respiratory system|alveoli|alveolus|diaphragm|trachea|bronchi|somba\w*|sirna hargansuu)\b|ሳንባ|የመተንፈሻ|አተነፋፈስ/i,
      title: "How lungs work",
      ref: ["NIH · How the lungs work", "https://www.nhlbi.nih.gov/health/lungs/breathing-benefits"],
      video: ["How do lungs work?", "TED-Ed", "8NUxvJS-_0k"],
      text: [
        "Take a breath in. Air travels down your windpipe and into your lungs. Tiny air sacs pass oxygen to your blood. When you breathe out, you get rid of carbon dioxide.",
        "The diaphragm is a muscle below your lungs. When it moves down, your chest has more room and air flows in. Air moves down the windpipe and through branching tubes to tiny sacs called alveoli. Oxygen enters your blood there, and carbon dioxide moves into the sacs to be breathed out.",
        "During inhalation, the diaphragm contracts and moves down. Chest volume increases, pressure inside the lungs falls and air enters through the trachea and bronchi. In the alveoli, oxygen diffuses into nearby capillaries and binds to hemoglobin. Carbon dioxide diffuses the other way and leaves when you exhale."
      ],
      alt: "The windpipe divides into branching tubes in both lungs. Air sacs sit at the branch tips. The diaphragm curves beneath both lungs.",
      art: line("M151 54C142 24 103 66 95 105S94 154 119 146L147 135Q153 131 151 109Z M169 54C178 24 216 66 225 105S226 154 201 146L184 138Q179 112 169 111Z","#cb5673",2,"#ffb0b8")
        + line("M160 18V69L126 95M160 69L194 95","#417aac",13)
        + line("M160 18V69L126 95M160 69L194 95","#bce8fb",8)
        + line("M155 25h10M155 34h10M155 43h10M155 52h10M155 61h10","#6297c1")
        + line("M126 95l-14 13m14-13v22m0-8 10 10m-10-32-10-14M194 95l13 13m-13-13v22m0-8-10 10m10-32 10-14","#427ead",4)
        + [[114,108],[109,112],[116,115],[126,119],[203,108],[210,112],[205,116],[194,119],[185,120]].map(([x,y])=>dot(x,y,4,"#aa3452")).join("")
        + line("M87 162Q159 127 233 162",green,8)
        + line("M86 26H150M77 96H80L110 108M180 78L232 50H239M235 127H245L210 114M207 181L194 157",ink,1.4)
        + label(10,30,"Windpipe","start") + label(10,100,"Air sacs","start")
        + label(245,54,"Bronchi","start") + label(250,131,"Lung","start") + label(198,185,"Diaphragm","end",green)
    },
    {
      match: /\b(volcano(?:es|s)?|volcanic|eruptions?|magma|lava|volkaanoo\w*|gaara ibiddaa)\b|እሳተ\s*ገሞራ|ገሞራ|ላቫ/i,
      title: "Inside a volcano",
      ref: ["British Geological Survey", "https://www.bgs.ac.uk/discovering-geology/earth-hazards/volcanoes/how-volcanoes-form/"],
      video: ["Volcanoes 101", "National Geographic", "VNGUdObDoLk"],
      text: [
        "A volcano is an opening in Earth’s surface. Hot melted rock below the ground is called magma. When it comes out of the volcano, we call it lava. As lava cools, it becomes solid rock.",
        "Magma can rise through cracks in rock because it is often less dense than the rock around it. Expanding gas bubbles help push it up through a vent. At the surface, the magma becomes lava. Runny lava can spread far and build a broad, gently sloping volcano.",
        "Buoyancy and expanding gases drive magma toward the surface. How easily gases escape helps determine the eruption style. In viscous magma, trapped gas can build pressure and cause an explosive eruption. More fluid basaltic lava can spread in long flows and build a shield volcano."
      ],
      alt: "A cutaway shows magma below ground rising through a passage to a vent. Gas escapes above the vent and lava flows down the slope.",
      art: cloud(159,49,"#a9bbcd") + cloud(174,42,"#c6d4e0")
        + line("M0 135H45Q107 111 138 67H180Q223 117 275 135H320V200H0Z","none",0,"#56617b")
        + line("M0 145H57L151 92M320 145H268L167 92M0 157H61L151 119M320 157H260L167 119","#8894ad",5)
        + line("M120 170Q126 154 149 159L153 69H166L172 155Q207 154 204 172Q202 186 165 181Q118 192 120 170Z","#f25b31",5,"#ffad43")
        + line("M149 70Q170 65 181 70L202 94L211 94L217 106L243 118","#f04f29",10)
        + line("M149 70Q170 65 181 70L202 94L211 94L217 106L243 118","#ffc643",4)
        + line("M160 143V109M152 63L145 51M161 60V48M170 60L178 52","#ffefc5",3) + arrow(160,103,-90,"#fff")
        + line("M82 26H119M52 65H138M254 79H233L213 97",ink,1.5)
        + label(8,30,"Ash &amp; gas","start",ink,13) + label(10,69,"Vent","start") + label(261,83,"Lava","start")
        + label(15,179,"Magma","start","#fff") + line("M76 174L130 170","#fff",1.5)
    },
    {
      match: /\b(photosynthesi[sz]\w*|photosynthetic|chlorophyll|how (?:do )?plants? make (?:their )?(?:own )?food|footoosintees\w*)\b|ፎቶሲንተሲስ|ፎቶሲንተስስ|ብርሃን አስተፃምሮ/i,
      title: "Photosynthesis in a leaf",
      ref: ["National Geographic · Photosynthesis", natGeo+"photosynthesis-infographic/"],
      video: ["Photosynthesis", "Amoeba Sisters", "CMiPYHNNg28"],
      text: [
        "Plants make their own food. A green leaf uses sunlight to turn water and a gas from the air called carbon dioxide into sugar. The leaf also releases oxygen.",
        "Roots take up water, and carbon dioxide enters through tiny openings in leaves. Chlorophyll absorbs light. The plant uses that energy to make sugars, which store energy for growth. Oxygen goes back into the air.",
        "Photosynthesis converts light energy into chemical energy. In chloroplasts, light reactions split water, releasing oxygen and producing ATP and NADPH. The Calvin cycle uses ATP and NADPH to make sugar precursors from carbon dioxide. A simplified net equation is 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂."
      ],
      alt: "Sunlight, water and carbon dioxide enter a green plant. The plant makes sugar and releases oxygen.",
      art: dot(45,36,19,"#ffbf37") + line("M68 47L111 71M73 36L120 60M61 58L100 81","#f1a71e",3)
        + line("M159 159V94M158 124L198 107",green,6)
        + line("M160 105Q103 120 89 54Q154 52 160 105ZM163 124Q162 81 227 80Q215 123 163 124Z",green,2,"#49bf80")
        + line("M102 65L158 103M167 122L215 89M124 80L122 68M141 91H120M191 105H205","#c0f3ad",3)
        + line("M111 158H209M159 158L137 179M159 158L178 180M159 158V184","#aa7956",4)
        + line("M87 169H127M85 114L110 97M195 85L226 47",blue,2.5)
        + arrow(131,169,0)+arrow(114,94,-36)+arrow(230,42,-51)
        + label(79,26,"Sunlight","start") + label(12,107,"Carbon","start") + label(12,124,"dioxide","start")
        + label(236,36,"Oxygen","start",blue)+label(20,174,"Water","start",blue)
        + line("M230 139H209L194 117",green,1.5)+label(238,144,"Sugar","start",green)
    },
    {
      match: /\b(water cycle|hydrolog(?:ic|ical) cycle|evaporation|condensation|precipitation cycle|marsaa bishaan\w*)\b|የውሃ ዑደት|የውኃ ዑደት/i,
      title: "The water cycle",
      ref: ["USGS · Water cycle diagram", "https://water.usgs.gov/edu/watercycle-kids-beg.html"],
      video: ["The Water Cycle!", "National Science Foundation", "46NNUXgP55k"],
      text: [
        "Sunlight warms water. Some of it turns into invisible water vapor and rises. As the vapor cools, tiny drops can form clouds. Water falls as rain or snow and can flow back to a lake or ocean.",
        "Evaporation changes liquid water into vapor. As moist air rises and cools, condensation forms cloud droplets. When drops or ice crystals grow heavy enough, they fall as precipitation. Water then flows downhill as runoff or soaks into the ground.",
        "Solar energy drives evaporation and plant transpiration. Rising air expands and cools, allowing vapor to condense. Precipitation returns water to Earth, where gravity drives surface runoff and groundwater flow. Snow, soil, aquifers and oceans can store that water for very different lengths of time."
      ],
      alt: "Water evaporates from the sea, condenses in clouds and falls as precipitation. Runoff returns water to the sea.",
      art: dot(39,40,20,"#ffbf37") + cloud(157,68,"#a9cde8") + cloud(210,64,"#c4dced")
        + line("M0 155Q83 142 133 158L260 105L320 123V200H0Z","none",0,"#71c99c")
        + line("M0 149Q34 155 68 150T151 154Q149 169 198 200H0Z","none",0,"#64b4ef")
        + line("M236 124Q213 145 182 140T142 158","#64b4ef",10)
        + line("M62 138Q38 107 58 86M83 140Q68 120 82 91M101 64L117 55M247 123L166 150",blue,2.5)
        + arrow(60,82,-59) + arrow(84,87,-66) + arrow(120,53,-28) + arrow(163,151,159)
        + line("M159 77l-9 24M175 77l-9 24M191 77l-9 24M207 77l-9 24M223 77l-9 24",blue,3)
        + label(12,76,"Evaporation","start") + label(176,20,"Condensation") + label(311,115,"Precipitation","end",ink,13)
        + label(255,161,"Runoff") + label(47,181,"Sea")
    },
    {
      match: /\b(solar system|planets?|mercury planet|jupiter|saturn|neptune|uranus|mars|venus|sirna aduu|pilaaneet\w*)\b|ሥርዓተ ፀሐይ|የፀሐይ ስርዓት|ፕላኔት/i,
      title: "Planets in order from the Sun",
      ref: ["NASA · About the planets", "https://science.nasa.gov/solar-system/planets/"],
      video: ["Solar System 101", "National Geographic", "libKVRa01L8"],
      text: [
        "The Sun is a star. Eight planets travel around it, including Earth. Mercury is the closest planet to the Sun, Earth is third and Neptune is farthest away.",
        "Starting at the Sun, the four rocky planets are Mercury, Venus, Earth and Mars. Next come four giant planets: Jupiter, Saturn, Uranus and Neptune. Gravity keeps each planet in orbit around the Sun.",
        "The inner planets have solid, rocky surfaces. The asteroid belt lies between Mars and Jupiter. Beyond it, hydrogen and helium dominate Jupiter and Saturn, the gas giants. Uranus and Neptune contain a larger share of heavier compounds such as water and methane, so scientists classify them as ice giants."
      ],
      alt: "In order from the Sun: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune. Sizes and distances are illustrative.",
      art: line("M0 0H320V200H0Z","none",0,"#172849")
        + dot(39,42,8,"#b4acac") + dot(119,42,13,"#eab16f") + dot(199,42,14,"#409de9") + dot(279,42,10,"#ec7858")
        + line("M192 34l3 6 7 2 2 8M204 34l4 4","#8ddd86",4)
        + dot(39,123,25,"#d68853") + line("M21 112H57M18 121H60M22 135H56","#f4c9a4",6)
        + dot(119,123,21,"#e9c580") + '<ellipse cx="119" cy="123" rx="32" ry="7" fill="none" stroke="#fff5cb" stroke-width="3" transform="rotate(-20 119 123)"/>'
        + dot(199,123,16,"#80e2df") + dot(279,123,16,"#5784ff")
        + ["Mercury","Venus","Earth","Mars","Jupiter","Saturn","Uranus","Neptune"].map((name,i)=>label(39+80*(i%4),i<4?78:166,(i+1)+" "+name,"middle","#fff",13)).join("")
        + label(160,189,"Sizes and distances not to scale","middle","#bad0f4",12)
    },
    {
      match: /\b(human heart|heart(?:s)?|blood circulation|blood flow|circulatory system|cardiovascular system|onnee\w*|marsaa dhiigaa)\b|ልብ|የደም ዝውውር/i,
      title: "Blood flow through the heart",
      ref: ["NIH · Heart anatomy", "https://www.nhlbi.nih.gov/health/heart/anatomy"],
      video: ["How the heart actually pumps blood", "TED-Ed", "ruM4Xxhx32U"],
      text: [
        "Your heart is a muscle that pumps blood. Its right side sends blood to your lungs to pick up oxygen. Its left side sends that blood around your body.",
        "Blood returning from the body enters the right atrium and flows into the right ventricle. That ventricle pumps it to the lungs. Blood rich in oxygen then enters the left atrium, flows into the left ventricle and is pumped out to the body.",
        "The heart powers two linked circuits. In pulmonary circulation, the right ventricle pumps oxygen-poor blood to the lungs, and oxygenated blood returns to the left atrium. In systemic circulation, the left ventricle pumps blood to the body and blood returns to the right atrium. Valves prevent backward flow."
      ],
      alt: "Blood flows from the body into the right atrium, right ventricle, lungs, left atrium, left ventricle and back to the body.",
      art: line("M131 27H14V78H45M103 97V111M103 148V174H133",blue,3)
        + line("M187 174H307V79H276M216 97V111M216 148V27H187",red,3)
        + line("M49 64H155V94H49ZM49 115H155V145H49Z","#cedfff",4,"#cedfff")
        + line("M165 64H271V94H165ZM165 115H271V145H165Z","#ffdae0",4,"#ffdae0")
        + arrow(43,78,0) + arrow(103,112,90) + arrow(132,174,0)
        + arrow(276,79,180,red)+arrow(216,112,90,red)+arrow(187,27,180,red)
        + label(160,32,"Body") + label(160,179,"Lungs")
        + label(102,84,"Right atrium","middle",blue,13) + label(102,135,"Right ventricle","middle",blue,13)
        + label(218,84,"Left atrium","middle",red,13) + label(218,135,"Left ventricle","middle",red,13)
    },
    {
      match: /\b(dna|deoxyribonucleic acid|double helix|base pairing|nucleotide\w*)\b|ዲኤንኤ|ዲ\.ኤን\.ኤ/i,
      title: "DNA and its matching bases",
      ref: ["National Human Genome Research Institute", "https://www.genome.gov/genetics-glossary/Double-Helix"],
      video: ["DNA Replication", "Amoeba Sisters", "Qqe4thU-os8"],
      text: [
        "DNA holds instructions for living things. It looks like a ladder twisted into a spiral. Its steps are pairs of tiny parts called bases. A pairs with T, and C pairs with G.",
        "DNA is made of two strands twisted into a double helix. Each strand carries a sequence of bases. Adenine (A) pairs with thymine (T), and cytosine (C) pairs with guanine (G). Knowing one strand lets you work out its partner.",
        "DNA has two complementary strands with sugar–phosphate backbones. Hydrogen bonds connect A to T and C to G. During replication the strands separate, and each serves as a template for a new partner. Each resulting double helix contains one original and one newly synthesized strand."
      ],
      alt: "A double helix next to an untwisted segment showing the complementary base pairs A–T, G–C, T–A and C–G.",
      art: line("M36 26H107M52 39H91M52 72H91M36 87H107M34 100H109M36 112H107M52 126H91M52 159H91M36 174H107","#a7b7db",5)
        + line("M34 16C34 56 109 58 109 100S34 143 34 184",blue,8)
        + line("M109 16C109 56 34 58 34 100S109 143 109 184",green,8)
        + label(233,26,"Base pairs") + line("M177 46V172",blue,7)+line("M289 46V172",green,7)
        + ["AT","GC","TA","CG"].map(([a,b],i)=>{
          const y = 57+i*34;
          return line("M181 "+y+"h104","#9eb4cf",3)+dot(211,y,14,"#c5ddff")+dot(255,y,14,"#bdecd7")
            +label(211,y+5,a)+label(255,y+5,b);
        }).join("")
    },
    {
      match: /\b(plant cells?|animal cells?|eukaryotic cells?|cell biology|cell structure|cell membrane|organelles?|mitochondri(?:a|on)|chloroplasts?|cells?|seelii\w*)\b|ሕዋስ|ህዋስ|ሕዋሳት|ህዋሳት/i,
      title: "Animal and plant cells",
      ref: ["OpenStax Biology · Eukaryotic cells", biology+"eukaryotic-cells/"],
      video: ["Introduction to Cells: The Grand Cell Tour", "Amoeba Sisters", "8IlzKri08kk"],
      text: [
        "Animals and plants are made of tiny living units called cells. A typical cell has a nucleus that holds instructions. A plant cell also has a stiff outer wall. Green plant cells have chloroplasts that help them use sunlight to make food.",
        "A typical animal cell and a plant cell both have a membrane, a nucleus containing DNA and mitochondria that help release energy from food. Plant cells also have a cell wall and often a large central vacuole. Green plant cells use chloroplasts for photosynthesis.",
        "Plant and animal cells are eukaryotic: their DNA is usually enclosed in a nucleus, and organelles perform specialized functions. Both types use mitochondria to produce ATP through cellular respiration. Plant cells have a cellulose wall and typically a large vacuole that helps maintain pressure. Photosynthetic tissues also contain chloroplasts."
      ],
      alt: "A rounded animal cell and a plant cell both contain a nucleus. The plant cell has a rigid wall, a large central vacuole and green chloroplasts.",
      art: label(76,24,"Animal cell")+label(242,24,"Plant cell")
        + line("M16 99C13 60 47 35 85 39S148 74 137 116S77 157 46 142Q18 133 16 99Z","#347ab7",3,"#c5e6fc")
        + '<rect x="178" y="40" width="128" height="110" rx="13" fill="#d2efc5" stroke="#248457" stroke-width="7"/>'
        + '<rect x="203" y="55" width="73" height="60" rx="18" fill="#9ed9f5" stroke="#4f9eca" stroke-width="2"/>'
        + dot(69,96,25,"#9572d5")+dot(65,94,10,"#6542a7")+dot(206,125,16,"#9572d5")+dot(202,123,6,"#6542a7")
        + line("M110 72q-8 10 6 14M56 58q9 9 15-1M112 113q-13 0-10 13M242 135q13-12 17 0","#de7740",9)
        + line("M190 66V84M291 59V77M289 115V129","#37945c",11)
        + line("M70 115V174M144 170L192 133M282 166L289 126",ink,1.4)
        + label(74,184,"Nucleus","start")+label(307,184,"Chloroplast","end")
    },
    {
      match: /\b(atoms?|atomic (?:number|structure|model|mass)|protons?|neutrons?|electrons?|isotopes?|atoom\w*)\b|አቶም|ፕሮቶን|ኒውትሮን/i,
      title: "Inside an atom of helium-4",
      ref: ["OpenStax Biology · Atoms and isotopes", biology+"atoms-isotopes-ions-and-molecules-the-building-blocks/"],
      video: ["Atom Structure", "FuseSchool", "4SQEJJa1uDc"],
      text: [
        "Atoms are tiny building blocks of matter. The middle of this helium atom holds two protons and two neutrons. Two much lighter particles called electrons are found around the middle.",
        "An atom has a nucleus containing positive protons and usually neutrons with no charge. Negative electrons occupy the space around it. Here, two electrons balance two protons, so the helium atom has no overall charge.",
        "The atomic number counts protons. Helium has two. The mass number counts protons plus neutrons, so helium-4 has two neutrons. Isotopes have the same proton count but different neutron counts. The two electrons of neutral helium occupy a 1s orbital, a probability distribution rather than a fixed circular path."
      ],
      alt: "Helium-4 has a nucleus containing two positive protons and two neutral neutrons. Two negative electrons are shown in a surrounding cloud.",
      art: dot(151,100,86,"#deecff")+dot(151,100,67,"#c9e0ff")+dot(151,100,46,"#b3d5ff")
        + dot(136,84,16,red)+dot(166,84,16,"#8594ab")+dot(136,115,16,"#8594ab")+dot(166,115,16,red)
        + label(136,90,"+","middle","#fff",18)+label(166,121,"+","middle","#fff",18)
        + dot(103,142,12,blue)+dot(201,57,12,blue)
        + label(103,148,"−","middle","#fff",18)+label(201,63,"−","middle","#fff",18)
        + line("M128 72L88 43H68M180 84L239 94H245M213 52L237 34",ink,1.5)
        + label(12,48,"Proton","start")+label(307,99,"Neutron","end",ink,13)+label(308,36,"Electron","end")
    },
    {
      match: /\b(pythagor\w*|right(?:[- ]angled?)? triangle\w*|hypotenuse|paayitaagaras)\b|ፓይታጎረስ|ፓይታጎራስ/i,
      title: "The Pythagorean theorem",
      ref: ["Math is Fun · Pythagorean theorem", "https://www.mathsisfun.com/pythagoras.html"],
      video: ["The Pythagorean theorem intro", "Khan Academy", "AA6RfgP-AHU"],
      text: [
        "Look for the square corner in this triangle. It is called a right angle. The two sides that meet there are 3 and 4 units long. The longest side is across from the square corner. It measures 5 units.",
        "In a right triangle, call the two sides that make the right angle a and b. The opposite side is c, the hypotenuse. The rule is a² + b² = c². With sides 3 and 4, you get 9 + 16 = 25. The square root of 25 is 5, so c = 5.",
        "For a right triangle, a² + b² = c², where c is the hypotenuse. A diagonal across a 3 by 4 rectangle measures √(3² + 4²) = 5. The same construction gives the distance between two points: use the horizontal and vertical differences as the legs, so d = √((Δx)² + (Δy)²)."
      ],
      alt: "A right triangle drawn to scale has perpendicular legs 3 and 4 and a hypotenuse 5. The equation reads 3 squared plus 4 squared equals 5 squared.",
      art: line("M88 24V132H232Z",blue,3,"#c7e2ff") + line("M88 24L232 132",green,4)
        + line("M88 115H105V132",ink,1.7)
        + label(68,85,"3","middle",blue,19)+label(160,155,"4","middle",blue,19)
        + label(177,67,"5","middle",green,19)+label(160,184,"3² + 4² = 5²","middle",ink,18)
    },
    {
      match: /\b(earthquakes?|seismic waves?|epicent(?:er|re)|hypocent(?:er|re)|kirkira lafaa)\b|የመሬት መንቀጥቀጥ|የመሬት ንዝረት/i,
      title: "Where an earthquake starts",
      ref: ["USGS · Epicenter and hypocenter", "https://www.usgs.gov/media/images/epicenter-hypocentergif"],
      video: ["Earthquakes 101", "National Geographic", "_r_nFT2m-Vg"],
      text: [
        "An earthquake starts when rocks suddenly slip past each other underground. The shaking spreads in waves. The spot on the ground right above where the shaking started is called the epicenter.",
        "Rocks on opposite sides of a crack called a fault can become stuck. When they suddenly slip, energy spreads as seismic waves. The point where the slip begins is the focus. The point directly above it on Earth’s surface is the epicenter.",
        "Stress accumulates when friction locks a fault despite continued plate motion. Once the stress overcomes resistance, rupture begins at the hypocenter, or focus, and seismic waves spread outward. The epicenter is its vertical projection on the surface. The strongest shaking may occur elsewhere because depth, distance and local rock or soil affect shaking."
      ],
      alt: "The underground focus lies on a sloping fault. The epicenter is directly above the focus at the ground surface.",
      art: line("M0 53H320V200H0Z","none",0,"#f3d1a8")
        + line("M0 80L105 84M120 103H320M0 151L165 146M193 178H320","#dca575",13)
        + line("M0 52H320",green,6)+line("M76 55L212 200","#673f42",4)
        + '<path d="M146 52V130" stroke="#263e65" stroke-width="2" stroke-dasharray="4 4"/>'
        + [20,35,51].map(r=>'<circle cx="146" cy="130" fill="none" stroke="#bb5237" stroke-width="2" r="'+r+'"/>').join("")
        + dot(146,130,8,red)+dot(146,52,7,blue)+line("M146 45V32M37 119L108 90M155 130H243",ink,1.5)
        + label(146,25,"Epicenter","middle",blue)+label(18,133,"Fault","start")+label(250,135,"Focus","start")
    },
    {
      match: /\b(fractions?|numerators?|denominators?|firaakshinii\w*)\b|ክፍልፋይ/i,
      title: "Equal fractions",
      ref: ["Math is Fun · Fractions", "https://www.mathsisfun.com/fractions.html"],
      video: ["Introduction to fractions", "Khan Academy", "kZzoVCmUyKg"],
      text: [
        "Each strip shows the same whole. The first strip is cut into two equal pieces. One is blue. The next is cut into four equal pieces. Two are blue. They cover the same amount, so one half equals two quarters.",
        "The denominator tells you how many equal parts make one whole. The numerator counts the parts you have. In 2/4, two of four equal parts are blue. That covers as much as 1/2 or 4/8. We call these equivalent fractions.",
        "A fraction a/b represents division, with b ≠ 0. Multiplying the numerator and denominator by the same nonzero number keeps its value because you multiply by 1. For instance, 1/2 × 4/4 = 4/8. Conversely, divide both terms by their greatest common factor to simplify."
      ],
      alt: "Three equally long bars have the same half shaded: one of two equal parts, two of four and four of eight.",
      art: [2,4,8].map((n,i)=>{
        const y = i*58+25;
        return label(37,y+21,n/2+" / "+n,"middle",ink,17)+Array.from({length:n},(_,j)=>{
          const w = 224/n;
          return '<rect x="'+(71+j*w)+'" y="'+y+'" width="'+(w-3)+'" height="33" rx="4" fill="'+(j<n/2?blue:"#cad9ef")+'"/>';
        }).join("");
      }).join("")
    },
    {
      match: /\b(digesti(?:on|ve system|ve tract)|stomach|intestines?|esophagus|oesophagus|sirna bullaa\w*|bullaa.ins[a-z]* nyaataa)\b|የምግብ መፈጨት|ምግብ መፍጫ|ጨጓራ/i,
      title: "The path of food",
      ref: ["NIH · Your digestive system", "https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works"],
      video: ["How your digestive system works", "TED-Ed", "Og5xAdC8EUI"],
      text: [
        "Digestion starts in your mouth. You chew, swallow and send food down a tube to your stomach. Your stomach mixes it. Your small intestine takes in useful nutrients and your large intestine takes in more water.",
        "Teeth break up food and saliva begins to digest starch. Muscles in the esophagus push food toward the stomach, where acid and enzymes help break it down. The small intestine absorbs most nutrients. The large intestine absorbs more water and turns what is left into stool.",
        "Waves of muscle contraction called peristalsis move food along the digestive tract. Stomach acid and enzymes start breaking down proteins. In the small intestine, bile helps disperse fats and pancreatic enzymes break down nutrients for absorption. The large intestine reabsorbs water and compacts the remaining waste."
      ],
      alt: "Food moves from the mouth to the esophagus, then the stomach, small intestine and large intestine.",
      art: line("M109 25H154V56","#df8a81",12)
        + line("M103 24Q114 13 130 22Q115 36 103 24Z","#ca4c69",3,"#fa90a1")
        + line("M148 50Q154 65 174 51C206 32 225 101 183 99Q154 93 145 98L134 91Q136 82 152 79Q141 61 148 50Z","#c6536b",2,"#fa9f9f")
        + line("M139 94C121 118 195 98 192 123S134 104 133 132S196 131 191 149S139 141 120 153","#e18c45",10)
        + line("M119 157V111Q119 104 128 104H198Q210 104 210 117V159Q210 170 200 170H172Q162 170 162 184","#9f5154",13)
        + line("M62 25H99M162 41H200M205 75H224M83 133H142M220 147H230",ink,1.5)
        + label(9,30,"Mouth","start")+label(207,45,"Esophagus","start")+label(232,80,"Stomach","start")
        + label(10,127,"Small","start")+label(10,144,"intestine","start")+label(236,143,"Large","start")+label(236,160,"intestine","start")
    },
    {
      match: /\b(food (?:chains?|webs?)|trophic levels?|sansalata nyaataa|funcaa nyaataa)\b|የምግብ ሰንሰለት|የምግብ ድር/i,
      title: "Energy in a food chain",
      ref: ["National Geographic · Food chain", natGeo+"food-chain/"],
      video: ["Food Chains Compilation", "Crash Course Kids", "CZhE2p46vJk"],
      text: [
        "Grass uses sunlight to make food. A rabbit gets energy by eating the grass. A fox gets energy by eating the rabbit. Follow the arrows to see where the energy goes.",
        "A food chain traces one path that energy takes through an ecosystem. Grass is a producer because it makes its own food. A rabbit that eats the grass is a primary consumer. A fox that eats the rabbit is a secondary consumer. Linked food chains form a food web.",
        "A food chain follows energy transfer between trophic levels. Producers convert light into chemical energy. Herbivores obtain some of this energy from plant tissue, and predators obtain some from prey. Less energy reaches each successive level because organisms use energy for life processes and some material goes uneaten or undigested."
      ],
      alt: "Arrows point from grass to a rabbit, then from the rabbit to a fox. The arrows show energy transfer from food to the eater.",
      art: dot(46,80,37,"#d5f1df")+dot(160,80,37,"#dce6f8")+dot(274,80,37,"#ffe2cb")
        + line("M31 103Q32 80 18 67Q42 77 43 97Q42 69 54 51L51 95Q57 77 72 69Q59 89 60 103Z",green,2,"#55bd65")
        + line("M89 80H110M203 80H224",blue,3)+arrow(114,80,0)+arrow(228,80,0)
        + line("M144 77Q125 34 146 50L157 72Q155 34 170 51L169 74Q197 95 161 105Q123 102 144 77Z","#795f5b",2,"#f6f3e8")
        + dot(166,86,3,ink)+dot(178,95,3,red)
        + line("M248 53L268 68H280L300 53L294 88L274 106L254 88Z","#ce5425",2,"#ef8933")
        + line("M252 82L274 105L296 82Q284 79 274 97Q264 79 252 82Z","none",0,"#fff")
        + dot(264,80,3,ink)+dot(284,80,3,ink)+dot(274,102,4,ink)
        + label(46,143,"Grass")+label(160,143,"Rabbit")+label(274,143,"Fox")
        + label(160,177,"Arrows show the direction of energy flow","middle",blue,13)
    },
    {
      match: /\b((?:electrical?|simple|closed|open|series|parallel) circuits?|circuits?|sarkiyuut\w*)\b|የኤሌክትሪክ ዑደት|ሰርኪውት/i,
      title: "A closed electric circuit",
      ref: ["The Physics Classroom · Circuits", "https://www.physicsclassroom.com/Physics-Video-Tutorial/Electric-Circuits/Electric-Circuits-and-Their-Requirements"],
      video: ["Electric Circuits and Their Requirements", "The Physics Classroom", "bFBL_-SiOUk"],
      text: [
        "A battery can light a bulb when wires connect both ends of the battery through the bulb in a complete loop. Open the switch and the loop breaks. The bulb goes dark.",
        "Current flows through this lamp because the switch closes a conducting loop between the battery terminals. The battery supplies energy, and the lamp changes it into light and heat. Opening the switch breaks the loop and stops the current.",
        "A battery maintains a potential difference between its terminals. With the switch closed, charges move through a continuous conductive path. The same current flows through each part of this single loop. The lamp transfers electrical energy to its surroundings as heat and light. An open switch interrupts that current."
      ],
      alt: "Battery, lamp and a closed switch connected by a wire in one continuous loop.",
      art: line("M138 148H60V53H260V148H176",ink,3)
        + line("M138 126V170M164 126V170M151 138V158M176 138V158",ink,4)
        + dot(159,53,38,"#ffedac")+dot(159,53,27,ink)+dot(159,53,24,"#ffd660")
        + line("M142 36L176 70M142 70L176 36",ink,3)
        + dot(260,82,6,green)+dot(260,124,6,green)+line("M260 82V124",green,5)
        + label(159,109,"Lamp")+label(157,189,"Battery")+label(117,139,"+")+label(191,139,"−")
        + label(245,99,"Closed","end",green)+label(245,116,"switch","end",green)+label(48,102,"Wire","end")
    }
  ];

  function external(title,url) {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.referrerPolicy = "no-referrer";
    link.textContent = title;
    return link;
  }

  window.orbitVisuals = function (question, grade) {
    if (typeof question !== "string" || !question.trim()) return null;
    const query = question.normalize("NFC").replace(/\s+/g," ").trim();
    if (/\b(?:cell ?phones?|spreadsheet|excel|heart of|broken heart|battery cells?|fuel cells?|solar cells?|prison cells?|cell towers?|cellular network)\b/i.test(query)) return null;
    const guide = topics.find(t=>t.title === query) || topics.find(t=>t.match.test(query));
    if (!guide) return null;

    const level = Number(grade) || 7;
    const [video,channel,id] = guide.video;
    const watch = "https://www.youtube.com/watch?v="+id;
    const [credit,reference] = guide.ref;
    const element = document.createElement("figure");
    element.className = "orbit-guide";
    const caption = document.createElement("figcaption");
    caption.textContent = guide.title;
    const tag = document.createElement("span");
    tag.textContent = "Visual study guide";
    caption.prepend(tag);

    const graphic = document.createElementNS("http://www.w3.org/2000/svg","svg");
    graphic.setAttribute("viewBox","0 0 320 200");
    graphic.setAttribute("role","img");
    graphic.setAttribute("aria-label",guide.alt);
    graphic.setAttribute("class","orbit-guide-art");
    // Only fixed paths and labels from this file are inserted as SVG.
    graphic.innerHTML = guide.art;

    const source = external("Source: "+credit+" ↗", reference);
    const film = external("", watch);
    const details = document.createElement("span");
    details.textContent = video;
    const byline = document.createElement("small");
    byline.textContent = "YouTube · "+channel;
    details.append(byline);
    film.className = "orbit-guide-video";
    film.append(details);
    element.append(caption,graphic,source,film);

    return {
      topic: guide.title,
      element,
      explanation: guide.text[level <= 4 ? 0 : level <= 8 ? 1 : 2],
      sources: [{title:credit,url:reference}, {title:video+" · "+channel,url:watch}]
    };
  };
})();
