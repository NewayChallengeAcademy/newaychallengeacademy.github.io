// Run in the head before the page paints. No account or storage access is required.
(() => {
  'use strict';
  const root = document.documentElement;
  const key = 'neway.appearance.v1';
  const positionKey = 'neway.appearance.position.right';
  const glassKey = 'neway.appearance.glass.v1';
  const scheme = window.matchMedia?.('(prefers-color-scheme: dark)');
  const solidMode = window.matchMedia?.('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)');
  const systemSolid = () => !!solidMode?.matches;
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
  let glass = read(glassKey,'on') !== 'off';
  let refresh;
  function apply() {
    const mode = preference === 'auto' ? system() : preference;
    root.dataset.theme = mode;
    root.dataset.appearance = preference;
    const material = glass && !systemSolid() ? 'on' : 'off';
    const changed = root.dataset.glass !== material;
    root.dataset.glass = material;
    if (changed) window.dispatchEvent(new Event('neway:glasschange'));
    if (tint) tint.content = mode === 'dark' ? '#0e1726' : daylight;
    refresh?.(mode);
  }
  apply();
  for (const query of [scheme,solidMode]) {
    if (query?.addEventListener) query.addEventListener('change',apply);
    else query?.addListener?.(apply);
  }
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === glassKey || event.key === null) {
      preference = valid(read(key,'auto'));
      glass = read(glassKey,'on') !== 'off';
      apply();
    }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      preference = valid(read(key, preference));
      glass = read(glassKey,glass ? 'on' : 'off') !== 'off';
    }
    apply();
  });

  function mount() {
    const icons = {
      light: 'M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
      dark: 'M20.8 14.3A9.2 9.2 0 0 1 9.7 3.2 9 9 0 1 0 20.8 14.3Z',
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
    // The Story Lab already binds this button to the current lesson. Keep
    // the actual button (and its handler) when moving it into the dock.
    const labNotes = document.querySelector('#bar #notes');
    const settings = document.querySelector('#bar .header-settings');
    if (labNotes) {
      labNotes.id = 'field-shortcut';
      labNotes.className = 'lab-shortcut';
    }
    const notes = document.getElementById('field-shortcut');
    if (notes) {
      notes.title = 'Open notes';
      notes.setAttribute('aria-haspopup','dialog');
    }
    const small = matchMedia('(max-width:839px)');
    const pinned = () => small.matches || (!!labNotes && document.body.classList.contains('playing'));
    const trigger = make('button',dock,'th-trigger');
    const badge = make('span',trigger,'th-badge');
    badge.append(svg('light'),svg('dark'));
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
    const scene = make('div',menu,'th-scene');
    const rail = make('div',scene,'th-mode-rail');
    const lens = make('span',rail,'th-lens');
    lens.setAttribute('aria-hidden','true');
    make('span',lens,'th-eclipse');
    rail.setAttribute('role','group');
    rail.setAttribute('aria-label','Light or dark appearance');
    function select(name) {
      preference = name;
      save(key,name);
      apply();
    }
    for (const name of ['light','dark','auto']) {
      const b = make('button',name==='auto'?menu:rail,'th-choice');
      b.dataset.mode=name;
      if(name!=='auto'){b.setAttribute('aria-label',titles[name]);b.title=titles[name]}
      b.append(svg(name));
      make('span',b,'th-name',name==='auto' ? 'Use device theme' : titles[name]);
      b.append(svg('check'));
      options[name] = b;
      b.addEventListener('click',() => select(name));
    }
    // Use the same native, draggable switch as the science tools.
    const effects = make('label',menu,'th-glass-setting');
    make('span',effects,'th-name','Glass effects');
    const track = make('span',effects,'glass-switch');
    const checkbox = make('input',track,'th-glass-input');
    checkbox.type = 'checkbox';
    checkbox.setAttribute('role','switch');
    checkbox.setAttribute('aria-label','Glass effects');
    const grip = make('span',track,'');
    grip.setAttribute('aria-hidden','true');
    checkbox.addEventListener('change',() => {
      glass = checkbox.checked;
      save(glassKey,glass ? 'on' : 'off');
      apply();
    });
    const note = make('div',menu,'th-note');
    note.setAttribute('aria-live','polite');
    refresh = mode => {
      rail.dataset.mode=mode;
      for (const [name,b] of Object.entries(options)) b.setAttribute('aria-pressed',String(name===preference));
      trigger.setAttribute('aria-label','Change theme, '+titles[preference]+(preference==='auto'?' ('+mode+')':''));
      trigger.title = pinned() ? 'Tap for appearance · Swipe for light or dark' : 'Change theme · Drag to move';
      badge.dataset.mode=mode;
      text.textContent = titles[preference];
      checkbox.checked = root.dataset.glass === 'on';
      checkbox.setAttribute('aria-checked',String(checkbox.checked));
      checkbox.disabled = systemSolid();
      note.textContent = systemSolid() ? 'Solid controls follow your device accessibility settings.' : preference==='auto' ? 'Following your device · '+titles[mode] : titles[mode]+' mode is on.';
    };
    apply();

    // Group appearance beside Notes and Orbit. Keep manual positioning to the left free.
    const clamp = (x,min,max) => Math.max(min,Math.min(x,max));
    const saved = parseFloat(read(positionKey,''));
    let fraction = Number.isFinite(saved) ? clamp(saved,0,1) : null;
    function bounds() {
      const pad = 12;
      const width = root.clientWidth;
      const orbit = document.getElementById('orbit-button');
      const thumb = document.querySelector('body > .thumb-menu');
      // Layout offsets stay still as the adjacent glass enlarges on touch.
      const bound = notes?.offsetWidth ? notes.offsetLeft - 9 : orbit?.offsetWidth ? orbit.offsetLeft - 9 : width - pad;
      const max = Math.max(2, bound - trigger.offsetWidth);
      // Reserve the floating menu's touch area even for saved custom positions.
      const reserved = thumb?.offsetWidth ? thumb.offsetLeft + thumb.offsetWidth + 12 : pad;
      return {min:Math.min(reserved,max), max, home:max};
    }
    function place() {
      let x;
      if (pinned()) {
        dock.style.left = '';
        x = dock.getBoundingClientRect().left;
      } else {
        const {min,max,home} = bounds();
        x = fraction===null ? home : min+fraction*(max-min);
        dock.style.left = Math.round(x)+'px';
      }
      if (!menu.hidden) {
        const pos = clamp(x+(trigger.offsetWidth-menu.offsetWidth)/2,10,root.clientWidth-menu.offsetWidth-10);
        menu.style.left = Math.round(pos-x)+'px';
      }
    }
    function close(restoreFocus) {
      if (menu.hidden || trigger.getAttribute('aria-expanded')==='false') return;
      trigger.setAttribute('aria-expanded','false');
      const hide=()=>{if(trigger.getAttribute('aria-expanded')==='false')menu.hidden=true;};
      if (restoreFocus) trigger.focus({preventScroll:true});
      if(window.NewayGlassMotion)window.NewayGlassMotion.morph(menu,trigger,true,hide);else hide();
    }
    function open() {
      menu.hidden = false;
      trigger.setAttribute('aria-expanded','true');
      place();
      rail.dispatchEvent(new Event('neway:reveal'));
      options[preference].focus({preventScroll:true});
      window.NewayGlassMotion?.morph(menu,trigger);
    }
    let drag, moved = false;
    trigger.addEventListener('pointerdown',e=>{
      if (e.button!==0 || !e.isPrimary) return;
      moved=false;
      // On phones the badge is a direct switch. On desktop the entire
      // control can still be repositioned along the lower edge.
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,pinned:pinned(),
        initial:root.dataset.theme==='dark'?1:0,travel:badge.offsetWidth/2||30,
        start:dock.getBoundingClientRect().left};
      trigger.setPointerCapture?.(e.pointerId);
    });
    trigger.addEventListener('pointermove',e=>{
      if (!drag || drag.id!==e.pointerId) return;
      const dx=e.clientX-drag.x;
      if (!moved && Math.abs(dx)<7) return;
      if (drag.pinned && !moved && Math.abs(dx)<Math.abs(e.clientY-drag.y)) return;
      moved=true;
      close(false);
      if (drag.pinned) {
        drag.progress=clamp(drag.initial+dx/drag.travel,0,1);
        badge.style.setProperty('--day-swipe',drag.progress*100+'%');
        badge.classList.add('sliding');
        return;
      }
      const {min,max} = bounds();
      if (max>min) fraction=clamp((drag.start+dx-min)/(max-min),0,1);
      place();
    });
    function release(e) {
      if (drag?.id!==e.pointerId) return;
      if (drag.pinned) {
        badge.classList.remove('sliding');
        badge.style.removeProperty('--day-swipe');
        if (moved && e.type==='pointerup' && Math.abs(drag.progress-drag.initial)>.45)
          select(drag.initial?'light':'dark');
      } else if (moved && fraction!==null) save(positionKey,String(fraction));
      drag=null;
    }
    trigger.addEventListener('pointerup',release);
    trigger.addEventListener('pointercancel',release);
    trigger.addEventListener('lostpointercapture',release);
    trigger.addEventListener('click',e=>{
      if (e.detail && moved) { moved=false;return; }
      if (trigger.getAttribute('aria-expanded')==='false') open(); else close(true);
    });
    document.addEventListener('pointerdown',e=>{if (!dock.contains(e.target)) close(false);},true);
    document.addEventListener('focusin',e=>{if (!dock.contains(e.target)) close(false);});
    dock.addEventListener('keydown',e=>{
      if (e.key==='Escape') { e.preventDefault(); close(true);return; }
      if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      if (menu.hidden) return open();
      const list = [...Object.values(options), ...(checkbox.disabled ? [] : [checkbox])];
      let n = list.indexOf(document.activeElement);
      n = e.key==='Home'?0:e.key==='End'?list.length-1:(n+(['ArrowDown','ArrowRight'].includes(e.key)?1:list.length-1)+list.length)%list.length;
      list[n].focus({preventScroll:true});
    });
    // Keep story choices unobstructed. In full-screen play the two
    // shortcuts occupy real space in the existing toolbar, above the scene.
    if (labNotes && settings) {
      let inBar;
      const arrange = () => {
        if (pinned() === inBar) return;
        inBar = pinned();
        close(false);
        badge.classList.remove('sliding');
        badge.style.removeProperty('--day-swipe');
        drag = null;
        moved = false;
        if (inBar) settings.before(dock,labNotes);
        else document.body.append(dock,labNotes);
        apply();
        place();
      };
      arrange();
      small.addEventListener?.("change",arrange);
      new MutationObserver(arrange).observe(document.body,{attributes:true,attributeFilter:['class']});
    }
    if(!labNotes){
      const host=document.querySelector('.header .navigation');
      const anchor=host?.querySelector('.header-settings');
      const arrange=()=>{
        if(!anchor||!notes)return;
        const orbit=document.getElementById('orbit-button');
        close(false);
        if(small.matches){anchor.before(dock,notes);if(orbit)anchor.before(orbit)}
        else{document.body.append(dock,notes);if(orbit)document.body.append(orbit)}
        apply();place();
      };
      arrange();small.addEventListener?.('change',arrange);
    }
    window.addEventListener('hashchange',()=>{close(false);requestAnimationFrame(place);});
    window.addEventListener('resize', place);
    window.addEventListener('pageshow', place);
    document.fonts?.ready?.then(place);
    if ('ResizeObserver' in window) {
      const watch = new ResizeObserver(place);
      for (const item of [trigger,notes,document.getElementById('orbit-button'),document.querySelector('#menu,#navOpen')]) if (item) watch.observe(item);
    }
    place();
  }
  document.addEventListener('DOMContentLoaded',mount,{once:true});
})();
