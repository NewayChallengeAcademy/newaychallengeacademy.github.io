// Original practice, separate from the textbook index. Stable IDs let a game
// hand a missed problem to the same flashcard even after a page reload.
(() => {
  const bank = window.NEWAY_UNITS;
  function add(bookId, number, title, rows) {
    const id = bookId + "-workshop-" + number;
    if (bank.some(u => u.id === id)) return;
    const questions = rows.map(([prompt, answer, choices, hint, explanation], i) => ({
      id: id + "-" + i, prompt, answer: String(answer),
      distractors: [...new Set(choices.map(String))].filter(a => a !== String(answer)).slice(0,3),
      hint, explanation, ...(typeof answer === "number" ? { calculation: true } : {force:"mcq"})
    }));
    const sourceUrl = window.NEWAY_BOOKS?.find(b => b.id===bookId)?.referenceCopy?.url;
    bank.push({id, bookId, number, title, sourceUrl, supplement:true, language:"English", questions});
  }

  // Grade 8 mathematics: a mix of symbolic and applied problems in every set.
  const math = (number, title, problem) => add("g8-mathematics",number,title,
    Array.from({length: 20}, (_,i) => problem(i+2)));
  const choices = a => [a-1, a+1, a+2];
  math(1, "Rational numbers", n => {
    const d=n+2, total=2*d;
    if (n%2) return ["Calculate 1/2 + 1/" + d + ". Give a fraction.", (d+2)+"/"+total,
      ["2/"+(d+2), (d+1)+"/"+total, (d-2)+"/"+total],
      "Think of both shares as pieces of the same size.",
      "Use a common denominator of "+total+". The numerators become "+d+" and 2, so their sum is "+(d+2)+"."];
    return ["At dawn the temperature is −"+n+" °C. By midday it rises by "+(2*n+1)+" °C. What is the midday temperature in °C?", n+1,
      [3*n+1, -(n+1), n-1], "How much of the rise takes you just to zero?",
      "The first "+n+" degrees get you to 0. Another "+(n+1)+" degrees bring you to "+(n+1)+" °C."];
  });
  math(2, "Squares, cubes and roots", n => n%2 ?
    ["A square garden covers "+n*n+" m². How many metres long is one side?",n,choices(n),
      "Which equal factors would produce that area?", "Side × side = area, so √"+n*n+" = "+n+" m."] :
    ["What is the cube root of "+n**3+"?",n,choices(n),
      "Try an equal length, width and height.", n+" × "+n+" × "+n+" = "+n**3+"."]);
  math(3, "Linear equations", n => {
    const a = n%5+2, b = n+3, total = n*a+b;
    return [n%2 ? "Solve for x: "+a+"x + "+b+" = "+total :
      ""+a+" identical pens cost "+total+" birr in total, including a "+b+" birr delivery fee. What is the price per pen before delivery?", n,choices(n),
      "Undo the addition before undoing the multiplication.",
      "Subtract "+b+" from "+total+" to get "+a*n+". Divide by "+a+": "+a*n+" ÷ "+a+" = "+n+"."];
  });
  math(4, "Similar figures", n => {
    const scale=n%4+2, a=n*scale;
    return [n%2 ? "Two similar triangles have corresponding sides of 3 cm and "+(3*scale)+" cm. A different side on the smaller one is "+n+" cm. What is its matching length in cm?" :
      "On a map, 1 cm represents "+scale+" km. Two villages are "+n+" cm apart on the map. How many kilometres apart are they?",a,choices(a),
      "Compare corresponding lengths, not areas.", "The scale factor is "+scale+". Multiply "+n+" × "+scale+" = "+a+"."];
  });
  math(5, "Right triangles", n => {
    const a = 3*n, b=4*n, c=5*n;
    return [n%2 ? "The legs of a right triangle are "+a+" cm and "+b+" cm. Find the hypotenuse in cm." :
      "A "+c+" m cable runs from the top of a vertical pole to the ground "+a+" m from its base. Find the height in metres on level ground.",
      n%2 ? c : b, n%2 ? choices(c) : choices(b), "Sketch the triangle. Which side is opposite the right angle?",
      "By Pythagoras, "+a+"² + "+b+"² = "+c+"². The missing side is "+(n%2 ? c+" cm." : b+" m.")];
  });
  math(6, "Circles", n => {
    const radius = n%2 ? n : n/2;
    const answer = n%2 ? radius**2 : 2*radius;
    return [n%2 ? "A circle of radius "+radius+" cm has area kπ cm². Find k." :
      "A wheel of radius "+radius+" cm travels kπ cm per turn without slipping. Find k.", answer, choices(answer),
      "Does the question measure the space inside or the distance around?",
      n%2 ? "Area = πr² = "+answer+"π cm², so k = "+answer+"." :
        "A turn covers the circumference, 2πr = "+answer+"π cm. So k = "+answer+"."];
  });
  math(7, "Solid figures and measurement", n => {
    const a = n%2 ? n**3 : n*12;
    return [n%2 ? "A cube has edges of "+n+" cm. Find its volume in cm³." :
      "A box measures 3 cm by 4 cm by "+n+" cm inside. What is its capacity in cm³?",a, choices(a),
      "Count the cubes in one layer, then count the layers.",
      "Volume = length × width × height = "+(n%2 ? n+" × "+n : "3 × 4")+" × "+n+" = "+a+" cm³."];
  });
  math(8, "Probability", n => {
    const a = n%2 ? 100 - n*4 : n*4;
    return ["A bag has "+n+" red beads and "+(25-n)+" blue beads. You pick one at random. What percentage chance is there of picking a "+(n%2 ? "blue" : "red")+" bead?",a,[100-a,a+2,a-2],
      "Make a fraction with all the beads in the denominator.", "There are "+(a/4)+" favourable outcomes out of 25. Each bead contributes 4%, so the chance is "+a+"%."];
  });

  // Grammar in context: explicit explanations also serve as the backs of cards.
  add("g11-english", 1, "Grammar in context", [
    ["The artist ___ mural we saw grew up in Adama.","whose",["who","whom","which"],"How is the mural related to the artist?","Whose introduces a relative clause showing possession."],
    ["When we reached the lab, the lesson ___ already begun.","had",["has","was","will"],"Which event happened earlier?","The past perfect marks an earlier event before another past event."],
    ["The seedlings ___ every morning by the class monitor.","are watered",["waters","is watered","watering"],"Notice which noun receives the action.","The plural subject needs are, then the past participle watered in the passive voice."],
    ["Nardos asked where I ___ the map the day before.","had put",["did I put","have put","will put"],"In reported questions, does the subject come first?","Use statement order and the past perfect for a completed action before the question."],
    ["A pair of safety glasses ___ on the bench.","is",["are","be","have"],"Find the head of the noun phrase.","The head noun pair is singular, so it takes the verb ‘is’."],
    ["The recording was too quiet for us ___ clearly.","to hear",["hear","hearing","heard"],"Think of the pattern too + adjective.","Too + adjective + for someone is followed here by a to-infinitive."],
    ["Had I seen the sign, I ___ the other path.","would have taken",["will take","take","have taken"],"The condition describes an unreal past event.","Had I seen means if I had seen; the imagined past result takes would have plus a past participle."],
    ["The two samples look ___ under a microscope.","similar",["similarly","similarity","resemble"],"Is look an action here or a linking verb?","Look connects the subject to an adjective describing the samples."],
    ["If I ___ the answer yesterday, I would have told you.", "had known",["knew","know","have known"],"The unreal condition is already in the past.","Use the past perfect in the if-clause of a third conditional."],
    ["Neither of the reports ___ complete.", "is",["be","have","has"],"What is the head of the subject?","In formal writing, neither is singular. The plural noun inside the phrase does not control the verb."],
    ["By noon tomorrow, I ___ the experiment.", "will have finished",["have finished","had finished","finish yesterday"],"Imagine looking back from a future time.","The future perfect places a completed action before a point in the future."],
    ["The samples ___ by two independent laboratories yesterday.", "were tested",["are testing","has tested","is tested"],"Did the samples do the testing?","The samples received the action. Use the plural past passive: were + past participle."],
    ["Our teacher asked where the data ___.", "came from",["did come from?","does it come from","comes they from"],"Is the question being quoted or reported?","An embedded question uses statement order: subject, then verb."],
    ["The student ___ diagram won the prize explained it to us.", "whose",["who","whom","which"],"What is the relationship between the student and the diagram?","Whose shows possession: the diagram belongs to the student."],
    ["The results were promising. ___, the team repeated the trial to be sure.","Nevertheless",["For instance","Similarly","In addition to"],"The second sentence contrasts with what you might expect.","Nevertheless means despite that. It introduces an unexpected contrast."],
    ["She insisted on ___ the original measurements.", "checking",["check","checked","to check"],"Notice the preposition before the gap.","A verb after the preposition on takes the -ing form."],
    ["The team plans to measure, record and ___ the results.", "compare",["compared","comparing","comparison"],"Check whether the items in the list have the same form.","Parallel structure keeps all three verbs in the base form after to."],
    ["We have studied at this school ___ 2021.", "since",["for","during","ago"],"Is 2021 a starting point or a length of time?","Use since for a starting point and for with a duration."],
    ["Only after the rain stopped ___ the match begin.", "did",["has","was","had"],"The sentence starts with a restrictive time expression.","After fronted only after, invert the subject and auxiliary. Did takes the base verb begin."],
    ["The new method uses ___ water than the old one.", "less",["fewer","fewest","many"],"Can you count water without a measuring unit?","With uncountable water use less. With countable bottles use fewer."]
  ]);
})();
