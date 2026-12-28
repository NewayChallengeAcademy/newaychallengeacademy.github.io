// The capsule moves between actual tab bounds. The links work even when
// storage or animation is unavailable. Never delay navigation for an effect.
(() => {
  'use strict';
  const nav = document.querySelector('.school-tabs');
  if (!nav) return;
  const selected = nav.querySelector('[aria-current="page"]');
  if (!selected) return;
  const lens = document.createElement('span');
  lens.className = 'nav-lens';
  lens.setAttribute('aria-hidden', 'true');
  nav.prepend(lens);
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const wide = matchMedia('(min-width: 840px)');
  const links = [...nav.querySelectorAll('a')];
  const key = 'neway.tab-transition';
  // Store only the selected and target tab indices for the next navigation.
  let from;
  try {
    const previous = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
    if (previous && Date.now() - previous.at < 6000 && links[previous.to] === selected) {
      from = links[previous.from];
    }
  } catch {}
  let target = selected, animation, x, w;
  function place(link, flow) {
    if (!wide.matches || !link?.offsetWidth) return;
    const width = link.offsetWidth;
    const left = link.offsetLeft;
    const next = 'translate3d(' + left + 'px, 0px, 0px)';
    if (link === target && x === left && w === width) return;
    x = left;
    w = width;
    const old = lens.style.width && flow && motion.matches && lens.animate ?
      {transform:getComputedStyle(lens).transform, width:getComputedStyle(lens).width} : null;
    animation?.cancel();
    lens.classList.remove('flowing');
    lens.style.width = width + 'px';
    lens.style.transform = next;
    target = link;
    nav.classList.add('has-lens');
    if (!old) return;
    lens.classList.add('flowing');
    animation = lens.animate([{...old,scale:'1 1'},
      {scale:'1.13 .92',offset:.42},{scale:'.985 1.035',offset:.82},
      {transform:next,width:width+'px',scale:'1 1'}],
      {duration:425,easing:'cubic-bezier(.22,.75,.25,1)',id:'selection-slide'});
    animation.onfinish=()=>lens.classList.remove('flowing');
  }
  function reset() { place(selected,false); }
  if (from && from !== selected && motion.matches && wide.matches) {
    place(from, false);
    place(selected, true);
  } else reset();
  function select(e) {
    const a = e.target.closest('a');
    if (wide.matches && a && target !== a && e.pointerType !== 'touch') place(a, true);
  }
  nav.addEventListener('pointerover', select);
  nav.addEventListener('focusin', select);
  nav.addEventListener('pointerleave', () => {
    if (target !== selected) place(selected,true);
  });
  nav.addEventListener('focusout', e => {
    if (!nav.contains(e.relatedTarget)) place(selected,true);
  });
  nav.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!wide.matches || !a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({from:links.indexOf(selected), to:links.indexOf(a), at:Date.now()}));
    } catch {}
  });
  window.addEventListener('resize', reset, {passive:true});
  window.addEventListener('pageshow', e => { if(e.persisted) reset(); });
  // The navigation moves between the drawer and header, and between a
  // full-screen game and the Story Lab. Measure after it is visible again.
  const onLayout = () => requestAnimationFrame(() => place(target,false));
  wide.addEventListener?.('change',onLayout);
  document.fonts?.ready.then(onLayout);
  if ('ResizeObserver' in window) new ResizeObserver(onLayout).observe(nav);
})();

// Keep one real menu control, including its focus and keyboard handlers.
// Move it out of the filtered header, which would otherwise trap fixed positioning.
(()=>{
 const button=document.querySelector('#menu,#navOpen'), phone=matchMedia('(max-width:839px)');
 if(button){
   const anchor=document.createComment('menu position');
   button.before(anchor);
   const sync=()=>{
     const low=phone.matches&&!document.body.classList.contains('playing');
     if(low!==button.classList.contains('thumb-menu')){
       button.classList.toggle('thumb-menu',low);
       if(low)document.body.append(button);else anchor.after(button);
     }
   };
   sync();phone.addEventListener?.('change',sync);
   if(button.id==='navOpen')new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
   const sheet=document.querySelector('#school-menu,#side');
   sheet?.addEventListener('click',e=>{
     if(e.target!==sheet)return;
     const r=sheet.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close();
   });
 }
 // Scroll and dragging are native. Only the pressed appearance changes.
 const release=()=>document.querySelectorAll('.range-held').forEach(el=>el.classList.remove('range-held'));
 document.addEventListener('pointerdown',e=>{
   if(e.target.matches('input[type="range"]')&&e.isPrimary)e.target.classList.add('range-held');
 },true);
 for(const ev of ['pointerup','pointercancel','blur'])window.addEventListener(ev,release,true);

 // Shared, static optical maps. The pixel shift increases towards the
 // perimeter then returns to zero at the rim. Text and symbols paint last.
 if(!window.CSS?.supports('backdrop-filter','url(#rim-wide)'))return;
 function mount(){
  if(document.getElementById('rim-wide'))return;
  const add=(parent,type,props)=>{
   const el=document.createElementNS('http://www.w3.org/2000/svg',type);
   for(const [name,value] of Object.entries(props))el.setAttribute(name,value);
   parent.append(el);return el;
  };
  const svg=add(document.body,'svg',{width:0,height:0,'aria-hidden':true,style:'position:fixed;pointer-events:none'});
  const defs=add(svg,'defs',{});
  const maps={};
  for(const [id,w,h,scale] of [['rim-wide',208,104,28],['rim-key',112,112,21],['rim-tab',208,104,21],['rim-slide',128,92,12]]){
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext('2d');if(!ctx)return;
   const pixels=ctx.createImageData(w,h);
   for(let i=0;i<w*h;i++){
     const x=i%w+.5-w/2,y=Math.floor(i/w)+.5-h/2;
     const dx=x-Math.max((h-w)/2,Math.min((w-h)/2,x));
     const r=Math.hypot(dx,y);
     const t=Math.max(0,Math.min(1,(h*.5-r)/(h*.29)));
     const power=-126*Math.sin(Math.PI*t)/(r||1);
     const j=i*4;
     pixels.data[j]=128+dx*power;pixels.data[j+1]=128+y*power;pixels.data[j+3]=255;
   }
   const filter=add(defs,'filter',{id,x:0,y:0,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'});
   ctx.putImageData(pixels,0,0);
   const im=add(filter,'feImage',{href:canvas.toDataURL(),preserveAspectRatio:'none',result:'slope'});
   // SVG percentages on filter images may resolve to the page viewport.
   // Give the image the actual backdrop bounds in CSS pixels.
   maps[id]=(width,height)=>{
     for(const node of [filter,im]){node.setAttribute('width',width);node.setAttribute('height',height)}
   };
   maps[id](w/2,h/2);
   add(filter,'feDisplacementMap',{in:'SourceGraphic',in2:'slope',scale,xChannelSelector:'R',yChannelSelector:'G'});
  }
  const fit=(id,el)=>{
    if(!el)return;
    const update=()=>{if(el.offsetWidth)maps[id](el.offsetWidth,el.offsetHeight)};
    update();
    if(window.ResizeObserver)new ResizeObserver(update).observe(el);
  };
  if(button){
    const menuFit=()=>maps['rim-wide'](innerWidth<360?54:105,50);
    menuFit();window.addEventListener('resize',menuFit,{passive:true});
  }
  fit('rim-tab',document.querySelector('.nav-lens'));
  maps['rim-key'](46,46);
  maps['rim-slide'](32,23);
  document.documentElement.style.setProperty('--bend-tab','url("#rim-tab")');
  document.documentElement.style.setProperty('--bend-slide','url("#rim-slide")');
  // Resolve SVG fragments in the current document, not relative to the stylesheet.
  document.documentElement.style.setProperty('--bend','url("#rim-wide")');
  document.documentElement.style.setProperty('--bend-key','url("#rim-key")');
 }
 try{mount()}catch{} // Native frosted blur remains available without SVG filters.
})();

// Fill follows native sliders, including newly mounted labs and linked fields.
(()=>{
 const selector='input[type="range"]';
 const paint=el=>{
   const lo=Number(el.min||0), hi=Number(el.max||100);
   const ratio=hi>lo?(el.valueAsNumber-lo)/(hi-lo):0;
   el.style.setProperty('--level','calc('+ratio*100+'% + '+(16-32*ratio)+'px)');
 };
 const scan=node=>{
   if(node.matches?.(selector))paint(node);
   node.querySelectorAll?.(selector).forEach(paint);
 };
 scan(document);
 let pending=false;
 function sync(){
   if(pending)return;
   pending=true;requestAnimationFrame(()=>{pending=false;scan(document)});
 }
 for(const ev of ['input','change','reset','click'])document.addEventListener(ev,sync,true);
 new MutationObserver(records=>{
   for(const record of records){
     if(record.type==='attributes'){if(record.target.matches(selector))paint(record.target)}
     else for(const el of record.addedNodes)if(el.nodeType===1&&el.namespaceURI==='http://www.w3.org/1999/xhtml')scan(el);
   }
 }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['max','min','value','aria-valuetext']});
})();
