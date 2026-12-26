// Grade 1 addition and Grades 1–3 subtraction. A delivery moves real groups of fruit.
(() => {
  'use strict';
  const kinds = [
    ['ብርቱካን', '#ff9b23', '#c4551e'],
    ['ፖም', '#ff6252', '#bf3048'],
    ['ሎሚ', '#f9e259', '#d29a26'],
    ['አቮካዶ', '#a4cf4e', '#589242']
  ];
  function order(q) {
    const m = q.question.match(/(\d+)\s*([+−-])\s*(\d+)/);
    if (!m) return null;
    const a = +m[1], b = +m[3], plus = m[2]==='+';
    const result = plus ? a+b : a-b;
    if (result!==Number(q.answer) || a<1 || result<0 || b<1 || b>10 ||
        (plus ? result>15 : a>50)) return null;
    const [fruit,light,shade] = kinds[(a+2*b)%kinds.length];
    return {a,b,plus,result,fruit,light,shade};
  }
  function matches(book,u,q) {
    return book.subject==='Mathematics' &&
      ((book.grade===1 && [3,4,6].includes(u.number)) ||
       ([2,3].includes(book.grade) && u.number===2)) && !!order(q);
  }
  function title(q) {
    const {a,b,plus,fruit}=order(q);
    return 'የፍራፍሬ ገበያ · '+fruit+' · '+a+(plus?' + ':' − ')+b;
  }
  function scene(q) {
    const {a,b,plus,fruit}=order(q);
    return ['የፍራፍሬ ገበያ', plus
      ? 'በመኪናው ላይ '+a+' '+fruit+' አለ። ለትምህርት ቤታችን ተጨማሪ '+b+' '+fruit+' ጭነን እንላክ!'
      : 'በሱቁ ውስጥ '+a+' '+fruit+' አለ። ለትምህርት ቤታችን '+b+' '+fruit+' ጭነን እንላክ። በሱቁ ስንት ይቀራል?'];
  }
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const wheel=x=>`<g transform="translate(${x} 228)"><g class="mk-wheel">
    <circle r="23" fill="#263351"/><circle r="14" fill="#fff3d2"/>
    <circle r="9" fill="none" stroke="#8299a2" stroke-width="4" stroke-dasharray="5 6"/>
    <circle r="5" fill="#364563"/></g></g>`;
  const stallPoint=i=>[44+23*(i%10)+(i%10>=5?7:0),192-27*Math.floor(i/10)];
  const truckPoint=i=>[338+26*(i%5),179-28*Math.floor(i/5)];
  function drawing({light,shade,fruit}) {
    return `<svg class="mk-art" viewBox="0 0 600 268" role="img" aria-label="የ${fruit} መደርደሪያና የጭነት መኪና">
      <defs>
        <linearGradient id="mk-sky" x2="0" y2="1"><stop stop-color="var(--mk-sky)"/><stop offset="1" stop-color="var(--mk-haze)"/></linearGradient>
        <g id="mk-piece">
          <path d="M0 -7Q-1 -10 -4 -12" fill="none" stroke="#804126" stroke-width="2"/>
          <path d="M0 -6Q1 -13 10 -12Q8 -5 0 -6" fill="#248450" stroke="#1a6844" stroke-width="1"/>
          <circle cy="1" r="10.4" fill="${shade}"/><ellipse cx="-1" cy="-1" rx="9" ry="8" fill="${light}"/>
          <path d="M-7 -1Q-6 -4 -3 -5" stroke="#fff8c9" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        </g>
      </defs>
      <rect width="600" height="268" fill="url(#mk-sky)"/>
      <circle cx="515" cy="44" r="29" fill="var(--mk-sun)"/>
      <path d="M0 156L134 52 246 129 342 47 405 94 452 54 530 116 600 64V233H0Z" fill="var(--mk-ridge)"/>
      <path d="M0 125Q120 76 219 111T425 108T600 97V240H0Z" fill="var(--mk-hill)"/>
      <path d="M310 49Q310 34 332 33Q351 5 376 34Q401 31 408 49Z" fill="white" opacity=".85" class="mk-cloud"/>
      <path d="M0 218Q150 190 305 215T600 210V268H0Z" fill="var(--mk-road)"/>
      <ellipse cx="158" cy="245" rx="148" ry="9" fill="#30274929"/>
      <g class="mk-stall">
        <rect x="22" y="40" width="262" height="190" fill="#824229"/>
        <rect x="27" y="41" width="252" height="180" fill="#553432"/>
        ${repeat(5,i=>`<rect x="21" y="${204-27*i}" width="262" height="5" rx="2" fill="#d6914d"/>`)}
        <rect x="18" y="50" width="12" height="197" rx="3" fill="#ad6131"/><rect x="275" y="50" width="12" height="197" rx="3" fill="#ad6131"/>
        <path d="M17 218H287V242H17Z" fill="#96502c"/><rect x="11" y="209" width="282" height="11" rx="5" fill="#ffbd71"/>
        <path d="M34 229H82M212 230H263" stroke="#dc8c51" stroke-width="5" stroke-linecap="round"/>
        <path d="M17 40L33 11H272L291 40Z" fill="#e75645"/>
        ${repeat(9,i=>`<path d="M${33+i*26.5} 12h26.6L${13+(i+1)*31} 43h-31Z" fill="${i%2?'#fff0ca':'#f86651'}"/>
        <path d="M${13+i*31} 43h31v5q-1 14-15.5 14T${13+i*31} 48Z" fill="${i%2?'#ffdb9b':'#d24141'}"/>`)}
        <g class="mk-stock"></g>
      </g>
      <g class="mk-truck">
        <ellipse cx="443" cy="248" rx="139" ry="8" fill="#30274929"/>
        <rect x="312" y="105" width="158" height="105" rx="9" fill="#ffcf70" stroke="#374458" stroke-width="4"/>
        ${repeat(15,i=>`<circle cx="${truckPoint(i)[0]}" cy="${truckPoint(i)[1]}" r="11.7" fill="#d68a3f"/>`)}
        <g class="mk-load"></g>
        <path d="M310 194H471V97Q471 85 484 85H539Q547 85 551 94L573 153Q585 156 585 170V221H310Z" fill="#0e9581" stroke="#243953" stroke-width="4"/>
        <path d="M483 152V100H539L559 152Z" fill="#baf3ec" stroke="#155469" stroke-width="3"/>
        <g class="mk-driver">
          <path d="M486 153Q498 129 521 136Q535 139 538 153" fill="#ef6358"/>
          <circle cx="511" cy="122" r="20" fill="#30263b"/>
          <circle cx="496" cy="128" r="5" fill="#a95936"/>
          <path d="M497 116Q499 143 516 143Q534 143 531 115Z" fill="#b96c41"/>
          <path d="M492 118Q491 99 508 99Q526 99 529 113H541Q546 120 534 120Z" fill="#f4b02a"/>
          <path d="M513 134q5 5 10 -1" stroke="#492942" stroke-width="2.7" stroke-linecap="round" fill="none"/>
          <g fill="#242238"><circle cx="509" cy="126" r="2.3"/><circle cx="524" cy="126" r="2.3"/></g>
        </g>
        <path d="M472 194H582V211H472Z" fill="#087460"/>
        <path d="M490 167h16" stroke="#ffedc8" stroke-width="5" stroke-linecap="round"/>
        <rect x="570" y="170" width="16" height="19" rx="5" fill="#fff5bc"/><rect x="304" y="212" width="287" height="12" rx="5" fill="#253a56"/>
        <path d="M393 204h40" stroke="#b5f9dd" stroke-width="4" stroke-linecap="round"/>
        ${wheel(352)}${wheel(528)}
      </g>
      <g class="mk-hand" aria-hidden="true" visibility="hidden"><use href="#mk-piece" transform="scale(1.6)"/></g>
    </svg>`;
  }
  function marketStory(root,ctx,report) {
    const task=order(ctx.lesson);
    const {a,b,plus,fruit,result}=task;
    const before=plus ? a : 0;
    const stock=plus ? Math.max(6,b) : a;
    const limit=Math.min(stock,15-before);
    const op=plus?' + ':' − ';
    const why=plus?'ሲጨመር በመኪናው ላይ ያለው ፍሬ ይበዛል።':'በመኪናው ላይ ስንጭን በሱቁ የሚቀረው ፍሬ ያንሳል።';
    const target=plus?'በመኪናው':'በሱቁ';
    let moved=0,complete=false;
    root.innerHTML=`<div lang="am" class="mk-market">
      <div class="mk-manifest"><span>${plus?'ተጨማሪ':'ትዕዛዝ'} <b>${b} ${fruit}</b></span><output aria-live="polite" aria-atomic="true"></output></div>
      <div class="mk-picture">${drawing(task)}
        <button type="button" class="mk-pick" title="ከሱቁ ወደ መኪናው ጎትት" aria-label="ከሱቁ አንድ ${fruit} ጫን"></button>
        <button type="button" class="mk-undo" title="ከመኪናው ወደ ሱቁ ጎትት" aria-label="ከመኪናው አንድ ${fruit} መልስ"></button>
      </div>
      <div class="mk-equation"><span>${target}</span> <b dir="ltr"></b></div>
      <div class="mk-controls">
        <button type="button" class="mk-back">← 1 መልስ</button>
        <button type="button" class="mk-add">1 ጫን →</button>
        ${b>=5?'<button type="button" class="mk-five">5 ጫን →</button>':''}
        <button type="button" class="mk-send">ላክ!</button>
      </div></div>`;
    const get=s=>root.querySelector('.mk-'+s);
    const panel=get('market'),status=panel.querySelector('output'),eq=get('equation').querySelector('b');
    const pick=get('pick'),undo=get('undo'),back=get('back'),add=get('add'),five=get('five'),send=get('send');
    const pile=(n,point)=>repeat(n,i=>{
      const [x,y]=point(i);
      return `<use href="#mk-piece" x="${x}" y="${y}"/>`;
    });
    function draw() {
      get('stock').innerHTML=pile(stock-moved,stallPoint);
      get('load').innerHTML=pile(before+moved,truckPoint);
      eq.textContent=a+op+moved+' = '+(plus?a+moved:a-moved);
      status.textContent='የተጫነ '+moved+' / '+b;
      pick.disabled=add.disabled=complete||moved>=limit;
      back.disabled=undo.disabled=complete||!moved;
      if(five)five.disabled=complete||moved+5>limit;
      send.disabled=complete;
    }
    function shift(n, dragged=false) {
      if (complete || moved+n<0 || moved+n>limit) return;
      report.changed?.();
      moved+=n;
      draw();
      if (dragged || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      const arriving=get(n>0?'load':'stock').children;
      if(!arriving) return;
      // Animate the actual destination pieces. Each fruit exists exactly once.
      for(let i=0;i<Math.abs(n);i++) {
        const piece=arriving[arriving.length-1-i];
        const [x,y]=stallPoint(stock-moved+(n>0 ? i : -1));
        const [u,v]=truckPoint(before+moved+(n>0 ? -1-i : 0));
        const dx=(x-u)*Math.sign(n), dy=(y-v)*Math.sign(n);
        piece?.animate?.([
          {transform:'translate('+dx+'px,'+dy+'px)'},
          {transform:'translate('+(dx/2)+'px,'+(Math.min(0,dy)-42)+'px)'},
          {transform:'translate(0px,0px)'}
        ],{duration:340,delay:42*i,fill:'backwards',easing:'ease-out'});
      }
    }
    // All transfers can also be made with the tap and keyboard controls.
    const art=get('art'),hand=get('hand');
    let drag=null;
    function stop(){
      drag=null;
      hand.setAttribute('visibility','hidden');
    }
    function draggable(button,n) {
      let swallow=false;
      button.onpointerdown=e=>{
        if (e.button!==0 || !e.isPrimary || button.disabled || drag) return;
        swallow=false;
        button.setPointerCapture(e.pointerId);
        drag={id:e.pointerId,x:e.clientX,box:art.getBoundingClientRect()};
      };
      button.onpointermove=e=>{
        if (!drag || drag.id!==e.pointerId) return;
        if (Math.abs(e.clientX-drag.x)<8 && !swallow) return;
        swallow=true;
        const {left,top,width,height}=drag.box;
        const x=(e.clientX-left)*600/width,y=(e.clientY-top)*268/height;
        hand.setAttribute('visibility','visible');
        hand.setAttribute('transform','translate('+x+' '+y+')');
      };
      button.onpointerup=e=>{
        if(!drag || drag.id!==e.pointerId) return;
        const {left,top,width,height}=drag.box;
        const x=(e.clientX-left)/width, y=(e.clientY-top)/height;
        stop();
        if (swallow && x>=0 && x<=1 && y>=0 && y<=1 && (n>0 ? x>.5 : x<.5)) shift(n,true);
      };
      button.onpointercancel=button.onlostpointercapture=e=>{if(drag?.id===e.pointerId)stop()};
      button.onclick=e=>{
        if(!swallow || !e?.detail)shift(n);
        swallow=false;
      };
    }
    draggable(pick,1);
    draggable(undo,-1);
    add.onclick=()=>shift(1);
    back.onclick=()=>shift(-1);
    if(five)five.onclick=()=>shift(5);
    send.onclick=()=>{
      if(complete)return;
      if(moved!==b) {
        const fix=moved<b?'ከሱቁ ተጨማሪ '+(b-moved)+' '+fruit+' ጫን።':'ከመኪናው '+(moved-b)+' '+fruit+' ወደ ሱቁ መልስ።';
        report(false,fix+' '+why);
        return;
      }
      complete=true;
      draw();
      panel.classList.add('mk-done');
      report(true,a+op+b+' = '+result+'። '+(plus?'ለትምህርት ቤታችን '+result+' '+fruit+' ላክን!':'በሱቁ '+result+' '+fruit+' ቀረ።'));
    };
    draw();
  }
  window.marketStory=Object.assign(marketStory,{matches,title,scene});
})();
