// Shared recognition algorithm for a blob worker and its local fallback.
((slot) => {
  slot.createReader = function createReader(network, vocabulary) {
    'use strict';
const words = new Set(vocabulary);
function spelling(raw) {
  if (/^\d+$/.test(raw) || raw.length < 3 || !/[a-z]/i.test(raw)) return raw;
  let word = raw.toLowerCase();
  const caps = raw.replace(/[^A-Za-z]/g,'').length > 2 && !/[a-z]/.test(raw);
  if (!words.has(word)) {
    const variants = [word.replace(/[0158]/g,c=>({'0':'o','1':'l','5':'s','8':'b'})[c]),
      word.replace(/[0158]/g,c=>({'0':'o','1':'i','5':'s','8':'b'})[c]),word.replace(/l/g,'i'),word.replace(/i/g,'l')];
    const hits=[...new Set(variants.filter(x=>words.has(x)))];
    if(hits.length!==1) return raw;
    word=hits[0];
  }
  return caps?word.toUpperCase():/^[A-Z]/.test(raw)?word[0].toUpperCase()+word.slice(1):word;
}

function classify(features) {
  let input = features;
  for (let k=0;k<2;k++) {
    const weights = network.w[k];
    input = network.b[k].map((bias,n)=>{
      let z = bias, offset=n*input.length;
      for (let i=0; i<input.length; i++) z+=weights[offset+i]*input[i];
      return k ? z : Math.max(0,z);
    });
  }
  const peak = Math.max(...input);
  const confidence = 1/input.reduce((s,z)=>s+Math.exp(z-peak),0);
  return confidence<.39 ? '?' : network.labels[input.indexOf(peak)];
}

function runs(counts,threshold,gap) {
  const spans=[];
  for (let i=0;i<counts.length;i++) {
    if (counts[i]<=threshold) continue;
    let last=spans.at(-1);
    if (!last || i-last[1]>gap) spans.push([i,i+1]);
    else last[1]=i+1;
  }
  return spans;
}
function readInk(data,width,height) {
  const rows=new Uint16Array(height);
  for(let y=0;y<height;y++){
    for(let x=0;x<width;x++) rows[y]+=data[y*width+x]===1?1:0;
    if(rows[y]>width*.72) {
      data.fill(0,y*width,(y+1)*width);
      rows[y]=0;
    }
  }
  const lines=[];
  let total=0;
  for(const [top,bottom] of runs(rows,Math.floor(width*.001),Math.max(2,Math.round(width*.004)))){
    if(bottom-top<6)continue;
    const cols=new Uint16Array(width);
    for(let y=top;y<bottom;y++)for(let x=0;x<width;x++) cols[x]+=data[y*width+x]===1?1:0;
    const spans=runs(cols,0,0);
    const gaps=spans.slice(1).map(([x],i)=>x-spans[i][1]).sort((a,b)=>a-b);
    const typical=gaps[Math.floor(gaps.length*.45)]||0;
    const space=Math.max(3,(bottom-top)*.29,spans.length>5?typical*1.7:0);
    let line='', last=-1;
    for(const [left,right] of spans) {
      let lo=bottom,hi=top,ink=0;
      for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
        if(data[y*width+x]===1){lo=Math.min(lo,y);hi=Math.max(hi,y+1);ink++}
      }
      if(ink<5) continue;
      if(++total>1600)throw Error('too dense');
      if(last>=0 && left-last>space) line+=' ';
      last=right;
      const w=right-left,h=hi-lo;
      if(h<(bottom-top)*.24 && w<(bottom-top)*.25){line+=lo>top+(bottom-top)*.6?'.':"'";continue}
      if(w>h*2.4 && h>(bottom-top)*.6){line+='[?]';continue}
      const a=new Float32Array(225);
      for(let j=0;j<16;j++)for(let i=0;i<14;i++){
        let value=0;
        for(let v=0;v<3;v++)for(let u=0;u<3;u++){
          const y=lo+Math.floor((j+(v+.5)/3)*h/16),x=left+Math.floor((i+(u+.5)/3)*w/14);
          value+=data[y*width+x]===1?1:0;
        }
        a[j*14+i]=value/9;
      }
      a[224]=Math.min(2,w/h)*2;
      line+=classify(a);
    }
    if(line.trim())lines.push(line.replace(/[A-Za-z0-9]+/g,spelling));
  }
  return lines.join('\n');
}

    return readInk;
  };
})(window.newayInkComponents);
