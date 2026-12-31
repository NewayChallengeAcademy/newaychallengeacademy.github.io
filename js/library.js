(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const checklist = params.get("view") === "uploads";
  const catalog = window.NEWAY_BOOKS || [];
  const outstanding = catalog.filter(book => book.textbookCheck.checklist);
  const books = checklist ? outstanding : catalog;
  const ready = new Set(window.practiceBooks);
  const grade = $("book-grade"), search = $("book-search"), language = $("book-language");
  const group = $("books"), more = $("more-books");
  const node = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  function link(text, href, cls) {
    const a = node("a", text, cls);
    a.href = href;
    if (href.startsWith("https://")) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    return a;
  }
  function control(text, action, cls) {
    const button = node("button", text, cls);
    button.type = "button";
    button.dataset.fileAction = action;
    return button;
  }

  const gradeTerm = /\b(?:grade\s*|g\s*)?(1[0-2]|[1-9])\b/i;
  let shown = 9;
  for (let i = 1; i <= 12; i++) grade.add(new Option("Grade " + i, i));
  const selected = params.get("grade");
  grade.value = /^(?:[0-9]|1[0-2])$/.test(selected) ? selected : checklist ? "0" : "9";
  [...new Set(books.map(book => book.referenceCopy?.language || book.language).filter(Boolean))]
    .sort().forEach(name => language.add(new Option(name, name)));
  $("about-books").addEventListener("click", () => $("source-dialog").showModal());
  $("pdf-total").textContent = String(catalog.length);
  const pdfOnly = node("button", "PDFs only", "shelf-toggle");
  pdfOnly.type = "button";
  pdfOnly.setAttribute("aria-pressed","false");
  search.placeholder = "Try math, PVA or Grade 7 English";
  const hasPDF = new Set(books.filter(b => window.newayPublisherPDF(b.id)).map(b => b.id));
  const usage = node("small", "", "pdf-storage");
  usage.id = "pdf-storage";
  $("library-footer").after(usage);
  if (checklist) {
    document.title = "Textbook verification checklist · Neway Challenge Academy";
    $("library-eyebrow").textContent = "Library · Grades 1–12";
    $("library-title").textContent = "Textbook verification checklist";
    $("library-intro").textContent = "These " + outstanding.length + " class editions still need a complete official copy and a rights check. Comparing two files here never publishes them.";
    document.querySelector(".language-note").hidden = true;
    document.querySelector(".download-help").hidden = true;
    $("library-footer").replaceChildren(link("Back to the book library ↗", "library.html"));
  } else {
    $("library").classList.add("shelf");
    $("library-eyebrow").textContent = "Grades 1–12";
    $("library-title").textContent = "Book library";
    $("library-intro").textContent = "Tap a cover to open a PDF or start practice.";
    $("book-count").after(pdfOnly);
    pdfOnly.onclick = () => {
      pdfOnly.setAttribute("aria-pressed", String(pdfOnly.getAttribute("aria-pressed") !== "true"));
      shown = 9;
      render();
    };
    // Keep both notes and the language shortcut in the book guide.
    const tips = node("details", "", "library-tips");
    tips.append(node("summary", "Book guide"), document.querySelector(".language-note"), document.querySelector(".download-help"));
    more.after(tips);
    $("library-footer").replaceChildren($("pdf-total"), " textbook records across Grades 1–12. ",
      link(outstanding.length + " editions to verify ↗", "library.html?view=uploads"));
  }

  function shortcuts(value) {
    const clear = $("clear-book-filters"), row = clear.parentElement;
    if (row.dataset.grade === String(value)) return;
    row.dataset.grade = String(value);
    row.replaceChildren(clear);
    const choices = books.filter(book => book.grade === value || (checklist && !value));
    for (const subject of new Set(choices.map(book => book.subject))) {
      const button = node("button", subject);
      button.type = "button";
      button.dataset.subject = subject;
      button.onclick = () => resetFilters(subject);
      row.append(button);
    }
    clear.textContent = value ? "All subjects" : "Clear filters";
  }

  function bookCard(book) {
    const card = node("article", "", checklist ? "upload-row" : "book");
    card.dataset.pdfBook = book.id;
    const pdf = window.newayPublisherPDF(book.id);
    const info = node("div", "", "book-info");
    const actions = node("div", "", "book-actions");
    const practice = ready.has(book.id);
    const url = "practice.html?book=" + encodeURIComponent(book.id) + (practice ? "" : "#notes-panel");
    const title = "Grade " + book.grade + " " + book.subject;
    if (checklist) {
      card.append(node("strong", "Grade " + book.grade));
    } else {
      const cover = link("", pdf || url, "cover");
      const jacket = window.newayJacket(book.subject);
      cover.style.setProperty("--paper", jacket.paper);
      cover.style.setProperty("--print", jacket.shade);
      cover.style.setProperty("--tint", jacket.bright);
      const action = pdf ? "Open PDF ↗" : "Practice →";
      cover.setAttribute("aria-label", (pdf ? "Open PDF for " : "Practice ") + title);
      cover.dataset.length = book.subject.length > 20 ? "long" : book.subject.length > 12 ? "medium" : "short";
      const image = new Image(320, 208);
      image.alt = "";
      image.loading = "lazy";
      image.src = jacket.src;
      cover.append(node("span", "Grade " + book.grade, "cover-grade"),
        node("span", book.subject, "cover-subject"), image, node("span", action, "cover-action"));
      card.append(cover);
    }
    const check = book.textbookCheck;
    if (!checklist) info.append(node("small", pdf ? check.authority : "Grade " + book.grade + " · Library record"));
    info.append(node("h2", book.subject));
    if (pdf) {
      info.append(node("p", book.edition?.split(" — ")[0] || "Regional textbook"));
      if (!check.editionConfirmed) info.append(node("p", "Confirm this edition with your teacher."));
      actions.append(link("Open PDF ↗", pdf));
    } else {
      info.append(node("span", "Pending Official PDF Verification", "verification-badge"));
      if (checklist || check.checklist) info.append(node("p", check.verificationNote));
      if (book.referenceCopy?.partial) info.append(node("p", "Existing excerpt · Units 1–3, 88 pages."));
    }
    // This link always goes to the official directory, never a forwarded attachment.
    const source = window.newayExternalURL(book.sourceUrl);
    const permitted = new Set(["https://anrseb.gov.et/downloads/new-textbooks/", "https://www.oeb.gov.et/", "https://study.moe.gov.et/"]);
    const save = control(pdf ? "Save offline" : "Add my PDF", "download", "download-book");
    const remove = control("Remove", "remove", "pdf-remove");
    remove.hidden = true;
    const compare = control("Compare PDFs", "compare", "pdf-compare");
    const file = node("div", "", "pdf-actions");
    file.append(save, remove);
    if (checklist) actions.append(file);
    actions.append(compare);
    if (permitted.has(source)) actions.append(link("Official directory ↗", source, "original-source"));
    if (checklist) card.append(info, actions);
    else {
      const bar = node("div", "", "book-bar");
      if (pdf) {
        const quiz = link("Practice", url, "practice-button");
        quiz.setAttribute("aria-label", "Practice questions for " + title);
        bar.append(quiz);
      } else {
        bar.append(node("span", "PDF pending", "pdf-pending"));
      }
      const options = node("details", "", "book-options");
      const summary = node("summary", "Book options");
      summary.setAttribute("aria-label", "Book options for " + title);
      const lang = book.referenceCopy?.language || book.language;
      if (lang) info.prepend(node("span", lang, "book-lang"));
      info.append(actions);
      options.append(summary, info);
      // Keep the saved copy within one tap. The download manager updates
      // this same control whenever a personal PDF is added or removed.
      card.append(bar, file, options);
    }
    return card;
  }
  function render() {
    const level = Number(grade.value);
    const query = window.newaySearchText(search.value.replace(gradeTerm," ")).trim();
    shortcuts(level);
    const only = pdfOnly.getAttribute("aria-pressed") === "true";
    const matches = books.filter(book => (!only || hasPDF.has(book.id)) &&
      window.newayBookMatches(book, level, language.value, query));
    // Show immediately readable books first within a grade. Preserve the
    // original grade grouping in the cross-grade and verification lists.
    if (level && !checklist) matches.sort((a,b) => Number(hasPDF.has(b.id)) - Number(hasPDF.has(a.id)));
    const count = matches.length;
    $("book-count").textContent = count + (count === 1 ? " book" : " books") +
      (checklist ? " to verify" : "") + (level ? " · Grade " + level : "");
    $("clear-book-filters").setAttribute("aria-pressed",String(!query));
    for (const button of document.querySelectorAll(".subject-shortcuts button[data-subject]")) {
      button.setAttribute("aria-pressed", String(window.newaySearchText(button.dataset.subject) === query));
    }
    group.classList.toggle("upload-list", checklist);
    const cards = window.newayVisibleBooks(matches, level, checklist ? matches.length : shown).map(bookCard);
    if (!cards.length) {
      const empty = node("p", "No subjects match these filters. ", "empty");
      const reset = node("button", "Clear filters", "text-button");
      reset.type = "button";
      reset.id = "reset-search";
      reset.onclick = () => { grade.value = "0"; pdfOnly.setAttribute("aria-pressed","false"); resetFilters(); search.focus(); };
      empty.append(reset);
      cards.push(empty);
    }
    group.replaceChildren(...cards);
    more.hidden = checklist || !!level || shown >= count;
    group.dispatchEvent(new Event("books-rendered"));
  }
  function resetFilters(query = "") {
    search.value = query;
    language.value = "";
    shown = 9;
    render();
  }
  grade.addEventListener("change", () => resetFilters());
  search.addEventListener("input", () => {
    const requested = search.value.match(gradeTerm);
    if (requested) grade.value = requested[1];
    shown = 9;
    render();
  });
  language.addEventListener("input", () => { shown = 9; render(); });
  more.addEventListener("click", () => { shown += 12; render(); });
  $("clear-book-filters").addEventListener("click", () => { pdfOnly.setAttribute("aria-pressed","false"); resetFilters(); });
  $("afaan-books").addEventListener("click", () => {
    grade.value = "0";
    pdfOnly.setAttribute("aria-pressed","false");
    resetFilters("Afaan Oromoo");
    search.focus();
    $("library").scrollIntoView();
  });
  render();
})();
