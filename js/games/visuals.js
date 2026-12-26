// Original schematic drawings for topics without embedded book figures.
window.conceptIllustration=(book,u,q)=>{
 const picture=shapes=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 190" font-size="13" font-family="sans-serif" fill="#14335a"><rect width="360" height="190" fill="#f7fcff" rx="12"/>'+shapes+'</svg>'
 const a=q.answer.toLowerCase(),id=book.id
 if(id==='g9-biology'&&u.number===3&&/membrane|ribosome|chloroplast|cellulose|cytoplasm/.test(a))return picture(`
 <text x="17" y="20" font-weight="bold">A plant cell</text>
 <rect x="19" y="33" width="167" height="139" rx="24" stroke="#43884e" stroke-width="8" fill="#d5ef99"/>
 <rect x="25" y="39" width="155" height="127" rx="20" stroke="#147f72" stroke-width="3" fill="#f4edaa"/>
 <ellipse cx="97" cy="94" rx="43" ry="36" fill="#9de1ef"/><circle cx="62" cy="128" r="17" fill="#9880d9"/>
 <g fill="#46ae50" stroke="#23715b" stroke-width="2"><ellipse cx="64" cy="51" rx="14" ry="7"/><ellipse cx="150" cy="90" rx="9" ry="16"/><ellipse cx="102" cy="148" rx="16" ry="8"/></g>
 <g fill="#573d66"><circle cx="143" cy="144" r="3"/><circle cx="147" cy="135" r="3"/><circle cx="157" cy="141" r="3"/></g>
 <path stroke="#274564" fill="none" d="M163 32L216 23H228M179 59L224 51M151 90H227M140 118L224 118M156 141L224 150"/>
 <text x="231" y="26">Cell wall</text><text x="231" y="55">Cell membrane</text><text x="231" y="94">Chloroplast</text><text x="231" y="122">Cytoplasm</text><text x="231" y="154">Ribosomes</text>`)
 if(id==='g9-physics'&&u.number===6&&/amplitude|wavelength/.test(a))return picture(`<path stroke="#99afc9" d="M20 102H341" stroke-dasharray="5 3"/><path stroke="#008477" fill="none" stroke-width="4" d="M20 102Q60 -6 100 102T180 102T260 102T340 102"/>
 <path d="M60 49V28H220V49M60 102V48" fill="none" stroke="#bb503c" stroke-width="2"/><text x="140" y="21" text-anchor="middle">One wavelength</text><text x="69" y="87">Amplitude</text>`)
 if(id==='g9-geography'&&u.number===1&&/rift|fault/.test(a))return picture(`<path fill="#dfb889" d="M20 53H107L139 106H221L253 53H340V160H20Z"/><path fill="#b27452" d="M20 82H124L156 135H204L236 82H340V94H228L198 147H162L131 94H20"/><path stroke="#33415a" fill="none" stroke-width="2" d="M107 53L170 160M253 53L190 160M180 53V93M176 87L180 95L184 87"/><text x="180" y="37" text-anchor="middle">Rift valley</text><text x="21" y="41">← Pull</text><text x="280" y="41">Pull →</text>`)
 if(id==='g9-physics'&&u.number===5&&/inclined plane/.test(a))return picture(`<path d="M20 160L300 54V160Z" fill="#e9bb70" stroke="#764d31" stroke-width="2"/><rect x="120" y="73" width="46" height="44" fill="#4aa695" transform="rotate(-20 143 95)"/><path d="M186 78L255 52L239 49M255 52L245 64" stroke="#133653" stroke-width="3" fill="none"/><text x="132" y="32">Motion up the ramp</text>`)
 if(id==='g8-mathematics'&&u.number===1){
 const nums=q.question.replaceAll('−','-').match(/-?\d+/g);if(!nums)return ''
 const s=+nums[0],end=Number(q.answer.replaceAll('−','-'));if(!(s<0&&end>0))return ''
 const zero=35+290*(-s)/(end-s)
 return picture(`<path d="M20 114H342M35 108V120M325 108V120M${zero} 108V120" stroke="#133653" stroke-width="2"/><path d="M35 94Q180 -35 325 94L306 90M325 94L317 75" fill="none" stroke="#007f72" stroke-width="4"/><g text-anchor="middle"><text x="180" y="70">+${end-s} °C</text><text x="35" y="145">${s} °C</text><text x="${zero}" y="145">0</text><text x="325" y="145">${end} °C</text></g>`)}
 return null
}
