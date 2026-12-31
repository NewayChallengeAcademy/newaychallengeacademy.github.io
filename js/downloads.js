// Local PDF verification and personal copies. No file, fingerprint or student
// identity leaves the browser. Remote reads can only use the catalog allowlist.
(() => {
  "use strict";
  const books = document.getElementById("books");
  const records = new Map(window.NEWAY_BOOKS.map(b => [b.id, b]));
  const assets = new URL("../vendor/pdf/", document.currentScript.src);
  const bytesLimit = 80 * 1024 * 1024;
  const saved = new Set();
  let openDB, pdfModule;
  function store(mode, operation) {
    openDB ??= new Promise((resolve, reject) => {
      const request = indexedDB.open("neway-pdf-library-v1", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("books");
      request.onerror = request.onblocked = () => reject(new Error("Storage is unavailable in this browser."));
      request.onsuccess = () => resolve(request.result);
    });
    return openDB.then(db => new Promise((resolve, reject) => {
      const tx = db.transaction("books", mode);
      const request = operation(tx.objectStore("books"));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = tx.onerror = () => reject(tx.error);
    }));
  }
  const bytes = n => Number.isSafeInteger(n) ? n.toLocaleString("en-US") + " bytes" : "Unknown";
  const node = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  function button(title, fn, cls) {
    const b = node("button", title, cls);
    b.type = "button";
    b.onclick = fn;
    return b;
  }
  const usage = document.getElementById("pdf-storage");
  let storageRequest = 0;
  async function showUsage() {
    const ticket = ++storageRequest;
    let text = "Storage estimate unavailable.";
    try {
      const status = await navigator.storage.estimate();
      text = "Site storage estimate · " + bytes(status.usage) + " used of " + bytes(status.quota) + ".";
    } catch {}
    // The browser quota is approximate. Sum the actual saved file sizes
    // separately without reading the contents into memory.
    try {
      let sum = 0;
      await store("readonly", db => {
        const request = db.openCursor();
        request.onsuccess = () => {
          const row = request.result;
          if (!row) return;
          if (row.value?.file instanceof Blob) sum += row.value.file.size;
          row.continue();
        };
        return request;
      });
      text = "Offline PDFs · " + bytes(sum) + ". " + text;
    } catch {}
    if (ticket !== storageRequest) return;
    usage.textContent = text;
    document.querySelectorAll(".verify-usage").forEach(el => el.textContent = text);
  }
  function updateCards() {
    for (const card of books.querySelectorAll("[data-pdf-book]")) {
      const exists = saved.has(card.dataset.pdfBook);
      const action = card.querySelector("[data-file-action=download]");
      action.textContent = exists ? "Read offline" :
        window.newayPublisherPDF(card.dataset.pdfBook) ? "Save offline" : "Add my PDF";
      action.setAttribute("aria-label", action.textContent + " · " + records.get(card.dataset.pdfBook).title);
      card.querySelector("[data-file-action=remove]").hidden = !exists;
    }
  }
  books.addEventListener("books-rendered", updateCards);
  async function updateSaved() {
    try {
      const keys = await store("readonly", db => db.getAllKeys());
      saved.clear();
      keys.forEach(id => saved.add(id));
      updateCards();
    } catch { usage.textContent = "This browser cannot keep local PDF copies."; }
  }
  showUsage();
  updateSaved();
  window.addEventListener("pageshow", () => { updateSaved(); showUsage(); });

  class Feedback extends Error {}
  const assert = (value, message) => { if (!value) throw new Feedback(message); };
  const limited = async (task, ms = 18000) => {
    let timeout;
    try {
      return await Promise.race([task, new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Feedback("This PDF took too long to read. Try a smaller file.")), ms);
      })]);
    } finally { clearTimeout(timeout); }
  };
  const mime = type => String(type || "").split(";")[0].trim().toLowerCase();
  async function inspect(file) {
    assert(file instanceof Blob && /\.pdf$/i.test(file.name) && mime(file.type) === "application/pdf",
      "Choose a .pdf file with the application/pdf file type.");
    assert(file.size > 16 && file.size <= bytesLimit, "Select a nonempty PDF up to 80 MiB.");
    assert(await file.slice(0, 5).text() === "%PDF-", "The file is missing the PDF signature.");
    const tail = await file.slice(-4096).text();
    assert(/startxref\s+\d+\s+%%EOF\s*$/.test(tail), "This PDF may be incomplete. Choose the complete file.");
    assert(globalThis.crypto?.subtle, "Open this page over HTTPS or localhost to compute the checksum.");
    const data = new Uint8Array(await file.arrayBuffer());
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", data)), b => b.toString(16).padStart(2, "0")).join("");
    return {file, hash, data};
  }
  async function fetchPDF(book, signal, progress) {
    const url = window.newayPublisherPDF(book.id);
    assert(url, "Select a permitted local PDF for this textbook.");
    const response = await fetch(url, {signal, mode:"cors", credentials:"omit", redirect:"error", referrerPolicy:"no-referrer", cache:"no-store"});
    assert(response.ok && response.body && mime(response.headers.get("content-type")) === "application/pdf",
      "The bureau did not return a readable PDF. Choose a permitted copy from this device.");
    const total = Number(response.headers.get("content-length")) || 0;
    assert(total <= bytesLimit, "This PDF exceeds the 80 MiB limit.");
    const parts = [], reader = response.body.getReader();
    let size = 0;
    try {
      for (;;) {
        const {done,value} = await reader.read();
        if (done) break;
        size += value.byteLength;
        assert(size <= bytesLimit, "This PDF exceeds the 80 MiB limit.");
        parts.push(value);
        progress(size, total);
      }
    } finally { reader.cancel().catch(() => {}); }
    return new File(parts, book.id + ".pdf", {type:"application/pdf"});
  }
  function release(col) {
    col.run++;
    col.controller?.abort();
    col.task?.destroy().catch(() => {});
    if (col.url) URL.revokeObjectURL(col.url);
    col.task = col.url = col.item = col.pdf = null;
    col.preview.replaceChildren();
    col.save.disabled = true;
    col.bar.hidden = true;
    col.data.replaceChildren();
  }
  function field(table, title, value) {
    table.append(node("dt", title), node("dd", value || "Unknown"));
  }
  async function renderReader(col, ticket) {
    const current = () => ticket === col.run;
    const canvas = node("canvas");
    const pages = col.pdf.numPages;
    const picker = node("input");
    picker.type = "number";
    picker.min = 1;
    picker.max = pages;
    picker.value = 1;
    picker.setAttribute("aria-label", "Page number for " + col.title);
    const prev = button("‹", () => draw(page - 1));
    const next = button("›", () => draw(page + 1));
    const zoom = button("Enlarge", () => col.panel.classList.toggle("pdf-expanded"));
    prev.setAttribute("aria-label", "Previous page of " + col.title);
    next.setAttribute("aria-label", "Next page of " + col.title);
    const nav = node("div", "", "verify-nav");
    nav.append(prev, picker, node("span", "/ " + pages), next, zoom);
    col.preview.append(canvas, nav);
    let page = 1;
    picker.onchange = () => draw(Math.trunc(Number(picker.value)) || 1);
    async function draw(n) {
      if (!current() || picker.disabled) return;
      page = Math.min(pages, Math.max(1, n));
      picker.value = String(page);
      picker.disabled = prev.disabled = next.disabled = true;
      try {
        const sheet = await limited(col.pdf.getPage(page));
        if (!current()) return;
        const base = sheet.getViewport({scale:1});
        const viewport = sheet.getViewport({scale:Math.min(1100/base.width, 1400/base.height)});
        assert(viewport.width > 0 && viewport.height > 0 && viewport.width < 1401 && viewport.height < 1401, "This page size is unsupported.");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        canvas.setAttribute("aria-label", col.title + ", page " + page);
        // Render ink only. No PDF actions, embedded controls, links or scripts.
        const rendering = sheet.render({canvasContext:canvas.getContext("2d"),viewport,annotationMode:0});
        try { await limited(rendering.promise); }
        catch (error) { rendering.cancel(); throw error; }
        sheet.cleanup();
      } catch {
        if (current()) col.status.textContent = "This page could not be rendered. Try a different page.";
      } finally {
        if (current()) {
          prev.disabled = page <= 1;
          next.disabled = page >= pages;
          picker.disabled = false;
        }
      }
    }
    await draw(1);
  }
  function open(book, mode) {
    const dialog = node("dialog");
    dialog.id = "pdf-drawer";
    dialog.className = "is-wide";
    dialog.setAttribute("aria-labelledby", "pdf-verify-title");
    const heading = node("h2", "Compare PDFs");
    heading.id = "pdf-verify-title";
    const top = node("header");
    const close = button("×", () => dialog.close(), "pdf-close");
    close.setAttribute("aria-label", "Close PDF comparison");
    top.append(heading, close);
    const expected = node("div", "", "pdf-expect");
    expected.append(node("strong", "Grade " + book.grade + " · " + book.subject),
      node("p", book.textbookCheck.verificationNote));
    if (book.textbookCheck.checklist) expected.append(node("span","Pending Official PDF Verification","verification-badge"));
    const note = node("p", "Only save copies you have permission to use. Saved PDFs are shared with other users of this browser profile. Personal copies never change the school catalog.", "pdf-fine");
    const total = node("p", usage.textContent, "verify-usage");
    const columns = node("div", "", "verify-columns");
    const message = node("p", "", "verify-result");
    message.setAttribute("role","status");
    dialog.append(top, expected, message, columns, note, total);
    const existing = makeColumn("Existing copy", false);
    const candidate = makeColumn("Candidate official PDF", true);
    function compare() {
      const a = existing.item, b = candidate.item;
      if (!a || !b) {
        message.textContent = "Compare the title and copyright pages. A matching checksum confirms identical files only.";
      } else {
        message.textContent = a.hash === b.hash ? "Identical files · SHA-256 matches. Confirm the edition and rights separately." :
          "Different files · SHA-256 differs. Check the date, language, page count and unit order.";
      }
    }
    function makeColumn(title, right) {
      const panel = node("section", "", "verify-copy");
      panel.setAttribute("aria-label", title);
      const label = node("label", "", "verify-select");
      const input = node("input");
      input.type = "file";
      input.accept = ".pdf,application/pdf";
      input.setAttribute("aria-label", "Select " + title);
      const choose = node("span", "Choose local PDF");
      label.append(choose, input);
      const status = node("p", right ? "Choose the file supplied by the publisher." : "Choose your class copy.", "verify-status");
      status.setAttribute("role","status");
      const bar = node("progress");
      bar.setAttribute("aria-label", title + " progress");
      bar.hidden = true;
      const preview = node("div", "", "verify-preview");
      const data = node("dl", "", "verify-meta");
      const save = button("Save offline", () => write(col), "verify-save");
      save.disabled = true;
      panel.append(node("h3", title),label);
      if (right && window.newayPublisherPDF(book.id)) {
        panel.append(button("Load bureau PDF", () => load(col, null), "verify-load"));
      }
      panel.append(status, bar, preview, data, save);
      const col = {panel, title, input, status, bar, preview, data, save, run:0};
      input.onchange = () => {
        const file = input.files[0];
        input.value = "";
        if (file) load(col, file);
      };
      columns.append(panel);
      return col;
    }
    function archived() {
      const table = existing.data, ref = book.referenceCopy;
      field(table, "Grade / subject", book.grade + " · " + book.subject);
      field(table, "Recorded edition", ref?.edition || book.edition);
      field(table, "Source to check", book.textbookCheck.authority);
      field(table, "Recorded pages", String(ref?.pages || book.pages || "Unknown"));
      field(table, "Recorded size", ref ? "Unknown" : bytes(book.bytes));
      field(table, "Recorded SHA-256", ref?.sha256);
    }
    async function write(col) {
      const item = col.item;
      if (!item || col.save.disabled) return;
      col.save.disabled = true;
      col.bar.hidden = false;
      col.bar.removeAttribute("value");
      try {
        if (saved.has(book.id) && !window.confirm("Replace the offline PDF for this book on this device?")) {
          col.save.disabled = false;
          return;
        }
        await store("readwrite", db => db.put({file:item.file, hash:item.hash},book.id));
        saved.add(book.id);
        updateCards();
        showUsage();
        if (col.item === item) col.status.textContent = "Saved offline on this device.";
        if (col === candidate && dialog.open && col.item === item) await load(existing,item.file,true,false,item.hash);
      } catch {
        if (col.item === item) {
          col.save.disabled = false;
          col.status.textContent = "Could not save the PDF. Check storage permissions and free space.";
        }
      } finally { if (col.item === item) col.bar.hidden = true; }
    }
    async function load(col, file, fromStore = false, auto = false, savedHash = null) {
      release(col);
      compare();
      const ticket = col.run;
      const current = () => ticket === col.run && dialog.open;
      col.bar.hidden = false;
      col.bar.removeAttribute("value");
      col.status.textContent = file ? "Reading PDF…" : "Contacting the education bureau…";
      const controller = col.controller = new AbortController();
      const alarm = setTimeout(() => controller.abort(), 30000);
      try {
        if (!file) {
          file = await fetchPDF(book,col.controller.signal,(n,size)=>{
            if (!current()) return;
            if (size) { col.bar.max = size; col.bar.value = n; }
            col.status.textContent = "Downloading · " + bytes(n) + (size ? " of " + bytes(size) : "");
          });
        }
        if (!current()) return;
        col.status.textContent = "Checking PDF and SHA-256…";
        const result = await inspect(file);
        if (!current()) return;
        if (fromStore) assert(savedHash === result.hash,
          "The saved checksum does not match. Select a fresh copy from the publisher before reading it.");
        let count = "Unknown", text = "", author = "", title = "";
        if (location.protocol !== "file:") {
          pdfModule ??= import(new URL("pdf.min.mjs", assets).href).catch(error => { pdfModule = null; throw error; });
          const lib = await limited(pdfModule);
          if (!current()) return;
          lib.GlobalWorkerOptions.workerSrc = new URL("pdf.worker.min.mjs", assets).href;
          col.task = lib.getDocument({data:result.data, isEvalSupported:false, enableXfa:false, useWasm:false,
            disableAutoFetch:true, disableStream:true, disableRange:true, useWorkerFetch:false, stopAtErrors:true,
            maxImageSize:24500000, canvasMaxAreaInBytes:33554432, verbosity:0});
          const pdf = await limited(col.task.promise);
          if (!current()) return;
          col.pdf = pdf;
          assert(Number.isInteger(pdf.numPages) && pdf.numPages > 0 && pdf.numPages <= 2500,"Choose a PDF with 1–2,500 pages.");
          count = String(pdf.numPages);
          const meta = await limited(pdf.getMetadata()).catch(() => null);
          author = String(meta?.info?.Author || "").slice(0,120);
          title = String(meta?.info?.Title || "").slice(0,160);
          for (let i=1;i<=Math.min(3,pdf.numPages);i++) {
            if (!current()) return;
            const page = await limited(pdf.getPage(i));
            const words = await limited(page.getTextContent()).catch(() => null);
            text += " " + (words?.items || []).slice(0,800).map(v=>v.str).join(" ").slice(0,6000);
          }
          if (!current()) return;
          col.status.textContent = fromStore ? "Saved on this device." : "Preview ready. Check the details below.";
          await renderReader(col,ticket);
        } else {
          // file:// restricts module workers. Keep the offline picker usable
          // without relaxing script policy or enabling PDF scripts on this page.
          const raw = new TextDecoder("latin1").decode(result.data.subarray(0,1000000));
          assert(/\d+\s+\d+\s+obj\b/.test(raw), "The file has no readable PDF objects.");
          const found = raw.match(/\/Type\s*\/Pages\b[^<>]{0,400}?\/Count\s+(\d+)/);
          if (found) count = found[1] + " (estimate)";
          col.url = URL.createObjectURL(file);
          const view = node("a", "Open in PDF viewer ↗", "verify-load");
          view.href = col.url;
          view.target = "_blank";
          view.rel = "noopener noreferrer";
          col.preview.append(view);
          col.status.textContent = "Open the HTTPS site or localhost for built-in page previews.";
        }
        if (!current()) return;
        const front = (title+" "+text).replace(/\s+/g," ");
        const grade = front.match(/\bgrade\s*[-:]?\s*(1[0-2]|[1-9])\b/i)?.[1];
        const publisher = front.match(/(?:Ministry of Education|[\p{L} ]{0,28}Education Bureau|Biiroo Barnootaa Oromiyaa|የትምህርት ሚኒስቴር)/iu)?.[0];
        const year = front.match(/\b(?:19|20)\d{2}(?:\s*(?:E\.?C\.?|G\.?C\.?))?\b/i)?.[0];
        field(col.data,"File",file.name);
        field(col.data,"Grade on cover",grade || "Check cover · expected " + book.grade);
        field(col.data,"Subject",front.toLowerCase().includes(book.subject.toLowerCase()) ? book.subject : "Check against " + book.subject);
        field(col.data,"Edition / year",year || "Check copyright page");
        field(col.data,"Publisher / bureau",publisher || (author ? "Author field · " + author : "Check title page"));
        field(col.data,"Page count",count);
        field(col.data,"File size",bytes(file.size));
        field(col.data,"SHA-256",result.hash);
        col.item = {file, hash:result.hash};
        col.save.disabled = fromStore;
        if (grade && Number(grade)!==book.grade) {
          col.status.textContent = "Grade mismatch. Choose the Grade " + book.grade + " file before saving.";
          col.save.disabled = true;
        }
        compare();
        if (auto && !col.save.disabled) await write(col);
      } catch (error) {
        if (current()) {
          release(col);
          col.status.textContent = error instanceof Feedback ? error.message :
            !file ? "The bureau could not supply this file directly. Open the bureau link and choose a permitted PDF here." :
            "Cannot read this PDF. Try an undamaged, unencrypted PDF in an up-to-date browser.";
        }
      } finally {
        clearTimeout(alarm);
        if (current()) col.bar.hidden = true;
      }
    }
    dialog.addEventListener("close", () => {
      release(existing); release(candidate); dialog.remove();
    },{once:true});
    document.body.append(dialog);
    dialog.showModal();
    archived();
    compare();
    if (saved.has(book.id)) {
      const ticket = existing.run;
      store("readonly", db => db.get(book.id)).then(item => {
        if (dialog.open && ticket === existing.run && item?.file) load(existing,item.file,true,false,item.hash);
      }).catch(() => { existing.status.textContent = "Unable to access the saved copy."; });
    } else if (mode === "download" && window.newayPublisherPDF(book.id)) {
      load(candidate,null,false,true);
    } else if (mode === "download") {
      candidate.status.textContent = "No approved download yet. Choose your permitted class PDF and select Save offline.";
      candidate.input.focus();
    }
  }

  books.addEventListener("click", async event => {
    const button = event.target.closest("[data-file-action]");
    const book = records.get(button?.closest("[data-pdf-book]")?.dataset.pdfBook);
    if (!book) return;
    const action = button.dataset.fileAction;
    if (action !== "remove") return open(book, action);
    if (!window.confirm("Remove the offline PDF for this book from this browser? Your original file stays on your device.")) return;
    try {
      await store("readwrite", db => db.delete(book.id));
      saved.delete(book.id);
      updateCards();
      showUsage();
      button.closest(".pdf-actions").querySelector("button").focus();
    } catch { usage.textContent = "Could not remove this PDF. Check browser storage settings."; }
  });
})();
