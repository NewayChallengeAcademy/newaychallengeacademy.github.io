# Neway Challenge Academy · Prototype guide

Open `index.html` in the extracted folder. The home page keeps the Mandela quote, student photo and **Play stories** button. You can explore without entering a passcode or an age.

## Find a lesson or lab

- **Stories** → Play stories → Grade → Stream for Grades 11–12 → Search subjects → Subject → Unit → Topic → Activity. A unit is a level. Topic numbers such as `1.1`, `1.1.2`, `1.1.3`, `1.2` group activities within that unit.
- **Simulations** → Menu → Simulations Hub → Filter by grade or search by subject, title or concept → Open a lab. Choose **All grades** to see both featured labs.
- **Study links** → Subject → Extra Study Tools & Simulations. Each resource opens in a new tab.
- **Notes** → Create or unlock a local profile → New note → Write, attach a photo or insert recognized text → Save. Return to the same browser and profile to edit.

### Subject matrix

These counts describe the prototype catalogue. School timetables and teaching languages can vary. The senior streams follow the [Ministry of Education fact sheet](https://moe.gov.et/about/fact-sheet?lang=en).

| Grades | Count | Subjects |
|---|---:|---|
| 1–6 | 8 | Mathematics, English, Amharic, Afaan Oromoo, Environmental Science, Performing and Visual Arts (PVA), Health and Physical Education (HPE), Moral Education |
| 7–8 | 11 | Mathematics, English, Amharic, Afaan Oromoo, General Science, Social Studies, Career and Technical Education (CTE), Citizenship Education, Information Technology (IT), PVA, HPE |
| 9–10 | 13 | Mathematics, English, Amharic, Afaan Oromoo, Biology, Chemistry, Physics, Geography, History, Economics, Citizenship Education, IT, HPE |
| 11–12 · Natural | 7 | Mathematics, English, IT, Biology, Chemistry, Physics, Agriculture |
| 11–12 · Social | 6 | Mathematics, English, IT, History, Economics, Geography |

Moral Education uses supplemental readings. Available senior language books appear in a separate library, outside the stream counts.

### Data schema

| Record | Fields and relationships |
|---|---|
| Book | ID, grade, subject, teaching language, edition, source and textbook links. Grade and stream select books. |
| Unit | ID, book ID, number, title, supplemental flag, ordered activities. |
| Topic | Unit and activity index generate the display number. Each activity has a prompt, answer, hint and explanation. The subject and lesson select the scene. |
| Progress | Guest or profile ID and completed activity keys. Each first completion earns 10 points. Unit bars count completed topics. The streak tracks consecutive successes during play. |
| Profile and notes | Profile name and passcode unlock encrypted browser storage. Notes and drafts hold an ID, grade, subject, unit, topic, title, editable body, photos and date. Clearing browser data can erase them. |
| Simulation | ID, title, description, search terms, supported subjects and grades, controls, visualization and readouts. |
| External resource | Grade and subject select a title, HTTPS link and one-line description. |

## First playable release

**Birthday surprise** · Open this full-screen Mathematics story from the Simulations Hub. A family photo gives a child's age and the number of birthdays since then. Add or remove candles and choose **Surprise!**. A mismatch gives a counting hint, explanation and another attempt. A correct cake lights up and earns completion credit. Replays vary the name and numbers. This is supplemental practice.

**Gravity & free fall** · Physics, Grades 9–12. Drop a ball on Earth, the Moon, Mars or Venus. Keep height fixed and double the mass. Weight doubles while the fall time stays the same in this model without air resistance.

**Coordinate point plotter** · Mathematics, Grades 7–12. Drag the dot or enter coordinates. Enter `y = 2x + 1` and place the point at (2, 5). Change the equation to `y = x² − 4` and find both places where the curve crosses the horizontal axis.

### Interactive labs

See [the current catalogue](Labs.md) for all 20 subjects. This page describes the first prototype.

The hub also indexes the following earlier activities. The grade filter changes which labs appear. A shared lab can appear in more than one subject.

| Subject | Examples available now |
|---|---|
| Mathematics | Circle lab · Share the injera · Line explorer · Parabola workshop |
| Physics | The delivery cart · Ripple studio · Circuit bench · Mirror workshop |
| Chemistry | Inside an atom · Conserve every atom · The pH lens · Ion partners |
| Biology | How big can a cell get? · A leaf breathes · Across a membrane · A strawberry patch |
| Environmental Science | A bean wakes up · Rain at school · Chase a shadow · Save every drop |
| General Science | Mystery cubes · Dye in water · Measurement detective · Inside an atom |
| Social Studies | The village trail · Two towns, one region · Room to grow |
| Geography | Read a hillside · A climb into the highlands · Where does rain go? |
| Economics | Market day · The print shop · The same basket |
| Agriculture | Plan the crop rows · Water for the field · Trees between fields |
| PVA | Weave a border · Rhythm circle · Spotlight colours |
| Citizenship Education | A vote for the library · The school fund · A turn to speak |

Existing lesson activities include rebuilding words in **The bookbinder**, filling fruit orders in early Mathematics, reading a map in Environmental Science and growing new shoots from rhizomes in Biology.

### Earlier proposals

| Subject | Proposed activities |
|---|---|
| IT / ICT | Wire logic gates, convert binary numbers, step through a flowchart |
| CTE | Measure and cut a workpiece, test a low-voltage circuit |
| HPE | Count beats in a sample pulse trace, compare movement and recovery charts |
| Biology | Focus a virtual microscope, compare light and carbon dioxide in a photosynthesis model |
| Geography | Compare rainfall and temperature graphs, match contour lines to landforms |

For **English, Amharic and Afaan Oromoo**, the planned story engine selects a passage, speaker and starting place. A student might follow a speaker to the market or ask a classmate for directions. Their words change the next reply. For **History**, the student chooses which account to inspect first, compares evidence and revises a report. Each branch keeps the lesson source, named speakers, task, consequence, hint, explanation and a route back to the same learning goal.

## Study helper and photo flow

1. The helper uses the selected grade, subject, unit and topic to look for a lesson match. It shows a thinking state and uses the teaching language where available, including Amharic and Afaan Oromoo.
2. In **Book AI** or **Notes**, upload a picture or take a photo. Preview, crop and rotate it, then read the printed text locally. Check and edit the result before using it. Handwriting accuracy depends on the optional vision service.
3. The helper gives a hint and explanation from available material. For visual lessons it prefers a matched textbook figure, then a labelled illustration when available. Language explanations stay text-first. Asking for more help offers a video or a topic-specific video search.
4. Optional server routes handle vision and web search. Without a configured service, an unmatched question gets a direct search link. Opening web resources requires internet access. See the [photo and server guide](Photo-guide.md) for setup and data handling.
