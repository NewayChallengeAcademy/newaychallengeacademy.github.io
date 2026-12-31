// Original animated scenes, built from independent vector layers.
(()=>{
const ink='#192f50'
const cloud=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 32Q-1 16 24 17C35 -10 65 -13 81 9Q113 -3 125 24Q144 19 154 32Z" fill="#fffdf4" opacity=".88"/></g>`
const bird=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 5Q12 2 18 15Q24 4 35 2" fill="none" stroke="#345c68" stroke-width="3.5" stroke-linecap="round"/>`
const tree=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0L-3 -86L-42 -129L-36 -133L-2 -107L0 -160L8 -159L10 -91L46 -125L49 -118L10 -70L14 0Z" fill="#804934"/><path d="M-47 -107Q-112 -102 -111 -136Q-116 -169 -70 -171Q-57 -201 4 -193Q32 -221 73 -187Q126 -188 122 -147Q143 -109 86 -114Q57 -91 5 -113Q-22 -95 -47 -107" fill="#14756a"/><path d="M-106 -146Q-97 -180 -64 -173Q-49 -199 4 -193Q32 -221 73 -187Q116 -191 120 -159Q79 -172 62 -147Q18 -159 -2 -140Q-63 -163 -87 -129Z" fill="#43a977"/><path d="M-61 -171Q-46 -199 3 -192Q32 -222 77 -185Q41 -189 30 -167Q-13 -181 -61 -156" fill="#a3cd65"/></g>`
const hills=`<path d="M-40 645L130 459L235 520L427 367L477 363L518 415L597 435L671 512L794 371L850 346L901 405L1032 278L1087 279L1165 420L1208 414L1320 362L1480 499V930H-40" fill="#8ec6bd"/><path fill="#75b7b1" d="M1031 278L1087 279L1165 420L1194 474L1115 433L1080 444L1065 396L1038 381L983 441Z M425 366L477 363L556 492L398 431L327 477Z"/><path d="M-40 483C179 533 252 639 479 568S762 418 929 486S1291 469 1480 395V935H-40Z" fill="#58a998"/><path d="M-40 621Q290 468 591 600T1150 562Q1330 505 1480 517V930H-40Z" fill="#85c485"/><path d="M-40 657Q343 730 637 620Q953 529 1480 690V930H-40" fill="#c5d971"/><path d="M-50 745Q330 577 809 712Q1070 789 1470 614V940H-50" fill="#7fb953"/><path d="M-20 821Q500 657 938 788T1480 691V931H-20" fill="#379e71"/>`
function landscape(){
return `<svg class="land" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" width="100%" height="100%"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#99dbfa"/><stop offset=".58" stop-color="#f9f2c5"/></linearGradient></defs>
<rect width="1440" height="900" fill="url(#sky)"/><circle cx="1138" cy="299" r="157" fill="#ffe180"/><circle cx="1138" cy="299" r="176" fill="none" stroke="#fff7be" stroke-width="3"/>
<g class="drift">${cloud(62,120,1.4)+cloud(564,201,.87)+cloud(1205,152,1.5)+cloud(770,315,.84)+cloud(1069,339,1.15)+cloud(265,315,1.75)}</g>
${bird(832,230,.74)+bird(887,195,.99)+bird(930,233,.48)+bird(1310,305,.8)+bird(1347,281,.47)}
${hills}
<path d="M1268 612Q815 685 1101 761Q1311 847 766 910H558Q1200 814 1046 766Q756 674 1268 612" fill="#f4cc84"/>
<g transform="translate(1197 528)"><path fill="#ffe6a7" d="M0 18h150v70H0z"/><path d="M-13 26L12 0H142L167 26Z" fill="#e36d4c"/><path d="M30 28L75 -6L117 28V88H30Z" fill="#fff6cf"/><path d="M26 28L75 -8L121 28" stroke="#a74536" stroke-width="7" fill="none"/><path fill="#3b6470" d="M7 42h16v25H7z M129 42h16v25h-16z M56 48h36v40H56Z"/><circle cx="75" cy="25" r="10" fill="#fcab4d"/><path stroke="#734130" stroke-width="3" d="M74 -8v-47"/><path fill="#409854" d="M75 -55h43v8H75z"/><path fill="#ffcf44" d="M75 -47h43v8H75z"/><path fill="#d14a44" d="M75 -39h43v8H75z"/></g>
${tree(1160,618,.47)+tree(1374,626,.75)+tree(26,716,1.2)+tree(873,685,.68)+tree(1370,825,1.18)}
<path fill="#12665d" d="M0 797Q84 761 125 837Q171 786 239 858Q312 826 349 900H0ZM1440 754Q1370 735 1326 821Q1284 777 1215 847Q1123 801 1075 900H1440Z"/>
${Array.from({length:32},(_,i)=>`<g transform="translate(${(i*437)%1440} ${788+(i*61)%124})"><path d="M0 0q-2 -16 -15 -18q14 -3 17 14q5 -23 17 -23l-12 27Z" fill="#205f51"/><circle cx="-9" cy="-19" r="5" fill="${i%2?'#fff2c8':'#ffb83d'}"/></g>`).join('')}</svg>`}
function face(){return window.NewayDialogue.character('Miki')}
function balloon(){
return `<svg class="balloon" viewBox="0 0 410 550" aria-hidden="true"><g stroke="${ink}" stroke-width="4" stroke-linejoin="round"><path d="M106 267L144 454M302 267L270 454M171 299L179 446M241 299L233 446" stroke="#6c4739"/>
<path d="M159 331C143 281 31 248 31 152C31 62 107 13 204 13S377 62 377 152C377 249 268 281 249 331Z" fill="#ed654c"/>
<path d="M174 330C152 271 92 250 92 145Q92 35 204 13Q317 36 317 145C317 248 255 272 235 330Z" fill="#fff0bb"/>
<path d="M190 330C169 239 131 59 204 13C275 54 240 246 218 330Z" fill="#ffb02e"/>
<path d="M36 188Q69 221 101 196Q137 227 164 203Q204 236 245 203Q285 226 308 196Q347 221 373 188" fill="none"/>
<path d="M54 212L98 214L77 244Z M117 218L158 222L142 252Z M251 220L295 217L274 253Z M311 215L351 208L333 241Z" fill="#149984" stroke-width="3"/>
<path d="M184 229L223 229L205 264Z" fill="#ec6046" stroke-width="3"/>
<path d="M152 321H256V344H152Z" fill="#ae6341"/><path d="M60 125Q73 80 106 64" stroke="#fff9d8" stroke-width="12" stroke-linecap="round" fill="none"/>
<svg x="129" y="322" width="152" height="142" stroke="none">${face()}</svg>
<path d="M123 446H286L266 524Q206 541 143 524Z" fill="#d79042"/><path d="M151 451L166 522M186 451L191 529M223 451L217 529M257 451L244 522M139 480H278M143 502H272" stroke="#ab603f"/><rect x="115" y="437" width="178" height="25" rx="11" fill="#efad53"/>
<circle cx="205" cy="482" r="26" fill="#fff2c2"/><path fill="#108676" d="M191 494V469H198L212 484V469H219V494H212L198 480V494Z" stroke="none"/></g></svg>`
}
// Little enamel pins on the grade choices. Keep the grade number readable
// without the artwork or any text drawn into the SVG.
const emblems=[
 'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
 'M3 15H20L16 20H7ZM11 3V12H4ZM14 6V12H19Z',
 'M20 3Q5 3 5 13Q4 20 12 19Q21 18 20 3ZM3 22L15 9M11 14L11 10',
 'M4 14V11a8 8 0 1 1 16 0V14M4 14H20L12 18ZM9 18V21H15V18M9 14Q7 5 12 3Q17 5 15 14',
 'M9 16V6L20 3V14M9 10L20 7M9 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0M20 14a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
 'M4 12A8 8 0 1 0 20 12A8 8 0 1 0 4 12M8 16L10 10L16 8L14 14ZM12 2V4M12 20V22',
 'M9 3H15M10 3V10L4 19Q4 21 6 21H18Q20 21 20 19L14 10V3M8 14H16M10 17v.1M13 18v.1',
 'M3 5Q7 3 12 6Q17 3 21 5V19Q16 17 12 20Q8 17 3 19ZM12 6V20',
 'M13 2L5 14H11L10 22L19 9H13Z',
 'M5 11A7 7 0 1 0 19 11A7 7 0 1 0 5 11M5 11H19M12 4Q6 11 12 18Q18 11 12 4M6 20Q20 24 22 11M12 21V23',
 'M7 14C8 8 14 3 21 3C21 10 16 16 10 17L7 14ZM6 17L3 20M9 20L8 22M4 14L2 15M13 10a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0',
 'M2 9L12 4L22 9L12 14ZM6 11V17Q12 21 18 17V11M22 9V16'
]
function gradePin(index){
 return `<svg class="grade-pin" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="var(--tint)"/><path transform="translate(4 4)" d="${emblems[index]}" fill="none" stroke="#18304c" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"/></svg>`
}
window.storyArt={landscape,balloon,face,gradePin}
})()
