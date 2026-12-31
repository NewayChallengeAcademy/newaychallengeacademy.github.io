// Continuous superellipse edges with matching tangent and zero end curvature.
(()=>{
 'use strict';
 const smooth=.6, radius=.2237, NS='http://www.w3.org/2000/svg';
 const sq=':is(#orbit-send,#orbit-start,.pick,.topAct,.account,.unit-card,.discovery-tile,.book,.ns-tile,.news-card,.sp-card,.ns-panel,.ns-figures>div,.ns-options button,.ns-results>div,.quiz-setup,.stage-card,.grade-tile,.orbit-suggestions button,.d16-card,.d16-story,.neway-sheet,.study-ring-card,.study-next,dialog:not(.is-wide):not(.voice-call):not(#school-greeting,#orbit,#field-notes-drawer))';
 const norm=(value)=>+value.toFixed(5);
 function path(width,height,guard=Infinity){
   // Rounded rectangles use the shorter edge. Guard the hit area at the
   // top of wide sheets and dialogs. Square icons always have the full radius.
   const shorter=Math.min(width,height);
   const radiusPx=width===height?shorter*radius:Math.min(shorter*radius,guard);
   // Lamé segment. The extended tangent and the diagonal inset independently
   // set smoothing (60%) and nominal corner radius (22.37% of the short edge).
   const extent=radiusPx*(1+smooth);
   const order=-Math.LN2/Math.log(1-(1-Math.SQRT1_2)/(1+smooth));
   const pieces=12,step=extent*2**(-1/order)/(pieces/2),points=[];
   for(let j=0;j<=pieces/2;j++){
     const x=j*step/extent,v=(1-x**order)**(1/order);
     points.push([extent*x,extent*(1-v),(x/v)**(order-1)]);
   }
   for(let j=pieces/2-1;j>=0;j--){
     const [x,y,slope]=points[j];
     points.push([extent-y,extent-x,slope]);
   }
   const xy=(i,x,y)=>{
     const u=[width-extent+x,width-y,extent-x,y][i];
     const v=[y,height-extent+x,height-y,extent-x][i];
     return norm(u/width)+' '+norm(v/height);
   };
   let d='';
   for(let i=0;i<4;i++){
     d+=(i?'L':'M')+xy(i,0,0);
     for(let j=1;j<points.length;j++){
       const [x,y,a]=points[j-1],[u,v,b]=points[j],d3=step/3;
       const first=j<=pieces/2;
       d+='C'+xy(i,x+d3*(first?1:a),y+d3*(first?a:1))+' '+
       xy(i,u-d3*(first?1:b),v-d3*(first?b:1))+' '+xy(i,u,v);
     }
   }
   return d+'Z';
 }
 if(!window.ResizeObserver||!CSS.supports('clip-path','url(#corners)'))return;
 const el=t=>document.createElementNS(NS,t),defs=el('defs'),svg=el('svg');
 svg.setAttribute('aria-hidden','true');svg.setAttribute('width',0);svg.setAttribute('height',0);svg.style.position='absolute';svg.append(defs);document.body.append(svg);
 const shapes=new Map(),tracked=new WeakMap();
 let counter=0;
 function release(node){
   const held=tracked.get(node);
   if(!held)return;
   tracked.delete(node);
   if(!--held.count){shapes.delete(held.key);held.clip.remove()}
   node.removeAttribute('data-curve');node.style.removeProperty('--outline16');
   node.style.removeProperty('--curve-extent16');
 }
 function apply(node,w,h){
   if(w<=0||h<=0||!node.isConnected)return;
   // Bound broad corners so a close button or a small heading stays operable.
   const guard=node.matches('dialog,.neway-sheet,.ns-panel,.ns-tile,.d16-card,.sp-card,#theme-panel,.news-card,.discovery-tile,.quiz-setup,.book,.study-ring-card,.unit-card')?38:Infinity;
   const key=w===h?'square':Math.round(w*10)+'/'+Math.round(h*10)+'/'+guard;
   if(tracked.get(node)?.key===key)return;
   release(node);
   let entry=shapes.get(key);
   if(!entry){
     const clip=el('clipPath'),outline=el('path'),id='contour-'+(++counter);
     clip.id=id;clip.setAttribute('clipPathUnits','objectBoundingBox');
     outline.setAttribute('d',path(w,h,guard));clip.append(outline);defs.append(clip);
     shapes.set(key,entry={id,clip,key,count:0});
   }
   tracked.set(node,entry);entry.count++;
   // Carry the same tangent extent through to the painted border. A
   // rectangular stroke cut by an SVG clip would leave gaps at the corners.
   const extent=w===h?(100*radius*(1+smooth))+'%':norm(Math.min(Math.min(w,h)*radius,guard)*(1+smooth))+'px';
   node.style.setProperty('--curve-extent16',extent);
   node.setAttribute('data-curve','');
   node.style.setProperty('--outline16','url("#'+entry.id+'")');
 }
 const ro=new ResizeObserver(rows=>{
   for(const {target:n,borderBoxSize:size} of rows){
     const dims=size?.[0];apply(n,dims?.inlineSize||n.offsetWidth,dims?.blockSize||n.offsetHeight);
   }
 });
 function scan(root,remove){
   if(!(root instanceof HTMLElement))return;
   const sel=remove?'[data-curve]':sq;
   const visit=n=>{if(remove){ro.unobserve(n);release(n)}else ro.observe(n)};
   if(root.matches(sel))visit(root);
   if(root.firstElementChild)root.querySelectorAll(sel).forEach(visit);
 }
 scan(document.body,false);
 new MutationObserver(changes=>{
   // Text streaming and replacing a transcript only change text nodes.
   for(const row of changes){
     for(const node of row.removedNodes)if(node.nodeType===1&&!node.isConnected)scan(node,true);
     for(const node of row.addedNodes)if(node.nodeType===1&&node.isConnected)scan(node,false);
   }
 }).observe(document.body,{subtree:true,childList:true});
})();
