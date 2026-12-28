// Two-object drop. All lengths, times and masses in the solver use SI units.
// Gravity follows the curriculum activity. Atmospheric references appear in
// the lab. Gas and ice giants use a virtual detector at one bar, not ground.
(() => {
  "use strict";
  const worlds = [
    ["Mercury",3.70,0,"#58598a","#beb6d1","#655c70"],
    ["Venus",8.87,65,"#914536","#ffcf66","#904633"],
    ["Earth",9.81,1.225,"#2560a7","#a6e6ff","#296963"],
    ["Moon",1.62,0,"#171834","#797ead","#47496d"],
    ["Mars",3.72,.016,"#8c384d","#fbbb82","#913934"],
    ["Jupiter",24.79,.16,"#923e38","#ffbf91","#80362f"],
    ["Saturn",10.44,.19,"#826244","#ffe4a2","#937247"],
    ["Uranus",8.69,.42,"#286977","#8de2df","#206279"],
    ["Neptune",11.15,.45,"#25388a","#739bff","#303d83"]
  ];
  // Effective projected radius in metres. Coefficients are illustrative
  // fixed values for the given shape, attitude and projected area.
  const objects = [
    ["Feather",.003,.05,1.2],
    ["Tennis ball",.058,.033,.55],
    ["Steel sphere",4.11,.05,.47],
    ["Boulder",1250,.5,.8],
    ["Giant steel ball",32880,1,.47]
  ];
  const tick = 1/240;
  // Stepping the exact solution of dv/dt = g - k v² prevents overshoot even
  // if a low-mass object reaches terminal velocity in less than one tick.
  // Whole steps share one fixed clock. A fractional sample is used only for
  // rendering. The impact event is located analytically between ticks.
  function trajectory(g,rho,h,m,r,cd){
    const coefficient=.5*rho*cd*Math.PI*r*r;
    const k=coefficient/m, terminal=k?Math.sqrt(g/k):Infinity;
    const impact=k ? (k*h+Math.log1p(Math.sqrt(-Math.expm1(-2*k*h))))*terminal/g : Math.sqrt(2*h/g);
    let index=0,u=0,fallen=0;
    const shape=z=>[Math.tanh(z),Math.log1p(2*Math.sinh(z/2)**2)];
    const [dz,dl]=shape(tick*g/terminal);
    function sample(elapsed){
      const t=Math.min(elapsed,impact),landed=t>=impact;
      let v=g*t, distance=g*t*t/2;
      if(k){
        const count=Math.floor(t/tick);
        // Seeking straight to the result or resuming a suspended tab should
        // never tie up the UI running millions of elapsed ticks.
        if(count<index||count-index>240){
          const z=count*tick*g/terminal;
          u=Math.tanh(z);
          fallen=(z<1?shape(z)[1]:z+Math.log1p(Math.exp(-2*z))-Math.LN2)/k;
          index=count;
        }
        while(index<count){
          fallen+=(dl+Math.log1p(u*dz))/k;
          u=Math.min(1,(u+dz)/(1+u*dz));
          index++;
        }
        const [f,extra]=shape((t-count*tick)*g/terminal);
        v=terminal*Math.min(1,(u+f)/(1+u*f));
        distance=fallen+(extra+Math.log1p(u*f))/k;
      }
      const drag=coefficient*v*v;
      return {t,v,drag,acceleration:Math.max(0,g-drag/m),distance:landed?h:Math.min(distance,h),landed};
    }
    return {impact,terminal,sample};
  }

  const fmt=(v,n=3)=>v===0?"0":Math.abs(v)<.001?Number(v.toPrecision(3)).toString():Number(v.toFixed(n)).toString();
  const indexed=(input,list)=>Number.isInteger(+input.value)&&list[+input.value]?+input.value:0;
  const fromRange=(input)=>Math.max(+input.min,Math.min(+input.max,Number.isFinite(input.valueAsNumber)?input.valueAsNumber:+input.defaultValue));
  const feather='<path d="M-22 21Q-27 1-10-16T20-22Q27-6 13 5L6 6 11 9Q-1 24-22 21Z" fill="#fff7dd" stroke="#905336" stroke-width="1.4"/><path d="M-27 26Q-12 5 15-17M-15 11l2-14m5 6l1-13M-9 5l12-1M-17 14l12-1" fill="none" stroke="#cb9655" stroke-width="2.6" stroke-linecap="round"/>';
  function icon(which){
    if(which===0)return feather;
    if(which===1)return '<circle r="22" fill="#deef61" stroke="#477635" stroke-width="2"/><path d="M-19-10Q5-8-1 21M-5-21Q-9 0 19 11" fill="none" stroke="#fff" stroke-width="3"/>';
    if(which===3)return '<path d="M-24 0L-18-16-3-24 18-17 24 4 11 22-9 24-23 13Z" fill="#8d7068" stroke="#573c36" stroke-width="2"/><path d="M-24 0L-18-16-3-24 18-17 5-9-8-7Z" fill="#d4b19b"/><path d="M-23 13L-5 9 5-9 18-17 24 4 11 22-9 24Z" fill="#644740"/><path d="M-23 13L-5 9 11 22-9 24Z" fill="#523736"/>';
    return '<circle r="24" fill="#37445a" stroke="#253b58" stroke-width="1.6"/><circle cy="-4" cx="-3" r="20" fill="#879eb8"/><path d="M-21-5A21 21 0 0 1 19-11Q8-5 0 4T-21 13Z" fill="#ccdce9"/><ellipse cx="-9" cy="-12" rx="7" ry="4.3" fill="#fff" transform="rotate(-30 -9 -12)"/><path d="M-8 17Q12 24 20 7Q14 18-8 17Z" fill="#f3f8ff"/>';
  }
  const preview='<rect width="500" height="300" fill="#27518d"/><circle cx="410" cy="3" r="104" fill="#3e78b1"/><path d="M0 216L130 145 253 236 410 127 500 200V300H0Z" fill="#519eab"/><path d="M0 205Q117 180 236 236T500 180V300H0Z" fill="#14766d"/><path d="M60 268H440" stroke="#ffe986" stroke-width="5"/><path d="M137 112V259M339 112V259" stroke="white" opacity=".6" stroke-dasharray="9 7" stroke-width="3"/><g transform="translate(137,71) scale(1.4)">'+feather+'</g><g transform="translate(339,71) scale(1.4)">'+icon(2)+'</g>';
  const switchMarkup=(key,label,on=false)=>'<label class="nx-switch">'+label+'<span class="glass-switch"><input type="checkbox" data-d="'+key+'" role="switch" aria-checked="'+on+'"'+(on?' checked':'')+'><span aria-hidden="true"></span></span></label>';
  const slider=(key,title,name,min,max,value)=>'<label class="ns-control"><span>'+title+'<output data-d="'+key+'-value"></output></span><input type="range" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="1" value="'+value+'" data-d="'+key+'"></label>';
  const choices=(items,selected)=>items.map(([name],i)=>'<option value="'+i+'"'+(i===selected?' selected':'')+'>'+name+'</option>').join("");
  const objectsPanel=letter=>'<fieldset class="nx-item"><legend>Object '+letter+'</legend>'+
    '<label><span class="nx-sr">Object '+letter+' preset</span><select data-d="preset'+letter+'">'+choices(objects,letter==="A"?0:4)+'</select></label>'+
    slider("mass"+letter,"Mass","Mass "+letter,0,1000,0)+slider("radius"+letter,"Radius","Radius "+letter,0,1000,0)+
    '<small data-d="spec'+letter+'"></small></fieldset>';
  const readouts=letter=>'<div class="nx-reading"><strong data-d="name'+letter+'"></strong><span data-d="time'+letter+'"></span>'+
   [["speed","Velocity"],["accel","Accel."],["drag","Drag"],["terminal","Limit"]].map(([key,label])=>'<div><small>'+label+'</small><b data-d="'+key+letter+'"></b></div>').join("")+'</div>';
  function mount(host){
    host.innerHTML=`<section class="ns nx-drop" aria-label="Gravity and free fall">
      <header class="ns-heading"><div><small>Physics · Free fall</small><h2>Drop two objects</h2></div>
        <button type="button" class="ns-soft" data-d="reset">↺ Reset</button></header>
      <div class="nx-layout">
        <div class="nx-conditions">
          <label class="nx-world">World<select data-d="world">${choices(worlds,2)}</select></label>
          <p data-d="world-detail"></p>
          ${slider("height","Drop height","Drop height",1,100,10)}
          ${switchMarkup("air","Air resistance")}
        </div>
        <div class="nx-visual">
          <div class="nx-sky">
            <svg data-d="scene" role="img" viewBox="0 0 500 302">
              <circle cx="448" cy="52" r="29" fill="#fff5c8" opacity=".84"/>
              <g data-d="land"></g>
              <g fill="white" text-anchor="middle" font-family="system-ui,sans-serif" font-size="18" font-weight="650">
                <text x="145" y="21">A</text><text x="355" y="21">B</text>
              </g>
              <path d="M145 61V251M355 61V251" stroke="#ffffffbf" stroke-width="2" stroke-dasharray="5 6"/>
              <g data-d="marks" fill="#fff" text-anchor="middle" font-family="system-ui,sans-serif" font-size="16" font-weight="600"></g>
              <g fill="#f4f9ff"><rect x="66" y="254" width="158" height="6" rx="3"/><rect x="276" y="254" width="158" height="6" rx="3"/></g>
              <g data-d="A" style="will-change:transform"></g><g data-d="B" style="will-change:transform"></g>
              <text data-d="pad" x="250" y="287" fill="#fff" text-anchor="middle" font-family="system-ui,sans-serif" font-size="17" font-weight="650"></text>
            </svg>
          </div>
          <div class="nx-actions">
            <button type="button" data-d="start" class="ns-cta">Drop both ↓</button>
            <button type="button" data-d="replay" aria-label="Replay from the top">Replay</button>
            <button type="button" data-d="finish">Show result</button>
          </div>
          <div class="nx-options">${switchMarkup("slow","Slow motion")}${switchMarkup("guides","Marks",true)}</div>
          <p data-d="status" class="nx-note" role="status"></p>
          <div class="nx-readings" aria-label="Live measurements">${readouts("A")}${readouts("B")}</div>
        </div>
        <div class="nx-objects">${objectsPanel("A")}${objectsPanel("B")}</div>
        <details class="nx-help"><summary>How does it work?</summary>
          <p>Both objects begin at rest at the same instant. In a vacuum, time = √(2 × height ÷ gravity). Mass changes weight, but both objects accelerate at g.</p>
          <p>With air, the upward drag force is ½ × ρ × Cᵈ × area × velocity². Here ρ is gas density. Cᵈ is a fixed drag coefficient for the shape. The projected area is π × radius², even for the feather, whose effective radius represents its spread.</p>
          <p>Downward acceleration = g − drag ÷ mass. The speed limit shown is terminal velocity, where weight and drag balance. The last readings are just before impact. Slow motion runs at one quarter speed.</p>
          <p>Mass and radius have logarithmic sliders so small changes are easy to make. Changing either keeps the same shape but may create a hypothetical material. The pictures are scaled for visibility. The model ignores wind, buoyancy, tumbling and density variation over the fall.</p>
          <p>This lab uses fixed classroom values for gravity and density. Giant planets have no solid landing surface. The finish line is a virtual platform at one bar. The deeper atmosphere is much denser.</p>
          <p><a data-d="ref" target="_blank" rel="noopener noreferrer">NASA atmosphere data ↗</a> · <a href="https://ssd.jpl.nasa.gov/planets/phys_par.html" target="_blank" rel="noopener noreferrer">JPL planetary facts ↗</a></p>
        </details>
      </div></section>`;
    const q=Object.fromEntries([...host.querySelectorAll("[data-d]")].map(n=>[n.dataset.d,n]));
    const letters=["A","B"], motion=matchMedia("(prefers-reduced-motion: reduce)");
    const controls={};
    const limits={mass:[.003,33000],radius:[.01,1]};
    function setQuantity(id,v){
      const [lo,hi]=limits[id.slice(0,-1)];
      const count=Math.round(Math.log(v/lo)/Math.log(hi/lo)*1000);
      q[id].value=String(count);
      controls[id]=v;
      const label=fmt(v,4)+(id.startsWith("mass")?" kg":" m");
      q[id+"-value"].textContent=label;
      q[id].setAttribute("aria-valuetext",label);
    }
    function preset(letter){
      const i=indexed(q["preset"+letter],objects);
      setQuantity("mass"+letter,objects[i][1]);
      setQuantity("radius"+letter,objects[i][2]);
    }
    let h,world,rho,lanes,last,elapsed=0,running=false,frame=0,previous=0,ended=false;
    const controlState=()=>q.start.textContent=running?"Pause":ended?"Drop again":elapsed?"Resume":"Drop both ↓";
    const stop=()=>{cancelAnimationFrame(frame);running=false;controlState()};
    // Draw the fall at display refresh. Keep the smaller instruments readable
    // at a lower refresh rate, always showing the exact final sample.
    let readAt=-Infinity;
    function render(t){
      const now=performance.now(),update=t===0||t>=last||now-readAt>=50;
      if(update)readAt=now;
      for(const lane of lanes){
        const {letter,x,size}=lane;
        // Keep a landed object still until the next replay or reset.
        if(lane.landed&&t>=lane.model.impact)continue;
        const s=lane.model.sample(t);
        const y=83-size+171*s.distance/h;
        q[letter].style.transform="translate3d("+x+"px,"+y+"px,0) scale("+(size/24)+")";
        if(!update&&s.landed===lane.landed)continue;
        lane.landed=s.landed;
        const text=(key,val)=>{const node=q[key+letter];if(node.textContent!==val)node.textContent=val};
        text("time",(s.landed?"Done · ":"")+s.t.toFixed(3)+" s");
        text("speed",fmt(s.v,2)+" m/s");
        text("accel",fmt(s.acceleration,2)+" m/s²");
        text("drag",fmt(s.drag,4)+" N");
      }
    }
    function land(){
      elapsed=last;ended=true;stop();render(elapsed);
      const a=lanes[0].model.impact,b=lanes[1].model.impact,d=Math.abs(a-b);
      const outcome=d<1e-10?"Tie. Both arrive in "+a.toFixed(3)+" s.":(a<b?"A":"B")+" arrives "+fmt(d,5)+" s earlier.";
      q.status.textContent=outcome+" "+(!rho?"With no drag, both accelerate at the same rate.":d<1e-10?"The ratio of drag to mass is the same.":"The same drag force slows a lighter object more.");
      q.finish.disabled=true;
      host.dispatchEvent(new CustomEvent("neway:experiment",{bubbles:true,detail:{id:"gravity-drop"}}));
    }
    function animate(now){
      if(!running)return;
      if(!host.isConnected||host.closest("[hidden]")){stop();return}
      elapsed+=Math.max(0,now-previous)*(q.slow.checked ? .00025 : .001);
      previous=now;
      if(elapsed>=last||motion.matches){land();return}
      render(elapsed);
      const first=lanes.find(l=>elapsed>=l.model.impact);
      if(first){
        const message=first.letter+" reached the line in "+first.model.impact.toFixed(3)+" s. The other object is still falling.";
        if(q.status.textContent!==message)q.status.textContent=message;
      }
      frame=requestAnimationFrame(animate);
    }
    function go(fromTop){
      stop();
      if(ended||fromTop){ended=false;elapsed=0;render(0)}
      if(motion.matches){land();return}
      q.finish.disabled=false;
      q.status.textContent="Watch the two objects. Their clocks start together.";
      previous=performance.now();running=true;controlState();
      frame=requestAnimationFrame(animate);
    }
    function configure(){
      elapsed=0;ended=false;stop();q.finish.disabled=false;
      world=indexed(q.world,worlds);
      const [name,g,density,top,bottom,landColour]=worlds[world],giant=world>=5;
      rho=q.air.checked?density:0;
      h=fromRange(q.height);
      q["height-value"].textContent=h+" m";
      q.height.setAttribute("aria-valuetext",h+" m");
      q["world-detail"].textContent="g = "+g.toFixed(2)+" m/s² · ρ = "+rho+" kg/m³"+(giant?" at 1 bar":"");
      q.ref.href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/"+name.toLowerCase()+"fact.html";
      q.scene.setAttribute("aria-label","Two objects released "+h+" m above the "+(giant?"virtual platform":"ground")+" on "+name+".");
      q.scene.style.background="linear-gradient("+top+","+bottom+")";
      q.land.innerHTML=giant?
        '<path d="M0 185Q73 220 180 183T500 183V302H0Z" fill="white" opacity=".27"/><path d="M0 234Q113 210 267 233T500 232V302H0Z" fill="'+landColour+'"/><path d="M0 255H500" stroke="#fff" stroke-dasharray="8 10"/>':
        '<path d="M0 182L55 146 118 181 222 105 341 193 434 130 500 200V302H0Z" fill="'+landColour+'" opacity=".48"/><path d="M0 223Q81 180 214 228T500 196V302H0Z" fill="'+landColour+'"/>';
      q.pad.textContent=giant?"Virtual platform · 1 bar":"Landing surface";
      q.marks.innerHTML=[.25,.5,.75].map(f=>'<g transform="translate(250 '+(83+171*f)+')"><rect x="-40" y="-12" width="80" height="24" rx="12" fill="#0d294e" opacity=".73"/><text y="6">'+h*f+' m</text></g>').join("");
      q.marks.style.visibility=q.guides.checked?"visible":"hidden";
      lanes=letters.map((letter,i)=>{
        const type=indexed(q["preset"+letter],objects);
        const [name,,,cd]=objects[type], r=controls["radius"+letter],m=controls["mass"+letter];
        const model=trajectory(g,rho,h,m,r,cd);
        q["name"+letter].textContent=letter+" · "+name;
        q["spec"+letter].textContent=fmt(g*m,3)+" N weight · Cᵈ "+cd;
        q[letter].innerHTML=icon(type);
        q["terminal"+letter].textContent=rho?fmt(model.terminal,2)+" m/s":"No drag";
        return {letter,x:i?355:145,size:14+13*Math.log10(100*r)/2,model};
      });
      last=Math.max(...lanes.map(l=>l.model.impact));
      q.status.textContent=!rho?(q.air.checked?name+" has almost no atmosphere. Watch for a tie.":"Vacuum. Will mass change which object arrives first?"):"Try a lighter object with a larger area. What changes?";
      render(0);
    }
    function defaults(){
      q.world.value="2";q.height.value="10";q.air.checked=q.slow.checked=false;q.guides.checked=true;
      q.presetA.value="0";q.presetB.value="4";
      letters.forEach(preset);
      for(const node of [q.air,q.guides,q.slow])node.setAttribute("aria-checked",String(node.checked));
      configure();
    }
    letters.forEach(letter=>{
      q["preset"+letter].onchange=()=>{preset(letter);configure()};
      for(const key of ["radius","mass"]){
        const id=key+letter;
        q[id].oninput=()=>{
          const [lo,hi]=limits[key];
          setQuantity(id,Number((lo*(hi/lo)**(fromRange(q[id])/1000)).toPrecision(4)));
          configure();
        };
      }
    });
    q.height.oninput=configure;
    q.world.onchange=q.air.onchange=configure;
    q.guides.onchange=()=>q.marks.style.visibility=q.guides.checked?"visible":"hidden";
    q.start.onclick=()=>running?stop():go(false);
    q.reset.onclick=defaults;
    q.replay.onclick=()=>go(true);
    q.finish.onclick=land;
    defaults();
    return stop;
  }
  const model={id:"gravity-drop",title:"Gravity & free fall",description:"Drop a feather and a giant steel ball on nine worlds. Switch air resistance on and off.",controls:[],keywords:"mass force density Earth Moon Mercury Mars Venus Jupiter Saturn Uranus Neptune drag terminal velocity free-fall",draw:()=>({art:preview}),mount};
  if(window.newaySims?.Physics){
    const list=window.newaySims.Physics;
    window.newaySims.Physics=grade=>[model,...list(grade)];
  }
  const gravity=document.getElementById("gravity");
  if(!gravity)return;
  const original=[...gravity.children];
  const bar=document.createElement("div"),host=document.createElement("div");
  bar.className="ns nx-modes";
  bar.setAttribute("role","group");
  bar.setAttribute("aria-label","Gravity experiments");
  bar.innerHTML='<button type="button" aria-pressed="true">Two objects</button><button type="button" aria-pressed="false">Three worlds</button>';
  host.className="nx-dual";
  gravity.prepend(bar,host);
  const stop=mount(host);
  const mode=twin=>{
    original.forEach(node=>node.hidden=twin);
    host.hidden=!twin;
    if(!twin)stop();
    else if(document.getElementById("drop")?.disabled)document.getElementById("drop-reset").click();
    gravity.setAttribute("aria-label",twin?"Gravity lab · Two objects":"Gravity lab · Three worlds");
    gravity.removeAttribute("aria-labelledby");
    [...bar.children].forEach((button,i)=>button.setAttribute("aria-pressed",String(twin===!i)));
  };
  mode(true);
  bar.children[0].onclick=()=>mode(true);
  bar.children[1].onclick=()=>mode(false);
})();

// Retain the original simultaneous three-world experiment.
(() => {
  if (!document.getElementById("gravity")) return;
  const get = id => document.getElementById(id);
  const height = get("drop-height"), drop = get("drop"), status = get("drop-status");
  // Keep instructions consistent across both surfaces for this lab.
  get("gravity-title").nextElementSibling.textContent =
    "Set the height and drop all three balls. You can also predict which will land first.";
  get("worlds").setAttribute("aria-label", "Predict the first landing (optional)");
  const buttons = [...get("worlds").children];
  let animation, choice = -1, running = false;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const terrain = [
    '<path fill="#647acf" d="M0 55 20 14l18 23L63 4l37 55v13H0Z"/><path fill="#ecf7ff" d="M48 24 63 4l13 20-12-5-4 6-4-6Z"/><path fill="#318877" d="M0 43Q21 23 50 43T100 34v40H0Z"/><path fill="#74cb9a" d="M0 42q18 16 55 1t45 0v28H0Z"/>',
    '<path fill="#838da8" d="M0 30 15 19l19 11 40-20 26 15v49H0Z"/><path fill="#d1d8ed" d="M0 38Q31 29 60 36t40-5v39H0Z"/><g fill="#8998b4"><ellipse cx="19" cy="44" rx="11" ry="3"/><ellipse cx="78" cy="52" rx="20" ry="4"/><ellipse cx="28" cy="61" rx="5" ry="2"/></g>',
    '<path fill="#bd6150" d="M0 46 18 17l16-2 7-9h13l22 35 24-12v45H0Z"/><path fill="#e88460" d="M0 41Q15 25 46 38t54-12v46H0Z"/><path fill="#f7b175" d="M0 44q18 8 48 0t52 5v24H0Z"/><path stroke="#df7545" stroke-width="3" fill="none" d="M10 57q32 7 64-4"/>'
  ];
  const worlds = ["Earth","Moon","Mars"].map((name,i) => {
    const g = [9.81,1.62,3.72][i];
    const lane = document.createElement("div");
    lane.className = "lane";
    lane.innerHTML = '<strong>'+name+'</strong><small>'+g+' m/s²</small>'+
      '<div class="drop-track" aria-hidden="true"><i></i></div>'+
      '<svg viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true">'+terrain[i]+'</svg>'+
      '<span>0.00 s</span>';
    get("drop-lanes").append(lane);
    return { name, g, lane, ball:lane.querySelector("i"), time:lane.querySelector("span") };
  });
  // Mark metres already travelled, independent of gravity and animation speed.
  const guides=get("fall-guides");
  function updateMarks(){
    worlds.forEach(({lane})=>{
      const track=lane.querySelector(".drop-track");
      track.querySelectorAll("b").forEach(mark=>mark.remove());
      if(!guides?.checked)return;
      for(const fraction of [.25,.5,.75]){
        const mark=document.createElement("b");
        mark.style.top=fraction*100+"%";
        mark.textContent=Number(height.value)*fraction+" m";
        track.append(mark);
      }
    });
  }
  guides?.addEventListener("change",updateMarks);
  function reset() {
    updateMarks();
    cancelAnimationFrame(animation);
    running = false;
    choice = -1;
    drop.disabled = false;
    drop.textContent = "Drop the balls ↓";
    buttons.forEach(button => {button.disabled = false; button.setAttribute("aria-pressed","false");});
    get("height-label").textContent = height.value + " m";
    height.setAttribute("aria-valuetext", height.value + " m");
    status.textContent = "Start from rest. Ignore air resistance. Only gravity changes.";
    get("drop-work").textContent = "";
    worlds.forEach(world => {
      world.seconds = Math.sqrt(2 * Number(height.value) / world.g);
      world.ball.style.top = "0%";
      world.time.textContent = "0.00 s";
      world.lane.classList.remove("landed","first");
    });
  }
  buttons.forEach((button,i) => button.onclick = () => {
    if (running) return;
    const selected = choice === i;
    reset();
    if (selected) return;
    button.setAttribute("aria-pressed","true");
    choice = i;
  });
  height.oninput = reset;
  get("drop-reset").onclick = reset;
  drop.onclick = () => {
    if (running) return;
    running = true;
    drop.disabled = true;
    buttons.forEach(button => button.disabled = true);
    status.textContent = (choice < 0 ? "" : "Your prediction: " + worlds[choice].name + ". ") + "Watch the landing times.";
    const start = performance.now();
    const [winner,second,last] = [...worlds].sort((a,b) => a.seconds-b.seconds);
    function animate(now) {
      const elapsed = reduced.matches ? last.seconds : Math.max(0,(now-start)/1000);
      for (const world of worlds) {
        const t = Math.min(world.seconds,elapsed);
        world.ball.style.top = 100*(t/world.seconds)**2 + "%";
        world.time.textContent = t.toFixed(2) + " s";
        if (t === world.seconds) {
          world.lane.classList.add("landed");
          if (world === winner) world.lane.classList.add("first");
        }
      }
      if (elapsed < last.seconds) {
        animation = requestAnimationFrame(animate);
        return;
      }
      status.textContent = (winner === worlds[choice] ? "You predicted it! " : "Compare the times. ") +
        winner.name + " first, then " + second.name + ", then the " + last.name +
        ". The stronger the gravity, the shorter the fall. Try quadrupling the height. Does the time double?";
      get("drop-work").textContent = worlds.map(w => w.name + ": √(2 × "+height.value+" / "+w.g+") ≈ "+w.seconds.toFixed(2)+" s").join("\n");
      running = false;
      drop.disabled = false;
      buttons.forEach(button => button.disabled = false);
      drop.textContent = "Replay ↻";
      get("gravity").dispatchEvent(new CustomEvent("neway:experiment",{bubbles:true,detail:{id:"gravity-planets"}}));
    }
    drop.textContent = "Falling…";
    resetLanes();
    animation = requestAnimationFrame(animate);
  };
  function resetLanes() { worlds.forEach(w => w.lane.classList.remove("landed","first")); }
  reset();
})();
