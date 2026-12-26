const buttons=[...document.querySelectorAll('[data-file]')];
async function showCode(button){
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const file=button.dataset.file;
  document.getElementById('code-status').textContent='Loading '+button.textContent+'…';
  try{
    
    const code=window.newayFiles[file];document.getElementById('code').textContent=code;
    document.getElementById('code-status').textContent=button.textContent+' · '+code.split('\n').length+' lines · '+(new Blob([code]).size/1024).toFixed(1)+' KB';
    const link=document.getElementById('download-file');link.href=file.slice(0,-4);link.download=link.href.split('/').pop();
  }catch{document.getElementById('code-status').textContent='Open the live code page, or download the ZIP and open its files in a text editor.';}
}
buttons.forEach(button=>button.addEventListener('click',()=>showCode(button)));showCode(buttons[0]);
