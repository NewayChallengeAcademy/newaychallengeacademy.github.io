// Each lesson uses its orbitVisuals title. Older readers also get the second part.
(() => {
  "use strict";

  const lessons = {
    "How lungs work": {
      am: [
        "ስንተነፍስ አየር በአየር ቧንቧ በኩል ወደ ሳንባችን ይገባል። ከአየሩ ውስጥ ኦክስጅን ወደ ደማችን ይገባል። ትንፋሻችንን ስናወጣ ካርቦን ዳይኦክሳይድ ይወጣል።",
        "ከሳንባ በታች ያለው ዳያፍራም የተባለው ጡንቻ ሲኮማተር ወደ ታች ይወርዳል። የደረት ክፍተት ይሰፋል፤ አየርም ወደ ሳንባ ይገባል። የጋዞቹ ልውውጥ የሚካሄደው በጥቃቅን የአየር ከረጢቶችና በዙሪያቸው ባሉ የደም ሥሮች መካከል ነው።"
      ],
      om: [
        "Yeroo hafuura fudhannu qilleensi ujummoo qilleensaa keessa darbee somba keenya seena. Oksijiiniin qilleensa keessaa gara dhiiga keenyaatti darba. Yeroo hafuura baafannu kaarboon daayi'oksaayidiin ba'a.",
        "Maashaan somba jala jiru daayaafiraamii jedhama. Yeroo inni kottoonfatee gadi bu'u, iddoon qoma keessaa bal'atee qilleensi somba seena. Jijjiirraan gaasotaa korojoo qilleensaa xixiqqoo fi ujummoolee dhiigaa isaan marsan gidduutti raawwatama."
      ]
    },
    "Inside a volcano": {
      am: [
        "ከመሬት በታች ያለ የቀለጠ ድንጋይ ማግማ ይባላል። በእሳተ ገሞራ አፍ በኩል ሲወጣ ላቫ እንለዋለን። ላቫው ሲቀዘቅዝ ጠጣር ድንጋይ ይሆናል።",
        "ማግማ በድንጋይ ስንጥቆች በኩል ወደ ላይ ሊወጣ ይችላል። በውስጡ ያሉ የጋዝ አረፋዎች ሲሰፉ ወደ ላይ ይገፉታል። ጋዙ በወፍራም ማግማ ውስጥ ከታሰረ ግፊቱ ጨምሮ ፍንዳታ ሊያስከትል ይችላል።"
      ],
      om: [
        "Dhagaan baqee lafa jala jiru maagmaa jedhama. Yeroo inni afaan volkaanoo keessaa ba'u laavaa jedhama. Laavaan yeroo qabbanaa'u jabaatee dhagaa ta'a.",
        "Maagmaan baqaqa dhagaa keessa ol ba'uu danda'a. Gaasiin isa keessa jiru yeroo babal'atu maagmaa ol dhiiba. Gaasiin maagmaa furdaa keessatti yoo hafe dhiibbaan dabalee dho'iinsa fiduu danda'a."
      ]
    },
    "Photosynthesis in a leaf": {
      am: [
        "ዕፅዋት ምግባቸውን ራሳቸው ያዘጋጃሉ። አረንጓዴ ቅጠል የፀሐይን ብርሃን ተጠቅሞ ከውሃና ከካርቦን ዳይኦክሳይድ ስኳር ይሠራል። ኦክስጅንም ይለቃል።",
        "ሥሮች ውሃ ይመጥጣሉ፤ ካርቦን ዳይኦክሳይድ ደግሞ በቅጠሉ ላይ ባሉ ጥቃቅን ቀዳዳዎች ይገባል። ክሎሮፊል ብርሃንን ይስባል። በፎቶሲንተሲስ ሂደት የብርሃን ኃይል ወደ ኬሚካላዊ ኃይል ተለውጦ በስኳር ውስጥ ይከማቻል።"
      ],
      om: [
        "Biqiltoonni nyaata isaanii ofuma isaanii qopheeffatu. Baalli magariisaan ifa aduutti fayyadamee bishaanii fi kaarboon daayi'oksaayidii irraa sukkaara oomisha. Oksijiiniis gadhiisa.",
        "Hiddi bishaan xuuxa. Kaarboon daayi'oksaayidiin qaawwa xixiqqoo baala irra jiruun seena. Kilorofiiliin ifa xuuxa. Adeemsa footoosinteesisii keessatti anniisaan ifaa gara anniisaa keemikaalaatti jijjiiramee sukkaara keessatti kuufama."
      ]
    },
    "The water cycle": {
      am: [
        "ፀሐይ ውሃን ስታሞቀው ከፊሉ ትነት ሆኖ ወደ ላይ ይወጣል። ትነቱ ሲቀዘቅዝ ትንንሽ የውሃ ጠብታዎች ይፈጠራሉ። ጠብታዎቹ ደመና ይሠራሉ። ውሃው በዝናብ መልክ ወደ መሬት ይመለሳል።",
        "ፈሳሽ ውሃ ወደ ጋዝ የሚለወጥበት ሂደት ትነት ይባላል። የደመና ጠብታዎች ሲያድጉና ሲከብዱ ይወርዳሉ። የዝናብ ውሃ በመሬት ላይ ወደ ወንዞች ይፈሳል ወይም ወደ አፈር ውስጥ ይሰርጋል።"
      ],
      om: [
        "Aduun bishaan yeroo ho'istu bishaan keessaa muraasni hurka ta'ee ol ba'a. Hurki yeroo qabbanaa'u copha bishaanii xixiqqootti jijjiirama. Cophawwan kun duumessa uumu. Bishaanis rooba ta'ee gara lafaatti deebi'a.",
        "Bishaan dhangala'aan gara hurkaatti jijjiiramuun hurka'uu jedhama. Cophawwan duumessa keessaa guddachaa deemanii yeroo ulfaatan ni kufu. Bishaan roobaa irra lafaatiin gara laggeeniitti yaa'a yookaan biyyee keessa seena."
      ]
    },
    "Planets in order from the Sun": {
      am: [
        "ፀሐይ ኮከብ ናት። ምድራችንን ጨምሮ ስምንት ፕላኔቶች በፀሐይ ዙሪያ ይዞራሉ። ለፀሐይ በጣም የቀረበችው ሜርኩሪ ናት። ምድር ሦስተኛ፣ ኔፕቱን ደግሞ ስምንተኛ ናት።",
        "ከፀሐይ በቅርበት ቅደም ተከተል አራቱ ድንጋያማ ፕላኔቶች ሜርኩሪ፣ ቬነስ፣ ምድርና ማርስ ናቸው። ቀጥሎ ጁፒተር፣ ሳተርን፣ ዩራነስና ኔፕቱን ይገኛሉ። የፀሐይ የስበት ኃይል ፕላኔቶቹን በምሕዋራቸው ላይ ያቆያቸዋል።"
      ],
      om: [
        "Aduun urjii dha. Lafti keenya dabalatee pilaaneetonni saddeet aduu naanna'u. Meerkuriin aduutti hundumaa caalaa dhihaata. Lafti sadaffaa, Neeptuuniin immoo saddeettaffaa dha.",
        "Aduu irraa jalqabnee yoo lakkoofne pilaaneetonni dhagaa afran Meerkurii, Veenasii, Lafa fi Maarsii dha. Itti aansuun Juupitara, Saatarnii, Yuuraanasii fi Neeptuunii arganna. Humni harkisa aduu pilaaneetonni kun daandii isaanii irra akka naanna'an taasisa."
      ]
    },
    "Blood flow through the heart": {
      am: [
        "ልብ ደም የሚረጭ ጡንቻ ነው። የልብ ቀኝ ክፍል ደምን ወደ ሳንባ ይልካል። የግራ ክፍሉ ደግሞ ከሳንባ ኦክስጅን ይዞ የተመለሰውን ደም ወደ መላ ሰውነት ይልካል።",
        "ከሰውነት የተመለሰው ደም በቀኝ የላይኛው ክፍል ገብቶ ወደ ታችኛው ክፍል ያልፋል። ከዚያ ወደ ሳንባ ይሄዳል። ከሳንባ ሲመለስ በግራ ከላይ ወደ ታች ያልፋል። የልብ ቫልቮች ደም ወደ ኋላ እንዳይፈስ ይከላከላሉ።"
      ],
      om: [
        "Onneen maashaa dhiiga raabsu dha. Gama mirgaa onneetu dhiiga gara sombaatti erga. Gama bitaa onneetu dhiiga somba irraa oksijiinii fudhatee deebi'e gara qaama hundaatti erga.",
        "Dhiigni qaama irraa deebi'u kutaa gubbaa mirgaa seenee gara kutaa jalaa mirgaatti darba. Achiis gara sombaatti deema. Yeroo somba irraa deebi'u kutaa gubbaa bitaa seenee gara kutaa jalaa bitaatti darba. Vaalvoonni onnee dhiigni duubatti akka hin deebine ittisu."
      ]
    },
    "DNA and its matching bases": {
      am: [
        "ዲኤንኤ ሕያዋን ፍጥረታት እንዴት እንደሚያድጉ የሚወስን መረጃ ይይዛል። የተጠማዘዘ መሰላል ይመስላል። በየደረጃው A ከ T ጋር፣ C ደግሞ ከ G ጋር ይጣመራል።",
        "ሁለቱን ክሮች የሚያገናኙት በእነዚህ ጥንዶች መካከል ያሉ የሃይድሮጅን ትስስሮች ናቸው። ዲኤንኤ ሲባዛ ክሮቹ ይለያያሉ። እያንዳንዱ ክር ለአዲሱ ተጣማጅ ክር እንደ አብነት ያገለግላል።"
      ],
      om: [
        "DNA odeeffannoo waa'ee guddina lubbu qabeeyyii of keessaa qaba. Sadarkaa micciirame fakkaata. Tokkoon tokkoon ejjennaa isaa cimdii dha. A fi T, akkasumas C fi G walitti cimdaa'u.",
        "Hidhoonni haayidiroojiinii cimdiiwwan kana gidduu jiran fo'aa lamaan walitti qabu. Yeroo DNA of baay'isu fo'aan lamaan addaan ba'u. Tokkoon tokkoon isaanii fo'aa haaraa isa waliin cimdaa'uuf fakkeenya ta'a."
      ]
    },
    "Animal and plant cells": {
      am: [
        "እንስሳትና ዕፅዋት ሕዋሳት ከሚባሉ ጥቃቅን ሕያዋን ክፍሎች የተሠሩ ናቸው። የዕፅዋት ሕዋሳት ጠንካራ የውጭ ግድግዳ አላቸው።",
        "በሁለቱም ዓይነት ሕዋሳት በተለምዶ ዲኤንኤ የያዘ ኒውክሊየስና ከምግብ ኃይል ለማግኘት የሚረዱ ማይቶኮንድሪያ ይገኛሉ። አረንጓዴ የዕፅዋት ሕዋሳት ውስጥ ፎቶሲንተሲስ የሚካሄደው በክሎሮፕላስት ውስጥ ነው።"
      ],
      om: [
        "Bineensonnii fi biqiltoonni kutaalee xixiqqoo lubbuu qaban irraa ijaaraman. Kutaaleen kun seelota jedhamu. Seelonni biqiltootaa alaan dallaa jabaa qabu.",
        "Seelonni lameenuu yeroo baay'ee niwukilasii DNA qabuu fi maayitookondiriyaa nyaata irraa anniisaa argachuuf gargaaru qabu. Seelota magariisa biqiltootaa keessatti footoosinteesisiin kilooroopilaastii keessatti raawwatama."
      ]
    },
    "Inside an atom of helium-4": {
      am: [
        "አቶሞች ቁስ አካልን የሚገነቡ ጥቃቅን ቅንጣቶች ናቸው። በዚህ የሂሊየም አቶም መሀል ሁለት ፕሮቶኖችና ሁለት ኒውትሮኖች አሉ። በዙሪያቸው ሁለት ኤሌክትሮኖች ይገኛሉ።",
        "ፕሮቶኖቹ አዎንታዊ፣ ኤሌክትሮኖቹ ደግሞ አሉታዊ ክስ አላቸው። ኒውትሮኖቹ ክስ የላቸውም። የአቶሙ ጠቅላላ ክስ ዜሮ ነው። በሂሊየም-4 ውስጥ 4 የፕሮቶኖችና የኒውትሮኖች ብዛት ድምር ነው።"
      ],
      om: [
        "Atoomonni kutaalee xixiqqoo wantootni irraa ijaaraman dha. Gidduu atoomii hiiliyeemii kanaa pirootoonota lamaa fi niwutiroonota lamatu jira. Naannoo isaanii immoo elektiroonota lamatu jira.",
        "Pirootoonni chaarjii poozatiivii, elektiroononni immoo chaarjii negaatiivii qabu. Niwutiroononni chaarjii hin qaban. Walitti qabaan chaarjii atoomii kanaa zeeroo dha. Lakkoofsi 4 hiiliyeemii-4 keessatti ida'ama baay'ina pirootoonotaa fi niwutiroonotaa agarsiisa."
      ]
    },
    "The Pythagorean theorem": {
      am: [
        "በሥዕሉ ላይ በትንሽ ካሬ የተለየውን ማዕዘን ተመልከት። እዚያ የሚገናኙት ጎኖች ርዝመት 3 እና 4 ነው። ከማዕዘኑ ትይዩ ያለው ረጅሙ ጎን 5 ይለካል።",
        "በቀጤ ሦስት ማዕዘን ውስጥ 90° የሚፈጥሩትን ጎኖች a እና b፣ ረጅሙን ጎን c እንበል። የፓይታጎረስ ሕግ a² + b² = c² ይላል። ስለዚህ c = √(3² + 4²) = √25 = 5።"
      ],
      om: [
        "Golee rogarfee xiqqaadhaan mallatteeffame ilaali. Dheerinni rogoota achitti wal qunnaman lamaanii 3 fi 4 dha. Rogni hundumaa caalaa dheeraan golee sanaan wal faallaa jira. Dheerinni isaa 5 dha.",
        "Rog-sadee keessatti rogoonni a fi b kofa 90° yoo uuman, roga kofa kanaan wal faallaa jiru c haa jennu. Ti'ooramiin Paayitaagaras a² + b² = c² jedha. Kanaaf c = √(3² + 4²) = √25 = 5."
      ]
    },
    "Where an earthquake starts": {
      am: [
        "ከመሬት በታች ያሉ ድንጋዮች በድንገት እርስ በርሳቸው ሲንሸራተቱ የመሬት መንቀጥቀጥ ይጀምራል። ንዝረቱም በሞገድ መልክ ይሰራጫል።",
        "በስንጥቁ ሁለት ጎን ያሉ ድንጋዮች በሰበቃ ምክንያት ተያይዘው ሊቆዩ ይችላሉ። መንሸራተት የሚጀምርበት ነጥብ የንዝረቱ መነሻ ነው። በቀጥታ ከዚያ በላይ በመሬት ገጽ ላይ ያለው ነጥብ ኤፒሴንተር ይባላል።"
      ],
      om: [
        "Dhagaaleen lafa jala jiran yeroo akka tasaa wal irra mucucaatan kirkirri lafaa jalqaba. Kirkirri kun akka dambaliitti kallattii adda addaatiin tamsa'a.",
        "Dhagaaleen gamaa gamana baqaqa lafaa jiran sababa rigataatiin wal qabanii turuu danda'u. Bakki isaan itti mucucaachuu jalqaban madda kirkiraa ti. Bakki fuula lafaa irratti kallattiidhaan madda sana gubbaa jiru epiiseentara jedhama."
      ]
    },
    "Equal fractions": {
      am: [
        "በመጀመሪያው ሥዕል ከሁለት እኩል ክፍሎች አንዱ ሰማያዊ ነው። በሁለተኛው ከአራት እኩል ክፍሎች ሁለቱ ሰማያዊ ናቸው። የተቀባው ቦታ እኩል ነው፤ 1/2 = 2/4።",
        "ከክፍልፋዩ መስመር በታች ያለው ቁጥር ሙሉው ስንት እኩል ክፍሎች እንዳሉት ያሳያል። የላይኛው ቁጥር የወሰድናቸውን ክፍሎች ይቆጥራል። ሁለቱንም በአንድ ዓይነት ከዜሮ የተለየ ቁጥር ስናባዛ ዋጋው አይለወጥም፤ 2/4 = 4/8።"
      ],
      om: [
        "Fakkii jalqabaa irratti kutaalee walqixa lama keessaa tokko halluu cuquliisaa qaba. Isa lammaffaa irratti kutaalee walqixa afur keessaa lamatu halluu kana qaba. Bakki dibame walqixa. Kanaaf 1/2 = 2/4.",
        "Lakkoofsi sarara firaakshinii jala jiru guutuun tokko bakka walqixa meeqatti akka qoodame agarsiisa. Inni gubbaa immoo kutaalee fudhanne lakkaa'a. Lamaan isaanii lakkoofsa tokkoon yoo baay'isne, lakkoofsi sun zeeroo yoo ta'uu baate gatiin firaakshinichaa hin jijjiiramu. Fakkeenyaaf 2/4 = 4/8."
      ]
    },
    "The path of food": {
      am: [
        "የምግብ መፈጨት በአፍ ይጀምራል። አኝከን የዋጥነው ምግብ በምግብ ቧንቧ በኩል ወደ ጨጓራ ይወርዳል። ጨጓራ ምግቡን ያደባልቃል። ትንሹ አንጀት ንጥረ ምግቦችን፣ ትልቁ አንጀት ደግሞ ተጨማሪ ውሃ ይመጥጣል።",
        "በምራቅ ውስጥ ያለ ኢንዛይም ስታርችን መፍጨት ይጀምራል። የምግብ ቧንቧ ጡንቻዎች እየተኮማተሩ ምግቡን ወደ ጨጓራ ይገፋሉ። እዚያም አሲድና ኢንዛይሞች ፕሮቲኖችን ለመፍጨት ይረዳሉ።"
      ],
      om: [
        "Bullaa'insi nyaataa afaan keessatti jalqaba. Nyaanni alanfannee liqimsinu ujummoo nyaataa keessa darbee gara garaachaatti deema. Garaachi nyaata walitti maka. Mar'imaan qal'aan soorata xuuxa. Mar'imaan furdaan immoo bishaan dabalataa xuuxa.",
        "Inzaayimiin hancufa keessa jiru istaarchii caccabsuu jalqaba. Maashaaleen ujummoo nyaataa walitti kottoonfachuun nyaata gara garaachaatti dhiibu. Achitti asiidii fi inzaayimoonni pirootiinii caccabsuuf gargaaru."
      ]
    },
    "Energy in a food chain": {
      am: [
        "ሣር የፀሐይ ብርሃንን ተጠቅሞ ምግብ ይሠራል። ጥንቸል ሣሩን በመብላት ኃይል ታገኛለች። ቀበሮ ደግሞ ጥንቸሏን በመብላት ኃይል ያገኛል። ቀስቶቹ ኃይል የሚተላለፍበትን አቅጣጫ ያሳያሉ።",
        "በዚህ የምግብ ሰንሰለት ውስጥ ሣሩ አምራች፣ ጥንቸሏ የመጀመሪያ ደረጃ ተጠቃሚ፣ ቀበሮው ደግሞ የሁለተኛ ደረጃ ተጠቃሚ ነው። የተያያዙ የምግብ ሰንሰለቶች የምግብ ድር ይፈጥራሉ።"
      ],
      om: [
        "Margi ifa aduutti fayyadamee nyaata qopheeffata. Illeettiin marga nyaattee anniisaa argatti. Jeedalli immoo illeettii nyaatee anniisaa argata. Xiyyonni kallattii anniisaan itti darbu agarsiisu.",
        "Sansalata nyaataa kana keessatti margi oomishtuu dha. Illeettiin fayyadamtuu sadarkaa tokkoffaa, jeedalli immoo fayyadamaa sadarkaa lammaffaa dha. Sansalatni nyaataa hedduun walitti hidhamuun saaphana nyaataa uumu."
      ]
    },
    "A closed electric circuit": {
      am: [
        "ሽቦዎቹ ሁለቱን የባትሪ ጫፎች በአምፖሉ በኩል ሲያገናኙ የተሟላ ዑደት ይፈጠራል። አምፖሉም ይበራል። ማብሪያ ማጥፊያው ዑደቱን ሲያቋርጥ አምፖሉ ይጠፋል።",
        "ባትሪው በሁለቱ ጫፎች መካከል የቮልቴጅ ልዩነት ይፈጥራል። በዚህ አንድ መንገድ ባለው ዝግ ዑደት ውስጥ በሁሉም ክፍሎች እኩል መጠን ያለው የኤሌክትሪክ ፍሰት ያልፋል። አምፖሉ የኤሌክትሪክ ኃይልን ወደ ብርሃንና ሙቀት ይለውጣል።"
      ],
      om: [
        "Shiboon fiixeewwan baatirii lamaan karaa ampuulii walitti hidhee geengoo guutuu yoo uume ampuuliin ni ibsa. Yeroo iswiichiin karaa kana addaan kutu ampuuliin ni dhaama.",
        "Baatiriin fiixeewwan isaa lamaan gidduutti garaagarummaa voolteejii uuma. Sarkiyuutii cufamaa karaa tokko qofa qabu kana keessatti kaarentiin walqixaan kutaa hunda keessa darba. Ampuuliin anniisaa elektirikii gara ifaa fi ho'aatti jijjiira."
      ]
    }
  };

  function languageOf(query) {
    // An explicit language request takes precedence over the language of the question.
    if (/\bin english\b|\benglish only\b|\benglish please\b|በእንግሊ[ዝዘ]ኛ|\bafaan ingiliffaa\b/i.test(query)) return null;
    if (/\bamharic\b|\bafaan amaaraa\b|በአማርኛ/i.test(query)) return "am";
    if (/\b(?:afaan\s*)?orom(?:oo?|iffaa?|ooffaa?)\b|በኦሮምኛ|በኦሮሚኛ|በአፋን ኦሮሞ/i.test(query)) return "om";
    if (/[\u1200-\u135a]/.test(query)) return "am";
    if (/\b(?:maal\w*|akkam\w*|maaliif|yoom|eessa\w*|meeqa\w*|ibsi\w*|naaf|barbaada|hojj?ata|jedhama|somba\w*|hargansuu|volkaanoo\w*|ibiddaa|footoosintees\w*|bishaan\w*|sirna|pilaaneet\w*|onnee\w*|dhiigaa|seelii\w*|atoom\w*|paayitaagaras|kirkira|firaakshinii\w*|bullaa\w*|nyaataa|sarkiyuut\w*)\b/i.test(query)) return "om";
    return null;
  }

  window.orbitLanguage = function (question, topic, grade) {
    if (typeof question !== "string" || !Object.hasOwn(lessons, topic)) return null;
    const lang = languageOf(question.normalize("NFC").replace(/\s+/g, " "));
    if (!lang) return null;
    const parts = lessons[topic][lang];
    const explanation = grade >= 1 && grade <= 4 ? parts[0] : parts.join(" ");
    return { explanation, lang };
  };
})();
