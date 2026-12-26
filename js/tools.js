/* Small interactions, no student data stored or sent. */
(() => {
  const clock = document.getElementById("focus-clock"),
    toggle = document.getElementById("focus-toggle"),
    reset = document.getElementById("focus-reset"),
    status = document.getElementById("focus-status");
  const minutes = document.getElementById("focus-minutes"),
    apply = document.getElementById("focus-apply");
  const key = "neway-focus-v2";
  let duration = 900,
    remaining = 900,
    deadline = 0,
    timer = null, paused = false;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (
      saved &&
      Number.isInteger(saved.duration) &&
      saved.duration >= 60 &&
      saved.duration <= 10800 && saved.duration % 60 === 0 &&
      Number.isInteger(saved.remaining) && saved.remaining >= 0 && saved.remaining <= saved.duration &&
      Number.isFinite(saved.deadline) && saved.deadline >= 0
    ) {
      duration = saved.duration;
      remaining = Math.min(duration, Math.max(0, Number(saved.remaining) || 0));
      deadline = saved.deadline;
      paused = !deadline && remaining > 0 && (saved.paused || remaining < duration);
    }
  } catch {}
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({ duration, remaining, deadline, paused }));
    } catch { status.textContent="Timer active on this page only. Browser storage is unavailable."; }
  }
  function paint() {
    clock.textContent =
      String(Math.floor(remaining / 60)).padStart(2, "0") +
      ":" +
      String(remaining % 60).padStart(2, "0");
    toggle.textContent = timer
      ? "Pause"
      : remaining === 0
        ? "Start again"
        : paused
          ? "Resume"
          : "Start focus";
  }
  function tick() {
    remaining = Math.min(duration, Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    if (!remaining) {
      clearInterval(timer);
      timer = null;
      deadline = 0;
      status.textContent = "Focus complete. Take a little break!";
      save();
    }
    paint();
  }
  function setDuration(value) {
    if (!Number.isInteger(value) || value < 1 || value > 180) {
      status.textContent = "Choose a whole number from 1 to 180 minutes.";
      return;
    }
    clearInterval(timer);
    timer = null;
    deadline = 0;
    paused = false;
    duration = remaining = value * 60;
    minutes.value = String(value);
    status.textContent =
      "Ready for " + value + (value === 1 ? " minute." : " minutes.");
    save();
    paint();
  }
  minutes.value = String(duration / 60);
  apply.addEventListener("click", () => setDuration(Number(minutes.value)));
  document
    .querySelectorAll("[data-focus-minutes]")
    .forEach((button) =>
      button.addEventListener("click", () => setDuration(Number(button.dataset.focusMinutes))),
    );
  toggle.addEventListener("click", () => {
    if (timer) {
      tick();
      clearInterval(timer);
      timer = null;
      deadline = 0;
      paused = remaining > 0;
      status.textContent = remaining
        ? "Paused. Resume when you’re ready."
        : "Focus complete. Take a little break!";
    } else {
      paused = false;
      if (!remaining) remaining = duration;
      deadline = Date.now() + remaining * 1000;
      timer = setInterval(tick, 250);
      status.textContent = "Focus time. One task at a time.";
    }
    save();
    paint();
  });
  reset.addEventListener("click", () => setDuration(duration / 60));
  document.addEventListener("visibilitychange", () => {
    if (deadline) tick();
  });
  function syncTimer(){
    try {
      const v=JSON.parse(localStorage.getItem(key)||'null');
      if(!v || !Number.isInteger(v.duration)||v.duration<60||v.duration>10800||!Number.isInteger(v.remaining)||v.remaining<0||v.remaining>v.duration||!Number.isFinite(v.deadline))return;
      clearInterval(timer);timer=null;
      duration=v.duration;remaining=v.remaining;deadline=v.deadline;paused=!deadline&&remaining>0&&(v.paused||remaining<duration);
      minutes.value=String(duration/60);
      if(deadline){
        status.textContent='Focus time. One task at a time.';
        timer=setInterval(tick,250);tick();
      }else{
        status.textContent=!remaining?'Focus complete. Take a little break!':paused?'Paused. Resume when you’re ready.':'Ready to start.';
        paint();
      }
    }catch{}
  }
  addEventListener("storage",e=>{if(e.key===key)syncTimer()});
  addEventListener("pageshow",e=>{if(e.persisted)syncTimer()});
  if (deadline) {
    status.textContent='Focus time. One task at a time.';
    timer = setInterval(tick, 250);
    tick();
  } else {paint(); if(!remaining)status.textContent="Focus complete. Take a little break!";else if(paused)status.textContent="Paused. Resume when you’re ready.";}
  const $ = (id) => document.getElementById(id);
})();
