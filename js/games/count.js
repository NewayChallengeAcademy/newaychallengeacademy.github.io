// Grade 1 · Unit 1. A passenger changes the count by one at each stop.
window.countStory = function countStory(root, ctx, report) {
  "use strict";
  const q = ctx.lesson || {};
  const start = Number(String(q.question || "").match(/\d+/)?.[0] || 9);
  const target = Number(q.answer || start + 1);
  const after = target > start;
  const limit = 16;
  let count = start, complete = false;
  const wheel = x => `<g transform="translate(${x} 163)">
    <circle r="23" fill="#192f50"/><circle r="14" fill="#fcfaf2"/>
    <circle r="9" fill="#8aabbf"/><circle r="4" fill="#192f50"/>
    <path d="M-3 -17Q-14 -17 -17 -6" stroke="#5f7291" fill="none" stroke-width="3" stroke-linecap="round"/>
  </g>`;
  const seats = Array.from({length:limit}, (_, i) => `
    <g transform="translate(${52 + i%8*45} ${i<8?53:109})">
      <rect x="-20" y="-23" width="40" height="45" rx="11" stroke="#af6429" stroke-width="2" fill="#376180"/>
      <path d="M-17 -9V-12Q-17 -20 -8 -20H5" stroke="#76b3cb" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M-16 18V10Q-16 6 -11 6H11Q16 6 16 10V18Z" fill="#203956"/>
      <g class="lamb-seat"><g class="lamb-nod" style="animation-delay:-${i*.7}s">
        <path d="M-15 21Q-18 8 -11 8Q-9 4 -2 6Q3 2 8 7Q16 7 15 20Z" fill="#fff5dc"/>
        <path d="M-12 -10Q-21 -9 -18 -1Q-13 2 -9 -3M12 -10Q21 -9 18 -1Q13 2 9 -3" fill="#d69464"/>
        <ellipse cy="1" rx="13" ry="14" fill="${["#af6649","#e29c6a","#8d5045","#ce8150"][i%4]}"/>
        <path d="M-12 -6C-20 -9 -13 -17 -8 -15Q-4 -22 2 -18Q9 -20 11 -14C18 -13 17 -6 12 -6Q9 -2 4 -6Q0 -3 -4 -6Q-9 -3 -12 -6" fill="#fff8e6"/>
        <g fill="#172442"><ellipse cx="-5" cy="0" rx="1.7" ry="2.4"/><ellipse cx="5" cy="0" rx="1.7" ry="2.4"/></g>
        <path d="M-4 6Q0 11 4 6" fill="none" stroke="#382237" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M-6 14L6 14L0 20Z" fill="${["#e75258","#22b7ab","#f29b24"][i%3]}"/>
      </g></g>
      <path d="M-17 20H17" stroke="#1f4059" stroke-width="3.5" stroke-linecap="round"/>
    </g>`).join("");
  root.innerHTML = `
    <div class="flock-trip" lang="am">
      
      <p class="ft-mission">${start} ጠቦቶች በአውቶቡሱ ውስጥ አሉ። ${after?"አንድ ጠቦት ይሳፈር።":"አንድ ጠቦት ይውረድ።"} ከዚያ እንጓዝ!</p>
      <svg class="ft-stage" viewBox="0 0 500 194" role="img" aria-label="የጠቦቶች አውቶቡስ">
        <ellipse cx="245" cy="181" rx="223" ry="9" fill="#192f50" opacity=".16"/>
        <g class="ft-bus">
          <path d="M19 151V42Q19 14 47 14H404Q447 14 457 65L469 128Q479 129 479 144V160H19Z" fill="#ffc342" stroke="#192f50" stroke-width="4"/>
          <path d="M27 32Q34 19 52 19H401" stroke="#fff3a5" stroke-linecap="round" stroke-width="5" fill="none"/>
          <path d="M409 92H455L461 122H409Z" fill="#266079" stroke="#192f50" stroke-width="3"/>
          <rect x="14" y="137" width="460" height="22" rx="6" fill="#ee7448" stroke="#192f50" stroke-width="3.5"/>
          <rect x="451" y="143" width="27" height="11" rx="5" fill="#fff6c9" stroke="#192f50" stroke-width="3"/>
          <rect x="11" y="112" width="12" height="17" rx="4" fill="#f3564f" stroke="#192f50" stroke-width="3"/>
          <path d="M385 23H415Q451 23 460 76L462 83H385Z" fill="#132755"/>
          <text class="ft-number" x="421" y="68" text-anchor="middle" fill="#fffcda" font-size="40" font-weight="900">0</text>
          ${seats}${wheel(93)}${wheel(396)}
        </g>
      </svg>
      <output class="ft-reading" aria-live="polite" aria-atomic="true"></output>
      <div class="ft-controls">
        <button type="button" aria-label="አንድ ጠቦት ይውረድ"><b>−</b> ይውረድ</button>
        <button type="button" aria-label="አንድ ጠቦት ይሳፈር"><b>＋</b> ይሳፈር</button>
        <button type="button">እንጓዝ! →</button>
      </div>
    </div>`;
  const panel = root.querySelector(".flock-trip");
  const [minus, plus, go] = panel.querySelectorAll("button");
  const passengers = panel.querySelectorAll(".lamb-seat");
  const number = panel.querySelector(".ft-number");
  const stage = panel.querySelector(".ft-stage");
  const status = panel.querySelector(".ft-reading");
  function draw(added = false) {
    if(!complete)report.changed?.();
    passengers.forEach((lamb, i) => {
      lamb.toggleAttribute("hidden", i >= count);
      lamb.classList.toggle("ft-board", added && i === count-1);
    });
    number.textContent = count;
    const reading=count===0?"አውቶቡሱ ባዶ ነው።":count===1?"አንድ ጠቦት በአውቶቡሱ ውስጥ አለ።":count+" ጠቦቶች በአውቶቡሱ ውስጥ አሉ።";
    stage.setAttribute("aria-label", reading);
    status.textContent=reading;
    minus.disabled = complete || count === 0;
    plus.disabled = complete || count === limit;
    go.disabled = complete;
  }
  minus.onclick = () => {if (!complete && count > 0) {count--;draw();}};
  plus.onclick = () => {if (!complete && count < limit) {count++;draw(true);}};
  go.onclick = () => {
    if (complete) return;
    if (count === target) {
      complete = true;
      panel.classList.add("ft-won");
      draw();
      report(true, start + (after?" + 1":" − 1") + " = " + target + "። " + (after?"አንድ ጠቦት ሲሳፈር ቁጥሩ በአንድ ይጨምራል።":"አንድ ጠቦት ሲወርድ ቁጥሩ በአንድ ይቀንሳል።"));
    } else {
      const fix = count < target ? "＋ ተጭነው ጠቦት ያሳፍሩ። እንደገና ይቁጠሩ።" : "− ተጭነው ጠቦት ያውርዱ። እንደገና ይቁጠሩ።";
      const explanation = after ? "ቀጣዩን ቁጥር ለማግኘት በ" + start + " ላይ አንድ እንጨምራለን።" : "ቀዳሚውን ቁጥር ለማግኘት ከ" + start + " አንድ እንቀንሳለን።";
      report(false, fix + " " + explanation);
    }
  };
  draw();
};
