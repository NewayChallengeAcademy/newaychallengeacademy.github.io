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
    lens.style.width = width + 'px';
    lens.style.transform = next;
    target = link;
    nav.classList.add('has-lens');
    if (!old) return;
    // The leading edge stretches and catches a highlight, then settles.
    animation = lens.animate([
      {...old,scale:'1 1',borderRadius:'24px'},
      {scale:'1.12 .91',borderRadius:'33% 52% 48% 43% / 52% 44% 56% 48%',offset:.45},
      {scale:'.986 1.05',borderRadius:'24px',offset:.87},
      {transform:next,width:width+'px',scale:'1 1',borderRadius:'24px'}
    ],{duration:480,easing:'cubic-bezier(.28,.78,.15,1)',id:'refraction'});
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
