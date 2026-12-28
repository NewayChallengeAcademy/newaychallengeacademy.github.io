// Local English mini-lessons. Unknown questions fall through to Orbit.
(() => {
  "use strict";
  const lessons=new Map(), pairs=new Map();
  function topic(names,answer) {
    for (const key of names.split("|")) lessons.set(key,answer);
  }
  const pairKey=(a,b)=>[a,b].sort().join("|");
  function pair(a,b,answer){pairs.set(pairKey(a,b),answer);}
  topic("grammar|english grammar","Grammar is how words fit together to make meaning. In “She runs,” the verb “runs” agrees with “she.” With “they,” we say “They run.”");
  topic("parts of speech|eight parts of speech|8 parts of speech","The traditional eight are noun (bird), pronoun (it), verb (flies), adjective (small), adverb (quickly), preposition (above), conjunction (and) and interjection (wow). A word’s job depends on its sentence.");
  topic("noun|nouns","A noun names a person, place, thing or idea. In “Selam loves music,” both “Selam” and “music” are nouns.");
  topic("proper noun|proper nouns|common noun|common nouns","A common noun names a kind of thing, like “city.” A proper noun names a particular one, like “Addis Ababa.” Capitalize proper nouns.");
  topic("countable noun|countable nouns|uncountable noun|uncountable nouns","You can count chairs directly, so “chair” is countable. “Water” is usually uncountable. Say “some water” or count units such as “two cups of water.”");
  topic("pronoun|pronouns","A pronoun can take the place of a noun phrase. “Hana is here. She is reading.” The word “she” stands for Hana.");
  topic("verb|verbs","A verb expresses an action, event or state. “Runs” shows action in “He runs.” “Is” shows a state in “He is tired.”");
  topic("regular verbs|irregular verbs|irregular verb|regular verb","Regular verbs form the past and past participle with an -ed ending, as in “walk, walked, walked.” Irregular verbs have other patterns, as in “go, went, gone.”");
  topic("transitive verb|transitive verbs|intransitive verb|intransitive verbs","A transitive use takes a direct object. In “She opened the door,” the door receives the action. In “The door opened,” the same verb is intransitive because it has no object.");
  topic("auxiliary verbs|helping verbs|auxiliary verb|helping verb","A helping verb works with the main verb. In “They have finished,” “have” helps form the present perfect. In “Do you swim?” “do” helps form a question.");
  topic("modal verbs|modals|modal verb","Modals express ideas such as ability, possibility or obligation. In “She can swim,” “can” shows ability. Use the base verb after can, could, may, might, must, shall, should, will or would.");
  topic("adjective|adjectives","An adjective describes a noun or pronoun. “Green” describes “bag” in “a green bag.” It can also follow a linking verb, as in “The bag is green.”");
  topic("adverb|adverbs","An adverb can describe a verb, an adjective or another adverb. In “She sings very softly,” “softly” tells how she sings and “very” tells how softly.");
  topic("comparatives|comparative adjectives|superlatives|superlative adjectives|degrees of comparison","Compare two things with a comparative, as in “taller than” or “more useful than.” Pick the highest degree in a group with a superlative, as in “the tallest” or “the most useful.” Good becomes better, then best.");
  topic("preposition|prepositions","A preposition shows a relationship such as place, time or direction. “Under” links the cat to the table in “The cat slept under the table.”");
  topic("in on at|at on in|in at on|on in at|on at in|at in on|prepositions of time","For time, use “at” for a clock time, “on” for days and dates, and “in” for months or years. “We meet at 9 on Monday in May.” For place, try “at the gate,” “on the desk” and “in the room.”");
  topic("conjunction|conjunctions","A conjunction connects words, phrases or clauses. “And” adds an idea, “but” signals a contrast and “because” gives a reason. “I stayed home because it rained.”");
  topic("interjection|interjections","An interjection expresses a reaction. In “Wow, that was fast!” the interjection is “Wow.”");
  topic("article|articles|english articles|definite article|indefinite article","Use “a” or “an” to introduce one countable thing. Use “the” when the listener can identify it. “I saw a bird. The bird was blue.” General plural nouns often need no article, as in “Birds fly.”");
  topic("a an the|a an and the|a an|a or an|indefinite articles","The first sound decides. Use “a” before a consonant sound, as in “a university,” and “an” before a vowel sound, as in “an hour.” Use “the” when you mean a specific thing the listener can identify.");
  topic("subject and object|subject object|subject of a sentence|object of a sentence","In “Amina kicked the ball,” the subject is “Amina” and the direct object is “the ball.” Ask who kicked, then ask what she kicked.");
  topic("subject verb agreement|subject and verb agreement|subject verb concord|verb agreement","Match the verb to the subject. In the simple present, use “she plays” and “they play.” In “The box of pencils is heavy,” the subject is “box.” The nearby plural word “pencils” does not control the verb.");
  topic("clause|clauses|types of clauses|independent clause|dependent clause|main clause|subordinate clause|independent clauses|dependent clauses","A clause usually contains a subject and a verb. “We went home” can stand alone, so it is independent. “Because it rained” needs a main clause, so it is dependent. Together they make “We went home because it rained.”");
  topic("phrase|phrases","A phrase is a group of words that works as a unit. In “The little bird sang in the tree,” “the little bird” is a noun phrase and “in the tree” is a prepositional phrase.");
  topic("noun clause|noun clauses","A noun clause does a noun’s job. In “I know what you mean,” the clause “what you mean” is the object of “know.”");
  topic("relative clause|relative clauses|adjective clause|adjective clauses","A relative clause describes a noun. In “The girl who won is my friend,” “who won” identifies the girl. Use commas around extra information, as in “Sara, who won, is my friend.”");
  topic("adverb clause|adverbial clause|adverb clauses|adverbial clauses","An adverbial clause gives information such as time, reason or condition. In “We ate when the bus arrived,” the clause “when the bus arrived” tells when we ate.");
  topic("sentence|sentences","A complete sentence expresses a complete thought. “Birds sing” has a subject and a verb. A command such as “Listen!” has an understood subject, “you.”");
  topic("sentence types|types of sentences|four types of sentences|4 types of sentences|kinds of sentences","By purpose, a sentence can state something (“We won.”), ask a question (“Did we win?”), give a command (“Play!”) or express strong feeling (“What a game!”). By structure, the four types are simple, compound, complex and compound-complex.");
  topic("sentence structure|sentence structures|types of sentence structure|simple sentence|simple sentences|compound sentence|compound sentences|complex sentence|complex sentences|compound complex sentence|compound complex sentences","A simple sentence has one independent clause. “I ran.” A compound sentence joins two or more independent clauses. “I ran, and she walked.” A complex sentence adds a dependent clause. “I ran because I was late.” A compound-complex sentence has both. “I ran because I was late, but she walked.”");
  topic("active voice|passive voice|active and passive voice|active passive voice|passive|change active voice to passive voice|change active to passive|form the passive voice","In active voice, the subject does the action. “Sara wrote the letter.” In passive voice, the subject receives it. “The letter was written by Sara.” Move the object to the front, keep the tense with a form of “be,” then add the past participle. You can leave out the doer if it is unknown or unimportant.");
  topic("direct speech|indirect speech|reported speech|direct and indirect speech","Direct speech quotes someone’s words. Sara said, “I am tired.” Reported speech gives the meaning. Sara said that she was tired. Adjust pronouns and time expressions to fit the new speaker and time. After a past reporting verb, the tense often shifts back.");
  topic("gerund|gerunds|infinitive|infinitives|gerunds and infinitives","A gerund is an -ing form used like a noun. “Swimming is fun.” A to-infinitive uses “to” and the base verb. “I want to swim.” Different verbs take different forms. Say “enjoy swimming” and “want to swim.”");
  topic("participle|participles|past participle|present participle","The present participle ends in -ing, as in “She is writing.” The past participle appears in perfect forms and passive voice, as in “She has written” and “It was written.”");
  topic("punctuation|punctuation marks","A full stop ends a statement. A question mark ends a direct question. A comma can separate items in a list. An apostrophe can mark possession or missing letters.");
  topic("comma|commas","Use commas to separate list items, set off extra information and mark the end of an introductory clause. “When the bell rang, we left.” A comma alone generally cannot join two independent sentences.");
  topic("apostrophe|apostrophes","An apostrophe can show possession, as in “the girl’s bag” or “the girls’ bags.” It also marks missing letters in contractions such as “don’t.” Ordinary plurals like “books” need no apostrophe.");
  topic("semicolon|semicolons","A semicolon can join closely related independent clauses. Each side should work as a complete sentence. It can also separate complex list items that already contain commas.");
  topic("question tag|question tags|tag questions","A common pattern pairs a positive statement with a negative tag and a negative statement with a positive tag. Match the helping verb and subject. “You are ready, aren’t you?” “She didn’t call, did she?”");
  topic("conditionals|conditional sentences|if clauses|types of conditionals|zero conditional|first conditional|second conditional|third conditional","Zero gives a general rule. “If you heat ice, it melts.” First describes a real possibility. “If it rains, I will stay.” Second imagines a situation. “If I had wings, I would fly.” Third imagines a different past. “If I had studied, I would have passed.”");
  topic("tenses|verb tenses|english tenses|12 tenses|twelve tenses|12 english tenses|types of tenses","A common classroom chart combines present, past and future time with four patterns. Simple gives a fact or event. Continuous shows an action in progress. Perfect looks back from a reference time. Perfect continuous highlights duration. Ask about a form such as “past perfect” for an example.");
  const tenses={
    "simple present":"Use the simple present for habits and facts. “She walks to school every day.” Use the base verb and usually add -s or -es with he, she or it.",
    "simple past":"Use the simple past for a completed past event. “She walked home yesterday.” Regular verbs take -ed. Some verbs change form, like “go” becoming “went.”",
    "simple future":"Use “will” and the base verb for predictions or decisions made now. “I will call you tomorrow.”",
    "present continuous":"Use am, is or are with an -ing form for an action in progress or a temporary situation. “She is reading now.”",
    "past continuous":"Use was or were with an -ing form for an action in progress at a past time. “She was reading when I called.”",
    "future continuous":"Use will be with an -ing form for an action in progress at a future time. “At noon tomorrow, I will be reading.”",
    "present perfect":"Use have or has with a past participle for a past event connected to now. “She has lost her keys” suggests they are still missing.",
    "past perfect":"Use had with a past participle for an event before another past point. “The bus had left when we arrived.” The bus left first.",
    "future perfect":"Use will have with a past participle for a result completed by a future time. “By Friday, I will have finished the book.”",
    "present perfect continuous":"Use have or has been with an -ing form for an activity continuing until now or ending recently. “I have been reading for an hour.”",
    "past perfect continuous":"Use had been with an -ing form for an activity leading up to a time in the past. “She had been reading for an hour when I arrived.”",
    "future perfect continuous":"Use will have been with an -ing form to show duration up to a future point. “By noon, I will have been reading for two hours.”"
  };
  for(const [name,answer] of Object.entries(tenses)){
    topic(name,answer);
    if(name.startsWith("simple "))topic(name.slice(7)+" simple|"+name.slice(7)+" tense",answer);
  }
  pair("who","whom","Use “who” for a subject and “whom” for an object in formal English. “Who called?” fits “He called.” “Whom did you call?” fits “I called him.” In everyday speech, “who” often replaces “whom.”");
  pair("its","it's","“It’s” means “it is” or “it has.” “Its” shows possession. “It’s a cat. Its tail is soft.” Try expanding the contraction to check.");
  pair("your","you're","“Your” shows possession. “You’re” means “you are.” Try “You’re holding your book.”");
  pair("then","than","“Than” compares things. “She is taller than me.” “Then” shows time or order. “We ate, then we left.”");
  pair("affect","effect","“Affect” is usually a verb meaning influence. “Effect” is usually a noun meaning result. “Rain affects traffic. One effect is a delay.”");
  pair("less","fewer","Use “fewer” with separately counted items, as in “fewer books.” Use “less” with an amount, as in “less water.”");
  pair("much","many","Use “many” with countable plurals such as “many apples.” Use “much” with uncountable nouns such as “much water.”");
  pair("since","for","Use “since” for a starting point and “for” for a duration. “I have lived here since 2020.” “I have lived here for six years.”");
  pair("do","does","Use “does” with he, she, it or one named person. Use “do” with I, you, we and they. After either helper, use the base form. “Does she play?” “Do they play?”");
  pair("has","have","Use “has” with he, she, it or a single named person. Use “have” with I, you, we and they. “Sara has a bike. We have bikes.”");
  pair("was","were","For ordinary past statements, use “was” with I, he, she and it. Use “were” with you, we and they. For an imagined situation, “If I were you” is standard.");
  pair("is","are","Use “is” with he, she, it or a singular noun. Use “are” with you, we, they or plural nouns. “The child is happy. The children are happy.”");
  pair("can","could","“Can” often shows present ability. “Could” can describe past ability or soften a request. “I can swim.” “I could swim at six.” “Could you help?”");
  pair("will","would","“Will” often signals a future decision. “Would” can introduce an imagined result or a polite request. “I will go.” “I would go if I could.”");
  pair("a","an",lessons.get("a an"));
  pair("phrase","clause","A phrase works as a unit, as in “after class.” A clause usually has its own subject and verb, as in “after class ended.” Here “class” is the subject and “ended” is the verb.");
  pair("active","passive",lessons.get("passive"));
  pair("subject","object",lessons.get("subject and object"));
  topic("there their they're|their there they're|their they're there|there they're their|they're there their|they're their there","“There” points to a place. “Their” shows possession. “They’re” means “they are.” Try “They’re over there with their books.”");
  topic("to too two|two to too|too to two|to two too|two too to|too two to","“To” can show direction. “Too” can mean also or excessively. “Two” is the number 2. “Two friends went to the park too.”");
  topic("good morning","“Good morning” is a greeting for the first part of the day. You can reply, “Good morning! How are you?”");
  topic("break a leg","“Break a leg” is an idiom for “good luck,” often said before someone performs on stage.");
  topic("a piece of cake|piece of cake","“A piece of cake” can mean something very easy. “The test was a piece of cake” means the test felt easy.");
  topic("once in a blue moon","“Once in a blue moon” means very rarely. Someone who visits once in a blue moon hardly ever visits.");
  topic("rain check|take a rain check","To take a rain check means to postpone an invitation. “Can I take a rain check?” asks to meet another time.");
  topic("break the ice","To break the ice means to help people feel comfortable enough to start talking, for example by asking a friendly question.");
  topic("under the weather","“Under the weather” means feeling a little ill.");
  topic("hit the books","“Hit the books” means to start studying seriously, often before a test.");
  topic("what does this mean","Use “What does this mean?” when you want someone to explain a word, a sentence or an idea.");
  topic("did you mean|did you mean to say|did you meant to say","Use “Did you mean to say …?” The word “did” already shows past time, so use the base verb “mean.”");
  topic("contraction|contractions","A contraction combines words and leaves out letters. An apostrophe marks what is missing. For example, “do not” becomes “don’t.”");
  pair("then","now","“Then” points to another time. “Now” points to the present. “I was tired then, but I feel better now.”");
  pair("good","well","Use “good” as an adjective, as in “a good player.” Use “well” to describe how someone plays, as in “She plays well.” It can also mean healthy.");
  pair("adjective","adverb","An adjective describes a noun. An adverb can describe how an action happens. Compare “a quiet room” with “She spoke quietly.”");
  pair("present perfect","simple past","Use the simple past for a finished time, as in “I visited last year.” Use the present perfect for a connection to now, as in “I have lost my keys.”");
  const forms=new Map();
  for(const line of ("write wrote written|eat ate eaten|see saw seen|throw threw thrown|give gave given|sing sang sung|make made made|take took taken|build built built|teach taught taught|break broke broken|buy bought bought|bring brought brought|catch caught caught|choose chose chosen|drink drank drunk|drive drove driven|speak spoke spoken|tell told told|win won won|find found found|sell sold sold|send sent sent|draw drew drawn|do did done|go went gone|run ran run|swim swam swum|begin began begun|come came come|fall fell fallen|sleep slept slept|know knew known|fly flew flown|leave left left|read read read|have had had|be was/were been").split("|")){
    const [base,past,part]=line.split(" ");forms.set(base,[past,part]);
  }
  for(const word of "kick clean help paint open close watch wash play cook call finish love like visit walk jump study".split(" ")){
    const past=word==="study"?"studied":word+(word.endsWith("e")?"d":"ed");forms.set(word,[past,past]);
  }
  function passive(raw){
    const m=raw.match(/^(?:(?:change|convert|turn|rewrite|put|transform)\s+)?(?:(?:the |this )?(?:following )?(?:sentence|active voice|active|it) )?(?:(?:in|to|into) )?(?:the )?passive(?: voice)?\s*[:,-]?\s+(.+)$/i) ||
      raw.match(/^(?:change|convert|turn|rewrite|put|transform)\s+(.+?)\s+(?:in|to|into) (?:the )?passive(?: voice)?$/i);
    if(!m)return null;
    const s=m[1].replace(/^["“]|[."”?!]+$/g,"").trim();
    const actor=/^(I|you|she|he|we|they|it|(?:the|a|an|my|our|his|her|their) [a-z]+|[a-z]+) (?:([a-z]+) )?([a-z]+) (.+)$/i;
    const match=s.match(actor);
    if(!match)return null;
    let [,who,helper,word,obj]=match;
    if(helper&&!/^(will|can|must|should|could|has|have|had)$/i.test(helper)){
      obj=word+" "+obj;word=helper;helper="";
    }
    if(!/^(?:me|him|her|it|them|us|you|(?:a|an|the|my|his|her|our|their|your) [a-z]+)$/i.test(obj)&&!/^[A-Z][a-z]+$/.test(obj))return null;
    if(!/^(?:i|we|you|he|she|it|they|(?:the|my|our|his|her|their|a|an) [a-z]+)$/i.test(who)&&!/^[A-Z][a-z]+$/.test(who))return null;
    const sub=new Map(Object.entries({me:"I",him:"He",her:"She",us:"We",them:"They"})).get(obj.toLowerCase())||obj[0].toUpperCase()+obj.slice(1);
    const by=new Map(Object.entries({i:"me",he:"him",she:"her",we:"us",they:"them",you:"you",it:"it"})).get(who.toLowerCase())||(who.includes(" ")?who.toLowerCase():who);
    const many=/^(we|they|you)$|\b(children|men|women|people|mice)$|[^s]s$/i.test(sub)&&!/(us|is|news|mathematics)$/i.test(sub);
    word=word.toLowerCase();helper=(helper||"").toLowerCase();
    for(const [v,[past,part]] of forms) {
      if(/^(be|have|go|run|swim|come|fall|sleep|fly|walk|jump|read|know)$/.test(v))continue;
      const third=v==="study"?"studies":v+(/(?:ch|sh|o)$/.test(v)?"es":"s");
      let aux;
      if(helper){
        if(/^(has|have|had)$/.test(helper)&&word===part)aux=(helper==="had"?"had":many||sub==="I"?"have":"has")+" been";
        else if(!/^(has|have|had)$/.test(helper)&&word===v)aux=helper+" be";
        else continue;
      }else if(word===past)aux=many?"were":"was";
      else if(word===v||word===third)aux=many?"are":sub==="I"?"am":"is";
      else continue;
      return sub+" "+aux+" "+part+" by "+by+".\n\nThe object becomes the subject. “"+aux+"” keeps the tense, and “"+part+"” is the past participle of “"+v+".”";
    }
    return null;
  }
  function key(s){return s.trim().replace(/^(?:the |an |a )/,"").replace(/ progressive\b/g," continuous").replace(/^(.* (?:past|present|future|simple|perfect|continuous)) tense$/,"$1");}
  window.orbitEnglish=function(question,grade){
    if(typeof question!=="string"||question.length>320)return null;
    const raw=question.trim().replace(/\s+/g," ").replace(/^(?:please |can you |could you |would you |help me |tell me )+/i,"").replace(/[.?!\s]+$/,"");
    if(!raw||/\b(?:code|coding|programming|proofread|fix|correct my|check my|grammar check)\b/i.test(raw))return null;
    const pass=passive(raw);if(pass)return pass;
    let q=raw.toLowerCase().replace(/[’‘]/g,"'").replace(/["“”]/g,"").replace(/\bwhat's\b/,"what is").replace(/[-,]/g," ").replace(/\s+/g," ").trim();
    q=q.replace(/^what (?:does|do) (.+?) (?:mean|stand for)(?: in english)?$/,"$1")
      .replace(/^(?:meaning of|what is meant by|what do you mean by|what is the meaning of) /,"")
      .replace(/(?: meaning| means)$/,"").replace(/^['‘]|['’]$/g,"");
    const stem=q.replace(/^(?:what is |what are |define |explain |teach me |show me |give me |how do (?:i|we) (?:use |form )?|when (?:do|should|can) (?:i|we|you) use |why do (?:i|we|you) use |how to (?:use )?|when to use |examples? of |an example of |the meaning of |the definition of |the rules? (?:for|of) )+/,"").replace(/(?: in english(?: grammar)?| with (?:an? )?examples?| and (?:give|show) (?:me )?(?:an? )?examples?| please| in simple words)+$/,"");
    const form=stem.match(/^(?:the )?(past tense|simple past|past|past participle|third form|second form) (?:of|for) ([a-z]+)$/);
    if(form&&forms.has(form[2]))return "The "+form[1]+" of “"+form[2]+"” is “"+forms.get(form[2])[/participle|third/.test(form[1])?1:0]+".”";
    if(/^(?:why (?:(?:do we (?:say|use)|is it) )?)?(?:an (?:hour|honest (?:man|person)|apple|umbrella)|a (?:university|uniform|user|european|one time event))(?: (?:instead of|and not|rather than) (?:a|an)(?: [a-z]+)?)?$/.test(q))return lessons.get("a an");
    if(/^why (?:do we |does she )?(?:add|use|put) (?:an? )?s (?:to|on|after|with) (?:the )?(?:verbs?|he|she|it|third person)(?: in (?:the )?(?:simple )?present(?: tense)?)?$/.test(q))return lessons.get("verb agreement");
    const topicText=stem.replace(/^(?:the )?(?:differences? between|difference of|compare|distinguish between|comparison of|should i use|do i use|is it) /,"");
    const full=key(topicText);
    if(lessons.has(full))return lessons.get(full);
    if(/^how do (?:i|we) change active (?:voice )?to passive(?: voice)?$/.test(q))return lessons.get("passive");
    if(/^(?:there|their|they're)(?: (?:and |or )?(?:there|their|they're)){2}$/.test(topicText))return lessons.get("there their they're");
    if(lessons.has(topicText))return lessons.get(topicText);
    const parts=topicText.split(/ (?:vs\.?|versus|and|or|from) /);
    if(parts.length!==2)return null;
    const [a,b]=parts.map(key);
    if(pairs.has(pairKey(a,b)))return pairs.get(pairKey(a,b));
    for(const suffix of [""," voice"," clause"," sentence"," noun"," verb"," tense"," speech"]){
      const first=lessons.get(a)||lessons.get(a+suffix),second=lessons.get(b)||lessons.get(b+suffix);
      if(first&&second)return first===second?first:first+"\n\n"+second;
    }
    return null;
  };
})();
