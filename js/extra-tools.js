(() => {
  'use strict';
  // Preserve existing bookmarks from the period when Story Lab was at the root.
  function gameLink() {
    if (/^#(?:grades|grade|subject|unit|sim|play|circle)(?:\/|$)/.test(location.hash) ||
        (!location.hash && new URLSearchParams(location.search).has('book'))) {
      location.replace('games.html' + location.search + location.hash);
    }
  }
  gameLink();
  window.addEventListener('hashchange',gameLink);
  const find = id => document.getElementById(id);
  const sheet = find('study-drawer');
  find('study-launch').onclick = () => sheet.showModal();
  sheet.addEventListener('click',event=>{
    if(event.target.closest('a,button'))sheet.close();
  },true);
  find('study-notes-link').onclick = () => window.fieldNotes({});
  // The same slider and circle can be controlled by typing a radius in cm.
  const input=find('radius-number'), slider=find('radius');
  const value=r=>Number(r.toFixed(4)).toString();
  function update(r, scale=Math.max(10,Math.ceil(r))) {
    slider.max=scale;
    slider.value=r;
    find('circle').style.width=find('circle').style.height=(150*r/scale+8)+'px';
    find('area').textContent=(Math.PI*r*r).toFixed(2)+' cm²';
    find('circumference').textContent=(2*Math.PI*r).toFixed(2)+' cm';
    find('circle-help').textContent=r>10?'Circle shown to scale. Slider goes up to '+value(scale)+' cm.':'Double the radius → four times the area.';
    input.removeAttribute('aria-invalid');
  }
  input.addEventListener('input',()=>{
    const r=input.valueAsNumber;
    if (!input.validity.valid || !Number.isFinite(r)) {
      input.setAttribute('aria-invalid','true');
      find('circle-help').textContent='Enter a radius from 0.1 to 10,000 cm.';
      find('area').textContent=find('circumference').textContent='—';
      return;
    }
    update(r);
  });
  slider.addEventListener('input',()=>{
    const r=Math.round(Number(slider.value)*10)/10;
    input.value=value(r);
    update(r, Number(slider.max));
  });
})();
