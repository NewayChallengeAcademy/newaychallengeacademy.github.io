// Neway glass motion: overdamped tracking, lively release, no perpetual RAF.
const newayGlassSpring = (render, reduced) => {
  let value, target, velocity, frame=0, last=0, held=false;
  const settle=()=>{if(frame)cancelAnimationFrame(frame);frame=0;value=target.slice();velocity=target.map(()=>0);render(value,velocity,held)};
  function tick(now){
    const dt=Math.min(.032,Math.max(.001,(now-last)/1000));last=now;
    let moving=false;
    for(let i=0;i<value.length;i++){
      velocity[i]+=( (target[i]-value[i])*(held?420:320)-velocity[i]*(held?38:27))*dt;
      value[i]+=velocity[i]*dt;
      if(Math.abs(target[i]-value[i])>.025||Math.abs(velocity[i])>.08)moving=true;
    }
    render(value,velocity,held);
    if(moving)frame=requestAnimationFrame(tick);else settle();
  }
  return (next,press=false,instant=false)=>{
    held=press; target=next;
    if(!value||instant||reduced()){settle();return}
    if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
  };
};
// Drive the optical highlight and asymmetric stretch from the actual spring
// velocity. No looping shimmer: the drop becomes quiet when it settles.
function newayWaterOptics(element, velocity, held) {
  const speed=Math.min(1,Math.hypot(velocity[0],velocity[1])/480);
  const direction=Math.max(-1,Math.min(1,velocity[0]/360));
  const energy=Math.max(speed,held?.38:0);
  element.style.setProperty('--water-angle', (32+direction*76)+'deg');
  element.style.setProperty('--water-glint', (50+direction*38)+'%');
  element.style.setProperty('--water-energy', energy.toFixed(3));
  element.style.setProperty('--water-lean', (direction*5)+'deg');
  return {stretch:speed*.21,direction};
}
// Desktop and touch navigation share the same destinations and motion.
(() => {
  'use strict';
  const nav=document.querySelector('.school-tabs'),menu=document.querySelector('#menu,#navOpen');
  if(!nav||!menu)return;
  if(!menu.querySelector('svg')){
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
    const path=document.createElementNS(icon.namespaceURI,'path');path.setAttribute('d','M4 6h16M4 12h16M4 18h16');icon.append(path);
    menu.replaceChildren(icon);
  }
  const mobile=matchMedia('(max-width:839px)'), motion=matchMedia('(prefers-reduced-motion:no-preference)');
  const original=[...nav.querySelectorAll('a')];
  const key='neway.tab-transition';
  const icons=[
    'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
    'M2 9 12 3l10 6H2ZM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18',
    'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-12 4h2m4 0h2m-8 3h2',
    'M12 6Q7 2 2 5v15q5-3 10 1 5-4 10-1V5q-5-3-10 1v15',
    'M9 3h6m-5 0v6L4 19q-1 2 1 2h14q2 0 1-2L14 9V3M7 14h10',
    'M4 4h16v16H4zM10 8l6 4-6 4z'
  ];
  const labels=['Home','School','Life','Library','Study','Stories'];
  const dock=document.createElement('nav');
  dock.className='pocket-tabs';
  dock.setAttribute('aria-label','Main navigation');
  for(const [i,old] of original.entries()){
    const item=old.cloneNode(false);
    item.setAttribute('aria-label',old.textContent.trim());
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
    const path=document.createElementNS(icon.namespaceURI,'path');path.setAttribute('d',icons[i]);
    icon.append(path);
    const caption=document.createElement('span');caption.textContent=labels[i];
    item.append(icon,caption);dock.append(item);
  }
  document.body.append(dock);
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
    panel.addEventListener('click',e=>{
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
    const links=[...rail.querySelectorAll('a')],selected=links.find(a=>a.hasAttribute('aria-current'));
    if(!selected)continue;
    const lens=document.createElement('span');
    lens.className='nav-lens';lens.setAttribute('aria-hidden','true');rail.prepend(lens);
    let active,signature;
    const spring=newayGlassSpring(([x,y,sx,sy],v,held)=>{
      const {stretch,direction}=newayWaterOptics(lens,v,held);
      lens.style.transform=`translate3d(${x}px,${y}px,0) scale(${sx*(1+stretch)},${sy*(1-stretch*.34)}) skewX(${direction*5}deg)`;
      lens.classList.toggle('flowing',held||stretch>.015);
    },()=>!motion.matches||document.documentElement.dataset.glass==='off');
    function place(item,flow=false,press=false,pointer){
      if(!item?.offsetWidth||!lens.offsetWidth)return;
      const box=item.getBoundingClientRect(),area=rail.getBoundingClientRect();
      const center=pointer==null?box.x+box.width/2:Math.max(area.left+box.width/2,Math.min(area.right-box.width/2,pointer));
      const x=center-area.x-rail.clientLeft-lens.offsetWidth/2;
      const y=box.y-area.y-rail.clientTop+box.height/2-lens.offsetHeight/2;
      const sx=(box.width-(rail===dock?1:0))/lens.offsetWidth*(press?1.14:1);
      const sy=box.height/lens.offsetHeight*(press?1.18:1);
      const next=[x,y,sx,sy],sig=next.join(',')+press;
      if(signature===sig&&item===active)return;
      active=item;signature=sig;rail.classList.add('has-lens');
      spring(next,press,!flow);
    }
    if(previous!=null&&links[previous]!==selected)place(links[previous]);
    place(selected,true);
    let finger;
    const under=e=>links.find(link=>{const r=link.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top-15&&e.clientY<=r.bottom+15});
    rail.addEventListener('pointerdown',e=>{
      const a=e.target.closest('a');
      if(!a||!e.isPrimary||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||rail.closest('dialog'))return;
      finger={id:e.pointerId,x:e.clientX,link:a,drag:false};
      a.setPointerCapture?.(e.pointerId);place(a,true,true);
    });
    rail.addEventListener('pointermove',e=>{
      if(!finger||e.pointerId!==finger.id)return;
      if(Math.abs(e.clientX-finger.x)>6)finger.drag=true;
      const a=under(e);if(a)place(a,true,true,e.clientX);
    });
    const release=e=>{
      if(!finger||e.pointerId!==finger.id)return;
      const f=finger;finger=null;
      const dest=e.type==='pointerup'?under(e):null;
      place(dest||selected,true);
      if(e.type==='pointerup'&&(f.drag||!dest)){
        const stop=event=>{if(event.detail){event.preventDefault();event.stopImmediatePropagation();clean()}};
        const clean=()=>{rail.removeEventListener('click',stop,true);rail.removeEventListener('pointerdown',clean,true)};
        rail.addEventListener('click',stop,true);rail.addEventListener('pointerdown',clean,true);setTimeout(clean,410);
        dest?.click();
      }
    };
    for(const name of ['pointerup','pointercancel','lostpointercapture'])rail.addEventListener(name,release);
    rail.addEventListener('click',e=>{
      const a=e.target.closest('a');
      if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      try{sessionStorage.setItem(key,JSON.stringify({from:links.indexOf(selected),to:links.indexOf(a),at:Date.now()}))}catch{}
    });
    function enter(e){
      const a=e.target.closest('a');
      if(!finger&&a&&!rail.closest('dialog')&&e.pointerType!=='touch')place(a,true);
    }
    if(rail===nav)rail.addEventListener('pointerover',enter);
    rail.addEventListener('focusin',enter);
    rail.addEventListener('pointerleave',()=>{if(!finger)place(selected,true)});
    rail.addEventListener('focusout',e=>{if(!finger&&!rail.contains(e.relatedTarget))place(selected,true)});
    const measure=()=>{if(!finger)place(active||selected)};
    if(window.ResizeObserver)new ResizeObserver(measure).observe(rail);
    window.addEventListener('resize',measure,{passive:true});
    window.addEventListener('pageshow',e=>{if(e.persisted)place(selected)});
    motion.addEventListener?.('change',()=>{signature=null;place(selected,false)});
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
  function glass(tag,prop,w,h,zoom,lip,flare){
    // Draw at double resolution, then map the field into local CSS pixels.
    const c=document.createElement('canvas');
    c.width=w*2;c.height=h*2;
    const ctx=c.getContext('2d');
    if(!ctx)return;
    const map=ctx.createImageData(c.width,c.height);
    const span=Math.max(0,(w-h)*.5),R=h*.5;
    const reach=Math.max(w*.5*zoom+R*lip,R*(zoom+flare))+.5;
    for(let j=0,n=0;j<c.height;j++){
      const y=(j+.5)*.5-R;
      for(let i=0;i<c.width;i++,n+=4){
        const x=(i+.5)*.5-w*.5;
        const dx=x-Math.max(-span,Math.min(span,x));
        const u2=Math.min(1,(dx*dx+y*y)/(R*R));
        const edge=u2*u2*u2;
        const lateral=tag==='slide'?Math.pow(Math.abs(dx/R),2.8):1;
        // The field is continuous around the semicircular ends. The
        // vertical component wraps a horizontal line up both side walls.
        map.data[n]=127.5-127.5*(x*zoom+dx*lip*edge)/reach;
        map.data[n+1]=127.5-127.5*y*(zoom+flare*edge*u2*lateral)/reach;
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
    if(['press','slide','switch'].includes(tag))add(filter,'feGaussianBlur',{stdDeviation:tag==='switch'?.42:.32});
    document.documentElement.style.setProperty(prop,'url("#'+id+'")');
    return resize;
  }
  try{
    glass('key','--bend-key',46,46,.07,.34,.58);
    const button=document.querySelector('#menu,#navOpen');
    if(button){
      const normal=glass('wide','--bend',105,50,.10,.285,.56);
      glass('loupe','--bend-loupe',168,168,.5,.055,.075);
      const fit=()=>{
        normal?.(innerWidth<360?54:105,50);
      };
      fit();window.addEventListener('resize',fit,{passive:true});
    }
    const nav=document.querySelector('.school-tabs .nav-lens');
    if(nav){
      const fit=glass('tab','--bend-tab',98,40,.027,.18,.67);
      const update=()=>{if(nav.offsetWidth)fit?.(nav.offsetWidth,nav.offsetHeight)};
      update();
      if(window.ResizeObserver)new ResizeObserver(update).observe(nav);
    }
    glass('pocket','--bend-pocket',54,50,.018,.12,.36);
    glass('slide','--bend-slide',54,35,.015,.18,1.75);
    glass('switch','--bend-switch',66,42,-.04,.13,.13);
    const fitPress=glass('press','--bend-press',132,54,.025,.18,.71);
    document.addEventListener('glass-size',e=>fitPress?.(e.detail.w,e.detail.h));
  }catch{} // Simple frosted controls still work if a browser blocks canvas.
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
      if(!opened){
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
        button.classList.remove('menu-press');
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
    if(node.closest('input,textarea,select,[contenteditable],body > #theme-dock .th-trigger,canvas,video,audio,iframe,[draggable=true],[role=slider],.ns-drag,.glass-switch,.orbit-live,.bd-party,.playing #app,#note-workspace'))return;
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
 const query='#theme-dock .th-trigger,#field-shortcut,#orbit-button,.header-settings,.pocket-tabs .thumb-menu,.pocket-tabs a,.stage-icon,.badge,.glass-switch';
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

// Persistent moving selection on study and lab selectors. Use a pseudo-element
// so existing modules that iterate their exact button children are untouched.
(()=>{
 const query='.sp-tabs,.ns-picker,.xp-pick,.nx-modes,.th-mode-rail', reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const installed=new WeakSet();
 function init(group){
   if(installed.has(group))return;installed.add(group);
   let drag=null,suppress=false;
   const buttons=()=>[...group.querySelectorAll(':scope > button')].filter(b=>!b.disabled&&b.offsetWidth);
   const theme=group.matches('.th-mode-rail');
   const selected=()=>buttons().find(b=>theme?b.dataset.mode===group.dataset.mode:b.getAttribute('aria-pressed')==='true');
   const spring=newayGlassSpring(([x,y,w,h],v,held)=>{
     const {stretch,direction}=newayWaterOptics(group,v,held);
     group.style.setProperty('--selection-transform',`translate3d(${x}px,${y}px,0) scale(${w*(1+stretch)},${h*(1-stretch*.34)}) skewX(${direction*5}deg)`);
   },()=>reduce.matches||document.documentElement.dataset.glass==='off');
   function aim(button,press=false,point=null,instant=false){
     if(!button)return;
     const b=button.getBoundingClientRect(),g=group.getBoundingClientRect();
     // Layout dimensions remain accurate even when Appearance is morphing.
     const local=button.offsetParent===group&&!point;
     const cx=local?button.offsetLeft+button.offsetWidth/2:point?Math.max(g.left+b.width/2,Math.min(g.right-b.width/2,point.clientX))-g.left-group.clientLeft:b.left+b.width/2-g.left-group.clientLeft;
     const cy=local?button.offsetTop+button.offsetHeight/2:point?Math.max(g.top+b.height/2,Math.min(g.bottom-b.height/2,point.clientY))-g.top-group.clientTop:b.top+b.height/2-g.top-group.clientTop;
     group.classList.add('neway-selection');
     spring([cx-45,cy-20,button.offsetWidth/90*(press?1.10:1),button.offsetHeight/40*(press?1.14:1)],press,instant);
   }
   const refresh=()=>{if(!drag){const b=selected();if(b)aim(b);else group.classList.remove('neway-selection')}};
   const hit=e=>buttons().find(b=>{const r=b.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom});
   group.addEventListener('pointerdown',e=>{
     const b=e.target.closest('button');
     if(!b||!buttons().includes(b)||!e.isPrimary||e.button!==0)return;
     suppress=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,b};b.setPointerCapture?.(e.pointerId);aim(b,true);
   });
   group.addEventListener('pointermove',e=>{
     if(drag?.id!==e.pointerId)return;
     drag.moved ||= Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5;
     if(drag.moved)aim(hit(e)||drag.b,true,e);
   });
   function release(e){
     if(drag?.id!==e.pointerId)return;
     const d=drag;drag=null;
     if(e.type==='pointerup'&&d.moved){const b=hit(e);suppress=true;b?.click();setTimeout(()=>suppress=false,350)}
     refresh();
   }
   for(const name of ['pointerup','pointercancel','lostpointercapture'])group.addEventListener(name,release);
   group.addEventListener('click',e=>{if(suppress&&e.detail){e.preventDefault();e.stopImmediatePropagation();suppress=false}},true);
   new MutationObserver(refresh).observe(group,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed','disabled','hidden','data-mode']});
   if(window.ResizeObserver)new ResizeObserver(refresh).observe(group);
   reduce.addEventListener?.('change',refresh);refresh();
 }
 const scan=node=>{if(node.matches?.(query))init(node);node.querySelectorAll?.(query).forEach(init)};
 scan(document);new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1)scan(n)}).observe(document.body,{childList:true,subtree:true});
})();

// Trigger-centered popover motion, shared by appearance and notebook.
// The panel remains the original node, retaining input/focus and scroll state.
window.NewayGlassMotion = (() => {
 const running=new WeakMap(),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 function morph(panel,trigger,closing=false,done=()=>{}){
   const previous=running.get(panel);previous?.cancel();
   if(!trigger||!panel.animate||reduce.matches){done();return}
   const p=panel.getBoundingClientRect(),b=trigger.getBoundingClientRect();
   if(!p.width||!p.height||!b.width||!b.height){done();return}
   const x=(b.left+b.width/2)-(p.left+p.width/2),y=(b.top+b.height/2)-(p.top+p.height/2);
   const sx=b.width/p.width,sy=b.height/p.height;
   const frames=Array.from({length:25},(_,i)=>{
     const t=i/24;
     // Normalized damped spring, slight overshoot on entry; exact endpoints.
     const f=t===1?1:1-Math.exp(-7*t)*(Math.cos(10*t)+.7*Math.sin(10*t));
     const q=closing?t*t*(3-2*t):f, a=closing?q:1-q;
     return {transform:`translate3d(${x*a}px,${y*a}px,0) scale(${1+(sx-1)*a},${1+(sy-1)*a})`,opacity:Math.max(0,Math.min(1,1-a*.99)),offset:t};
   });
   panel.dataset.glassMorph=closing?'close':'open';
   const animation=panel.animate(frames,{duration:closing?270:430,easing:'linear',fill:'both'});
   running.set(panel,animation);
   animation.onfinish=()=>{if(running.get(panel)!==animation)return;running.delete(panel);animation.cancel();delete panel.dataset.glassMorph;done()};
 }
 return {morph};
})();
