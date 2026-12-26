// Grade 9 Biology, Unit 4, textbook p. 86. This original drawing models rhizomes.
(() => {
  'use strict';
  const spots = [125, 186, 247, 308, 369, 430];
  const shoot = (x, h = 1) => `<g transform="translate(${x} 133) scale(${h} ${h})">
    <path d="M0 0 Q-8 -59 2 -102" stroke="#217c56" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M-2 -57 Q-46 -58 -52 -96 Q-9 -100 -2 -57" fill="#188868"/>
    <path d="M-2 -57 L-40 -87" stroke="#7de190" fill="none" stroke-width="2"/>
    <path d="M0 -78 Q9 -116 46 -114 Q41 -78 0 -78" fill="#48ab5f"/>
    <path d="M0 -78 L33 -105" stroke="#b5f480" stroke-width="2"/>
    <path d="M1 -96 Q-20 -107 -7 -129 Q14 -115 1 -96" fill="#72b94d"/>
    <path d="M0 -43 Q17 -71 40 -60 Q31 -36 0 -43" fill="#449338"/>
    </g>`;
  const roots = x => `<g stroke="#f8ddb0" stroke-width="2.8" stroke-linecap="round" fill="none" transform="translate(${x},145)">
    <path d="M-2 0 Q0 16 -11 21 T-20 44 M0 2 Q-2 18 11 29 L13 42 M3 7 Q12 9 24 26 M-7 23 L-6 35 M-6 8 L-24 20"/></g>`;
  const bud = x => `<g transform="translate(${x},137)">
    <ellipse rx="12" ry="17" fill="#9c622e"/>
    <ellipse rx="8" ry="14" fill="#e8a84b"/>
    <path d="M-4 -11 Q-17 -30 0 -39 Q13 -28 4 -11Z" fill="#ace359" stroke="#486318" stroke-width="3"/>
    <path d="M-5 -13 L1 -29 4 -12Z" fill="#558f36"/></g>`;
  const ring = (x, marked) => `<circle cx="${x}" cy="137" r="24" fill="none"
    stroke="${marked ? '#fff7ad' : '#ffffff75'}" stroke-width="${marked ? 4 : 2}" ${marked?'':'stroke-dasharray="4 6"'}/>`;
  function drawing(nodes, marks = [], grown = false, still = false) {
    const xs = nodes.map(i => spots[i]);
    const path = (x, end) => `<g stroke-linecap="round"><path d="M${x} 137 H${end}" stroke="#794d2a" stroke-width="30"/>
      <path d="M${x} 137 H${end}" stroke="#eeb45e" stroke-width="24"/>
      <path d="M${x} 132 H${end}" stroke="#ffdc8f" stroke-width="6"/></g>`;
    const motion = !still && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return `<svg viewBox="0 0 490 205" style="display:block;width:100%;height:auto;border-radius:16px" role="img" xmlns="http://www.w3.org/2000/svg"
      aria-label="${grown?'Two independent plants with shoots and roots. The stem connecting them has died.':still?'A rhizome is a horizontal underground stem. It bears buds at its nodes.':('A horizontal underground stem has buds at positions '+ nodes.map(i => i+1).join(' and ')+'.')}">
      <rect width="490" height="205" fill="#dff7ff"/>
      <circle cx="450" cy="27" r="16" fill="#ffd36e"/>
      <path d="M0 77 Q68 16 166 68 Q240 47 300 56 Q405 2 490 63 V99 H0" fill="#b5e7c6"/>
      <path d="M0 81 Q155 77 273 82 T490 79 V205 H0Z" fill="#ad674a"/>
      <path d="M0 124 Q122 90 233 130 T490 131 V205 H0" fill="#95573e"/>
      <path d="M0 81 Q155 77 273 82 T490 79" fill="none" stroke="#6ac060" stroke-width="9"/>
      ${Array.from({length:32},(_,i)=>`<ellipse cx="${(i*93)%479+4}" cy="${(i*13)%101+93}" rx="${i%4+2}" ry="2" fill="#542b2460"/>`).join('')}
      ${roots(54)}${shoot(54,.94)}
      ${grown?'<path d="M54 137H454" stroke="#c69473" stroke-width="5" stroke-dasharray="4 8"/>'+[54,...xs].map(x=>path(x-18,x+18)).join(''):path(46,455)}
      ${grown?xs.map(x=>`<g>${motion?'<animate attributeName="opacity" from="0.15" to="1" dur="0.5s" fill="freeze"/>':''}${shoot(x,.82)}${roots(x)}</g>`).join(''):xs.map(bud).join('')}
      ${still?`<g font-family="system-ui,sans-serif" font-size="17" font-weight="700" text-anchor="middle">
        <text x="${xs[0]}" y="49" fill="#173952">Bud</text>
        <path d="M${xs[0]} 56v36" stroke="#173952" stroke-width="2"/>
        <text x="${xs[1]}" y="191" fill="white">Node</text>
        <path d="M${xs[1]} 157v16" stroke="white" stroke-width="2"/>
        <text x="154" y="191" fill="white">Rhizome</text>
        <path d="M192 182L247 154" stroke="white" stroke-width="2"/></g>`
        :grown?'':spots.map((x,i)=>ring(x,marks.includes(i))+(marks.includes(i)?`<path d="M${x} 96 V32 M${x-9} 42L${x} 31L${x+9} 42" stroke="#174c80" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 5" fill="none"/>`:'')).join('')}
    </svg>`;
  }
  window.plantDiagram = drawing([1,4], [], false, true);
  window.plantStory = (root,ctx,report) => {
    const nodes = [Math.floor(Math.random()*2)+1, 4+Math.floor(Math.random()*2)];
    let marks = [], grown = false;
    root.innerHTML=`<div style="display:grid;gap:7px;width:100%;max-width:500px;margin:auto;font:600 clamp(13px,1.3vw,15px)/1.32 system-ui,sans-serif;color:#133659">
      <div data-brief style="background:#f3fff8;padding:7px 10px;border-radius:12px">Mark both buds that could grow into shoots. Tap a number to mark it or tap again to clear it.</div>
      <div style="position:relative;overflow:hidden;border-radius:16px">
        <div data-art></div>
        <div data-targets role="group" aria-label="Stem positions" style="position:absolute;inset:0"></div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
        <span style="background:#f4fff9;color:#165348;padding:6px 10px;border-radius:12px" data-status role="status"></span>
        <button data-grow type="button" style="font:inherit;min-height:44px;border:0;border-radius:14px;padding:8px 13px;color:white;background:#116948;cursor:pointer">Reveal growth ↑</button>
      </div>
    </div>`;
    const el = name => root.querySelector('[data-'+name+']');
    const targets = spots.map((x,i)=>{
      const b=document.createElement('button');
      b.type='button';
      b.setAttribute('aria-label','Position '+(i+1)+(nodes.includes(i)?', bud on a node':', smooth stem'));
      b.style.cssText='position:absolute;left:'+((x-30.5)/490*100)+'%;width:12.44%;height:100%;top:0;margin:0;padding:0;cursor:pointer;border:0;background:transparent;box-shadow:none;display:flex;align-items:flex-end;justify-content:center;min-width:0;outline-offset:-4px';
      b.innerHTML='<span style="font:bold 14px/1.6 system-ui;min-width:24px;border-radius:16px;margin-bottom:4px">'+(i+1)+'</span>';
      b.onclick=()=>{
        if(grown)return;
        report.changed?.();
        if(marks.includes(i))marks=marks.filter(n=>n!==i);
        else if(marks.length===2){
          const replace=marks.findIndex(n=>!nodes.includes(n));
          marks[replace<0?0:replace]=i;
        }else marks.push(i);
        render();
      };
      el('targets').append(b);return b;
    });
    function render(){
      el('art').innerHTML=drawing(nodes,marks,grown);
      el('status').textContent=grown?'Two new plants':marks.length?'Marked '+marks.map(i=>i+1).join(' & '):'0 / 2 marked';
      targets.forEach((b,i)=>{
        const on=marks.includes(i);
        b.setAttribute('aria-pressed',String(on));
        b.firstElementChild.style.background=on?'#ffe988':'#543427';
        b.firstElementChild.style.color=on?'#14365b':'#fff';
        b.disabled=grown;
      });
      if(grown){
        el('brief').textContent='Later, the connecting rhizome dies. The two shoots now grow as independent plants.';
        el('targets').hidden=true;
        el('grow').hidden=true;
      }
    }
    el('grow').onclick=()=>{
      if(grown)return;
      if(!nodes.every(n=>marks.includes(n))){
        const next=marks.length===0?'Mark two positions.':marks.some(n=>!nodes.includes(n))?'Move the mark on the smooth stem to a green bud.':'Find the other green bud.';
        report(false, next+' Each green bud sits on a thick node of the underground stem and can grow into a shoot.');
        return;
      }
      grown=true;render();
      report(true,'Both shoots grew from buds on rhizome nodes. This is vegetative propagation from one parent, without seeds.');
    };
    render();
  };
})();
