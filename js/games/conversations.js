// Original dialogue practice tied to the reading topics in the school lesson index.
// Each row contains a unit theme and three independent story seeds.
// Each seed has a title, a fact the speaker has observed, and a possible action.
(() => {
  'use strict';
  const themes = {
    1: `My family|At the gate;my sister is here;say hello|A family photo;my brother is smiling;take a photo|The spare chair;my mother is coming;save a seat
Times of day|Sunrise;it is morning;say good morning|The lunch bell;it is noon;eat lunch|A sleepy visitor;it is night;say good night
Colours|The lost pen;the pen is purple;find the pen|A sunny picture;the sun is yellow;draw the sun|Music time;the guitar is red;play the guitar
Plants|Our first pot;the soil is dry;water the plant|Under the tree;the sun is hot;sit in the shade|A big fruit;the watermelon is ripe;share the fruit
Domestic animals|An open gate;the goat is out;close the gate|The little lamb;the lamb is alone;find the sheep|An empty bowl;the dog is thirsty;give it water
Weather|Rain at the door;it is raining;take a coat|A hot day;it is hot;drink water|Cold hands;it is cold;wear gloves
People we admire|A fast runner;the runner is quick;cheer for her|A kind teacher;the teacher is kind;thank him|A little helper;my friend is helping;help too
Caring for our bodies|Before lunch;my hands are dirty;wash my hands|A new brush;it is bedtime;brush my teeth|A sore knee;my knee hurts;tell a teacher`,
    2: `Our surroundings|A new neighbour;the park is near;show the park|At the library;my father is reading;choose a book|Our garden;the flowers are open;draw a flower
Days of the week|Back to class;today is Monday;pack my bag|Market day;the market opens on Saturday;make a list|The missed game;the game is on Friday;tell my team
Traffic lights|At the crossing;the light is red;wait here|A busy street;the cars are moving;stand back|The walk home;the crossing is busy;ask for help
Forests|An empty nest;the bird is back;stay quiet|A young tree;the tree is small;protect it|A forest walk;the path is clear;stay on the path
Food crops|The orange basket;the carrots are fresh;wash the carrots|A maize harvest;the basket is full;get another basket|A cabbage leaf;the cabbage is green;draw a leaf
Foods|Breakfast;the milk is cold;pour some milk|A place at lunch;the rice is ready;set the table|Fruit for two;the orange is big;share the orange
Our environment|After the match;the field is dirty;pick up the paper|An empty patch;the ground is bare;plant a tree|Beside the stream;the water looks dirty;tell an adult
Good manners|A spare pencil;my pencil is missing;ask politely|The small gift;my friend brought a gift;say thank you|The doorway;someone is waiting;let them through`,
    3: `My school|The new pupil;the classroom is upstairs;show the way|Band practice;the drum is missing;ask the music teacher|Sports day;the team is ready;call the coach
Months of the year|A new calendar;the Gregorian year begins in January;turn the page|An invitation;the party is in June;write the date|A late card;the birthday was in March;send a card
Traffic signs|Near the school;the sign shows children;walk with an adult|A closed road;the road is closed;take another path|The missing sign;the sign fell down;tell the teacher
Rivers|A stream after rain;the water is rising;move away|At the bridge;two rivers meet here;draw them together|A river poster;the river is long;use a bigger sheet
Cash crops|At the market;the coffee is ready;weigh the beans|A cotton shirt;the shirt is made of cotton;read the label|Flower day;the flowers are fresh;take them to market
Trees|A lost shelter;the tree is gone;plant a new tree|A paper box;the paper is clean;use both sides|The hot playground;the yard needs shade;grow more trees
Our flag|Mixing paint;the green paint is gone;mix yellow and blue|A school display;the flag is folded;open it carefully|One last colour;the red stripe is missing;paint the stripe
Clean surroundings|Match day;the field is messy;clean up together|A full bin;the bin is full;find another bin|At the tap;the tap is dripping;tell the caretaker
Respect|Two speakers;both friends are talking;take turns|At home;my father is resting;speak softly|A new idea;our classmate has an idea;listen to her
Pottery|The clay bowl;the clay is soft;shape a bowl|A tiny crack;the pot is cracked;show the potter|The craft show;the cups are ready;arrange the cups`,
    4: `People and their work|A wobbly desk;the desk has a broken leg;call a carpenter|Water on the floor;the pipe is leaking;ask a plumber for help|A missing lesson;our friend missed class;ask the teacher for notes
Rainy seasons|A sudden shower;the clouds are dark;bring an umbrella|Waiting for rain;the crops need water;ask about irrigation|The wet path;the path is muddy;wear boots
Traffic safety|The crossing;the traffic is heavy;wait for a safe gap|At the bus stop;the bus is still moving;wait for it to stop|A safer route;the pavement is wide;use the pavement
Soil|A bare slope;the rain washes soil away;plant grass|The new garden;the topsoil is rich;grow vegetables|After the storm;the roots hold the soil;protect the trees
Vegetables|A market bag;the tomatoes are soft;put them on top|A garden surprise;the carrots grow underground;look below the leaves|Lunch for four;the vegetables are fresh;wash them before lunch
Clean water|An open jug;the lid is missing;cover the jug|The class trip;our water bottle is empty;ask for safe water|Near the well;there is litter nearby;organize a cleanup
Ethiopia|A postcard;our friend lives in Addis Ababa;send a postcard|A radio show;our class speaks different languages;record several greetings|A school atlas;the border is hard to see;use a clearer map
Health and safety|A slippery floor;the floor is wet;warn the class|A heavy box;the box is heavy;ask for help|After a fall;our teammate is hurt;call a teacher
Things we share|A favourite song;we both love music;sing together|A new game;our rules are different;compare the rules|A family recipe;both dishes use beans;share our recipes
Woodwork|A short shelf;the shelf is too short;measure the wall|The rough bench;the edge is rough;ask the carpenter to smooth it|A tool tray;the hammer is missing;tell the workshop teacher`,
    5: `Holidays|A returning friend;our friend is back for the holiday;welcome her home|The invitation;the celebration starts at noon;invite our neighbours|A quieter festival;the music is too loud;turn it down
Dry season|A thirsty garden;the soil dries quickly;water the plants early|The dusty pitch;the field is dusty;practise indoors|The last bucket;the water supply is low;save water
Accidents|A loose strap;the bag is open;fasten the strap|A crowded doorway;people are pushing;form a line|On the road;the driver cannot see us;stand farther back
Minerals|A sparkling rock;the stone shines in the light;ask a geologist about it|A missing label;the mineral has no name tag;check the collection list|The class display;the rocks look similar;compare their colours
Beekeeping|A quiet corner;the hive is busy;watch from a distance|A missing name;the honey belongs to our neighbour;label the jar|Flowers for bees;the garden has few flowers;plant more flowers
Water pollution|A stream in trouble;the stream is full of rubbish;report the pollution|The leaking container;liquid is spilling near the pond;call an adult|A cleaner picnic;our friends left wrappers behind;collect the wrappers
Good citizens|At the meeting;some children cannot hear;move the speaker closer|A lost notebook;the owner is looking for it;return the notebook|A shared garden;the plants need daily care;make a watering schedule
Health centres|A clinic visit;the waiting area is crowded;ask where to wait|A visiting nurse;the class has many questions;write a list|Village notice;the clinic hours have changed;update the notice
Living with differences|Our class concert;the songs are in different languages;print translations|The shared mural;two groups chose different colours;combine their designs|An unfamiliar game;a new pupil knows another game;ask her to teach us
Assistive technology|The assembly;the speaker is hard to hear;add captions|The small print;the letters are tiny;enlarge the text|A busy entrance;the ramp is blocked;clear the ramp`,
    6: `Preferences and materials|Packing for art;the paper tears easily;choose thicker paper|A school fair;our guests like traditional crafts;invite a local weaver|A team project;we need different materials;share the supply list
Seasons and work|Before the rain;the rainy season is near;prepare the soil|The harvest;the grain is ready;organize a harvest team|A day outdoors;the weather is changing;check the forecast
Traffic officers|At the junction;the officer has raised a hand;wait for a signal|An unusual detour;the intersection is closed;ask the officer for directions|School rush;drivers cannot see the crossing;request a crossing guard
Animal care|A long journey;the animals need a rest;find a shaded place|The milk delivery;the milk arrives late;adjust the delivery time|At the farm show;visitors want to learn about livestock;interview a farmer
Poultry|Counting eggs;the record is incomplete;count the eggs again|A fallen fence;the chicks can escape;ask the farmer to repair it|Backyard plans;the birds need shelter;plan a covered space
Air pollution|The smoky street;the traffic produces smoke;choose a quieter route|A science report;the air looks hazy;check the air quality report|A cleaner commute;several classmates live nearby;walk together
Hard work|The relay;our team needs practice;train after school|An early start;the exam is approaching;make a revision plan|A setback;our first design failed;review our mistakes
First aid|At the playground;a pupil has fallen;call a trained adult|A missing kit;the first aid box is empty;tell the school nurse|An emergency poster;the instructions are hard to read;use larger letters
Working together|Building a display;the board is too wide for one person;carry it together|The unfinished mural;we have little time;divide the work|Different strengths;each member knows a different skill;teach one another
Mobile phones|A noisy lesson;a phone keeps ringing;silence it|A group photo;some friends want privacy;ask before sharing|A missed call;the battery is low;send a short message`,
    7: `Town and country|A weekend visit;the countryside is quiet;plan a nature walk|An unfamiliar route;the town bus stops near the library;take the bus|A place to read;the street is noisy;study in the courtyard
Calendars|A date mix-up;the invitation uses a different calendar;confirm the date with the host|Two deadlines;both assignments are due on Monday;start one today|A school exchange;our holidays fall on different dates;compare both calendars
Road safety|An obstructed view;a parked van blocks the crossing;find a safer crossing|An evening walk;drivers may miss dark clothing;wear bright colours|A damaged sign;the sign is difficult to read;report it to the school
Wildlife|A visitor on the trail;the animal is feeding quietly;keep our distance|A conservation talk;the habitat is shrinking;protect the remaining forest|A rare photograph;sharing the location could disturb the animals;leave out the location
Animal products|A market interview;the farmer sells several products;ask how each product is made|A silent recording;the market noise covered the interview;record in a quieter place|A dairy label;the label has no date;ask when the milk was collected
Conservation|A riverbank project;the soil is washing away;plant native grasses|A waste survey;many bottles can be reused;set up a refill station|A classroom campaign;the poster has too many messages;focus on one action
Volunteering|A reading circle;the younger readers need partners;volunteer as reading buddies|An empty shelf;the community library needs books;organize a book collection|A busy Saturday;two projects overlap;agree on separate shifts
Sport and inclusion|A missing team;some classmates have never played;hold a beginner session|A school match;the seating area is crowded;reserve an accessible space|A training diary;the team forgets its goals;record each practice target
Self-expression|The quiet speaker;our classmate prefers writing;invite a written response|A misunderstanding;my words sounded harsh;explain what I meant|A new audience;the audience speaks several languages;use simple examples
Technology on farms|The dry field;the plants need less water in the shade;adjust the watering schedule|A weather message;the forecast predicts rain;delay watering the garden|A missing record;the farmer needs last month’s totals;check the harvest records`,
    8: `Making a living|A morning market;the growers have many ripe tomatoes;find buyers before noon|A weaving workshop;customers want to know how cloth is made;interview a local weaver|A delivery problem;the dairy truck is delayed;inform the shopkeepers
Calendars and heritage|A museum visit;the display uses two calendars;label each date clearly|A festival interview;the celebration lasts several days;confirm the opening day|A family album;one photograph has no date;ask a relative for clues
Road traffic|At the intersection;the crossing signal is broken;report the fault|A late bus;the road is crowded after school;allow more travel time|A safety meeting;several cyclists use the same narrow road;request a marked cycle lane
Endemic wildlife|A habitat survey;the nesting area is shrinking;protect the remaining trees|A nature newsletter;two species look similar;check the names with a guide|An unexpected sighting;the animals are near the trail;observe them quietly
Animal husbandry|A farm visit;the chickens need clean water;check the water containers|A message to the club;the farm visit has been postponed;send a short notice|Comparing farms;the farms use different feeding schedules;record both routines
Protecting nature|A disappearing wetland;the water level is falling;ask a local expert about the cause|A tree inventory;some trees have no labels;identify the missing species|A community appeal;the riverbank needs protection;invite volunteers to plant trees
Community support|A surprise collection;the donated clothes come in many sizes;sort the clothes by size|A new reading club;the children like different stories;offer a choice of books|A quiet donation;some families prefer privacy;avoid publishing names
Personal care|The empty dispenser;the washroom has no soap;request a refill|A busy lunch break;the handwashing area is crowded;form a short queue|A school campaign;the poster is difficult to follow;show one step at a time
Equal opportunities|Choosing a leader;two students want to lead;agree on a fair vote|A new coding club;some pupils feel left out;invite every class to join|An unfair comment;the remark relies on a stereotype;challenge the assumption politely
Computers|The oldest machine;the computer has limited storage;save a smaller file|A short lesson;the instructions are out of order;number the steps|A display problem;the letters are too small;increase the text size`,
    9: `Living in urban areas|The last seat;the bus is already full;wait for the next bus|An empty courtyard;our neighbourhood lacks green space;turn the courtyard into a garden|Rush hour;traffic noise interrupts our interviews;record in the library
Study skills|A missing deadline;we only need one date;scan the notice for the deadline|A pile of articles;there are too many articles to read closely;skim the headings first|A borrowed sentence;the paragraph copies the original wording;paraphrase the main idea
Traffic accidents|A blind corner;drivers cannot see pedestrians;request a crossing sign|A sudden stop;the bus stopped unexpectedly;check that everyone is safe|An evening rehearsal;the route home is poorly lit;choose a well-lit route
National parks|The unofficial shortcut;the trail crosses a nesting area;stay on the marked path|A missing warning;visitors keep feeding the animals;add a clear notice|A park interview;the guide protects several habitats;ask about conservation work
Horticulture|The crowded tray;the seedlings need more space;transplant the seedlings|A weekend rota;the plants dry out quickly;organize regular watering|The first harvest;some tomatoes are still green;pick only the ripe ones
Resources and opportunity|A school expense;the new materials are expensive;create a lending shelf|A skills fair;young people are seeking work;invite local trainers|A community interview;families have different sources of income;ask open questions
Community services|The book drive;the library needs volunteers;offer to sort books|A blocked path;the pavement is difficult to use;organize a community cleanup|A notice in one language;some neighbours cannot read the notice;translate the message
Communicable diseases|A crowded workshop;the room is poorly ventilated;ask to open the windows|A rumour at school;the source of the message is unclear;check the school health notice|A missing supply;the taps have no soap;arrange a refill
Fairness and equity|One size for all;some readers need larger print;provide a large print version|An uneven debate;one speaker has used most of the time;give quieter speakers a turn|The team list;the selection rules are unclear;publish fair criteria
The internet|A broken reference;the hyperlink leads to a different article;correct the link|A viral claim;the post gives no evidence;verify the claim before sharing|An old announcement;the notice was published last year;find the current announcement`,
    10: `Population change|A growing school;the number of pupils has doubled;plan additional classrooms|Two different counts;the surveys cover different years;compare figures for the same year|A crowded district;public transport is under pressure;propose more frequent buses
Study strategies|A long chapter;the examination covers several topics;summarize each section|An unfinished essay;the argument lacks evidence;add a supporting example|A group assignment;the instructions are ambiguous;ask the teacher for clarification
Punctuality|The delayed rehearsal;several actors arrived late;agree on an earlier meeting time|A missed connection;the timetable has changed;check the new departure time|A difficult apology;my delay interrupted the lesson;apologize for arriving late
Visiting Ethiopia|The guided tour;our visitors have limited time;choose one site to explore|An unfamiliar custom;our guests want to act respectfully;explain the local custom|A busy season;the site is popular with visitors;reserve a place in advance
Bees and cooperation|A busy hive;the bees perform different jobs;describe each role separately|A missing source;the claim about honey lacks evidence;consult a reliable reference|A shared responsibility;the project needs several skills;divide the work fairly
Collaboration|The duplicate report;two groups researched the same question;combine their findings|The remote partner;one member cannot attend the meeting;send a written summary|A divided committee;the proposals share a common goal;look for a compromise
Heritage and landscapes|A terraced hillside;the terraces help conserve soil;explain their purpose to visitors|The school exhibition;the historical dates conflict;check the original records|An argument about access;the site needs protection;propose a guided route
Health communication|An unsupported claim;the leaflet promises an instant cure;ask a qualified professional to review it|An unclear apology;my comment upset a classmate;acknowledge the mistake|The nutrition display;the examples are unfamiliar;include locally available foods
Multilingualism|An assembly in two languages;some audience members need a translation;arrange an interpreter|A borrowed word;the word has several meanings;explain the context|A language exchange;our partners speak different languages;take turns teaching greetings
Science and communication|A delayed broadcast;the satellite signal is weak;record the interview locally|A research headline;the headline exaggerates the finding;rewrite it accurately|An invention fair;the audience is unfamiliar with the device;demonstrate its purpose`,
    11: `Grammar in context|A lost experiment;the seedlings dried out over the weekend;arrange regular watering|An unexpected delay;the rehearsal started late;adjust the schedule|Two conflicting accounts;the reports describe different outcomes;check the original notes`,
    12: `Development projects|A proposed footbridge;residents need a safer crossing;consult the people who use the route|A delayed opening;the new library lacks accessible seating;revise the seating plan|A public hearing;the report omits environmental costs;request an impact assessment
Time management|A missed milestone;the research phase took longer than expected;revise the project schedule|Two urgent deadlines;both presentations are due on Friday;prioritize the unfinished research|A crowded agenda;the meeting includes several minor issues;reserve time for the main decision
Road accident reports|A missing detail;the report leaves out the time of the incident;confirm the time with a witness|An unclear modifier;the sentence confuses the driver and the cyclist;identify the subject explicitly|Conflicting figures;the totals include different reporting periods;compare the same period
Natural resources|A shared spring;two communities depend on the same water source;agree on a fair schedule|An unrecorded decision;the committee has no written agreement;document the decision|A changing shoreline;the photographs suggest a decline in vegetation;collect further evidence
Agricultural technology|An expensive machine;one farm cannot cover the purchase price;share equipment through a cooperative|A field trial;the plots received different amounts of water;repeat the trial under equal conditions|A training gap;the operators have never used the new equipment;arrange practical training
Green economies|The energy audit;the school uses electricity after hours;switch off unused equipment|A transport proposal;most pupils live near one another;organize shared transport|A new enterprise;the project promises jobs but increases waste;request a waste reduction plan
National achievements|A disputed record;two biographies cite different dates;consult the original archive|A school broadcast;the achievement involved an entire team;credit every contributor|A translated speech;the translated quotation loses its meaning;check the wording with a fluent speaker
Telemedicine|A private consultation;the waiting area is crowded;provide a private room|A connection problem;the video keeps freezing;ask the clinic about another appointment|An inaccessible message;the instructions are difficult to hear;request a written summary
Conflict resolution|A shared rehearsal room;both groups booked the same room;negotiate separate time slots|A tense discussion;the speakers keep interrupting each other;invite each person to speak in turn|A vague promise;the agreement sets no deadline;propose a specific date
Assistive technology|An inaccessible handout;the scanned passage cannot be read aloud;provide selectable text|A classroom recording;the video has no captions;add a checked transcript|Design review;the controls require precise movements;provide keyboard alternatives`
  };

  // ICT prompts are short, literal examples. Student input is compared, never executed.
  // The first project in each unit is specific to its topic. Two follow-up projects
  // use its output for record keeping and quality checks.
  const practicals = {
    7: `Share a class total|In a blank sheet enter 4 in B2 and 6 in B3. Label B1 “Books”.|Which cell contains 6?;B3;Follow the column letter, then the row number.|Use SUM to add B2 through B3. Type the formula.;=SUM(B2:B3);Start with = and put the two cell references inside SUM with a colon between them.|What total should appear?;10;Add the two entries. A label is not a quantity.
Identify computer parts|Open the device’s About panel with a teacher. Compare these sample specifications.↲RAM 4 GB · Storage 64 GB · Display 14 inches|Which listed component stores working data temporarily?;RAM;Look for the memory used while an application runs.|Which listed component retains saved work after shutdown?;Storage;Look for the permanent file space.|How many times larger is the storage capacity than the RAM capacity?;16;Divide the two quantities in GB.
Correct a document|In a blank document type “Fridayy meeting”. Save a copy as Notice.odt in a word processor that supports ODT.|Retype the heading without the extra letter.;Friday meeting;Check the final letter in the weekday.|What is the three-letter extension?;odt;Read the letters after the final dot.|One teammate needs a fixed-layout PDF. Give the exported filename with the same base name.;Notice.pdf;Keep the name and change the extension when you export.
Read a web address|Inspect this sample address without opening it.↲https://example.org/club/news.html|Which protocol starts this address?;https;Read the part before the colon.|What is the domain name?;example.org;Find the name between the double slash and the next slash.|The new file is events.html in the same folder. Type the new address.;https://example.org/club/events.html;Keep the protocol, domain and folder unchanged.
Keep a file private|A teacher asks you to share a sample class poster. The sharing menu offers Viewer, Editor and Owner.|Which role lets someone read without editing?;Viewer;Grant only the permissions needed.|A coauthor must revise the text but never own the file. Which role fits?;Editor;Choose the least powerful role that permits changes.|The revision is finished. Which role should a reader keep?;Viewer;Remove access that the reader no longer needs.
Debug a drawing plan|On paper trace this plan. Start facing east. Repeat 4 times. Move 3 squares and turn right 90 degrees.|How many sides do you draw?;4;Each repeat draws one side.|How many squares do you travel in total?;12;Multiply side length by the number of repetitions.|A faulty copy says “turn right 45 degrees”. What turn in degrees restores a square?;90;Divide one complete turn by the number of corners.`,
    8: `Compare storage records|A class archive lists these capacities in megabytes. Enter them in B2 and B3.↲Earlier device 16 · Later device 128|What number goes in B3?;128;Use the later device.|Type a formula dividing the later capacity by the earlier one.;=B3/B2;Use a slash for division.|What factor should the formula give?;8;Check by multiplying the original capacity by your result.
Plan a backup|A project has three files.↲Photo 12 MB · Audio 28 MB · Report 5 MB↲A spare drive has 50 MB free.|How many MB does the project use?;45;Add all three sizes.|How many MB remain after copying the files?;5;Subtract the project size from the free space.|The audio copy shows 0 MB. Which file needs checking first?;Audio;A zero-byte copy cannot contain the recorded sound.
Fix the average|In a spreadsheet enter 5, 9 and 10 in A2 to A4. The draft formula is =AVERAGE(A2:A3).|Which cell is missing?;A4;Look at the end of the range.|Type the corrected AVERAGE formula.;=AVERAGE(A2:A4);Include the last occupied cell in the range.|What value should appear?;8;Add the three numbers and divide by three.
Prepare an email|Draft a message without sending it. Use a made-up recipient and attach only a practice file.↲Subject “Lab report” · Requested file “soil.pdf” · Draft attachment “notes.pdf”|What belongs in the subject field?;Lab report;Use the given short description.|Which filename should replace the attachment?;soil.pdf;Match the request exactly.|Which field hides recipients’ addresses from one another, CC or BCC?;BCC;Blind copies keep addresses out of the visible recipient list.
Improve a workspace|Make a table of three study periods in minutes.↲A1 = 15 · A2 = 20 · A3 = 10↲Take comfortable breaks between sessions.|Which period is longest? Give its cell.;A2;Compare the three numbers.|Use MAX to check the longest period.;=MAX(A1:A3);Include all three periods.|How many minutes does MAX return?;20;MAX returns one value rather than the total.
Trace a variable|Read this short Python program on paper.↲steps = 2↲steps = steps + 3↲print(steps)|What is the initial value?;2;Find the first assignment.|What does print show?;5;Use the old value on the right before assigning the result.|Change only 3 to another positive number so the program prints 9. Give that number.;7;Subtract the starting value from the target.`,
    9: `Organize a project|In a practice folder sort these files into Notes and Images.↲report.odt · tree.png · summary.odt|Which file belongs in Images?;tree.png;PNG is an image format.|Give the relative path to report.odt inside Notes using a forward slash.;Notes/report.odt;Combine the folder name and filename.|To keep the original and make a second copy, choose Copy or Move.;Copy;One of these operations leaves the original in place.
Choose network equipment|Sketch a school network. Six classroom computers connect by cable to a switch. A router links that network to the internet.|Which device links the computers within the classroom?;Switch;Find the device serving the same local network.|Which device connects different networks?;Router;Look for the path from the classroom to other networks.|With six computers and one router plugged into that switch, how many switch ports are occupied?;7;Count one cable per computer and one uplink.
Calculate a supply bill|In a spreadsheet enter the quantity 8 in A2 and unit price 12 in B2. C2 currently contains =A2+B2.|What does the incorrect formula return?;20;The plus sign adds the two values.|Enter a corrected formula using A2 and B2 in that order.;=A2*B2;Multiply units by the price per unit.|Verify the corrected total in birr.;96;Multiply eight by twelve.
Resize an image|Make a copy of your own picture. Compare its dimensions with this example.↲Original 1200 × 800 pixels · Target width 600 pixels|By what factor was the width divided?;2;Divide original width by target width.|Which height keeps the same proportions?;400;Divide the original height by the same factor.|How many pixels are in the resized image?;240000;Multiply the new width by its height.
Choose file access|A club stores a private draft in a shared folder. The choices are Only me, Class viewers and Public.|Choose the most private setting for an unfinished personal draft.;Only me;Start with the smallest audience.|The teacher approves a read-only copy for classmates. Which choice fits?;Class viewers;Restrict the copy to the intended readers.|A mistaken setting exposes the file to everyone. Name that setting.;Public;Identify the broadest audience.
Repair a condition|Trace the Python code. A score of 50 or more should pass.↲score = 50↲print(score > 50)|What does the current code print?;False;A number is never greater than itself.|Replace only the comparison operator so the boundary passes.;>=;Use greater than together with equality.|After the fix, what does a score of 49 print?;False;Test the value just below the boundary.`,
    10: `Check an exported archive|Create a ZIP of a practice folder. Compare with this example.↲Raw folder 80 MB · Archive 50 MB · Name field_trip.zip|Give the archive extension without the dot.;zip;Read the final filename segment.|How many MB were saved?;30;Subtract the archive size from the raw size.|After extracting an unchanged copy, how many MB of original file data should it contain?;80;Lossless compression restores the original data.
Estimate transfer time|A 24 megabit audio file travels over a 6 megabit per second classroom link. Ignore overhead.|How many seconds is the ideal transfer time?;4;Divide file size in bits by bits transferred per second.|A slower link transfers 3 megabits per second. How many seconds now?;8;Halving the rate doubles the time.|With size in A2 and rate in B2, give the spreadsheet formula for seconds.;=A2/B2;Divide the size cell by the rate cell.
Repair a reference|Create two headings in a document.↲1. Method, page 2↲2. Findings, page 5↲A draft contents list shows Findings on page 4.|What page number belongs to Findings?;5;Check the heading rather than the draft contents.|Which heading is on page 2?;Method;Read the first heading.|A title page is inserted before both sections. What is the new Findings page number?;6;Add one to the original page.
Edit a soundtrack|Use an audio editor on your own short recording or work from this timing sheet.↲Clip starts at 2 s and ends at 14 s. The last 3 s are silence.|How long is the untrimmed clip in seconds?;12;Subtract the start from the end.|After removing the silence, what is the new end point in seconds?;11;Subtract the silent tail from the original end.|How long is the trimmed clip in seconds?;9;Measure from the original start to the new end.
Minimize shared data|Your club needs anonymous totals. The sample spreadsheet has three headings.↲A Name · B Phone · C Books read|Which column letter is needed to calculate the total?;C;Keep only the measurement.|Which formula totals the values from rows 2 to 5 using SUM?;=SUM(C2:C5);Use the measurement column and both end rows.|How many personal columns can you omit?;2;Count the name and contact fields.
Debug a loop|Trace this Python example.↲total = 0↲for n in range(1, 4):↲    total += n↲print(total)|What is the largest value of n?;3;Python stops before the second bound.|What total is printed?;6;Add the integers visited by the loop.|To include 4 as well, which upper bound should replace 4?;5;The endpoint must be one above the final included integer.`,
    11: `Test an order form|In a blank spreadsheet build a sample order.↲A2 quantity 3 · B2 unit cost 25 · C2 delivery 10|Give the formula for goods alone using quantity first.;=A2*B2;Multiply the quantity by the unit cost.|Extend that formula to include the delivery charge once.;=A2*B2+C2;Add delivery after the multiplication.|What should the total be?;85;Three items cost 75 before delivery.
Clean a data series|Enter these readings in column A starting at row 2.↲12 · 15 · missing · 18|Which cell contains text?;A4;Count down from the first reading at row 2.|Use COUNT on the full range to count numeric observations.;=COUNT(A2:A5);The text entry belongs inside the range.|How many readings should COUNT report?;3;COUNT ignores text.
Review database keys|Sketch the tables on paper.↲Club(ClubID, Name)↲Member(MemberID, ClubID)↲Each member belongs to one club.|Which field uniquely identifies a member?;MemberID;Use the key for the member table.|Which field links Member to Club?;ClubID;Find the shared field.|If one club has four members, how many Member rows refer to that club?;4;Each member has one row.
Repair a link|Inspect the markup without running it.↲<a hrf="notes.html">Open notes</a>|Which attribute name should replace hrf?;href;The link destination uses a hypertext reference.|What text will readers see?;Open notes;Look between the tags.|The file moves into a folder named docs. Give the new relative path.;docs/notes.html;Put the folder before the filename.
Diagnose a storage issue|A computer has 6 GB free. A package requires 9 GB. Record your diagnosis before asking the administrator for help.|How many additional GB are needed?;3;Subtract available space from required space.|Which resource is short, storage or RAM?;Storage;The package needs permanent file space.|After the administrator frees 5 GB, how many GB would remain after installation?;2;Add the available space first, then subtract the required space.
Trace a function|Read the Python function.↲def fee(qty):↲    return qty * 15↲print(fee(4))|Name the function parameter.;qty;Read the name inside the definition’s parentheses.|What number is printed?;60;Replace the parameter with the argument.|If the unit price becomes 18, what should fee(4) return?;72;Change the multiplier and retest the same argument.`,
    12: `Prepare a credit line|A practice asset has an explicit classroom reuse note.↲Title “Rain” · Creator “Sena” · Version 2↲The note asks for title, creator and version.|Which title belongs in the credit?;Rain;Use the asset title.|Which creator must be acknowledged?;Sena;Find the name beside Creator.|An older draft lists Version 1. Give the corrected version number.;2;Use the version attached to this asset.
Choose an offline workflow|A club has 12 GB of local space. Each offline lesson pack requires 3 GB. Use a worksheet to plan availability.|How many packs fit if all space is available?;4;Divide available capacity by pack size.|Reserve 3 GB for other work. How many packs now fit?;3;Subtract the reserve before dividing.|With space in A2, reserve in B2 and pack size in C2, write the formula for this division.;=(A2-B2)/C2;Use parentheses around the subtraction.
Inspect a query|Use these sample records on paper.↲Books(id, pages)↲1, 80↲2, 120↲3, 140↲SELECT id FROM Books WHERE pages > 120|What single id does the query return?;3;Only one book exceeds 120 pages.|Replace the operator to include the boundary of 120 pages.;>=;Include equality with the lower limit.|How many records match after the change?;2;Count rows at or above the boundary.
Check accessible markup|Review this sample.↲<img src="chart.png" alt="Sales rose from 4 to 8">|Which attribute provides the text alternative?;alt;Choose the attribute describing image content.|Which filename is loaded?;chart.png;The source attribute holds the path.|A corrected chart ends at 9. Rewrite just the alternative text, changing the final value.;Sales rose from 4 to 9;Keep the original wording and update the last number.
Verify compatibility|Review a sample software requirement.↲Minimum RAM 8 GB · Free space 5 GB↲Device RAM 6 GB · Free space 14 GB|Which specification fails the check?;RAM;Compare each device figure with its minimum.|How many additional GB of RAM would meet the minimum?;2;Find the difference between required RAM and installed RAM.|How many GB of free space exceed the minimum storage requirement?;9;Subtract the package requirement from available storage.
Find a loop error|Trace the Python program.↲n = 1↲while n < 4:↲    print(n)↲    n += 1|What is the last number printed?;3;The condition is checked before every iteration.|What is n when the loop exits?;4;Apply the increment after the last print.|To print 4 too, which operator should replace < while retaining the bound 4?;<=;The upper boundary must also pass the test.`
  };

  const supported = subject => ['English','ICT','Information Technology'].includes(subject);
  const limit = 420;
  const words = text => text.toLowerCase().replace(/[’‘]/gu,"'").match(/[a-z]+(?:'[a-z]+)?|\d+/gu)||[];
  const sentence = text => text[0].toUpperCase()+text.slice(1)+'.';
  const pronouns = text => text.replace(/^my /,'your ');
  const toMe = text => text.replace(/^your /,'my ');
  const rows = new Map();
  for(const [type,data] of [['english',themes],['ict',practicals]]) {
    for(const [grade,contents] of Object.entries(data)) {
      rows.set(type+grade,contents.split('\n').map(line=>line.replaceAll("↲","\n").split('|')));
    }
  }
  const key = book => (book.subject==='English'?'english':'ict') + book.grade;
  function topic(book,n){
    if(!book||!supported(book.subject))return "";
    return rows.get(key(book))?.[n-1]?.[0] || '';
  }
  const names = ['Hana','Dawit','Mimi','Nahom','Selam','Robel'];
  const openings = [
    ['You stop to talk on the way to class.','Wait a second. What have you noticed?'],
    ['You are helping with the school radio show.','Could you give me a short report before we go on air?'],
    ['Your club has a decision to make.','Before we vote, what is the problem we need to solve?']
  ];
  const endings = [
    ['Your friend nods and reaches for a notebook.','What do you suggest we do?'],
    ['There is space for one more line on the radio script.','What should our listeners do about it?'],
    ['The group is ready to hear your proposal.','What action would you like us to take?']
  ];
  const cases = [
    ['You have a plan. Another friend asks for the reason.','Could you explain our choice in one sentence?'],
    ['A listener calls in with a question.','Why are you recommending that action?'],
    ['A classmate is still unsure about the proposal.','How would you defend your recommendation?']
  ];
  function turn(setup,line,answer,hint,why,mode,targets) {
    return {setup,line,answer,hint,why,mode,targets:targets||[answer]};
  }
  function welcome(grade,n,s) {
    if(n!==1||s!==0)return;
    if(grade===1)return [
      turn('It is morning at the school gate. Hana walks over with her sister.','Good morning! What would you say back?','Good morning.','Listen for the time of day. Begin with “Good”.','A morning greeting is a friendly way to start the day.','greet',['morning']),
      turn('Hana points to the girl beside her. They have the same parents.','She is my sister. Who is she to me?','She is your sister.','Use “She is your ___.” A girl with the same parents is a sister.','Use “she” for the girl and “your” when speaking to Hana.','fact',['sister']),
      turn('Your own sister comes through the gate. Hana has not met her yet.','Who is this?','This is my sister.','Use “This is my ___.” Choose a family word.','“My” shows how she is related to you.','fact',['sister'])
    ];
    if(grade===9)return [
      turn('It is the afternoon rush in Addis Ababa. The bus doors open, but there is no room to get on.','I can’t see from here. Is there space on the bus?','The bus is full.','Describe how much room is left. A crowded place is full of people.','A direct statement such as “The bus is full” makes the situation clear.','fact',['full crowded packed no room space']),
      turn('There is another bus in five minutes. Walking would take an hour.','What should we do instead of squeezing in?','We should wait for the next bus.','“We should ___” gives advice. Think about the next arrival.','Use the base form of the verb after “should”.','action',['wait catch board take walk']),
      turn('A classmate wants to know why you are staying at the stop.','Can you explain your choice using “because”?','We should wait for the next bus because this one is full.','Join the decision and its reason with “because”.','The reason follows “because” and contains a subject and a verb.','reason',['wait catch board take walk','full crowded packed room space'])
    ];
  }
  // Each of the first-unit conversations has its own setting, purpose,
  // response from the partner and conclusion. Learners can switch at any turn.
  const introductions = {
    1:[
      ['','','','','Hana waves to your sister. The three of you walk to class.'],
      ['Your brother grins at the camera.','Look at his face. What is he doing?','Dawit holds the camera out to you.','What can you do with this camera?','You show Dawit the photo. Your brother is still smiling.'],
      ['Your mother is walking to the school hall. Only one chair is free.','Who is on the way?','Mimi puts a bag next to the chair.','What can you do for her?','Mimi moves the bag and your mother sits with you.']
    ],
    2:[
      ['A new child at school wants to play. The park is a short walk away.','Is the park near or far?','Hana can see the park gate from the road.','How can you help our new friend find the park?','Your new friend spots the gate and waves.'],
      ['Your father turns a page in a book.','What is your father doing?','Dawit points to a shelf of books about animals.','What can you do while we wait?','You find a book about birds to read with your father.'],
      ['The flowers in the garden have opened in the sun.','What can you see in the garden?','Mimi has paper and a pencil.','What can you draw for our class?','Mimi adds your picture to the class book.']
    ],
    3:[
      ['A new pupil is looking for your room. It is on the floor above you.','Where is our classroom?','Hana and the new pupil turn to you.','How can you help us get there?','You walk up together before class starts.'],
      ['Everyone is ready to play music, but nobody can find the drum.','What is missing?','Dawit remembers who put the instruments away yesterday.','Who can we ask about it?','The music teacher brings back the drum.'],
      ['All the runners are lined up at the start.','Is our team ready?','Mimi sees the coach by the school gate.','Who can you call over?','The coach gives the signal and sports day begins.']
    ],
    4:[
      ['A desk rocks when Hana puts down her books. One wooden leg has snapped.','What happened to this desk?','Hana puts a note on the desk so nobody uses it.','Who should we call to repair the wood?','The carpenter takes the desk to the workshop.'],
      ['Drops fall from a water pipe onto the floor.','Where is this water coming from?','Dawit warns people to stay clear of the puddle.','Who should we ask to fix it?','The caretaker arranges a visit from a plumber.'],
      ['A friend was absent when the class learned about jobs.','What did our friend miss?','Mimi checks her notebook. One page is missing.','Whom could we ask for the complete notes?','Your teacher finds a spare copy for your friend.']
    ],
    5:[
      ['Your friend has come home after a term away. The holiday is just beginning.','What is the good news?','Hana runs to meet her at the gate.','How should we greet her?','Your friend invites you both to share her holiday plans.'],
      ['Dawit shows you an invitation. The gathering starts at twelve in the middle of the day.','What time does the celebration begin?','The family next door has just moved in.','Who else should we invite?','The neighbours offer to bring bread for everyone.'],
      ['There is music in the square. Mimi has to shout to be heard.','What is making it difficult to talk?','The person at the sound desk asks if anything needs changing.','What would you ask them to do?','You can hear the song and each other again.']
    ],
    6:[
      ['A thin sheet rips while you fold an art project.','What happens to this paper when you fold it?','Hana offers you two sheets, one thick and one thin.','Which one should we choose for the cover?','The new cover holds together when you fold it.'],
      ['Several visitors at the fair stop to admire handmade cloth and baskets.','What do our guests seem to like?','Dawit wants the visitors to see how cloth is made.','Which local craftsperson could we invite?','A weaver agrees to show you how to set up a loom.'],
      ['One group needs clay, another needs string, and a third needs cardboard.','What does that tell us about our supplies?','Mimi has written down what each group needs.','How could we get this list to everyone?','Each group knows what to bring tomorrow.']
    ],
    7:[
      ['Your bus reaches a village. You hear birds instead of traffic.','How would you describe the countryside this morning?','Hana has an hour free and a guide to the nearby paths.','How might we spend that hour outdoors?','You agree on a path and a meeting place with your guide.'],
      ['A sign shows a bus stop just outside the town library.','Where does the town bus stop?','The library closes in twenty minutes. Walking takes half an hour.','How should we get there?','You arrive with enough time to borrow two books.'],
      ['You and Mimi are reading beside a road. The traffic drowns out every word.','What is wrong with our reading spot?','Mimi notices a quiet courtyard behind the building.','Where could we study instead?','In the courtyard you finish the chapter together.']
    ],
    8:[
      ['Traders unpack baskets of tomatoes. Most are already ripe.','What have the growers brought to market?','The heat could spoil the fruit this afternoon.','What should the growers do before lunch?','A nearby café takes the first delivery.'],
      ['Customers gather around a piece of cloth. They keep asking how it was woven.','What would our customers like to know?','Dawit needs a guest for a short radio feature about the craft.','Who could we interview about the process?','A weaver brings a sample to the interview.'],
      ['A driver calls to say the milk delivery will be late.','What has happened to the dairy truck?','Shops along the route are expecting it now.','Who should we update first?','The shopkeepers adjust their collection times.']
    ],
    9:[
      ['','','','','The next bus arrives. You find two seats by the window.'],
      ['A community radio team is visiting your neighbourhood. The only open area is a bare courtyard.','What is missing from this neighbourhood?','Dawit sees a few unused pots and a sunny wall.','How could the residents make this space greener?','The first neighbours sign up to care for the garden.'],
      ['Mimi plays back a street interview. The sound of traffic covers every answer.','What keeps interrupting our recording?','The librarian has offered you the use of a quiet reading room.','Where could we record a clearer interview?','The guest agrees to meet you in the reading room.']
    ],
    10:[
      ['A head teacher compares two enrolment lists. Last year had 300 pupils and this year has 600.','How has the number of pupils changed?','Hana counts the available rooms. Every one is already full.','What should go into next year’s building plan?','The council adds classroom space to its agenda.'],
      ['A poster compares a survey from 2015 with one from 2020 as though both were taken together.','What is misleading about this comparison?','Dawit finds a second set of results in the archive.','How could we make our comparison fair?','The editor adds the survey dates to a revised chart.'],
      ['Buses pass a long queue without stopping because every seat is taken.','What does this tell us about public transport here?','Mimi is taking a suggestion to the transport office.','What change to the bus timetable should we propose?','The office agrees to review peak-hour departures.']
    ],
    11:[
      ['On Monday, the seedlings in your classroom are dry. The last watering was on Friday.','Tell me in the past tense what happened over the weekend.','Hana opens a blank calendar beside the empty watering can.','How could we prevent this next time?','You agree on a watering schedule for the next experiment.'],
      ['Practice was due to start at four. The first scene did not begin until five.','How would you describe the delay in one sentence?','Dawit needs time for a second scene before the hall closes.','What should we do about the rehearsal schedule?','You agree to move the second scene to tomorrow.'],
      ['Two observers describe the same test. Only one report says it succeeded.','How do these accounts differ?','Mimi finds the notes made during the test.','What should we check before publishing a conclusion?','The team checks the notes before rewriting its summary.']
    ],
    12:[
      ['Residents describe a long walk to the nearest safe river crossing. A footbridge is proposed.','What need is the proposal intended to meet?','Hana unfolds a route map. None of the regular users has seen the plan.','Whose views should we seek before choosing the site?','The planning group invites regular users to mark their routes.'],
      ['A new library is due to open. The proposed seating leaves no room for wheelchair users at the tables.','What barrier remains in the new library?','Dawit has been asked to suggest a change before opening day.','What should the design team revise?','The revised plan goes back to readers for an accessibility check.'],
      ['A project report lists construction costs but says nothing about the effect on nearby wetlands.','Which costs are missing from this report?','Mimi has one opportunity to speak at the public hearing.','What assessment should we request before a decision?','The panel records the request for an environmental review.']
    ]
  };
  function dialogue(book,n,s,seed) {
    const [title,fact,action] = seed.split(';');
    const g=book.grade, early=g<=3;
    const name = names[((n-1)*3+s)%names.length];
    const scene = sentence(pronouns(fact));
    const first=early?['A friend joins you.','Your friend wants to send a note.','You and a friend are helping each other.'][s]:openings[s][0];
    const plan = (early?'I can ':'We should ')+action;
    const reason = early?'I can '+action+' because '+fact:plan+' because '+fact;
    const detail = text => words(text).filter(w=>w.length>2&&!stop.has(w)).sort((a,b)=>b.length-a.length)[0]||words(text).at(-1);
    const noun = detail(fact), verb = action.split(' ')[0];
    const one = early ? ['What do you see? Tell me in a few words.','What can I write about this?','Tell me what is happening.'][s] : openings[s][1];
    const two = early ? ['What can you do?','What could we do now?','How can we help?'][s] : endings[s][1];
    const three = early?['Why? Tell me the reason.','Can you tell me why?','What made you think of that?'][s]:cases[s][1];
    const turns=welcome(g,n,s)||[
      turn(first+' '+scene,one,sentence(toMe(fact)),
        'A useful word is “'+noun+'”. '+(early?'Name the person or thing, then say what is happening.':'Try “I noticed that ___.” Describe the situation in your own words.'),
        'Name what you noticed and use a verb to say what happened.','fact',[fact]),
      turn(early?scene+' '+name+' listens.':scene+' '+endings[s][0],two,sentence(plan),
        (early?'“I can ___.”':'“We should ___.”')+' A possible action starts with “'+verb+'”. '+(early?'Say what you can do.':'Use a verb after the helping word.'),
        'Use a base verb after “'+(early?'can':'should')+'” to suggest an action.','action',[action]),
      turn(early?'Think about your idea. '+scene:cases[s][0]+' '+scene,three,early?sentence(fact):sentence(reason),
        early?'Give a reason in a short sentence. Think about “'+noun+'”.':'Try “We could ___ because ___.” Explain the action and give a reason linked to “'+noun+'”.',
        early?'Your reason tells your friend why the idea makes sense.':'Connect the decision to the situation with “because” or show the result with “so”.',early?'fact':'reason',early?[fact]:[action,fact])
    ];
    const story=n===1?introductions[g]?.[s]:null;
    if(story?.[0]){
      [turns[0].setup,turns[0].line,turns[1].setup,turns[1].line]=story;
      turns[2].setup=name+' wants to understand your suggestion. '+scene;
      turns[2].line=early?'What made you think of that?':[
        'Can you link your decision to a reason using “because”?',
        'Help me explain why that is a good idea.',
        'How would you explain your choice to someone who disagrees?'
      ][s];
    }
    return {title,name,turns,closing:story?.[4]||['You agree on the next step.','The message is ready to share.','The group has heard your idea.'][s]};
  }
  function projects(book,n,row){
    const [title,example,...checks]=row;
    const g=book.grade;
    const a=g+n,b=g*2+n;
    const project=(name,setup,steps,closing)=>({
      title:name,closing,
      turns:steps.map(([line,answer,hint])=>turn(setup,line,answer,hint,hint,'task'))
    });
    const kind = ['records','drafts','files','reviews','checks','tests'][n-1];
    const main=project(title,example,checks.map(text=>text.split(';')),'The practical checks match the example.');
    const sheet=title+'\n', trace=sheet+'Read this Python example on paper.\n';
    if(n===2)return [main,
      project('Check available space',sheet+'Enter the drive capacity ('+b+' GB) in A2 and the used space ('+a+' GB) in B2.',[
        ['Which cell holds the capacity?','A2','Capacity includes the used space and all free space.'],
        ['Write a formula in C2 for the free space. Use cell references.','=A2-B2','Start with = and subtract used space from capacity.'],
        ['How many GB are left?',String(b-a),'Add your answer to the used space to check the capacity.']
      ],'The three cells now agree.'),
      project('Fix the file count',trace+'files = '+a+'\ncopies = 2\nprint(files + copies)',[
        ['What does the code print?',String(a+2),'Evaluate the addition as written.'],
        ['We need two copies of each file. Which Python operator should replace +?','*','Use the symbol for repeated addition.'],
        ['What is the corrected output?',String(a*2),'Double the file count.']
      ],'The count now covers both copies.')];
    if(n===3)return [main,
      project('Compare two drafts',sheet+'A2 contains the original word count ('+b+'). B2 contains the revised count ('+a+').',[
        ['Which function returns the larger count, MAX or MIN?','MAX','Look for the word meaning greatest.'],
        ['Write a MAX formula using the range from A2 to B2.','=MAX(A2:B2)','Use a colon between the first and last cells.'],
        ['Which value does it return?',String(b),'Choose the larger number.']
      ],'The formula highlights the longer draft.'),
      project('Repair a label',trace+'title = "Draft"\nversion = "2"\nprint(title + version)',[
        ['What label appears exactly as printed?','Draft2','The strings touch with no space.'],
        ['We want a space between them. Which variable needs a trailing space?','title','The space must go at the end of the first string.'],
        ['After adding that space, what label appears?','Draft 2','Keep the number after the separator.']
      ],'The version number now reads clearly.')];
    if(n===4)return [main,
      project('Check timing',sheet+'Three task times in seconds appear in C2, C3 and C4. They are '+(a-1)+', '+a+' and '+(a+1)+'.',[
        ['Which cell holds the longest time?','C4','Look for the largest number.'],
        ['Write an AVERAGE formula for this range.','=AVERAGE(C2:C4)','Use the first and last cell inside the parentheses.'],
        ['What is the average time?',String(a),'Add all three times and divide by three.']
      ],'The average uses every measurement.'),
      project('Find the last item',trace+'pages = ["Home", "Notes", "About"]\nprint(pages[1])',[
        ['What is printed?','Notes','List positions begin at zero.'],
        ['Which index prints the first item?','0','Start at the first position before index 1.'],
        ['Which nonnegative index prints About?','2','Count two steps from the first item.']
      ],'You checked the first, middle and last items.')];
    if(n===5)return [main,
      project('Keep totals anonymous',sheet+'Record only group counts. Put '+a+' in A2, leave A3 blank and put '+b+' in A4.',[
        ['Which cell is empty?','A3','Look between the two numbers.'],
        ['Write a COUNT formula for A2 through A4.','=COUNT(A2:A4)','The range must include the blank row.'],
        ['How many cells contain numbers?','2','COUNT skips empty cells.']
      ],'The summary used no personal details.'),
      project('Test a minimum',trace+'space = '+a+'\nrequired = '+a+'\nprint(space > required)',[
        ['What does the program print?','False','The two numbers are equal.'],
        ['Enough space includes an exact fit. Replace > with the correct operator.','>=','Combine greater than with equality.'],
        ['What will it print after the change?','True','The new comparison admits the boundary.']
      ],'Your check handles an exact fit.')];
    if(n===6)return [main,
      project('Find the shortest run',sheet+'In D2, D3 and D4 enter these test times in seconds. '+b+', '+a+', '+(a+2)+'.',[
        ['Which cell holds the shortest time?','D3','Find the lowest result.'],
        ['Use MIN to check D2 through D4. Type the formula.','=MIN(D2:D4)','Use the full range between parentheses.'],
        ['What number is returned?',String(a),'Read the smallest value in the range.']
      ],'The fastest run is recorded.'),
      project('Count every test',trace+'for test in range(1, 4):\n    print(test)',[
        ['What is the first printed value?','1','Look at the start of the range.'],
        ['How many values appear?','3','Stop before the second argument.'],
        ['To include test 4, what number should replace the second argument?','5','Set the stop one past the final test.']
      ],'All four tests will now run.')];
    return [
      main,
      project('Log the work',title+'\nTrack completed '+kind+' in a blank spreadsheet. Enter '+a+' in B2 and '+b+' in B3. B4 must show the total.',[
        ['The formula =SUM(B2:B2) misses a cell. Which cell is missing?','B3','Check the final row containing a number.'],
        ['Use SUM to write the corrected formula for B4.','=SUM(B2:B3)','Put the first and last data cells inside SUM and separate them with a colon.'],
        ['What result should B4 display?',String(a+b),'Add the values from both days. Make sure the formula does not include its own cell.']
      ],'Your total matches the two daily records.'),
      project('Find the bug',title+'\nA short Python check counts the remaining '+kind+'. Read the code, then trace it on paper.\nplanned = '+b+'\nfinished = '+a+'\nremaining = planned + finished\nprint(remaining)',[
        ['What number does this version print?',String(a+b),'Trace the code as written, even if the formula is wrong.'],
        ['Which arithmetic symbol should replace + to calculate what remains?','-','Remove the finished amount from the planned amount. Use a single operator.'],
        ['What should the corrected program print?',String(b-a),'Subtract finished from planned, then add that result to finished to verify your answer.']
      ],'You traced the bug and tested the correction.')
    ];
  }
  function activities(book,n){
    const row=rows.get(key(book))?.[n-1];
    if(!row||!supported(book.subject))return [];
    return book.subject==='English' ? row.slice(1).map((seed,s)=>dialogue(book,n,s,seed)) : projects(book,n,row);
  }
  const stop = new Set(words("a an the it this that my his her we of do she he i us with into to would should can could will must is am are was were be you for from at there here by on in did what have has as because since so if about our when some one instead they around before between"));
  const similar = [
    'bus minibus ride','say speak tell greet hello','full crowded packed busy room space seats','turn change adjust','quick fast swift',
    'wait stay stand remain pause','give provide offer hand','sister sibling','mother mom mum','father dad','brother sibling',
    'help assist support','find locate seek search look','bring carry take','ask request check','call contact notify inform tell report',
    'save keep preserve reserve protect','clean wash tidy','water irrigate','get buy fetch bring','throw toss collect gather',
    'welcome greet hello','teacher tutor instructor','dry thirsty','repair fix mend','choose select pick','stop pause wait',
    'write note record list','take catch ride board','plan organize arrange schedule prepare','read study learn','garden plants flowers trees',
    'big large huge','small little tiny','missing lost gone','walk go move','kind nice good friendly','sad unhappy','happy glad smiling',
    'speak communicate explain discuss talk','shade shadow','hot warm sunny','cold chilly cool','make create build design construct',
    'loud noisy noise','safe safer safely protect','move carry bring transport','hear listen','tell say ask speak','old previous earlier',
    'team group class pupils students','home house','car vehicle traffic','noisy loud','switch turn','enough empty available free'
  ].map(words);
  const canonical = w => w.length>5?w.replace(/(?:ing|ed|es|s)$/u,''):w.length>3?w.replace(/s$/u,''):w;
  const hasIdea = (tokens,target)=>{
    const relevant=words(target).filter(w=>!stop.has(w));
    return (relevant.length?relevant:words(target)).some(w=>tokens.some(t=>w===t||canonical(t)===canonical(w)||similar.some(group=>group.includes(w)&&group.includes(t))));
  };
  const edits=[
    [/\bI (?:is|are|be)\b/gi,'I am','Use “am” with “I”.'],
    [/\bI has\b/gi,'I have','Use “have” after “I”.'],
    [/\b(we|they|you) (?:is|am)\b/gi,'$1 are','Use “are” with “we”, “they” and “you”.'],
    [/\b(he|she|it|this|that|the bus|my sister|my brother) (?:are|am)\b/gi,'$1 is','Use “is” for one person or thing.'],
    [/\b(he|she|it) have\b/gi,'$1 has','Use “has” after “he”, “she” or “it”.'],
    [/\b(we|you|they) has\b/gi,'$1 have','Use “have” after a plural subject or “you”.'],
    [/\b(should|can|could|must|will) to\s+/gi,'$1 ','After a helping verb like “should”, use a base verb without “to”.'],
    [/\b(should|can|could|must|will) (wait|help|ask|call|walk|say|go|read|speak|tell|take|make|use|do)(?:ing|es|s)\b/gi,'$1 $2','Use the base verb after a helping verb.'],
    [/\b(she|he) go\b/gi,'$1 goes','Use “goes” after “he” or “she” in the simple present.'],
    [/\b(we|they|you) was\b/gi,'$1 were','Use “were” with “we”, “they” and “you”.'],
    [/\b(?:moring|morining|moning)\b/gi,'morning','“Morning” has an n before the i.'],
    [/\b(?:becouse|becase|becuase|bcoz)\b/gi,'because','Write “because” before your reason.'],
    [/\b(?:shoud|shuld)\b/gi,'should','Use “should” to offer advice.'],
    [/\b(?:freind|frend)\b/gi,'friend','In “friend” the i comes before the e.'],
    [/\b([a-z]{2,})\s+\1\b/gi,'$1','Say the repeated word just once.']
  ];
  function inspect(text,step,grade) {
    const fail=(why,corrected=step.answer)=>({accepted:false,corrected,explanation:why});
    if(typeof text!=='string'||!text.trim())return fail('Write or dictate a reply first. You can open the hint for a starting point.','');
    if(text.length>limit)return fail('Keep this turn under '+(limit+1)+' characters. One or two sentences are enough.','');
    if(step.mode==='task'){
      const tidy=x=>x.toLowerCase().trim().replace(/\s+/gu,' ').replace(/^([\d,]+)$/u,v=>/^\d{1,3}(,\d{3})+$/u.test(v)?v.replaceAll(',',''):v);
      const normalize=x=>step.answer.startsWith('=') ? tidy(x).replace(/\s*([=()+*/:-])\s*/gu,'$1') : tidy(x);
      const accepted=normalize(text)===normalize(step.answer);
      return {accepted,corrected:step.answer,explanation:(accepted?'That checks out. ':'Compare the two entries. ')+step.why};
    }
    const reply=text.trim();
    let corrected=reply;
    const reasons=[];
    for(const [pattern,change,why] of edits){
      const next=corrected.replace(pattern,change);
      if(next!==corrected){reasons.push(why);corrected=next}
    }
    corrected=corrected.replace(/\bi\b/g,'I');
    corrected=corrected[0].toUpperCase()+corrected.slice(1);
    if(!/[.!?]$/u.test(corrected))corrected+='.';
    const tokens=words(corrected);
    const letters=tokens.join('');
    if(!/[aeiouy]/i.test(letters)||!tokens.length||/(.)\1{4}/i.test(letters)||tokens.some(w=>/[bcdfghjklmnpqrstvwxyz]{6}/i.test(w))||/[<>\u0000-\u0008\u000e-\u001f]/u.test(text)||new Set(tokens).size===1&&tokens.length>2) {
      return fail('Use English words from the scene. Start with the person or thing, then add an action.','');
    }
    const busQuestion=step.answer==='The bus is full.';
    const noRoom=/\b(?:full|crowded|packed|no (?:more |free |available )?(?:room|seats?|space)|isn['’]t (?:any |enough )?(?:room|space)|can['’]t (?:get on|board|fit))\b/i.test(corrected);
    const opposite=/\b(?:(?:not|isn['’]t) (?:very |too |that )?(?:full|crowded|packed)|(?:is|are|plenty of) (?:some |enough |free )?(?:room|seats?|space)|empty)\b/i.test(corrected);
    const relevant=busQuestion?noRoom:step.targets.every(t=>hasIdea(tokens,t));
    if(step.answer==='She is your sister.'&&/\bmy sister\b/i.test(corrected))return fail('Hana is talking about her family. Use “your” when you speak to Hana about her sister.',corrected.replace(/\bmy sister\b/i,'your sister'));
    if(step.answer==='This is my sister.'&&/\byour sister\b/i.test(corrected))return fail('You are introducing a member of your own family. Use “my” when you speak about her.',corrected.replace(/\byour sister\b/i,'my sister'));
    if(reasons.length&&relevant)return fail(reasons.slice(0,2).join(' '),corrected);
    if(step.mode==='greet'&&!/^(?:good morning|morning|hello|hi|hey)\b/i.test(corrected))return fail('Reply to the greeting. Think about the time of day.');
    if(step.mode!=='greet'){
      if(busQuestion&&(!noRoom||opposite))return fail('Look at the bus doors again. There is no space to get on.');
      if(step.answer.startsWith('We should wait for the next bus')&&(
        /\b(?:board|take|catch|get on) (?:this|the same|the full) (?:bus|one)\b/i.test(corrected)||
        step.mode==='reason'&&(!noRoom||opposite)
      ))return fail('The bus at the stop has no room. Think about the next arrival, then explain why the delay makes sense.');
      if(step.mode==='reason'&&step.line.includes('“because”')&&!tokens.includes('because'))return fail('Use “because” for this turn. Put your decision first and the reason after “because”.');
      if(step.mode==='fact'&&grade<=3){
        const model=words(step.answer);
        const sets=['red green blue purple yellow orange black white pink','morning noon afternoon evening night','monday tuesday wednesday thursday friday saturday sunday','near far','upstairs downstairs','cold hot','dry wet','missing found','ready unready'];
        const conflict=sets.some(group=>{
          const options=group.split(' ');
          return options.some(w=>model.includes(w))&&options.some(w=>tokens.includes(w)&&!model.includes(w)&&tokens[tokens.indexOf(w)-1]!=='not')&&!options.some(w=>model.includes(w)&&tokens.includes(w));
        });
        if(conflict||/\b(?:not|isn['’]t|aren['’]t)\b/i.test(corrected)&&!model.includes('not')&&model.some(w=>!stop.has(w)&&tokens.includes(w)&&['not',"isn't","aren't"].includes(tokens[tokens.indexOf(w)-1]))){
          return fail('Check the detail in the first line. Your sentence describes something different.');
        }
      }
      if(!relevant)return {...fail('I couldn’t match that reply to this scene. '+step.hint),uncertain:true};
      if(step.mode==='reason'&&!/\b(because|since|as|so|therefore|which means|due to)\b/i.test(corrected))return fail('Explain both the action and its reason. Join them with “because” or “so”.');
      const parts=step.mode==='reason'?corrected.split(/\b(?:because|since|as|so|therefore|which means|due to)\b/i):[];
      if(parts.length&&(parts.some(part=>words(part).length<2)))return fail('Give a complete reason as well as your decision.');
      if(tokens.length<(grade<=3?2:3))return fail('Make a short sentence. '+step.hint);
      if(grade>3&&step.mode==='action'&&!tokens.some(t=>/^(can|should|could|let's|will|might|would|must|try|need|suggest|recommend|let|ought|shall|please)$/i.test(t)))return {...fail('Make a suggestion. '+step.hint),uncertain:true};
      if(step.mode==='fact'&&tokens.length>1&&tokens.every(t=>stop.has(t)||['yes','no'].includes(t)))return fail('Tell your partner one detail from this scene.');
      if(grade>3&&!tokens.some(w=>stop.has(w)||/s$|ed$|ing$|'s$|n't$/i.test(w)))return {...fail('Use a subject and a verb to turn these words into a sentence.'),uncertain:true};
    }
    return {accepted:true,corrected,explanation:(reply!==corrected?'Notice the capital letter and the punctuation in print. ':'')+step.why};
  }
  // The optional school service can review paraphrases, but cannot execute
  // code, change the lesson, or accept structurally invalid input.
  async function assess(text,step,book,remote,signal) {
    const local=inspect(text,step,book.grade);
    if(!remote||step.mode==='task'||(!local.accepted&&!local.uncertain))return local;
    const fallback=reason=>({...local,explanation:reason+' Your built-in coach is available. '+local.explanation});
    if(!navigator.onLine||!window.NewayAPI?.enabled||typeof window.NewayAPI?.coach!=='function')return fallback('Online review is unavailable.');
    let timer;
    try{
      const reply=await Promise.race([
        window.NewayAPI.coach({sentence:text,task:step.setup+' '+step.line,grade:book.grade,subject:'English',locale:'en',signal}),
        new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('timeout')),7500)})
      ]);
      const validString=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max&&!/[<>\u0000-\u001f]/u.test(s);
      if(!reply||typeof reply!=='object'||Array.isArray(reply)||typeof reply.accepted!=='boolean'||
        !validString(reply.corrected,1200)||!validString(reply.explanation,650)||
        !Object.keys(reply).every(k=>['accepted','explanation','corrected'].includes(k)))return fallback('The online response was incomplete.');
      return {accepted:reply.accepted,corrected:reply.corrected,explanation:reply.explanation};
    }catch(error){
      return fallback(error?.status===429||error?.code===429||/429|rate limit|busy/i.test(error?.message||"")?'The online coach is busy.':'Online review did not finish.');
    }finally{clearTimeout(timer)}
  }

  function node(tag,cls,text){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!=null)el.textContent=text;
    return el;
  }
  function actionButton(cls,text,fn){
    const el=node('button',cls,text);
    el.type='button';el.onclick=fn;
    return el;
  }
  function portrait(name){
    // Static, original editorial portraits. The name is selected only from
    // the fixed class list. None of the learner's response enters this SVG.
    const i=names.indexOf(name),long=i%2===0;
    const skin=['#9b593c','#864c36','#ad6946','#7b422e','#8e5035','#9e5739'][i];
    const cloth=['#31507b','#275c67','#5e4c84','#325677','#794966','#296752'][i];
    const shade=['#f2d2b5','#cbe6eb','#efdbc9','#d6e3ed','#f8dac8','#d3e6e1'][i];
    const out=node('div','d16-portrait');
    out.setAttribute('aria-hidden','true');
    out.innerHTML=`<svg viewBox="0 0 140 150" width="140" height="150" focusable="false">
      <path fill="${shade}" d="M0 0h140v150H0z"/>
      <circle cx="72" cy="67" r="54" fill="#fff" opacity=".29"/>
      ${long?'<path fill="#27191b" d="M37 47C36 21 52 12 72 12c25 0 35 19 34 40 0 28 16 40 8 60l-78 5c-14-28 1-39 1-70"/>':''}
      <path d="M3 150c4-33 24-33 49-44l18-6 18 6c23 10 43 13 49 44" fill="${cloth}"/>
      <path fill="${skin}" d="M55 75v30l15 19 15-19V75z"/>
      <path d="M54 88q16 18 31 3V75l-30-2z" fill="#311e21" opacity=".35"/>
      <path d="M48 101l22 18 21-18-4 49H54z" fill="#f5f6f7"/>
      <path d="M53 98l17 21-14 7-9-21zM87 98l-17 21 13 7 10-21z" fill="#dce4ef"/>
      <path d="M46 104l23 46H43l-9-19 8-4-7-9zM94 104l-23 46h26l9-19-8-4 7-9z" fill="${cloth}"/>
      <path d="M42 109l21 41m35-41-21 41" fill="none" stroke="#fff" opacity=".3" stroke-width="2"/>
      <path fill="${skin}" d="M43 55q-10-6-6 7t9 10M96 55q10-6 6 7t-9 10"/>
      <path d="M40 52C38 22 54 14 70 14c19 0 33 12 29 40l-4 19Q83 96 70 96T45 76Z" fill="${skin}"/>
      <path fill="#572c27" opacity=".29" d="M46 34q-3 32 9 47 8 11 20 14-12 5-29-17l-5-27z"/>
      <path d="M41 56C34 27 45 12 69 10c22 0 37 14 30 46l-6-14Q85 28 68 30T47 42Z" fill="#211618"/>
      ${long?'<path fill="#29191a" d="M40 51C36 22 53 8 75 11c19 1 28 16 25 41-9-1-21-7-30-23Q59 44 40 51"/><path d="M70 17Q62 31 49 38M76 17q9 13 17 18" stroke="#44302b" fill="none" stroke-width="2"/>':'<path d="M41 43Q39 19 57 18Q72 5 87 19Q99 23 97 40" stroke="#261a19" fill="none" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 5"/>'}
      <path d="M49 51q6-4 15-1m11 0q8-3 15 1" fill="none" stroke="#39221e" stroke-width="2.5" stroke-linecap="round"/>
      <g fill="#f5dfd3"><path d="M50 57q6-5 13 0-6 4-13 0M76 57q7-5 13 0-6 4-13 0"/></g>
      <g fill="#261b1b"><circle cx="57" cy="56.4" r="2.5"/><circle cx="82" cy="56.4" r="2.5"/></g>
      <path d="M49 57q6-5 14 0m13 0q8-5 14 0" stroke="#321f21" stroke-width="1.1" fill="none"/>
      <path d="M69 56l-4 12q4 3 9 0" stroke="#562727" stroke-width="1.5" opacity=".7" fill="none"/>
      <path d="M58 76q12 3 23 0-10 10-23 0" fill="#a74843"/>
      <path d="M58 76q12 4 23 0" stroke="#542124" fill="none" stroke-width="1.4" stroke-linecap="round"/>
      ${i===2||i===5?'<path d="M46 53h19v5a9 8 0 0 1-18 0zm28 0h19v5a9 8 0 0 1-18 0Zm-9 3q5-2 9 0" fill="none" stroke="#322c36" stroke-width="1.8"/>':''}
    </svg>`;
    return out;
  }
  const memory = new Map();
  function stateKey(book,n){
    const owner=window.NewayVault?.progressId?.()||'guest';
    return 'neway-conversations-v1:'+owner+':'+book.id+':'+n;
  }
  const historyFor=(book,n)=>{
    const id=stateKey(book,n);
    let value;
    try{value=JSON.parse(localStorage.getItem(id))}catch{}
    value=memory.get(id)||value;
    return {
      current:Number.isInteger(value?.current)&&value.current>=0&&value.current<3?value.current:0,
      turns:[0,1,2].map(i=>Number.isInteger(value?.turns?.[i])&&value.turns[i]>=0&&value.turns[i]<3?value.turns[i]:0),
      done:Number.isInteger(value?.done)&&value.done>=0&&value.done<=511?value.done:0
    };
  };
  const completed=(book,n)=>historyFor(book,n).done.toString(2).replaceAll('0','').length;
  function mount(host,book,n,opts={}){
    const stories=activities(book,n),english=book.subject==='English';
    if(!stories.length)return ()=>{};
    const wrapper=node('section','dialogue16');
    host.replaceChildren(wrapper);
    let generation=0, mic, request, remote=false;
    // Unsaved text stays in this open unit only. Never persist a student's draft.
    const drafts=new Map();
    let state=historyFor(book,n);
    if(Number.isInteger(opts.start)&&opts.start>=0&&opts.start<9){
      state.current=Math.floor(opts.start/3);state.turns[state.current]=opts.start%3;
    }
    let persistence=true;
    const save=()=>{
      const id=stateKey(book,n);
      memory.set(id,state);
      try{localStorage.setItem(id,JSON.stringify(state))}catch{persistence=false}
    };
    const links=(section,n)=>{
      const link=node('a','d16-link',section);
      link.href=(opts.inStudy?'../':'')+'games.html#unit/'+book.id+'/'+n;
      return link;
    };
    const reveal=el=>{
      requestAnimationFrame(()=>{
        if(!el.isConnected)return;
        const b=el.getBoundingClientRect();
        if(b.bottom>innerHeight-108||b.top<80)el.scrollIntoView({behavior:'instant',block:'center'});
      });
    };
    const activate=(s,t)=>{
      state.current=s;
      if(t!=null)state.turns[s]=t;
      save();render(true);
    };
    function render(focus){
      generation++;
      request?.abort();request=null;mic?.cancel();mic=null;
      wrapper.replaceChildren();
      const current=generation, s=state.current,t=state.turns[s];
      const story=stories[s], step=story.turns[t],id=3*s+t;
      const alive=()=>wrapper.isConnected&&current===generation;
      opts.onSelect?.(id,step,story.title);
      const head=node('header','d16-head');
      const labels=node('div');
      labels.append(node('div','d16-sub','Grade '+book.grade+' · '+(english?'English':'ICT')+' · Unit '+n),node(opts.inStudy?'h2':'h1','d16-unit',topic(book,n)));
      const status=node('span','d16-status');
      const update=()=>{
        status.textContent=state.done===511?'✓ Unit mastered':completed(book,n)+' of 9 '+(english?'turns':'checks');
        status.classList.toggle('mastered',state.done===511);
      };
      update();head.append(labels,status);wrapper.append(head);
      const list=node('div','d16-stories');
      list.setAttribute('role','group');list.setAttribute('aria-label',english?'Choose a story':'Choose a project');
      const mark=(el,i)=>{
        const done=(state.done>>(i*3)&7)===7;
        el.querySelector('small').textContent=(english?'Story ':'Task ')+(i+1)+(done?' · Complete':state.turns[i]?' · Resume':'');
      };
      stories.forEach((item,i)=>{
        const choose=actionButton('d16-story','',()=>{if(i!==s)activate(i)});
        choose.dataset.story=String(i);
        choose.setAttribute('aria-pressed',String(i===s));
        choose.append(node('small'),node('span','',item.title));
        mark(choose,i);list.append(choose);
      });
      wrapper.append(list);
      const card=node('article','d16-card');
      const heading=node('div','d16-row');
      const title=node(opts.inStudy?'h3':'h2','d16-title',story.title);
      title.tabIndex=-1;
      heading.append(title,node('span','d16-step',(english?'Turn ':'Step ')+(t+1)+' / 3'));
      card.append(heading);
      const scene=node('div','d16-scene');
      const body=node('div','d16-line');
      if(english){
        const speaker=node('div','d16-speaker');
        speaker.append(portrait(story.name),node('strong','',story.name));
        scene.append(speaker);
      }else scene.classList.add('practical');
      body.append(node(english?'p':'pre','d16-setup',step.setup),node('p','d16-question',english?'“'+step.line+'”':step.line));
      const help=node('details','d16-hint');
      help.append(node('summary','',english?'Hint & sentence starter':'Show a hint'),node('p','',step.hint));
      body.append(help);scene.append(body);card.append(scene);
      const form=node('form','d16-form');
      const label=node('label','d16-label',english?'Your reply':'Your answer');
      const field=node('textarea','d16-reply');
      field.value=drafts.get(id)||'';
      field.id='d16-reply';label.htmlFor=field.id;
      field.rows=english?2:1;field.lang='en';field.maxLength=limit;
      field.spellcheck=english;
      field.placeholder=english?'Write or dictate one short sentence.':'Enter the requested value or answer.';
      const row=node('div','d16-row');
      const send=node('button','d16-primary',english?'Check reply':'Check answer');send.type='submit';
      const dictate=node('div','d16-mic');
      if(english&&window.NewayMic?.attach){
        const speak=actionButton('d16-talk','Speak',null);
        speak.innerHTML='<svg width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M4 10v1a8 8 0 0 0 16 0v-1M12 19v4M8 23h8"/></svg>Speak';
        dictate.append(speak);
        mic=window.NewayMic.attach(dictate,field,()=>({lang:'en',subject:'English'}),{button:speak,blocked:()=>field.readOnly});
      }
      row.append(dictate,send);
      const feedback=node('div','d16-feedback');feedback.hidden=true;
      feedback.setAttribute('role','status');
      const next=node('div','d16-next');next.hidden=true;
      form.append(label,field,row);
      if(english){
        const online=node('label','d16-online');
        const setting=node('input');
        online.hidden=!window.NewayAPI?.enabled;
        setting.type='checkbox';setting.setAttribute('role','switch');setting.checked=remote&&!!window.NewayAPI?.enabled;
        setting.setAttribute('aria-label','Use school feedback server');
        setting.onchange=()=>{remote=setting.checked&&!!window.NewayAPI?.enabled};
        online.append(setting,node('span','','Use school feedback server. Sends this prompt and your reply for review. Leave personal details out.'));
        form.append(online);
      }
      card.append(form,feedback,next);wrapper.append(card);
      const foot=node('div','d16-foot');
      const reset=actionButton('d16-link',english?'Restart story':'Restart task',()=>activate(s,0));
      if(t===0)reset.hidden=true;
      foot.append(reset);
      if(opts.inStudy)foot.append(links('Open in Story Lab ↗',n));
      foot.append(node('span','',english?'Built-in phrase coaching · Other replies may also work.':'Try in your own document or on paper. Answers are checked as text.'));
      wrapper.append(foot);
      if(!persistence)wrapper.append(node('p','d16-warning','Progress is available only until this page closes.'));
      field.oninput=()=>{if(!field.readOnly){drafts.set(id,field.value);feedback.hidden=true;field.removeAttribute('aria-invalid')}};
      field.onkeydown=event=>{
        if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){
          event.preventDefault();if(!send.disabled)form.requestSubmit();
        }
      };
      let busy=false;
      form.onsubmit=async event=>{
        event.preventDefault();if(!alive()||busy)return;
        busy=true;send.disabled=true;field.readOnly=true;mic?.cancel();
        const text=field.value;
        feedback.hidden=false;feedback.className='d16-feedback checking';feedback.textContent=english?'Thinking…':'Checking…';
        feedback.setAttribute('aria-busy','true');
        let result;
        try{
          request=new AbortController();
          [result]=await Promise.all([assess(text,step,book,remote,request.signal),new Promise(r=>setTimeout(r,english?330:175))]);
        }catch{
          result={accepted:false,corrected:'',explanation:'This check could not finish. Keep your answer and try again.'};
        }
        if(!alive())return;
        request.abort();request=null;
        feedback.replaceChildren();feedback.setAttribute('aria-busy','false');
        feedback.className='d16-feedback '+(result.accepted?'passed':'revise');
        field.setAttribute('aria-invalid',String(!result.accepted));
        feedback.append(node('strong','',result.accepted?'✓ '+(english?'That works.':'Verified.'):'Let’s revise this.'));
        if(result.corrected){
          const compare=node('div','d16-compare');
          for(const [title,value] of [[english?'You wrote':'Your entry',text],[english?'Natural version':'Check against',result.corrected]]){
            const cell=node('div');cell.append(node('small','',title),node('p','',value));compare.append(cell);
          }
          feedback.append(compare);
        }
        feedback.append(node('p','',result.explanation));
        if(!result.accepted){
          busy=false;send.disabled=false;field.readOnly=false;
          const retry=actionButton('d16-link','Edit my answer',()=>{field.focus();field.select();reveal(field)});
          feedback.append(retry);reveal(feedback);return;
        }
        drafts.delete(id);
        const fresh=!(state.done&(1<<id));
        state.done|=1<<id;
        const mastered=state.done===511, finished=t===2;
        // Preserve partial work and skip finished stories when the learner
        // switches between paths. A saved turn may also be a direct deep link.
        let nextStory=s, nextTurn=finished?0:t+1;
        state.turns[s]=nextTurn;
        if(finished&&!mastered){
          const firstOpen=[1,2,3].map(offset=>(s+offset)%3).find(i=>(state.done>>(3*i)&7)!==7);
          nextStory=firstOpen;
          const resume=state.turns[nextStory], mask=state.done>>(3*nextStory)&7;
          nextTurn=mask&(1<<resume)?[0,1,2].find(i=>!(mask&(1<<i))):resume;
          state.turns[nextStory]=nextTurn;
        }
        state.current=nextStory;
        save();mark(list.children[s],s);update();
        opts.onComplete?.(id,fresh);
        const moreUnits=!!topic(book,n+1);
        const href='games.html#unit/'+book.id+'/'+(mastered&&moreUnits?n+1:n);
        if(fresh)window.dispatchEvent(new CustomEvent('neway:study-progress',{detail:{
          bookId:book.id,grade:book.grade,subject:book.subject,unitNumber:n,
          activity:story.title,turn:t+1,id:book.id+'-u'+n+'-dialogue-'+id,mastered,href,title:topic(book,n)
        }}));
        next.hidden=false;
        const copy=node('div');
        copy.append(node('small','',mastered?'✓ Unit mastered':'Up next'),node('strong','',mastered&&finished&&moreUnits?topic(book,n+1):t<2?(english?'A reply from '+story.name:'Step '+(t+2)):stories[nextStory].title));
        if(t===2)copy.append(node('p','',story.closing));
        next.append(copy);
        if(mastered&&finished&&moreUnits)next.append(links('Next unit →',n+1));
        else next.append(actionButton('d16-primary',t<2?'Continue →':mastered?'Replay':nextTurn?'Resume →':'Start →',()=>activate(nextStory,nextTurn)));
        if(!persistence)next.append(node('p','d16-warning','This browser could not save your progress.'));
        reveal(next);
      };
      if(focus){title.focus({preventScroll:true});reveal(title)}
    }
    const resetOwner=()=>{drafts.clear();state=historyFor(book,n);remote=false;render(false)};
    const serviceReady=()=>{const row=wrapper.querySelector('.d16-online');if(row)row.hidden=!window.NewayAPI?.enabled};
    window.addEventListener('neway:school-ready',serviceReady);
    window.addEventListener('offline',serviceReady);
    window.addEventListener('neway-vault-change',resetOwner);
    render(false);
    return ()=>{generation++;request?.abort();mic?.cancel();window.removeEventListener('neway-vault-change',resetOwner);window.removeEventListener('neway:school-ready',serviceReady);window.removeEventListener('offline',serviceReady);wrapper.remove()};
  }
  window.NewayDialogue=Object.freeze({mount,activities,topic,supported,completed});
})();
