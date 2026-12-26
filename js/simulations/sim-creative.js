(()=>{
'use strict'
const add=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''), pi=Math.PI
const navy='#162e55',teal='#00796d',blue='#325fc8',gold='#ffbf45',coral='#e15749',mint='#dcf5ec',paper='#fff9e9'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const line=(x,y,X,Y,c,w=2)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`
const T=(x,y,txt,c=navy,s=19)=>`<text font-size="${s}" font-weight="800" text-anchor="middle" x="${x}" y="${y}" fill="${c}">${txt}</text>`
const plain=c=>rect(0,0,500,300,c)
const fmt=n=>Number(n.toFixed(3)),ops=(title,id,description,goal,controls,draw)=>({title,id,description,goal,controls,draw})
const grid=(f,marker='',domain=10)=>{
 const xy=(x,y)=>[250+21*x*10/domain,150-12*y]
 let art=plain('#e6f3f7')+add(21,i=>line(40+i*21,30,40+i*21,270,i===10?navy:'#ccdee5',i===10?2:1)+line(40,30+12*i,460,30+12*i,i===10?navy:'#ccdee5',i===10?2:1))
 art+=T(476,155,'x')+T(250,21,'y')+T(26,37,10,navy,16)+T(24,275,'−10',navy,16)+T(40,173,'−'+domain,navy,16)+T(460,173,domain,navy,16)
 const path=add(221,i=>{let x=domain*(i/110-1);return (i?'L':'M')+xy(x,f(x)).join(' ')})
 return art+'<svg x="40" y="30" width="420" height="240" viewBox="40 30 420 240" overflow="hidden"><path d="'+path+'" stroke="'+blue+'" fill="none" stroke-width="4"/>'+marker+'</svg>'
}
const dots=ops('Two baskets','baskets','Combine two groups of oranges.','Move some oranges to the other basket. Can you keep the total at ten? · ድምሩን 10 አድርጉ።',[['First basket',0,10,1,4,''],['Second basket',0,10,1,3,'']],(a,b)=>{
 const basket=(x,n)=>rect(x,75,202,134,'#c88d4d',28)+rect(x+6,81,190,122,'#ffe7ab',23)+add(10,i=>{let X=x+33+34*(i%5),Y=118+49*Math.floor(i/5);return circle(X,Y,16,i<n?'#f87b27':'#e9cf92')+(i<n?circle(X-5,Y-4,4,'#ffc37d')+`<path d="M${X} ${Y-14}q0 -12 12 -10q-1 12 -12 10" fill="#248258"/>`:'')})+T(x+101,246,n,navy,30)
 return {art:plain(mint)+T(250,47,'How many altogether?')+basket(26,a)+basket(272,b)+T(250,152,'+',teal,28),alt:a+' oranges plus '+b+' oranges',stats:[['First',a],['Second',b],['Total',a+b]],note:a+' + '+b+' = '+(a+b)+'. Each orange counts once. Move one out of the first basket and add one to the second to keep the same total.'}
})
const place=ops('Bundles of ten','bundles','Pack sticks into tens and count what remains.','Start at 19. Add a stick and watch the loose sticks become a bundle.',[['Sticks',0,99,1,19,'']],n=>{
 const a=Math.floor(n/10),b=n%10
 const stick=(x,y,h)=>rect(x,y,4,h,'#b5592d',2)+rect(x,y,2,h-4,'#ffa856',1)
 return {art:plain(paper)+rect(18,18,292,264,'#e6f1f7',17)+rect(322,18,160,264,'#e3f4dc',17)+T(165,52,'Tens · አስሮች')+T(402,52,'Ones · አንዶች')+add(a,i=>{let x=36+92*(i%3),y=69+68*Math.floor(i/3);return add(10,j=>stick(x+j*7,y,51))+rect(x-3,y+18,74,13,teal,5)})+add(b,i=>stick(350+(i%5)*25,84+Math.floor(i/5)*92,71)),alt:a+' tens and '+b+' ones',stats:[['Tens',a],['Ones',b],['Number',n]],note:a+' × 10 + '+b+' = '+n+'. A bundle and ten loose sticks have the same value.'}
})
const clock=ops('Clock workshop','clock','Move both hands on a twelve-hour clock.','Set the minutes to 30. Notice where the short hand sits.',[['Hour',1,12,1,3,''],['Minutes',0,59,1,15,' min']],(h,m)=>{
 const arm=(fraction,len,c,w)=>line(250,150,250+Math.sin(fraction*2*pi)*len,150-Math.cos(fraction*2*pi)*len,c,w)
 const time=h+':'+String(m).padStart(2,'0')
 return {art:plain('#abdeda')+circle(250,150,142,navy)+circle(250,150,132,paper)+add(60,i=>{const x=Math.sin(i*pi/30),y=-Math.cos(i*pi/30);return line(250+x*122,150+y*122,250+x*(i%5?126:130),150+y*(i%5?126:130),teal,i%5?1.5:4)})+add(12,i=>T(250+105*Math.sin(i*pi/6),157-105*Math.cos(i*pi/6),i||12))+arm((h+m/60)/12,64,navy,10)+arm(m/60,93,coral,6)+circle(250,150,9,teal),alt:'The clock reads '+time,stats:[['Time',time],['To next hour',(60-m)+' min']],note:'The long hand measures minutes. In 60 minutes it makes one full turn while the short hand moves to the next hour.'}
})
const multiply=ops('Garden rows','rows','Arrange flower beds in equal rows.','Make 24 flowers in two different arrangements.',[['Rows',1,6,1,3,''],['Flowers per row',1,10,1,6,'']],(a,b)=>{
 return {art:plain('#cfeab8')+rect(18,15,464,270,'#815137',19)+add(a,i=>rect(32,24+42*i,436,36,'#ab744a',18)+add(b,j=>{const x=56+43*j,y=42+42*i;return circle(x,y,15,teal)+add(5,k=>circle(x+8*Math.sin(2*k*pi/5),y+8*Math.cos(2*k*pi/5),6,i%2?'#ffa899':'#fff5e2'))+circle(x,y,5,gold)})),alt:a+' rows of '+b+' flowers',stats:[['Rows',a],['Per row',b],['Flowers',a*b]],note:a+' × '+b+' = '+a*b+'. Share these flowers equally among '+a+' rows and each row gets '+b+'.'}
})
const fraction=ops('Share the injera','injera','Cut a round injera into equal shares.','Compare one half with two quarters. Keep an eye on the shaded area.',[['Equal pieces',2,12,1,4,''],['Pieces served',0,12,1,2,'']],(d,k)=>{
 let n=Math.min(k,d)
 const part=i=>{let a=2*pi*i/d,b=2*pi*(i+1)/d;return `<path d="M250 150L${250+121*Math.sin(a)} ${150-121*Math.cos(a)}A121 121 0 0 1 ${250+121*Math.sin(b)} ${150-121*Math.cos(b)}Z" fill="${i<n?'#d59a61':'#f8e4c8'}" stroke="#fffaf1" stroke-width="3"/>`}
 return {art:plain('#d2e7df')+circle(250,150,143,teal)+circle(250,150,133,paper)+add(d,part)+add(252,i=>{let r=7.2*Math.sqrt(i);return circle(250+r*Math.cos(i*2.4),150+r*Math.sin(i*2.4),1.3+i%3*.3,'#8b552f42')}),alt:n+' of '+d+' parts shaded',stats:[['Served',n+'/'+d],['Remaining',(d-n)+'/'+d],['Share',fmt(n*100/d)+'%']],note:'The denominator counts equal pieces. The numerator counts the darker pieces served.'}
})
fraction.max=(i,values)=>i===1?values[0]:null
const angles=ops('Angle fan','angle-fan','Rotate a ray and measure the opening.','Can you make a right angle facing a different direction?', [['Opening',0,180,5,65,'°'],['Rotation',0,360,5,15,'°']],(a,b)=>{
 const ray=(r,t)=>[250+r*Math.cos(t*pi/180),150-r*Math.sin(t*pi/180)]
 const type=a===0?'Zero':a===90?'Right':a===180?'Straight':a<90?'Acute':'Obtuse'
 return {art:plain(paper)+circle(250,150,139,'#d2eee5')+add(72,i=>line(...ray(i%3?129:121,i*5),...ray(135,i*5),teal,2))+`<path d="M250 150L${ray(94,b)} A94 94 0 0 0 ${ray(94,b+a)} Z" fill="#ffcc61"/>`+line(250,150,...ray(137,b),navy,5)+line(250,150,...ray(137,b+a),coral,5)+circle(250,150,7,navy),alt:type+' angle of '+a+' degrees',stats:[['Opening',a+'°'],['Angle',type],['To 180°',180-a+'°']],note:'Rotation changes the direction of both rays. The amount of turn between them stays the same.'}
})
const mean=ops('Balance the bars','mean','Share a total equally among three columns.','Make all three bars different while keeping their mean at six.',[['First bar',0,12,1,3,''],['Second bar',0,12,1,6,''],['Third bar',0,12,1,9,'']],(...v)=>{
 const total=v.reduce((a,b)=>a+b,0),avg=total/3
 return {art:plain(mint)+add(13,i=>line(46,252-i*17,453,252-i*17,'#b2d8d3',1))+add(3,i=>rect(84+i*125,252-17*v[i],80,17*v[i],[blue,teal,'#f19b31'][i],6)+T(124+125*i,281,v[i]))+line(51,252-17*avg,449,252-17*avg,navy,4)+circle(449,252-17*avg,6,navy)+T(250,28,'Mean = '+fmt(avg)),alt:v.join(', ')+' with a mean of '+fmt(avg),stats:[['Sum',total],['Mean',fmt(avg)],['Range',Math.max(...v)-Math.min(...v)]],note:'The dark line shows the level after equal sharing. Divide the sum of '+total+' by 3 to find the mean.'}
})
const linear=ops('Line explorer','line-rise','Change a line’s steepness and starting height.','Set the slope to zero. Does moving the intercept tilt the line?', [['Slope',-4,4,.5,1,''],['Intercept',-6,6,1,2,'']],(m,b)=>{
 let eq='y = '+m+'x '+(b<0?'−':'+')+' '+Math.abs(b)
 return {art:grid(x=>m*x+b,line(250,150-12*b,292,150-12*b,teal,5)+line(292,150-12*b,292,150-12*(b+2*m),coral,5)+circle(250,150-12*b,6,navy)+circle(292,150-12*(b+2*m),6,navy)),alt:eq,stats:[['Line',eq],['Run',2],['Rise',m*2]],note:'The first dot marks the y-intercept. Moving 2 units right changes y by '+(2*m)+' units. Rise divided by run gives the slope.'}
})
const tri=ops('Right triangle','triangle','Stretch the two legs of a right triangle.','Build a 3–4–5 triangle. Double both legs and compare the angle.',[['Base',1,12,1,4,''],['Height',1,10,1,3,'']],(x,y)=>{
 let r=Math.hypot(x,y),a=Math.atan2(y,x)*180/pi,k=Math.min(340/x,190/y),X=76+k*x,Y=240-k*y
 return {art:plain('#e2f0ff')+`<path d="M76 240H${X}V${Y}Z" fill="#9edfcf" stroke="${navy}" stroke-width="4"/>`+line(76,240,X,Y,coral,5)+T((X+76)/2,270,x)+T(X+25,(240+Y)/2,y)+T((X+76)/2-14,(240+Y)/2-12,fmt(r),coral)+line(X-10,230,X-10,240,navy)+line(X-10,230,X,230,navy),alt:'Sides '+x+', '+y+', '+fmt(r),stats:[['Hypotenuse',fmt(r)],['Left angle',fmt(a)+'°'],['Area',x*y/2]],note:'The two shorter sides meet at 90°. Their squared lengths add to '+(x*x+y*y)+', the square of the longest side.'}
})
const quad=ops('Parabola workshop','parabola','Move and flip a quadratic graph.','Place the vertex on the x-axis. Count the points where the curve meets it.',[['Coefficient',-3,3,.5,1,''],['Horizontal shift',-4,4,1,1,''],['Vertical shift',-6,6,1,-3,'']],(a,h,k)=>{
 return {art:grid(x=>a*(x-h)**2+k,a?circle(250+21*h,150-12*k,7,coral):''),alt:'Quadratic with coefficient '+a+' and shifts '+h+', '+k,stats:[['Vertex',a?'('+h+', '+k+')':'None'],['Opens',a>0?'Up':a<0?'Down':'Flat'],['Real zeros',a===0?(k===0?'All x':0):k===0?1:a*k<0?2:0]],note:a?'In y = a(x − h)² + k, the vertex is (h, k). A negative a turns the curve downwards.':'With a = 0, the squared term disappears. The function is now constant.'}
})
const vectors=ops('Vector addition','vectors','Move the tip of a second vector to build a resultant.','Cancel the first vector by choosing the opposite components.',[['Second vector x',-6,6,1,2,''],['Second vector y',-6,6,1,-3,'']],(a,b)=>{
 const x=180,y=188,k=18,p=x+3*k,q=y-2*k,X=p+a*k,Y=q-b*k
 const V=(x,y,X,Y,c)=>{const d=Math.atan2(Y-y,X-x);return x===X&&y===Y?circle(X,Y,5,c):line(x,y,X,Y,c,5)+`<path d="M0 0L-14 -7V7Z" transform="translate(${X} ${Y}) rotate(${d*180/pi})" fill="${c}"/>`}
 return {art:plain(paper)+add(25,i=>line(18+i*k,24,18+i*k,277,'#c2dad9',1))+add(15,i=>line(18,26+i*k,450,26+i*k,'#c2dad9',1))+line(x,24,x,277,'#7b97ab')+line(18,y,450,y,'#7b97ab')+V(x,y,p,q,teal)+V(p,q,X,Y,blue)+V(x,y,X,Y,coral)+circle(x,y,5,navy),alt:'(3, 2) plus ('+a+', '+b+')',stats:[['First','(3, 2)'],['Second','('+a+', '+b+')'],['Sum','('+(a+3)+', '+(b+2)+')']],note:'Follow the green vector and then the blue one. The red vector goes directly from the starting point to the final tip. Add each pair of components separately.'}
})
const tangent=ops('Tangent to a curve','tangent','Move a point along a parabola to see its local slope.','Move from x = −2 to x = 2 and find where the tangent is horizontal.', [['Point x',-3,3,.1,1.5,''],['Coefficient',-1,1,.25,1,'']],(x,a)=>{
 const f=z=>a*z*z,y=f(x),d=2*a*x,at=z=>[250+42*z,150-12*(y+d*(z-x))]
 return {art:grid(f,line(...at(-6),...at(6),coral,4)+circle(...at(x),7,navy),5),alt:'At x = '+x+', slope is '+fmt(d),stats:[['x',x],['f(x)',fmt(y)],['Slope',fmt(d)]],note:'For f(x) = ax² the slope is 2ax. The red line has the same instantaneous rate of change as the blue curve at the marked point.'}
})

const money=ops('The school shop','coin-shop','Pay for a pencil with one-birr coins.','Find three ways to leave the shop with 2 birr in change.',[['Pencil price',1,10,1,5,' birr'],['Coins offered',0,10,1,4,' birr']],(price,paid)=>{
 const diff=paid-price
 const coin=(x,y,lit)=>circle(x,y+3,19,lit?'#b17a23':'#a7bdd1')+circle(x,y,19,lit?gold:'#e8eef4')+circle(x,y,14,lit?'#ffe497':'#f1f7fb')+T(x,y+6,1,lit?navy:'#6c8095',17)
 const art=plain('#d7f1ef')+rect(0,70,500,230,paper)+add(10,i=>rect(i*50,0,50,38,i%2?'#61bfb0':teal)+circle(i*50+25,35,25,i%2?'#61bfb0':teal))+
  '<g transform="translate(110 150) rotate(-24)">'+rect(-17,-70,34,136,gold,3)+rect(-17,-72,34,21,coral,5)+rect(-17,-54,34,10,navy)+rect(-8,-44,7,110,'#ffdb88')+'<path fill="#deb577" d="M-17 66L0 98 17 66Z"/><path fill="#12304a" d="M-6 86L0 98 6 86Z"/></g>'+
  T(112,275,price+' birr')+rect(200,84,272,143,'#dce8f0',15)+add(10,i=>coin(234+51*(i%5),121+51*Math.floor(i/5),i<paid))+T(336,211,'1 birr each',navy,16)+T(336,275,diff===0?'Exact payment':diff<0?'Add '+(-diff)+' more':'Change = '+diff,diff<0?'#ab3c32':teal)
 return {art,alt:'Pencil price '+price+' birr. You offered '+paid+' one-birr coins.',stats:[['Price',price],['Paid',paid],[diff<0?'Still needed':'Change',Math.abs(diff)]],note:diff<0?'Start at '+paid+' and count up to '+price+'. You need '+(-diff)+' more coins.':diff===0?'Each coin pays for one birr of the price. All the coins are used.':'Set aside '+price+' coins to pay. The remaining '+diff+' come back to you as change.'}
})
const volume=ops('Build a box','box-cubes','Stack one-centimetre cubes and count the layers.','Make a box of 24 cubes, pin the results, then find a different shape with the same volume.',[['Length',1,7,1,4,' cm'],['Width',1,6,1,3,' cm'],['Layers',1,5,1,2,'']],(l,w,h)=>{
 const total=l*w*h, scale=Math.min(1.45,222/(11*(l+w)+21*h))
 const cube=(x,y,z)=>'<g transform="translate('+((x-y)*21)+' '+((x+y)*11-z*21)+')" stroke="#1c4761" stroke-linejoin="round" stroke-width="1.5"><path d="M-21 0L0 11V32L-21 21Z" fill="#53bbac"/><path d="M21 0L0 11V32L21 21Z" fill="#2f8b97"/><path d="M0-11L21 0 0 11-21 0Z" fill="'+(z===h-1?'#ffdd82':'#adedd5')+'"/></g>'
 const art=plain('#eaf6f7')+'<g transform="translate('+(250-(l-w)*10.5*scale)+' '+(140-(11*(l+w)-21*h+20)*scale/2)+') scale('+scale+')">'+add(h,z=>add(l,x=>add(w,y=>cube(x,y,z))))+'</g>'+T(250,285,l+' × '+w+' × '+h+' = '+total+' cm³',navy,21)
 return {art,alt:l+' by '+w+' cubes per layer. '+h+' layers with '+total+' cubes altogether.',stats:[['Base area',l*w+' cm²'],['Height',h+' cm'],['Volume',total+' cm³']],note:'Each layer has '+l+' × '+w+' = '+(l*w)+' cubes. Stack '+h+' such layers, including the hidden cubes, to fill this rectangular box.'}
})
window.newaySims.Mathematics=g=>[
 [dots,place,clock,money],[place,multiply,fraction,dots],[multiply,clock,place,fraction],[fraction,angles,clock,multiply],
 [fraction,mean,angles,volume],[mean,fraction,angles,volume],[linear,mean,angles,volume],[tri,linear,mean,volume],[vectors,tri,linear,mean],
 [quad,tri,linear,volume],[vectors,quad,mean,linear],[tangent,mean,linear,quad]
][g-1]
})()
