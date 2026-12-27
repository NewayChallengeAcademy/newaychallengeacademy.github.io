// A single temporary attachment. Re-encode pixels; never keep paths, EXIF or
// images in chat history, service worker caches or browser storage.
window.orbitPhoto = function(get, resize, interrupt) {
  const frame = get("attachment"), canvas = get("picture"), field = get("input");
  const notice = get("photo-info"), consent = get("send-photo"), read = get("scan");
  let jpeg = "", generation = 0, pending, processing = false;
  let eligible = false, locked = false;
  const localScan = typeof window.TextDetector === "function" || !!window.readNewayInk;
  function reset() {
    generation++;
    pending?.abort();
    jpeg = ""; processing = false;
    consent.checked = false;
    canvas.width = canvas.height = 0;
    frame.hidden = true;
    get("camera-file").value = get("image-file").value = "";
    get("photo-error").textContent = "";
  }
  function update(canSend, busy, scan, canLogin, canEnable) {
    if (canSend !== eligible) consent.checked = false;
    eligible = canSend;
    locked = busy;
    get("camera").disabled = get("upload").disabled = busy;
    get("remove-photo").disabled = busy;
    consent.disabled = busy;
    get("consent-row").hidden = !eligible || !jpeg;
    get("scan-login").hidden = true;
    get("vision-setting").hidden = !jpeg || !canEnable;
    read.hidden = !jpeg || !localScan;
    read.disabled = processing || busy;
    read.textContent = "Read on device";
    if (!processing) notice.textContent = eligible
      ? "Keep faces, names and IDs out of the photo."
      : localScan
        ? "Read clear letters and numbers on this device, then check the text before sending. Diagram analysis needs a connected vision model."
        : "Vision is off. Type the problem below, then remove the photo to send text.";
  }
  async function prepare(input) {
    const file = input.files?.[0];
    if (!file || locked) return;
    interrupt();
    reset();
    const id = generation;
    processing = true;
    frame.hidden = false;
    notice.textContent = "Preparing photo…";
    resize();
    try {
      if (file.size > 20 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/i.test(file.type))
        throw Error("Choose a JPEG, PNG or WebP up to 20 MB.");
      const photo = await createImageBitmap(file);
      try {
        if (id !== generation) return;
        const fit = Math.min(1, 1470 / Math.max(photo.width,photo.height));
        canvas.width = Math.round(photo.width * fit);
        canvas.height = Math.round(photo.height * fit);
        if (Math.min(canvas.width,canvas.height) < 20) throw Error("Choose a larger photo.");
        const ctx = canvas.getContext("2d", {willReadFrequently:true});
        ctx.fillStyle = "#fff";
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(photo,0,0,canvas.width,canvas.height);
        for (const quality of [.88,.77,.65,.5]) {
          const data = canvas.toDataURL("image/jpeg", quality);
          if (data.startsWith("data:image/jpeg;base64,") && data.length <= 1200023) {
            jpeg = data;
            break;
          }
        }
        if (!jpeg) throw Error("Crop to one problem and choose the photo again.");
      } finally { photo.close(); }
    } catch (error) {
      if (id !== generation) return;
      reset();
      get("photo-error").textContent = error.message;
      resize();
    } finally {
      if (id === generation) { processing = false; resize(); }
    }
  }
  function editor(camera) {
    if(locked)return;
    if(!window.NewayPhoto)return get(camera?"camera-file":"image-file").click();
    interrupt();
    window.NewayPhoto.choose({camera,allowAttachment:eligible,owner:field,limit:field.maxLength>0?field.maxLength:2000,
      accept({text,image}){
        const next=[field.value.trim(),text].filter(Boolean).join("\n");
        if(field.maxLength>0&&next.length>field.maxLength)return "Please select a shorter question.";
        reset()
        if(image&&eligible){
          const preview = new Image(), id = generation;
          processing=true;frame.hidden=false;
          notice.textContent='Preparing photo…';
          preview.onload=()=>{
            if(id!==generation)return;
            canvas.width=preview.naturalWidth;canvas.height=preview.naturalHeight;
            canvas.getContext("2d").drawImage(preview,0,0);
            jpeg=image;processing=false;resize()
          };
          preview.onerror=()=>{if(id===generation){reset();resize()}};
          preview.src=image;
        }
        field.value=next;resize();field.focus();
      }});
  }
  get("camera").onclick = () => editor(true);
  get("upload").onclick = () => editor(false);
  for (const id of ["camera-file","image-file"]) get(id).onchange = e => prepare(e.target);
  get("remove-photo").onclick = () => { reset(); resize(); field.focus(); };
  consent.onchange = resize;

  // Same adaptive threshold as the notebook scanner.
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
  read.onclick = async () => {
    if (locked || processing || !jpeg || !localScan) return;
    const id = generation;
    pending = new AbortController();
    processing = true;
    get("photo-error").textContent = "";
    notice.textContent = "Reading text…";
    resize();
    try {
      let text;
      if (typeof window.TextDetector === "function") {
        try {
          const blocks = await new TextDetector().detect(canvas);
          text = blocks.map(b => b.rawValue).join("\n");
        } catch (error) { if (!window.readNewayInk) throw error; }
      }
      if (id !== generation) return;
      if (!text?.trim() && window.readNewayInk)
        text = await window.readNewayInk(mask(canvas), canvas.width, canvas.height, pending.signal);
      if (id !== generation) return;
      if (!text?.trim()) throw Error("No clear text found. Try a closer crop in good light.");
      const next = [field.value.trim(),text.trim()].filter(Boolean).join("\n");
      if (next.length > field.maxLength) throw Error("Too much text. Crop the photo to one question.");
      field.value = next;
      reset();
      get("photo-error").textContent = "Text only. Check the scan and edit before sending.";
      field.focus();
      resize();
    } catch (error) {
      if (id === generation) get("photo-error").textContent = error.message;
    } finally {
      if (id === generation) { processing = false; resize(); }
    }
  };
  return {
    reset, update,
    get ready() { return !processing && (!jpeg || (eligible && consent.checked)); },
    get attached() { return !!jpeg || processing; },
    get image() { return eligible && consent.checked ? jpeg : ""; }
  };
};
