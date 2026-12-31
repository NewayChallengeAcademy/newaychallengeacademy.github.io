(() => {
 'use strict'
 const registry=window.newaySims=Object.create(null)
 const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&#39;','"':'&quot;'}[s]))
 const models=(subject,grade)=>{
   if(['English','ICT','Information Technology'].includes(subject))return []
   const list=registry[subject]?.(+grade)||[]
   return subject==='Mathematics'?[window.newayCircle,...list]:list
 }
 const titleIcon='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v7L4 19q-1 2 1.5 2h13q2.5 0 1.5-2l-6-9V3M8 14h8"/></svg>'
 const initial=m=>m.controls.map(c=>c[4])
 function previews(book,mode='arcade'){
   const sims=models(book.subject,book.grade)
   if(!sims.length)return ''
   return `<section class="ns-list"><div class="ns-title">${titleIcon}<h2>Simulations</h2><small>${sims.length} offline</small></div>
   <div class="ns-tiles" style="--count:${Math.min(4,sims.length)}">${sims.map(m=>{
     const art=m.draw(...initial(m)).art
     const attr=mode==='arcade'?'data-jump="sim/'+book.id+'/'+m.id+'"':'data-open-model="'+m.id+'"'
     return `<button type="button" class="ns-tile" ${attr} aria-label="Open ${esc(m.title)}" title="${esc(m.description)}"><div class="ns-thumb"><svg viewBox="0 0 500 300" aria-hidden="true">${art}</svg><span aria-hidden="true">▶︎</span></div><div class="ns-caption"><b>${esc(m.title)}</b><small>${esc(m.description)}</small></div></button>`
   }).join('')}</div></section>`
 }
 function render(root,m){
   if(m.mount)return m.mount(root)
   const preferred=m.controls.findIndex(([name])=>/^(time\b|elapsed|angle|phase|day\b|rotation|position)/i.test(name))
   root.innerHTML=`<section class="ns ns-experiment" aria-label="${esc(m.title)} simulation">
    <header class="ns-heading"><div><small>Interactive simulation</small><h2>${esc(m.title)}</h2></div>
    <button class="ns-soft" data-reset type="button">↺ Reset</button></header>
    <div class="ns-columns"><div class="ns-left"><div class="ns-picture"><svg role="img" viewBox="0 0 500 300"></svg></div>
    <div class="ns-demo" ${m.controls.length?'':'hidden'}>
      <button data-run type="button" aria-pressed="false"><span aria-hidden="true"></span><b>Animate</b></button>
      <select aria-label="Choose a slider to animate">${m.controls.map(([name],i)=>`<option value="${i}" ${preferred===i?'selected':''}>${esc(name)}</option>`).join('')}</select>
    </div>
    <p class="ns-tip"><b>Try this</b> ${esc(m.goal)}</p></div>
    <div class="ns-right">
    ${m.controls.map(([name,min,max,step,start,unit],i)=>`<label class="ns-control"><span>${esc(name)}<output></output></span><input type="range" aria-label="${esc(name)}" min="${min}" max="${max}" step="${step}" value="${start}"></label>`).join('')}
    <div class="ns-line ns-options">
      <label>Explain<span class="glass-switch"><input type="checkbox" role="switch" data-explain checked><span aria-hidden="true"></span></span></label>
      <label>Pin results<span class="glass-switch"><input type="checkbox" role="switch" data-compare><span aria-hidden="true"></span></span></label>
      ${m.audio?'<button class="ns-cta" type="button" data-play>▶ Play sound</button>':''}
    </div>
    <div class="ns-figures" role="status"></div>
    <div class="ns-why"></div></div></div></section>`
   const el=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)],svg=el('.ns-picture svg'),sliders=all('input[type=range]'),numbers=all('output'),compare=el('[data-compare]'),sound=el('[data-play]')
   const run=el('[data-run]'),variable=el('.ns-demo select'),results=el('.ns-figures')
   let pin=null,latest=null,audio=null,signals=[],timer,frame=0
   // A single sweep lets the student see cause and effect without losing
   // their starting point. Use the model's own steps, bounds and calculations.
   function setRunning(on){
     run.setAttribute('aria-pressed',String(on))
     run.querySelector('b').textContent=on?'Pause':'Animate'
     results.setAttribute('aria-live',on?'off':'polite')
     sliders.forEach((s,i)=>s.closest('label').classList.toggle('is-running',on&&i===variable.selectedIndex))
   }
   function pause(){
     if(!frame)return
     cancelAnimationFrame(frame);frame=0;setRunning(false)
   }
   run.onclick=()=>{
     if(frame){pause();return}
     const input=sliders[variable.selectedIndex]
     if(!input||+input.min>=+input.max)return
     stop()
     const low=+input.min,span=input.max-low
     const original=sliders.map(s=>s.value),start=(input.value-low)/span
     const duration=Math.min(12000,Math.max(4200,span/input.step*220))
     const begin=performance.now()
     let previous=0
     function step(now){
       if(!input.isConnected||document.hidden){pause();return}
       const progress=Math.max(0,(now-begin)/duration)
       if(progress>=1){
         pause()
         sliders.forEach((s,i)=>{s.max=m.controls[i][2];s.value=original[i]})
         update();return
       }
       if(now-previous>=40){
         previous=now
         const next=1-Math.abs((start+progress*2)%2-1)
         const before=input.value
         input.value=low+span*next
         if(input.value!==before)update()
       }
       frame=requestAnimationFrame(step)
     }
     setRunning(true)
     frame=requestAnimationFrame(step)
   }
   variable.onchange=()=>{pause();update()}
   document.addEventListener('visibilitychange',pause)
   function stop(){
     signals.forEach(o=>{try{o.stop()}catch{}});signals=[];clearTimeout(timer)
     if(sound)sound.textContent='▶ Play sound'
   }
   function update(){
     stop()
     let args=sliders.map(x=>+x.value)
     sliders.forEach((input,i)=>{
       const bound=m.max?.(i,args)
       if(bound!=null){input.max=bound;args[i]=+input.value}
       const reading=m.valueText?.(i,args[i])??(args[i]+(m.controls[i][5]||''))
       numbers[i].textContent=reading
       input.setAttribute('aria-valuetext',reading)
     })
     latest=m.draw(...args)
     svg.innerHTML=latest.art
     svg.setAttribute('aria-label',latest.alt)
     el('.ns-figures').innerHTML=latest.stats.map(([name,v],j)=>`<div><small>${esc(name)}</small><strong>${esc(v)}</strong>${pin?'<span>Before · '+(name===pin.stats[j]?.[0]?'':esc(pin.stats[j]?.[0])+' ')+esc(pin.stats[j]?.[1])+'</span>':''}</div>`).join('')
     el('.ns-why').textContent=latest.note
     compare.checked=!!pin
     const selected=sliders[variable.selectedIndex]
     run.disabled=!selected||+selected.max<=+selected.min
   }
   el('[data-explain]').onchange=e=>{el('.ns-why').hidden=!e.target.checked}
   compare.onchange=()=>{pause();pin=compare.checked?latest:null;update()}
   el('[data-reset]').onclick=()=>{
     pause();pin=null;sliders.forEach((s,i)=>{s.max=m.controls[i][2];s.value=m.controls[i][4]});update()
   }
   for(const input of sliders){
     input.onpointerdown=pause
     input.oninput=()=>{pause();update()}
   }
   if(sound)sound.onclick=async()=>{
     pause()
     if(signals.length){stop();return}
     try{
       audio??=new (window.AudioContext||window.webkitAudioContext)()
       if(audio.state==='suspended')await audio.resume()
       if(!sound.isConnected)return
       let end=0
       for(const {time,hz,length,type} of latest.tones){
         const o=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime+.04+time
         o.type=type||'sine';o.frequency.value=hz
         gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.11,at+.012)
         gain.gain.exponentialRampToValueAtTime(.0001,at+length)
         o.connect(gain);gain.connect(audio.destination);o.start(at);o.stop(at+length+.02);signals.push(o)
         end=Math.max(end,time+length)
       }
       sound.textContent='■ Stop sound';timer=setTimeout(stop,1000*(end+.1))
     }catch{stop();sound.textContent='Sound unavailable'}
   }
   update()
   return ()=>{pause();document.removeEventListener('visibilitychange',pause);stop();if(audio)audio.close().catch(()=>{});root.replaceChildren()}
 }
 function mount(root,book,id,change){
   const list=models(book.subject,book.grade)
   const selected=list.find(m=>m.id===id)||list[0]
   if(!selected)return ()=>{}
   root.innerHTML=`<div class="ns-picker" role="group" aria-label="Choose a simulation">${list.map(m=>`<button type="button" data-ns="${m.id}" aria-pressed="${selected.id===m.id}">${esc(m.title)}</button>`).join('')}</div><div class="ns-mount"></div>`
   let cleanup=render(root.querySelector('.ns-mount'),selected)
   for(const b of root.querySelectorAll('[data-ns]'))b.onclick=()=>{
     if(b.getAttribute('aria-pressed')==='true')return
     if(change)return change(b.dataset.ns)
     cleanup()
     for(const x of root.querySelectorAll('[data-ns]'))x.setAttribute('aria-pressed',String(b===x))
     cleanup=render(root.querySelector('.ns-mount'),list.find(m=>m.id===b.dataset.ns))
   }
   return ()=>{cleanup?.();root.replaceChildren()}
 }
 window.newayLabUI={models,previews,mount}
})()
