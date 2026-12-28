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

  let shown = 9;
  for (let i = 1; i <= 12; i++) grade.add(new Option("Grade " + i, i));
  const selected = params.get("grade");
  grade.value = /^(?:[0-9]|1[0-2])$/.test(selected) ? selected : checklist ? "0" : "9";
  [...new Set(books.map(book => book.referenceCopy?.language || book.language).filter(Boolean))]
    .sort().forEach(name => language.add(new Option(name, name)));
  $("about-books").addEventListener("click", () => $("source-dialog").showModal());
  $("pdf-total").textContent = String(catalog.length);
  $("library-intro").textContent = "Find your subject, open a bureau edition or keep a permitted PDF on this device.";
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
    if (checklist) {
      card.append(node("strong", "Grade " + book.grade));
    } else {
      const cover = pdf ? link("", pdf, "cover") : control("", "compare", "cover");
      cover.setAttribute("aria-label", (pdf ? "Open " : "Compare copies of ") + "Grade " + book.grade + " " + book.subject);
      const image = new Image(240, 320);
      image.alt = "";
      image.loading = "lazy";
      image.src = window.newayCover(book.subject);
      cover.append(image, node("span", "GRADE " + book.grade, "cover-grade"),
        node("span", book.subject, "cover-subject"), node("span", pdf ? "Open PDF" : "Compare copies", "cover-action"));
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
    const save = control("Download Offline", "download", "download-book");
    const remove = control("Remove", "remove", "pdf-remove");
    remove.hidden = true;
    const compare = control("Compare PDFs", "compare", "pdf-compare");
    const file = node("div", "", "pdf-actions");
    file.append(save, remove);
    actions.append(file, compare);
    if (!checklist) {
      const url = "practice.html?book=" + encodeURIComponent(book.id);
      actions.append(link(ready.has(book.id) ? "Practice questions" : "Practise from your notes",
        url + (ready.has(book.id) ? "" : "#notes-panel"), "practice-button"));
    }
    if (permitted.has(source)) actions.append(link("Official directory ↗", source, "original-source"));
    if (checklist) card.append(info, actions);
    else { info.append(actions); card.append(info); }
    return card;
  }
  function render() {
    const level = Number(grade.value);
    const query = window.newaySearchText(search.value).trim();
    shortcuts(level);
    const matches = books.filter(book => window.newayBookMatches(book, level, language.value, query));
    const count = matches.length;
    $("book-count").textContent = count + (count === 1 ? " book" : " books") +
      (checklist ? " to verify" : "") + (level ? " · Grade " + level : "");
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
      reset.onclick = () => { grade.value = "0"; resetFilters(); search.focus(); };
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
  for (const filter of [search, language]) filter.addEventListener("input", () => { shown = 9; render(); });
  more.addEventListener("click", () => { shown += 12; render(); });
  $("clear-book-filters").addEventListener("click", () => resetFilters());
  $("afaan-books").addEventListener("click", () => {
    grade.value = "0";
    resetFilters("Afaan Oromoo");
    search.focus();
    $("library").scrollIntoView();
  });
  render();
})();
