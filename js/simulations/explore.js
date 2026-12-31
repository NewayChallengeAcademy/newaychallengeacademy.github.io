/* Local, interactive study models. Only fixed lesson data is interpolated into the templates. */
(() => {
  "use strict";
  // Keep simulation entry points next to the separate Story Lab shortcut.
  const shortcut = document.getElementById("sp-arcade");
  const tab = document.querySelector('.sp-tabs [data-mode="explore"]');
  if (tab && tab.lastChild?.nodeType === Node.TEXT_NODE) tab.lastChild.data = "Simulations";
  if (shortcut && !shortcut.parentElement.querySelector('a[href="#gravity"]')) {
    for (const [title,href] of [
      ["Gravity lab","#gravity"],
      ["Solar system","?book=g9-physics&lab=solar-system#explore"],
      ["Distance & time","?book=g9-physics&unit=g9-physics-u3&lab=ps-rail#explore"]
    ]) {
      const link = document.createElement("a");
      link.className = "plain-link";
      link.textContent = title;
      link.href = href;
      link.dataset.studyModel="true";
      shortcut.before(link);
    }
  }
  const experimentIcon=tab?.querySelector("svg")?.cloneNode(true);
  function nameActivity(){
    const id=document.getElementById("sp-book")?.value;
    const book=window.NEWAY_BOOKS?.find(b=>b.id===id);
    const study=window.NewayDialogue?.supported(book?.subject);
    const label=study?(book.subject==="English"?"Stories":"ICT tasks"):"Simulations";
    if(tab?.lastChild?.nodeType===Node.TEXT_NODE&&tab.lastChild.data!==label){
      tab.lastChild.data=label;
      if(experimentIcon){
        const svg=experimentIcon.cloneNode(true);
        if(study) {
          const path=document.createElementNS("http://www.w3.org/2000/svg","path");
          path.setAttribute("d",book.subject==="English"
            ?"M4 4h16a1 1 0 011 1v11a1 1 0 01-1 1H10l-5 4v-4H4a1 1 0 01-1-1V5a1 1 0 011-1ZM7 9h10M7 13h6"
            :"M3 4h18v13H3ZM8 21h8M12 17v4M7 8l3 2.5L7 13m6 0h4");
          svg.replaceChildren(path);
        }
        tab.querySelector("svg")?.replaceWith(svg);
      }
    }
    document.getElementById("sp-explore")?.setAttribute("aria-label",label+" and resources");
    for(const link of document.querySelectorAll("[data-study-model]"))link.hidden=!!study;
  }
  document.addEventListener("DOMContentLoaded",nameActivity);
  document.addEventListener("change",event=>{
    if(["sp-grade","sp-book","sp-unit"].includes(event.target.id))nameActivity();
  });
  const repeat = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join("");
  const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const word = (x, y, s, size = 17, color = "white") =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle">${s}</text>`;
  const sparkle = (x,y) => `<path transform="translate(${x} ${y})" fill="#ffd477" d="M-11 0Q0-1 0-12Q1-1 11 0Q1 2 0 12Q-1 1-11 0"/>`;
  const clouds = `<g fill="#fff" opacity=".85"><path d="M29 63q0-14 15-13a17 17 0 0 1 33-3q17-3 18 16Z"/>
    <path d="M263 92q0-12 13-11a13 13 0 0 1 26-1q12 0 12 12Z"/></g>`;
  const hills = `<path fill="#6599c7" d="M0 165 74 94 150 173 216 111 333 181 380 140V250H0Z"/>
    <path fill="#f9faf6" d="M47 120 74 94 100 121 78 113 70 119 64 114Z"/>
    <path fill="#156452" d="M0 161Q102 152 247 203Q298 149 380 160V250H0Z"/>
    <path fill="#63b783" d="M0 208Q243 152 380 192V260H0Z"/>`;
  const arrow = `<path d="M0 0h58m-10-10 10 10-10 10" stroke="#c1fbff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;

  function physics(angle, speed) {
    const rad = angle * Math.PI / 180;
    const vx = speed * Math.cos(rad), vy = speed * Math.sin(rad);
    const flight = 2 * vy / 9.81, range = vx * flight, height = vy * flight / 4;
    const x = range * 5.5, y = height * 5.5;
    const path = `M28 209q${x/2} ${-2*y} ${x} 0`;
    return {
      art: `${dot(321, 50, 36, "#fff4cc60")}${dot(321,50,25,"#ffdb77")}${clouds}${hills}
        <path fill="#304850" d="M0 215H380V260H0z"/><path stroke="#fff" d="M0 215H380"/>
        ${repeat(7, i => `<path d="M${28+i*55} 215v9" stroke="#c6e0e4"/>` + word(28+i*55,244,i*10 + (i===6?" m":""),14))}
        <path d="${path}" stroke="#ffffffad" fill="none" stroke-width="5"/>
        <path d="${path}" stroke="#1b335b" fill="none" stroke-dasharray="4 5" stroke-width="2.6"/>
        <g transform="translate(${28+x} 209)" stroke="#1b335b" stroke-width="2"><path fill="#ffd062" d="M0 0V-36l19 7-19 7"/></g>
        <g class="xp-ball" fill="#ff947e" stroke="#17213f" stroke-width="2">
          <circle r="9"/><path d="M-9 0H9M0-9V9" stroke-width="1"/>
        </g>`,
      alt: `Ball travels ${range.toFixed(1)} metres and rises ${height.toFixed(1)} metres.`,
      stats: [["Distance",range.toFixed(1)+" m"],["Height",height.toFixed(1)+" m"],["Air time",flight.toFixed(2)+" s"]],
      note: "Same starting and landing height, no air resistance. Compare 30° and 60° at the same speed.",
      trajectory: { x, y, duration: flight * 1000 }
    };
  }

  function biology(inside, outside) {
    const sign = Math.sign(inside - outside);
    const direction = sign === 1 ? "Inwards" : sign === -1 ? "Outwards" : "Balanced";
    const change = sign === 1 ? "Swells" : sign === -1 ? "Shrinks" : "No change";
    const drawSide = (x, dir) => `<g transform="translate(${x} 128) scale(${dir} 1)">${arrow}</g>`;
    const flow = sign ? drawSide(93-29*sign,sign) + drawSide(287+29*sign,-sign) :
      `<g transform="translate(0 -11)">${drawSide(64,1)}${drawSide(316,-1)}</g>
       <g transform="translate(0 11)">${drawSide(122,-1)}${drawSide(258,1)}</g>`;
    // The dots indicate starting concentrations. Arrows show initial net flow at equal pressure.
    return {
      art: `${repeat(35, i => dot((i*73+12)%380,(i*39+32)%260,i%4+2,"#a8effa38"))}
        ${dot(190,128,97,"#fbaaca")}${dot(190,128,91,"#583e80")}
        <circle cx="190" cy="128" r="86" stroke="#df93d1" stroke-width="4" stroke-dasharray="2 5" fill="none"/>
        ${repeat(inside * 2, i => {
          const r = 24 + Math.sqrt(i) * 11, a = i*2.4;
          return dot(190+r*Math.cos(a),128+r*Math.sin(a),5,"#ffdb77");
        })}
        ${repeat(outside*4,i => dot((i%2?313:17)+((i*43)%52),i%4<2?27+i*1.85:232-i*1.85,5,"#ffdb77"))}
        ${flow}${word(190,22,"Outside · " + outside + "%")}${word(190,134,inside+"%",19)}
        ${dot(101,244,5,"#ffdb77")}${word(132,249,"Solute",14)}
        <g transform="translate(178 244) scale(.43)">${arrow}</g>${word(250,249,"Water",14)}`,
      alt: `Inside concentration ${inside}%, outside ${outside}%. Net water flow: ${direction}. Cell: ${change}.`,
      stats: [["Net water flow",direction],["Cell response",change]],
      note: sign ? "Only water can cross this membrane. At equal pressure it moves both ways, but more flows towards the stronger solution." :
        "The solutions have equal concentrations. Water still crosses both ways, at equal rates."
    };
  }

  function math(width, height) {
    const x = 190 - 13 * width, y = 130 - 13 * height;
    return {
      art: `<g transform="translate(${x} ${y})">
        ${repeat(width * height, i => `<rect x="${i%width*26+1}" y="${Math.floor(i/width)*26+1}" width="24" height="24" rx="4" fill="${Math.floor(i/width)%2 ? "#7ddbc7" : "#b2f3dc"}"/>`)}
        <rect x="-2" y="-2" width="${26*width+4}" height="${26*height+4}" fill="none" stroke="#ffd377" stroke-width="3" rx="5"/>
        ${word(13*width,-11,width)}${word(-19,13*height+6,height)}</g>`,
      alt: `${height} rows of ${width} squares, giving ${width*height} square units and a perimeter of ${2*(width+height)} units.`,
      stats: [["Area",width*height + " units²"],["Perimeter",2*(width+height) + " units"]],
      note: `Count the tiles: ${width} × ${height} = ${width*height}. Follow the gold outline: ${width} + ${height} + ${width} + ${height} = ${2*(width+height)}.`
    };
  }

  const times = ["Yesterday","Every day","Tomorrow"];
  const subjects = ["I","She","They"];
  const actions = [["ride","rides","rode","a bike"],["walk","walks","walked","to school"],["go","goes","went","to class"]];
  function english(time, person, activity) {
    const [base,singular,past,rest] = actions[activity];
    const verb = time === 0 ? past : time === 2 ? "will " + base : person === 1 ? singular : base;
    const subject = subjects[person], when = times[time].toLowerCase();
    const sentence = `${subject} ${verb} ${rest} ${when}.`;
    return {
      art: `${dot(65+time*125,75,40,"#fff4be")}${clouds}${hills}
        <g transform="translate(0 12)">
          <rect x="20" y="17" width="340" height="109" rx="20" fill="white"/>
          <path d="M100 120v26l32-26Z" fill="white"/>
          ${word(190,64,subject+" "+verb,29,"#294bba")}${word(190,98,rest+" "+when+".",22,"#173343")}</g>
          <rect y="195" width="380" height="65" fill="#1b3455"/>
          <path stroke="#cbe4f3" d="M65 212H315" stroke-width="3"/>
          ${times.map((v,i)=>dot(65+i*125,212,i===time?9:5,i===time?"#ffcf72":"white")+
            word(65+i*125,243,v,16,i===time?"#ffcf72":"white")).join("")}`,
      alt: sentence,
      stats: [["Verb",verb],["Time",times[time]]],
      note: time === 2 ? "After will, use the base verb with every subject." :
        time === 0 ? (activity === 1 ? "Walk is regular: add -ed for the past." : `The past of ${base} is ${past}. This irregular verb changes form.`) :
        `For this habit, use “she ${singular}” but “I ${base}” and “they ${base}”.`
    };
  }

  // Symbol, name, shell occupancies, recall cue. Ground-state neutral atoms.
  const atoms = window.NewayAtoms;
  function atom(index) {
    const [symbol,name,shells,cue] = atoms[index];
    const number = shells.reduce((a,b) => a+b,0);
    return {
      art: `${sparkle(66,54)}${sparkle(325,173)}${sparkle(93,214)}
        ${repeat(29,i=>dot((i*47+6)%380,(i*33+27)%260,(i%3+1)/1.8,"#ffffff75"))}
        <g transform="translate(190 130)">
          ${shells.map((n,i) => {
            const r = 30 + 82 * (i+1)/shells.length;
            return `<circle r="${r}" fill="none" stroke="#d3e2ff85" stroke-width="1.6"/>` +
              repeat(n,j => {
                const a = 2*Math.PI*j/n+i*.7-.58, x = r*Math.cos(a), y = r*Math.sin(a);
                const size = Math.min(10,24/shells.length);
                return dot(x,y,size*1.7,"#56eade45") + dot(x,y,size,"#83f8dd") + dot(x-1,y-1,size*.45,"white");
              });
          }).join("")}
          ${dot(0,0,36,"#ff9fa73b")}${dot(0,0,27,"#ffaeaf")}${word(0,9,symbol,26,"#402046")}
        </g>`,
      alt: `${name}, ${number} protons. Electrons by shell: ${shells.join(", ")}.`,
      stats: [["Protons",number],["Electrons",number],["Shells",shells.length]],
      note: "Electrons per shell: "+shells.join(" → ")+". "+cue
    };
  }


  const labs = {
    atom: {
      subject:"Chemistry", label:"Atoms", title:"Meet the elements", render:atom,
      controls:[["Choose an element",atoms.map(([s,n])=>s+" · "+n),1]],
      icon:'<circle cx="12" cy="12" r="1.2"/><ellipse cx="12" cy="12" rx="11" ry="4.5" transform="rotate(-43 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="4.5" transform="rotate(43 12 12)"/>',
      link:["Build an atom with PhET","https://phet.colorado.edu/en/simulations/build-an-atom"]
    },
    biology: {
      subject:"Biology", label:"Osmosis", title:"Which way will water go?", render:biology,
      controls:[["Solute inside the cell","%",6,0,10],["Solute outside","%",2,0,10]],
      icon:'<path d="M4 20 15 9M6 18C-1 4 17 7 20 3c1 14-6 18-14 15Z"/>',
      question:["If both sides reach 5%, what happens to water?",["It stops","Equal flow both ways","Only flows in"],1,"Water continues moving in both directions. Equal rates mean no net change.",[5,5]],
      link:["Explore cell transport with OpenStax","https://openstax.org/books/biology-2e/pages/5-2-passive-transport"]
    },
    physics: {
      subject:"Physics", label:"Motion", title:"How far can you throw?", render:physics,
      controls:[["Launch angle","°",40,5,85],["Speed"," m/s",22,8,24]],
      icon:'<path d="M3 19Q9-5 19 15" stroke-dasharray="2 4"/><circle cx="19" cy="16" r="3"/><path d="M2 20h20"/>',
      question:["At the same speed, which angle gives the greatest distance?",["30°","45°","60°"],1,"With level ground and no drag, 45° gives the longest range. Try the other two angles to compare.",[45]],
      link:["Try projectile motion with PhET","https://phet.colorado.edu/en/simulations/projectile-motion"]
    },
    math: {
      subject:"Mathematics", label:"Area", title:"Tiles and borders", render:math,
      controls:[["Width"," units",8,1,12],["Height"," units",4,1,7]],
      icon:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 5v14m6-14v14M3 12h18"/>',
      question:["A 6 × 3 rectangle becomes 9 × 2. What stays the same?",["Area","Perimeter","Both"],0,"Both have 18 tiles, but the border grows from 18 units to 22. Try 6 × 3 to see why.",[9,2]],
      link:["Draw shapes with GeoGebra","https://www.geogebra.org/m/bheumnkg"]
    },
    english: {
      subject:"English", label:"Verbs", title:"Travel through time", render:english,
      controls:[["When?",times,1],["Who?",subjects,1],["Action",actions.map(a=>a[0]),0]],
      icon:'<path d="M3 19 9 5l6 14M5 14h8M17 9q5-1 4 4l-3 5m-1-5h4"/>',
      question:["She ___ a bike yesterday.",["rides","rided","rode"],2,"Yesterday places the action in the past. Ride is irregular, so use rode.",[0,1,0]],
      link:["Practise past verbs with the British Council","https://learnenglishteens.britishcouncil.org/grammar/a1-a2-grammar/past-simple-regular-verbs"]
    }
  };

  function shuffled(list) {
    const copy = [...list];
    for (let i=copy.length - 1; i>0; i--) {
      const j = Math.floor(Math.random() * (i+1));
      [copy[i],copy[j]] = [copy[j],copy[i]];
    }
    return copy;
  }

  function control([label,unit,,min,max], i) {
    if (Array.isArray(unit)) {
      return `<label>${label}<select data-xp="${i}">${unit.map((opt,k)=>`<option value="${k}">${opt}</option>`).join("")}</select></label>`;
    }
    return `<label><span>${label}<b></b></span><input type="range" min="${min}" max="${max}" data-xp="${i}"></label>`;
  }

  function exercise(host, lab, apply, getAtom) {
    const quiz = lab === labs.atom;
    let deck = [], score = 0;
    function newDeck() {
      // Start with easily confused symbols, followed by three other elements.
      const common = ["He","H","Fe","I","Na"].map(s => atoms.findIndex(a => a[0] === s));
      const others = shuffled(atoms.map((_,i)=>i).filter(i=>!common.includes(i)));
      deck = [...shuffled(common), ...others.slice(0,3)];
      if (deck[0] === getAtom()) [deck[0],deck[1]] = [deck[1],deck[0]];
      score = 0;
    }
    if (quiz) newDeck();
    function ask(round, focus) {
      let q = lab.question;
      if (quiz) {
        const [symbol,name,,cue] = atoms[deck[round]];
        const peer = {H:"He",He:"H",Fe:"I",I:"Fe",Na:"N"}[symbol];
        const options = [symbol];
        if (peer) options.push(peer);
        const pool = shuffled(atoms.map(a=>a[0]).filter(s=>!options.includes(s)));
        const choices = shuffled([...options,...pool].slice(0,3));
        q = [`Which symbol means ${name.toLowerCase()}?`,choices,choices.indexOf(symbol),cue,[deck[round]]];
      }
      const [prompt,choices,answer,cue,values] = q;
      host.innerHTML = `<div><span class="xp-label">${quiz ? "Symbol quiz · " + (round + 1) + " / " + deck.length : "Make a prediction"}</span>
        <h3 tabindex="-1">${prompt}</h3></div>
        <div class="xp-choices">${choices.map(choice=>`<button type="button">${choice}</button>`).join("")}</div>
        <div class="xp-feedback" role="status"></div>`;
      const buttons = [...host.querySelectorAll("button")];
      const feedback = host.querySelector(".xp-feedback");
      if (focus) host.querySelector("h3").focus({preventScroll:true});
      buttons.forEach((button,i) => {
        button.onclick = () => {
          const right = i === answer;
          if (right) score++;
          buttons.forEach(b=>{ b.setAttribute("aria-disabled","true"); b.onclick=null; });
          buttons[answer].classList.add("xp-right");
          if (!right) button.classList.add("xp-wrong");
          apply(values);
          const end = round + 1 === deck.length;
          feedback.innerHTML = `<p><strong>${right ? "Correct!" : "Answer: " + choices[answer] + "."}</strong> ${cue}
            ${quiz ? `<b>Score: ${score}/${round+1}</b>` : ""}</p>
            ${quiz ? `<button type="button">${end ? "Play again" : "Next element"} →</button>` : ""}`;
          if (quiz) feedback.querySelector("button").onclick = () => {
            if (end) newDeck();
            ask(end ? 0 : round+1,true);
          };
        };
      });
    }
    ask(0,false);
  }


  window.mountExplore = (root, course) => {
    const params = new URLSearchParams(location.search);
    // Keep a student's local set and unit title out of the public resource event.
    const resourceCourse = {grade:course.grade, subject:course.subject, bookId:course.bookId};
    nameActivity();
    if(window.NewayDialogue?.supported(course.subject)){
      const book=window.NEWAY_BOOKS.find(b=>b.id===course.bookId);
      const row=window.NEWAY_UNITS.find(u=>u.bookId===course.bookId&&u.id===course.unitId);
      const number=window.NewayDialogue.topic(book,row?.number)?row.number:1;
      const container=document.createElement("div"), resources=document.createElement("div");
      root.replaceChildren(container,resources);
      const cleanup=window.NewayDialogue.mount(container,book,number,{inStudy:true});
      root.dispatchEvent(new CustomEvent("neway:lab",{bubbles:true,detail:{course:resourceCourse,resources}}));
      return ()=>{cleanup();root.replaceChildren()};
    }
    const requested = params.get("lab") === "chemistry" ? "atom" : params.get("lab");
    const selectedAtom = atoms.findIndex(([s])=>s.toLowerCase()===params.get("element")?.toLowerCase());
    const models=window.newayLabUI.models(course.subject,course.grade);
    const ids=Object.keys(labs).filter(id=>labs[id].subject===course.subject);
    const current=ids.includes(requested);
    root.innerHTML='<div class="xp-mount"></div><div class="xp-legacy"></div>';
    let cleanup;
    if(models.length){
      const mount=root.querySelector('.xp-mount');
      mount.className='xp-mount ns-library';
      const direct = models.find(m=>m.id===requested);
      cleanup=window.newayLabUI.mount(mount,course,direct?.id);
      // The subject picker can take several rows on a phone. A direct link
      // should land on the selected experiment and its adjustable controls.
      const reveal = () => requestAnimationFrame(() => {
        mount.querySelector('.ns-mount')?.scrollIntoView({behavior:'instant',block:'start'});
      });
      if (direct) reveal();
      mount.querySelector('.ns-picker').addEventListener('click', event => {
        const choice = event.target.closest('[data-ns]');
        if (!choice) return;
        const url = new URL(location.href);
        url.searchParams.set('lab', choice.dataset.ns);
        url.searchParams.delete('element');
        try { history.replaceState(history.state,'',url); } catch {}
        reveal();
      });
    }
    const panel=root;
    if(!ids.length){
      const resources=root.querySelector('.xp-legacy');
      root.dispatchEvent(new CustomEvent("neway:lab",{bubbles:true,detail:{course:resourceCourse,resources}}));
      return ()=>{cleanup?.();panel.replaceChildren()};
    }
    root=panel.querySelector('.xp-legacy');
    if(models.length&& !current){
      root.innerHTML='<details class="ns-library"><summary>More practice · '+labs[ids[0]].label+'</summary><div class="xp-additional"></div></details>';
      root=root.querySelector('.xp-additional');
    }
    const defaultLab = ids.find(id=>labs[id].subject===course.subject);
    const start = ids.includes(requested) ? requested : defaultLab ||
      (/Science|Agriculture/.test(course.subject) ? "biology" : /Amharic|Afaan/.test(course.subject) ? "english" : "math");
    root.innerHTML = `<div class="xp">
      <div class="xp-pick" role="group" aria-label="Choose a mini lab">
        ${ids.map(id=>`<button type="button" data-lab="${id}">
          <svg viewBox="0 0 24 24" aria-hidden="true">${labs[id].icon}</svg>${labs[id].label}</button>`).join("")}</div>
      <div class="xp-lab"></div>
      <div class="xp-extra"></div>
      <div class="xp-links"></div>
    </div>`;
    const host = root.querySelector(".xp-lab");
    const extra = root.querySelector(".xp-extra");
    const picks = root.querySelectorAll("[data-lab]");
    let frame;
    function stop() { cancelAnimationFrame(frame); }
    function render(id, initial) {
      stop();
      const lab = labs[id];
      for (const b of picks) b.setAttribute("aria-pressed", String(id===b.dataset.lab));
      host.dataset.lesson = id;
      host.innerHTML = `<div class="xp-body">
        <div class="xp-stage"><svg role="img" viewBox="0 0 380 260"></svg></div>
        <div class="xp-panel">
          <div class="xp-header"><span class="xp-label">${lab.subject} · Mini lab</span><button class="xp-reset" type="button">↺ Reset</button></div>
          <h2>${lab.title}</h2>
          <div class="xp-fields">${lab.controls.map(control).join("")}</div>
          ${id==="atom" ? `<div class="xp-quick">${["H","He","I","Na","Fe"].map(s=>`<button type="button" aria-label="Show ${atoms.find(a=>a[0]===s)[1]}">${s}</button>`).join("")}</div>` : ""}
          <div class="xp-read" aria-live="polite" aria-atomic="true"></div>
          ${id==="physics" ? '<button type="button" class="xp-throw">Throw ball →</button>' : ""}
        </div>
      </div><div class="xp-task"></div>`;
      const controls = [...host.querySelectorAll("[data-xp]")];
      const quick = [...host.querySelectorAll(".xp-quick button")];
      const display = host.querySelector(".xp-read");
      const art = host.querySelector(".xp-stage svg");
      let values = lab.controls.map(c=>c[2]);
      if (id==="atom" && initial && selectedAtom>=0) values[0] = selectedAtom;
      function syncURL() {
        const url = new URL(location.href);
        url.searchParams.set("lab",id);
        if (id==="atom") url.searchParams.set("element",atoms[values[0]][0]);
        else url.searchParams.delete("element");
        try { history.replaceState(history.state,"",url); } catch {}
      }
      function draw() {
        stop();
        controls.forEach((input,i)=>{
          input.value = values[i];
          if (input.type!=="range") return;
          const value = values[i] + lab.controls[i][1];
          input.parentElement.querySelector("b").textContent = value;
          input.setAttribute("aria-valuetext",value);
        });
        quick.forEach(b=>b.setAttribute("aria-pressed", String(b.textContent===atoms[values[0]][0])));
        const result = lab.render(...values);
        art.innerHTML = result.art;
        art.setAttribute("aria-label",result.alt);
        display.innerHTML = `<div>${result.stats.map(([key,value])=>`<span>${key}<b>${value}</b></span>`).join("")}</div>
          <p>${result.note}</p>`;
        if (id==="atom") {
          host.querySelector("h2").textContent = atoms[values[0]][1] + " · " + atoms[values[0]][0];
          art.setAttribute("aria-label",result.alt+" Rings count electrons by shell; they are not literal paths.");
        }
        if (id==="physics") {
          const { x,y,duration } = result.trajectory;
          const ball = art.querySelector(".xp-ball");
          const place = f=>ball.setAttribute("transform",`translate(${28+x*f} ${209-4*y*f*(1-f)})`);
          const launch = host.querySelector(".xp-throw");
          place(0);
          launch.textContent="Throw ball →";
          launch.onclick = () => {
            stop();
            const startTime = performance.now();
            function tick(now) {
              const f = Math.max(0,Math.min(1,(now-startTime)/duration));
              place(f);
              if (f<1) frame=requestAnimationFrame(tick);
            }
            if (matchMedia("(prefers-reduced-motion: reduce)").matches) place(1);
            else frame=requestAnimationFrame(tick);
            launch.textContent = "Throw again →";
          };
        }
      }
      function apply(newValues) {
        newValues.forEach((n,i)=>values[i]=n);
        draw();
        if (id==="atom") syncURL();
      }
      controls.forEach((input,i)=>input.oninput=()=>{
        values[i]=Number(input.value);
        draw();
        if (id==="atom") syncURL();
      });
      quick.forEach(b=>b.onclick=()=>apply([atoms.findIndex(([s])=>s===b.textContent)]));
      const challenge = () => exercise(host.querySelector(".xp-task"),lab,apply,()=>values[0]);
      host.querySelector(".xp-reset").onclick=()=>{ apply(lab.controls.map(c=>c[2])); challenge(); };
      if (!initial) syncURL();
      draw();
      challenge();
      root.querySelector(".xp-links").innerHTML = `
        <a href="${lab.link[1]}" target="_blank" rel="noopener noreferrer">${lab.link[0]} ↗</a>
        <a href="library.html?grade=${Number(course.grade)}">Grade ${Number(course.grade)} library →</a>`;
      extra.replaceChildren();
      root.dispatchEvent(new CustomEvent("neway:lab",{ bubbles:true,
        detail:{lab:id,subject:lab.subject,course:resourceCourse,resources:extra} }));
    }
    for (const b of picks) b.onclick=()=>render(b.dataset.lab,false);
    render(start,true);
    return () => { stop(); cleanup?.(); panel.replaceChildren(); };
  };
})();
