// Original visual and sound studies. Audio events are returned only, never auto-played.
(() => {
  "use strict";
  const ink="#182e50", dark="#112743", paper="#fff6de", gold="#ffce63", teal="#0e776d", mint="#6de0bd", rose="#ff8a84", white="#fff";
  const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const path=(d,c,stroke="none",weight=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const line=(x,y,z,w,c,t=2)=>path(`M${x} ${y}L${z} ${w}`,"none",c,t);
  const text=(x,y,s,c=ink,size=18)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-weight="700" font-size="${size}">${s}</text>`;
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
  const at=(x,y,s,v)=>`<g transform="translate(${x} ${y}) scale(${s})">${v}</g>`;
  const bg=c=>rect(0,0,500,300,c);
  const swatch=(n,g,b)=>"rgb("+[n,g,b].map(v=>Math.round(v*255/100)).join(",")+")";
  const lights={
    id:"art-lights",title:"Spotlight colours",
    description:"Bring three coloured beams together on a dark stage.",
    goal:"Switch off blue. Turn red and green all the way up. What colour appears where they meet?",
    controls:[["Red light",0,100,5,100,"%"],["Green light",0,100,5,75,"%"],["Blue light",0,100,5,40,"%"]],
    draw:(r,g,b)=>{
      const rgb=[r,g,b];
      const sample=swatch(r,g,b),colors=[swatch(r,0,0),swatch(0,g,0),swatch(0,0,b)];
      const beams=[[156,99],[102,192],[210,192]];
      const label=r===g&&g===b?(r===0?"Black":r===100?"White":"Grey"):r===g&&b===0?"Yellow":g===b&&r===0?"Cyan":r===b&&g===0?"Magenta":(rgb.filter(v=>v>0).length===1?["Red","Green","Blue"][rgb.findIndex(v=>v>0)]:"Mixed light");
      return {
        art:bg(dark)+rect(8,9,296,282,"#000",21)+
          '<g style="isolation:isolate">'+beams.map(([x,y],k)=>`<circle cx="${x}" cy="${y}" r="80" fill="${colors[k]}" style="mix-blend-mode:screen"/>`).join("")+'</g>'+
          beams.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="80" fill="none" stroke="#fff" opacity=".36" stroke-width="1.4" stroke-dasharray="4 6"/>`).join("")+
          text(402,48,"Centre mix",white,19)+rect(331,65,142,104,white,20)+rect(334,68,136,98,sample,17)+text(402,198,label,gold,18)+
          many(3,i=>rect(333,218+19*i,138,11,"#50627a",5)+rect(333,218+19*i,1.38*rgb[i],11,[rose,mint,"#7899ff"][i],5)),
        alt:`Three overlapping lights at ${r}% red, ${g}% green and ${b}% blue. Their centre is ${label.toLowerCase()}.`,
        stats:[["Red",r+"%"],["Green",g+"%"],["Blue",b+"%"]],
        note:"Light adds together. Red and green make yellow, and all three at full strength make white. Mixing paint works differently."
      };
    }
  };
  const weave={
    id:"art-loom",title:"Weave a border",
    description:"Build a textile border with repeating shapes and colours.",
    goal:"Try six designs across. Give every other shape a new colour and turn the whole row.",
    controls:[["Shapes across",3,10,1,6,""],["Colour every",2,5,1,2," shapes"],["Quarter turns",0,3,1,1,""]],
    draw:(n,gap,turn)=>{
      const step=432/n,scale=Math.min(1.22,step/86);
      const motif=i=>{
        const col=i%gap===0?"#b53141":teal;
        return at(250+(i-(n-1)/2)*step,149,scale,
          `<g transform="rotate(${90*turn})">`+
            path("M0 -40L40 0L0 40L-40 0Z",col)+path("M0 -29L29 0L0 29L-29 0Z",paper)+
            path("M0 -20L19 6L7 3V19H-7V3L-19 6Z",col)+dot(0,-4,4,gold)+
            path("M-38 -37H-12L-38 -11ZM38 -37H12L38 -11ZM38 37H12L38 11ZM-38 37H-12L-38 11Z","#edab40")+"</g>");
      };
      const trim=(y)=>rect(18,y-18,464,36,ink)+many(23,i=>at(30+i*20,y,.95,path("M0 -12L10 0L0 12L-10 0Z",i%2?rose:gold)+dot(0,0,3,ink)));
      const count=Math.ceil(n/gap);
      return {art:bg("#193e58")+many(28,i=>line(24+i*16.7,16,24+i*16.7,284,paper,7))+
          rect(18,29,464,242,paper,4)+many(39,i=>line(18,35+6*i,482,35+6*i,"#eadfc5",.8))+
          trim(53)+trim(246)+rect(18,76,464,6,teal)+rect(18,216,464,6,teal)+many(n,motif),
        alt:`The middle row contains ${count} red and ${n-count} green arrow motifs pointing ${["up","right","down","left"][turn]}.`,
        stats:[["Red",String(count)],["Green",String(n-count)],["Rotation",turn*90+"°"]],
        note:"The arrow is one motif. Its colour repeats in groups of "+gap+". Turning the design changes its direction without changing how many shapes there are."};
    }
  };
  const beat={
    id:"art-beat",title:"Rhythm circle",audio:true,
    description:"Make two bars of music, then clap along with the beats.",
    goal:"Set three beats in each bar. Leave beat two silent and keep counting through the gap.",
    controls:[["Beats per bar",2,4,1,4,""],["Tempo",80,180,5,110," bpm"],["Silent beat (0 means none)",0,2,1,0,""]],
    draw:(n,bpm,rest)=>{
      const dt=60/bpm,tones=[],w=410/n;
      const row=j=>{
        const y=100+j*106;
        return rect(16,y-47,468,95,"#213e62",19)+text(44,y+6,j+1,white,18)+many(n,i=>{
          const x=67+w*(i+.5),quiet=i+1===rest,accent=i===0,col=quiet?"#354f74":accent?gold:mint;
          if(!quiet)tones.push({time:(j*n+i)*dt,hz:accent?196:330,length:accent ? .19 : .11,type:accent?"triangle":"sine"});
          return dot(x,y-6,29,col)+text(x,y+1,quiet?"–":i+1,quiet?white:ink,23)+
            (quiet?text(x,y+39,"Rest",white,15):accent?text(x,y+39,"Low",gold,15):text(x,y+39,"High",mint,15));
        });
      };
      return {art:bg(dark)+text(250,34,"Two bars  •  "+bpm+" beats a minute",paper,19)+row(0)+row(1)+text(250,284,"Tap a steady pulse, even on a rest.",white,17),
        alt:`Two bars with ${n} beats each. ${rest?"Beat "+rest+" is silent in each bar.":"Every beat sounds."}`,
        stats:[["Pulses",String(2*n)],["Sounds",String(tones.length)],["Rests",String(2*n-tones.length)]],
        note:"The first beat has a lower tone when it sounds. A rest takes up time just like a played note. Tempo sets the speed of the pulse.",tones};
    }
  };
  const pitch={
    id:"art-pitch",title:"See the sound",audio:true,
    description:"Hear two pitches and compare their sound waves over the same time.",
    goal:"Raise the second sound by twelve semitones. Count how many waves fit above and below.",
    controls:[["Starting pitch",220,440,55,220," Hz"],["Raise second tone",0,12,1,7," semitones"]],
    draw:(f,n)=>{
      const f2=f*Math.pow(2,n/12),label=x=>Number(x.toFixed(1))+" Hz";
      const row=(y,hz,col,title)=>text(250,y-41,title+"  •  "+label(hz),col,18)+
        many(11,i=>line(30+44*i,y-29,30+44*i,y+29,"#325273",1))+line(30,y,470,y,"#6987a0",1.5)+
        path(many(221,i=>(i?"L":"M")+(30+2*i)+" "+(y-25*Math.sin(i*2*Math.PI*hz/22000)).toFixed(2)),"none",col,3);
      return {art:bg(dark)+row(71,f,mint,"First tone")+row(192,f2,gold,"Second tone")+text(250,270,"Each line spans 0.01 seconds",white,17),
        alt:`A ${label(f)} sine wave and a ${label(f2)} sine wave over the same time interval.`,
        stats:[["First",label(f)],["Second",label(f2)],["Interval",n===12?"Octave":n===0?"Unison":n+" st"]],
        note:"Frequency counts vibrations per second. "+(n===12?"An octave doubles the frequency. The second wave has twice as many cycles.":n?"More cycles in the same time make a higher pitch.":"Both tones have the same frequency and pitch."),
        tones:[{time:0,hz:f,length:.82,type:"sine"},{time:1,hz:f2,length:.82,type:"sine"}]};
    }
  };
  const stage={
    id:"art-stage",title:"The painted stage",
    description:"Set the vanishing point and move a stage prop into the distance.",
    goal:"Move the orange lantern towards the back of the set. Compare it with the matching lantern in front.",
    controls:[["Vanishing point",135,365,5,250," px"],["Depth",1,6,1,4,"×"]],
    draw:(vx,d)=>{
      const vy=94;
      const lantern=(x,y,s,c)=>at(x,y,s,line(0,-8,0,-32,ink,4)+path("M-16 -33Q-26 -58 -12 -80H12Q26 -58 16 -33Z",c,ink,3)+
        path("M0 -82Q-15 -64 -7 -33H7Q15 -64 0 -82Z","#ffeb92")+rect(-17,-87,34,8,ink,3)+rect(-17,-35,34,8,ink,3)+
        line(-17,-7,17,-7,ink,7)+path("M-8 -87Q0 -108 8 -87","none",ink,3));
      const rows=[0,1,2,3,4,5,6,7,8].map(i=>vy+187/(1+i*.48));
      const x=vx+(362-vx)/d,y=vy+187/d;
      return {art:bg("#ffe2b8")+dot(381,55,27,"#ffbf4c")+path("M0 94L80 42L169 94L288 55L347 94L453 61L500 85V112H0Z","#8dafb0")+
          rect(0,vy,500,206,"#a7d7d1")+many(9,i=>line(0,rows[i],500,rows[i],"#518b92",1.8))+
          many(15,i=>line(vx,vy,-410+i*95,300,"#518b92",1.8))+line(0,vy,500,vy,ink,2)+
          line(vx,vy,362,281,"#b14639",2.5)+line(vx,vy,vx,46,ink,1.6)+dot(vx,vy,6,rose)+dot(vx,vy,3,ink)+
          rect(vx-91,14,182,34,ink,17)+text(vx,37,"Vanishing point",white,17)+
          lantern(x,y,1/d,"#ff874c")+lantern(112,281,1,mint)+
          path("M0 0H86Q85 28 36 118L54 300H0Z M500 0H414Q415 28 464 118L446 300H500Z","#ab3551")+
          path("M17 0H48L25 115L35 300H13L15 116Z M483 0H452L475 115L465 300H487L485 116Z","#cf4a61")+
          rect(0,110,40,11,gold,4)+rect(460,110,40,11,gold,4),
        alt:`Perspective floor lines meet at the horizon. The orange lantern appears ${Math.round(100/d)}% as tall as the green one.`,
        stats:[["Depth",d+"×"],["Apparent height",Math.round(100/d)+"%"]],
        note:"Both lanterns are the same real height. In this perspective drawing, doubling the distance from the viewer halves the drawn height. Parallel floor lines appear to meet on the horizon."};
    }
  };

  const stamp={
    id:"art-stamp",title:"Flower stamp",description:"Turn a single petal around a shared centre to make a flower.",
    goal:"Make a flower with six petals. Stretch one petal shape and see how all six copies change.",
    controls:[["Petals",3,12,1,8,""],["Length",1,5,1,4,""]],
    draw(n,h){
      const angle=360/n, l=40+17*h
      const flower=many(n,i=>'<g transform="rotate('+(angle*i)+')">'+
        path('M0 -13Q-33 -42 0 -'+l+'Q33 -42 0 -13Z',rose,dark,3)+line(0,-28,0,-l+19,paper,3)+dot(0,-l+16,5,gold)+'</g>')
      return {art:bg(dark)+at(250,150,1,flower+dot(0,0,24,gold)+dot(0,0,14,paper)+dot(0,0,7,teal)),
        alt:'A circular pattern with '+n+' matching petals.',stats:[['Petals',n],['Turn each time',+(angle.toFixed(1))+'°']],
        note:'Make one stamp and turn the paper by the same amount after each print. Each petal takes one of '+n+' equal parts of a full turn.'}
    }
  };
  const puppet={
    id:"art-puppet",title:"Curtain call",description:"Pose a puppet for a greeting, a cheer or a final bow.",
    goal:"Raise the hands and then bend the puppet at the waist. Which pose looks like a thank you?",
    controls:[["Arm lift",0,150,15,90,"°"],["Bow",0,40,5,10,"°"]],
    draw(a,b){
      const hand=sign=>'<g transform="translate('+(sign*22)+' -53) rotate('+(-sign*a)+')">'+line(0,0,0,46,gold,13)+dot(0,48,10,paper)+dot(0,0,9,rose)+'</g>'
      const figure=line(-11,0,-17,52,mint,17)+line(11,0,17,52,mint,17)+rect(-31,48,28,12,dark,5)+rect(3,48,28,12,dark,5)+
        '<g transform="rotate('+b+')">'+path("M-21-62H21L26 0H-26Z",rose)+hand(1)+hand(-1)+dot(0,-84,29,gold)+dot(-9,-89,3,ink)+dot(9,-89,3,ink)+path('M-10-78Q0-67 10-78','none',ink,3)+'</g>'
      return {art:bg(ink)+path('M174 0H326L404 248H96Z','#264769')+rect(0,248,500,52,'#be834b')+many(2,i=>at(i*500,0,1,'<g transform="scale('+(i?-1:1)+' 1)">'+path('M0 0H143Q116 90 49 134Q95 193 94 254H0Z','#ad3651')+path('M112 0Q96 75 37 134L56 250','none',rose,7)+line(0,136,55,136,gold,9)+'</g>'))+at(230,195,1,figure),
        alt:'A stage puppet with arms lifted '+a+' degrees and body tilted '+b+' degrees.',stats:[['Arms',a+'°'],['Bow',b+'°']],
        note:'Performers tell a story with their whole body. Hold the same smile and change just one gesture. Describe how the audience might read the pose.'}
    }
  };
  window.newaySims["Performing and Visual Arts"]=grade=>({
    1:[weave,beat,lights,stamp,puppet],2:[lights,weave,beat,puppet,stamp],3:[beat,weave,lights,stage,puppet],
    4:[pitch,beat,weave,lights,stamp],5:[stage,beat,lights,weave,puppet],6:[stage,pitch,beat,lights,weave],
    7:[pitch,beat,lights,weave,stage],8:[stage,lights,beat,pitch,weave]
  })[grade]||[weave,beat,lights];
})();
