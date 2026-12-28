(()=>{
 'use strict';
 const root=new URL('../',document.currentScript.src),host=document.querySelector('[data-study-summary]');
 const row=document.createElement('div'),message=document.createElement('span'),install=document.createElement('button'),help=document.createElement('span');
 row.className='install16';message.role='status';help.role='status';install.type='button';install.textContent='Install Neway';
 row.append(message,install,help);host?.append(row);
 const say=text=>{message.textContent=text};
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 install.hidden=!!standalone();
 if(location.protocol==='file:'||!window.isSecureContext||!('serviceWorker' in navigator)){
   install.hidden=true;say('For offline installation, open the secure school site in a browser.');return;
 }
 let prompt;
 window.addEventListener('beforeinstallprompt',e=>{
   if(host){e.preventDefault();prompt=e}
 });
 window.addEventListener('appinstalled',()=>{install.hidden=true;prompt=null;help.textContent='Installed.'});
 install.onclick=async()=>{
   if(prompt){
     const current=prompt;prompt=null;
     try{await current.prompt();await current.userChoice;return}catch{}
   }
   help.textContent=help.textContent?'':'Choose Install app in your browser menu, or Share → Add to Home Screen on iPhone and iPad.';
 };
 let missing='',storage=false,checked=false,waiting=false,timeout;
 const describe=list=>{
   const categories=new Set();
   for(const name of list.split(/, */)){
     if(name.startsWith('js/note-ink/'))categories.add('handwriting');
     else if(name.startsWith('js/ocr/'))categories.add('printed text');
     else if(name.startsWith('audio/'))categories.add('voice');
     else if(name.startsWith('images/'))categories.add('photos');
     else if(name)categories.add('lesson files');
   }
   return [...categories].join(', ');
 };
 const ready=()=>{
   if(waiting)return say('Updated lessons ready. Close all Neway tabs to switch.');
   if(!checked)return say('Checking offline files…');
   if(missing)return say('Offline lessons saved. '+(storage?'More browser storage needed for ':'Still to save · ')+describe(missing)+'.');
   say(navigator.onLine?'Lessons ready offline · PDFs saved separately':'Offline · Using saved lessons');
 };
 const retry=document.createElement('button');
 retry.type='button';retry.textContent='Retry extras';retry.hidden=true;row.append(retry);
 const issue=()=>say(storage?'Offline setup needs more browser storage. Free space and retry.':'Offline setup incomplete. Check free space and reopen while online.');
 function report(repair=false){
   const worker=navigator.serviceWorker.controller;
   if(!worker)return;
   if(repair&&!navigator.onLine){say('Reconnect to download missing files.');return}
   if(repair){
     retry.hidden=true;say('Checking offline files…');
     clearTimeout(timeout);
     timeout=setTimeout(()=>{retry.hidden=false;say('Still waiting for offline files. Check your connection and retry.')},60000);
   }
   worker.postMessage(repair?'neway-offline-retry':'neway-offline-status');
 }
 retry.onclick=()=>report(true);
 navigator.serviceWorker.addEventListener('controllerchange',()=>{waiting=false;checked=false;ready();report()});
 navigator.serviceWorker.addEventListener('message',e=>{
   if(e.data?.kind!=='neway-cache'||!Number.isInteger(e.data.percent))return;
   if(navigator.serviceWorker.controller&&e.source!==navigator.serviceWorker.controller)return;
   missing=typeof e.data.missing==='string'?e.data.missing.slice(0,12000):'';
   storage=e.data.storage===true;
   clearTimeout(timeout);
   retry.hidden=!missing||e.data.percent!==100;
   if(missing&&e.data.percent!==100)return issue();
   if(e.data.percent===100&&navigator.serviceWorker.controller){checked=true;return ready()}
   say('Preparing offline lessons · '+e.data.percent+'%');
 });
 const status=()=>navigator.serviceWorker.controller?ready():say(navigator.onLine?'Preparing offline lessons…':'Connect once to save lessons.');
 addEventListener('online',()=>{status();report(!!missing)});
 addEventListener('offline',status);
 status();
 navigator.serviceWorker.register(new URL('sw.js',root),{scope:root.href,updateViaCache:'none'}).then(reg=>{
   function track(){
     if(reg.waiting&&reg.active){waiting=true;ready()}
     const worker=reg.installing;
     worker?.addEventListener('statechange',()=>{
       if(worker.state==='redundant'&&!reg.active)issue();
       if(worker.state==='installed'&&reg.active){waiting=true;ready()}
     });
   }
   track();reg.addEventListener('updatefound',track);
   navigator.serviceWorker.ready.then(()=>{ready();report()});
 }).catch(issue);
})();
