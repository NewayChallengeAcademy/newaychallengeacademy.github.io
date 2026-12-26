// Grade 8 · Rational numbers. Values are the book's scenario, not live weather.
(() => {
  let uid = 0;
  window.tempStory = function tempStory(root,ctx,report) {
    const lesson=ctx.lesson;
    const match=String(lesson.question).replace(/−/g,"-").match(/(-?\d+)\s*°C.*?rises by\s*(\d+)\s*°C/i);
    const finish=Number(lesson.answer);
    const start=match?Number(match[1]):1-finish;
    const rise=match?Number(match[2]):finish-start;
    const max=Math.ceil((Math.max(Math.abs(start),finish)+3)/4)*4;
    const id="simien"+(++uid);
    const signed=n=>n<0?"−"+Math.abs(n):String(n);
    const at=n=>(n+max)*50/max;
    root.innerHTML=`
      
      <div class="sm-weather">
        <svg class="sm-view" role="img" aria-label="A gelada watches the sun rise over a weather station in the Simien Mountains" viewBox="0 0 500 145" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${id}sky" x2="0" y2="1"><stop stop-color="#594f9f"/><stop offset=".76" stop-color="#ffab8f"/></linearGradient>
            <linearGradient id="${id}day" x2="0" y2="1"><stop stop-color="#44afe2"/><stop offset=".83" stop-color="#dcfcf2"/></linearGradient>
          </defs>
          <path fill="url(#${id}sky)" d="M0 0H500V145H0Z"/>
          <path data-sm="sky" fill="url(#${id}day)" d="M0 0H500V145H0Z"/>
          <g class="sm-sun" data-sm="sun"><circle r="32" fill="#ffe387" opacity=".3"/><circle r="19" fill="#ffe287"/><circle r="14" fill="#ffedaa"/></g>
          <g class="sm-cloud" fill="#fff" opacity=".7"><path d="M123 41q2-9 15-9 9-21 30-5 13-5 19 6 9-1 13 8Z"/><path d="M303 48q3-8 10-7 9-12 20-3 13-2 17 10Z"/></g>
          <path fill="#697bac" d="M0 66 46 42 93 70 138 50 166 62 206 55 248 79 300 52 317 63 383 40 447 68 500 27V145H0Z"/>
          <path fill="#3a597b" d="M0 59 72 75 141 53 184 48 207 87 225 96 252 91 284 101 305 93 343 56 387 52 411 75 500 55V145H0Z"/>
          <path fill="#487e88" d="M184 48 198 84 176 73 167 98 131 108 141 53ZM343 56 358 76 379 102 372 71 387 52Z"/>
          <path fill="#78b481" d="m133 55 8-4 43-6 6 10-16-2-21 6ZM339 60l4-6 44-6 8 10-18-2-21 5Z"/>
          <path fill="#256264" d="M0 98 69 76 142 107 203 97 254 118 334 81 389 97 466 66 500 70V145H0Z"/>
          <path fill="#4e985f" d="M0 105Q70 88 190 117T500 84V145H0Z"/>
          <path fill="#a2ca70" d="M0 110Q115 97 209 123T500 103V145H0Z"/>
          <path data-sm="frost" fill="#d6f4ff" d="M0 110Q115 97 209 123T500 103V145H0Z"/>
          <g stroke="#173858" stroke-width="4" stroke-linecap="round"><path d="M356 111V44m-14 8h28"/><path d="M342 52v-5m28 5v5"/></g>
          <path fill="#fead4b" d="M357 40q17-9 31 2l-6 4 6 5q-15-9-31-2Z"/>
          <ellipse cx="86" cy="128" rx="54" ry="7" fill="#153052" opacity=".24"/>
          <path class="sm-tail" d="M105 113q47 22 36-9" stroke="#713e36" stroke-linecap="round" stroke-width="9" fill="none"/>
          <path fill="#6a3935" d="M43 125q-5-14 7-22 1-33 30-34 34 3 32 34 20 14 3 24Z"/>
          <path fill="#b56939" d="m46 104 3-15-6-3 8-14 11-7-3-6 16 1 4-7 17 10 12 6 8 17-6-1 5 24-14-8-6 9-15 7-16-9-8 4-2-12Z"/>
          <ellipse cx="79" cy="82" rx="23" ry="19" fill="#452f39"/>
          <path fill="#d47f52" d="M61 77q8-7 18 1 12-7 18-1l-7 11q6 13-11 13-16 0-11-13Z"/>
          <g class="sm-eyes" fill="#1b2031"><circle cx="71" cy="80" r="3"/><circle cx="87" cy="80" r="3"/></g>
          <path stroke="#452f39" fill="none" stroke-width="2" stroke-linecap="round" d="M74 93q5 5 10 0m-7-5h4"/>
          <path fill="#d84848" d="M79 110c-9-11-21 0 0 11 20-10 10-21 0-11"/>
          <path stroke="#492e39" stroke-width="7" stroke-linecap="round" d="M48 126h15m34 0h15"/>
          <rect x="10" y="9" rx="12" width="115" height="28" fill="#122757"/>
          <text x="67" y="28" fill="white" text-anchor="middle" font-size="16" font-weight="700">Simien • 08</text>
          <rect x="390" y="9" rx="13" width="100" height="43" fill="#fffdf4"/>
          <text data-sm="temp" x="440" y="38" fill="#132755" text-anchor="middle" font-size="24" font-weight="800"></text>
        </svg>
        <p class="sm-story" id="${id}-task">Help Gela send the midday forecast. Move right from ${signed(start)} °C to show a rise of ${rise} °C. Drag or use the buttons.</p>
        <div class="sm-line">
          <div class="sm-track"></div><div data-sm="fill" class="sm-progress"></div>
          ${Array.from({length:2*max+1},(_,i)=>{
            const v=i-max;
            return '<i class="sm-tick" style="left:'+at(v)+'%"></i>'+(v%(max/2)===0?'<b style="left:'+at(v)+'%">'+signed(v)+'</b>':'');
          }).join("")}
          <span class="sm-anchor" style="left:${at(start)}%"></span>
          <input data-sm="bar" type="range" min="${-max}" max="${max}" step="1" value="${start}" aria-label="Midday temperature in degrees Celsius" aria-describedby="${id}-task">
        </div>
        <div class="sm-row"><button data-sm="minus" type="button" aria-label="Cool by one degree">−1°</button><output data-sm="reading" aria-live="polite"></output><button data-sm="plus" type="button" aria-label="Warm by one degree">+1°</button><button data-sm="test" type="button">Send ↗</button></div>
      </div>`;
    const pick=k=>root.querySelector('[data-sm="'+k+'"]');
    const bar=pick("bar"),minus=pick("minus"),plus=pick("plus"),send=pick("test");
    let done=false;
    function refresh(){
      if(done)return;
      report.changed?.();
      const v=+bar.value,diff=v-start,f=Math.min(1,Math.max(0,diff/(max-start)));
      pick("sky").setAttribute("opacity",f);
      pick("sun").style.transform="translate("+(206+82*f)+"px,"+(78-53*Math.sin(f*1.57))+"px)";
      pick("frost").setAttribute("opacity",Math.max(0,Math.min(.8,-v*.18)));
      pick("temp").textContent=signed(v)+" °C";
      pick("reading").textContent=diff<0?"Fall of "+(-diff)+" °C":diff===0?"At dawn":"Rise of "+diff+" °C";
      pick("fill").style.left=at(Math.min(start,v))+"%";
      pick("fill").style.width=Math.abs(at(start)-at(v))+"%";
      minus.disabled=v<=-max;plus.disabled=v>=max;
      bar.setAttribute("aria-valuetext",signed(v)+" degrees Celsius");
    }
    bar.oninput=refresh;
    minus.onclick=()=>{if(!done&&+bar.value>-max){bar.stepDown();refresh()}};
    plus.onclick=()=>{if(!done&&+bar.value<max){bar.stepUp();refresh()}};
    send.onclick=()=>{
      if(done)return;
      const v=+bar.value;
      if(v===finish){
        done=true;
        bar.disabled=send.disabled=minus.disabled=plus.disabled=true;
        send.textContent="Sent ✓";
        report(true,"Gela sent the forecast! "+signed(start)+" + "+rise+" = "+finish+" °C. "+lesson.explanation);
      }else{
        const guide=v<start?"You moved below dawn’s reading. Move right past the starting mark.":v<0?"Move right to zero first.":v>finish?"Too warm. Move left until the rise matches "+rise+" °C.":"Keep moving right to finish the rise.";
        const rule="A rise adds to the starting temperature. From "+signed(start)+" °C it takes "+Math.abs(start)+" degrees to reach zero. Use the remaining "+rise+" − "+Math.abs(start)+" degrees above zero.";
        report(false,guide+" "+rule);
      }
    };
    refresh();
  };
})();
