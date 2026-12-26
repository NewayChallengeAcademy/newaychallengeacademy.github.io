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
function face(){
return `<g stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.3">
<path d="M46 144Q47 112 77 108H119Q153 111 154 144L158 182H40Z" fill="#ffb82e"/>
<path d="M83 104V121Q99 136 114 121L115 102" fill="#995238"/>
<path d="M48 89C21 70 35 3 84 9C103 -9 127 5 132 12Q161 8 160 44Q172 65 149 89Z" fill="#272943"/>
<path d="M53 73C34 62 33 95 56 94C64 131 138 129 144 94C168 95 164 59 147 73L146 49L110 32Q92 57 58 53Z" fill="#b96a42"/>
<g fill="#282438"><path d="M43 55Q28 40 47 31Q41 9 70 13Q77 -3 98 8Q113 -3 130 14Q154 11 151 35Q169 48 148 59Q132 62 121 41Q101 64 75 51Q51 67 43 55"/></g>
<g class="blink" fill="#172538" stroke="none"><ellipse cx="77" cy="77" rx="6" ry="8.7"/><ellipse cx="121" cy="77" rx="6" ry="8.7"/><circle cx="79" cy="74" r="2" fill="white"/><circle cx="123" cy="74" r="2" fill="white"/></g>
<path d="M67 64q9 -6 17 -2M112 62q7 -4 16 1" fill="none"/><path d="M94 84q-5 5 4 5" stroke="#874733" fill="none"/>
<ellipse cx="66" cy="88" rx="8" ry="4.5" stroke="none" fill="#e67b57"/><ellipse cx="132" cy="88" rx="8" ry="4.5" fill="#e67b57" stroke="none"/>
<path class="smile" d="M85 96Q99 101 114 94Q102 118 85 96Z" fill="#fff9e8" stroke-width="2.6"/><path class="frown" d="M86 104Q100 91 114 104" fill="none"/>
<path d="M60 116Q98 139 138 113L144 128Q109 154 55 130Z" fill="#ea5745"/><path d="M64 128L55 157L81 151L81 134Z" fill="#f36648"/>
<g class="wave"><path d="M141 121Q169 111 169 81L190 86Q195 140 152 149" fill="#ffb82e"/>
<path d="M168 88Q159 79 157 68Q158 60 166 66L171 70L170 53Q174 48 179 56L181 66L187 51Q194 49 193 58L192 70Q203 64 199 77L190 89Z" fill="#b96a42"/></g></g>`}
function balloon(){
return `<svg class="balloon" viewBox="0 0 410 550" aria-hidden="true"><g stroke="${ink}" stroke-width="4" stroke-linejoin="round"><path d="M106 267L144 454M302 267L270 454M171 299L179 446M241 299L233 446" stroke="#6c4739"/>
<path d="M159 331C143 281 31 248 31 152C31 62 107 13 204 13S377 62 377 152C377 249 268 281 249 331Z" fill="#ed654c"/>
<path d="M174 330C152 271 92 250 92 145Q92 35 204 13Q317 36 317 145C317 248 255 272 235 330Z" fill="#fff0bb"/>
<path d="M190 330C169 239 131 59 204 13C275 54 240 246 218 330Z" fill="#ffb02e"/>
<path d="M36 188Q69 221 101 196Q137 227 164 203Q204 236 245 203Q285 226 308 196Q347 221 373 188" fill="none"/>
<path d="M54 212L98 214L77 244Z M117 218L158 222L142 252Z M251 220L295 217L274 253Z M311 215L351 208L333 241Z" fill="#149984" stroke-width="3"/>
<path d="M184 229L223 229L205 264Z" fill="#ec6046" stroke-width="3"/>
<path d="M152 321H256V344H152Z" fill="#ae6341"/><path d="M60 125Q73 80 106 64" stroke="#fff9d8" stroke-width="12" stroke-linecap="round" fill="none"/>
<g transform="translate(126 334) scale(.8)">${face()}</g>
<path d="M123 446H286L266 524Q206 541 143 524Z" fill="#d79042"/><path d="M151 451L166 522M186 451L191 529M223 451L217 529M257 451L244 522M139 480H278M143 502H272" stroke="#ab603f"/><rect x="115" y="437" width="178" height="25" rx="11" fill="#efad53"/>
<circle cx="205" cy="482" r="26" fill="#fff2c2"/><path fill="#108676" d="M191 494V469H198L212 484V469H219V494H212L198 480V494Z" stroke="none"/></g></svg>`
}
window.storyArt={landscape,balloon,face}
})()
