// One illustrated jacket per subject. Text, grade and action live in HTML so
// the title remains selectable and legible at any display density.
(() => {
  "use strict";
  const palettes = {
    oromo:        ["#d3f5eb","#073f42","#008975","#52d5ac","#ffbc45"],
    amharic:      ["#ffe0d0","#652317","#d14c2e","#ff9261","#ffcb4e"],
    english:      ["#d5ecff","#152f70","#245fcf","#56affc","#ffac42"],
    chemistry:    ["#e6dfff","#392163","#794eda","#be8aff","#ffaf3b"],
    biology:      ["#d8f3d3","#103d2c","#098255","#8acc32","#ff9d51"],
    physics:      ["#dce6ff","#152968","#354ace","#738bff","#ffac42"],
    mathematics:  ["#d3ebff","#122c62","#205cdb","#54bfff","#ff804d"],
    geography:    ["#cff4ff","#0d3b4b","#007dca","#49cced","#189c56"],
    history:      ["#ffe9bc","#5e3218","#a4491d","#ef9844","#ef6156"],
    economics:    ["#d7edff","#112d5e","#1760bd","#5fa7fe","#ffac1b"],
    it:           ["#dde2ff","#211956","#5944d4","#6995fe","#00cba9"],
    environment:  ["#cef5e9","#004538","#08765d","#6ccc82","#ffb42b"],
    agriculture:  ["#eeefbe","#39430c","#477722","#a6cf39","#ffac24"],
    hpe:          ["#ffdfd5","#681929","#bb263e","#ff744e","#ffc243"],
    citizenship:  ["#d6f2f5","#143e52","#11689e","#33c9c8","#ff9758"],
    arts:         ["#ffe1f0","#5e1745","#bb2696","#fc73ab","#ffab37"],
    career:       ["#ffe4bc","#542912","#bc4d17","#ff964c","#284c99"],
    social:       ["#e1efff","#122b62","#29549d","#528ded","#eb8437"],
    science:      ["#d6f4fb","#083953","#0074a4","#3aced5","#ff9346"]
  };
  const subjects = [
    [/oromo/i,"oromo"], [/amharic/i,"amharic"], [/english/i,"english"],
    [/chemistry/i,"chemistry"], [/biology/i,"biology"], [/physics/i,"physics"],
    [/math/i,"mathematics"], [/geography/i,"geography"], [/history/i,"history"],
    [/economics/i,"economics"], [/information|\bit\b|ict/i,"it"], [/environment/i,"environment"],
    [/agriculture/i,"agriculture"], [/physical|hpe/i,"hpe"], [/citizen|ethic|civic/i,"citizenship"],
    [/arts/i,"arts"], [/career/i,"career"], [/social/i,"social"], [/science/i,"science"]
  ];
  const ink = 'url(#paint)', light = '#fff', sun = 'url(#sun)';
  const path = (d,fill=ink) => `<path d="${d}" fill="${fill}"/>`;
  const line = (d,color=light,width=5) => `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none"/>`;
  const disc = (x,y,r,fill=ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const oval = (x,y,w,h,fill=ink) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${fill}"/>`;
  const block = (x,y,w,h,r,fill=ink) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join("");
  const turn = (deg,x,y,body) => `<g transform="rotate(${deg} ${x} ${y})">${body}</g>`;
  function letters(mark,shade,mid,accent) {
    const page = path("M160 167Q117 143 63 156V65Q120 50 160 79Z",light)
      + path("M160 167Q205 143 257 156V65Q207 50 160 79Z","#fffffff0")
      + line("M160 80V165","#bccedb",3);
    const badge = (x,y,s,c) => disc(x,y,34,c)
      + `<text x="${x}" y="${y+12}" font-family="Arial, sans-serif" font-weight="bold" font-size="38" text-anchor="middle" fill="white">${s}</text>`;
    return path("M47 75Q110 60 160 92Q212 60 273 75V177Q209 166 160 188Q112 166 47 177Z",shade)
      + path("M53 69Q108 54 160 86Q212 54 267 69V167Q201 155 160 181Q114 155 53 167Z")
      + page + repeat(3,i=>line(`M81 ${99+15*i}q34 -6 60 5M180 ${104+15*i}q26 -11 59 -5`,mid+"66",4))
      + turn(-12,118,53,badge(117,48,mark[0],ink)) + turn(11,198,45,badge(199,42,mark[1],mid))
      + path("M247 24l5 13 14 5 -14 4 -5 14 -5 -14 -14 -4 14 -5Z",accent);
  }
  function artwork(id,shade,mid,bright,accent) {
    const globe = disc(154,99,80,ink)
      + path("M88 54Q105 25 145 20L163 41 135 57 136 81 111 87 101 106 81 94 75 85Z M138 96L162 109 170 120 154 153 134 168 128 141 114 121 120 103Z M187 29Q217 45 230 74L219 87 201 75 185 91 172 84 178 68 194 62 180 44Z M211 101L232 116Q221 155 185 173L188 152 175 129 182 110Z",accent)
      + line("M88 76Q102 35 145 30","#ffffff82",5);
    const pin = (x,y,r)=>disc(x,y,r,sun)+path(`M${x-r} ${y}q0 ${r*.9} ${r} ${r*1.9} q${r} -${r} ${r} -${r*1.9}Z`,accent)+disc(x,y,r*.38,light);
    const hills=disc(202,61,43,sun)+path("M21 164L105 50 155 121 198 83 301 165Z",mid)
      + path("M78 87L105 50 133 90 116 85 105 94 92 82Z",light)
      + path("M9 165Q82 86 191 140T313 152L293 179H25Z",bright)
      + path("M18 177Q121 189 192 144T307 165L285 191H36Z",ink);
    const bar = (x,h)=>block(x,174-h,35,h,7,ink)+block(x,174-h,35,8,5,bright);
    const token=(y)=>block(183,y,90,15,7,accent)+oval(228,y+11,45,10,accent)+oval(228,y,45,11,"#ffda70")+oval(228,y,35,7,"#ffbd43");
    const person=(x,y,c)=>block(x-32,y+31,64,62,27,c)+disc(x,y,25,c)+line(`M${x-10} ${y+4}q10 10 20 0`,light,4);
    switch (id) {
      case "amharic":return letters("ሀለ",shade,mid,accent);
      case "oromo":return letters("Qq",shade,mid,accent);
      case "english":return letters("Aa",shade,mid,accent);
      case "chemistry":
        return line("M126 33H194M139 34V81L88 155Q76 180 102 180H218Q244 180 232 155L181 81V34",mid,10)
          + path("M89 153L119 110Q143 94 163 108T199 108L231 153Q245 178 218 178H102Q76 178 89 153Z")
          + line("M146 51V86L102 155","#ffffffc7",5)+disc(160,133,9,light)+disc(194,153,6,light)
          + disc(219,59,15,sun)+disc(245,29,8,sun)+disc(104,60,12,ink)+disc(162,67,6,sun);
      case "biology":
        return turn(-9,148,112,path("M93 161Q55 62 238 18Q239 171 98 168Z")
          + path("M95 165L238 18Q239 171 95 165Z",mid)
          + line("M69 187L210 54M103 151L107 106M131 123L136 78M160 93L168 60M103 151L151 153M131 123L185 121M160 93L204 89","#efffcb",5))
          + disc(232,143,21,sun)+disc(239,137,5,light)+disc(83,71,9,mid);
      case "physics":
        return turn(-20,160,105,disc(157,105,73,"url(#ball)")
          + line("M87 87Q159 113 227 87M93 69Q149 95 220 68","#a7bcff99",7)
          + line("M90 97C12 99 11 135 157 135S308 99 227 97",accent,12)
          + line("M89 94C12 96 11 132 157 132S308 96 227 94","#ffdf87",4)
          + line("M104 152Q155 166 210 153",bright,6))
          + disc(61,49,17,sun)+disc(252,147,10,ink)+disc(247,50,6,mid);
      case "mathematics":
        return turn(8,145,113,path("M65 30V177H245ZM103 103V143H153Z","url(#paint)")+
          path("M102 103V143H153Z",light)+repeat(10,i=>line(`M${78+i*16} 174v-${i%2?7:13}`,light,2.6)))
          + turn(38,208,87,block(194,7,28,132,7,sun)+block(194,11,28,19,4,accent)
          + line("M195 34H221",light,6)+path("M194 136L208 172 222 136Z","#ffdeae")+path("M203 159L208 172 213 159Z",shade))
          + disc(79,17,9,sun);
      case "geography":
        return globe+pin(213,53,24)+line("M153 183V194M121 194H184",shade,7);
      case "social":
        return globe+person(94,90,shade)+person(163,75,ink)+person(231,86,sun);
      case "history":
        return disc(186,84,74,sun)+path("M79 182L95 60 115 37 135 60 150 182Z",mid)
          + path("M126 181L144 28 166 8 187 26 211 181Z",ink)
          + path("M166 8L187 26 211 181H182Z",shade)
          + repeat(5,i=>block(148-i*3,32+i*23,18+i*2,14,2,light))
          + block(140,149,25,29,4,shade)+block(57,174,200,12,4,shade)+block(44,186,225,8,4,mid);
      case "economics":
        return bar(53,38)+bar(102,66)+bar(151,101)+bar(200,134)
          + line("M43 109L95 66 120 77 181 20M154 19H183V46",shade,7)
          + repeat(5,i=>token(166-16*i));
      case "it":
        return block(48,30,224,142,17,shade)+block(57,39,206,122,11,ink)
          + line("M125 77L96 100 125 123M193 77L222 100 193 123",light,9)
          + line("M169 67L146 131",accent,10)+block(30,168,260,16,7,mid)
          + block(128,168,64,7,4,bright)+disc(234,48,19,sun)+line("M225 48H243M234 39V57",light,4);
      case "environment":return hills+path("M141 140Q112 153 158 165T131 191H193Q232 170 167 160T153 140Z","#baf2fc");
      case "agriculture":
        return hills+line("M153 186Q165 97 135 46",shade,7)
          + path("M148 89Q91 91 77 31Q142 35 148 89Z",mid)
          + path("M154 122Q149 52 216 50Q212 117 154 122Z",bright)
          + line("M146 89L99 52M155 121L198 70","#e8ffa7",4);
      case "hpe":
        return turn(-21,160,101,disc(160,101,83,"url(#ball)")
          + line("M77 101H243M160 18V184M108 37C162 82 142 136 108 165M212 37C160 80 176 133 212 165",shade,5))
          + line("M45 130H91L111 88 132 151 155 117H180","#fff5b9",8);
      case "citizenship":
        return person(91,67,mid)+person(229,67,sun)+person(160,47,ink)
          + path("M117 145Q103 137 105 154L131 177H186L215 153Q221 135 203 143L173 156H148Z",shade)
          + disc(161,124,25,light)+line("M150 124L158 132 173 116",mid,6);
      case "arts":
        return path("M148 177C68 204 30 113 85 53C133 3 239 16 253 78Q263 124 217 122C151 111 203 163 148 177Z",ink)
          + disc(105,131,16,"#ffd363")+disc(106,85,15,"#ff8754")+disc(147,59,15,"#4edacc")
          + disc(195,66,15,"#5f63ef")+disc(149,135,15,"#fffede")
          + turn(36,219,125,block(209,39,19,106,9,sun)+block(205,122,27,30,5,light)
          + path("M206 150Q190 177 219 192Q212 179 229 175Q241 169 230 150Z",shade));
      case "career":
        return turn(23,157,105,block(108,40,91,72,14,shade)+block(119,50,68,54,8,light))
          +block(50,65,220,115,17,ink)+path("M50 93H270V119Q160 147 50 119Z",accent)
          +block(137,102,46,42,9,light)+block(146,108,28,30,6,shade)
          +line("M85 155H119M241 153H206",light,5);
      default:
        return repeat(3,i=>turn(i*60,160,100,`<ellipse cx="160" cy="100" rx="101" ry="40" fill="none" stroke="${mid}" stroke-width="6"/>`))
          + disc(160,100,27,"url(#ball)")+disc(59,100,11,sun)+disc(210,13,10,sun)+disc(211,187,11,sun);
    }
  }

  // Only static shapes and colors from this file are interpolated in the SVG.
  // Cache by subject so searching or changing grade reuses the same image.
  const jackets = new Map();
  window.newayJacket = subject => {
    const id = subjects.find(([pattern])=>pattern.test(subject))?.[1] || "science";
    if (!jackets.has(id)) {
      const [paper,shade,mid,bright,accent]=palettes[id];
      const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 208">
      <defs>
        <linearGradient id="paint" x1="0" x2=".65" y2="1"><stop stop-color="${bright}"/><stop offset="1" stop-color="${mid}"/></linearGradient>
        <linearGradient id="sun" x2=".45" y2="1"><stop stop-color="#ffd571"/><stop offset="1" stop-color="${accent}"/></linearGradient>
        <radialGradient id="ball" cx=".33" cy=".23" r=".84"><stop stop-color="${bright}"/><stop offset=".67" stop-color="${mid}"/><stop offset="1" stop-color="${shade}"/></radialGradient>
      </defs>
      <g stroke-linecap="round" stroke-linejoin="round">
        ${oval(160,190,106,12,shade+"1c")}
        ${path("M38 61l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4Z",mid)}
        ${path("M266 14l5 14 14 5 -14 5 -5 14 -5 -14 -14 -5 14 -5Z",light)}
        ${disc(279,128,6,light)}${disc(64,136,4,accent)}
        ${artwork(id,shade,mid,bright,accent)}
      </g></svg>`;
      jackets.set(id,{src:"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg),paper,shade,mid,bright});
    }
    return jackets.get(id);
  };
  window.newayCover = subject => window.newayJacket(subject).src;
})();
// Common classroom names and spellings resolve to the catalog subject names.
window.newaySearchText = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/afaan\s+oromoo?|afan\s+oromoo?|oromiffa|oromoo?/g, "oromo")
    .replace(/\bpva\b/g, "performing and visual arts")
    .replace(/\bhpe\b/g, "health and physical education")
    .replace(/\bcte\b/g, "career and technical education")
    .replace(/\b(maths?|mathematic)\b/g, "mathematics")
    .replace(/\b(it|ict|computer studies|computer science)\b/g, "information technology")
    .replace(/\b(phiscicis|phisics|physcis|physic)\b/g, "physics");
window.newayBookMatches = (book, grade, language, query) =>
  (!grade || book.grade === grade) &&
  (!language ||
    window.newaySearchText(book.referenceCopy?.language || book.language) ===
      window.newaySearchText(language)) &&
  window
    .newaySearchText(
      book.subject +
        " " +
        book.title +
        " " +
        (book.referenceCopy?.edition || "") +
        " " +
        (book.id === "g7-afaan-oromo" ? "Afaan Oromoo second language" : ""),
    )
    .includes(window.newaySearchText(query).trim());
window.newayVisibleBooks = (matches, grade, limit) => (grade ? matches : matches.slice(0, limit));
