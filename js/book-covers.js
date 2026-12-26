// Original subject art. The three language covers share an open-book motif.
window.newayCover = (subject) => {
  const s = subject.toLowerCase();
  const rules = [
    [/afaan|oromo/, "oromo"],
    [/amharic/, "amharic"],
    [/english/, "english"],
    [/chemistry/, "chemistry"],
    [/biology/, "biology"],
    [/physics/, "physics"],
    [/math/, "mathematics"],
    [/geography/, "geography"],
    [/history/, "history"],
    [/economics/, "economics"],
    [/information|\bit\b|ict/, "it"],
    [/environment/, "environment"],
    [/agriculture/, "agriculture"],
    [/physical|hpe/, "hpe"],
    [/citizen|ethic|civic/, "citizenship"],
    [/arts/, "arts"],
    [/career/, "career"],
    [/social/, "social"],
    [/science/, "science"],
  ];
  return (
    "../images/covers/" + (rules.find(([pattern]) => pattern.test(s))?.[1] || "social") + ".svg"
  );
};

// Common classroom names and spellings resolve to the catalog subject names.
window.newaySearchText = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/afaan\s+oromoo?|afan\s+oromoo?|oromiffa|oromoo?/g, "oromo")
    .replace(/\b(maths?|mathematic)\b/g, "mathematics")
    .replace(/\b(it|ict|computer studies|computer science)\b/g, "information technology")
    .replace(/\b(phiscicis|phisics|physcis|physic)\b/g, "physics");
window.newayBookMatches = (book, grade, language, query) =>
  (!grade || book.grade === grade) &&
  (!language ||
    window.newaySearchText(book.referenceCopy?.language || book.language) ===
      window.newaySearchText(language)) &&
  window
    .newaySearchText(
      book.subject +
        " " +
        book.title +
        " " +
        (book.referenceCopy?.edition || "") +
        " " +
        (book.id === "g7-afaan-oromo" ? "Afaan Oromoo second language" : ""),
    )
    .includes(window.newaySearchText(query).trim());
window.newayVisibleBooks = (matches, grade, limit) => (grade ? matches : matches.slice(0, limit));
