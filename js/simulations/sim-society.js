// Classroom models of civic decisions, markets and human geography.
(() => {
  "use strict";
  const ink="#162f4d",navy="#142d46",ice="#def2f3",gold="#ffd16b",mint="#63e2be",pink="#ff998e",blue="#5697ef",green="#006f61",rust="#af392c",white="#fff";
  const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
  const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const line=(x,y,u,v,c=ink,w=2,d="")=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${d}"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const txt=(x,y,s,c=ink,z=18,anchor="middle")=>`<text x="${x}" y="${y}" fill="${c}" style="font:700 ${z}px system-ui,sans-serif" text-anchor="${anchor}">${s}</text>`;
  const path=(d,c,stroke="none",w=2)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const sky=(c=ice)=>rect(0,0,500,300,c);
  const tag=(x,y,w,t,c=navy,fg=white)=>rect(x-w/2,y-20,w,34,c,16)+txt(x,y+3,t,fg,17);
  const pin=(x,y,c=rust)=>path(`M${x} ${y}q-31 -41 0 -42q31 1 0 42`,c,white,2)+dot(x,y-27,5,white);
  const tuft=(x,y)=>line(x,y-8,x,y,"#6e4b35",4)+dot(x,y-14,10,green)+dot(x-4,y-18,5,"#4bbb7a");
  const hill=path("M0 130L84 95L172 150L348 88L500 135V300H0Z","#8cc2b0")+path("M0 210L159 155L266 218L397 151L500 174V300H0Z","#66ab7b");
  const fmt=n=>String(Math.round(n*100)/100);
  const model=(id,title,description,goal,controls,draw)=>({id,title,description,goal,controls,draw});
  const vote=model("civ-votes","A vote for the library","Test how attendance changes a class decision.","Keep 10 votes in favour. How many classmates can be absent before the decision changes?",
    [["Votes in favour",0,16,1,10,""],["Absent",0,8,1,3,""]],(yes,away)=>{
      const n=24-away,no=n-yes,min=Math.floor(n/2)+1,ok=yes>=min;
      return {art:sky(navy)+tag(250,35,246,ok?"Motion passes":yes===no?"Tie • motion fails":"Motion fails",ok?mint:gold,ink)+
        rep(24,i=>{
          const x=57+(i%8)*55,y=93+Math.floor(i/8)*53,c=i<yes?mint:i<n?pink:"#648098";
          return dot(x,y,22,c)+(i<n?txt(x,y+7,i<yes?"✓":"×",ink,24):line(x-8,y,x+8,y,white,3))
        })+txt(95,267,yes+" yes",mint)+txt(245,267,no+" no",pink)+txt(398,267,away+" absent",white),
        alt:`24 seats. ${yes} vote for the motion and ${no} vote against. ${away} absent.`,stats:[["Present",n+"/24"],["Votes needed",String(min)],["Decision",ok?"Pass":"Fail"]],
        note:`Our class rule requires more than half of those present to vote yes. With ${n} present, ${min} yes votes are needed. ${ok?"The library motion passes.":(min-yes)+" more yes vote"+(min-yes===1?" is":"s are")+" needed at this attendance."}`};
    });
  const access=model("civ-fair","Books for two classes","Share 30 books between two classes of different sizes.","Try an equal split first. Then adjust the split until the same fraction of each class gets a book.",
    [["Students in class A",10,40,2,20,""],["Books for class A",0,30,1,15,""]],(a,books)=>{
      const b=50-a,other=30-books;
      const panel=(x,n,k,id)=>rect(x,19,220,261,white,22)+txt(x+110,53,"Class "+id)+rep(n,i=>{
        const X=x+26+24*(i%8),Y=79+28*Math.floor(i/8);
        return rect(X-9,Y-10,18,21,i<k?green:"#e6d9bc",4)+(i<k?line(X,Y-6,X,Y+6,white):dot(X,Y,2,ink))
      })+txt(x+110,225,Math.min(n,k)+" of "+n+" served",green,17)+txt(x+110,254,k>n?(k-n)+" extra books":(n-k)+" waiting",rust,16);
      return {art:sky("#f4d588")+panel(20,a,books,"A")+panel(260,b,other,"B"),alt:`Class A gets ${books} books for ${a} students. Class B gets ${other} for ${b}.`,
        stats:[["A covered",fmt(100*Math.min(1,books/a))+"%"],["B covered",fmt(100*Math.min(1,other/b))+"%"],["Unused",String(Math.max(0,books-a,other-b))]],
        note:"Green seats have a book. With 30 books and 50 students, equal coverage means 60% in each class. A whole-book split may only come close."};
    });
  const budget=model("civ-budget","The school fund","Choose how much of a school fund to spend on three projects.","Give every project at least two bundles without spending more than 1,000 birr.",
    [["Books",0,7,1,4," bundles"],["Trees",0,7,1,3," bundles"],["Sports kits",0,7,1,3," bundles"]],(a,b,c)=>{
      const x=a*100,y=b*50,z=c*150,sum=x+y+z;
      return {art:sky("#fcf2d9")+tag(250,33,242,"Fund • 1,000 birr")+rep(3,i=>{
        const Y=62+i*49;
        return txt(24,Y+23,["Books","Trees","Sports"][i],ink,17,"start")+rect(110,Y,266,32,"#e6ddc7",8)+
          rep([a,b,c][i],j=>rect(112+j*38,Y+2,34,28,[green,blue,rust][i],6))+txt(472,Y+23,[x,y,z][i]+" Br",ink,16,"end")
      })+rect(30,232,440,22,"#ddd4bf",8)+rect(30,232,sum/2100*440,22,sum>1000?rust:green,8)+line(30+440/2.1,221,30+440/2.1,260,ink,3)+txt(30+440/2.1,283,"Budget limit",ink,16),
        alt:`Spending is ${sum} birr against a limit of 1,000.`,stats:[["Spent",sum+" Br"],[sum>1000?"Over by":"Left",Math.abs(1000-sum)+" Br"]],
        note:"The fictional prices per bundle are 100 birr for books, 50 for trees and 150 for sports. "+(sum>1000?"The council must reduce spending or find more funds.":"The remaining amount can be saved or used for another priority.")};
    });
  const sharing=model("civ-share","Before you share","Explore how quickly one unchecked claim can travel.","Compare two and three new readers per person. Then see what happens when everyone stops forwarding.",
    [["New readers per person",0,4,1,2,""],["Rounds",1,5,1,4,""]],(r,n)=>{
      const total=Array.from({length:n+1},(_,i)=>r**i).reduce((v,a)=>v+a,0);
      return {art:sky(navy)+txt(250,36,"New readers at each step",white,20)+rep(6,i=>{
        const x=50+80*i,h=152*(r**i)/Math.max(1,r**n);
        return (i<=n?rect(x-23,225-h,46,h,i===n?gold:mint,Math.min(6,h/2))+txt(x,214-h,r**i,white,17):"")+txt(x,267,i?"R"+i:"Start",i<=n?white:"#90a8b8",16)
      })+line(19,226,481,226,white),alt:`${r} new readers per person. ${r**n} readers in round ${n}.`,
      stats:[["New readers",String(r**n)],["Total incl. sender",String(total)]],note:"This model assumes every reader forwards to different people. Real groups overlap. Checking a claim before forwarding can stop its spread."};
    });

  const market=model("econ-market","Market day","Change a posted price to see when demand meets supply.","Find the price with no shortage or surplus. Then increase demand and find the new balance.",
    [["Price per bag",0,50,1,18," Br"],["Extra demand",0,20,2,8," bags"]],(p,d)=>{
      const qd=100+d-2*p,qs=2*p,eq=(100+d)/4,ex=qd-qs,px=q=>58+q*3.38,py=v=>241-v*3.78;
      return {art:sky("#f5f5e9")+rep(6,i=>line(58,py(i*10),466,py(i*10),"#c7d8d5",1)+txt(45,py(i*10)+5,i*10,ink,15,"end"))+
        rep(7,i=>txt(px(i*20),264,i*20,ink,15))+txt(65,27,"Br",ink,16)+txt(263,288,"Bags per day",ink,16)+
        line(58,241,470,241)+line(58,241,58,46)+line(px(d),py(50),px(100+d),241,rust,4)+line(58,241,px(100),py(50),green,4)+
        line(58,py(p),466,py(p),ink,2,"6 4")+dot(px(qs),py(p),8,green)+dot(px(qd),py(p),8,rust)+dot(px(eq*2),py(eq),10,ink)+dot(px(eq*2),py(eq),6,gold)+
        txt(162,27,"Demand",rust,17)+txt(288,27,"Supply",green,17)+dot(365,21,7,"#be8300")+txt(418,27,"Balance",ink,16),
        alt:`At ${p} birr, buyers want ${qd} bags and sellers offer ${qs}.`,stats:[["Demanded",String(qd)],["Supplied",String(qs)],[ex>0?"Shortage":ex<0?"Surplus":"Gap",String(Math.abs(ex))]],
        note:`The dashed line is the posted price. At ${eq} birr both sides agree on ${eq*2} bags. A higher demand at every price shifts the red curve to the right.`};
    });
  const print=model("econ-print","The print shop","Find out how many notebooks cover the shop’s costs.","Try a price below 8 birr. Can higher sales alone make the shop profitable?",
    [["Books sold",0,100,1,36,""],["Price per book",5,25,1,14," Br"],["Fixed costs",100,500,20,240," Br"]],(n,p,f)=>{
      const cost=f+n*8,rev=n*p,profit=rev-cost,be=p>8?Math.ceil(f/(p-8)):null,unit=428/Math.max(500,cost,rev);
      return {art:sky(navy)+txt(34,39,"Sales",white,18,"start")+txt(464,39,rev+" Br",mint,18,"end")+rect(34,52,rev*unit,39,mint,6)+
        txt(34,135,"Costs",white,18,"start")+txt(464,135,cost+" Br",gold,18,"end")+rect(34,148,f*unit,39,gold)+rect(34+f*unit,148,n*8*unit,39,pink)+
        dot(45,218,7,gold)+txt(64,224,"Fixed costs",white,16,"start")+dot(230,218,7,pink)+txt(246,224,"8 Br per notebook",white,16,"start")+tag(250,267,254,profit===0?"Break-even":(profit<0?"Loss":"Profit")+" • "+Math.abs(profit)+" Br",profit<0?pink:mint,ink),
        alt:`Sales ${rev} birr, total costs ${cost} birr.`,stats:[["Revenue",rev+" Br"],["Costs",cost+" Br"],["Net",profit+" Br"]],
        note:be===null?"The price does not exceed the cost per book. Nothing is left to cover fixed costs.":`Each sale contributes ${p-8} birr towards fixed costs. At least ${be} whole notebooks must sell to avoid a loss.`};
    });
  const purchasing=model("econ-basket","The same basket","Compare an income change with a rise in the cost of food.","Raise prices by 20%. Find the income increase that restores the original purchasing power.",
    [["Price increase",0,60,2,20,"%"],["Income increase",0,60,2,10,"%"]],(p,w)=>{
      const k=10*(1+w/100)/(1+p/100);
      const row=(y,n,t)=>txt(24,y,t,white,18,"start")+txt(475,y,fmt(n)+" baskets",gold,18,"end")+rep(16,i=>{
        const x=26+i*28;
        return rect(x,y+18,23,47,"#355571",5)+rect(x,y+65-47*Math.min(1,Math.max(0,n-i)),23,47*Math.min(1,Math.max(0,n-i)),mint,5)+line(x+3,y+31,x+20,y+31,navy,2)
      });
      return {art:sky(navy)+row(45,10,"Original budget")+row(167,k,"New budget")+txt(250,275,"Each block represents one basket",white,16),
        alt:`Purchasing power moves from ten baskets to ${fmt(k)} baskets.`,stats:[["Basket",(100+p)+" Br"],["Income",(1000+10*w)+" Br"],["Real change",fmt((k-10)*10)+"%"]],
        note:"Divide income by the cost of the same basket of goods. Fractions represent a share of a basket. "+(w===p?"Income and prices rose by the same percentage, so purchasing power is unchanged.":"Purchasing power "+(w>p?"rose":"fell")+" because income grew "+(w>p?"faster":"more slowly")+" than prices.")};
    });
  const lorenz=model("econ-lorenz","Who earns what?","Adjust the share of income earned by the lower half of a population.","Give the lower half 50% of income. Compare the curve with a 20% share.",
    [["Lower half’s income share",0,50,1,23,"%"]],s=>{
      const y=239-s*2;
      return {art:sky("#f9f3df")+rep(5,i=>line(83,239-i*50,421,239-i*50,"#c3ced1",1)+txt(72,245-i*50,25*i+"%",ink,15,"end")+txt(83+i*84.5,262,25*i+"%",ink,15))+
        txt(81,23,"Income",ink,16)+txt(252,287,"Population • lowest income first",ink,16)+path(`M83 239L252 ${y}L421 39Z`,"#f9bd63")+
        line(83,239,421,39,ink,2,"6 5")+line(83,239,252,y,green,4)+line(252,y,421,39,green,4)+dot(252,y,7,green)+txt(252,y-12,s+"%",green,17),
        alt:`The Lorenz curve goes through 50% of people earning ${s}% of income.`,stats:[["Lower half",s+"%"],["Upper half",(100-s)+"%"],["Gini",fmt(.5-s/100)]],
        note:"In this two-group model everyone within each half earns the same. The dashed line shows equality. More shaded area between the lines means a higher Gini coefficient."};
    });

  const scale=model("map-trail","The village trail","Measure a straight route on maps with different scales.","Hold the map length at 4 cm. Double the scale denominator and compare real distances.",
    [["Map distance",1,8,1,5," cm"],["Scale denominator",10000,100000,5000,50000,""]],(cm,d)=>{
      const x=57+cm*48,km=cm*d/100000;
      return {art:sky("#e7eec9")+path("M0 57Q129 54 109 0H0Z M303 0Q286 87 500 112V0Z M0 203Q161 141 198 300H0Z","#9ecb91")+
        path("M-18 71Q136 129 193 59T319 89T533 259","none","#72bfe4",21)+rep(9,i=>tuft(23+(i*69)%454,64+(i*7)%36))+
        tag(250,33,183,"1  ∶  "+d.toLocaleString("en-US"))+line(57,151,x,151,white,10)+line(57,151,x,151,rust,4,"8 7")+pin(57,151,green)+pin(x,151)+
        rect(28,177,444,95,"#fff9e6",15)+rep(8,i=>rect(57+i*48,195,48,17,i%2?gold:ink))+rep(9,i=>line(57+i*48,195,57+i*48,219)+txt(57+i*48,239,i,ink,16))+
        line(57,250,x,250,rust,5)+txt(461,216,"cm",ink,15),
        alt:`Two markers are ${cm} cm apart at a scale of one to ${d}.`,stats:[["Map",cm+" cm"],["Ground",cm*d/100+" m"],["Distance",fmt(km)+" km"]],
        note:`One map centimetre stands for ${d/100} metres on the ground. The ruler shows the map distance. Multiply the ruler reading by ${d/100} to find metres.`};
    });
  const climate=model("geo-altitude","A climb into the highlands","Lift the weather station from a warm valley to a high ridge.","Raise the station by 1,000 m and observe how its estimated air temperature changes.",
    [["Station height",0,4000,100,2200," m"],["Sea-level temperature",20,36,1,30," °C"]],(h,t)=>{
      const x=40+h*.075,y=250-h*.05,temp=t-.0065*h;
      return {art:sky("#b9e6fa")+dot(62,58,31,gold)+hill+path("M0 250H40L340 50L500 192V300H0Z","#437e66")+
        path("M40 250L340 50L238 193L153 228Z","#78b377")+path("M340 50L294 81L349 102L388 93Z","#b9d7bd")+
        rep(5,i=>line(40+75*i,250-i*50,425,250-i*50,white,1,"4 5")+txt(464,255-i*50,i*1000,ink,15))+
        line(40,250,340,50,ink,3,"4 5")+pin(x,y,rust)+line(x,y,420,y,rust,2)+txt(464,27,"m",ink,16)+
        tag(250,278,265,h+" m  •  "+fmt(temp)+" °C"),
        alt:`The station is at ${h} metres. Estimated temperature ${fmt(temp)} degrees Celsius.`,stats:[["Height",h+" m"],["Cooling",fmt(t-temp)+" °C"],["Estimate",fmt(temp)+" °C"]],
        note:"This model uses an average cooling rate of 6.5 °C per kilometre of elevation. Actual conditions depend on the day, wind and moisture."};
    });
  const density=model("geo-density","Room to grow","Change settlement size and population independently.","Keep the population fixed and double the land area. Watch how the density changes.",
    [["Population",100,2000,100,1000,""],["Land area",2,12,1,6," km²"]],(pop,area)=>{
      const w=area*35,left=250-w/2;
      return {art:sky("#c9e7cd")+rep(8,i=>tuft(20+60*i,47))+path("M-20 180Q60 270 220 220T520 249","none","#78bddc",28)+
        rect(left,57,w,166,"#f8f2c9",5)+rep(area-1,i=>line(left+35*(i+1),57,left+35*(i+1),223,"#c5c19f",1))+
        rep(pop/100,i=>{
          const x=left+(i%4+.5)*w/4,y=75+Math.floor(i/4)*32;
          return dot(x,y,8,navy)+dot(x-1,y-2,3,mint)
        })+tag(250,31,211,area+" square km")+tag(250,268,240,"1 dot • 100 people"),
        alt:`${pop/100} population dots on ${area} square kilometres of land.`,stats:[["People",String(pop)],["Land",area+" km²"],["People / km²",fmt(pop/area)]],
        note:"Divide population by area to get average density. Each strip represents one square kilometre. The dots are symbols for the total population, not a survey of home locations."};
    });
  const contour=model("geo-contours","Read a hillside","Change a hill’s radius and elevation to redraw its contour map.","Keep the height fixed. Make the hill narrower to see why closely spaced contours indicate a steep slope.",
    [["Hill height",100,400,50,250," m"],["Base radius",250,1000,50,750," m"]],(h,r)=>{
      const layers=h/50,R=r*.108;
      return {art:sky("#fff3d6")+txt(130,33,"From above",ink,18)+txt(370,33,"Side view",ink,18)+
        rep(layers,i=>`<circle cx="130" cy="152" r="${R*(1-i/layers)}" fill="hsl(${147-i*15},48%,${46+i*5}%)" stroke="#284333" stroke-width="1.6"/>`)+dot(130,152,4,ink)+
        path(`M${370-R} 226L370 ${226-h*.4}L${370+R} 226Z`,"#86c993",green)+
        rep(layers,i=>line(370-R*(1-i/layers),226-20*i,370+R*(1-i/layers),226-20*i,ink,1.5))+
        line(250,226,489,226,ink)+txt(370,250,2*r+" m wide",ink,16)+txt(250,285,"50 m between levels • vertical scale enlarged",ink,16),
        alt:`A cone with a height of ${h} m and base radius of ${r} m, shown from overhead and from the side.`,
        stats:[["Rise",h+" m"],["Run",r+" m"],["Grade",fmt(100*h/r)+"%"]],
        note:"Each ring follows one elevation. On this cone, slope is height divided by radius. Multiply by 100 to express the slope as a percentage."};
    });
  const water=model("geo-water","Where does rain go?","Follow rainfall as it soaks into soil or runs off a hillside.","Hold rainfall steady. Increase the amount the soil can absorb and observe what happens to runoff.",
    [["Rain in one hour",0,80,5,50," mm"],["Soil intake limit",0,80,5,20," mm"]],(r,i)=>{
      const soak=Math.min(r,i),run=r-soak;
      return {art:sky("#bbdef3")+dot(435,52,31,gold)+rep(4,k=>dot(69+k*48,43+(k%2)*7,28,white))+rect(36,43,215,30,white,15)+
        rep(r,i=>line(27+i*91%272,80+i*17%55,24+i*91%272,87+i*17%55,"#2574af",2))+
        path("M0 139L350 223H500V300H0Z","#b07e55")+line(0,139,350,223,green,9)+tuft(290,204)+tuft(324,212)+
        rep(5,k=>soak?path(`M${39+k*45} ${160+k*11}v${soak*.8}m-6 -6l6 6 6 -6`,"none","#9fe9fa",3):"")+
        (run?line(20,132,368,215,blue,run/6+2)+path("M371 216l-18 -14 -4 19Z",blue):"")+
        rect(349,298-run*.91,151,run*.91,"#4cabe3")+tag(132,270,203,"Soil • "+soak+" mm")+tag(403,160,170,"Runoff • "+run+" mm"),
        alt:`Of ${r} mm of rain, ${soak} mm enter the soil and ${run} mm flow away.`,stats:[["Rain",r+" mm"],["Into soil",soak+" mm"],["Runoff",run+" mm"]],
        note:"This simplified one-hour model ignores evaporation and surface storage. Water above the soil’s intake limit becomes runoff."};
    });


  const forum=model('civ-forum','A turn to speak','Plan equal speaking turns at a student council meeting.','Make room for six speakers and two minutes for the closing summary.',[['Speakers',2,10,1,5,''],['Each turn',1,5,1,3,' min']],(n,t)=>{
    const spent=n*t,left=20-spent,ok=left>=2
    const art=sky()+tag(250,38,240,'20-minute meeting')+
      rep(n,i=>{const x=250+(i-(n-1)/2)*45
        return dot(x,110,14,i%2?pink:gold)+rect(x-17,128,34,39,i%2?navy:green,10)+txt(x,153,i+1,white,15)})+
      rect(23,181,454,48,white,9)+rep(20,i=>rect(31+22*i,190,19,30,i<spent?(i>=18?rust:Math.floor(i/t)%2?blue:green):i>=18?gold:ice,3))+txt(250,265,ok?'Time for a summary':'Shorten the turns',ok?green:rust)
    return {art,alt:n+' speakers require '+spent+' of 20 minutes.',stats:[['Speaking',spent+' min'],[ok?'Spare after summary':'Extra time needed',Math.abs(left-2)+' min']],note:'Each block is one minute. Reserve two for the summary. '+(ok?'Everyone has a turn. Ask how students who prefer writing can join in.':'Try shorter turns so every speaker can participate. If necessary, plan another meeting.')}
  })
  const frontier=model('econ-frontier','A choice at the workshop','Move a fixed supply of wood between desks and stools.','Start with 12 planks. Add one desk. How many stools must the workshop give up?', [['Desks',0,4,1,2,''],['Extra planks',0,4,1,0,'']],(d,e)=>{
    const s=12+e-3*d
    const art=sky(navy)+tag(250,32,236,(12+e)+' wooden planks',gold,navy)+rep(4,i=>{
      const x=50+108*i,c=i<d?gold:'#465f77'
      return rect(x,78,79,13,c,4)+line(x+8,92,x+8,132,c,7)+line(x+71,92,x+71,132,c,7)
    })+rep(16,i=>{
      const x=47+53*(i%8),y=165+55*Math.floor(i/8),c=i<s?mint:'#465f77'
      return rect(x,y,34,9,c,4)+line(x+7,y+10,x+2,y+33,c,5)+line(x+27,y+10,x+32,y+33,c,5)
    })+txt(250,282,'One desk costs three stools',white)
    return {art,alt:d+' desks and '+s+' stools made with '+(12+e)+' planks.',stats:[['Desks',d],['Stools',s],['Wood used',12+e]],note:'A desk uses three planks and a stool uses one. With all wood in use, producing another desk means giving up three stools. This is the opportunity cost in this model.'}
  })
  const migration=model('geo-move','Two towns, one region','Follow changes in population as households move between two towns.','Send four households each way. Compare the number of moves with the net change.',[['From A to B',0,8,1,5,''],['From B to A',0,8,1,2,'']],(a,b)=>{
    const town=(x,n,name,c)=>tag(x,41,150,name+' · '+n,c)+rep(n,i=>{
      const u=x-71+47*(i%4),v=89+40*Math.floor(i/4)
      return rect(u-14,v,28,20,white)+path('M'+(u-19)+' '+v+'l19-15 19 15Z',c)+rect(u-4,v+9,8,11,navy)
    })
    const art=sky()+hill+town(113,8-a+b,'Town A',green)+town(387,8-b+a,'Town B',navy)+rect(218,89,64,105,white,15)+txt(250,129,a+' →',green,18)+txt(250,166,'← '+b,ink,18)+tag(250,272,258,'16 households in total')
    return {art,alt:'Town A has '+(8-a+b)+' households. Town B has '+(8-b+a)+'.',stats:[['Moves',a+b],['Change in A',b-a],['Change in B',a-b]],note:'Both towns start with eight households. Add arrivals and subtract departures for each town. Relocating within the region leaves its total unchanged, even when one town grows.'}
  })
  const catalogue=window.newaySims;
  catalogue["Citizenship Education"]=g=>({
    7:[vote,access,budget,forum,sharing],8:[budget,vote,access,forum,sharing],9:[access,sharing,vote,budget,forum],10:[sharing,budget,vote,access,forum]
  })[g]||[vote,access,budget];
  catalogue.Economics=g=>({
    9:[market,print,purchasing,frontier,lorenz],10:[print,market,purchasing,frontier,lorenz],11:[purchasing,market,print,lorenz,frontier],12:[lorenz,purchasing,market,print,frontier]
  })[g]||[market,print,purchasing];
  catalogue["Social Studies"]=g=>Number(g)===7?[density,scale,water,migration,climate]:[water,climate,density,scale,migration];
  catalogue.Geography=g=>({
    9:[climate,contour,density,scale,migration],10:[water,contour,density,scale,migration],11:[density,water,contour,climate,migration],12:[contour,scale,climate,water,density]
  })[g]||[scale,climate,density];
})();
