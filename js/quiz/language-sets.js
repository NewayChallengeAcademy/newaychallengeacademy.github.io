// Original language exercises. The linked books are for further reading.
(() => {
  const bank = window.NEWAY_UNITS;
  const add = (bookId, title, rows, directions, hints, explain, allowTyping = false) => {
    const id = bookId + "-language-1";
    if (bank.some(unit => unit.id === id)) return;
    const book = window.NEWAY_BOOKS.find(book => book.id === bookId);
    const questions = [];
    // Keep each side of a pair in the same grammatical form as its distractors.
    directions.forEach((prompt, side) => {
      rows.forEach((row, i) => {
        const answer = row[1 - side];
        const distractors = [1, 4, 7].map(step => rows[(i + step) % rows.length][1 - side]);
        questions.push({
          id: id + "-" + side + "-" + i,
          prompt: prompt(row[side]), answer, distractors,
          hint: hints[side] || row[2],
          explanation: explain(...row),
          ...(allowTyping ? {} : {force: "mcq"}),
        });
      });
    });
    bank.push({
      id, bookId, number: 1, title, supplement: true, coverage: "Supplementary practice",
      language: book.language, sourceUrl: book.referenceCopy.url, questions,
    });
  };

  add("g1-amharic", "የቃላት መጀመሪያ ፊደል", [
    ["ቤት", "ቤ"], ["ውሃ", "ው"], ["ዛፍ", "ዛ"], ["ልጅ", "ል"], ["ፀሐይ", "ፀ"],
    ["እጅ", "እ"], ["አበባ", "አ"], ["ሙዝ", "ሙ"], ["ዓሣ", "ዓ"], ["ቀለም", "ቀ"],
  ], [
    word => "«" + word + "» በየትኛው ፊደል ይጀምራል?",
    letter => "በ«" + letter + "» የሚጀምረው ቃል የትኛው ነው?",
  ], ["በግራ በኩል ያለውን የመጀመሪያ ፊደል ተመልከቱ።", "የቃላቱን የመጀመሪያ ፊደላት አነጻጽሩ።"],
  (word, letter) => "«" + word + "» የሚጀምረው በ«" + letter + "» ነው።");

  add("g2-amharic", "ነጠላና ብዙ ቁጥር", [
    ["መጽሐፍ", "መጽሐፎች"], ["ወንበር", "ወንበሮች"], ["በር", "በሮች"],
    ["እርሳስ", "እርሳሶች"], ["ደብተር", "ደብተሮች"], ["ድመት", "ድመቶች"],
    ["ጫማ", "ጫማዎች"], ["ቦርሳ", "ቦርሳዎች"], ["ኳስ", "ኳሶች"], ["ወንዝ", "ወንዞች"],
  ], [
    word => "የ«" + word + "» ብዙ ቁጥር ምንድን ነው?",
    word => "የ«" + word + "» ነጠላ ቁጥር ምንድን ነው?",
  ], ["እንደ «ቤት፣ ቤቶች» የቃሉን መጨረሻ ቀይሩ።", "አንድ ብቻ ቢሆን ምን እንለዋለን?"],
  (one, many) => "«" + one + "» አንድን፣ «" + many + "» ደግሞ ከአንድ በላይ የሆኑትን ያመለክታል።");

  const opposite = word => "የ«" + word + "» ተቃራኒ ቃል የትኛው ነው?";
  add("g3-amharic", "ተቃራኒ ቃላት", [
    ["ትልቅ", "ትንሽ", "ዝሆንና ጉንዳንን በመጠን አነጻጽሩ።"],
    ["ረጅም", "አጭር", "የሁለት ገመዶችን ርዝመት አስቡ።"],
    ["ሞቃት", "ቀዝቃዛ", "ሻይና በረዶን አነጻጽሩ።"],
    ["ከባድ", "ቀላል", "ድንጋይና ላባን በክብደት አነጻጽሩ።"],
    ["ሩቅ", "ቅርብ", "ከቤት እስከ ትምህርት ቤት ያለውን ርቀት አስቡ።"],
    ["አዲስ", "አሮጌ", "ዛሬ የተገዛንና ለብዙ ዓመታት ያገለገለን ጫማ አነጻጽሩ።"],
    ["ደረቅ", "እርጥብ", "ልብስ ከመታጠቡ በፊትና እንደታጠበ ምን ይመስላል?"],
    ["ሰፊ", "ጠባብ", "የሁለት መንገዶችን ስፋት አስቡ።"],
    ["ሙሉ", "ባዶ", "የብርጭቆውን ውሃ ሁሉ ስንጠጣ ምን ይቀራል?"],
    ["ብርሃን", "ጨለማ", "ማታ መብራት ሲበራና ሲጠፋ ክፍሉ ምን ይመስላል?"],
  ], [opposite, opposite], [],
  (a, b) => "«" + a + "» እና «" + b + "» ተቃራኒ ትርጉም አላቸው።");

  add("g5-amharic", "ሙያና ተግባር", [
    ["አርሶ አደር", "መሬት አርሶ ሰብል ማምረት", "ዘርና ማረሻ"],
    ["ሸማኔ", "ክር በመጠቀም ጨርቅ መሸመን", "ክርና ማግ"],
    ["አናጢ", "ከእንጨት የቤት ዕቃ መሥራት", "መጋዝና መዶሻ"],
    ["ሐኪም", "በሽታ መርምሮ ሕክምና መስጠት", "ታካሚና መድኃኒት"],
    ["አስተማሪ", "ለተማሪዎች ትምህርት መስጠት", "ክፍልና ሰሌዳ"],
    ["አብራሪ", "አውሮፕላን ማብረር", "አየር ማረፊያና በረራ"],
    ["ጋዜጠኛ", "ዜና ሰብስቦ ለሕዝብ ማቅረብ", "ቃለ መጠይቅና ዘገባ"],
    ["ልብስ ሰፊ", "ጨርቅ ቆርጦ ልብስ መስፋት", "መርፌና መቀስ"],
    ["ሠዓሊ", "ቀለም በመጠቀም ሥዕል መሳል", "ብሩሽና ሸራ"],
    ["አሳ አጥማጅ", "መረብ በመጣል አሳ ማጥመድ", "ሐይቅና ጀልባ"],
  ].map(([a, b, tools]) => [a, b, tools + " አስቡ።"]), [
    role => "የ" + role + " ዋና ተግባር የትኛው ነው?",
    work => "«" + work + "» የማን ሙያ ነው?",
  ], [], (role, work) => "የ" + role + " ሥራ " + work + " ነው።");

  add("g6-amharic", "የባለቤትና የግስ ስምምነት", [
    ["ጻፈ", "ጻፈች"], ["ሳቀ", "ሳቀች"], ["ዘመረ", "ዘመረች"],
    ["ሮጠ", "ሮጠች"], ["ተማረ", "ተማረች"], ["ተኛ", "ተኛች"],
    ["ሠራ", "ሠራች"], ["በላ", "በላች"], ["ገባ", "ገባች"], ["ዋኘ", "ዋኘች"],
  ], [
    verb => "«እሱ " + verb + "።» በሚለው ዓረፍተ ነገር «እሱ» በ«እሷ» ቢተካ ግሱ ምን ይሆናል?",
    verb => "«እሷ " + verb + "።» በሚለው ዓረፍተ ነገር «እሷ» በ«እሱ» ቢተካ ግሱ ምን ይሆናል?",
  ], ["በ«እሷ መጣች» ውስጥ የግሱን መጨረሻ አስተውሉ።", "«መጣች» ወደ «መጣ» ሲቀየር የትኛው ፊደል ቀረ?"],
  (m, f) => "እሱ " + m + "። እሷ " + f + "። ለሴት ባለቤት በግሱ መጨረሻ «ች» ተጨምሯል።", true);

  add("g7-amharic", "የድርጊት ስሞችና ያለፈ ጊዜ ግሶች", [
    ["መጠጣት", "ጠጣ"], ["መሄድ", "ሄደ"], ["መጫወት", "ተጫወተ"],
    ["መክፈት", "ከፈተ"], ["መዝጋት", "ዘጋ"], ["መቀመጥ", "ተቀመጠ"],
    ["መስማት", "ሰማ"], ["መመለስ", "ተመለሰ"], ["መማር", "ተማረ"], ["መሣቅ", "ሣቀ"],
  ], [
    word => "ከ«" + word + "» ጋር የሚዛመደውን የግስ ቅርጽ ምረጡ፡ እሱ ትናንት ___።",
    verb => "«እሱ " + verb + "።» የሚለውን ግስ በ«መ» በሚጀምር ስም ስንገልጽ ምን ይሆናል?",
  ], ["«መብላት» ወደ «በላ» እንደሚቀየር አስቡ።", "ለምሳሌ፣ «በላ» የሚለውን ድርጊት «መብላት» እንለዋለን።"],
  (word, verb) => "«" + word + "» የድርጊቱ ስም ነው። «እሱ " + verb + "» ድርጊቱ መፈጸሙን ይገልጻል።");

  add("g8-amharic", "አዎንታዊና አሉታዊ ግሶች", [
    ["ደረሰ", "አልደረሰም"], ["ተናገረ", "አልተናገረም"], ["ገዛ", "አልገዛም"],
    ["ሸጠ", "አልሸጠም"], ["ተጓዘ", "አልተጓዘም"], ["ጠየቀ", "አልጠየቀም"],
    ["መጣ", "አልመጣም"], ["ተነሳ", "አልተነሳም"], ["መለሰ", "አልመለሰም"], ["ተሳተፈ", "አልተሳተፈም"],
  ], [
    verb => "ጊዜውን ሳትቀይሩ «" + verb + "» የሚለውን ግስ ወደ አሉታዊ ቅርጽ ቀይሩ።",
    verb => "ጊዜውን ሳትቀይሩ «" + verb + "» የሚለውን ግስ ወደ አዎንታዊ ቅርጽ ቀይሩ።",
  ], ["«ጻፈ» ሲካድ «አልጻፈም» ይሆናል።", "በግሱ መጀመሪያና መጨረሻ ያሉትን የክህደት ምልክቶች ለዩ።"],
  (yes, no) => "በ«" + yes + "» ፊት «አል»፣ በመጨረሻው «ም» ሲጨመር «" + no + "» ይሆናል።", true);

  add("g10-amharic", "የልቦለድ አላባውያንና የአጻጻፍ ስልቶች", [
    ["መቼት", "ታሪኩ የሚከናወንበት ጊዜና ቦታ", "«በክረምት ምሽት በጎንደር» የሚለውን ሐረግ አስቡ።"],
    ["ገጸ ባሕርይ", "በታሪኩ ውስጥ ድርሻ ያለው ተዋናይ", "ድርጊቱን የሚፈጽመው ማን ነው?"],
    ["ሴራ", "የታሪኩ ድርጊቶች በምክንያትና በውጤት የተያያዙበት አደረጃጀት", "አንድ ክስተት ለሌላው እንዴት መንገድ ከፈተ?"],
    ["ግጭት", "በተቃራኒ ፍላጎቶች ወይም ኃይሎች መካከል የሚኖር ትግል", "ተዋናዩ ዓላማውን እንዳያሳካ ምን አገደው?"],
    ["ጭብጥ", "በታሪኩ የሚተላለፈው ዋና ሐሳብ", "ታሪኩ በጥቅሉ ስለ ሕይወት ምን ይላል?"],
    ["ተራኪ", "ታሪኩን ለአንባቢ የሚያቀርብ ድምፅ", "ታሪኩን የሚነግረን ማን ነው?"],
    ["ምልልስ", "በገጸ ባሕርያት መካከል የሚደረግ ውይይት", "አንዱ ሲጠይቅ ሌላው ይመልሳል።"],
    ["አነጻጻሪ ዘይቤ", "እንደ «እንደ» ያለ የማመሳሰያ ቃል በመጠቀም ሁለት ነገሮችን ማነጻጸር", "ምሳሌ፡ እንደ ንብ ታታሪ ነች።"],
    ["ሰውኛ ዘይቤ", "ሰው ላልሆነ ነገር የሰውን ባሕርይ መስጠት", "ምሳሌ፡ ጨረቃ ፈገግ አለች።"],
    ["የተጋነነ አገላለጽ", "ለአጽንዖት ሲባል ነገርን ከእውነታው እጅግ አብልጦ መግለጽ", "ምሳሌ፡ ሺህ ጊዜ ጠራሁህ!"],
  ], [
    term => "በሥነ ጽሑፍ ውስጥ «" + term + "» ምን ማለት ነው?",
    meaning => "«" + meaning + "» የሚለው የየትኛው ቃል ትርጉም ነው?",
  ], [], (term, meaning, example) => term + "፡ " + meaning + "። " + example);

  const faallaa = word => "Faallaan jecha “" + word + "” isa kami?";
  add("g7-afaan-oromo", "Jechoota faallaa", [
    ["guddaa", "xiqqaa", "Hamma arbaa fi hantuutaa wal bira qabi."],
    ["dheeraa", "gabaabaa", "Dheerina funyoo lamaa yaadi."],
    ["ho'aa", "qabbanaa'aa", "Shaayii amma danfee fi bishaan cabbii yaadi."],
    ["ulfaataa", "salphaa", "Ulfaatina dhagaa fi baallee wal bira qabi."],
    ["fagoo", "dhihoo", "Fageenya mana keetii fi mana barumsaa yaadi."],
    ["haaraa", "moofaa", "Kophee har'a bittee fi kan waggaa hedduu uffatte yaadi."],
    ["bal'aa", "dhiphaa", "Bal'ina karaa konkolaataa fi daandii miilaa wal bira qabi."],
    ["gammachuu", "gadda", "Yeroo oduu gaarii fi oduu hamaa dhageessu maaltu sitti dhaga'ama?"],
    ["guyyaa", "halkan", "Yeroo aduun baatuu fi yeroo aduun seentu yaadi."],
    ["bitaa", "mirga", "Kallattii harka kee lamaan yaadi."],
  ], [faallaa, faallaa], [], (a, b) => "Jechoonni “" + a + "” fi “" + b + "” hiika faallaa qabu.");

  add("g10-afaan-oromo", "Gochima: yeroo darbe", [
    ["dubbisuu", "dubbise", "kitaaba dubbise"],
    ["barreessuu", "barreesse", "xalayaa barreesse"],
    ["banuu", "bane", "balbala bane"],
    ["bituu", "bite", "qalama bite"],
    ["deemuu", "deeme", "gara mana barumsaa deeme"],
    ["dhufuu", "dhufe", "magaalaa irraa dhufe"],
    ["barachuu", "barate", "Afaan Oromoo barate"],
    ["nyaachuu", "nyaate", "nyaata nyaate"],
    ["dhuguu", "dhuge", "bishaan dhuge"],
    ["taphachuu", "taphate", "kubbaa taphate"],
  ], [
    verb => "Gochima “" + verb + "” jedhuuf bifa yeroo darbee filadhu: Inni kaleessa ___.",
    past => "“Inni kaleessa " + past + ".” Gochimni kun bifa “-uu”tiin akkamitti barreeffama?",
  ], ["Fakkeenyaaf, “hojjechuu” yeroo darbe keessatti “inni hojjete” ta'a.",
    "Fakkeenyaaf, “inni hojjete” irraa gara “hojjechuu”tti deebi'i."],
  (verb, past, example) => "“" + verb + "” → “" + past + "”. Fakkeenyaaf: Inni kaleessa " + example + ".");
})();
