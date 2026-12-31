// Solve the damped oscillator in elapsed seconds. Identical trajectories at
// 60, 90 or 120 Hz, with only the browser choosing when to draw a frame.
const newayGlassSpring = (render, reduced, modeSwitch=false) => {
  let value, target, velocity, frame=0, last=0, held=false;
  function settle(){
    cancelAnimationFrame(frame); frame=0;
    value=target.slice(); velocity=target.map(()=>0);
    render(value,velocity,held);
  }
  function tick(now){
    const dt=Math.max(0,(now-last)/1000);
    if(dt>.12 || reduced())return settle();
    last=now;
    let moving=false;
    for(let i=0;i<value.length;i++){
      const translation=i<2;
      const decay=held&&translation?93:modeSwitch&&translation?15:21;
      const frequency=held&&translation?24:modeSwitch&&translation?10:translation?17:21;
      const e=Math.exp(-decay*dt), c=Math.cos(frequency*dt), s=Math.sin(frequency*dt)/frequency;
      const x=value[i]-target[i], v=velocity[i];
      value[i]=target[i]+e*(x*c+(v+decay*x)*s);
      velocity[i]=e*(v*c-(decay*v+(frequency*frequency+decay*decay)*x)*s);
      const tolerance=translation ? .08 : .001;
      if(Math.abs(target[i]-value[i])>tolerance||Math.abs(velocity[i])>tolerance*20)moving=true;
    }
    if(!moving)return settle();
    render(value,velocity,held);
    frame=requestAnimationFrame(tick);
  }
  return (next,press=false,instant=false)=>{
    held=press;target=next;
    if(!value||instant||reduced())return settle();
    if(!frame){
      // The first rAF timestamp can precede pointerdown in this frame.
      // Start tracking immediately, preserving elapsed time after that.
      last=performance.now()-(held?6:0);
      frame=requestAnimationFrame(tick);
    }
  };
};

// The camera-facing highlight travels independently of the glass. Only
// the lens and the reflection move. No gradient redraw on each pointer event.
function newayLens(element){
  const glint=document.createElement('i');
  glint.setAttribute('aria-hidden','true');
  element.append(glint);
  return ([x,y,sx,sy],v,held)=>{
    const speed=Math.min(1,Math.hypot(v[0],v[1])/920);
    // The reflected light slides counter to the lens, even on a slow drag.
    // A second, shorter deflection settles as the spring loses velocity.
    const reflection=Math.sin(x*.018)*14 + Math.tanh(v[0]/480)*19;
    element.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+sx*(1+.105*speed)+','+sy*(1-.047*speed)+')';
    glint.style.transform='translate3d('+(-reflection)+'%,0,0) rotate('+(reflection*.19)+'deg)';
    glint.style.opacity=String(Math.min(1,(held ? .84 : .36)+speed*.75));
  };
}

// The three most-used paths are direct. The original menu keeps the full
// navigation, including the school pages, stories and its hold gesture.
(() => {
  'use strict';
  const nav=document.querySelector('.school-tabs'),menu=document.querySelector('#menu,#navOpen');
  if(!nav||!menu)return;
  const mobile=matchMedia('(max-width:839px)'), reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const original=[...nav.querySelectorAll('a')];
  const current=original.findIndex(a=>a.hasAttribute('aria-current'));
  const key='neway.tab-transition', slots=[0,3,4];
  const icons=[
    ['Home','M2 10.7 10.5 3.3Q12 2 13.5 3.3L22 10.7M4.3 9v10q0 2 2 2h3.4v-6q0-1 1-1h2.6q1 0 1 1v6h3.4q2 0 2-2V9'],
    ['Library','M12 6C9 3.8 5.8 3.6 2 4.7v14.2c3.8-1 7-.7 10 1.6 3-2.3 6.2-2.6 10-1.6V4.7C18.2 3.6 15 3.8 12 6Zm0 0v14.5'],
    ['Study','M8.5 2.8h7m-5.8.1v6.2L3.6 18.3q-1.3 2.8 1.9 2.8h13q3.2 0 1.9-2.8l-6.1-9.2V2.9M6.5 14q2.6-1.4 5.5 0t5.5 0'],
    ['Menu','M3.5 5.5h17M3.5 12h17M3.5 18.5h17']
  ];
  function symbol(d){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',d);svg.append(path);return svg;
  }
  const dock=document.createElement('nav');
  dock.className='pocket-tabs';dock.setAttribute('aria-label','Main navigation');
  const compact=slots.map((index,i)=>{
    const old=original[index], item=old.cloneNode(false);
    item.setAttribute('aria-label',old.textContent.trim());
    const caption=document.createElement('span');caption.textContent=icons[i][0];
    item.append(symbol(icons[i][1]),caption);dock.append(item);
    return item;
  });
  menu.replaceChildren(symbol(icons[3][1]));
  const mapped=index=>compact[slots.indexOf(index)]||menu;
  if(current>=0&&mapped(current)===menu)menu.classList.add('current-section');
  document.body.append(dock);
  if(document.body.classList.contains('index-body')){
    let pastHero=false;
    const updateEdge=()=>{
      const next=mobile.matches&&window.scrollY>12;
      if(next===pastHero)return;
      document.body.classList.toggle('past-hero',next);pastHero=next;
    };
    window.addEventListener('scroll',updateEdge,{passive:true});
    mobile.addEventListener?.('change',updateEdge);updateEdge();
  }
  const anchor=document.createComment('menu position');
  menu.before(anchor);
  const mount=()=>{
    menu.classList.toggle('thumb-menu',mobile.matches);
    if(mobile.matches)dock.append(menu);else anchor.after(menu);
  };
  mount();mobile.addEventListener?.('change',mount);
  const panel=document.querySelector('#school-menu,#side');
  if(panel){
    const hint=document.createElement('p');hint.className='menu-hint';
    hint.textContent='Hold text or a button to magnify it.';
    panel.querySelector('.drawer-heading,div')?.after(hint);
    menu.setAttribute('aria-controls',panel.id);menu.setAttribute('aria-haspopup','dialog');
    if(panel.id==='side')panel.addEventListener('click',e=>{
      if(e.target!==panel)return;
      const r=panel.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
    });
  }
  let previous;
  try{
    const p=JSON.parse(sessionStorage.getItem(key));sessionStorage.removeItem(key);
    if(p&&Date.now()-p.at<5500&&original[p.to]?.hasAttribute('aria-current'))previous=p.from;
  }catch{}
  for(const rail of [nav,dock]){
    const pocket=rail===dock,links=pocket?[...compact,menu]:original;
    const selected=pocket?mapped(current):original[current];
    if(!selected)continue;
    const lens=document.createElement('span');
    lens.className='nav-lens';lens.setAttribute('aria-hidden','true');rail.prepend(lens);
    const spring=newayGlassSpring(newayLens(lens),()=>reduce.matches||document.documentElement.dataset.glass==='off');
    let finger,geometry,active,dragged=false;
    function measure(){
      if(pocket!==mobile.matches||rail.closest('dialog')||!lens.offsetWidth){geometry=null;return}
      const box=rail.getBoundingClientRect();
      const left=box.left+rail.clientLeft,top=box.top+rail.clientTop;
      const items=links.map(item=>item.getBoundingClientRect());
      geometry={left,top,items,w:lens.offsetWidth,h:lens.offsetHeight};
    }
    function place(item,flow=false,press=false,pointer){
      if(!geometry||!item)return;
      const {items,left,top,w,h}=geometry,box=items[links.indexOf(item)];
      if(!box?.width)return;
      const center=pointer==null?box.left+box.width/2:Math.max(items[0].left+box.width/2,Math.min(items[items.length-1].right-box.width/2,pointer));
      const x=center-left-w/2,y=box.top-top+(box.height-h)/2;
      const sx=box.width/w*(press?1.115:1),sy=box.height/h*(press?1.145:1);
      active=item;
      spring([x,y,sx,sy],press,!flow);
    }
    measure();
    rail.classList.add('has-lens');
    if(previous!=null)place(pocket?mapped(previous):original[previous]);
    place(selected,true);
    function under(e){
      if(!geometry)return;
      const i=geometry.items.findIndex(r=>e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top-18&&e.clientY<=r.bottom+18);
      return links[i];
    }
    rail.addEventListener('dragstart',e=>{if(finger)e.preventDefault()});
    rail.addEventListener('pointerdown',e=>{
      const a=e.target.closest('a,button');
      if(!links.includes(a)||!e.isPrimary||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||rail.closest('dialog'))return;
      measure();if(!geometry)return;
      finger={id:e.pointerId,x:e.clientX,link:a,drag:false};
      a.setPointerCapture?.(e.pointerId);place(a,true,true);
    });
    rail.addEventListener('pointermove',e=>{
      if(!finger||e.pointerId!==finger.id)return;
      if(finger.link===menu&&!finger.drag){
        if(!menu.classList.contains('scrub-menu')&&
           (document.documentElement.dataset.glass!=='off'||e.clientX>finger.x-12))return;
      }
      if(Math.abs(e.clientX-finger.x)>5)finger.drag=true;
      if(finger.drag)place(under(e)||active,true,true,e.clientX);
    },{passive:true});
    const release=e=>{
      if(!finger||e.pointerId!==finger.id)return;
      const f=finger;finger=null;
      const dest=e.type==='pointerup'?under(e):null;
      place(dest||selected,true);
      if(f.link===menu&&!f.drag){if(!panel?.open)place(selected,true);return}
      if(e.type==='pointerup'&&(f.drag||!dest)){
        const stop=event=>{if(event.detail){event.preventDefault();event.stopImmediatePropagation();clean()}};
        const clean=()=>{rail.removeEventListener('click',stop,true);rail.removeEventListener('pointerdown',clean,true)};
        rail.addEventListener('click',stop,true);rail.addEventListener('pointerdown',clean,true);setTimeout(clean,400);
        // Returning a drag to its original tab must preserve in-progress work.
        if(dest && (dest!==selected || dest===menu)){
          dragged=true;dest.click();dragged=false;
        }
      }
    };
    for(const name of ['pointerup','pointercancel','lostpointercapture'])rail.addEventListener(name,release);
    rail.addEventListener('click',e=>{
      const a=e.target.closest('a');
      if(!a||dragged||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      const to=pocket?slots[compact.indexOf(a)]:original.indexOf(a);
      try{sessionStorage.setItem(key,JSON.stringify({from:current,to,at:Date.now()}))}catch{}
    });
    function enter(e){
      const a=e.target.closest('a,button');
      if(!finger&&links.includes(a)&&!rail.closest('dialog')&&e.pointerType!=='touch')place(a,true);
    }
    if(!pocket)rail.addEventListener('pointerover',enter);
    rail.addEventListener('focusin',enter);
    rail.addEventListener('pointerleave',()=>{if(!finger)place(selected,true)});
    rail.addEventListener('focusout',e=>{if(!finger&&!rail.contains(e.relatedTarget))place(selected,true)});
    const reset=()=>{measure();place(selected)};
    if(window.ResizeObserver)new ResizeObserver(()=>{if(!finger){measure();place(active||selected,true)}}).observe(rail);
    if(pocket)panel?.addEventListener('close',()=>place(selected,true));
    window.addEventListener('resize',reset,{passive:true});
    window.addEventListener('pageshow',e=>{if(e.persisted)reset()});
    reduce.addEventListener?.('change',reset);
  }
})();
// Red and green store the horizontal and vertical sample offsets. The flat
// middle and steep curved lip are separate, so letters grow most at the rim.
(() => {
  'use strict';
  if (!window.CSS?.supports('backdrop-filter','url(#rim-wide)') ||
      matchMedia('(forced-colors: active), (prefers-reduced-transparency: reduce)').matches) return;
  const add=(parent,type,props)=>{
    const el=document.createElementNS('http://www.w3.org/2000/svg',type);
    for(const [name,value] of Object.entries(props))el.setAttribute(name,value);
    parent.append(el);return el;
  };
  const svg=add(document.body,'svg',{width:0,height:0,'aria-hidden':true,style:'position:fixed;pointer-events:none'});
  const defs=add(svg,'defs',{});
  // The optical power peaks just inside the bevel, then rolls back at the
  // edge. A zero slope where it meets the center keeps the view there clear.
  function bevel(t){
    return t*t*(6-5.84*t);
  }
  function glass(tag,prop,w,h,zoom,lip,flare){
    // Sample the narrow edge at device resolution. Broad maps have no
    // fine detail in the middle and can use the native CSS pixel grid.
    const density=w>150 ? 1 : Math.min(2,Math.ceil(devicePixelRatio||1));
    const c=document.createElement('canvas');
    c.width=w*density;c.height=h*density;
    const ctx=c.getContext('2d');
    if(!ctx)return;
    const map=ctx.createImageData(c.width,c.height);
    const span=Math.max(0,(w-h)*.5),R=h*.5;
    const rim=Math.min(12,R*.46);
    const control=tag!=='slide' && tag!=='switch' && tag!=='loupe';
    const reach=Math.max(w*.5*zoom+R*lip,R*(zoom+flare))+.5;
    for(let j=0,n=0;j<c.height;j++){
      const y=(j+.5)/density-R;
      for(let i=0;i<c.width;i++,n+=4){
        const x=(i+.5)/density-w*.5;
        const dx=x-Math.max(-span,Math.min(span,x));
        const u2=Math.min(1,(dx*dx+y*y)/(R*R));
        let edge;
        if(control){
          edge=bevel(Math.max(0,1-R*(1-Math.sqrt(u2))/rim));
        }else{
          // The loupe and the track controls keep their full-width optics.
          const t=Math.max(0,(u2-.76)/.24);
          edge=u2*u2*(1.35-.35*u2)*(1-.72*t*t*(3-2*t));
        }
        const lateral=tag==='slide'?Math.pow(Math.abs(dx/R),2.8):1;
        // The field is continuous around the semicircular ends. The
        // vertical component wraps a horizontal line up both side walls.
        map.data[n]=127.5-127.5*(x*zoom+dx*lip*edge)/reach;
        map.data[n+1]=127.5-127.5*y*(zoom+flare*edge*(control?1:u2*lateral))/reach;
        map.data[n+3]=255;
      }
    }
    ctx.putImageData(map,0,0);
    const id='rim-'+tag;
    const filter=add(defs,'filter',{id,x:0,y:0,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'});
    const field=add(filter,'feImage',{href:c.toDataURL(),preserveAspectRatio:'none',result:'slope'});
    const resize=(width,height)=>{
      for(const node of [filter,field]){
        node.setAttribute('width',width);node.setAttribute('height',height);
      }
    };
    resize(w,h);
    add(filter,'feDisplacementMap',{in:'SourceGraphic',in2:'slope',scale:2*reach,xChannelSelector:'R',yChannelSelector:'G'});

    document.documentElement.style.setProperty(prop,'url("#'+id+'")');
    return resize;
  }
  try{
    glass('key','--bend-key',46,46,.014,.39,.42);
    const button=document.querySelector('#menu,#navOpen');
    if(button){
      const normal=glass('wide','--bend',105,50,.014,.35,.4);
      glass('loupe','--bend-loupe',168,168,.5,.055,.075);
      const fit=()=>{
        normal?.(innerWidth<360?54:105,50);
      };
      fit();window.addEventListener('resize',fit,{passive:true});
    }
    const nav=document.querySelector('.school-tabs .nav-lens');
    if(nav){
      const fit=glass('tab','--bend-tab',90,40,.008,.42,.45);
      const rail=nav.parentElement;
      const fitRail=glass('rail','--bend-rail',570,50,0,.32,.36);
      const update=()=>{
        if(nav.offsetWidth)fit?.(nav.offsetWidth,nav.offsetHeight);
        if(rail.offsetWidth)fitRail?.(rail.offsetWidth,rail.offsetHeight);
      };
      update();
      if(window.ResizeObserver){
        const observer=new ResizeObserver(update);
        observer.observe(nav);observer.observe(rail);
      }
    }
    const pocket=document.querySelector('.pocket-tabs');
    if(pocket){
      glass('pocket','--bend-pocket',86,68,.008,.39,.42);
      const bar=glass('bar','--bend-bar',352,86,0,.23,.26);
      const update=()=>{if(pocket.offsetWidth)bar?.(pocket.offsetWidth,pocket.offsetHeight)};
      update();
      if(window.ResizeObserver)new ResizeObserver(update).observe(pocket);
    }
    glass('quick','--bend-quick',48,36,.01,.42,.46);
    glass('mode','--bend-mode',116,76,.008,.36,.38);
    glass('slide','--bend-slide',54,35,.015,.18,1.75);
    glass('switch','--bend-switch',66,42,-.04,.13,.13);
    const fitPress=glass('press','--bend-press',132,54,.025,.18,.71);
    document.addEventListener('glass-size',e=>fitPress?.(e.detail.w,e.detail.h));
    // A rounded rectangle has a flat center and a curved rim on all four sides.
    // Render only when a drawer opens or changes size. A half-resolution field
    // keeps the displacement map small, even on long portrait screens.
    if (window.ResizeObserver) {
      const filter=add(defs,'filter',{id:'rim-panel',x:0,y:0,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'});
      const normal=add(filter,'feImage',{preserveAspectRatio:'none',result:'normal'});
      add(filter,'feDisplacementMap',{in:'SourceGraphic',in2:'normal',scale:18,xChannelSelector:'R',yChannelSelector:'G'});
      let width=0,height=0;
      function fitPanel(el) {
        const w=el.offsetWidth,h=el.offsetHeight;
        if (el.hidden||el.open===false||document.documentElement.dataset.glass!=="on"||!w||!h||(w===width&&h===height))return;
        const canvas=document.createElement('canvas');
        canvas.width=Math.ceil(w/2);canvas.height=Math.ceil(h/2);
        const ctx=canvas.getContext('2d');
        if(!ctx)return;
        const map=ctx.createImageData(canvas.width,canvas.height);
        const r=Math.min(31,w/2,h/2);
        for(let j=0,n=0;j<canvas.height;j++){
          const y=(j+.5)*h/canvas.height-h/2;
          const dy=Math.max(0,Math.abs(y)-h/2+r);
          for(let i=0;i<canvas.width;i++,n+=4){
            const x=(i+.5)*w/canvas.width-w/2;
            const dx=Math.max(0,Math.abs(x)-w/2+r);
            const distance=Math.sqrt(dx*dx+dy*dy);
            const t=Math.min(1,Math.max(0,(distance-r+13)/13));
            const bend=125*bevel(t)/(distance||1);
            map.data[n]=128-Math.sign(x)*dx*bend;
            map.data[n+1]=128-Math.sign(y)*dy*bend;
            map.data[n+3]=255;
          }
        }
        ctx.putImageData(map,0,0);
        normal.setAttribute('href',canvas.toDataURL());
        for(const node of [filter,normal]){
          node.setAttribute('width',w);node.setAttribute('height',h);
        }
        width=w;height=h;
        document.documentElement.style.setProperty('--bend-panel','url("#rim-panel")');
      }
      const panels=new ResizeObserver(entries=>{
        for(const entry of entries)fitPanel(entry.target);
      });
      const observeAppearance=()=>{
        const menu=document.querySelector('#theme-panel');
        if(menu) {
          panels.observe(menu);
          window.addEventListener('neway:glasschange',()=>fitPanel(menu));
        }
      };
      if(document.readyState==='loading'||!document.querySelector('#theme-panel'))
        document.addEventListener('DOMContentLoaded',observeAppearance,{once:true});
      else observeAppearance();
      document.addEventListener('toggle',event=>{
        const el=event.target;
        if(!el.matches?.('#field-notes-drawer,#school-menu,#side'))return;
        if(el.open)panels.observe(el);
        else panels.unobserve(el);
      },true);
    }
  }catch{} // Simple rim highlights still work if a browser blocks canvas.
})();

// One overlay per active gesture. Native inputs retain keyboard and focus support.
// During a drag, pointer capture owns movement and dispatches input events. A cancelled gesture never
// leaves a hidden thumb behind.
(() => {
  'use strict';
  const root=document.body, clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const fixed=matchMedia('(prefers-reduced-motion:reduce)');
  const plain=matchMedia('(forced-colors:active), (prefers-reduced-transparency:reduce), (prefers-contrast:more)');
  const isPlain=()=>plain.matches||document.documentElement.dataset.glass==='off';
  const menu=document.querySelector('#menu,#navOpen');
  const held=new WeakMap();
  // Use an independent text/track layer where SVG backdrop filters are
  // missing or parsed without being composited by the browser.
  const portable=!document.documentElement.style.getPropertyValue('--bend-slide')||!CSS.supports('selector(:-webkit-any(a))')||CSS.supports('-webkit-touch-callout','none');
  if(portable)root.classList.add('portable-glass');
  const sheet=(kind,parent)=>{
    const el=document.createElement('span');
    el.className='liquid-object '+kind;
    el.setAttribute('aria-hidden','true');
    parent.append(el);
    // A frosted modal establishes a new positioning context. Float its
    // lens in the browser's top layer so it shares viewport coordinates.
    if(parent!==root&&el.showPopover){
      el.popover='manual';
      try{el.showPopover()}catch{el.removeAttribute('popover')}
    }
    return el;
  };
  function move(el,x,y){
    const pixel=v=>Math.round(v*devicePixelRatio)/devicePixelRatio;
    // Keep the anchor independent of the animated scale. Scaling a
    // translated transform would multiply the distance from the page origin.
    el.style.translate='calc('+pixel(x)+'px - 50%) calc('+pixel(y)+'px - 50%)';
  }
  function retire(el,done){
    if(!fixed.matches)el.style.setProperty('--current',getComputedStyle(el).scale);
    el.classList.add('setting');
    const end=()=>{el.remove();done?.()};
    if(fixed.matches)end();else setTimeout(end,195);
  }
  function measureSlider(input){
    const box=input.getBoundingClientRect(), min=Number(input.min||0), max=Number(input.max||100);
    const portion=clamp((input.valueAsNumber-min)/(max-min||1),0,1);
    const x=17+portion*(box.width-34);
    return {x:box.left+(getComputedStyle(input).direction==='rtl'?box.width-x:x),y:box.top+box.height/2};
  }
  function slider(input,start){
    const prior=held.get(input),current=prior&&getComputedStyle(prior).scale;
    prior?.remove();
    const el=sheet('track-lens',input.closest('dialog[open]')||root);
    if(current)el.style.setProperty('--pickup',current);
    el.style.setProperty('--glass-blue',getComputedStyle(input).getPropertyValue('--glass-blue'));
    input.classList.add('lens-grab');held.set(input,el);
    const before=input.value,rtl=getComputedStyle(input).direction==='rtl';
    const handle=measureSlider(input);
    // Gripping the edge of the thumb must not change the current value.
    const offset=Math.abs(start.clientX-handle.x)<=17 ? start.clientX-handle.x : 0;
    const position=()=>{const p=measureSlider(input);move(el,p.x,p.y)};
    const update=p=>{
      if(!input.isConnected||input.disabled)return;
      const box=input.getBoundingClientRect(),lo=Number(input.min||0),hi=Number(input.max||100);
      const u=clamp((p.clientX-offset-box.left-17)/Math.max(1,box.width-34),0,1);
      const old=input.value;
      input.valueAsNumber=lo+(hi-lo)*(rtl?1-u:u);
      if(old!==input.value)input.dispatchEvent(new Event('input',{bubbles:true}));
      position();
    };
    start.preventDefault();
    input.focus({preventScroll:true});
    if(!offset)update(start);else position();
    input.addEventListener('input',position);
    window.addEventListener('scroll',position,true);
    return {
      move:update,
      end(e,ok){
        if(ok)update(e);
        if(input.value!==before)input.dispatchEvent(new Event('change',{bubbles:true}));
        input.removeEventListener('input',position);
        window.removeEventListener('scroll',position,true);
        retire(el,()=>{
          if(held.get(input)===el){input.classList.remove('lens-grab');held.delete(input)}
        });
      }
    };
  }
  // The circle diagram replaces its SVG content as the radius changes.
  // Follow the mathematical handle after that redraw, even on diagonal drags.
  function circle(frame){
    held.get(frame)?.remove();
    const el=sheet('circle-lens',frame.closest('dialog[open]')||root);
    held.set(frame,el);
    let tick;
    const align=()=>{
      const handle=frame.querySelector('circle[fill="#ffbc42"]');
      if(!handle)return;
      const b=handle.getBoundingClientRect();
      move(el,b.left+b.width/2,b.top+b.height/2);
    };
    const schedule=()=>{cancelAnimationFrame(tick);tick=requestAnimationFrame(align)};
    frame.classList.add('liquid-drag');align();schedule();
    return {move:schedule,end(){
      cancelAnimationFrame(tick);align();
      retire(el,()=>{if(held.get(frame)===el){frame.classList.remove('liquid-drag');held.delete(frame)}});
    }};
  }
  // The reading surface is independent of the pointer. On touch screens
  // the enlarged line sits above the finger, even at the viewport edges.
  function magnify(e){
    const parent=e.target.closest('dialog[open]')||root;
    const el=sheet('reading-lens',parent);
    const draw=inkLens(el);
    let over=e.clientY>=innerHeight/2;
    const position=p=>{
      const x=p.clientX,y=p.clientY;
      const cx=clamp(x,89,innerWidth-89);
      if(y<140)over=false;
      else if(y>innerHeight-140)over=true;
      const cy=clamp(y+(over?-113:113),89,innerHeight-89);
      const source=document.elementFromPoint(x,y);
      const button=source?.closest('button,a,[role=button]');
      const caption=button&&!button.innerText?.trim()&&button.getAttribute('aria-label');
      // Render public text at the true contact point. For a symbol-only
      // button, show its accessible name. Leave private form values alone.
      if(draw?.(x,y,caption)){
        move(el,cx,cy);
      }else{
        move(el,x,y);
      }
    };
    position(e);
    let frame=0,last;
    return {
      move(p){
        last=p;
        if(!frame)frame=requestAnimationFrame(()=>{frame=0;position(last)});
      },reading:true,
      end(p,ok){
        cancelAnimationFrame(frame);
        if(ok)guardClick(window);
        el.classList.add('returning');
        retire(el);
      }
    };
  }
  // Tap to open, hold to pick a row by sliding, or release and tap a row.
  // A quick outward drag still works as a shortcut to the reading lens.
  function phoneMenu(e,button){
    const panel=document.querySelector('#school-menu,#side');
    let opened=false,picking=false,chosen,reader;
    button.classList.add('menu-press');
    const open=setTimeout(()=>{
      if(!panel||panel.open||!button.isConnected)return;
      button.click();
      opened=panel.open;
    },380);
    const highlight=item=>{
      if(chosen===item)return;
      chosen?.classList.remove('menu-pick');
      chosen=item;
      chosen?.classList.add('menu-pick');
    };
    const position=p=>{
      const moved=Math.hypot(p.clientX-e.clientX,p.clientY-e.clientY);
      if(reader){reader.move(p);return}
      if(button.classList.contains('scrub-menu'))return;
      if(!opened){
        if(e.clientX-p.clientX>12&&e.clientX-p.clientX>Math.abs(p.clientY-e.clientY)){
          clearTimeout(open);
          button.classList.add('scrub-menu');
          return;
        }
        if(moved>14){
          clearTimeout(open);
          reader=magnify(e);
          reader.move(p);
        }
        return;
      }
      // Opening the sheet can put a row under a stationary finger.
      if(moved>19)picking=true;
      if(!picking)return;
      const hit=document.elementFromPoint(p.clientX,p.clientY);
      const row=hit?.closest('#navigation a,#navlinks a,#navlinks button');
      highlight(panel.contains(row)?row:null);
    };
    return {
      move:position,
      end(p,ok){
        clearTimeout(open);
        button.classList.remove('menu-press','scrub-menu');
        if(reader){reader.end(p,ok);return}
        if(ok&&opened&&panel.open&&picking)position(p);
        const dest=chosen;
        highlight(null);
        if(opened&&ok){
          guardClick(window);
          if(panel.open&&picking)dest?.click();
        }
      }
    };
  }
  function guardClick(node){
    const block=e=>{
      if(!e.detail)return;
      e.preventDefault();e.stopImmediatePropagation();
      node.removeEventListener('click',block,true);
    };
    node.addEventListener('click',block,true);
    const release=()=>{
      node.removeEventListener('click',block,true);
      window.removeEventListener('pointerdown',release,true);
    };
    window.addEventListener('pointerdown',release,true);
    setTimeout(release,350);
  }
  // Keep the native checkbox. Dragging continuously previews a position,
  // then commits exactly once. A short tap uses the standard click event.
  function toggle(e,input){
    const track=input.closest('.glass-switch'),start=input.checked?1:0;
    let preview=start,moved=false,lastX=e.clientX,lastAt=e.timeStamp,v=0;
    track.classList.add('lifted');
    const position=p=>{
      const dx=p.clientX-e.clientX;
      if(!moved&&Math.abs(dx)<4)return;
      moved=true;
      if(lastX!==p.clientX){
        v=(p.clientX-lastX)/Math.max(8,p.timeStamp-lastAt);
        lastX=p.clientX;lastAt=p.timeStamp;
      }
      preview=clamp(start+dx/23.4,0,1);
      track.style.setProperty('--sweep',preview);
      track.classList.toggle('preview-on',preview>=.5);
      track.classList.toggle('preview-off',preview<.5);
    };
    return {
      move:position,
      end(p,ok){
        if(ok)position(p);
        if(ok&&moved){
          guardClick(input);
          const flick=p.timeStamp-lastAt<90&&Math.abs(v)>.39&&Math.abs(p.clientX-e.clientX)>=7;
          const desired=flick?v>0:preview>=.5;
          if(input.checked!==desired)input.click();
        }
        track.classList.remove('lifted','preview-on','preview-off');
        track.style.removeProperty('--sweep');
      }
    };
  }
  // The native checkbox remains the single source of state for tap,
  // keyboard, drag, labels and assistive technologies.
  const settings='input[type=checkbox][role=switch],.glass-switch input[type=checkbox],#orbit-ai,#notify-daily,.st-switch input[type=checkbox]';
  function syncSwitch(input){
    if(!input.closest('.glass-switch')){
      const wrap=document.createElement('span'),grip=document.createElement('span');
      wrap.className='glass-switch';grip.setAttribute('aria-hidden','true');
      input.before(wrap);wrap.append(input,grip);
    }
    if(input.getAttribute('role')!=='switch')input.setAttribute('role','switch');
    const checked=String(input.checked);
    if(input.getAttribute('aria-checked')!==checked)input.setAttribute('aria-checked',checked);
  }
  const scanSwitches=node=>{
    if(!(node instanceof HTMLElement))return;
    if(node.matches(settings))syncSwitch(node);
    node.querySelectorAll(settings).forEach(syncSwitch);
  };
  scanSwitches(document.body);
  new MutationObserver(records=>{
    for(const row of records){
      if(row.type==='attributes'&&row.target.matches(settings))syncSwitch(row.target);
      for(const item of row.addedNodes)scanSwitches(item);
    }
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['checked']});
  document.addEventListener('change',e=>{if(e.target.matches(settings))syncSwitch(e.target)},true);
  document.addEventListener('keydown',e=>{
    if(!e.target.matches(settings)||e.key!=='Enter')return;
    e.preventDefault();if(!e.repeat)e.target.click();
  },true);
  const refresh=()=>requestAnimationFrame(()=>document.querySelectorAll(settings).forEach(syncSwitch));
  for(const event of ['click','reset','pageshow'])window.addEventListener(event,refresh,true);
  // Drag over adjacent destinations without changing page until release.
  function scrub(e,link,group){
    const targets=[...group.querySelectorAll('a,button')].filter(a=>a.offsetWidth&&!a.disabled);
    const start=link.getBoundingClientRect();
    const el=sheet('select-lens',root);
    const w=Math.round(start.width*1.37),h=Math.round(start.height*1.35);
    el.style.width=w+'px';el.style.height=h+'px';
    document.dispatchEvent(new CustomEvent('glass-size',{detail:{w,h}}));
    const draw=group.matches('.school-tabs,.news-tabs')?inkLens(el,targets):null;
    let reader=null;
    const horizontal=targets.every(a=>Math.abs(a.getBoundingClientRect().top-start.top)<4);
    group.classList.add('selecting');
    const range=group.getBoundingClientRect();
    let moved=false,destination=link;
    const cx=start.x+start.width/2,cy=start.y+start.height/2;
    function position(p){
      const dx=p.clientX-e.clientX,dy=p.clientY-e.clientY;
      if(Math.hypot(dx,dy)>5)moved=true;
      // Pull down from the desktop rail to read a word through the lens.
      if(!reader&&group.matches('.school-tabs')&&p.clientY>range.bottom+24){
        reader=magnify(e);
        el.remove();group.classList.remove('selecting');
      }
      if(reader){reader.move(p);return}
      const x=clamp(cx+dx,range.left+start.width*.35,range.right-start.width*.35);
      const y=horizontal?cy:clamp(cy+dy,range.top+start.height/2,range.bottom-start.height/2);
      move(el,x,y);draw?.(x,y);
      if(moved){
        destination=null;
        for(const a of targets){
          const b=a.getBoundingClientRect();
          if(p.clientX>=b.left-2&&p.clientX<=b.right+2&&p.clientY>=b.top-4&&p.clientY<=b.bottom+4){
            destination=a;break;
          }
        }
      }
    }
    position(e);
    return {
      move:position,
      end(p,ok){
        if(ok)position(p);
        if(reader){reader.end(p,ok);return}
        group.classList.remove('selecting');
        retire(el);
        if(moved&&ok){
          guardClick(group);
          destination?.click();
        }
      }
    };
  }
  // A small continuous resampling field keeps the letters smooth at the
  // rim, including in browsers which accept url() but skip backdrop SVG.
  // Only the content under this one gesture is drawn. No page screenshot,
  // form values, notes or document copies are collected or persisted.
  function inkLens(el,links){
    const c=document.createElement('canvas'),src=document.createElement('canvas');
    const w=el.offsetWidth,h=el.offsetHeight,scale=devicePixelRatio>1.5 && w*h<15000 ? 3 : 2,W=w*scale,H=h*scale;
    if(!w||!h||w*h>32000)return;
    c.width=src.width=W;c.height=src.height=H;
    const out=c.getContext('2d'),ctx=src.getContext('2d',{willReadFrequently:true});
    if(!ctx||!out)return;
    const pixels=out.createImageData(W,H),dest=pixels.data;
    const lookup=new Float32Array(2*W*H);
    const r=H/2,span=Math.max(0,W/2-r),zoom=links ? .024 : .5;
    // Each output pixel gathers ink from the source. Use continuous
    // coordinates at the rim so thin letter strokes never snap by a pixel.
    for(let y=0,i=0;y<H;y++){
      const dy=y+.5-r;
      for(let x=0;x<W;x++){
        const dx=x+.5-W*.5,nx=dx-clamp(dx,-span,span);
        const d=clamp((nx*nx+dy*dy)/(r*r),0,1);
        const lip=d*d*d;
        lookup[i++]=clamp(x-zoom*dx-nx*(links?.18:.055)*lip,0,W-1.001);
        lookup[i++]=clamp(y-dy*(zoom+(links ? .72 : .065)*lip),0,H-1.001);
      }
    }
    ctx.scale(scale,scale);
    ctx.textBaseline='middle';
    el.append(c);
    const night=document.documentElement.dataset.theme==='dark';
    const color=links?(night?'#b6dcff':'#114cb5'):(night?'#eff6ff':'#141b25');
    const lines=links?.map(node=>{
      const style=getComputedStyle(node),b=node.getBoundingClientRect();
      return {x:b.x+b.width*.5,y:b.y+b.height*.5,text:node.textContent.trim(),style};
    });
    function paint(text,style,x,y){
      ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
      ctx.letterSpacing=style.letterSpacing==='normal'?'0px':style.letterSpacing;
      ctx.fillText(style.textTransform==='uppercase'?text.toUpperCase():text,x,y+parseFloat(style.fontSize)*.07);
    }
    function sample(left,top){
      // Use actual DOM word positions, including responsive line wraps.
      const nodes=new Set(),range=document.createRange();
      for(let y=40;y<=128;y+=11)for(let x=40;x<=128;x+=11){
        const item=document.elementFromPoint(left+x,top+y);
        if(item&&!item.closest('[contenteditable],input,textarea,select,[aria-hidden=true]:not(svg)')){
          nodes.add(item);
          const parent=item.closest('button,a');
          if(parent)nodes.add(parent);
        }
      }
      let visible=false;
      ctx.textAlign='left';
      for(const item of nodes){
        const style=getComputedStyle(item);
        for(const node of item.childNodes){
          if(node.nodeType!==3||!node.data.trim()||node.length>3500)continue;
          for(const m of node.data.matchAll(/\S+/gu)){
            range.setStart(node,m.index);range.setEnd(node,m.index+m[0].length);
            const b=range.getBoundingClientRect();
            if(!b.width||b.right<left+42||b.left>left+w-42||b.top>top+h-42||b.bottom<top+42)continue;
            paint(m[0],style,b.left-left,b.top-top+b.height/2);visible=true;
          }
        }
      }
      return visible;
    }
    let raf;
    function draw(x,y,caption){
      if(!el.isConnected||el.classList.contains('setting'))return;
      const left=x-w*.5,top=y-h*.5;
      ctx.clearRect(0,0,w,h);ctx.fillStyle='#fff';
      if(caption){
        const words=caption.split(/\s+/u);
        out.clearRect(0,0,W,H);
        out.fillStyle=color;out.textAlign='center';out.font='600 '+scale*19+'px system-ui';
        let rows=[],row='';
        for(const word of words){
          const next=row?row+' '+word:word;
          if(row&&out.measureText(next).width>W*.73){rows.push(row);row=word}
          else row=next;
        }
        rows.push(row);rows=rows.slice(0,4);
        rows.forEach((line,i)=>out.fillText(line,W/2,H/2+scale*(7+(i-(rows.length-1)/2)*23),W*.78));
        el.classList.add('inked');
        return true;
      }
      if(lines){
        ctx.textAlign='center';
        for(const line of lines)paint(line.text,line.style,line.x-left,line.y-top);
      }else if(!sample(left,top)){
        el.classList.remove('inked');return false;
      }
      const a=ctx.getImageData(0,0,W,H).data;
      // Bilinear alpha sampling on a supersampled grid.
      for(let i=0,j=3;i<lookup.length;j+=4){
        const u=lookup[i++],v=lookup[i++],ix=u|0,iy=v|0;
        const q=4*(iy*W+ix)+3,t=q+4*W;
        const f=u-ix,g=v-iy;
        dest[j]=(a[q]*(1-f)+a[q+4]*f)*(1-g)+(a[t]*(1-f)+a[t+4]*f)*g;
      }
      out.putImageData(pixels,0,0);
      out.globalCompositeOperation='source-in';out.fillStyle=color;
      out.fillRect(0,0,W,H);out.globalCompositeOperation='source-over';
      el.classList.add('inked');
      return true;
    }
    if(!links)return draw;
    return (x,y)=>{
      cancelAnimationFrame(raf);
      raf=requestAnimationFrame(()=>draw(x,y));
    };
  }

  let pending,active;
  const cancelHold=()=>{clearTimeout(pending?.timer);pending=null};
  const end=(e,ok=false)=>{
    cancelHold();
    if(!active||(e.pointerId!=null&&e.pointerId!==active.id))return;
    const a=active;active=null;
    if(a.control.reading)root.classList.remove('magnifying');
    a.control.end(e,ok);
    if(a.node.hasPointerCapture?.(a.id))a.node.releasePointerCapture(a.id);
  };
  function hold(e){
    const node=e.target;
    if(node.closest('input,textarea,select,[contenteditable],#theme-dock .th-options,canvas,video,audio,iframe,[draggable=true],[role=slider],.ns-drag,.glass-switch,.orbit-live,.bd-party,.playing #app,#note-workspace'))return;
    const selection=getSelection();
    if(selection&&!selection.isCollapsed&&selection.containsNode(node,true))return;
    const timer=setTimeout(()=>{
      pending=null;
      if(!node.isConnected||active||isPlain())return;
      active={id:e.pointerId,node,control:magnify(e)};
      root.classList.add('magnifying');
      if(node.setPointerCapture)try{node.setPointerCapture(e.pointerId)}catch{}
    },430);
    pending={x:e.clientX,y:e.clientY,timer};
  }
  document.addEventListener('pointerdown',e=>{
    cancelHold();
    if(!e.isPrimary){if(active?.control.reading)end({});return}
    if(active||isPlain()||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const t=e.target,link=t.closest('a,button'),group=link?.closest('.news-tabs');
    if(link?.closest('.school-tabs:not(dialog *),.pocket-tabs,.sp-tabs,.ns-picker,.xp-pick,.nx-modes,.th-mode-rail')&&link!==menu)return;
    let control,node=t;
    if(t.matches('.glass-switch input:enabled'))control=toggle(e,t);
    else if(link===menu&&menu?.classList.contains('thumb-menu'))control=phoneMenu(e,node=menu);
    else if(!plain.matches&&t.matches('input[type="range"]:enabled'))control=slider(t,e);
    else if(!plain.matches&&t.closest('.ns-circle .ns-drag'))control=circle(node=t.closest('.ns-drag'));
    else if(!plain.matches&&group&&!link.disabled&&!group.closest('dialog')&&!group.closest('.playing'))
      control=scrub(e,node=link,group);
    if(!control){hold(e);return}
    active={id:e.pointerId,control,node};
    if(node.isConnected)node.setPointerCapture?.(e.pointerId);
  },true);
  window.addEventListener('pointermove',e=>{
    if(pending&&Math.hypot(e.clientX-pending.x,e.clientY-pending.y)>9)cancelHold();
    if(active&&e.pointerId===active.id)active.control.move(e);
  },{capture:true,passive:true});
  // A range also receives native touch input even after cancelling pointerdown
  // on Chromium. Own that gesture from the first contact through release.
  document.addEventListener('touchstart',e=>{
    if(e.cancelable&&active?.node===e.target&&e.target.matches?.('input[type=range].lens-grab'))e.preventDefault();
  },{capture:true,passive:false});
  window.addEventListener('touchmove',e=>{
    if(e.cancelable&&active?.control.reading&&e.touches.length===1)e.preventDefault();
  },{capture:true,passive:false});
  window.addEventListener('pointerup',e=>end(e,true),true);
  window.addEventListener('neway:glasschange',()=>{if(isPlain())end({})});
  plain.addEventListener?.('change',()=>{if(isPlain())end({})});
  for(const ev of ['pointercancel','lostpointercapture','pagehide','resize','blur'])window.addEventListener(ev,e=>{
    if(ev==='blur'&&e.target!==window)return;
    if(ev==='lostpointercapture'&&e.target!==active?.node)return;
    end(e);
  },true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)end({})});
  document.addEventListener('dragstart',e=>{cancelHold();if(active)e.preventDefault()});
  document.addEventListener('contextmenu',e=>{
    if(active?.control.reading||active?.node===menu||(pending&&e.pointerType==='touch'))e.preventDefault();
  },true);
  document.addEventListener('selectstart',e=>{if(active?.control.reading)e.preventDefault()});
  window.addEventListener('scroll',cancelHold,{capture:true,passive:true});
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&active?.control.reading){guardClick(window);end({})}
  });
})();
// Fill follows native sliders, including newly mounted labs and linked fields.
(()=>{
 const selector='input[type="range"]';
 const paint=el=>{
   const lo=Number(el.min||0), hi=Number(el.max||100);
   const ratio=hi>lo?(el.valueAsNumber-lo)/(hi-lo):0;
   el.style.setProperty('--level','calc('+ratio*100+'% + '+(17-34*ratio)+'px)');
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

// Under pointer/touch, move a small specular highlight across a real control.
// Existing SVG displacement handles optical depth. No device motion permission.
(()=>{
 const query='#theme-dock .th-options,#field-shortcut,#orbit-button,.header-settings,.stage-icon,.badge,.glass-switch';
 const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let item,point,frame=0;
 const clear=()=>{if(item){item.style.removeProperty('--glint-x');item.style.removeProperty('--glint-y')}item=null};
 document.addEventListener('pointermove',e=>{
   if(root.dataset.glass==='off'||reduce.matches)return clear();
   const target=e.target instanceof Element?e.target.closest(query):null;
   if(target!==item){clear();item=target}
   if(!item)return;
   point=[e.clientX,e.clientY];
   if(!frame)frame=requestAnimationFrame(()=>{
     frame=0;if(!item||!point)return;
     const r=item.getBoundingClientRect();if(!r.width||!r.height)return;
     item.style.setProperty('--glint-x',Math.max(0,Math.min(100,(point[0]-r.left)/r.width*100))+'%');
     item.style.setProperty('--glint-y',Math.max(0,Math.min(100,(point[1]-r.top)/r.height*100))+'%');
   });
 },{passive:true});
 document.addEventListener('pointerout',e=>{if(item&&!(e.relatedTarget instanceof Node&&item.contains(e.relatedTarget)))clear()},{passive:true});
 window.addEventListener('neway:glasschange',clear);
 window.addEventListener('blur',clear);
 document.addEventListener('pointercancel',clear,{passive:true});
})();

// Study modules own their button lists, so study indicators use ::before.
// The dedicated appearance lens can also carry the animated eclipse.
(()=>{
 const query='.sp-tabs,.ns-picker,.xp-pick,.nx-modes,.th-mode-rail', reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const installed=new WeakSet();
 // Lesson changes replace groups. Keep one media listener for the live DOM.
 reduce.addEventListener?.('change',()=>{
   for(const group of document.querySelectorAll(query))group.dispatchEvent(new Event('neway:reveal'));
 });
 function init(group){
   if(installed.has(group))return;
   installed.add(group);
   let drag=null,suppress=false,slots=[],bounds,scheduled=0;
   const theme=group.matches('.th-mode-rail');
   const quick=group.matches('.th-quick');
   const width=quick?48:theme?116:90,height=quick?36:theme?76:40;
   const scene=quick?group:group.closest('.th-scene');
   const lens=theme?group.querySelector('.th-lens'):null;
   const draw=lens&&newayLens(lens);
   function measure(){
     bounds=group.getBoundingClientRect();
     slots=[...group.querySelectorAll(':scope > button')].filter(b=>!b.disabled&&b.offsetWidth).map(b=>({
       b,x:b.offsetLeft+b.offsetWidth/2,y:b.offsetTop+b.offsetHeight/2,w:b.offsetWidth,h:b.offsetHeight,
       rect:b.getBoundingClientRect()
     }));
     bounds.originX=bounds.left+group.clientLeft;
     bounds.originY=bounds.top+group.clientTop;
   }
   const selected=()=>slots.find(({b})=>theme?b.dataset.mode===group.dataset.mode:b.getAttribute('aria-pressed')==='true');
   const spring=newayGlassSpring((state,v,held)=>{
     const [x,y,w,h]=state;
     if(draw){
       draw(state,v,held);
       if(slots.length===2){
         const t=Math.max(0,Math.min(1,(x+width/2-slots[0].x)/(slots[1].x-slots[0].x||1)));
         // Couple the eclipse and the lighting to the measured lens center.
         // A reversed drag retraces the same frames, including at half travel.
         const transit=Math.sin(t*Math.PI);
         const night=t*t*(3-2*t);
         scene.style.setProperty('--night-light',String(night));
         scene.style.setProperty('--crossing',String(transit**2));
         lens.firstElementChild.style.opacity=String(transit**3);
         lens.firstElementChild.style.transform='scale('+(.68+transit*.32)+')';
         for(const {b} of slots)b.firstElementChild.style.opacity=String(1-transit**2);
       }
     }else{
       const speed=Math.min(1,Math.hypot(v[0],v[1])/850);
       group.style.setProperty('--selection-transform','translate3d('+x+'px,'+y+'px,0) scale('+w*(1+.085*speed)+','+h*(1-.035*speed)+')');
     }
   },()=>reduce.matches||document.documentElement.dataset.glass==='off',theme);
   function aim(slot,press=false,point=null,instant=false){
     if(!slot)return;
     const {w,h}=slot;
     let {x,y}=slot;
     if(point){
       x=theme?Math.max(slots[0].x,Math.min(slots[1].x,point.clientX-bounds.originX)):
         Math.max(w/2,Math.min(bounds.width-w/2,point.clientX-bounds.originX));
       if(!theme&&slots.some(s=>s.y!==y))
         y=Math.max(h/2,Math.min(bounds.height-h/2,point.clientY-bounds.originY));
     }
     spring([x-width/2,y-height/2,w/width*(press?1.075:1),h/height*(press?1.11:1)],press,instant);
   }
   function refresh(){
     scheduled=0;
     if(drag||!group.isConnected)return;
     measure();
     const item=selected(),initial=!group.classList.contains('neway-selection');
     group.classList.toggle('neway-selection',!!item);
     if(item)aim(item,false,null,initial);
   }
   const schedule=()=>{if(!drag&&!scheduled)scheduled=requestAnimationFrame(refresh)};
   function hit(e){
     // A thumb can run a little past the end of a short, captured track.
     if(theme && slots.length===2 && e.clientY>=bounds.top-22 && e.clientY<=bounds.bottom+22 &&
        e.clientX>=bounds.left-36 && e.clientX<=bounds.right+36)
       return slots[e.clientX<bounds.left+bounds.width/2?0:1];
     // Resolve narrow gutters to the closest tab. Moving off the group
     // still cancels, so a vertical scroll cannot select another lesson.
     let nearest,distance=Infinity;
     for(const slot of slots){
       const r=slot.rect;
       const dx=Math.max(0,r.left-e.clientX,e.clientX-r.right);
       const dy=Math.max(0,r.top-e.clientY,e.clientY-r.bottom);
       if(dx<=6&&dy<=5&&dx*dx+dy*dy<distance){
         nearest=slot;distance=dx*dx+dy*dy;
       }
     }
     return nearest;
   }
   group.addEventListener('pointerdown',e=>{
     const b=e.target.closest('button');
     if(!b||!e.isPrimary||e.button!==0)return;
     if(theme&&!quick)window.NewayGlassMotion?.finishOpening(group.closest('#theme-panel'));
     measure();const slot=slots.find(s=>s.b===b);
     if(!slot)return;
     suppress=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,slot};
     b.setPointerCapture?.(e.pointerId);aim(theme?selected()||slot:slot,true);
   });
   group.addEventListener('pointermove',e=>{
     if(drag?.id!==e.pointerId)return;
     drag.moved ||= Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4;
     if(drag.moved)aim(hit(e)||drag.slot,true,e);
   },{passive:true});
   function release(e){
     if(drag?.id!==e.pointerId)return;
     const d=drag;drag=null;
     if(e.type==='pointerup'&&d.moved){
       const item=hit(e);suppress=true;
       item?.b.click();setTimeout(()=>suppress=false,350);
     }
     schedule();
   }
   for(const name of ['pointerup','pointercancel','lostpointercapture'])group.addEventListener(name,release);
   group.addEventListener('click',e=>{if(suppress&&e.detail){e.preventDefault();e.stopImmediatePropagation();suppress=false}},true);
   group.addEventListener('neway:reveal',refresh);
   new MutationObserver(schedule).observe(group,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed','disabled','hidden','data-mode']});
   if(window.ResizeObserver)new ResizeObserver(schedule).observe(group);
   refresh();
 }
 const scan=node=>{if(node.matches?.(query))init(node);node.querySelectorAll?.(query).forEach(init)};
 scan(document);new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1)scan(n)}).observe(document.body,{childList:true,subtree:true});
})();

// Scale from the control's actual center. Reversing an unfinished transition
// reuses its current frame, even if the user taps rapidly.
window.NewayGlassMotion = (() => {
 const running=new WeakMap(), reduce=matchMedia('(prefers-reduced-motion:reduce)');
 function morph(panel,trigger,closing=false,done=()=>{}){
   const previous=running.get(panel);
   if(previous&&previous.closing!==closing&&!reduce.matches){
     previous.closing=closing;previous.done=done;
     panel.dataset.glassMorph=closing?'close':'open';
     previous.animation.reverse();
     return;
   }
   if(previous){
     previous.animation.cancel();
     panel.style.transformOrigin=previous.origin;
     running.delete(panel);
   }
   delete panel.dataset.glassMorph;
   if(!trigger||!panel.animate||reduce.matches){done();return}
   const p=panel.getBoundingClientRect(),b=trigger.getBoundingClientRect();
   if(!p.width||!p.height||!b.width||!b.height){done();return}
   const x=b.left+b.width/2-p.left,y=b.top+b.height/2-p.top;
   const sx=b.width/p.width,sy=b.height/p.height;
   const frames=Array.from({length:31},(_,i)=>{
     const t=i/30;
     const spring=1-Math.exp(-6*t)*(Math.cos(6.3*t)+.95*Math.sin(6.3*t));
     const q=closing?1-t*t*(2.35-1.35*t):t===1?1:spring, a=1-q;
     const dx=(x-p.width/2)*sx*a,dy=(y-p.height/2)*sy*a;
     const arc=Math.sin(Math.PI*q)*Math.max(-12,Math.min(12,(x-p.width/2)*.09));
     return {transform:'translate3d('+(dx+arc)+'px,'+dy+'px,0) scale('+(1+(sx-1)*a)+','+(1+(sy-1)*a)+')',opacity:Math.max(0,Math.min(1,q*1.55)),offset:t};
   });
   panel.dataset.glassMorph=closing?'close':'open';
   const origin=panel.style.transformOrigin;
   panel.style.transformOrigin=x+'px '+y+'px';
   const animation=panel.animate(frames,{duration:closing?175:280,easing:'linear',fill:'both'});
   const job={animation,closing,done,origin};
   running.set(panel,job);
   animation.onfinish=()=>{
     if(running.get(panel)!==job)return;
     running.delete(panel);animation.cancel();panel.style.transformOrigin=origin;
     delete panel.dataset.glassMorph;job.done();
   };
 }
 function finishOpening(panel){
   const job=running.get(panel);
   if(job&&!job.closing)job.animation.finish();
 }
 return {morph,finishOpening};
})();
