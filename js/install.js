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
 const ready=()=>say(missing?'Offline lessons saved. Some extras are unavailable ('+missing+').':navigator.onLine?'Lessons ready offline · PDFs saved separately':'Offline · Using saved lessons');
 let missing='';
 const retry=document.createElement('button');
 retry.type='button';retry.textContent='Retry extras';retry.hidden=true;row.append(retry);
 const report=()=>navigator.serviceWorker.controller?.postMessage('neway-offline-status');
 retry.onclick=()=>{
   if(!navigator.onLine){say('Reconnect to download missing files.');return}
   retry.hidden=true;say('Checking offline files…');
   navigator.serviceWorker.controller?.postMessage('neway-offline-retry');
 };
 navigator.serviceWorker.addEventListener('controllerchange',report);
 window.addEventListener('online',report);
 const issue=()=>say(missing?'Offline setup incomplete. Reconnect to retry '+missing+'.':'Offline setup incomplete. Check free space and reopen while online.');
 navigator.serviceWorker.addEventListener('controllerchange',ready);
 navigator.serviceWorker.addEventListener('message',e=>{
   if(e.data?.kind!=='neway-cache'||!Number.isInteger(e.data.percent))return;
   missing=typeof e.data.missing==='string'?e.data.missing.slice(0,100):'';
   retry.hidden=!missing||e.data.percent!==100;
   if(missing&&e.data.percent!==100)return issue();
   if(e.data.percent===100&&navigator.serviceWorker.controller)return ready();
   say('Preparing offline lessons · '+e.data.percent+'%');
 });
 const status=()=>navigator.serviceWorker.controller?ready():say(navigator.onLine?'Preparing offline lessons…':'Connect once to save lessons.');
 for(const e of ['online','offline'])addEventListener(e,status);
 status();
 navigator.serviceWorker.register(new URL('sw.js',root),{scope:root.href,updateViaCache:'none'}).then(reg=>{
   function track(){
     const worker=reg.installing;
     worker?.addEventListener('statechange',()=>{
       if(worker.state==='redundant'&&!reg.active)issue();
       if(worker.state==='installed'&&reg.active)say('Updated lessons ready. Close all Neway tabs to switch.');
     });
   }
   track();reg.addEventListener('updatefound',track);
   navigator.serviceWorker.ready.then(()=>{ready();report()});
 }).catch(issue);
})();
