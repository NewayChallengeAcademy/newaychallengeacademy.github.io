// Eight beats of live theatre. Only built-in sequences are executed.
// The stage, timeline and audio all use a common clock measured in beats.
(() => {
  "use strict";
  const subject="Performing and Visual Arts", existing=window.newaySims?.[subject];
  if(!existing)return;
  const pieces=[
    {
      id:"stage-blocking",title:"Stage blocking",keywords:"stage direction blocking rehearsal theatre entrance marks",
      description:"Move Hana into the light without hiding her partner from the audience.",
      goal:"Hana crosses from the wing. Place her in the pool of light by beat 5 and keep Sami in view.",
      knobs:[["end","Hana’s final mark",1,7,6],["depth","Distance from audience",0,4,1]],
      explain:"Blocking tells the actors where to stand and how to move. In this audience view, stage right is on your left.",
      feedback:({end,depth})=>end===6?"Both actors line up from the audience’s viewpoint. Move Hana sideways so both faces stay visible.":end===4&&depth===2?"Both faces are visible and Hana reaches the light on centre stage. Now try a different entrance.":"The pool of light is on mark 4, halfway from the front to the back. Check the position of both feet."
    },
    {
      id:"stage-cues",title:"Light and sound cues",keywords:"lighting sound scene cue spotlight effect entrance stage",
      description:"Bring up the light at the exact moment the school bell rings.",
      goal:"Hana hears the bell. Time the first light to reveal her as the bell sounds.",
      knobs:[["light","Spotlight on beat",1,8,2],["bell","Bell on beat",1,8,5]],
      explain:"A cue tells the crew when to start an effect. Moving a cue by a single beat can change what the audience notices first.",
      feedback:({light,bell})=>light===bell?"The bell and spotlight arrive together. Both draw attention to the same moment.":"The "+(light<bell?"light":"bell")+" comes "+beats(Math.abs(light-bell))+" early. Slide that cue to a later beat."
    },
    {
      id:"stage-pulse",title:"Keep the pulse",keywords:"tempo rhythm percussion rests pulse count accent tap clap drums",
      description:"Tap along with two bars of music, including the rests.",
      goal:"Keep tapping once on every beat. The drum skips one beat per bar. Can you keep the pulse through the silence?",
      knobs:[["rest","Silent beat in each bar",1,4,3],["accent","Accented beat",1,4,1]],
      explain:"The pulse is steady even during a rest. Tempo tells us how many beats fit into one minute. An accent adds emphasis.",
      feedback:({rest,accent},taps)=>taps.size?"You kept time on "+[...taps.values()].filter(x=>Math.abs(x)<=.18).length+" of 8 beats. "+(taps.has(rest)||taps.has(rest+4)?"You tapped through a rest.":"Try counting one, two, three, four through each rest."):"Press play and tap along. "+(rest===accent?"A rest takes priority over the accent.":"The brighter drum sound is the accent.")
    },
    {
      id:"stage-partner",title:"Partner reaction",keywords:"actor theatre drama timing dialogue pause gesture response partner reaction",
      description:"Give a partner time to notice Hana’s wave before waving back.",
      goal:"Hana spots a friend in the crowd. Time Sami’s reply to come one beat after Hana’s wave.",
      knobs:[["wave","Hana waves on beat",1,7,3],["answer","Sami replies on beat",1,8,3]],
      explain:"A reaction beat is a pause that lets the audience see a character notice something before responding.",
      feedback:({wave,answer})=>answer===wave+1?"One beat to notice, then a reply. Try a longer pause to make Sami seem surprised.":answer<wave?"Sami waves first. Move his reply past Hana’s cue.":answer===wave?"Both wave together. Give Sami one beat to recognise Hana.":"Sami waits "+beats(answer-wave)+". Move his reply closer for a quicker greeting."
    }
  ];
  const beats=n=>n+" beat"+(n===1?"":"s");
  const directions=["Front","Near front","Middle","Near back","Back"];
  const curtains='<path d="M0 0H120Q105 90 46 132Q78 176 69 229H0Z" fill="#842455"/><path d="M35 0Q26 84 19 130L29 225M86 0Q61 98 37 130Q52 190 51 225" fill="none" stroke="#b94367" stroke-width="13"/><path d="M0 133H49" stroke="#ffcc74" stroke-width="8"/>';
  const figure=(name,colour,side)=>`
    <ellipse rx="31" ry="6" fill="#12203b" opacity=".43"/>
    <g transform="scale(${side} 1)" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-8-57L-12-7M7-57L14-7" stroke="#202944" stroke-width="13"/>
      <path d="M-15-5h13M10-5h14" stroke="#ebeff3" stroke-width="8"/>
      <path d="M-13-93L-24-73L-18-53" fill="none" stroke="#c98056" stroke-width="9"/>
      <path d="M-18-95Q0-108 18-95L15-52H-16Z" fill="${colour}"/>
      <g data-r="arm${name}">
        <path d="M13-92L27-72L35-49" stroke="#cf8058" stroke-width="9" fill="none"/>
        <path d="M13-92L23-79" stroke="${colour}" stroke-width="13"/>
      </g>
      <path d="M0-109V-101" stroke="#ac643f" stroke-width="11"/>
      <ellipse cx="1" cy="-115" rx="12" ry="14" fill="#d28a61"/>
      <path d="M-11-109Q-22-131-5-132Q14-136 14-121L4-122L-7-113Z" fill="#261e32"/>
      ${side===1?'<circle cx="-13" cy="-129" r="9" fill="#261e32"/>':""}
      <circle cx="8" cy="-115" r="1.8" fill="#2a2835"/>
      <path d="M5-108Q9-106 11-109" stroke="#7b3828" fill="none" stroke-width="1.6"/>
    </g>
    <rect x="-37" y="-173" width="74" height="28" rx="14" fill="#121a34"/>
    <text y="-153" text-anchor="middle" font-size="18" fill="white" font-family="system-ui" font-weight="600">${name}</text>`;
  const stage=(i,preview=false)=>`
    <rect width="500" height="300" fill="${["#28365b","#31234d","#124751","#2e315b"][i]}"/>
    <path d="M0 187H500V300H0Z" fill="#a76549"/>
    <path d="M0 228H500M0 275H500" stroke="#cf8963" stroke-width="3"/>
    <path d="M0 0H500V31H0Z" fill="#131b35"/>
    <g transform="translate(0 0)">${curtains}</g>
    <g transform="translate(500 0) scale(-1 1)">${curtains}</g>
    <g data-r="beam" fill="#ffe497">
      <path d="M210 20H239L${i===0?'313 236H187':'196 236H70'}Z" opacity=".27"/>
      <ellipse cx="${i===0?250:133}" cy="236" rx="63" ry="14" opacity=".77"/>
    </g>
    <path d="M317 18H351L428 236H302Z" fill="#90bdff" opacity=".23"/>
    <ellipse cx="365" cy="236" rx="63" ry="14" fill="#ffda8a" opacity=".61"/>
    <g fill="#fff4ce"><rect x="209" y="16" width="31" height="11" rx="5"/><rect x="317" y="16" width="34" height="11" rx="5"/></g>
    ${i===0?'<g data-r="marks" fill="#fffbdd" font-family="system-ui" font-size="17" text-anchor="middle">'+Array.from({length:7},(_,j)=>'<text x="'+(76+58*j)+'" y="295">'+(j+1)+'</text>').join("")+'<path data-r="route" stroke="#fff" stroke-width="3" stroke-dasharray="6 7"/><ellipse data-r="target" rx="25" ry="8" fill="none" stroke-width="3" stroke="#fff"/></g>':""}
    <g data-r="Hana" transform="translate(${i===0?207:133} 236)">${figure("Hana","#68dbbe",1)}</g>
    <g data-r="Sami" transform="translate(366 236)">${figure("Sami","#ffb952",-1)}</g>
    ${i===1?'<g data-r="chime" transform="translate(252 129)" fill="#ffdc86"><path d="M-21 12Q-15 10-15-5Q-15-25 0-25Q15-25 15-5Q15 10 21 12Z"/><circle cy="17" r="5"/><path d="M-29-14Q-37 0-29 12M29-14Q37 0 29 12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>':""}
    ${i===2?'<g transform="translate(250 205)"><path d="M-38 0L-29 49Q0 61 29 49L38 0Z" fill="#823555"/><path d="M-32 4L-16 51 0 7 16 51 32 4" fill="none" stroke-width="5" stroke="#fa9c67"/><ellipse rx="38" ry="11" fill="#ffe3aa"/><ellipse data-r="drum" rx="47" ry="21" fill="none" stroke="#fff" stroke-width="5"/></g>':""}
    ${i===3&&preview?'<path d="M211 115Q250 73 290 115M273 114L290 115 288 98" fill="none" stroke="#ffe393" stroke-width="7" stroke-linecap="round"/>':""}`;
  const range=([key,label,min,max,start])=>`<label class="ns-control"><span>${label}<output data-r="${key}Value"></output></span><input data-r="${key}" type="range" min="${min}" max="${max}" value="${start}" aria-label="${label}"></label>`;
  const toggle=(key,label)=>`<label class="nx-switch">${label}<span class="glass-switch"><input data-r="${key}" type="checkbox" role="switch" aria-checked="true" checked><span aria-hidden="true"></span></span></label>`;
  function mount(host,piece,i){
    const knobs=[...piece.knobs,["tempo","Tempo",60,150,90]];
    host.innerHTML=`<section class="ns nx-stage" aria-label="${piece.title}">
      <header class="ns-heading"><div><small>Performing arts · Rehearsal</small><h2>${piece.title}</h2></div><button class="ns-soft" type="button" data-r="reset">↺ Reset</button></header>
      <div class="nx-rehearsal">
        <div class="nx-reel">
          <div class="nx-sky"><svg data-r="scene" role="img" viewBox="0 0 500 300">${stage(i)}</svg></div>
          <div class="nx-strip" role="group" aria-label="Select a beat to rehearse it">${Array.from({length:8},(_,j)=>'<button type="button" aria-label="Beat '+(j+1)+'">'+(j+1)+'</button>').join("")}</div>
          <div class="nx-actions"><button class="ns-cta" type="button" data-r="play">Play</button>${i===2?'<button type="button" data-r="tap" disabled>Tap beat</button>':""}<button type="button" data-r="replay">Replay</button></div>
          <p class="nx-note" data-r="note" role="status"></p>
        </div>
        <div class="nx-board">
          <strong>${piece.goal}</strong>
          ${knobs.map(range).join("")}
          <div class="nx-options">${toggle("sound","Sound")}${i===0?toggle("guide","Marks"):""}</div>
          <small data-r="hint" role="status"></small>
          <p>${piece.explain}</p>
        </div>
      </div>
    </section>`;
    const q=Object.fromEntries([...host.querySelectorAll("[data-r]")].map(el=>[el.dataset.r,el]));
    const strip=[...host.querySelectorAll(".nx-strip button")],taps=new Map(), values={};
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    let audio,frame,t=0,previous=0,current=0,running=false;
    const ms=()=>60000/values.tempo;
    const isRest=b=>i===2&&(b-1)%4+1===values.rest;
    // Initialise only on an explicit gesture. Visual cues also work with sound disabled.
    function enableAudio(){
      if(!q.sound.checked)return;
      const fallback=()=>{q.hint.textContent="Audio is unavailable. Follow the lit beats instead."};
      try{
        if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
        if(audio.state==="suspended")audio.resume().catch(fallback);
      }catch{fallback()}
    }
    function click(b){
      if(!audio||!q.sound.checked||isRest(b)||audio.state==="closed")return;
      const bell=b===values.bell,accent=(b-1)%4+1===(values.accent||1);
      const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime;
      osc.frequency.value=bell?980:accent?495:285;
      gain.gain.setValueAtTime(.001,start);
      gain.gain.exponentialRampToValueAtTime(bell ? .15:accent ? .12:.07,start+.005);
      gain.gain.exponentialRampToValueAtTime(.001,start+(bell ? .32:.09));
      osc.connect(gain).connect(audio.destination);
      osc.start(start);osc.stop(start+(bell ? .34:.1));
    }
    function draw(silent=false){
      const b=Math.min(8,Math.floor(t)+1),moment=reduce.matches?b-1:t;
      if(current!==b){
        current=b;
        strip.forEach((el,j)=>el.setAttribute("aria-pressed",String(j+1===b)));
        if(!silent)click(b);
      }
      const {end,depth,light,bell,wave,answer}=values;
      const arm=(el,raise)=>el.setAttribute("transform","rotate("+(-133*raise)+" 13 -92)");
      let caption="Hana and Sami on stage. ";
      if(i===0){
        const x=18+end*58,y=268-depth*16,u=Math.min(1,moment/4),p=u*u*(3-2*u);
        q.Hana.setAttribute("transform","translate("+(67+(x-67)*p)+" "+y+") scale("+(1.04-depth*.02)+")");
        q.target.setAttribute("cx",x);q.target.setAttribute("cy",y);
        q.route.setAttribute("d","M67 "+y+"H"+x);
        q.marks.style.visibility=q.guide.checked?"visible":"hidden";
        caption+=p===1?"Hana stands on mark "+end+".":"Hana moves toward mark "+end+".";
      }else if(i===1){
        q.beam.setAttribute("opacity",b>=light?1:.08);
        q.Hana.setAttribute("opacity",b>=light?1:.42);
        q.chime.setAttribute("opacity",b===bell?1:0);
        caption+=(b>=light?"Light on.":"Light off.")+(b===bell?" Bell rings.":"");
      }else if(i===2){
        const strike=isRest(b)?0:reduce.matches?1:Math.max(0,1-(moment%1)*2.4);
        q.drum.setAttribute("opacity",strike);
        arm(q.armHana,b%2?strike*.45:0);arm(q.armSami,b%2?0:strike*.45);
        caption+=isRest(b)?"Rest.":"Drum sounds.";
      }else{
        const waveHeight=beat=>Math.max(0,Math.min(1,(moment-beat+1.2)*5,(beat+.5-moment)*3));
        arm(q.armHana,waveHeight(wave));arm(q.armSami,waveHeight(answer));
        caption+=(b===wave?"Hana waves. ":"")+(b===answer?"Sami waves.":"");
      }
      if(q.scene.getAttribute("aria-label")!==caption)q.scene.setAttribute("aria-label",caption);
    }
    function pause(){
      running=false;cancelAnimationFrame(frame);
      q.play.textContent=t>=8?"Play again":t?"Resume":"Play";
      if(q.tap)q.tap.disabled=true;
    }
    function animate(now){
      if(!running)return;
      if(!host.isConnected||host.closest("[hidden]")){pause();return}
      t=Math.min(8,t+Math.max(0,now-previous)/ms());previous=now;draw();
      if(t>=8){
        pause();q.note.textContent=piece.feedback(values,taps);
        host.dispatchEvent(new CustomEvent("neway:experiment",{bubbles:true,detail:{id:piece.id}}));
      }else frame=requestAnimationFrame(animate);
    }
    function play(rewind){
      pause();enableAudio();
      if(rewind||t>=8||!t){t=0;current=0;taps.clear()}
      running=true;previous=performance.now();q.play.textContent="Pause";
      q.note.textContent=i===2?"Tap once on each pulse, even in a rest.":"Watch the cues. Tap any numbered beat to inspect it.";
      if(q.tap)q.tap.disabled=false;
      draw();frame=requestAnimationFrame(animate);
    }
    function update(){
      knobs.forEach(([key,,lo,hi])=>{
        const n=values[key]=Math.max(lo,Math.min(hi,q[key].valueAsNumber||lo));
        const text=key==="tempo"?n+" bpm":key==="depth"?directions[n]:String(n);
        q[key+"Value"].textContent=text;q[key].setAttribute("aria-valuetext",text);
      });
      strip.forEach((el,j)=>{
        const b=j+1;
        const cues=[b===values.light?"light":"",b===values.bell?"bell":"",isRest(b)?"rest":"",b===values.wave?"Hana waves":"",b===values.answer?"Sami waves":"",i===0&&b===5?"final mark":""].filter(Boolean);
        el.classList.toggle("nx-cued",!!cues.length);el.title=["Beat "+b,...cues].join(" · ");
        el.setAttribute("aria-label",el.title);
      });
      draw(true);
      if(!running)q.note.textContent=t?piece.feedback(values,taps):"Tap a beat to preview it, or play the full scene.";
    }
    q.reset.onclick=()=>{
      pause();t=0;taps.clear();
      knobs.forEach(([key,,,,start])=>q[key].value=start);
      for(const sw of [q.guide,q.sound])if(sw){sw.checked=true;sw.setAttribute("aria-checked","true")}
      q.play.textContent="Play";update();
    };
    q.play.onclick=()=>running?pause():play(false);
    q.replay.onclick=()=>play(true);
    q.sound.onchange=()=>{if(q.sound.checked)enableAudio()};
    if(q.guide)q.guide.onchange=()=>draw(true);
    if(q.tap)q.tap.onclick=()=>{
      if(!running)return;
      const position=t+(performance.now()-previous)/ms(),index=Math.min(7,Math.max(0,Math.round(position)));
      const delta=position-index,offset=Math.round(Math.abs(delta)*ms());
      taps.set(index+1,delta);
      q.note.textContent="Beat "+(index+1)+" · "+(Math.abs(delta)<=.18?"On the pulse!":offset+" ms "+(delta>0?"late. Tap a little sooner.":"early. Let the beat come to you."));
    };
    strip.forEach((el,j)=>el.onclick=()=>{
      pause();enableAudio();t=j;current=0;draw();q.play.textContent=j?"Resume":"Play";
      q.note.textContent="Beat "+(j+1)+" · "+q.scene.getAttribute("aria-label").replace("Hana and Sami on stage. ","").trim()+" "+piece.feedback(values,taps);
    });
    knobs.forEach(([key])=>q[key].oninput=update);
    update();
    return ()=>{pause();if(audio&&audio.state!=="closed")audio.close().catch(()=>{})};
  }
  const models=pieces.map((piece,i)=>({...piece,controls:[],draw:()=>({art:stage(i,true)}),mount:host=>mount(host,piece,i)}));
  window.newaySims[subject]=grade=>[...models,...existing(grade)];
})();
