/* Public learning resources, matched to the subject selected above the lab. */
(() => {
  "use strict";
  const mapSkills = ["Read latitude and longitude", "National Geographic", "https://education.nationalgeographic.org/resource/mapmaker-latitude-longitude/"];
  const aksum = ["Explore the ruins of Aksum", "UNESCO", "https://whc.unesco.org/en/list/15/"];
  const projects = ["Try a coding project", "Micro:bit", "https://microbit.org/projects/make-it-code-it/"];
  const earth = ["Explore Earth and weather", "NASA Space Place", "https://spaceplace.nasa.gov/menu/earth/"];
  const movement = ["Try a ten-minute game", "NHS Healthier Families", "https://www.nhs.uk/healthier-families/activities/10-minute-shake-up/"];
  const forces = ["Experiment with friction", "PhET", "https://phet.colorado.edu/en/simulations/forces-and-motion-basics"];
  const activities = {
    "Afaan Oromoo": [
      ["Namicha baayyee dheeraa", "Storybooks Canada", "https://www.storybookscanada.ca/stories/om/0001/"],
      ["More stories in Afaan Oromoo", "Storybooks Canada", "https://www.storybookscanada.ca/stories/om/"]
    ],
    Amharic: [
      ["በጣም ረጅም ሰውዬ", "Storybooks Canada", "https://www.storybookscanada.ca/stories/am/0001/"],
      ["More stories in Amharic", "Storybooks Canada", "https://www.storybookscanada.ca/stories/am/"]
    ],
    English: [
      ["Test your grammar", "British Council", "https://learnenglishteens.britishcouncil.org/grammar"],
      ["Read at your level", "British Council", "https://learnenglishteens.britishcouncil.org/skills/reading"]
    ],
    "Environmental Science": [
      earth, ["How much water is on Earth?", "NASA Space Place", "https://spaceplace.nasa.gov/water/en/"]
    ],
    "Health and Physical Education": [
      ["Find an activity to try", "NHS Healthier Families", "https://www.nhs.uk/healthier-families/activities/"],
      ["Movement and exercise", "NHS", "https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-children-and-young-people/"]
    ],
    Mathematics: [
      ["Graph a straight line", "PhET", "https://phet.colorado.edu/en/simulations/graphing-lines"],
      ["Plot your own equations", "GeoGebra", "https://www.geogebra.org/calculator"]
    ],
    "Performing and Visual Arts": [
      ["Play art games", "National Gallery of Art", "https://www.nga.gov/fun-and-games"],
      ["Find an art project", "National Gallery of Art", "https://www.nga.gov/stories/articles/free-online-art-learning-resources-students-and-teachers"]
    ],
    "Career and Technical Education": [
      ["Learn how designers work", "Design Museum", "https://designmuseum.org/the-design-museum-campus/young-design-museum/lesson-plans"], projects
    ],
    "Citizenship Education": [
      ["Know your rights", "UNICEF", "https://www.unicef.org/child-rights-convention/convention-text-childrens-version"],
      ["How the convention works", "UNICEF", "https://www.unicef.org/child-rights-convention/what-is-the-convention"]
    ],
    "General Science": [earth, forces],
    "Information Technology": [
      projects, ["Build a page with HTML", "MDN Web Docs", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Creating_the_content"]
    ],
    "Social Studies": [aksum, mapSkills],
    Biology: [
      ["Look inside a cell", "OpenStax", "https://openstax.org/books/biology-2e/pages/4-1-studying-cells"],
      ["Follow photosynthesis", "OpenStax", "https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis"]
    ],
    Chemistry: [
      ["Compare the elements", "Royal Society of Chemistry", "https://periodic-table.rsc.org/"],
      ["Balance chemical equations", "PhET", "https://phet.colorado.edu/en/simulations/balancing-chemical-equations"]
    ],
    Economics: [
      ["Why study economics?", "OpenStax", "https://openstax.org/books/principles-economics-3e/pages/1-1-what-is-economics-and-why-is-it-important"],
      ["Explore supply and demand", "OpenStax", "https://openstax.org/books/principles-economics-3e/pages/3-introduction-to-demand-and-supply"]
    ],
    Geography: [
      mapSkills, ["Visit the Simien Mountains", "UNESCO", "https://whc.unesco.org/en/list/9/"]
    ],
    History: [
      aksum, ["Trade in ancient Axum", "World History Encyclopedia", "https://www.worldhistory.org/Kingdom_of_Axum/"]
    ],
    Physics: [
      forces, ["Track a skater’s energy", "PhET", "https://phet.colorado.edu/en/simulations/energy-skate-park"]
    ],
    Agriculture: [
      ["Explore soils and crops", "FAO", "https://www.fao.org/yunga/activities/challenge-badges/soils-challenge-badge/en"],
      ["Take the water challenge", "FAO", "https://www.fao.org/yunga/activities/challenge-badges/water-challenge-badge/en"]
    ]
  };
  const primary = {
    English: [
      ["Play grammar games", "British Council", "https://learnenglishkids.britishcouncil.org/grammar-vocabulary/grammar-practice"],
      ["Listen to short stories", "British Council", "https://learnenglishkids.britishcouncil.org/listen-watch/short-stories"]
    ],
    Mathematics: [
      ["Explore visual maths", "Math Learning Center", "https://www.mathlearningcenter.org/apps"],
      ["Build a fraction", "Math Learning Center", "https://apps.mathlearningcenter.org/fractions/"]
    ],
    "Health and Physical Education": [movement, activities["Health and Physical Education"][0]]
  };

  const icons = {
    read: "M12 6C8 4 6 4 2 5v14c4-1 6-1 10 1 4-2 6-2 10-1V5c-4-1-6-1-10 1Zm0 0v14",
    write: "m4 15 12-12 5 5L9 20l-6 1Zm10-10 5 5",
    world: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z"
  };
  const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
  document.addEventListener("neway:lab", event => {
    const {course, resources} = event.detail || {};
    if (!course || !resources) return;
    const book = window.NEWAY_BOOKS.find(b => b.grade === course.grade && b.subject === course.subject);
    if (!book) return;
    const {grade, subject, id} = book;
    const sites = (grade <= 6 && primary[subject]) || activities[subject];
    if (!sites) return;
    const practice = window.NEWAY_UNITS.some(u => u.bookId === id && u.questions?.length);
    const current = book.pdfUrl && window.newayCurrentEdition(book);
    const reference = !current && book.referenceCopy?.url;
    const section = document.createElement("section");
    section.className = "subject-shelf";
    section.innerHTML = `
      <div class="shelf-top">
        <h3></h3>
        <div class="shelf-local">
          <a>${icon("read")}<span></span></a>
          <a>${icon("write")}<span></span></a>
        </div>
      </div>
      <div class="shelf-sources"></div>`;
    section.querySelector("h3").textContent = subject + " · Grade " + grade;
    const [read, quiz] = section.querySelectorAll("a");
    if (current || reference) {
      read.href = window.localRoute("/api/book?id=" + encodeURIComponent(id) + (reference ? "&edition=reference" : ""));
      read.target = "_blank";
      read.rel = "noopener noreferrer";
      read.querySelector("span").textContent = current ? "Textbook PDF" :
        book.referenceCopy.partial ? "Units 1–3 PDF" : "Reference PDF";
    } else {
      read.href = "#notes";
      read.querySelector("span").textContent = "Study notes";
    }
    quiz.href = "practice.html?book=" + encodeURIComponent(id) + (practice ? "" : "#notes-panel");
    quiz.querySelector("span").textContent = practice ? "Practice questions" : "Practise from notes";
    for (const [title, provider, href] of sites) {
      const link = document.createElement("a");
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.innerHTML = `${icon("world")}<span><strong></strong><small></small></span>`;
      link.querySelector("strong").textContent = title;
      link.querySelector("small").textContent = provider + " · Free";
      link.setAttribute("aria-label", title + " · " + provider + " · Opens in a new tab");
      section.querySelector(".shelf-sources").append(link);
    }
    resources.append(section);
  });
})();
