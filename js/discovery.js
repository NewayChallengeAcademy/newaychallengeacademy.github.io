/* Small interactions, no student data stored or sent. */
(()=>{
 const clock=document.getElementById('focus-clock'),toggle=document.getElementById('focus-toggle'),reset=document.getElementById('focus-reset'),status=document.getElementById('focus-status');
 const minutes=document.getElementById('focus-minutes'),apply=document.getElementById('focus-apply');
 const key='neway-focus-v2';let duration=900,remaining=900,deadline=0,timer=null;
 try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&Number.isInteger(saved.duration)&&saved.duration>=60&&saved.duration<=10800){duration=saved.duration;remaining=Math.min(duration,Math.max(0,Number(saved.remaining)||0));deadline=Number(saved.deadline)||0;}}catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify({duration,remaining,deadline}));}catch{}}
 function paint(){clock.textContent=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');toggle.textContent=timer?'Pause':remaining===0?'Start again':remaining<duration?'Resume':'Start focus';}
 function tick(){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));if(!remaining){clearInterval(timer);timer=null;deadline=0;status.textContent='Focus complete. Take a little break!';save();}paint();}
 function setDuration(value){if(!Number.isInteger(value)||value<1||value>180){status.textContent='Choose a whole number from 1 to 180 minutes.';return;}clearInterval(timer);timer=null;deadline=0;duration=remaining=value*60;minutes.value=String(value);status.textContent='Ready for '+value+' minutes. Applying a duration restarts the timer.';save();paint();}
 minutes.value=String(duration/60);
 apply.addEventListener('click',()=>setDuration(Number(minutes.value)));
 document.querySelectorAll('[data-focus-minutes]').forEach(button=>button.addEventListener('click',()=>setDuration(Number(button.dataset.focusMinutes))));
 toggle.addEventListener('click',()=>{if(timer){tick();clearInterval(timer);timer=null;deadline=0;status.textContent=remaining?'Paused. Resume when you’re ready.':'Focus complete. Take a little break!';}else{if(!remaining)remaining=duration;deadline=Date.now()+remaining*1000;timer=setInterval(tick,250);status.textContent='Focus time. One task at a time.';}save();paint();});
 reset.addEventListener('click',()=>setDuration(duration/60));
 document.addEventListener('visibilitychange',()=>{if(deadline)tick();});
 if(deadline){timer=setInterval(tick,250);tick();}else paint();
 const question=document.getElementById('question'),google=document.getElementById('google-external');question?.addEventListener('input',()=>{google.href='https://www.google.com/search?q='+encodeURIComponent(question.value.trim());});
 const progress=document.createElement('div');progress.className='reading-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);let queued=false;const update=()=>{const range=document.documentElement.scrollHeight-innerHeight;progress.style.transform='scaleX('+(range>0?scrollY/range:0)+')';queued=false;};addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update);}},{passive:true});addEventListener('resize',update);update();
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(items=>items.forEach(item=>{if(item.isIntersecting){item.target.classList.add('discovered');observer.unobserve(item.target);}}),{threshold:.08});document.querySelectorAll('.discovery-tile').forEach(el=>observer.observe(el));}
})();
