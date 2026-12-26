// File-friendly local recognition. Only classic scripts read sibling files.
// All pixels remain on-device. Network access and server APIs are unnecessary.
(() => {
  'use strict';
  const base = document.currentScript.src;
  const slot = window.newayInkComponents = Object.create(null);
  let pending, localReader;
  const load = name => new Promise((resolve,reject) => {
    const script = document.createElement('script');
    script.src = new URL(name + '.js', base).href;
    script.onload = () => {script.remove(); resolve();};
    script.onerror = () => {script.remove(); reject(Error('Keep all four handwriting files together in the note-ink folder.'));};
    document.head.append(script);
  });
  function initialize() {
    if (!pending) pending = Promise.all(['worker','weights','words'].map(load)).then(() => {
      if (!slot.createReader || !slot.network || !slot.vocabulary)
        throw Error('Unable to load the handwriting model.');
    }).catch(error => {pending=null; throw error;});
    return pending;
  }
  window.readNewayInk = (mask,width,height,signal) => new Promise((resolve,reject) => {
    if (!(mask instanceof Uint8Array) || !Number.isInteger(width) || !Number.isInteger(height) ||
        Math.min(width,height) < 1 || Math.max(width,height) > 1600 || mask.length !== width*height) {
      reject(Error('Choose a smaller crop.')); return;
    }
    let worker, url, localTimer, finished=false, fallback=false;
    const pixels = mask.slice();
    const timeout = setTimeout(stop,20000);
    function release() {
      if(worker) {worker.terminate(); worker=null;}
      if(url) {URL.revokeObjectURL(url); url=null;}
    }
    function finish(text,error) {
      if(finished)return;
      finished=true;
      clearTimeout(timeout); clearTimeout(localTimer);
      signal?.removeEventListener('abort',stop);
      release();
      if(typeof text === 'string')resolve(text);
      else reject(error || Error('Try a closer crop of one line of text.'));
    }
    function stop(){finish();}
    function local() {
      if(finished || fallback)return;
      fallback=true; release();
      localTimer=setTimeout(() => {
        if(finished)return;
        try{
          localReader ||= slot.createReader(slot.network,slot.vocabulary);
          finish(localReader(pixels,width,height));
        }catch{stop();}
      },0);
    }
    if(signal?.aborted)return stop();
    signal?.addEventListener('abort',stop,{once:true});
    initialize().then(() => {
      if(finished)return;
      try{
        const source = 'const createReader = ' + slot.createReader.toString() + ';' +
          'self.onmessage = ({data:d}) => {' +
          'try {self.postMessage({text:createReader(d.network,d.vocabulary)(d.mask,d.width,d.height)});}' +
          'catch {self.postMessage({error:true});}};';
        url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
        worker=new Worker(url);
        worker.onerror=e=>{e.preventDefault();local();};
        worker.onmessageerror=local;
        worker.onmessage=({data})=>finish(data?.text);
        worker.postMessage({network:slot.network,vocabulary:slot.vocabulary,mask:pixels,width,height});
      }catch{local();}
    },error=>finish(undefined,error));
  });
})();
