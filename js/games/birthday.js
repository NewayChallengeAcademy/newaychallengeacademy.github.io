// The age puzzle is supplemental arithmetic practice. No personal dates are used.
(() => {
  'use strict'
  const paint=['#ee7661','#f9b831','#13998a','#e86596','#527bc4']
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  let lastAge
  function make(){
    const name=['Hana','Liya','Sara','Tigist'][Math.floor(Math.random()*4)]
    const years=2+Math.floor(Math.random()*3)
    let age=9+Math.floor(Math.random()*7)
    if(age===lastAge)age=age===15?9:age+1
    lastAge=age
    const then=age-years
    return {
      name, years, then, answer:String(age),
      question:`${name} turned ${then} in a photo taken ${years} birthdays ago. How old is she turning today?`,
      hint:`Start at ${then}. Count forward once for each of the ${years} birthdays since the photo.`,
      explanation:`A birthday adds one year. ${then} + ${years} = ${age}, so ${name} turns ${age} today.`
    }
  }

  function garden(){
    const buildings=repeat(38,i=>{
      const h=44+(17*i)%79, x=i*36
      return `<g transform="translate(${x},${470-h})"><path d="M0 0h34v${h}H0Z" fill="${['#6ca39c','#7ab4ae','#77a9af'][i%3]}"/>
        ${repeat(3,j=>`<path d="M4 ${9+j*13}h6m4 0h6m4 0h6" stroke="var(--bd-glass)" stroke-width="6"/>`)}</g>`
    })
    const tree=`<path d="M0 0l-8-170l-38-84 9-4 34 73 24-130 10 2-21 133 56-54 9 7-65 72L14 0" fill="#785031"/>
        <g fill="#29766a"><ellipse cx="29" cy="-289" rx="99" ry="38"/><ellipse cx="-41" cy="-241" rx="86" ry="33"/><ellipse cx="73" cy="-235" rx="62" ry="29"/></g>
        <path d="M-54-297q8-35 74-33 75-10 101 40-32-18-84-5-27-19-91-2M-125-243q22-42 102-27l21 14q-51-12-123 13" fill="#63a746"/>`
    return `<svg class="bd-view" width="100%" height="100%" viewBox="0 0 1320 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="bdSky" x2="0" y2="1"><stop stop-color="var(--bd-high)"/><stop offset=".7" stop-color="var(--bd-low)"/></linearGradient>
      <linearGradient id="bdLand" x2="0" y2="1"><stop stop-color="#8eb749"/><stop offset="1" stop-color="#238777"/></linearGradient></defs>
      <rect width="1320" height="760" fill="url(#bdSky)"/>
      <circle cx="841" cy="280" r="130" fill="#ffe69d" opacity=".23"/><circle cx="841" cy="280" r="91" fill="var(--bd-sun)"/>
      <g fill="#fffdf1" opacity=".76" class="bd-cloud">
       <path d="M315 267q6-19 35-16 6-31 36-22 34-42 81 9 36 1 53 29Z"/><path d="M865 194q15-29 50-22 24-52 67-15 43-2 52 25 18-1 25 12Z"/>
      </g>
      <g class="bd-landscape">
       <path d="M0 247Q114 262 209 322L305 302 419 354 570 279 634 291 668 281 826 366 965 273 1050 262 1120 313 1320 231V525H0Z" fill="#88bbba"/>
       <path d="M0 290L166 338 216 334 412 394 580 326 641 321 810 415 1011 361 1180 383 1320 296V556H0" fill="#71a6a1"/>
       <g opacity=".7">${buildings}
        <path d="M924 459V284L976 258V459Z" fill="#5c91a5"/><path d="M976 258L1000 291V459H976Z" fill="#377c96"/>
        <path d="M932 291L966 274M932 301L966 284M932 311L966 294M932 321L966 304M932 331L966 314M932 341L966 324M932 351L966 334" stroke="#c5dfdb" stroke-width="5"/>
       </g>
       <path d="M0 375Q296 463 447 442T772 448T1119 423L1320 381V760H0Z" fill="#5a9d77"/>
       <path d="M0 479Q305 424 666 490T1320 441V760H0" fill="url(#bdLand)"/>
       <g transform="translate(118 510) scale(1.16)">${tree}</g>
       <g transform="translate(1202 486) scale(-.84 .84)">${tree}</g>
       <path d="M0 446Q57 401 114 467Q153 435 180 492Q217 456 246 521Q327 495 357 582H0M1320 408Q1221 420 1224 486Q1187 435 1143 508Q1099 471 1013 562H1320" fill="#267865"/>
       ${repeat(26,i=>`<g transform="translate(${(i*107+19)%1320} ${482+i*31%72})"><path d="M0 12v-8q-12 1-11-7 8 0 11 5" stroke="#397341" fill="#b7d550"/><circle r="6" fill="#ffdf79"/><circle r="2.4" fill="#c97929"/></g>`)}
      </g>
      <g stroke="#3c6683" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M682 252q8-1 13 7 4-10 15-11M718 228q6-1 9 5 3-6 9-7M690 207q5 0 8 5 1-5 7-7"/></g>
    </svg>
    <svg class="bd-flags" width="100%" height="100%" viewBox="0 0 1320 220" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 7 Q330 252 660 7 Q990 252 1320 7" stroke="var(--bd-cord)" stroke-width="3" fill="none"/>
      ${repeat(24,i=>{
        const t=(i%12+.5)/12
        return `<g transform="translate(${55*i+27.5} ${7+490*t*(1-t)}) rotate(${Math.atan((490-980*t)/660)*180/Math.PI})">
          <path d="M-21 0H21L0 47Z" fill="${paint[i%5]}"/>
          <path d="M-17 7H17" stroke="#fff2d2" stroke-width="3"/>
        </g>`
      })}
    </svg>`
  }
  // Independent head, brows, eyes, mouth, and hand layers keep the characters expressive.
  function character(dad){
    const base=dad?'#955336':'#ae633f',shade=dad?'#6b3626':'#7b432e',ink='#202743',hair='#25243c'
    const eyes=repeat(2,i=>`<g transform="translate(${i?157:91} 106)">
      <g class="bd-blink"><ellipse rx="14" ry="16" fill="#fff9e9"/><ellipse cx="${dad?3:-3}" rx="9.2" ry="12.6" fill="${hair}"/><circle cx="${dad?6:0}" cy="-4.8" r="3.7" fill="white"/></g>
      <path class="bd-brow" d="M-13-21Q-1-31 13-22" stroke="${hair}" stroke-width="6" fill="none" stroke-linecap="round"/>
    </g>`)
    const curls=repeat(10,i=>{
      const a=(i+1)*Math.PI/11
      return `<circle cx="${124-72*Math.cos(a)}" cy="${92-56*Math.sin(a)}" r="${21+Math.sin(i*4)*4}" fill="${hair}"/>`
    })
    const top=dad?`<path d="M47 102Q26 87 49 58Q42 15 81 24Q101-3 136 16Q184 9 187 41Q228 56 200 103L165 68Z" fill="${hair}"/>`:
      `<circle cx="53" cy="68" r="44" fill="${hair}"/><circle cx="196" cy="66" r="43" fill="${hair}"/>
      <path d="M41 62l32 11L53 31l-2 17-24-19 5 34zM205 60l-32 11 20-42 2 17 24-19-5 34Z" fill="#fbba28"/>
      <path d="M73 57L119 5L168 52Q138 70 73 57" fill="#ff816e" stroke="${ink}" stroke-width="3"/>
      <path d="M98 30l43 1M87 42h68" stroke="#ffdb63" stroke-width="7"/>
      <circle cx="119" cy="7" r="8" fill="#ffdb63"/>`
    const clothing=dad?
      `<path d="M32 307l11-75q5-24 41-33l40-10 48 11q29 5 38 31l14 76" fill="#fff7df" stroke="${ink}" stroke-width="4"/>
       <path d="M83 198l41 43 45-42" fill="none" stroke="#16756a" stroke-width="13"/>
       <path d="M83 198l41 43 45-42M124 231v78" stroke="#f1a635" stroke-width="4" fill="none"/>
       <path d="M113 237l-1 70M136 237v70" stroke="#127366" stroke-width="7"/>
       ${repeat(3,i=>`<path d="M124 ${239+i*22}l7 9-7 9-7-9Z" fill="#bb4343"/>`)}
       <path d="M72 241L66 305M182 237l10 68" stroke="#d2c2ab" stroke-width="5"/>`:
      `<path d="M28 309l4-64q4-37 67-49h52q57 6 61 43l9 70" fill="#ffb82e" stroke="${ink}" stroke-width="4"/>
       <path d="M49 217q75 64 151-1M39 234q85 68 170-1" fill="none" stroke="#e94c61" stroke-width="10"/>
       <path d="M60 219q62 48 129-2" stroke="#fff7d6" stroke-width="4" fill="none"/>
       <path d="M81 201l19 34 25-19 22 19 20-34-43-11z" fill="#fff8dc" stroke="${ink}" stroke-width="3"/>`
    return `<svg class="bd-person" viewBox="0 -4 250 310" aria-hidden="true">
      ${clothing}
      <path d="M100 171v27q25 31 49 0v-27" fill="${base}"/><path d="M100 172v20q19 17 49 6v-26" fill="${shade}"/>
      <g class="bd-head">
        <circle cx="124" cy="101" r="86" fill="${hair}"/>${top}
        <g fill="${base}" stroke="${ink}" stroke-width="3"><ellipse cx="49" cy="112" rx="17" ry="21"/><ellipse cx="198" cy="112" rx="17" ry="21"/>
        <path d="M53 99Q51 36 123 35Q196 37 195 99L194 129Q191 186 124 191Q54 188 53 126Z"/></g>
        <path d="M57 116q3 64 73 69 36 0 56-31-15 36-59 37-69-4-70-75" fill="${shade}"/>
        ${dad?`<path d="M48 95Q60 84 67 54Q109 74 167 49L194 95L187 32L91 21L49 48Z" fill="${hair}"/>
        <path d="M68 37q33-10 65-7" stroke="#494060" fill="none" stroke-width="6" stroke-linecap="round"/>
        <path d="M54 111q17 29 41 29 29-14 55 0 27-2 44-29l-3 38q-16 46-68 45-46 0-65-46Z" fill="#36293e"/>`:
        `${curls}<path d="M70 67Q112 6 178 63" stroke="#eb5261" stroke-width="8" fill="none"/><path d="M82 50Q125 18 162 49L121 5Z" fill="#ff8372"/><path d="M102 24L137 25M91 37h57" stroke="#ffde62" stroke-width="6"/><circle cx="120" cy="5" r="8" fill="#ffdd62"/>`}
        ${eyes}
        <path d="M122 114l-5 12q6 6 14 2" stroke="${shade}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
        <g fill="#e47861" opacity=".65"><ellipse cx="77" cy="129" rx="10" ry="5"/><ellipse cx="170" cy="129" rx="10" ry="5"/></g>
        <g class="bd-mouth"><path d="M103 148q21 6 42-1-3 21-21 21-18 0-21-20" fill="#4c2331"/>
          <path d="M105 149q18 4 38-1l-4 7q-17 3-30 0" fill="#fffbed"/><path d="M113 164q12-10 22 0-10 9-22 0" fill="#ff8977"/></g>
        <path class="bd-puzzled" d="M113 159q10-10 22-1" fill="none" stroke="${dad?'#fff1d6':shade}" stroke-linecap="round" stroke-width="5"/>
        ${dad?`<g stroke="#17213e" stroke-width="4" fill="none"><rect x="63" y="88" width="54" height="37" rx="14"/><rect x="131" y="88" width="54" height="37" rx="14"/><path d="M117 101q7-5 14 0M63 97l-12-6M185 97l11-6"/></g>`:`<g fill="#ffda68"><circle cx="44" cy="131" r="6"/><circle cx="205" cy="131" r="6"/></g>`}
      </g>
      <g class="bd-hand" stroke="${ink}" stroke-width="3.3" stroke-linejoin="round">
       <path d="M187 236q24-10 22-47l29-2q4 56-37 83" fill="${dad?'#fff4d4':'#ffb730'}"/>
       <path d="M210 191q-9-8-13-24-1-8 6-4l9 7-1-19q3-10 8-1l2 11 6-16q6-4 7 4l-3 15q10-12 13-6l-5 15q6-5 8 1l-10 18Z" fill="${base}"/>
       <path d="M205 201l35-2" stroke="${dad?'#067260':'#ed5157'}" stroke-width="9"/>
      </g>
    </svg>`
  }
  // Ten slots at the back and ten at the front. Offset them for easy counting.
  function candle(i){
    const front=i>=10, n=i%10, x=(front?96:84)+n*29
    const y=front?151-Math.round((n-4.5)**2*.54):121+Math.round((n-4.5)**2*.6)
    return `<g transform="translate(${x} ${y})"><g class="bd-stick">
       <ellipse cy="1" rx="10" ry="3" fill="#73253842"/>
       <rect x="-8" y="${front?-47:-65}" width="16" height="${front?47:65}" rx="3" stroke="#39294b" stroke-width="2" fill="${paint[(i+2)%5]}"/>
       <path d="M-7-5l14-7M-7-20l14-7M-7-35l14-7${front?'':'M-7-50l14-7'}" stroke="white" stroke-width="5" opacity=".88"/>
       <g transform="translate(0 ${front?-47:-65})"><path d="M0 0V-8" stroke="#402443" stroke-width="3"/>
         <g class="bd-flame" style="animation-delay:-${i*83}ms">
         <circle cy="-17" r="27" fill="#ffca4b" opacity=".2"/>
         <path d="M0-35Q22-8 0-6Q-19-6 0-35" fill="#ffb51e" stroke="#e87921" stroke-width="2"/>
         <path d="M0-23Q10-8 0-7Q-10-7 0-23" fill="#fffed1"/></g></g></g></g>`
  }
  function dessert(){
    return `<svg class="bd-cake" viewBox="0 0 440 340" aria-hidden="true">
      <ellipse cx="220" cy="297" rx="219" ry="37" fill="#551f4633"/>
      <ellipse cx="220" cy="281" rx="215" ry="39" fill="#9fc6c9" stroke="#223252" stroke-width="4"/>
      <ellipse cx="220" cy="274" rx="215" ry="36" fill="#fffbeb" stroke="#223252" stroke-width="4"/>
      <ellipse cx="220" cy="273" rx="194" ry="26" fill="#73bfb5" stroke="#2a836e" stroke-width="3"/>
      <path d="M43 130v123c0 50 354 50 354 0V130Z" fill="#7f3d3a" stroke="#2c2948" stroke-width="5"/>
      <path d="M45 190c24 43 329 43 350 0v20c-23 46-330 46-350 0Z" fill="#ffb3ae"/>
      <path d="M45 230c24 43 329 43 350 0v14c-23 46-330 46-350 0Z" fill="#e69861"/>
      <path d="M41 134Q22 174 47 174Q68 169 73 193Q80 220 99 206Q114 191 121 194Q150 206 158 229Q179 250 192 219Q201 190 226 206Q248 224 261 202Q285 190 294 229Q300 244 319 230Q326 186 343 199Q357 215 372 194Q373 171 386 176Q415 185 398 128Z" fill="#5c2d36" opacity=".6"/>
      <path d="M40 130q-15 34 7 34q23 0 27 19q8 32 25 11q16-20 38-6q12 5 21 30q13 22 30 3q8-31 35-28q23 16 43 2q16-9 23 20q10 33 27 11q10-38 27-38q19 16 30-2q4-26 16-20q26 3 11-42Q374 86 220 86Q59 84 40 130Z" fill="#ffedd4" stroke="#612b34" stroke-width="4"/>
      <ellipse cx="220" cy="130" rx="180" ry="43" fill="#fff5de" stroke="#582838" stroke-width="3"/>
      ${repeat(18,i=>`<g transform="translate(${55+i*19.5} ${277-Math.round(((i-8.5)**2)*.36)})"><path d="M-9 5Q-15-1-7-7L0-14Q4-8 9-7Q13 0 9 5Q0 10-9 5" fill="${i%2?'#ffc3aa':'#fff0c7'}" stroke="#642c39" stroke-width="2"/></g>`)}
      ${repeat(32,i=>`<path transform="translate(${52+i*67%336} ${175+(i*23%22)-Math.round(((i*67%336-168)**2)*.0013)}) rotate(${i*31})" d="M-4 0h8" stroke="${paint[i%5]}" stroke-width="4" stroke-linecap="round"/>`)}
      ${repeat(6,i=>`<g transform="translate(${88+i*52} ${99+Math.round((i-2.5)**2*2.2)})">
        <path d="M-17 3Q-20-11-6-9L0-17Q3-8 13-11Q22-6 16 5Q3 11-17 3" fill="#ffcdaf" stroke="#e49c8e" stroke-width="2"/>
        <path d="M1-20q2-11 10-15" fill="none" stroke="#19715a" stroke-width="3" stroke-linecap="round"/>
        <circle cy="-15" r="11" fill="#e94657" stroke="#9e313d" stroke-width="2"/><circle cx="-4" cy="-19" r="3" fill="#ffbfb6"/></g>`)}
      <g data-bd="wax"></g>
    </svg>`
  }
  const volume=on=>`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3Z${on?'M16 9q3 3 0 6M19 6q6 6 0 12':'M16 9l6 6M22 9l-6 6'}"/></svg>`
  function mount(app,lesson,api){
    const {name,years,then}=lesson
    const target=Number(lesson.answer)
    const $=key=>app.querySelector('[data-bd="'+key+'"]')
    let count=0, delivered=false, sound=api.sound
    app.innerHTML=`<section class="bd-party" data-bd="party" aria-labelledby="bd-title">
      ${garden()}
      <div class="bd-page">
       <div class="bd-hud">
        <button class="bd-back" type="button" data-bd="back" aria-label="Back to topics"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="M10 5L3 12l7 7M3 12h18"/></svg>Topics</button>
        <h1 id="bd-title">${name}’s birthday</h1>
        <div class="bd-scores"><span class="bd-tally"><svg width="22" height="22" viewBox="0 0 24 24" fill="#ffd059" stroke="#815d15" stroke-linejoin="round" stroke-width="1.5" aria-hidden="true"><path d="M12 2l3 6.6 7 1-5.1 5 1.3 7-6.2-3.4-6.2 3.4 1.3-7-5.1-5 7-1Z"/></svg><span data-bd="score"></span></span><button data-bd="sound" type="button" aria-label="Sound effects"></button></div>
       </div>
       <div class="bd-cast">
        <div class="bd-host bd-dad">
         <p class="bd-line" data-bd="dadline">This photo was taken <strong>${years} birthdays ago</strong>. Help me surprise ${name} with one candle for each year of her age today!</p>
         <b class="bd-tag">Dad · Ask me</b>
         <button class="bd-portrait" type="button" data-bd="dad" aria-label="Ask Dad for a clue">${character(true)}</button>
        </div>
        <div class="bd-host bd-child">
         <p class="bd-line" data-bd="kidline">Look at me in this photo. I just turned <strong>${then} years old!</strong></p>
         <b class="bd-tag" data-bd="kidtag">${name} · old photo</b>
         <button class="bd-portrait" type="button" data-bd="kid" aria-label="Ask ${name} for a clue">${character(false)}<i class="bd-tape"></i></button>
        </div>
        <div class="bd-tray">
         <output class="bd-count" data-bd="count" aria-live="polite"></output>
         <button class="bd-dessert" type="button" data-bd="dessert" aria-label="Place one more candle on the cake">${dessert()}</button>
        </div>
       </div>
       <div class="bd-table">
        <div class="bd-actions" data-bd="actions">
          <button type="button" data-bd="less" aria-label="Remove one candle">−1</button>
          <button type="button" data-bd="more" aria-label="Add one candle">+1</button>
          <button type="button" data-bd="five" aria-label="Add five candles">+5</button>
          <button type="button" data-bd="send" class="bd-surprise">Surprise! <span aria-hidden="true"> →</span></button>
        </div>
        <div class="bd-actions" data-bd="finish" hidden>
          <button type="button" data-bd="replay">Play again</button>
          <button type="button" data-bd="return" class="bd-surprise">Back to topics</button>
        </div>
        <div class="bd-notice" data-bd="feedback" role="status" aria-atomic="true">Tap the cake to add a candle. Choose Surprise! when it’s ready.</div>
       </div>
      </div>
    </section>`
    const stage=$('party'), wax=$('wax')
    // Let each host use the actual candle count. A hint never submits a guess.
    const clueCount={dad:0,kid:0}
    const dadClue=()=>{
      if(delivered)return 'That’s it! The age in the photo plus the years since then gives her age today.'
      if(count===target)return 'One candle for every year. Try Surprise!'
      if(count>target)return 'There are '+count+' candles. Take one away at a time until you reach '+then+' plus '+years+'.'
      if(count<then)return 'Start with '+then+' candles, the age in the photo. Then count on '+years+' more.'
      return 'You’ve placed '+count+'. How many birthdays have you counted since she was '+then+'?'
    }
    const kidClue=()=>{
      if(delivered)return 'I’m '+target+' today! Thanks for helping Dad.'
      if(count===target)return 'That looks right to me. Let’s see what Dad says!'
      if(count>target)return 'That’s more than my age! Try taking a candle away.'
      return 'I was '+then+' here. Count '+years+' birthdays forward, starting after '+then+'.'
    }
    for(const [who,clue] of [['dad',dadClue],['kid',kidClue]]){
      const portrait=$(who),bubble=$(who+'line')
      bubble.setAttribute('aria-live','polite')
      portrait.onclick=()=>{
        const alt=who==='dad'?'I took that photo '+years+' birthdays ago. Add those years to '+then+'.':
          'I already had '+then+' candles back then. How many birthdays have I had since?'
        bubble.textContent=++clueCount[who]%2||delivered?clue():alt
        if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
          portrait.querySelector('.bd-head').animate([{rotate:'0deg'},{rotate:who==='dad'?'6deg':'-6deg',offset:.36},{rotate:'0deg'}],{duration:580,easing:'ease-out'})
          portrait.querySelector('.bd-mouth')?.animate([{scale:'1 .45'},{scale:'1 1'}],{duration:150,direction:'alternate',iterations:6})
        }
      }
    }
    function score(total,streak){$('score').textContent=total+' pts · '+streak+' streak'}
    function soundIcon(){
      $('sound').innerHTML=volume(sound)
      $('sound').setAttribute('aria-pressed',String(sound))
    }
    function light(){
      $('count').textContent=`${count} candle${count===1?'':'s'}`
      $('less').disabled=count===0
      $('more').disabled=$('dessert').disabled=count===20
      $('five').disabled=count>15
    }
    function adjust(delta){
      if(delivered||count+delta<0||count+delta>20)return
      stage.classList.remove('bd-miss')
      clueCount.dad=clueCount.kid=0
      const next=count+delta
      while(count<next)wax.insertAdjacentHTML('beforeend',candle(count++))
      while(count>next){wax.lastElementChild.remove();count--}
      light()
    }
    $('more').onclick=$('dessert').onclick=()=>adjust(1)
    $('five').onclick=()=>adjust(5)
    $('less').onclick=()=>adjust(-1)
    $('sound').onclick=()=>{sound=api.toggleSound();soundIcon()}
    $('back').onclick=$('return').onclick=()=>api.back()
    $('replay').onclick=()=>api.replay()
    $('send').onclick=()=>{
      if(delivered)return
      delivered=(count===target)
      const result=api.report(delivered)
      score(result.total,result.streak)
      if(!delivered){
        stage.classList.remove('bd-miss')
        void stage.offsetWidth
        stage.classList.add('bd-miss')
        $('feedback').textContent='Hint · '+lesson.hint+' '+lesson.explanation
        $('dadline').textContent=count<target?'We need more candles. Count on from her age in the photo.':'A few too many! Take off the extra candles.'
        $('kidline').textContent=`I was ${then} in the photo, ${years} birthdays ago.`
      }else{
        stage.classList.remove('bd-miss')
        stage.classList.add('bd-done')
        $('dessert').disabled=true
        $('actions').hidden=true
        $('finish').hidden=false
        $('feedback').textContent=(result.awarded?'★ +10 points · ':'✓ Complete · ')+lesson.explanation
        $('dadline').textContent=`You got it! ${then} years in the photo, plus ${years} since then. Happy birthday, ${name}!`
        $('kidline').textContent=`${count} candles! You remembered! Can I make a wish?`
        $('kidtag').textContent=name+' · today'
        $('count').textContent='✓ '+count+' candles'
        $('replay').focus({preventScroll:true})
      }
      $('feedback').scrollIntoView?.({block:'nearest',behavior:'instant'})
    }
    score(api.total(),api.streak())
    soundIcon()
    light()
  }
  window.birthdayStory=Object.freeze({make,mount})
})()
