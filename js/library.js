(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const checklist = params.get("view") === "uploads";
  const catalog = window.NEWAY_BOOKS || [];
  const safeURL = window.newayExternalURL;
  const primary = (b) => !!safeURL(b.pdfUrl) && window.newayCurrentEdition(b);
  const readable = (b) => primary(b) || !!safeURL(b.referenceCopy?.url);
  const books = catalog.filter((b) =>
    checklist ? !readable(b) || b.referenceCopy?.partial : readable(b),
  );
  const normalize = window.newaySearchText || ((value) => String(value || "").toLowerCase());
  const escapeHTML = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );

  let shown = 9;
  const selectedGrade = params.get("grade");
  for (let grade = 1; grade <= 12; grade++) {
    $("book-grade").add(new Option("Grade " + grade, grade));
  }
  $("book-grade").value = /^(?:[0-9]|1[0-2])$/.test(selectedGrade)
    ? selectedGrade
    : checklist ? "0" : "9";
  [...new Set(books.map((b) => b.referenceCopy?.language || b.language).filter(Boolean))]
    .sort()
    .forEach((language) => $("book-language").add(new Option(language, language)));
  $("about-books").addEventListener("click", () => $("source-dialog").showModal());
  if ("file:" !== "file:") {
    $("afaan-grade-seven").href = "/api/book?id=g7-afaan-oromo&edition=reference";
  }
  const readySet = new Set(window.practiceBooks);
  if (checklist) {
    document.title = "Textbook upload checklist · Neway Challenge Academy";
    $("library-eyebrow").textContent = "Library · Grades 1–12";
    $("library-title").textContent = "Textbook upload checklist";
    $("library-intro").textContent =
      "For each subject, send the full new curriculum student PDF to the site editor. Include the title, copyright and contents pages.";
    document.querySelector(".language-note").hidden = true;
    document.querySelector(".download-help").hidden = true;
    $("about-books").hidden = true;
    $("library-footer").innerHTML = '<a href="library.html">Back to the book library ↗</a>';
  } else {
    $("pdf-total").textContent = books.length;
  }

  function uploadRow(book) {
    const note = book.referenceCopy?.partial
      ? "Full book including units after Unit 3"
      : book.subject === "Afaan Oromoo"
        ? "Include the language track used in class"
        : "Full student textbook";
    return `<article class="upload-row"><strong>Grade ${book.grade}</strong><div><h2>${escapeHTML(book.subject)}</h2><p>${note}</p></div><code>${escapeHTML(book.id)}.pdf</code></article>`;
  }
  function shortcuts(grade) {
    const clear = $("clear-book-filters"),
      row = clear.parentElement;
    if (row.dataset.grade === String(grade)) return;
    row.dataset.grade = grade;
    row.replaceChildren(clear);
    const choices = books.filter((b) => b.grade === grade || (checklist && !grade));
    for (const subject of new Set(choices.map((b) => b.subject))) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.subject = subject;
      button.textContent = subject;
      button.onclick = () => resetFilters(subject);
      row.append(button);
    }
    clear.textContent = grade ? "All subjects" : "Clear filters";
  }
  function renderBooks() {
    const grade = Number($("book-grade").value),
      language = $("book-language").value,
      query = normalize($("book-search").value).trim();
    shortcuts(grade);
    const matches = books.filter((b) => window.newayBookMatches(b, grade, language, query));
    const count = matches.length;
    const noun = checklist ? "PDF" : "book";
    $("book-count").textContent = count + " " + noun + (count === 1 ? "" : "s") +
      (checklist ? " to provide" : "") + (grade ? " · Grade " + grade : "");
    for (const button of document.querySelectorAll(".subject-shortcuts button[data-subject]")) {
      button.setAttribute("aria-pressed", String(normalize(button.dataset.subject) === query));
    }
    $("books").classList.toggle("upload-list", checklist);
    $("books").innerHTML =
      window
        .newayVisibleBooks(matches, grade, checklist ? matches.length : shown)
        .map((b) => {
          if (checklist) return uploadRow(b);
          const practice = "practice.html?book=" + encodeURIComponent(b.id);
          const practiceLink = `<a class="practice-button" href="${practice}${readySet.has(b.id) ? "" : "#notes-panel"}">${readySet.has(b.id) ? "Practice questions" : "Practise from your notes"}</a>`;
          const ref = primary(b) ? null : b.referenceCopy;
          const pdf = safeURL(ref?.url || b.pdfUrl),
            source = ref?.publisher || b.sourceName,
            link = safeURL(ref?.sourcePage || b.sourceUrl || pdf);
          const local = "file:" === "file:",
            endpoint = local
              ? pdf
              : "/api/book?id=" + encodeURIComponent(b.id) + (ref ? "&edition=reference" : "");
          const downloadURL = local ? pdf : endpoint + "&download=1";
          const drive = new URL(pdf);
          const view =
            !local && drive.hostname === "ethiopiatemari.com"
              ? endpoint
              : drive.hostname === "drive.usercontent.google.com" && drive.searchParams.get("id")
                ? "https://drive.google.com/file/d/" +
                  encodeURIComponent(drive.searchParams.get("id")) +
                  "/view"
                : pdf;
          const edition = ref?.edition || b.editionAudit?.editionLabel?.split(" — ")[0] || b.language;
          const details = [edition, ref?.pages && ref.pages + " PDF pages"].filter(Boolean).join(" · ");
          const excerpt = ref?.partial
            ? `<p><strong>Excerpt · Units 1–3.</strong> ${escapeHTML(ref.note)}</p>`
            : "";
          const cover = `<img src="${window.newayCover(b.subject)}" alt="" width="240" height="320" loading="lazy"><span class="cover-grade">GRADE ${b.grade}</span><span class="cover-subject">${escapeHTML(b.subject)}</span><span class="cover-action">${ref?.partial ? "Open excerpt" : "Open PDF"}</span>`;
          const filename =
            escapeHTML(b.id) + (ref?.partial ? "-excerpt" : ref ? "-reference" : "") + ".pdf";
          return `<article class="book"><a class="cover" href="${escapeHTML(view)}" aria-label="Open Grade ${b.grade} ${escapeHTML(b.subject)} ${ref?.partial ? "PDF excerpt" : "PDF"}">${cover}</a><div class="book-info"><small>${escapeHTML(source || "")}</small><h2>${escapeHTML(b.subject)}</h2><p>${escapeHTML(details)}</p>${excerpt}<div class="book-actions"><a href="${escapeHTML(view)}">${ref?.partial ? "Open excerpt" : "Open PDF"} ↗</a><a class="download-book" data-direct="${escapeHTML(pdf)}" href="${escapeHTML(downloadURL)}" download="${filename}">${ref?.partial ? "Download excerpt" : "Download PDF"}</a>${practiceLink}${safeURL(link) ? `<a class="original-source" href="${escapeHTML(link)}" target="_blank" rel="noopener noreferrer">Original source ↗</a>` : ""}</div></div></article>`;
        })
        .join("") ||
      (checklist && grade && !language && !query
        ? '<p class="empty">No PDFs requested for this grade. <a href="library.html?view=uploads">See all grades</a></p>'
        : '<p class="empty">No subjects match your filters. <button class="text-button" id="reset-search" type="button">Clear filters</button></p>');
    $("reset-search")?.addEventListener("click", () => {
      $("clear-book-filters").click();
      $("book-search").focus();
    });
    $("more-books").hidden = checklist || !!grade || shown >= matches.length;
  }

  function resetFilters(search = "") {
    $("book-search").value = search;
    $("book-language").value = "";
    shown = 9;
    renderBooks();
  }
  $("book-grade").addEventListener("change", () => resetFilters());
  for (const id of ["book-search", "book-language"]) {
    $(id).addEventListener("input", () => {
      shown = 9;
      renderBooks();
    });
  }
  $("more-books").addEventListener("click", () => {
    shown += 12;
    renderBooks();
  });
  $("clear-book-filters").addEventListener("click", () => resetFilters());
  $("afaan-books").addEventListener("click", () => {
    $("book-grade").value = "0";
    resetFilters("Afaan Oromoo");
    $("book-search").focus();
    $("library").scrollIntoView();
  });
  renderBooks();
})();
