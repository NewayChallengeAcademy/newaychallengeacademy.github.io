// Shared, local photo editor for Book AI, Orbit, and the encrypted notebook.
// Only an explicit click in the optional online section sends cropped pixels.
(() => {
  'use strict'
  const el=(tag,root,cls='',value='')=>{
    const node=document.createElement(tag);node.className=cls;node.textContent=value;root.append(node);return node
  }
  const btn=(parent,label,fn,cls='')=>{
    const b=el('button',parent,cls,label);b.type='button';b.onclick=fn;return b
  }
  const clamp=(v,max=1)=>Math.min(max,Math.max(0,v))
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  function supported(endpoint){
    if(!endpoint||location.protocol!=='https:')return false
    try{const u=new URL(endpoint,location.href);return u.origin===location.origin&&!u.username&&!u.password&&u.protocol==='https:'&&u.href}catch{return false}
  }
  function mask(canvas) {
    const {width:w,height:h}=canvas, data=canvas.getContext("2d").getImageData(0,0,w,h).data;
    const gray=new Uint8Array(w*h), sum=new Uint32Array((w+1)*(h+1)), pitch=w+1;
    for(let y=0;y<h;y++){
      let total=0;
      for(let x=0;x<w;x++){
        const i=y*w+x;
        gray[i]=(data[4*i]+2*data[4*i+1]+data[4*i+2])/4;
        total+=gray[i];
        sum[(y+1)*pitch+x+1]=sum[y*pitch+x+1]+total;
      }
    }
    const radius=Math.max(16,Math.floor(w/40));
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=Math.max(0,x-radius),b=Math.min(w,x+radius+1),c=Math.max(0,y-radius),d=Math.min(h,y+radius+1);
      const mean=(sum[d*pitch+b]-sum[d*pitch+a]-sum[c*pitch+b]+sum[c*pitch+a])/((b-a)*(d-c));
      gray[y*w+x]=gray[y*w+x]<mean*.81?1:0;
    }
    return gray;
  }

  const captions={
    en:['Upload Image','Take Photo','Reading image…','Add to note','Use text','Review photo','Read printed text','Try handwriting'],
    am:['ምስል ይምረጡ','ፎቶ ያንሱ','ምስሉን በማንበብ ላይ…','ወደ ማስታወሻ ጨምር','ጽሑፉን ተጠቀም','ፎቶውን ይመልከቱ','የታተመ ጽሑፍ አንብብ','የእጅ ጽሑፍ ሞክር'],
    om:['Suuraa filadhu','Suuraa kaasi','Suuraa dubbisaa jira…','Yaadannootti dabali','Barreeffama fayyadami','Suuraa ilaali','Barruu maxxanfame dubbisi','Barreeffama harkaa yaali']
  }
  function fit(image,side=1860){
    const sw=image.videoWidth||image.naturalWidth||image.width, sh=image.videoHeight||image.naturalHeight||image.height
    if(!sw||!sh||Math.min(sw,sh)<10)throw Error('Choose a larger image.')
    const k=Math.min(1,side/Math.max(sw,sh)),c=document.createElement('canvas')
    c.width=Math.max(1,Math.round(sw*k));c.height=Math.max(1,Math.round(sh*k))
    const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(image,0,0,c.width,c.height)
    return c
  }
  function pack(canvas){
    for(const [side,q] of [[1344,.82],[1152,.76],[960,.69],[824,.63],[640,.54]]){
      const jpeg=fit(canvas,side).toDataURL('image/jpeg',q)
      if(jpeg.length<205000&&jpeg.startsWith('data:image/jpeg;base64,'))return jpeg
    }
    throw Error('Crop to a smaller area before saving.')
  }
  async function decode(file){
    if(file.size>20*1024*1024||!/^image\/(jpeg|webp|png|bmp|heif|heic|gif)$/i.test(file.type))throw Error('Choose a clear JPEG, PNG or WebP up to 20 MB.')
    const img=new Image(),url=URL.createObjectURL(file)
    try{img.src=url;await img.decode();return fit(img)}
    finally{URL.revokeObjectURL(url)}
  }
  const photoPattern=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/
  function choose(options){
    const {camera=false,existing,owner,lang='en',note=false,context={},accept,limit=400}=options
    const t=captions[lang]||captions.en
    const d=el('dialog',document.body,'nx-photo')
    d.setAttribute('aria-label',t[5])
    const heading=el('div',d,'nx-head');el('strong',heading,'',t[5]);btn(heading,'×',()=>d.close()).setAttribute('aria-label','Close photo editor')
    const wrap=el('section',d,'nx-content')
    const msg=el('p',wrap,'nx-info','Keep faces, names and IDs out of photos. Local scanning works best with clear English letters and numbers.')
    const status=el('p',wrap,'nx-State','');status.setAttribute('role','status')
    const picker=el('div',wrap,'nx-row')
    const input=el('input',picker);input.type='file';input.accept='image/*';input.hidden=true
    const video=el('video',wrap);video.hidden=true;video.playsInline=true;video.muted=true
    const take=btn(wrap,'Capture photo',()=>{if(video.videoWidth){const shot=fit(video);stopCamera();begin(shot)}},'nx-accent');take.hidden=true
    const panel=el('section',wrap,'nx-edit');panel.hidden=true
    const scene=el('div',panel,'nx-scene')
    const canvas=el('canvas',scene);canvas.setAttribute('aria-label','Photo preview. Drag to select the area to crop.')
    const marquee=el('div',scene,'nx-selection');marquee.hidden=true
    const bar=el('div',panel,'nx-row'),reading=el('div',panel,'nx-row')
    const label=el('label',panel,'nx-caption','Review and correct the text')
    const copy=el('textarea',label);copy.rows=3;copy.maxLength=limit;copy.placeholder=note?'Read the photo or type a caption…':'Read the photo or type one question…';copy.autocomplete='off'
    const visionPreview=el('div',panel,'nx-vision')
    visionPreview.hidden=true
    const remote=supported(window.newayVisionEndpoint)
    const footer=el('div',panel,'nx-end')
    const attach=el('label',footer,'nx-check')
    const keep=document.createElement('input');keep.type='checkbox';keep.checked=note;attach.append(keep,document.createTextNode(note?' Save photo in this note':' Attach for school vision review'));attach.hidden=!note&&!options.allowAttachment
    const apply=btn(footer,note?t[3]:t[4],()=>{
      try{
        if(rect)return say('Choose Crop or Reset before continuing.')
        const value=copy.value.trim()
        if(!value&&(!(note||options.allowAttachment)||!keep.checked))return say('Read the text or type a question first.')
        if(value.length>limit)return say('Shorten the text to '+limit+' characters.')
        if(!owner?.isConnected)return d.close()
        const result=accept({text:value,image:(note||options.allowAttachment)&&keep.checked?pack(canvas):''})
        if(typeof result==='string')return say(result)
        d.close()
      }catch(e){say(e.message)}
    },'nx-accent')
    let camTimer,stream,base,rect,start,scan,version=0,cameraVersion=0
    const say=value=>{status.textContent=value}
    function stopCamera(){
      clearTimeout(camTimer);cameraVersion++;stream?.getTracks().forEach(track=>track.stop());stream=null
      video.srcObject=null;video.hidden=true;take.hidden=true
    }
    function wait(value){
      for(const node of [...bar.children,...reading.querySelectorAll('button'),apply])node.disabled=value
      copy.readOnly=value;canvas.style.pointerEvents=value?'none':'auto'
      status.classList.toggle('nx-busy',value)
    }
    function draw(image){
      canvas.width=image.width;canvas.height=image.height
      canvas.getContext('2d',{willReadFrequently:true}).drawImage(image,0,0)
      marquee.hidden=true;rect=start=null
    }
    function begin(c){
      if(!d.open)return
      stopCamera();base=c;panel.hidden=false;picker.hidden=true;draw(base)
      wait(false);say('Drag over the part you need, then choose Crop.');copy.value=''
      if(!existing)read('print')
    }
    async function load(file){
      if(!file)return
      say('Preparing photo…')
      try{begin(await decode(file))}
      catch{say('Could not open this image. Try a JPEG or PNG under 20 MB.')}
      input.value=''
    }
    input.onchange=()=>load(input.files[0])
    const upload=()=>{input.removeAttribute('capture');input.click()}
    const phone=()=>{input.setAttribute('capture','environment');input.click()}
    btn(picker,t[0],upload);btn(picker,'Use camera app',phone)
    async function capture(){
      if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext)return phone()
      const token=++cameraVersion
      say('Allow the camera to photograph your work, or choose a saved image.')
      try{
        const feed=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920}},audio:false})
        if(!d.open||token!==cameraVersion){feed.getTracks().forEach(t=>t.stop());return}
        stream=feed;video.srcObject=feed;video.hidden=false
        const noFeed=()=>{if(token===cameraVersion){stopCamera();say('No video received. Use the camera app or choose a saved image.')}}
        camTimer=setTimeout(noFeed,10000)
        feed.getVideoTracks?.()[0]?.addEventListener('ended',noFeed,{once:true})
        say('Starting camera…')
        await video.play()
        if(!video.videoWidth||!video.videoHeight)return noFeed()
        clearTimeout(camTimer)
        if(token!==cameraVersion)return
        take.hidden=false;say('Centre your page and hold the camera still.')
      }catch{
        if(token===cameraVersion){stopCamera();say('Camera unavailable. Use your camera app or choose a saved image.')}
      }
    }
    function point(e){
      const b=canvas.getBoundingClientRect()
      return [clamp((e.clientX-b.left)/b.width),clamp((e.clientY-b.top)/b.height)]
    }
    function select(a,b){
      rect=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])]
      const r=canvas.getBoundingClientRect(),box=scene.getBoundingClientRect()
      Object.assign(marquee.style,{left:(r.x-box.x+rect[0]*r.width)+'px',top:(r.y-box.y+rect[1]*r.height)+'px',width:rect[2]*r.width+'px',height:rect[3]*r.height+'px'})
      marquee.hidden=false
    }
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=point(e);select(start,start)}
    canvas.onpointermove=e=>{if(start)select(start,point(e))}
    canvas.onpointerup=e=>{if(start)select(start,point(e));if(rect&&(rect[2]<.01||rect[3]<.01)){rect=null;marquee.hidden=true}start=null}
    canvas.onpointercancel=()=>{rect=start=null;marquee.hidden=true}
    function changed(image){
      visionPreview.hidden=true;visionPreview.replaceChildren();draw(image);say('Photo updated. Check the text or read the image again.')
    }
    btn(bar,'Crop',()=>{
      const [x,y,w,h]=rect||[.08,.08,.84,.84]
      const c=document.createElement('canvas')
      c.width=canvas.width*w;c.height=canvas.height*h
      if(Math.min(c.width,c.height)<12)return say('Select a larger area by dragging on the photo.')
      c.getContext('2d').drawImage(canvas,x*canvas.width,y*canvas.height,c.width,c.height,0,0,c.width,c.height);changed(c)
    })
    btn(bar,'Rotate 90°',()=>{
      const c=document.createElement('canvas');c.width=canvas.height;c.height=canvas.width
      const g=c.getContext('2d');g.translate(c.width,0);g.rotate(Math.PI/2);g.drawImage(canvas,0,0);changed(c)
    })
    btn(bar,'Reset',()=>changed(base))
    async function read(mode){
      if(scan||!d.open)return
      if(rect)return say('Choose Crop or Reset before reading the photo.')
      const token=++version;scan=new AbortController()
      wait(true);say(mode==='solve'?'Thinking…':t[2]);const signal=scan.signal
      const activeScan=scan, timer=setTimeout(()=>activeScan.abort(),45000)
      const minimum=delay(mode==='solve'?1800:620)
      try{
        const operation=async()=>{
          if(mode==='print'){
            return window.NewayOCR.read(canvas,{signal,onProgress:p=>{
              if(token===version)say(t[2]+' '+Math.round(clamp(p)*100)+'%')
            }})
          }
          if(mode==='pen'){const pen=fit(canvas,1600);return window.readNewayInk(mask(pen),pen.width,pen.height,signal)}
          if(!remote||!['online','solve'].includes(mode))throw Error('Unavailable')
          if(!window.NewayAPI.csrf)throw Error('School session unavailable')
          const res=await fetch(remote,{method:'POST',credentials:'same-origin',mode:'same-origin',cache:'no-store',redirect:'error',signal,
            headers:{'Content-Type':'application/json','X-Neway-CSRF':window.NewayAPI.csrf},body:JSON.stringify({image:pack(canvas),lang,grade:context.grade,subject:context.subject,unit:context.unit,task:mode==='solve'?'explain':'transcribe'})})
          if(!res.ok)throw Error('Unavailable')
          const data=await window.NewayAPI.json(res,96000)
          const line=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n
          if(!data||typeof data!=='object'||Array.isArray(data)||!line(data.text,20000))throw Error('Invalid transcript')
          if(mode==='solve'&&(!Array.isArray(data.steps)||!data.steps.length||data.steps.length>6||!data.steps.every(v=>line(v,450))||!line(data.answer,500)))throw Error('Invalid explanation')
          if(mode==='solve')await minimum
          if(mode==='solve'&&token===version&&d.open&&!signal.aborted){
            const steps=Array.isArray(data.steps)?data.steps.slice(0,6).filter(x=>typeof x==='string'&&x.trim()):[]
            if(!steps.length||typeof data.answer!=='string')throw Error('A worked solution is required.')
            visionPreview.replaceChildren();visionPreview.hidden=false
            el('strong',visionPreview,'','Online explanation · Check against your lesson')
            const list=el('ol',visionPreview)
            for(const step of steps)el('li',list,'',step.slice(0,450))
            el('p',visionPreview,'',data.answer.slice(0,500))
          }
          return typeof data.text==='string'?data.text:''
        }
        const [value]=await Promise.all([operation(),minimum])
        if(!d.open||token!==version)return
        const s=String(value||'').trim()
        if(s)copy.value=s.slice(0,20000)
        say(s.length>limit?'Select one question or shorten the text to '+limit+' characters.':s?'Check spelling and numbers before using the text.':'No clear text found. Try rotating or cropping, then scan again.')
      }catch{
        if(d.open&&token===version)say('Could not read this photo. Try a closer crop or type the text below.')
      }finally{clearTimeout(timer);if(token===version){scan=null;wait(false)}}
    }
    btn(reading,t[6],()=>read('print'),'nx-accent');btn(reading,t[7],()=>read('pen'))
    if(remote)btn(reading,'Online handwriting',()=>{
      if(confirm('Send only this cropped photo and lesson details to the school’s vision service? Keep people and private details out of the image.'))read('online')
    })
    if(remote&&!note)btn(reading,'Online explanation',()=>{
      if(confirm('Send the current photo and lesson details to the school’s vision service for a worked explanation? Crop out any private details first.'))read('solve')
    })
    window.NewayMic?.attach(reading,copy,()=>options.noteContext?.()||{...context,lang},{blocked:()=>!!scan})
    const stop=btn(panel,'Stop reading',()=>{version++;scan?.abort();scan=null;wait(false);say('Reading stopped. Your photo is still here.')})
    const sync=()=>{stop.hidden=!status.classList.contains('nx-busy')}
    const observer=new MutationObserver(sync);observer.observe(status,{attributes:true});sync()
    const ownerGone=new MutationObserver(()=>{if(!owner?.isConnected)d.close()})
    ownerGone.observe(document.body,{childList:true,subtree:true})
    const shutdown=()=>d.close()
    addEventListener('pagehide',shutdown);if(note)addEventListener('neway-vault-change',shutdown)
    d.onclose=()=>{
      version++;scan?.abort();observer.disconnect();ownerGone.disconnect();stopCamera()
      removeEventListener('pagehide',shutdown);removeEventListener('neway-vault-change',shutdown)
      canvas.width=canvas.height=0;copy.value='';base=null;d.remove()
    }
    d.showModal()
    if(existing&&photoPattern.test(existing)){
      const im=new Image();im.onload=()=>begin(fit(im));im.src=existing
    }else if(camera)capture()
    else upload()
  }
  function buttons(parent,options){
    const row=el('div',parent,'nx-photoTools'),t=captions[options.lang]||captions.en
    btn(row,t[0],()=>choose({...options,owner:row}))
    btn(row,t[1],()=>choose({...options,camera:true,owner:row}))
    return row
  }
  function notebook(host,body,getCurrent,change,isBusy){
    const images=el('div',host,'nx-strip')
    const accept=index=>({text,image})=>{
      if(isBusy())return 'Wait for the current note to finish saving.'
      const note=getCurrent(),next=[body.value,text].filter(Boolean).join('\n')
      if(next.length>body.maxLength)return 'This note is full. Shorten the text or start a new note.'
      const photos=[...(note.photos||[])]
      if(index!=null){if(image)photos[index]=image;else photos.splice(index,1)}
      else if(image)photos.push(image)
      body.value=next;note.photos=photos;refresh();change()
    }
    const opt={limit:body.maxLength,note:true,noteContext:getCurrent}
    buttons(host,{...opt,accept:accept(null)})
    function refresh(){
      images.replaceChildren()
      const note=getCurrent()
      ;(note.photos||[]).forEach((src,i)=>{
        if(!photoPattern.test(src))return
        const box=el('div',images,'nx-thumb')
        const thumb=btn(box,'',()=>choose({...opt,owner:box,existing:src,accept:accept(i)}))
        const img=el('img',thumb);img.src=src;img.alt='Edit or read attached photo '+(i+1)
        btn(box,'×',()=>{
          if(!isBusy()&&confirm('Remove this photo from your note?')){
            note.photos=note.photos.filter((_,n)=>n!==i);refresh();change()
          }
        }).setAttribute('aria-label','Remove photo '+(i+1))
      })
    }
    return refresh
  }
  window.NewayPhoto=Object.freeze({choose,buttons,notebook})
})()
