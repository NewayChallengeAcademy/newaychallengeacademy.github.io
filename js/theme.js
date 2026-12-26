// Run in the head before the page paints. No account or storage access is required.
(() => {
  'use strict';
  const root = document.documentElement;
  const key = 'neway.appearance.v1';
  const positionKey = 'neway.appearance.position';
  const scheme = window.matchMedia?.('(prefers-color-scheme: dark)');
  const tint = document.querySelector('meta[name="theme-color"]');
  const daylight = tint?.content || '#fffdf6';
  const titles = {auto:'Auto', light:'Light', dark:'Dark'};
  function read(name, defaultValue) {
    try { return localStorage.getItem(name) ?? defaultValue; }
    catch { return defaultValue; }
  }
  function save(name, value) {
    try { localStorage.setItem(name, value); } catch { /* Private browsing */ }
  }
  const valid = v => v === 'dark' || v === 'light' ? v : 'auto';
  const system = () => scheme?.matches ? 'dark' : 'light';
  let preference = valid(read(key,'auto'));
  let refresh;
  function apply() {
    const mode = preference === 'auto' ? system() : preference;
    root.dataset.theme = mode;
    root.dataset.appearance = preference;
    if (tint) tint.content = mode === 'dark' ? '#0e1726' : daylight;
    refresh?.(mode);
  }
  apply();
  if (scheme?.addEventListener) scheme.addEventListener('change',apply);
  else scheme?.addListener?.(apply);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      preference = valid(event.newValue);
      apply();
    }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) preference = valid(read(key, preference));
    apply();
  });

  function mount() {
    const icons = {
      light: 'M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
      dark: 'M20.8 14.3A9.2 9.2 0 0 1 9.7 3.2 9 9 0 1 0 20.8 14.3ZM17 3v5m-2.5-2.5h5',
      auto: 'M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm8 13v3m-4 0h8',
      check: 'm5 12 4.5 4.5L19 7', arrow: 'm6 14 6-6 6 6'
    };
    function svg(name) {
      const ns = 'http://www.w3.org/2000/svg';
      const icon = document.createElementNS(ns,'svg');
      icon.setAttribute('viewBox','0 0 24 24');
      icon.setAttribute('aria-hidden','true');
      const path = document.createElementNS(ns,'path');
      path.setAttribute('d',icons[name]);
      icon.append(path);
      return icon;
    }
    function make(tag, parent, type, label) {
      const item = document.createElement(tag);
      item.className = type;
      if (tag === 'button') item.type = 'button';
      if (label) item.textContent = label;
      parent.append(item);
      return item;
    }
    const dock = make('div',document.body,'theme-dock');
    dock.id = 'theme-dock';
    const trigger = make('button',dock,'th-trigger');
    const badge = make('span',trigger,'th-badge');
    const text = make('span',trigger,'th-label');
    trigger.append(svg('arrow'));
    const menu = make('div',dock,'th-panel');
    menu.hidden = true;
    menu.id = 'theme-panel';
    menu.setAttribute('role','group');
    menu.setAttribute('aria-label','Appearance');
    trigger.setAttribute('aria-controls',menu.id);
    trigger.setAttribute('aria-expanded','false');
    make('div',menu,'th-heading','Appearance');
    const options = {};
    for (const name of ['auto','light','dark']) {
      const b = make('button',menu,'th-choice');
      b.append(svg(name));
      make('span',b,'th-name',name==='auto' ? 'Use device theme' : titles[name]);
      b.append(svg('check'));
      options[name] = b;
      b.addEventListener('click',() => {
        preference = name;
        save(key,name);
        apply();
        close(true);
      });
    }
    const note = make('div',menu,'th-note');
    note.setAttribute('aria-live','polite');
    refresh = mode => {
      for (const [name,b] of Object.entries(options)) b.setAttribute('aria-pressed',String(name===preference));
      trigger.setAttribute('aria-label','Change theme, '+titles[preference]+(preference==='auto'?' ('+mode+')':''));
      trigger.title = 'Change theme · Drag to move';
      badge.replaceChildren(svg(mode));
      text.textContent = titles[preference];
      note.textContent = 'Device is set to '+titles[system()]+'.';
    };
    apply();

    // Allow a swipe along the bottom. Reserve the corners used by Notes and Orbit.
    const clamp = (x,min,max) => Math.max(min,Math.min(x,max));
    const saved = parseFloat(read(positionKey,''));
    let fraction = Number.isFinite(saved) ? clamp(saved,0,1) : null;
    function bounds() {
      const pad = 12;
      const width = root.clientWidth;
      const left = document.querySelector('#field-shortcut, #study-launch')?.getBoundingClientRect();
      const right = document.getElementById('orbit-button')?.getBoundingClientRect();
      const min = left?.width ? left.right+10 : pad;
      const max = (right?.width ? right.left-10 : width-pad) - trigger.offsetWidth;
      const centre = (width-trigger.offsetWidth)/2;
      if (min>=max) return {min:centre,max:centre,home:centre};
      return {min,max,home:left?.width && !document.getElementById("study-launch") ? (width<600 ? clamp(centre,min,max) : min) : max};
    }
    function place() {
      const {min,max,home} = bounds();
      const x = fraction===null ? home : min+fraction*(max-min);
      dock.style.left = Math.round(x)+'px';
      if (!menu.hidden) {
        const pos = clamp(x+(trigger.offsetWidth-menu.offsetWidth)/2,10,root.clientWidth-menu.offsetWidth-10);
        menu.style.left = Math.round(pos-x)+'px';
      }
    }
    function close(restoreFocus) {
      if (menu.hidden) return;
      menu.hidden = true;
      trigger.setAttribute('aria-expanded','false');
      if (restoreFocus) trigger.focus({preventScroll:true});
    }
    function open() {
      menu.hidden = false;
      trigger.setAttribute('aria-expanded','true');
      place();
      options[preference].focus({preventScroll:true});
    }
    let drag, moved = false;
    trigger.addEventListener('pointerdown',e=>{
      if (e.button!==0 || !e.isPrimary) return;
      moved=false;
      drag={id:e.pointerId,x:e.clientX,start:dock.getBoundingClientRect().left};
      trigger.setPointerCapture?.(e.pointerId);
    });
    trigger.addEventListener('pointermove',e=>{
      if (!drag || drag.id!==e.pointerId) return;
      const dx=e.clientX-drag.x;
      if (!moved && Math.abs(dx)<7) return;
      moved=true;
      close(false);
      const {min,max} = bounds();
      if (max>min) fraction=clamp((drag.start+dx-min)/(max-min),0,1);
      place();
    });
    function release(e) {
      if (drag?.id!==e.pointerId) return;
      if (moved && fraction!==null) save(positionKey,String(fraction));
      drag=null;
    }
    trigger.addEventListener('pointerup',release);
    trigger.addEventListener('pointercancel',release);
    trigger.addEventListener('click',e=>{
      if (e.detail && moved) { moved=false;return; }
      if (menu.hidden) open(); else close(true);
    });
    document.addEventListener('pointerdown',e=>{if (!dock.contains(e.target)) close(false);},true);
    document.addEventListener('focusin',e=>{if (!dock.contains(e.target)) close(false);});
    dock.addEventListener('keydown',e=>{
      if (e.key==='Escape') { e.preventDefault(); close(true);return; }
      if (!['ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
      e.preventDefault();
      if (menu.hidden) return open();
      const list = Object.values(options);
      let n = list.indexOf(document.activeElement);
      n = e.key==='Home'?0:e.key==='End'?2:(n+(e.key==='ArrowDown'?1:2))%3;
      list[n].focus({preventScroll:true});
    });
    window.addEventListener('hashchange',()=>{close(false);requestAnimationFrame(place);});
    window.addEventListener('resize', place);
    window.addEventListener('pageshow', place);
    document.fonts?.ready?.then(place);
    if ('ResizeObserver' in window) {
      const watch = new ResizeObserver(place);
      for (const item of [trigger,document.getElementById('field-shortcut'),document.getElementById('orbit-button')]) if (item) watch.observe(item);
    }
    place();
  }
  document.addEventListener('DOMContentLoaded',mount,{once:true});
})();
