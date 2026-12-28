// Free fall from rest in a vacuum. Surface gravity is rounded to one decimal.
(() => {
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
    const g = [9.8,1.6,3.7][i];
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
    }
    drop.textContent = "Falling…";
    resetLanes();
    animation = requestAnimationFrame(animate);
  };
  function resetLanes() { worlds.forEach(w => w.lane.classList.remove("landed","first")); }
  reset();
})();
