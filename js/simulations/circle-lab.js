(() => {
 'use strict'
 const exact=n=>String(Number(n.toPrecision(14)))
 const show=n=>n===0?'0':n<.01||n>=1e9?String(Number(n.toPrecision(6))):n.toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:2,minimumFractionDigits:2})
 const geometry=r=>({diameter:2*r,area:Math.PI*r*r,perimeter:2*Math.PI*r})
 function art(r,max,unit){
   const w=122*r/max
   return `<rect width="500" height="300" fill="#132e50"/>
   ${Array.from({length:21},(_,i)=>`<path d="M${i*25} 0v300 M0 ${i*25}h500" stroke="#294361" stroke-width="1"/>`).join('')}
   <circle cx="250" cy="150" r="122" fill="none" stroke="#8fb1c7" stroke-opacity=".54" stroke-width="2" stroke-dasharray="3 6"/>
   <circle cx="250" cy="150" r="${w}" fill="#31c2a1" fill-opacity=".52" stroke="#ffc350" stroke-width="5"/>
   <path d="M${250-w} 150H250" stroke="#e3fbff" stroke-width="2.4" stroke-dasharray="4 4"/>
   <path d="M250 150H${250+w}" stroke="#fff9e3" stroke-width="4"/>
   <circle cx="250" cy="150" r="5" fill="#fff9e3"/>
   <circle cx="${250+w}" cy="150" r="13" fill="#ffbc42" stroke="#132e50" stroke-width="3"/>
   <path d="M${250+w-3} 146v8m6 -8v8" stroke="#7d4600" stroke-width="2" stroke-linecap="round"/>
   <text x="${250+w/2}" y="133" fill="white" font-size="21" font-weight="800" text-anchor="middle">r</text>
   ${unit?'<text x="14" y="26" font-weight="750" font-size="16" fill="#c9e3ef">Scale 0–'+exact(max)+' '+unit+'</text>':''}
   <path d="M${270+w} 150H${300+w}m-7 -7 7 7-7 7" stroke="#fafaf0" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"/>`
 }
 function mount(root){
   root.innerHTML=`<section class="ns ns-circle" aria-label="Circle calculator">
    <header class="ns-heading"><div><small>Geometry · Interactive calculator</small><h2>Circle lab</h2></div><button type="button" class="ns-soft" data-reset>↺ Reset</button></header>
    <div class="ns-columns"><div class="ns-left">
     <div class="ns-picture ns-drag"><svg role="img" viewBox="0 0 500 300"></svg></div>
     <div class="ns-key"><span><i></i>Area inside</span><span><i></i>Perimeter around</span></div>
     <p class="ns-tip">Drag the gold handle or type a radius or diameter. Try doubling the radius.</p>
    </div><div class="ns-right">
     <div class="ns-pair"><label>Radius <span>(r)</span><input type="text" inputmode="decimal" autocomplete="off" data-radius value="4" aria-label="Radius" maxlength="28"></label>
     <label>Diameter <span>(d)</span><input type="text" inputmode="decimal" autocomplete="off" data-diameter value="8" aria-label="Diameter" maxlength="28"></label>
     <label>Unit<select aria-label="Length unit"><option>mm</option><option selected>cm</option><option>m</option><option>km</option></select></label></div>
     <div class="ns-bar"><input type="range" aria-label="Adjust radius" min="0" max="10" step="0.1" value="4"><button type="button" class="ns-soft" data-double>Double radius</button></div>
     <div class="ns-warning" role="alert" hidden></div>
     <div class="ns-results" aria-live="polite" aria-atomic="true">
      <div><strong>Area</strong><output data-area></output><small data-aformula></small></div>
      <div><strong>Perimeter (circumference)</strong><output data-perimeter></output><small data-pformula></small></div>
     </div>
     <div class="ns-why">The diameter is twice the radius. Doubling the radius doubles the perimeter and makes the area four times as large.</div>
    </div></div></section>`
   const el=s=>root.querySelector(s),radius=el('[data-radius]'),diam=el('[data-diameter]'),range=el('[type=range]'),unit=el('select'),picture=el('svg'),warning=el('.ns-warning'),twice=el('[data-double]')
   let r=4,scale=10,drag=null,invalid=false
   function set(value,source=null,auto=true){
     invalid=!Number.isFinite(value)||value<0||value>1e12||(value!==0&&value<1e-9)
     for(const field of [radius,diam])field.setAttribute('aria-invalid',invalid&&source===field?'true':'false')
     warning.hidden=!invalid
     if(invalid){
       warning.textContent='Enter a non-negative number, such as 4 or 2.5. The radius can be 0 or between 0.000000001 and 1 trillion.'
       if(source!==diam)diam.value=''
       if(source!==radius)radius.value=''
       el('[data-area]').textContent=el('[data-perimeter]').textContent='—'
       el('[data-aformula]').textContent=el('[data-pformula]').textContent=''
       picture.innerHTML=art(0,scale);picture.setAttribute('aria-label','Enter a valid measurement')
       el('.ns-why').textContent='A radius goes from the centre to the edge. A diameter spans the circle through the centre.'
       twice.disabled=true;return
     }
     r=value
     if(auto&&r>0&&(r>scale||r<scale*.08)){
       const pow=10**Math.floor(Math.log10(r))
       scale=Math.min(1e12,[2,5,10].find(n=>n*pow>=r)*pow||pow*10)
     }
     const u=unit.value, {area,perimeter,diameter}=geometry(r)
     if(source!==radius)radius.value=exact(r)
     if(source!==diam)diam.value=exact(diameter)
     range.max=exact(scale);range.step=exact(scale/1000);range.value=exact(r)
     range.setAttribute('aria-valuetext',exact(r)+' '+u)
     twice.disabled=r>5e11
     picture.innerHTML=art(r,scale,u)
     picture.setAttribute('aria-label','Circle of radius '+exact(r)+' '+u+' and diameter '+exact(diameter)+' '+u)
     el('[data-area]').textContent=show(area)+' '+u+'²'
     el('[data-perimeter]').textContent=show(perimeter)+' '+u
     el('[data-aformula]').textContent='π × '+exact(r)+'² = '+exact(r*r)+'π '+u+'²'
     el('[data-pformula]').textContent='2 × π × '+exact(r)+' = '+exact(diameter)+'π '+u
     el('.ns-why').textContent=r===0?'At radius zero, the circle shrinks to a point. The perimeter and area are both zero.':'The diameter is twice the radius. Doubling the radius doubles the perimeter and makes the area four times as large.'
   }
   for(const field of [radius,diam]){
     field.oninput=()=>{
       const s=field.value.trim().replace(',','.')
       const v=/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(s)?Number(s):NaN
       const numeric=v/(field===diam?2:1)
       set(numeric===0&&/[1-9]/.test(s.split(/[eE]/)[0])?NaN:numeric,field)
     }
     field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();field.oninput()}}
   }
   unit.onchange=()=>{if(!invalid)set(r)}
   const move=value=>set(value<1e-9?0:value,null,false)
   range.oninput=()=>move(+range.value)
   twice.onclick=()=>set(2*r)
   el('[data-reset]').onclick=()=>{scale=10;unit.value='cm';set(4)}
   const dragArea=el('.ns-drag')
   // A grip on the handle keeps the original radius until the pointer moves.
   // Off-handle presses still measure distance from the centre of the circle.
   const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(picture.getScreenCTM().inverse())
   const adjust=e=>{
     const p=local(e)
     const length=drag.grip?Math.max(0,drag.length+p.x-drag.x):Math.hypot(p.x-250,p.y-150)
     const next=Number((Math.min(1,length/122)*scale).toPrecision(4))
     if(next!==r||invalid)move(next)
   }
   dragArea.onpointerdown=e=>{
     if(e.button!==0||!e.isPrimary)return
     const p=local(e),length=invalid?0:122*r/scale
     drag={id:e.pointerId,x:p.x,length,grip:Math.hypot(p.x-250-length,p.y-150)<=17}
     dragArea.setPointerCapture(e.pointerId)
     if(!drag.grip)adjust(e)
   }
   dragArea.onpointermove=e=>{if(e.pointerId===drag?.id)adjust(e)}
   dragArea.onpointerup=dragArea.onpointercancel=dragArea.onlostpointercapture=()=>{drag=null}
   set(4)
   return ()=>root.replaceChildren()
 }
 window.newayCircle={id:'circle',title:'Circle lab',description:'Type a radius or diameter to get the area and perimeter.',controls:[],draw:()=>({art:art(6.7,10)}),mount,geometry}
 const root=document.getElementById('circle-tool')
 if(root)mount(root)
})()
