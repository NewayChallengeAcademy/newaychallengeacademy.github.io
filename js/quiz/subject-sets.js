// Original supplementary exercises. The catalogue links are for related reading.
// Each group of five closely related terms provides both kinds of distractor.
(() => {
  "use strict";
  const bank = window.NEWAY_UNITS;
  const books = new Map(window.NEWAY_BOOKS.map(book => [book.id, book]));

  function add(bookId, title, ...groups) {
    const id = bookId + "-concepts-1";
    const book = books.get(bookId);
    if (!book || bank.some(unit => unit.id === id)) return;
    const questions = [];
    for (const direction of [0, 1]) {
      for (const group of groups) {
        group.forEach(([term, meaning, hint, example], index) => {
          const prompt = direction
            ? "Which description best matches “" + term + "”?"
            : "Which term describes " + meaning + "?";
          const distractors = [1, 2, 3].map(offset =>
            group[(index + (direction ? -offset : offset) + group.length) % group.length][direction]
          );
          questions.push({
            id: id + "-" + term.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + direction,
            prompt, answer: direction ? meaning : term, distractors, hint,
            explanation: term + ": " + meaning + ". " + example,
            force: "mcq"
          });
        });
      }
    }
    bank.push({
      id, bookId, title, number: 1, language: "English", supplement: true,
      coverage: "Supplementary practice", questions,
      sourceUrl: book.referenceCopy?.url || book.linkUrl || book.sourceUrl
    });
  }

  add("g7-career-and-technical-education", "Choosing a career and finding work", [
    ["Career", "the path of work and learning followed over a lifetime", "Think beyond a single position.", "A photographer may start as an assistant and later run a studio."],
    ["Job", "a particular position with specified work duties", "Look for one role at one time.", "A vacancy for a shop assistant describes a single position."],
    ["Interest", "an activity or subject someone enjoys exploring", "What draws your attention?", "Enjoying sketching may lead you to explore clothing design."],
    ["Aptitude", "a natural capacity to learn a particular skill", "Consider what you pick up easily.", "Quickly grasping new rhythms can suggest musical potential."],
    ["Work value", "a principle or priority that matters to someone in choosing work", "What makes work meaningful to you?", "A desire to serve the community can guide a career choice."]
  ], [
    ["Vacancy notice", "an announcement of an available position", "Who is looking for workers?", "A bakery posts its opening and the closing date for applications."],
    ["Curriculum vitae", "a summary of a candidate’s education, experience and skills", "Think of a structured record of achievements.", "A student lists qualifications and volunteer roles under headings."],
    ["Application letter", "a written request to be considered for a specific job", "Look for a message addressed to an employer.", "A candidate explains why their skills suit the advertised position."],
    ["Interview", "a conversation used to assess a candidate’s suitability", "Think about answering questions in person.", "An employer asks how an applicant would deal with a customer."],
    ["Portfolio", "a collection of work samples showing a person’s abilities", "What would show the quality of finished work?", "A designer presents drawings and photographs of completed garments."]
  ]);

  add("g7-citizenship-education", "Citizenship, democracy and reasoning", [
    ["Citizenship", "formal membership of a state", "Think of belonging to a political community.", "A person can remain a member while living abroad."],
    ["Government", "the institutions that manage public affairs and implement decisions", "Who carries out public decisions?", "Public departments put policies into action."],
    ["Democracy", "a system in which political authority comes from the people", "Consider who ultimately chooses leaders.", "People can elect representatives to make decisions on their behalf."],
    ["Rule of law", "the principle that public officials and ordinary people alike are subject to law", "Can a leader ignore the rules?", "An official must also follow laws governing public resources."],
    ["Human rights", "basic entitlements held by people simply because they are human", "Consider what everyone shares regardless of nationality.", "The right to life belongs to every person."]
  ], [
    ["Fact", "a statement established as true by verification", "Can it be checked against records?", "A signed attendance register can confirm how many students attended."],
    ["Opinion", "a personal judgement or preference", "Could reasonable people prefer different things?", "Calling one school song the most beautiful expresses a preference."],
    ["Evidence", "information used to support or challenge a claim", "What backs up the argument?", "Counted ballots support a report about election results."],
    ["Assumption", "an idea accepted without first checking it", "Look for an untested starting point.", "Planning for every student to have internet access without asking is risky."],
    ["Conclusion", "the judgement reached at the end of a line of reasoning", "What follows from the reasons?", "After comparing two routes, the class decides which is shorter."]
  ]);

  add("g7-health-and-physical-education", "Movement skills and athletics", [
    ["Balance", "keeping the body steady over its base of support", "Picture standing on one foot.", "A gymnast stays upright on a narrow beam."],
    ["Coordination", "combining movements of different body parts smoothly", "How do eyes and hands work together?", "A player tracks a ball and places both hands to catch it."],
    ["Agility", "changing direction quickly while maintaining control", "Imagine weaving between cones.", "A runner turns sharply to avoid a defender."],
    ["Speed", "covering a given distance in a short time", "Compare times over the same straight course.", "A faster runner covers 50 metres in fewer seconds."],
    ["Flexibility", "the range of movement available at a joint", "Think about how far a joint can move.", "A dancer uses a wide range of hip movement during a high kick."]
  ], [
    ["Sprint", "a short race run at very high speed", "Think of a straight 100 metre dash.", "In a 100 metre race, athletes aim for the fastest possible finish."],
    ["Relay", "a team race in which runners complete successive sections", "What gets passed to the next runner?", "Each runner in a 4 × 100 metre race carries a baton for one leg."],
    ["Hurdles", "a track race over regularly spaced barriers", "Look for obstacles in each lane.", "Runners maintain their rhythm between barriers."],
    ["Long jump", "a field event scored by horizontal jumping distance", "Where is the mark in the sand?", "The landing mark nearest the takeoff line determines the distance."],
    ["High jump", "a field event scored by the greatest height cleared over a bar", "Look for the bar being raised.", "A successful attempt clears the bar without dislodging it."]
  ]);

  add("g7-performing-and-visual-arts", "Musical sounds and visual elements", [
    ["Pitch", "how high or low a sound is", "Think of moving up a scale.", "A singer can sing the same word on two different notes."],
    ["Tempo", "the speed of the musical pulse", "What does a metronome setting control?", "A pulse of 120 beats per minute is faster than one of 80."],
    ["Rhythm", "a pattern of long and short sounds and rests", "Clap the pattern of syllables.", "Two short claps followed by one long clap form a pattern."],
    ["Dynamics", "the loud and soft levels in a performance", "Listen for changes in volume.", "A choir can gradually grow louder without changing speed."],
    ["Timbre", "the distinctive tone quality of a voice or instrument", "Why do two instruments sound different on the same note?", "A flute and a violin can play the same pitch yet sound different."]
  ], [
    ["Line", "a visible path traced by a moving point", "Follow the path of a pencil.", "A single curved stroke can suggest a winding road."],
    ["Shape", "a flat area enclosed by an edge or outline", "Look for height and width but no depth.", "A drawn triangle encloses a flat area."],
    ["Form", "a three-dimensional volume with height, width and depth", "Could you view it from several sides?", "A clay sphere occupies space in three dimensions."],
    ["Texture", "the surface quality an object has or appears to have", "Imagine touching the surface.", "Short uneven marks can suggest rough bark."],
    ["Value", "the lightness or darkness of a colour", "Compare shades in a pencil drawing.", "Changing pressure on a pencil creates lighter and darker areas."]
  ]);

  add("g8-career-and-technical-education", "Running a small enterprise", [
    ["Start-up capital", "the resources invested to get an enterprise operating", "Think about what is needed before the first sale.", "A tailor uses initial savings to buy a sewing machine and cloth."],
    ["Fixed cost", "an expense that stays the same as output changes within a given range", "Would it still be due in a quiet month?", "A workshop pays the same monthly rent whether it makes 10 or 30 desks."],
    ["Variable cost", "an expense whose total changes with the quantity produced", "Which input is used up with each item?", "Making twice as many identical shirts normally uses twice as much cloth."],
    ["Sales revenue", "the total earned from selling goods before costs are deducted", "Multiply the number sold by the selling price.", "Selling 8 baskets at 50 birr each brings in 400 birr."],
    ["Profit", "the surplus left when total income exceeds total costs", "Which amount remains after all expenses?", "Income of 400 birr less costs of 310 birr leaves 90 birr."]
  ], [
    ["Market research", "collecting information about possible customers and competitors", "What do buyers want?", "A student asks classmates which notebook size they would buy."],
    ["Product design", "planning the features, appearance and function of an item", "Think about decisions made before a sample exists.", "A maker sketches the pockets and straps of a new bag."],
    ["Prototyping", "making a trial version to test an idea", "Which stage produces the first working sample?", "A craft group makes one sample stool to check its height."],
    ["Quality control", "checking whether finished items meet agreed standards", "Look for a comparison with specifications.", "A worker measures each finished shelf against its required width."],
    ["Promotion", "communicating the benefits of a product to attract buyers", "How will customers hear about the product?", "A poster advertises a school craft sale."]
  ]);

  add("g8-citizenship-education", "Public institutions and peaceful decisions", [
    ["Constitution", "the basic framework of rules defining a state’s institutions and powers", "What sets the ground rules for government?", "It can define how different branches of government are organised."],
    ["Legislature", "the branch primarily responsible for making laws", "Who debates proposed laws?", "Representatives discuss a bill and vote on whether to pass it."],
    ["Executive", "the branch primarily responsible for carrying out laws and public policies", "Who puts decisions into action?", "Public ministries administer programmes under enacted laws."],
    ["Judiciary", "the branch responsible for interpreting laws and resolving cases in court", "Think of judges deciding disputes.", "A court examines a case and decides how the law applies."],
    ["Federalism", "a system in which a constitution divides authority between national and regional governments", "Think about powers at more than one level.", "Some matters can be handled nationally and others by regional institutions."]
  ], [
    ["Negotiation", "direct discussion between parties to reach an agreement without a third party", "Who talks directly to whom?", "Two clubs agree between themselves on how to share a room."],
    ["Mediation", "a process in which a neutral person helps others find their own agreement", "Does the helper impose a decision?", "A teacher helps two groups listen and develop their own solution."],
    ["Arbitration", "a process in which parties give an independent person the task of deciding a dispute", "Who makes the final decision?", "Two teams agree to accept the ruling of an independent panel."],
    ["Majority vote", "a decision based on support from more than half of the votes cast", "Would six out of ten votes be enough?", "A proposal with 14 of 20 votes has more than half."],
    ["Consensus", "a shared decision that everyone in the group can accept", "Can each participant live with the outcome?", "A group revises its plan until no member objects."]
  ]);

  add("g8-health-and-physical-education", "Basketball and volleyball skills", [
    ["Dribbling", "repeatedly bouncing the basketball against the floor under control", "How can a player travel while controlling the ball?", "A guard advances by pushing the ball down and receiving its rebound."],
    ["Chest pass", "a direct two-handed pass pushed forward from the upper torso", "Does the ball touch the floor on its way?", "A player extends both arms to send the ball straight to a teammate."],
    ["Bounce pass", "a pass deliberately sent off the floor to a teammate", "Look for a single floor contact between players.", "A player sends the ball under a defender’s arms by aiming at the floor."],
    ["Rebounding", "gaining possession of a basketball after a missed shot", "What happens if the ball comes off the rim?", "A forward catches the ball after it misses the basket."],
    ["Pivoting", "turning with the ball while keeping one foot fixed on the court", "Imagine one shoe staying on the same spot.", "A player turns to face a teammate without moving the planted foot."]
  ], [
    ["Serve", "the action that puts the volleyball into play from behind the end line", "Which skill starts the rally?", "A player sends the first ball across the net from the service zone."],
    ["Forearm pass", "receiving the ball on the flat surface made by joining both lower arms", "Think of a platform below the elbows.", "A receiver redirects a low incoming ball towards a teammate."],
    ["Set", "a controlled delivery that positions the ball for a teammate’s attack", "Which touch prepares the attacker?", "A player lifts the ball above the net for a teammate to strike."],
    ["Spike", "a forceful attacking hit directed down into the opponent’s court", "What does the jumping attacker do?", "A hitter drives the raised ball past defenders."],
    ["Block", "an attempt near the net to intercept an opponent’s attack above the net", "Look for defenders with raised hands.", "A front-row player reaches above the net to stop a hard hit."]
  ]);

  add("g8-performing-and-visual-arts", "Stagecraft and composition", [
    ["Dialogue", "words exchanged by two or more characters", "How many speakers take turns?", "Two characters ask and answer questions in a scene."],
    ["Monologue", "an extended speech delivered by one character", "Listen for one sustained voice.", "One character tells a long story while others listen."],
    ["Stage directions", "written instructions about actions, movement or setting in a script", "Which words are generally not spoken aloud?", "The note ‘enters slowly’ tells a performer how to move."],
    ["Costume", "clothing worn to portray a character", "Look at what the actor wears.", "A performer’s uniform can suggest an occupation."],
    ["Prop", "a movable object used by a performer in a scene", "What can a character pick up and use?", "An actor opens a letter and reads it on stage."]
  ], [
    ["Symmetry", "an arrangement with matching parts on opposite sides of an axis", "Imagine folding the picture in half.", "Two mirrored halves can create a formal design."],
    ["Contrast", "a noticeable difference between neighbouring visual elements", "Compare light and dark areas.", "Black lettering against white paper creates a sharp difference."],
    ["Emphasis", "the use of visual choices to draw attention to a focal point", "Where does the viewer look first?", "A lone red flower in a field of grey becomes the centre of attention."],
    ["Linear perspective", "a method of suggesting depth through lines converging towards vanishing points", "Picture a straight road stretching into the distance.", "The edges of a road appear to meet near the horizon."],
    ["Proportion", "the relative sizes of parts of a subject compared with each other or the whole", "Compare the size of a hand with the body.", "A portrait artist compares head height with total figure height."]
  ]);

  add("g10-citizenship-education", "Digital citizenship and public accountability", [
    ["Digital footprint", "the trail of information left by a person’s online activity", "Which traces can remain after a browsing session?", "Past comments and shared photographs can form part of a lasting record."],
    ["Privacy", "control over who can access personal information", "Who should be able to see a private message?", "Choosing an audience for a personal photograph limits its visibility."],
    ["Attribution", "identifying the original creator of a work that is used or discussed", "Whose work deserves credit?", "A presentation names the photographer beneath an image."],
    ["Misinformation", "false information passed on in the mistaken belief that it is true", "Consider an honest mistake.", "Someone shares an outdated school notice believing it applies today."],
    ["Disinformation", "false information deliberately spread to deceive people", "Look for an intention to mislead.", "Someone knowingly invents a false announcement to confuse voters."]
  ], [
    ["Transparency", "making public decisions and their reasons open to scrutiny", "Can people see how a decision was made?", "A council publishes its budget and the criteria used to allocate funds."],
    ["Accountability", "the obligation to explain actions and accept consequences for them", "Who must answer for a decision?", "A project leader explains an overspend and accepts responsibility for correcting it."],
    ["Participation", "involvement of citizens in making public decisions", "Whose voices contribute to the decision?", "Residents propose priorities at an open planning meeting."],
    ["Impartiality", "making decisions without favouring a particular person or group", "Would the same criteria apply to a close friend?", "A panel uses identical scoring rules for all applicants."],
    ["Conflict of interest", "a situation in which private interests could interfere with public duties", "Could the decision maker gain personally?", "A committee member owns a business competing for a contract the committee awards."]
  ]);

  add("g10-geography", "African landforms and population", [
    ["Plateau", "an extensive area of high land with a relatively level surface", "Combine elevation with a broad top.", "Parts of the Ethiopian Highlands consist of elevated surfaces cut by deep valleys."],
    ["Rift valley", "an elongated depression where the crust stretches and blocks of land drop along faults", "Think of land pulling apart.", "Faulting has produced long depressions in the East African Rift."],
    ["Delta", "a landform built from sediment deposited where a river enters standing water", "Look for material accumulating at a river mouth.", "The Nile deposits sediment near its Mediterranean outlet."],
    ["Escarpment", "a steep slope separating surfaces at markedly different elevations", "Look for an abrupt change in height.", "A traveller descending from a plateau may cross a sharp break in slope."],
    ["Drainage basin", "the entire land area whose runoff flows towards a shared outlet", "Trace tributaries back to the surrounding divides.", "Rain falling far apart can reach the same river through different tributaries."]
  ], [
    ["Population density", "the number of people per unit of land area", "Which calculation uses square kilometres?", "A district with 60,000 residents on 300 km² has 200 people per km²."],
    ["Natural increase", "the excess of births over deaths in a population during a period", "Exclude movement across borders.", "With 900 births and 600 deaths, the population gains 300 people before migration."],
    ["Net migration", "the number arriving in an area minus the number leaving it", "Watch the direction of movement.", "If 500 people arrive and 320 leave, the balance is positive 180."],
    ["Urbanisation", "an increase in the proportion of people living in towns and cities", "Compare the urban share at two dates.", "A rise from 20% to 30% urban residents illustrates a change in settlement pattern."],
    ["Age structure", "the distribution of a population among age groups", "What do the horizontal bands in a population pyramid represent?", "A wide base indicates a large share of children."]
  ]);

  add("g10-health-and-physical-education", "Fitness components and training methods", [
    ["Muscular strength", "the greatest force a muscle group can exert in a single effort", "Focus on peak force rather than repetitions.", "A single maximum effort against resistance illustrates this capacity."],
    ["Muscular endurance", "the ability of a muscle group to perform repeated contractions over time", "What lets the same muscle repeat a task?", "Repeating controlled arm movements against resistance tests local fatigue."],
    ["Cardiorespiratory endurance", "the ability of the heart and lungs to support sustained whole-body activity", "Think about oxygen delivery during a long run.", "Distance events depend on maintaining oxygen supply to working muscles."],
    ["Power", "the rate at which mechanical work is done", "Compare efforts that do equal work in different times.", "An athlete who performs the same amount of work in half the time produces twice the average output."],
    ["Reaction time", "the interval between a signal and the start of a response", "The stopwatch stops as soon as movement begins.", "A sprinter hears a starting signal and begins to push against the blocks."]
  ], [
    ["Circuit training", "moving through a sequence of different exercise stations", "Think of a route from one activity to another.", "A class rotates between jumping, stepping and throwing stations."],
    ["Interval training", "alternating planned periods of work and recovery", "What separates the repeated efforts?", "Repeated running sections are separated by timed walking breaks."],
    ["Continuous training", "sustaining an activity for a period without planned rest breaks", "Look for uninterrupted effort.", "A runner maintains a steady pace throughout a session."],
    ["Specificity", "choosing practice that closely matches the target performance", "Which movements does the event require?", "A relay team rehearses baton exchanges because those exchanges matter in the race."],
    ["Progression", "increasing training demands gradually as ability develops", "Compare the challenge across several weeks.", "A training plan changes the workload in small stages as skills improve."]
  ]);

  add("g11-agriculture", "Cropping systems and field management", [
    ["Continuous monocropping", "growing the same single crop on a plot season after season", "Does the crop change between seasons?", "A farmer plants only maize in the same field every year."],
    ["Crop rotation", "a planned sequence of different crops on the same plot across seasons", "Follow the field from one season to the next.", "A farmer follows wheat with beans and then returns to wheat."],
    ["Row intercropping", "growing two or more crops together in distinct rows", "Look for a deliberate spatial arrangement.", "Alternating maize rows with bean rows lets both crops occupy one field at the same time."],
    ["Relay cropping", "sowing the next crop shortly before harvesting the current one", "When does the second crop start growing?", "A second crop begins growing while the first is nearing maturity."],
    ["Fallowing", "leaving farmland without a planted crop for a planned period", "Look for a break in cultivation.", "A farmer deliberately rests a plot for one growing season."]
  ], [
    ["Irrigation", "supplying water to farmland to supplement rainfall", "What brings additional water to a field?", "Water channels can supply a field during a dry period."],
    ["Drainage", "removing excess water from the root zone", "Does the water move towards or away from the plot?", "A channel carries surplus water away from waterlogged ground."],
    ["Mulching", "covering the soil surface with a layer of material to limit moisture loss", "Look at what lies on top of the ground.", "A layer of straw reduces direct exposure of the soil to sunlight."],
    ["Thinning", "removing selected crop seedlings to reduce crowding", "Which plants are removed: crop plants or unwanted species?", "Removing excess seedlings leaves more space for the remaining crop."],
    ["Weeding", "controlling unwanted plants that compete with the intended crop", "Look for competitors for water, nutrients and light.", "Removing volunteer grasses from a bean plot reduces competition."]
  ]);

  add("g12-agriculture", "Agroforestry and postharvest handling", [
    ["Alley cropping", "growing field crops in strips between rows of trees or shrubs", "Where are the annual crops in relation to the rows?", "Maize grows in the spaces separating lines of woody plants."],
    ["Silvopasture", "managing trees, grazing animals and forage together on the same land", "Which system deliberately includes livestock?", "Trees provide shade above pasture grazed by cattle."],
    ["Windbreak", "a belt of trees or shrubs positioned to reduce wind speed across farmland", "What does the planting shelter the field from?", "Rows along an exposed boundary reduce wind reaching the crop."],
    ["Riparian buffer", "a vegetated strip alongside a stream that intercepts runoff from farmland", "Look for the land immediately beside water.", "Trees and grasses beside a river can trap sediment before it reaches the channel."],
    ["Shade-grown coffee", "raising coffee bushes beneath a managed canopy of taller trees", "Which commercial crop occupies the lower layer?", "The upper canopy moderates the sunlight reaching coffee leaves."]
  ], [
    ["Sorting", "separating damaged or unsuitable produce from acceptable items", "Which items need to be set aside?", "A handler removes bruised fruit from the sound fruit."],
    ["Grading", "assigning acceptable produce to defined quality or size classes", "Look for standards used to distinguish sale categories.", "Sound fruit is divided into large, medium and small classes."],
    ["Packaging", "placing produce in suitable containers to protect it during handling", "What holds the product on its journey?", "A rigid crate helps prevent crushing during transport."],
    ["Drying", "lowering a harvested product’s moisture content by removing water", "Which operation reduces the amount of water present?", "Water evaporates from grain spread out after harvest."],
    ["Cold storage", "keeping produce at a reduced temperature to slow deterioration", "Which variable is controlled in a refrigerated room?", "Lower temperatures slow respiration in many harvested fruits."]
  ]);

  add("g12-biology", "Cellular energy and evolution", [
    ["Glycolysis", "the cytoplasmic pathway that converts glucose into two pyruvate molecules", "Which pathway starts glucose breakdown before mitochondrial reactions?", "One six-carbon sugar yields two three-carbon products and a net gain of two ATP."],
    ["Citric acid cycle", "the cyclic pathway that oxidises acetyl groups and regenerates oxaloacetate", "Look for the cycle that releases carbon dioxide in the mitochondrial matrix.", "Each turn generates reduced electron carriers, including NADH."],
    ["Oxidative phosphorylation", "ATP formation powered by an electron transport chain during cellular respiration", "Think of a proton gradient across the inner mitochondrial membrane.", "Electrons ultimately reach oxygen in aerobic respiration, while protons flow through ATP synthase."],
    ["Light-dependent reactions", "the photosynthetic stage that uses light energy to make ATP and NADPH", "Where does the oxygen released by green plants come from?", "Splitting water in the thylakoids supplies electrons and releases oxygen."],
    ["Calvin cycle", "the photosynthetic pathway that incorporates carbon dioxide into organic molecules", "Look for carbon fixation in the chloroplast stroma.", "ATP and NADPH support the production of three-carbon sugar phosphates."]
  ], [
    ["Natural selection", "a change driven by differences in reproductive success associated with inherited traits", "Which inherited variants leave more offspring?", "A heritable trait can spread when it improves reproductive success in a particular environment."],
    ["Genetic drift", "a change in allele frequencies caused by random sampling across generations", "Why can chance have a large effect in a small population?", "A chance event may remove the last carriers of a rare allele regardless of their fitness."],
    ["Gene flow", "the transfer of alleles between populations through migration and reproduction", "Look for movement across population boundaries.", "Pollen from one population can introduce an allele into another population."],
    ["Mutation", "a change in the nucleotide sequence of genetic material", "Which process can create a new allele?", "A change in a single DNA base can produce a new version of a gene."],
    ["Speciation", "the evolutionary formation of distinct species from ancestral populations", "Think about the long-term outcome of reproductive isolation.", "Separated populations may diverge until they can no longer produce fertile offspring together."]
  ]);
})();
