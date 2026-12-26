// Build a real word from the individual tiles in the saved reading activity.
(() => {
 'use strict'
 const isCopy=(b,u,q)=>b.subject==='English' && /^Restore the spelling from this reading:/.test(q.question) && /^[a-z]{2,12}$/i.test(q.answer)
 const caps=/^(monday|tuesday|wednesday|thursday|friday|saturday|sunday|akmel|barts|bekele|bontu|kenenisa)$/i
 const capitalise=s=>s[0].toUpperCase()+s.slice(1)
 const title=q=>`The bookbinder · ${q.answer.length} tiles`
 function scene(q){return ['The bookbinder',`The word fell off a page of our class book! This is the clue we saved. “${q.hint}” Can you put the tiles back in order?`]}
 function mount(root,ctx,report){
  const q=ctx.lesson,key=q.answer.toLowerCase(),proper=caps.test(key)
  const letters=q.question.split(': ')[1].split(' · '),row=[]
  const readable=s=>proper&&s?capitalise(s):s
  const get=key=>root.querySelector('[data-word="'+key+'"]')
  root.innerHTML=`<section class="ws ws-words"><h2>Neway · Class book</h2>
   <p>Tap the loose tiles in reading order. Tap a tile on the page to put it back.</p>
   <div class="ws-page"><div class="ws-tiles" data-word="line"></div><small data-word="read" aria-live="polite"></small></div>
   <div class="ws-tiles" data-word="rack">${letters.map((ch,i)=>`<button type="button" data-word="tile${i}" aria-label="Add ${ch}, tile ${i+1}">${ch}</button>`).join('')}</div>
   <div class="rowBtns"><button class="soft" data-word="undo">Undo</button><button class="soft" data-word="clear">Clear</button><button class="mainBtn" data-word="bind">Bind page</button></div></section>`
  function render(){
   const s=readable(row.map(i=>letters[i]).join(''))
   get('line').innerHTML=letters.map((_,i)=>i<s.length?`<button data-word="filled${i}" aria-label="Return ${s[i]} from position ${i+1}">${s[i]}</button>`:'<span aria-hidden="true"></span>').join('')
   get('read').textContent=s?`${s} · ${s.length} of ${key.length}`:`Space for ${key.length} letters`
   for(const action of ['undo','clear'])get(action).disabled=!row.length
   letters.forEach((_,i)=>{
    const tile=get('tile'+i)
    tile.disabled=row.includes(i)
    if(i<row.length)get('filled'+i).onclick=()=>{report.changed();row.splice(i,1);render()}
   })
  }
  letters.forEach((_,i)=>get('tile'+i).onclick=()=>{report.changed();row.push(i);render()})
  get('undo').onclick=()=>{report.changed();row.pop();render()}
  get('clear').onclick=()=>{report.changed();row.length=0;render()}
  get('bind').onclick=()=>{
   const attempt=row.map(i=>letters[i]).join('')
   if(attempt===key)return report(true,`The page is ready! “${readable(key)}” · ${q.hint} ${proper?'This word is a name, so it starts with a capital. ':''}${q.explanation.split(' · ')[0]}`)
   if(row.length<key.length)return report(false,`There are ${key.length-row.length} loose tiles. Read the clue aloud and listen to the sounds in the word. Each tile belongs on the page once.`)
   const pos=Array.from(key).findIndex((ch,i)=>ch!==attempt[i])
   const wrong=get('filled'+pos)
   wrong.classList.add('ws-edit')
   report(false,`Start at the marked tile. Say the word slowly, then compare each sound with the order on the page. ${readable(key)} is the spelling in the reading. The clue was “${q.hint}”`)
  }
  render()
 }
 window.wordBindery={isCopy,title,scene,mount}
})()
