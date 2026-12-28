// Fast replies that work without a server, a book index or a model download.
(() => {
  "use strict";
  const cities = {
    "addis ababa":"Africa/Addis_Ababa",addis:"Africa/Addis_Ababa",ethiopia:"Africa/Addis_Ababa",
    nairobi:"Africa/Nairobi",kenya:"Africa/Nairobi",lagos:"Africa/Lagos",cairo:"Africa/Cairo",
    london:"Europe/London",paris:"Europe/Paris",berlin:"Europe/Berlin",rome:"Europe/Rome",
    "new york":"America/New_York","washington dc":"America/New_York",dc:"America/New_York",maryland:"America/New_York",
    "los angeles":"America/Los_Angeles",california:"America/Los_Angeles",chicago:"America/Chicago",toronto:"America/Toronto",
    dubai:"Asia/Dubai",india:"Asia/Kolkata",tokyo:"Asia/Tokyo",japan:"Asia/Tokyo",beijing:"Asia/Shanghai",sydney:"Australia/Sydney"
  };
  const capitals = {
    ethiopia:"Addis Ababa",kenya:"Nairobi",uganda:"Kampala",tanzania:"Dodoma",somalia:"Mogadishu",djibouti:"Djibouti",eritrea:"Asmara",
    sudan:"Khartoum","south sudan":"Juba",rwanda:"Kigali",egypt:"Cairo",morocco:"Rabat",ghana:"Accra",nigeria:"Abuja",senegal:"Dakar",
    uk:"London","united kingdom":"London",england:"London",france:"Paris",germany:"Berlin",spain:"Madrid",italy:"Rome",
    norway:"Oslo",sweden:"Stockholm",poland:"Warsaw",portugal:"Lisbon",ireland:"Dublin",greece:"Athens",netherlands:"Amsterdam",
    canada:"Ottawa",mexico:"Mexico City",us:"Washington, D.C.",usa:"Washington, D.C.","united states":"Washington, D.C.","united states of america":"Washington, D.C.",
    brazil:"Brasília",argentina:"Buenos Aires",australia:"Canberra","new zealand":"Wellington",india:"New Delhi",pakistan:"Islamabad",
    japan:"Tokyo",china:"Beijing","south korea":"Seoul",russia:"Moscow",turkey:"Ankara","saudi arabia":"Riyadh",uae:"Abu Dhabi","united arab emirates":"Abu Dhabi"
  };
  const title=s=>s.replace(/\b\w/g,c=>c.toUpperCase());
  const units = [
    {'mm':.001,'cm':.01,'m':1,'km':1000,'in':.0254,'ft':.3048,'yd':.9144,'mi':1609.344},
    {'mg':.001,'g':1,'kg':1000,'lb':453.59237,'oz':28.349523125},
    {'s':1,'min':60,'h':3600,'day':86400,'week':604800},
    {'ml':1,'l':1000}
  ];
  const alias={millimeter:'mm',centimeter:'cm',meter:'m',kilometer:'km',inch:'in',inche:'in',feet:'ft',foot:'ft',yard:'yd',mile:'mi',milligram:'mg',gram:'g',kilogram:'kg',pound:'lb',ounce:'oz',second:'s',minute:'min',hour:'h',hr:'h',milliliter:'ml',liter:'l',celsius:'c',fahrenheit:'f'};
  function convert(q) {
    const parts=q.match(/^(?:convert |what is |how much is )?(-?\d+(?:\.\d+)?)\s*°?([a-z]+) (?:in|to|into) °?([a-z]+)$/);
    if(!parts)return;
    const unit=s=>{if(Object.hasOwn(alias,s))return alias[s];s=s.replace(/tre(s?)$/,'ter$1').replace(/(.)s$/,'$1');return Object.hasOwn(alias,s)?alias[s]:s};
    const a=unit(parts[2]), b=unit(parts[3]), n=Number(parts[1]);
    const group=units.find(g=>Object.hasOwn(g,a)&&Object.hasOwn(g,b));
    let result=group?n*group[a]/group[b]:a==='c'&&b==='f'?n*1.8+32:a==='f'&&b==='c'?(n-32)/1.8:NaN;
    if(Number.isFinite(result))return n+' '+parts[2]+' = '+Number(result.toPrecision(9))+' '+parts[3]+'.';
  }
  const facts=[
    [/^(?:why (?:is the sky blue|does the sky look blue)|why is (?:the )?sky blue in the day)$/, 'Sunlight contains many colors. Air molecules scatter blue light more strongly than red light, so blue reaches your eyes from all across the sky.'],
    [/^(?:how (?:does rain form|do clouds form|does it rain)|why does it rain)$/, 'Water vapor cools and condenses into tiny drops that form clouds. When drops combine and become too heavy for rising air to hold up, they fall as rain.'],
    [/^(?:why (?:is|does) (?:the )?ocean (?:salty|taste salty)|why is (?:the )?sea salty)$/, 'Water dissolves minerals in rocks. Rivers carry dissolved salts to the sea. When water evaporates, the salts stay behind.'],
    [/^(?:how (?:does (?:the )?internet work|do websites work)|what is the internet)$/, 'The internet connects networks of computers. When you open a website, your device requests its files from a server. The data travels in small packets and your browser puts the page together.'],
    [/^(?:what is (?:an? )?(?:ai|artificial intelligence)|how does ai work)$/, 'Artificial intelligence is software that can do tasks such as recognizing speech or answering questions. Many AI systems learn patterns from examples. They can still make mistakes.'],
    [/^(?:what is (?:a )?black hole|what are black holes)$/, 'A black hole is a region where gravity is so strong that even light cannot escape once it crosses the boundary called the event horizon. Some form when the cores of massive stars collapse.'],
    [/^(?:how many planets (?:are there|are in (?:our|the) solar system|are there in (?:our|the) solar system)|name the planets)$/, 'Our solar system has eight planets. Starting nearest the Sun, they are Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune. Pluto is a dwarf planet.'],
    [/^(?:why (?:do we have|are there) seasons|what causes (?:the )?seasons)$/, 'Earth’s axis tilts as Earth travels around the Sun. A hemisphere tilted toward the Sun gets longer days and more direct light. Six months later it gets shorter days and less direct light.'],
    [/^(?:why (?:does the moon shine|is the moon bright)|how does the moon shine)$/, 'The Moon reflects sunlight. As it goes around Earth, we see different amounts of its sunlit half. That gives us the phases of the Moon.'],
    [/^(?:how do(?:es)? (?:a )?(?:plane|planes|airplanes|airplane|birds) fly|what is lift)$/, 'A moving wing changes the pressure of the air around it and pushes air downward. The air pushes back up on the wing. That upward force is called lift.'],
    [/^(?:what is (?:the )?speed of light|how fast (?:is|does) light(?: travel)?)$/, 'Light travels at exactly 299,792,458 metres per second in a vacuum. That is about 300,000 kilometres in one second.'],
    [/^(?:what is a rainbow|how (?:does a rainbow form|do rainbows form)|what causes (?:a )?rainbow)$/, 'Sunlight bends as it enters a raindrop, reflects inside, and bends again as it leaves. Each color bends by a slightly different amount, spreading white light into a rainbow.'],
    [/^(?:what is (?:a )?friendship|what makes a good friend)$/, 'A good friend listens, respects your boundaries and cares how you feel. You can disagree and still treat each other kindly.'],
    [/^(?:how (?:can|do) i (?:study better|revise|study for (?:an? )?(?:exam|test))|give me (?:some )?study tips)$/, 'Pick one topic and study it for ten minutes. Close your notes, write three things you remember, then check them. Try the parts you missed again tomorrow.']
  ];
  const refersBack=question=>/^(?:(?:hey|hi|hello|orbit|can you|please|could you)[, ]+)*(?:what does (?:this|that|it) mean|what do you mean(?: by (?:this|that|it))?|what is the meaning of (?:this|that|it)|explain (?:it|that|this)(?: more| simply| in simple (?:terms|words))?)(?:,? please)?[?!. ]*$/i.test(question.trim());
  // Pass the lesson id back through the normal guide lookup. The question
  // itself stays unchanged in the transcript and never leaves this page.
  window.orbitFollowUp=(question,lesson)=>lesson?.id&&refersBack(question)?
    ({am:"ምሳሌ",om:"fakkeenya"})[lesson.lang]||"example":question;

  function explainPrevious(history,spoken){
    const last=history.at(-1), before=history.at(-2);
    const clarify="Which word, sentence or step do you mean? Send it here and I’ll explain it in simpler words.";
    if(last?.role!=="model"||before?.role!=="user")return clarify;
    const text=last.text||"";
    if(/calculator/i.test(last.tool||"")){
      const worked=window.orbitCalculate?.(before.text);
      if(!worked)return clarify;
      const answer=worked.split("\n").at(-1);
      if(/^Answer: 2$/.test(answer)&&worked.includes("Add. 1 + 1 = 2"))
        return "Imagine one pencil on your desk. Put one more beside it. Now you can count two pencils.";
      if(/(?:thousand|million|billion|trillion) = /.test(worked)&&worked.includes("÷"))
        return "K means a thousand. A billion is a thousand million. Once both amounts are in digits, divide to find how many groups of the second amount fit in the first.";
      if(/common denominator/.test(worked))
        return "Imagine two pizzas of the same size. To count the pieces together, first cut both pizzas into equal-sized slices. The new slice count per pizza is the common denominator.";
      if(/^[a-z] = /.test(answer))
        return "The letter stands for a missing number. "+answer+" gives a number that makes the two sides equal. Substitute that number in place of the letter to check.";
      const rule=worked.match(/^\d+\. (.+)$/m)?.[1];
      if(rule)return rule.replace(/[.]?$/,".")+" "+answer;
    }
    if(/grammar/i.test(last.tool||"")){
      const rule=text.match(/^• .+?→ .+?: (.+)$/m)?.[1];
      if(rule)return rule+" "+text.split("\n")[0];
    }
    if(/^I think you meant “Good morning/.test(text))
      return "“Good morning” is a greeting for the start of the day. The word “morning” has an n after the r.";
    if(/English guide/.test(last.tool||"") && text.includes("“")){
      const example=text.match(/“[^”]{7,110}”/g)?.at(-1);
      const rule=text.split(/(?<=[.!?]) +/)[0];
      if(example&&!rule.includes(example))return rule+" Here’s the example again. "+example;
    }
    const example=text.match(/(?:Example|ምሳሌ|Fakkeenya) · ([^\n]+)/)?.[1];
    if(example)return example;
    if(/(?:good morning|good evening|hello|how are you|good afternoon|good night)/i.test(before.text))
      return "It’s a greeting. You can reply with the same greeting or tell me how your day is going.";
    return spoken?"Which word or step would you like me to explain?":clarify;
  }

  window.orbitEveryday=function(raw,grade=8,local=true,history=[],spoken=false){
    const text=raw.trim().toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ').replace(/[ ?.!,]+$/,'');
    const q=text.replace(/^(?:(?:hi|hello|hey|orbit|please|can you tell me|could you tell me|tell me)[,!. ]+)+/,'')
      .replace(/\s+(?:please|orbit)$/,'').replace(/^(?:what's|whats) /,'what is ').replace(/^(?:who's|whos) /,'who is ');
    const reply=(answer,tool='Orbit · Local')=>({answer,tool});
    if(refersBack(raw))return reply(explainPrevious(history,spoken),"Follow-up");
    if(/^(?:what is (?:your|ur) name|who (?:are you|r u)|what (?:do i|can i|should i) call you|do you have a name|introduce yourself|what are you)$/.test(q))
      return reply('I’m Orbit, Neway Challenge Academy’s study assistant.');
    if(/^(?:how (?:are you|are u|r u|do you feel)(?: doing| today| now| doing today)?|how[’']?s it going|what is up|how have you been)$/.test(q))
      return reply('I’m doing well, thanks for asking! How are you?');
    if(/^(?:hi+|hello+|hey+|good (?:morning|evening|afternoon)|selam|salaam|ሰላም|akkam|orbit)(?: there)?$/.test(q))
      return reply(q==='ሰላም'?'ሰላም! ምን ልርዳህ?':q==='akkam'?'Akkam! Maal si gargaaru?':'Hi! I’m Orbit. What are you curious about today?');
    if(/^(?:thank you|thanks|thx)(?: so much| a lot)?$/.test(q))return reply('You’re welcome!');
    if(/^(?:bye|goodbye|see you|good night)$/.test(q))return reply('Take care!');
    if(/^(?:i(?: am|'m|m) |doing )?(?:good|fine|great|well|ok|okay)(?:,? thanks)?$/.test(q) && history.at(-1)?.text?.includes('How are you?'))return reply('Glad to hear it! What would you like to talk about?');
    if(/^(?:are you (?:a )?(?:human|real|person|robot|ai)|are you alive)$/.test(q))return reply('I’m Orbit, a digital assistant. I use learning tools and, when available, an AI model.');
    if(/^(?:what can you do|help|what can i ask(?: you)?)$/.test(q))return reply('Try “Why is the sky blue?”, “Explain the present perfect”, “Check grammar: He go to school” or “Convert 5 km to metres”. I can also find a lesson in a book.');
    if(/^(?:tell me (?:a |another )?joke|make me laugh)$/.test(q))return reply(history.at(-1)?.text?.includes('math book')?'Why did the student bring a ladder to school? To reach the next grade!':'Why was the math book worried? It had too many problems.');
    if(/^(?:(?:can|could|would) you )?(?:write|give|generate|create|make|show|build|debug|fix)(?: me)? (?:some |a |the |my )?(?:(?:python|javascript|html|java|css|c\+\+) )?(?:code|program|script|website)\b/.test(q))
      return reply('I can explain the idea in plain language, but I don’t write code. What should the program do?');
    const city=q.match(/^(?:what time is it|(?:what is )?(?:the )?(?:current )?time|what is the date) in (.+?)(?: right now| now| today)?$/);
    if(city&&Object.hasOwn(cities,city[1]))return reply(title(city[1])+' · '+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',weekday:'long',day:'numeric',month:'short',timeZone:cities[city[1]]}).format(new Date()),'Device clock');
    const measurement=convert(q); if(measurement)return reply(measurement,'Unit converter');
    const school=window.NEWAY_SCHOOL;
    if(school){
      if(/(?:school|neway|academy).{0,20}(?:phone|telephone|contact|number)|(?:contact|call) (?:the )?(?:school|neway)/.test(q))return reply('You can call Neway Challenge Academy at '+school.phones.map(p=>p.label).join(' or ')+'.','School information');
      if(/^where is (?:our |the )?(?:school|neway(?: challenge academy)?)(?: located)?$/.test(q))return reply(school.campuses.map(c=>c.name+'\n'+c.address).join('\n\n'),'School information');
      if(/(?:afaan|oromo)/.test(q)&&/(?:from what grade|which grade|taught|start|teach)/.test(q))return reply(school.curriculum.afaanOromo,'School information');
    }
    const checked=window.orbitGrammar?.(raw,{spoken});
    if(checked && (local || !checked.startsWith("No clear issue")))return reply(checked,"Grammar check");
    const english=window.orbitEnglish?.(raw,grade);
    if(english)return reply(english,'English guide');
    if(!local)return;
    if(/^(?:what is time|what does time mean|explain time|define time|what is the meaning of time|time meaning)$/.test(q))
      return reply(grade<=4?'Time helps us tell when things happen and how long they last. A minute is 60 seconds.':'Time lets us put events in order and measure how long they last. If a lesson starts at 9:00 and ends at 9:15, its duration is 15 minutes, or 900 seconds.','Everyday science');
    const place=q.match(/^(?:(?:what is|name) )?(?:the )?capital(?: city)? of (?:the )?([a-z ]+)$/);
    if(place && Object.hasOwn(capitals,place[1]))return reply(capitals[place[1]]+'.','Geography');
    for(const [pattern,answer] of facts)if(pattern.test(q))return reply(answer,'General knowledge');
    if(/\b(?:latest|today’s|today's|current|live score|weather (?:in|today)|right now|this week)\b/.test(q)&&!/(?:electric current|current account|school|neway|announcements?|bulletin|telegram)/.test(q))
      return reply('I can’t check live information right now. For the latest update, check a recent report from the original source.','Live lookup unavailable');
  };
})();
