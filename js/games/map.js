// Grade 4 Environmental Science · Town map. Equal horizontal and vertical street intervals.
(() => {
  const ink="#132755", labels=["ትምህርት ቤት","ክሊኒክ","ገበያ","መናኸሪያ"];
  const shapes=[
    '<path fill="#2e62ba" d="M0 -17L16 12H-16Z"/>',
    '<path fill="#08785e" d="M-6 -15H6V-6H15V6H6V15H-6V6H-15V-6H-6Z"/>',
    '<path fill="#b85812" d="M0 -16L16 0L0 16L-16 0Z"/>',
    '<rect x="-16" y="-13" width="32" height="25" rx="5" fill="#28385a"/><path fill="white" d="M-12 -9H-2V1H-12ZM2 -9H12V1H2Z"/><circle cx="-9" cy="11" r="4" fill="#182544"/><circle cx="9" cy="11" r="4" fill="#182544"/>'
  ];
  const xy=i=>[40+i%4*70,36+Math.floor(i/4)*70];
  const marker=(i,type)=>{
    const [x,y]=xy(i);
    return `<g transform="translate(${x} ${y})"><circle r="22" fill="#fffdf2" stroke="#132755" stroke-width="2"/>${shapes[type]}</g>`;
  };
  const paper=`<rect width="444" height="212" rx="21" fill="#c9eab9"/>
    <path fill="#a0d897" d="M0 154Q65 65 103 125T225 87L326 34V212H22Q0 212 0 190Z"/>
    <path d="M260 -2Q299 40 273 103T283 215" stroke="#75c5e9" stroke-width="19" fill="none"/>
    ${["#d6c29c","#fff5d8"].map((s,i)=>`<path fill="none" stroke="${s}" stroke-width="${17-i*4}" d="M0 36H296M0 106H296M0 176H296M40 0V212M110 0V212M180 0V212M250 0V212"/>`).join("")}
    ${[72,139,208,76,146,216].map((x,i)=>`<g transform="translate(${x} ${i<3?70:139})">
      <rect x="-14" y="-9" rx="3" width="21" height="19" fill="#fff4ca"/><path d="M-18 -1L-3 -15L11 -1Z" fill="#d8774d"/>
      <path d="M-7 10V3H-1V10Z" fill="#6b5241"/>
      <circle r="8" cx="14" cy="4" fill="#277c62"/><circle r="6" cx="12" cy="1" fill="#54ac74"/></g>`).join("")}
    <rect x="295" y="2" width="147" height="208" rx="17" fill="#fffaf0" stroke="#d9dfc5"/>`;
  const compass=right=>`<g transform="translate(366 81)"><circle r="43" fill="#f5eee1" stroke="#364766" stroke-width="2"/>
    <g transform="rotate(${right?90:0})"><path d="M0 -38L11 3L0 0L-11 3Z" fill="#d34553"/><path d="M0 38L11 3L0 0L-11 3Z" fill="#24408b"/><circle r="4" fill="#14254b"/></g>
    <text text-anchor="middle" x="${right?23:0}" y="${right?5:-17}" font-size="16" fill="#852d3f" stroke="#fff" stroke-width="3" paint-order="stroke">ሰ</text>
    <text text-anchor="middle" x="${right?-23:0}" y="${right?5:29}" font-size="16" fill="#132755" stroke="#fff" stroke-width="3" paint-order="stroke">ደ</text>
    <text text-anchor="middle" x="0" y="-53" font-size="17">ኮምፓስ</text>
    <text text-anchor="middle" y="69" font-size="17" fill="#b2253c">ቀይ · ሰሜን</text>
    <text text-anchor="middle" y="98" font-size="17" fill="#22428c">ሰማያዊ · ደቡብ</text></g>`;
  const legend=`<text x="368" y="27" text-anchor="middle" font-size="17">የካርታ ቁልፍ</text>`+
    shapes.map((shape,i)=>`<g transform="translate(317 ${57+i*41})"><g transform="scale(.83)">${shape}</g><text x="22" y="5" font-size="16">${labels[i]}</text></g>`).join("");
  const scale=`<text x="368" y="36" font-size="18" text-anchor="middle">የካርታ ስኬል</text>
    <path stroke="${ink}" stroke-width="4" d="M333 71H403M333 61V81M403 61V81"/>
    <text x="368" y="107" text-anchor="middle" font-size="19">1 ኪ.ሜ.</text>
    <path d="M333 139H402L389 126M402 139L389 152" stroke="#08785e" stroke-width="5" fill="none"/>
    <text x="368" y="184" text-anchor="middle" font-size="19">ምሥራቅ</text>`;
  const svg=(inside,description="የከተማ ካርታ")=>`<svg role="img" aria-label="${description}" viewBox="0 0 444 212" style="display:block;width:100%;height:auto" xmlns="http://www.w3.org/2000/svg" fill="${ink}" font-family="system-ui,sans-serif" font-weight="700">${paper}${inside}</svg>`;
  window.mapDiagram=svg(legend+marker(1,1)+marker(5,0)+marker(6,3)+marker(7,2));
  window.mapStory=function(root,ctx,report){
    const q=ctx.lesson, alt=q.question.includes("መልሱን");
    let side=legend, home=4, origin=3, building=2, correct=5, slots=[5,6,7], task, hint;
    let tags=[];
    let detail="የካርታ ቁልፍ፦ ሦስት ማዕዘን ትምህርት ቤት፣ የመደመር ምልክት ክሊኒክ፣ አልማዝ ገበያ፣ አውቶቡስ መናኸሪያ።";
    if(q.answer==="የካርታ ቁልፍ"){
      home=-1;slots=[1,6,8];tags=alt?[2,0,1]:[1,2,0];building=alt?0:1;
      correct=slots[tags.indexOf(building)];
      task="ቁልፉን አይተው "+(alt?"ትምህርት ቤቱን":"ክሊኒኩን")+" በሚወክለው ምልክት ላይ ይጫኑ።";
      hint="በቀኝ በኩል «"+labels[building]+"» የሚለውን ያግኙ። ተመሳሳዩን ምልክት በካርታው ላይ ይፈልጉ።";
    }else if(q.answer==="የካርታ ስኬል"){
      side=scale;correct=alt?7:6;building=0;
      detail="ከአንድ ዓምድ እስከ ቀጣዩ 1 ኪ.ሜ. ነው። ምሥራቅ ወደ ቀኝ ነው።";
      task="ትምህርት ቤቱን ከመናኸሪያው "+(correct-4)+" ኪ.ሜ. ወደ ምሥራቅ ያስቀምጡ።";
      hint="አንድ የመንገድ ክፍል 1 ኪ.ሜ. ነው። ከአውቶቡሱ ወደ ቀኝ ክፍሎቹን ይቁጠሩ።";
    }else if(q.answer==="አንጻራዊ አቀማመጥ"){
      if(alt){home=7;correct=6;slots=[4,5,6];}
      task="ገበያውን ከመናኸሪያው አጠገብ ያስቀምጡ።";
      hint="የአውቶቡሱን ምልክት ይፈልጉ። ከሦስቱ ቦታዎች ለእሱ የቀረበውን ይምረጡ።";
    }else{
      const reverse=q.answer==="ደቡብ";
      side=compass(alt);home=5;origin=reverse?1:0;building=reverse?0:1;slots=[1,4,6,9];
      correct=reverse?(alt?4:9):(alt?6:1);
      detail=alt?"ኮምፓሱ ሰሜንን ወደ ቀኝ፣ ደቡብን ወደ ግራ ያሳያል።":"ኮምፓሱ ሰሜንን ወደ ላይ፣ ደቡብን ወደ ታች ያሳያል።";
      task=reverse?"ክሊኒኩ ከትምህርት ቤቱ በሰሜን ነው። ትምህርት ቤቱን ያስቀምጡ።":"ክሊኒኩን ከትምህርት ቤቱ በሰሜን በኩል ያስቀምጡ።";
      hint=reverse?"ከክሊኒኩ ይጀምሩ። ወደ ትምህርት ቤቱ ለመመለስ ከቀዩ መርፌ በተቃራኒ ይሂዱ።":"ቀዩ መርፌ ሰሜንን ያሳያል። ከትምህርት ቤቱ ተነስተው በመርፌው አቅጣጫ ይሂዱ።";
    }
    const position=i=>"ረድፍ "+(Math.floor(i/4)+1)+" ዓምድ "+(1+i%4);
    const base=side+(home>=0?marker(home,origin):"");
    const description="የከተማ ካርታ። "+detail+(home>=0?" "+labels[origin]+"፦ "+position(home)+"።":"");
    // Keep the study helper's worked map consistent with this task and its compass orientation.
    ctx.visual=svg(base+(tags.length?slots.map((i,k)=>marker(i,tags[k])).join(""):marker(correct,building)),description+" "+labels[building]+"፦ "+position(correct)+"።");
    root.innerHTML=`<div lang="am" class="map-task">
      
      <div>${task}</div><div class="map-surface">${svg(base,description)}</div>
      <div class="map-footer"><span>${labels[building]}</span><button type="button" disabled>ካርታውን አሳይ →</button></div>
    </div>`;
    const surface=root.querySelector(".map-surface"), send=root.querySelector(".map-footer button");
    let selected=-1, done=false;
    const buttons=slots.map((i,k)=>{
      const b=document.createElement("button"),[x,y]=xy(i);
      b.type="button";b.style.left=x/444*100+"%";b.style.top=y/212*100+"%";
      b.setAttribute("aria-label",(tags.length?["ሦስት ማዕዘን","የመደመር ምልክት","አልማዝ"][tags[k]]+"፣ ":"")+position(i));
      b.onclick=()=>{if(!done){if(selected!==i)report.changed?.();selected=i;draw();}};
      surface.append(b);return b;
    });
    function draw(miss=false){
      buttons.forEach((b,k)=>{
        const active=slots[k]===selected;
        // A plus already stands for a clinic in the key.
        const symbol=tags.length?shapes[tags[k]]:active?shapes[building]:'<path d="M-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0" fill="#435f84"/>';
        b.disabled=done;
        b.setAttribute("aria-pressed",String(active));
        b.innerHTML=`<svg aria-hidden="true" viewBox="-26 -26 52 52"><circle r="22" fill="${active?(miss?'#ffe2dd':'#fff2b6'):'#fffdf2'}" stroke="${active?(miss?'#c83d40':'#00725e'):'#435f84'}" stroke-width="${active?5:2}" stroke-dasharray="${active?'none':'5 3'}"/>${symbol}</svg>`;
      });
      send.disabled=selected<0||done;
    }
    send.onclick=()=>{
      if(done||selected<0)return;
      done=selected===correct;
      draw(!done);
      report(done,done?q.explanation:hint+"\n"+q.explanation);
    };
    draw();
  };
})();
