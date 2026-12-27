// Original review material shared by Practice and Study. None of the new prompts
// are represented as quotations from an assigned edition or official exam.
(() => {
  "use strict";
  const books = window.NEWAY_BOOKS, bank = window.NEWAY_UNITS;
  if (!bank || bank.some(u => u.id === "g1-afaan-oromo-extra-1")) return;
  const byId = id => books.find(b => b.id === id);
  // Retire reworded "check this proposed answer" clones. Existing saved decks
  // contain full cards, so previously started quizzes are still resumable.
  for (const unit of bank) {
    if (!unit.variants) continue;
    unit.questions = unit.questions.filter(q => !q.id.includes("-variant-"));
    delete unit.variants;
  }
  const labels = {
    en: ["Which term fits this description?", "Which example or description fits", "?", "Consider what each item does and where you would use it."],
    am: ["የሚስማማውን ቃል ምረጡ።", "የሚከተለውን ቃል የሚገልጸው የትኛው ነው?", "", "ቃሉን በዓረፍተ ነገር ውስጥ አስገብታችሁ አስቡ።"],
    om: ["Jechi ibsa kanaaf ta'u kami?", "Ibsi jecha kanaaf ta'u kami?", "", "Jecha kana hima keessatti fayyadamii hiika isaa yaadi."]
  };
  const languages = {en: "English", am: "Amharic", om: "Afaan Oromoo"};
  const extra = (bookId, title, lang = "en") => {
    const number = Math.max(0,...bank.filter(u=>u.bookId===bookId).map(u=>u.number)) + 1;
    const unit = {id: bookId+"-extra-"+number, bookId, title, number, language:languages[lang],
      supplement:true, coverage:"Supplementary practice", questions:[]};
    bank.push(unit);
    return unit;
  };
  const at = (bookId, n) => bank.find(u => u.bookId===bookId && u.number===n);
  function card(u, prompt, answer, choices, hint, explanation, group) {
    const options = [...new Set(choices)].filter(w => w !== answer);
    const pos = u.questions.length;
    const distractors = [0,1,2].map(i=>options[(i+pos)%options.length]);
    u.questions.push({id:u.id+"-plus-"+pos, prompt, answer, distractors, hint, explanation, group, force:"mcq"});
  }
  // Each group pairs concept identification with examples or the reverse lookup.
  // The quiz engine prioritizes a breadth of terms before reverse recall.
  function terms(u, rows, tip, lang="en") {
    const pairs = rows.split("|").map(row => row.split("=").map(v=>v.trim()));
    const [ask, apply, end, hint] = labels[lang];
    const base = u.id + "-" + u.questions.length;
    for (let i=0;i<pairs.length;i++) {
      const [word, def, example] = pairs[i];
      const why = word + " — " + def + (example ? ". " + example : "");
      card(u, ask+" "+def, word, pairs.map(a=>a[0]), tip||hint, why, base+"-"+i);
      card(u, apply+" “"+word+"”"+end, example||def, pairs.map(a=>a[2]||a[1]), tip||hint, why, base+"-"+i);
    }
  }
  function fill(id, rows, tip, lang="en") {
    rows.forEach((line, i) => {
      if (line) terms(at(id, i+1), line, tip, lang);
    });
  }
  // A sentence supplies a complete, unambiguous context for each grammar role.
  // One bank per grade keeps alternative answers in the same grammatical class.
  function passage(u, text, keys, lang, explain, hints, count=keys.length) {
    const row = text.split("|");
    const sentence = row.join(" ")+(lang==="am"?"።":".");
    keys.slice(0,count).forEach((key,i)=>{
      card(u, "“"+sentence+"” "+key, row[i], row, hints[i], row[i]+" — "+explain[i], u.id+"-"+text);
    });
  }
  // Afaan Oromoo · letter–sound awareness, contextual vocabulary, then syntax.
  const omId = n=>"g"+n+"-afaan-oromo";
  function spelling(u, words) {
    const rows = words.split(" ");
    for (const word of rows) {
      const letters = [...word], vowels=letters.filter(c=>"aeiou".includes(c));
      const qs=[
        ["Qubee jalqabaa", letters[0], "Jalqaba jecha kanaa ilaali.", rows.map(w=>w[0])],
        ["Qubee isa dhumaa", letters.at(-1), "Dhuma jecha kanaa ilaali.",["a","e","i","o","u","n"]],
        ["Lakkoofsa qubee", String(letters.length), "Qubee hunda tokko tokkoon lakkaa'i.",["2","3","4","5","6","7","8","9"]],
        ["Lakkoofsa qubee dubbachiiftuu", String(vowels.length), "Qubee a, e, i, o, u hunda lakkaa'i.",["1","2","3","4","5"]]
      ];
      for (const [ask,answer,hint,options] of qs) {
        card(u, ask+" — “"+word+"”", answer, options, hint, letters.join(" · ")+" — "+ask+" = "+answer, word);
      }
    }
  }
  spelling(extra(omId(1),"Qubee fi dubbachiiftuu","om"),"mana buna muka harka ilbiisa aduu lafa rooba laga nama");
  spelling(extra(omId(2),"Qubee jechootaa","om"),"kitaaba barataa bona tulluu farda afaan bakka galaana daandii halkan");
  const omVocabulary = [
    "bishaan=waan dheebuu nu baasu|aduu=waan guyyaa ifa nuuf kennu|urjii=waan halkanii samii irratti calaqqisu|laga=bishaan lafa irra yaa'u|rooba=bishaan duumessa keessaa bu'u|gaara=lafa ol ka'aa|bosona=bakka mukkeen hedduun jiran|biyya=lafa daangaa qabu|bubbee=qilleensa socho'u|duumessa=waan samii keessa jiru kan rooba fidu",
    "ija=qaama ittiin arginu|gurra=qaama ittiin dhageenyu|funyaan=qaama ittiin foolii beeknu|arraba=qaama ittiin dhandhamnu|miila=qaama ittiin deemnu|ilkaan=waan ittiin nyaata alaanfannu|rifeensa=waan mataa irratti biqilu|harka=qaama ittiin qabannu|laphee=qaama dhiiga raabsu|somba=qaama hargansuu keessatti gargaaru",
    "barsiisaa=nama barattoota barsiisu|barataa=nama baratu|qonnaan bulaa=nama lafa qotu|ogeessa fayyaa=nama dhukkubsataa yaalu|daldalaa=nama meeshaa bitee gurguru|barreessaa=nama kitaaba barreessu|konkolaachisaa=nama konkolaataa oofu|faarfataa=nama faarfatu|daawwataa=nama daawwatu|fiigaa=nama dorgommii fiigichaa irratti hirmaatu",
    "kitaaba=waan dubbifnu kan fuula hedduu qabu|irsaasii=meeshaa barreessuu kan haqamuu danda'u|haqxuu=meeshaa barreeffama irsaasii ittiin haqnu|teessoo=waan irra teenyu|balbala=karaa mana ittiin seennu|foddaa=waan ifa gara manaatti galchu|sa'aatii=meeshaa yeroo agarsiisu|kaarta=suuraa bakka agarsiisu|mana kitaabaa=bakka kitaaba irraa liqeeffannu|dirree=bakka bal'aa itti taphannu",
    "ganama=yeroo guyyaan itti bari'u|galgala=yeroo aduun itti lixxu|kaleessa=guyyaa har'aa dura jiru|boru=guyyaa har'aa booda jiru|torbee=guyyoota torba|waggaa=ji'oota kudha lama akka lakkoofsa Giriigooriyaanitti|sa'aatii=daqiiqaa jaatama|daqiiqaa=sekondii jaatama|halkan=yeroo dukkanaa|har'a=guyyaa amma keessa jirru",
    "maqaa=jecha nama yookaan waan tokko waamu|gochima=jecha gocha agarsiisu|maqibsa=jecha maqaa ibsu|bamaqaa=jecha bakka maqaa bu'u|hima=jechoota yaada guutuu kennan|gaaffii=waan deebii barbaadu|hiika=ergaa jechaa|faallaa=jecha hiika wal irraa faallaa qabu|keeyyata=himoota yaada tokko irratti xiyyeeffatan|mata duree=maqaa barreeffama tokkoo",
    "seenaa=waan darbe irratti odeeffannoo kennu|walaloo=barreeffama sararootaan qindaa'e|walaleessaa=nama walaloo barreessu|asoosama=seenaa kalaqaan barreeffame|qooddattaa=nama seenaa keessatti hirmaatu|hibboo=gaaffii deebii dhokataa qabu|mammaaksa=dubbii gabaabaa ogummaa dabarsu|diraamaa=seenaa waltajjii irratti taphatamu|dhaggeeffataa=nama dubbii nama biraa dhaggeeffatu|ergaa=yaada namni dabarsuu barbaadu",
    "madda=bakka odeeffannoon irraa dhufe|ragaa=waan yaada tokko deeggaru|dhugaa=waan mirkaneessuu dandeenyu|yaada dhuunfaa=ilaalcha nama tokkoo|gaaffii fi deebii=mala namatti gaaffii dhiheessuun odeeffannoo funaanuu|gabaasa=barreeffama waa'ee taatee tokkoo|goolaba=kutaa xumuraa barreeffamaa|seensa=kutaa jalqabaa barreeffamaa|cuunfaa=yaadota ijoo gabaabsanii dhiheessuu|dubbisaa=nama barreeffama dubbisu"
  ];
  const omTopics = ["Naannoo","Qaama namaa","Hojii","Mana barumsaa","Yeroo","Caasluga","Oguma","Odeeffannoo"];
  for (const [grade,...indices] of [[3,0,1],[4,2,3],[5,4,0],[6,3,5],[7,5],[8,5,6],[10,6],[11,6,7],[12,7,5]]) {
    for(const i of indices) terms(extra(omId(grade),omTopics[i],"om"),omVocabulary[i],null,"om");
  }
  const omKeys=["Eenyutu gocha kana raawwate?", "Jechi yeroo agarsiisu kami?", "Bakki gochaa eessa?", "Maal irratti gochi raawwatame?", "Jechi akkaataa gochaa ibsu kami?", "Gochimni himichaa kami?"];
  const omRoles=["raawwataa gochaa","yeroo","bakka","wanta gochi irratti raawwatame","akkaataa gochaa","gocha"];
  const omTips=["Gocha kana eenyutu godhe?","Yoom?","Eessatti?","Maal?","Akkamitti?","Maal godhe?"];
  ["Caalaan|kaleessa|mana barumsaatti|kitaaba|suuta|dubbise",
    "Tolaan|har'a|magaalaatti|qaraxa|yeroodhaan|kaffale",
    "Bontuun|ganama|manaatti|dhagaa|sirriitti|ilaalte",
    "Tufaan|galgala|manaatti|asoosama|suuta|dubbise",
    "Leensaan|kaleessa|manaatti|mammaaksa|sirriitti|barreessite",
    "Lataan|har'a|mana barumsaatti|walaloo|gammachuudhaan|dubbise",
    "Roobaan|ganama|manaatti|harka isaa|sirriitti|dhiqate",
    "Aster|kaleessa|magaalaatti|diraamaa|gammachuudhaan|daawwatte",
    "Boontuun|ganama|manaatti|oduu|xiyyeeffannoodhaan|dhaggeeffatte"
  ].forEach((s,i)=>passage(at(omId(9),i+1),s,omKeys,"om",omRoles,omTips));

  // Amharic reading and sentence analysis.
  const amId = n=>"g"+n+"-amharic";
  const amKeys = ["ድርጊቱን የፈጸመው ማን ነው?", "ጊዜን የሚያሳየው የትኛው ነው?", "ቦታን የሚጠቁመው የትኛው ነው?", "ተሳቢው የትኛው ነው?", "ድርጊቱ እንዴት ተፈጸመ?", "ዋናው ግስ የትኛው ነው?"];
  const amRoles = ["ባለቤት፣ ድርጊቱን የፈጸመውን ያሳያል።","ጊዜውን ያሳያል።","ድርጊቱ የተፈጸመበትን ቦታ ያሳያል።","ድርጊቱ ያረፈበት ነው።","የድርጊቱን ሁኔታ ያሳያል።","የተፈጸመውን ድርጊት ይገልጻል።"];
  const amTips = ["በመጀመሪያ ግሱን ፈልጉ። ማን አደረገው?","መቼ ተፈጸመ?","የት ተፈጸመ?","ከግሱ ጋር «ምን?» ብላችሁ ጠይቁ።","ድርጊቱን የሚያብራራውን ቃል ፈልጉ።","ምን አደረገ ወይም አደረገች?"];
  const amRead=(u,s,n)=>passage(u,s,amKeys,"am",amRoles,amTips,n);
  const letters=extra(amId(1),"የቃላት መጨረሻና የፊደል ብዛት","am");
  for(const w of "አበባ ሰማይ ገበያ ብርሃን ፊደል እርሳስ እናት አባት በር ቀለም".split(" ")){
    card(letters,"«"+w+"» በየትኛው ፊደል ያበቃል?",w.at(-1),[...w,"ት","ው","ን"],"በቀኝ ጫፍ ያለውን ፊደል ፈልጉ።",[...w].join(" · ")+" — "+w.at(-1),w);
    card(letters,"«"+w+"» ስንት ፊደላት አሉት?",String(w.length),["1","2","3","4","5"],"ከግራ ወደ ቀኝ እያመለከታችሁ ቁጠሩ።",[...w].join(" · ")+" = "+w.length,w);
  }
  terms(extra(amId(2),"በአካባቢያችን የምናያቸው ነገሮች","am"),"ትምህርት ቤት=የምንማርበት ቦታ|ቤተ መጻሕፍት=መጽሐፍ የምንዋስበት ቦታ|ገበያ=ዕቃ የምንገዛበትና የምንሸጥበት ቦታ|እርሳስ=ጽፈን ማጥፋት የምንችልበት መሣሪያ|ደብተር=ማስታወሻ የምንጽፍበት የታሰረ ወረቀት|ቦርሳ=መጻሕፍትን ይዘን የምንሄድበት ዕቃ|ጠረጴዛ=ደብተር አስቀምጠን የምንጽፍበት ዕቃ|ወንበር=የምንቀመጥበት ዕቃ|መስኮት=ብርሃን ወደ ክፍል የሚገባበት መክፈቻ|ሰዓት=ጊዜ የሚያሳይ መሣሪያ",null,"am");
  terms(extra(amId(3),"ስሞችና ድርጊቶች","am"),"ዓሣ=በውሃ ውስጥ የሚኖርና በክንፈ ዓሣ የሚዋኝ እንስሳ|ንብ=ማር የምትሠራ ነፍሳት ዓይነት|አንበሳ=ወንዱ ጋማ ያለው ትልቅ የዱር ድመት|ዝሆን=ረዥም ኩምቢ ያለው እንስሳ|ቀጭኔ=በጣም ረዥም አንገት ያለው እንስሳ|ማንበብ=የተጻፈውን ተመልክቶ መረዳት|ማዳመጥ=በትኩረት መስማት|መጠየቅ=መልስ ለማግኘት ጥያቄ ማቅረብ|ማስተማር=ሌላ ሰው እንዲማር መርዳት|መተርጎም=ከአንድ ቋንቋ ወደ ሌላ ማዛወር",null,"am");
  const amSentences = [
    "ሰላም|ትናንት|በግቢው|ችግኝ|በጥንቃቄ|ተከለች",
    "አበበ|ዛሬ|በመንገድ ላይ|መኪና|በጥንቃቄ|ነዳ",
    "አልማዝ|ጠዋት|በቤት|እናቷን|በደስታ|ረዳች",
    "ተማሪዎቹ|ሰኞ|በክፍል|ሥራውን|በእኩል|ተካፈሉ",
    "ሚኪያስ|ትናንት|በሙዚየሙ|ቅርሶቹን|በትኩረት|ተመለከተ",
    "ሃና|ከሰዓት|በሜዳ|ኳሱን|በኃይል|መታች",
    "ልጆቹ|ጠዋት|በቤት|ውሃ|በጥንቃቄ|ቀዱ",
    "ጓደኞቹ|ዛሬ|በትምህርት ቤት|ችግራቸውን|በሰላም|ፈቱ",
    "ሳራ|ማታ|በቤት|ዜናውን|በጥሞና|አዳመጠች",
    "ገበሬው|ጠዋት|በገበያ|ምርቱን|በፍጥነት|ሸጠ"
  ];
  amSentences.forEach((s,i)=>amRead(at(amId(4),i+1),s));
  const amMore=[
    "ሌሊሳ|ትናንት|በክፍል|ጽሑፉን|ጮክ ብሎ|አነበበ",
    "ነጋዴዋ|ዛሬ|በቢሮ|ግብሯን|በወቅቱ|ከፈለች",
    "ሠራተኞቹ|ጠዋት|በማዕድን ማውጫው|ድንጋዮቹን|በጥንቃቄ|ለዩ",
    "ራሔል|ዓርብ|በቤተ መጻሕፍት|ልቦለዱን|በጥሞና|አነበበች",
    "አያቴ|ማታ|በቤት|ተረት|በደስታ|ነገሩን",
    "ዮሴፍ|ዛሬ|በመድረክ ላይ|ግጥሙን|በስሜት|አነበበ",
    "ልጆቹ|ጠዋት|በግቢው|እጃቸውን|በደንብ|ታጠቡ",
    "ተመልካቾቹ|ትናንት|በአዳራሹ|ተውኔቱን|በትኩረት|ተመለከቱ",
    "አበባ|ቅዳሜ|በቤት|መልእክቷን|በጥንቃቄ|ጻፈች"
  ];
  amMore.forEach((s,i)=>amRead(at(amId(9),i+1),s));
  for(const [grade, start] of [[5,0],[6,4],[7,8],[8,12],[10,15],[12,2]]) {
    const u=extra(amId(grade),"ዐረፍተ ነገርን መተንተን","am");
    for(const row of amSentences.concat(amMore).slice(start,start+4)) amRead(u,row);
  }
  terms(extra(amId(12),"ክርክርና የጽሑፍ አደረጃጀት","am"),"መግቢያ=አንባቢውን ከጉዳዩ ጋር የሚያስተዋውቅ ክፍል|ሐተታ=ዋናው ሐሳብ በዝርዝር የሚብራራበት ክፍል|መደምደሚያ=ሐሳቡን አጠቃሎ የሚዘጋ ክፍል|ማስረጃ=አቋምን የሚደግፍ የተረጋገጠ መረጃ|ተቃራኒ ሐሳብ=የቀረበውን አቋም የሚቃወም ሐሳብ|ማጠቃለያ=ዋና ዋና ነጥቦችን በአጭሩ ማቅረብ|ጥቅስ=የሌላን ሰው ቃል ሳይለውጡ ማቅረብ|ምንጭ=መረጃው የተገኘበት ቦታ|አንቀጽ=በአንድ መሪ ሐሳብ ዙሪያ የተደራጁ ዐረፍተ ነገሮች|ርዕስ=ዋናውን ጉዳይ በአጭሩ የሚጠቁም መጠሪያ",null,"am");

  const art="performing-and-visual-arts", pe="health-and-physical-education";
  const id=(n,what)=>"g"+n+"-"+what;
  const artRows=[
    "ቢጫ=የበሰለ ሙዝ ልጣጭ ቀለም|ነጭ=የወተት ቀለም|ጥቁር=የከሰል ቀለም|ሰማያዊ=የጠራ ሰማይ ቀለም|ቡናማ=የተቆላ ቡና ዓይነት ቀለም",
    "ሦስት ማዕዘን=ሦስት ጎን ያለው ቅርጽ|ክብ=ማዕዘን የሌለው እንደ ሳንቲም ፊት ያለ ቅርጽ|ካሬ=አራት እኩል ጎኖችና አራት ቀጥ ማዕዘኖች ያሉት ቅርጽ|ነጥብ=የእርሳስ ጫፍን አሳርፈን ስናነሳ የሚቀር ምልክት|መስመር=የሚንቀሳቀስ ነጥብ የሚተወው ፈለግ",
    "ብሩሽ=ቀለም የምንቀባበት ጸጉር ያለው መሣሪያ|ማስመሪያ=ቀጥ ያለ መስመር የምንስልበት መሣሪያ|ማጣበቂያ=ወረቀትን ከወረቀት ጋር የሚያያይዝ ዕቃ|ሸክላ=በእጅ ተለዋዋጭ ቅርጽ የምንሰጠው አፈር|የቀለም ሳህን=ሰዓሊው ቀለሞችን የሚያቀላቅልበት ዕቃ",
    "አግድም=ከግራ ወደ ቀኝ የሚሄድ መስመር|ቁልቁል=ከላይ ወደ ታች የሚወርድ መስመር|ሰያፍ=ያጋደለ መስመር|ሞገዳማ=እንደ ውሃ ሞገድ የሚታጠፍ መስመር|የተቆራረጠ መስመር=በየመካከሉ ክፍተት ያለው መስመር",
    "ከበሮ=ቆዳውን በመምታት የሚጫወቱት መሣሪያ|ዋሽንት=በመንፋት የሚጫወቱት ቀዳዳዎች ያሉት መሣሪያ|ማሲንቆ=አንድ ክር ያለው በቀስት የሚጫወቱት መሣሪያ|ክራር=በጣት የሚነኩ በርካታ ክሮች ያሉት ባህላዊ መሣሪያ|ጸናጽል=ሲነቃነቅ የሚጮኽ የብረት መሣሪያ",
    "የተፈጥሮ ሥዕል=ተራሮችንና ወንዞችን የሚያሳይ ሥዕል|የፊት ሥዕል=የአንድን ሰው ገጽታ የሚያሳይ ሥዕል|ቅርጻ ቅርጽ=ከተለያየ አቅጣጫ የሚታይ ባለ ሦስት ልኬት ሥራ|ኮላጅ=ቁርጥራጮችን በማጣበቅ የተሠራ ምስል|ረቂቅ ሥዕል=ከማጠናቀቅ በፊት የሚሠራ ፈጣን ንድፍ",
    "ተዋናይ=ገጸ ባሕርይን ወክሎ የሚጫወት ሰው|ደራሲ=ተውኔቱን የጻፈው ሰው|ውይይት=ገጸ ባሕርያት የሚለዋወጡት ንግግር|መድረክ=ትዕይንት የሚቀርብበት ቦታ|ተመልካች=የቀረበውን ትዕይንት የሚያይ ሰው",
    "ዜማ=በቅደም ተከተል የተደራጁ የሙዚቃ ድምፆች|ምት=ሙዚቃን ተከትለን በእኩል ጊዜ የምንቆጥረው ትርታ|ፍጥነት=ሙዚቃው ምን ያህል ፈጣን ወይም ዝግ እንደሆነ|የድምፅ ከፍታ=ድምፅ ቀጭን ወይም ወፍራም መሆኑ|የድምፅ ጥንካሬ=ድምፅ ጮክ ወይም ዝቅ ማለቱ"
  ];
  const activeRows=[
    "ማጨብጨብ=መዳፎችን አገናኝቶ ድምፅ ማውጣት|መራመድ=አንድ እግር ሁልጊዜ መሬት እየነካ መሄድ|መቀመጥ=በወንበር ላይ ማረፍ|ማዳመጥ=የአስተማሪን መመሪያ በጥሞና መስማት|ማየት=የኳሱን አቅጣጫ በዓይን መከተል",
    "ጫማ=እግርን ከሹል ነገር የሚጠብቅ|ፎጣ=ከታጠብን በኋላ የምንደርቅበት|ሳሙና=ከውሃ ጋር እጅን ለማጠብ የሚያገለግል|የጥርስ ብሩሽ=ጥርስን ለማጽዳት የሚያገለግል|ማበጠሪያ=ፀጉርን ለማስተካከል የሚያገለግል",
    "መወርወር=ኳስን ከእጅ ወደ አየር መላክ|መያዝ=የተወረወረ ኳስን በእጅ መቀበል|ማንከባለል=ኳስን መሬት ላይ እያዞሩ መላክ|መምታት=ኳስን በእግር መላክ|ማንጠባጠብ=ኳስን በእጅ ወደ መሬት ደጋግሞ መግፋት",
    "ወደ ፊት=ፊታችን ወደሚያይበት አቅጣጫ|ወደ ኋላ=ጀርባችን ወዳለበት አቅጣጫ|ወደ ላይ=ከመሬት ወደ ሰማይ|ወደ ታች=ከአየር ወደ መሬት|ወደ ጎን=ወደ ቀኝ ወይም ግራ",
    "መሪ=ቡድኑን የሚያስተባብር ሰው|ዳኛ=የጨዋታ ሕግን የሚያስከብር ሰው|አሠልጣኝ=ለተጫዋቾች ልምምድ የሚሰጥ ሰው|ደጋፊ=ቡድኑን ከሜዳ ውጭ የሚያበረታታ ሰው|ግብ ጠባቂ=ኳሱ ግብ እንዳይገባ የሚከላከል ተጫዋች",
    "ርቀት=ከመነሻ እስከ መድረሻ የተጓዝነው የመንገድ ርዝመት|ጊዜ=እንቅስቃሴው የፈጀው ቆይታ|ፍጥነት=በአንድ የጊዜ መለኪያ የተጓዝነው ርቀት|ሜትር=የርዝመት መለኪያ አሃድ|ሰከንድ=የደቂቃ አንድ ስልሳኛ",
    "ቅብብል=ኳስን ለቡድን አባል መላክ|መከላከል=ተጋጣሚው ነጥብ እንዳያገኝ መጣር|ማጥቃት=ነጥብ ለማግኘት ወደ ተጋጣሚው ግብ መንቀሳቀስ|እኩል ውጤት=ሁለቱም ቡድኖች ተመሳሳይ ነጥብ ሲያገኙ|ቅያሪ=አንዱ ወጥቶ ሌላው በቦታው ሲገባ",
    "የግል ውጤት=የአንድ ተወዳዳሪ ብቻ ውጤት|አማካይ ጊዜ=የጊዜዎቹ ድምር ለተሳትፎዎቹ ብዛት ሲካፈል|ምርጥ የሩጫ ጊዜ=በተመሳሳይ ርቀት ከተመዘገቡት ጊዜዎች አጭሩ|ደረጃ=ከሌሎች አንጻር የተገኘ ቦታ|የቡድን ውጤት=የአባላት የጋራ ውጤት"
  ];
  for(const [grade,...set] of [[1,0,1],[2,1,2],[3,2,3],[4,4,5],[5,5,6],[6,6,7]]){
    const u=extra(id(grade,pe),"በእንቅስቃሴ ውስጥ የምንጠቀምባቸው ቃላት","am");
    // Replace the old yes/no checks which repeated the preceding ten answers.
    const first = at(id(grade,pe),1);
    first.questions = first.questions.filter(q=>!q.id.includes("-check-"));
    terms(first,activeRows[[2,3,4,3,4,5][grade-1]],"ቃሉን በጨዋታ ወቅት እንዴት እንደምትጠቀሙበት አስቡ።","am");
    set.forEach(i=>terms(u,activeRows[i],"በጨዋታ ጊዜ ዕቃውን ወይም ድርጊቱን በአእምሯችሁ ሳሉ።","am"));
    if(grade!==4){
      const v=extra(id(grade,art),"የጥበብ ቃላትና ተግባራት","am");
      const original = at(id(grade,art),1);
      original.questions = original.questions.filter(q=>!q.id.includes("-check-"));
      terms(original,artRows[[2,0,4,0,7,5][grade-1]],"ቃሉን በሥነ ጥበብ ክፍለ ጊዜ ከምትሠሩት ሥራ ጋር አዛምዱ።","am");
      set.forEach(i=>terms(v,artRows[i],"ቃሉ ስለ ቅርጽ፣ ስለ ድምፅ ወይም ስለ መሣሪያ ይገልጻል?","am"));
    }
  }
  fill(id(4,art),[3,2,4,7,6].map(i=>artRows[i]),null,"am");
  fill("g4-environmental-science",[
    "ምሥራቅ=ፀሐይ የምትወጣበት አጠቃላይ አቅጣጫ|ምዕራብ=ፀሐይ የምትጠልቅበት አጠቃላይ አቅጣጫ|ሰሜን=ወደ ምሥራቅ ስንመለከት በግራችን ያለው አቅጣጫ|ደቡብ=ወደ ምሥራቅ ስንመለከት በቀኛችን ያለው አቅጣጫ",
    "ጠጣር=የራሱን ቅርጽ የሚይዝ የቁስ ሁኔታ|ፈሳሽ=የያዘውን ዕቃ ቅርጽ የሚይዝና የተወሰነ ይዘት ያለው|ጋዝ=የያዘውን ዕቃ ሙሉ ቦታ የሚይዝ|መቅለጥ=ከጠጣር ወደ ፈሳሽ መለወጥ",
    "ሥር=ከአፈር ውሃ የሚስብ የተክል ክፍል|ቅጠል=በብዙ ተክሎች ምግብ የሚዘጋጅበት አረንጓዴ ክፍል|ግንድ=ቅጠሎችንና ቅርንጫፎችን የሚደግፍ|ፍሬ=በውስጡ ዘር የሚይዝ የተክል ክፍል",
    "ገበሬ=መሬት አርሶ ሰብል የሚያመርት|ሸማኔ=በክር ጨርቅ የሚሠራ|መምህር=ተማሪዎችን የሚያስተምር|አናጺ=ከእንጨት ዕቃ የሚሠራ",
    "ጎርፍ=ውሃ በደረቅ መሬት ላይ በብዛት ሲፈስ|የአፈር መሸርሸር=የአፈር የላይኛው ክፍል በንፋስ ወይም በውሃ ሲወሰድ|የውሃ ብክለት=ቆሻሻ ወደ ወንዝ ሲገባ የሚከሰት ችግር|የደን መጨፍጨፍ=በስፋት ዛፎችን ቆርጦ ደንን ማጥፋት"
  ],null,"am");

  // English · read for agency, purpose and sentence structure.
  const roles=["Who completed the action?", "Which word tells how it was done?", "Which word is the main verb?", "What received the action?", "Where did it happen?", "When did it happen?"];
  const rolesWhy=["the subject performs the action.","the adverb describes how the action happened.","the past-tense verb tells what happened.","the direct object receives the action.","the phrase answers the question about place.","the time expression answers when."];
  const roleHints=["Ask who the sentence is about.","Find a word that modifies the verb.","Look for the action someone took.","Place ‘what?’ after the action word.","Find a location rather than a time.","Identify a day or part of a day."];
  const sentences=[
    ["Marta|carefully|fixed|a pipe|at school|yesterday", "Amina|quickly|opened|her umbrella|outside|this morning", "Dawit|slowly|crossed|the road|at the crossing|on Monday", "Mimi|gently|pressed|the soil|in the garden|today", "Biruk|carefully|washed|the carrots|at home|before lunch", "Aster|tightly|closed|the water bottle|in class|yesterday", "Eden|proudly|showed|her map|at school|on Friday", "Biniam|quietly|told|the teacher|at the gate|this morning", "Ruth|kindly|welcomed|the new pupil|at the club|on Monday", "Seid|carefully|measured|the wood|in the workshop|today"],
    ["Meron|quickly|boarded|a bus|at the city centre|this morning", "Liya|carefully|annotated|the passage|in the library|after school", "Henok|immediately|reported|the accident|at the police station|last night", "Bezawit|quietly|observed|the antelope|in the park|at dawn", "Dereje|gently|moved|the seedling|in the nursery|yesterday", "Aster|carefully|compared|household incomes|in the classroom|on Wednesday", "Ahmed|gladly|sorted|donated books|at the centre|last week", "Saida|thoroughly|washed|her hands|at the sink|before lunch", "Tigist|fairly|distributed|the materials|at school|this morning", "Hiwot|independently|checked|the source|in the library|today"],
    ["Kebede|independently|evaluated|the proposal|at his desk|after lunch", "Selam|clearly|summarised|the findings|in the auditorium|on Monday", "Hana|carefully|translated|the speech|at the conference|yesterday", "Amanuel|confidently|presented|his argument|at the debate|last week"]
  ];
  const englishEleven=extra("g11-english","Sentence analysis in context");
  sentences.forEach((list,k)=>list.forEach((s,i)=>passage(k===2?englishEleven:at(id(k===0?4:9,"english"),i+1),s,roles,"en",rolesWhy,roleHints)));
  const cte="career-and-technical-education", civ="citizenship-education";
  const supplements=[
    [7,cte,"Designing for a need","Identify the problem first, then check what the finished object must do.",
      "Design brief=short statement of the problem and intended user|Constraint=limit such as available time or materials|Criterion=standard used to judge a design|Sketch=quick drawing of a proposed idea|Template=pattern used to mark repeated shapes",
      "Material=wood or cloth used to make an item|Tool=implement that helps a worker perform a task|Measurement=comparing a dimension with a standard unit|Inspection=careful check for faults before use|Maintenance=regular care to keep equipment working"],
    [8,cte,"Records and production decisions","Separate what has already happened from plans for future work.",
      "Inventory=list of materials or products on hand|Supplier=person or firm providing materials|Customer=person buying a good or service|Invoice=document requesting payment for specified goods|Receipt=document acknowledging payment",
      "Budget=plan for expected income and spending|Unit cost=total production cost divided by number of items|Waste=material left unused or discarded|Productivity=output produced per unit of input|Deadline=latest agreed completion time"],
    [7,civ,"Shared responsibilities","Consider whose interests are affected by the decision.",
      "Duty=responsibility one is expected to fulfil|Respect=recognising the dignity of other people|Equality=holding the same rights as others|Tolerance=accepting that others may hold different views|Volunteer=person freely offering help without pay",
      "Election=process of choosing representatives by vote|Ballot=record of a voter’s choice|Candidate=person seeking an elected position|Majority=more than half of the counted votes|Petition=formal written request signed by supporters"],
    [8,civ,"Rules, decisions and representation","Ask who decides, who checks and who has a right to respond.",
      "Representation=speaking or acting on behalf of others|Public service=community provision such as a government library|Public property=assets held for shared public use|Accountability=obligation to explain and answer for decisions|Transparency=making decision processes open to scrutiny",
      "Agenda=list of matters to discuss|Minutes=written record of what a meeting decided|Chairperson=person who guides the discussion|Proposal=suggested course of action|Compromise=settlement in which each side makes concessions"],
    [7,art,"Stage, space and sound","Picture a performance. Separate what the audience hears from what it sees.",
      "Solo=performance by one person|Duet=piece for two performers|Ensemble=group of artists performing together|Conductor=person directing a musical group|Rest=written sign for a period of musical silence",
      "Foreground=part of a picture appearing closest|Background=part of a picture behind the main subject|Portrait=depiction focused on a person|Landscape=depiction of natural scenery|Sculpture=artwork shaped in three dimensions"],
    [8,art,"Building a performance","Think through the steps from the first written idea to the public show.",
      "Script=written text of a play|Cast=group of actors in a production|Director=person guiding the staging and acting|Rehearsal=practice before a public performance|Cue=signal to begin an action",
      "Choreography=planned arrangement of dance movements|Formation=positions of dancers in a group|Unison=same movement at the same time|Canon=the same movement started at different times|Improvisation=movement created during performance"],
    [7,pe,"Movement and team play","Imagine where the participant moves relative to the ball or the track.",
      "Baton=object transferred in a relay race|Lane=marked strip for a track competitor|Finish line=mark defining the end of a race|Stopwatch=instrument for measuring elapsed time|False start=starting before the signal",
      "Pass=sending the ball to a teammate|Reception=bringing a teammate’s pass under control|Interception=cutting off an opponent’s pass|Defence=organised action to prevent opponents scoring|Substitution=replacing one player with another"],
    [8,pe,"Football and teamwork","Identify what happened to the ball and who touched it last.",
      "Throw-in=usual restart after the ball fully crosses the touchline|Corner kick=restart when a defender last touches a ball crossing their goal line without a goal|Goal kick=restart when an attacker last touches a ball crossing the defending goal line without scoring|Kick-off=restart after a valid goal|Penalty kick=direct shot for a direct free kick offence in the offender’s own penalty area",
      "Captain=designated player representing a team|Referee=official who applies the laws of play|Coach=person organising team practice|Goalkeeper=player allowed to handle the ball under special rules in their own penalty area|Substitute=reserve player eligible to replace a teammate"],
    [10,civ,"Critical reading and public debate","Ask whether a statement reports evidence, interprets it or tries to persuade.",
      "Claim=statement a speaker aims to establish|Evidence=information offered in support of a claim|Counterargument=reasoned challenge to a position|Rebuttal=reply addressing a challenge|Bias=tendency to favour one side unfairly",
      "Citation=reference identifying where information came from|Primary source=original record such as an eyewitness account|Corroboration=cross-checking with independent accounts|Opinion=personal judgement or preference|Correction=publicly fixing an error in a report"],
    [10,"geography","Reading landscapes and climate","Check whether the clue describes climate, measurement, location or changing landforms.",
      "Latitude=angular distance north or south of the equator|Longitude=angular distance east or west of the prime meridian|Altitude=height above sea level|Relief=difference in elevation within an area|Gradient=vertical change divided by horizontal distance",
      "Weathering=breakdown of rock in its original place|Erosion=removal of rock or soil by water, wind or ice|Deposition=settling of transported material|Watershed divide=ridge separating drainage basins|Tributary=stream joining a larger river"],
    [10,pe,"Movement, measurement and tactics","Identify which quantity is measured or which side has possession.",
      "Distance=total length of a route|Displacement=direct change in position including direction|Average speed=distance divided by elapsed time|Pace=time required per unit distance|Split=time recorded for a specific part of a race",
      "Marking=tracking an opponent to reduce passing options|Support=moving into space to receive a teammate’s pass|Interception=stopping an intended pass between opponents|Counterattack=quick change from defence to attack after winning possession|Possession=control of the ball by a team"],
    [11,"agriculture","Land, soil and production records","Decide whether the clue describes the field, a resource or a measurement.",
      "Topsoil=surface soil layer often rich in organic matter|Subsoil=soil layer directly below the topsoil|Texture=relative proportions of sand, silt and clay|Structure=arrangement of particles into aggregates|Porosity=proportion of total soil volume made up of spaces",
      "Farm input=resource used in production|Yield=output expressed per unit of land area|Hectare=area equal to ten thousand square metres|Inventory=list of supplies and equipment on hand|Farm budget=estimate of expected farm income and expenses"],
    [12,"agriculture","Water conservation and markets","Think about where water moves or where a product is in the supply chain.",
      "Runoff=water flowing over the surface|Infiltration=entry of water into the soil surface|Evaporation=liquid water changing to vapour|Transpiration=loss of water vapour from plants|Contour line=line joining locations of equal elevation",
      "Cooperative=jointly owned organisation serving members|Wholesaler=trader selling large quantities to other sellers|Retailer=seller dealing directly with final customers|Value addition=increasing a product’s worth through changes like processing|Marketing margin=difference between selling price and purchase price per unit"],
    [12,"biology","Ecology and population change","Distinguish an individual, a population and all the living parts of a habitat.",
      "Habitat=natural place where an organism lives|Niche=ecological role and resource requirements of a species|Population=members of one species in a given area|Community=all interacting populations in an area|Ecosystem=community together with its physical surroundings",
      "Carrying capacity=population size an environment can sustain over time|Immigration=movement of individuals into a population|Emigration=movement of individuals away from a population|Competition=interaction over a limited shared resource|Mutualism=interaction benefiting both participating species"]
  ];
  for(const [grade,subj,title,tip,...sets] of supplements){
    const u=extra(id(grade,subj),title);
    sets.forEach(set=>terms(u,set,tip));
  }

  // Moral Education is a supplementary route in the Grades 1–6 story catalogue.
  const moral=[
    ["Taking turns","Think about who has already had a turn.",
     "Sharing=letting another child use your crayons too|Patience=waiting calmly while someone finishes|Taking turns=using one swing one child at a time|Asking permission=checking before taking a friend’s pencil|Kindness=offering a seat to a tired classmate"],
    ["Looking after things","Ask who owns the item and who can help.",
     "Honesty=telling the teacher you found a lost pencil|Care=turning book pages gently|Tidiness=putting everything back in its place|Repair=mending a torn book cover with help|Borrowing=using something with permission and giving it back"],
    ["Welcoming others","Imagine how the other person feels.",
     "Invitation=asking a new classmate to join a game|Listening=giving full attention when a friend speaks|Greeting=saying hello to someone who arrives|Encouragement=telling a friend they are making progress|Gratitude=thanking someone for helping you"],
    ["Working as a team","Think about the task each person agrees to do.",
     "Cooperation=working together to tidy a room|Responsibility=doing your agreed classroom job|Rotation=changing jobs so everyone has a turn|Planning=deciding what to do before starting|Reliability=keeping the promises you make"],
    ["Respecting privacy","Consider what the other person has agreed to share.",
     "Privacy=keeping a personal diary to yourself|Consent=freely agreeing that someone can take your picture|Boundary=asking others to leave your bag alone|Confidentiality=keeping an ordinary private message between friends|Safety=telling a trusted adult about an unsafe request"],
    ["Resolving disagreements","Separate what happened from what each side wants next.",
     "Conflict=two groups needing the same room at once|Discussion=talking through different views|Mediation=asking a neutral teacher to help both sides talk|Compromise=agreeing to share the room at different times|Apology=saying sorry for interrupting someone"],
    ["Caring for shared spaces","Picture where each item should go after use.",
     "Reuse=using the blank side of an old sheet|Conservation=turning off a tap when finished|Cleanliness=putting a wrapper in the bin|Stewardship=looking after a tree for future classes|Reduction=choosing to use fewer supplies in the first place"],
    ["Speaking fairly","Consider whether someone is reporting, explaining or judging.",
     "Fact=a statement that can be checked|Opinion=a personal preference about a school event|Reason=answer to why someone made a choice|Evidence=a record supporting what someone said|Question=asking for information that is missing"],
    ["Making decisions","Look at how people choose and record an agreement.",
     "Vote=showing which option you prefer|Consensus=an agreement the whole group accepts|Proposal=suggestion for a new class rule|Representative=classmate chosen to speak for the group|Review=checking later whether the rule worked"]
  ];
  [[0,1,2,6],[1,0,6,3],[2,3,1,7],[3,5,6,8],[4,7,2,5],[5,8,4,7]].forEach((topics,i)=>{
    const bookId=id(i+1,"moral-education");
    if (!byId(bookId)) books.push({id:bookId,grade:i+1,subject:"Moral Education",language:"English",reflection:true,title:"Classroom reflections"});
    topics.forEach(j=>{
      const [title,tip,rows]=moral[j];
      terms(extra(bookId,title),rows,tip);
    });
  });
  // Grade 9. Extra unit-specific concepts replace the prior repeated answer checks.
  fill("g9-biology",[
    null,
    "Taxonomy=science of naming and classifying organisms|Species=rank immediately below genus in the main hierarchy|Family=rank grouping closely related genera|Order=rank grouping related families",
    null,
    "Pollination=transfer of pollen from anther to stigma|Germination=start of growth of a seed into a seedling|Dispersal=movement of seeds away from the parent plant|Embryo=young developing plant inside a seed",
    "Fibre=plant material that adds bulk to food during digestion|Calcium=mineral important in bones and teeth|Iron=mineral needed to form haemoglobin|Vitamin C=vitamin whose severe lack causes scurvy",
    "Habitat=place where an organism normally lives|Herbivore=consumer feeding on plants|Omnivore=consumer feeding on both animals and plants|Predator=organism that hunts and consumes prey"
  ],"Separate the process or category from the structure or example.");
  fill("g9-chemistry",[
    "Element=pure substance made of one type of atom|Compound=two or more elements chemically combined in fixed proportions|Mixture=physically combined substances in variable proportions|Atom=smallest unit retaining the identity of an element",
    null,null,
    "Atomic number=number of protons in an atom|Period=horizontal row of the periodic table|Group=vertical column of the periodic table|Metalloid=element with properties intermediate between metals and nonmetals",
    "Electron=negatively charged subatomic particle|Proton=positively charged nuclear particle|Neutron=uncharged particle in the nucleus|Ion=atom or group of atoms carrying a net charge"
  ],"Compare composition, arrangement and electrical charge separately.");
  fill("g9-physics",["Acoustics=study of sound|Astronomy=study of celestial objects|Geophysics=application of physical principles to Earth|Electromagnetism=study of electric and magnetic interactions"],"Identify the phenomenon being investigated.");
  fill("g9-information-technology",[
    "Rename=change an item’s name without changing its contents|Delete=remove an unwanted item|Restore=return an item from the recycle bin|Sort=arrange files by name, date or size",
    "Server=system providing shared services|Client=device or program requesting a service|Wireless access point=device joining wireless devices to a network|Ethernet=common technology for wired local networks",
    "Row=horizontal line of cells|Column=vertical line of cells|Range=group of cells selected together|Worksheet=single grid of cells within a workbook",
    "Animation=sequence of pictures suggesting movement|Audio=recorded or transmitted sound|Raster=image represented by a grid of pixels|Layer=individually editable part of a composite image",
    "Privacy control=setting that limits who can view a post|Device lock=barrier to opening an unattended screen|Security update=software fix for a known safety issue|Permission=authorisation to use a feature such as the camera",
    "Input=value supplied to a program|Output=result presented by a program|Sequence=instructions carried out in order|Variable=named location for a value that may change"
  ],"Ask what the user or computer is doing with the information.");
  fill("g9-history",[
    "Artefact=object made or modified by people|Fossil=preserved remains or traces of past life|Oral history=recorded memories of people describing their past|Periodisation=dividing the past into meaningful eras",
    "Mesopotamia=ancient region between the Tigris and Euphrates|Hieroglyphs=ancient Egyptian writing using pictorial signs|Indus=river associated with Harappa and Mohenjo-daro|Huang He=river in northern China also known as the Yellow River",
    "Aksum=ancient kingdom associated with monumental stelae|Zagwe=dynasty associated with the rock-hewn churches of Lalibela|Red Sea=sea linking Adulis with overseas trade|Inscription=writing carved into a surface such as stone",
    "Manor=landed estate at the centre of much medieval European farming|Guild=association of craftspeople or merchants|Humanism=Renaissance interest in classical learning and human potential|Byzantine Empire=eastern Roman state centred on Constantinople",
    "Mali=West African empire ruled by Mansa Musa|Caravan=group travelling together on a trade route|Sahara=desert crossed by traders between North and West Africa|Gold=precious metal traded from West Africa for goods including salt",
    "Diaspora=people dispersed from an ancestral homeland|Plantation=large estate growing a commercial crop|Abolitionist=person campaigning to end slavery or the slave trade|Resistance=opposition to imposed control or oppression",
    "Solomonic dynasty=dynasty restored under Yekuno Amlak|Chronicle=written record of events arranged by time|Alliance=agreement to cooperate for a common aim|Migration=movement of people from one region to another",
    "Fasil Ghebbi=royal enclosure in Gondar|Regional lord=local ruler whose power grew when central authority weakened|Caravan trade=long-distance exchange using groups of travelling merchants|Decentralisation=dispersion of authority away from a single centre",
    "Industrial Revolution=shift toward mechanised factory production|Haitian Revolution= uprising that ended colonial rule in Saint-Domingue and led to independence in 1804|Republic=state in which public rule is not headed by a hereditary monarch|Constitution=basic framework defining government powers"
  ],"Place the clue in its time and region. Is it a person, place, record or political change?");
  fill("g9-economics",[
    "Need=essential requirement such as food|Want=desired good or experience beyond a basic requirement|Choice=selecting among available alternatives|Allocation=distribution of limited resources among uses",
    "Traditional economy=system in which customs guide production|Command economy=system dominated by central planning|Private ownership=individuals hold productive assets|Public ownership=the state holds productive assets",
    "Land=natural resources used in production|Wages=payment for labour|Interest=payment for borrowing funds|Enterprise=organising resources and bearing risk",
    "Supply=quantities sellers offer at different prices|Demand=quantities buyers are willing and able to buy at different prices|Substitutes=goods used in place of one another|Complements=goods typically used together",
    "Total cost=sum of fixed and variable costs|Average fixed cost=fixed cost divided by output|Average variable cost=variable cost divided by output|Output=quantity of goods produced",
    "Currency=notes and coins in circulation|Liquidity=ease of using or converting an asset into money|Savings=income kept rather than spent|Purchasing power=quantity of goods a sum of money can buy",
    "Deflation=sustained fall in the general price level|Real GDP=domestic output valued at constant prices|Per capita output=total output divided by population|Labour force=employed people plus unemployed people available for and seeking work",
    "Revenue=income from sales before deducting costs|Loss=amount by which costs exceed revenue|Start-up capital=funds used to begin an enterprise|Innovation=putting a new idea into practical use"
  ],"Check what is being counted, what changes and whether costs have already been deducted.");
  fill(id(9,civ),[
    "Integrity=acting consistently with one’s principles|Empathy=understanding another person’s feelings|Respect=recognising another person’s dignity|Trust=confidence that someone will keep a promise",
    "Consent=permission given freely|Attribution=crediting the original creator|Verification=checking a report against reliable evidence|Misinformation=inaccurate information shared without intent to mislead",
    "Legislature=body that makes laws|Executive=branch that implements laws|Judiciary=branch that settles legal disputes|Amendment=formal change to a legal document",
    "Apprenticeship=learning a skill under an experienced practitioner|Proverb=short saying expressing traditional wisdom|Documentation=creating a lasting record of knowledge|Transmission=passing knowledge between people or generations",
    "Language=shared system of communication|Custom=established social practice|Stereotype=oversimplified belief about a group|Prejudice=preconceived judgement about people",
    "Solidarity=mutual support in pursuit of a shared goal|Participation=taking an active role in decisions|Belonging=feeling accepted as part of a community|Representation=speaking for a group in a forum",
    "Root cause=underlying reason a problem occurs|Alternative=another possible solution|Criterion=standard for comparing solutions|Implementation=putting the selected plan into effect",
    "Treaty=formal agreement under international law|Embassy=permanent diplomatic mission in another country|Ambassador=senior diplomat representing a state|Regional cooperation=neighbouring countries working toward common aims"
  ],"Think about who is involved and which action or institution the clue describes.");
  fill("g9-geography",[
    "Plateau=extensive raised area with a relatively level surface|Escarpment=steep slope separating different levels of land|Lava=molten rock at the surface|Magma=molten rock beneath the surface",
    "Thermometer=instrument measuring temperature|Barometer=instrument measuring atmospheric pressure|Wind vane=instrument showing wind direction|Anemometer=instrument measuring wind speed",
    "Tributary=smaller stream joining a larger river|Confluence=place where rivers meet|Source=place where a river begins|Mouth=place where a river ends",
    "Census=official population count|Birth rate=live births per thousand people per year|Death rate=deaths per thousand people per year|Net migration=immigrants minus emigrants",
    "Pastoralism=livelihood based on raising and herding livestock|Mining=extraction of minerals from the earth|Tourism=travel and services for visitors|Transport=movement of people and goods",
    "Contour ploughing=ploughing along lines of equal elevation|Reforestation=restoring trees on formerly forested land|Windbreak=row of trees protecting fields from wind|Conservation=careful protection and use of resources",
    "Flood=water covering normally dry land|Soil erosion=removal of soil by water or wind|Habitat loss=destruction of places where species live|Recycling=processing discarded materials into usable products",
    "Latitude=angular distance north or south of the equator|Longitude=angular distance east or west of the prime meridian|Equator=parallel at zero degrees latitude|Prime meridian=reference line at zero degrees longitude"
  ],"Name what is observed, then choose the feature, process or measurement that describes it.");
  fill(id(9,pe),[
    "Spectator=person watching an event|Coach=person guiding practice|Official=person applying the rules|Participant=person taking part in an event",
    "Balance=maintaining a stable position|Agility=changing direction rapidly under control|Coordination=using different body parts smoothly together|Reaction time=delay between a signal and the start of a response",
    "Relay=race run in successive team stages|Lane=marked track strip|Discus=flat circular throwing implement|Hurdle=barrier set across a running lane",
    "Corner kick=restart when a defender last touches the ball over their own goal line without a goal|Tackle=challenge for possession of the ball|Header=contact with the ball using the head|Touchline=boundary running along the side of the pitch",
    "Spike=forceful attacking hit toward the opponent’s court|Rotation=clockwise change of positions when gaining the right to serve|Rally=sequence of play from service until the ball is out of play|Net=barrier dividing the two courts",
    "Pivot=turn around a foot kept in place|Assist=pass leading directly to a made basket|Lay-up=short moving shot near the basket|Chest pass=direct two-handed pass from the chest",
    "Goal area=space directly around the goal reserved for the goalkeeper|Throw-off=restart from the centre after a goal|Fast break=quick attack before the defence is organised|Wing=attacking position near the sideline",
    "Inclusion=making room for all abilities to participate|Consent=freely given agreement to take part|Fair play=following both the rules and spirit of sport|Accountability=accepting responsibility for one’s actions"
  ],"Identify the sport first, then decide whether the clue describes a player, skill, rule or value.");
})();

