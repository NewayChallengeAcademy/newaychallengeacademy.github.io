(() => {
  "use strict";
  // PDF downloads
  document.getElementById("books").addEventListener("click", async (event) => {
    const a = event.target.closest(".download-book");
    if (!a || "file:" === "file:" || a.href.startsWith("blob:")) return;
    event.preventDefault();
    if (a.dataset.busy) return;
    a.dataset.busy = "1";
    const originalURL = a.href,
      originalText = a.textContent;
    const note = document.createElement("div"),
      link = document.createElement("a");
    note.setAttribute("role", "status");
    link.href = a.dataset.direct;
    link.textContent = "Open original PDF";
    note.append("Preparing download… ", link);
    a.after(note);
    try {
      const res = await fetch(a.href, { signal: AbortSignal.timeout(60000) });
      if (!res.ok || !res.headers.get("content-type")?.includes("application/pdf")) throw Error();
      const blob = await res.blob();
      if ((await blob.slice(0, 5).text()) !== "%PDF-") throw Error();
      const fileURL = URL.createObjectURL(blob);
      a.href = fileURL;
      a.textContent = "Save PDF · " + (blob.size / 1048576).toFixed(1) + " MB";
      note.replaceChildren("Ready. Tap Save PDF or ", link);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(fileURL);
        a.href = originalURL;
        a.textContent = originalText;
        delete a.dataset.busy;
        note.remove();
      }, 180000);
    } catch {
      note.replaceChildren("Use the PDF viewer’s download or share menu. ", link);
      a.href = a.dataset.direct;
      a.classList.remove("download-book");
      a.removeAttribute("download");
      a.textContent = "Download from publisher ↗";
    }
  });
})();
