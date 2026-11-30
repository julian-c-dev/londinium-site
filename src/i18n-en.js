// English versions of the HTML text (keys = data-i18n in index.html).
export const EN_HTML = {
  docTitle: 'Londinium — the city six metres beneath London',
  docDesc: 'The story of Roman London in twelve chapters: where it was, how it was born, burned, grew, was walled in and disappeared — and what is left today.',
  navLabel: 'Chapters',
  hudYear: 'Year',

  heroStreet: '2026 · today’s street level',
  heroKicker: 'A story in twelve chapters · AD 43 – 450',
  heroSub: 'This is how it looked from the far bank of the Thames around AD 150. Today it lies some six metres beneath the City of London. It was born as a port, burned, became a provincial capital, shut itself behind a wall and vanished. This is its story.',
  heroBuried: 'Nineteen centuries of earth later…',
  scrollCue: 'Scroll down. Literally.',
  depthUnit: 'm below the street',
  strataCaveat: 'Approximate depths: depending on the spot, the Roman level lies 3 to 8 m below today’s City streets.',

  ch1meta: 'Chapter I · AD 43',
  ch1title: 'A place without a city',
  ch1lede: 'Before Rome there was no London. There was a river, two gravel hills and a tide.',
  geoAria: 'Map zooming from the Roman Empire to the site of Londinium',
  siteAria: 'Map of the site of Londinium before the city',
  geo0: `<p class="step-k">The Empire · AD 43</p>
      <p>Emperor Claudius needs a victory. He sends four legions and auxiliary troops — some <strong>40,000 men</strong> — to an island at the edge of the known world.</p>
      <div class="stat-row"><div class="stat"><b>≈ 40,000</b><span>soldiers in the invasion</span></div><div class="stat"><b>1,400 km</b><span>from Rome to the Channel, as the crow flies</span></div></div>`,
  geo1: `<p class="step-k">Britannia</p>
      <p>The island is not empty: it has kingdoms with their own capitals. The richest, <strong>Camulodunum</strong> (Colchester), becomes the first Roman capital. Where London stands today, there is no town at all.</p>`,
  geo2: `<p class="step-k">The Thames</p>
      <p>The river is a highway into the interior. When the town was founded, the tide reached Westminster, so seagoing ships could ride it upstream. And this is the furthest point east where the valley narrows enough to build a bridge.</p>
      <p class="aside">Centuries later the river level fell and the tidal head retreated eastwards: Londinium’s quays could no longer take large ships. Another reason for its decline.</p>`,
  geo3: `<p class="step-k">The exact spot</p>
      <p>Two hills of dry gravel — <strong>Cornhill</strong> and <strong>Ludgate Hill</strong> — a stream between them, the <strong>Walbrook</strong>, and opposite, sandy islands among the marshes. Firm ground on both banks: the perfect place for a bridge and a port.</p>
      <p class="aside">The Roman Thames was some 100 m wider and shallower than today’s; the north bank lay inland of the modern riverside. On the south bank, two gravel islands covered <strong>32 ha</strong>: almost as much as a small Roman town.</p>`,
  geo4: `<p class="step-k">What it was not</p>
      <ul class="nots">
        <li><s>An earlier Celtic settlement</s> — there is no trace of a significant community beneath the City before Rome.</li>
        <li><s>A legionary fortress</s> — there are ditches from a Claudian-era camp and the debate is still open, but most historians see a civilian, commercial foundation.</li>
        <li><b>It was a crossing:</b> of river and roads, born for trade.</li>
      </ul>`,

  ch2meta: 'Chapter II · c. AD 47 – 60',
  ch2title: 'A bridge, a port, a street',
  ch2lede: 'Londinium was not founded by decree. It grew because it was a good place to do business.',
  dragHint: 'Drag to rotate',
  city0: `<p class="step-k">AD 43 · The landscape</p>
      <p>This is what the place looked like: the Thames, broad and slow, marshes to the south, two hills to the north divided by the Walbrook stream. No houses, no roads.</p>`,
  city1: `<p class="step-k">c. AD 47 – 50 · Foundation</p>
      <p>The first timber drains of the main street were cut in the winter of <strong>AD 47–48</strong>: we know from the tree rings. The river is crossed by <strong>ferry</strong>: the first permanent bridge will not come until 85–90. On top of Cornhill a large gravelled <strong>market square</strong> is laid out, and long timber-and-clay houses with a shop at the front line the streets. West of the Walbrook there are still British-style <strong>roundhouses</strong>.</p>
      <div class="stat-row"><div class="stat"><b>AD 47</b><span>oldest dated timber (dendrochronology)</span></div></div>
      <p class="aside">The first Roman crossing was perhaps a mile to the west, towards Westminster; within a few years the roads were diverted to the new bridge. Huge numbers of coins have been found in the riverbed beside it: perhaps offerings to the river, a custom older than Rome.</p>`,
  city2: `<p class="step-k">AD 57 · The first word</p>
      <p>Between 2010 and 2014, beneath Bloomberg’s headquarters, more than <strong>400 writing tablets</strong> turned up, preserved in the wet mud of the Walbrook. One is dated <strong>8 January AD 57</strong>. Another bears the address <em>“Londinio”</em>: the earliest written mention of London.</p>
      <blockquote>“It did not rank as a colony, but was a place much frequented by a multitude of merchants and goods.”<cite>Tacitus, Annals XIV, 33</cite></blockquote>`,
  city3: `<p class="step-k">AD 60 / 61 · Fire</p>
      <h3>Boudica</h3>
      <p>The queen of the Iceni rises up after being humiliated by Roman officials. She destroys Camulodunum, then Londinium, then Verulamium. The governor decides not to defend the town: he leaves it to its fate.</p>
      <div class="stat-row"><div class="stat"><b>3</b><span>towns destroyed</span></div><div class="stat"><b>70,000</b><span>dead according to Tacitus<br>(probably an exaggeration)</span></div></div>`,
  city4: `<p class="step-k">The red layer</p>
      <p>The fire baked the clay of the walls red. That band of burnt earth — the <strong>Boudican destruction horizon</strong> — appears in excavations all over the City, with debris up to <strong>1 m thick</strong>, and gives archaeologists a fixed date. Only a few British-style roundhouses in the western suburb escaped.</p>
      <div class="myth-inline"><span class="tag">Myth</span> “The final battle was at King’s Cross, and Boudica is buried under platform 9 (or 10).” <b>False:</b> the legend comes from the medieval village there being called Battle Bridge. Tacitus places the battle in a narrow defile backed by a forest, and we do not know where she died or where she is buried.</div>`,
  cityFort: `<p class="step-k">AD 61 – c. 70 · The army takes over</p>
      <p>On the ashes, at the top of Cornhill, an <strong>emergency fort</strong> of some 15,000 m² goes up, with earth banks and a double 3 m ditch. It controls the bridge and the river while soldiers rebuild streets, a new quay and even a water-lifting machine. Within ten years it is no longer needed.</p>
      <p class="aside">Excavated at Plantation Place.</p>`,
  city5: `<p class="step-k">c. AD 70 – 125 · Capital</p>
      <h3>The city is rebuilt on a grand scale</h3>
      <p>After the revolt, Londinium is rebuilt on a street grid and becomes the seat of government: a palace, baths, a port and, around 85–90, the first stable timber <strong>bridge</strong>. Shops cluster along the main streets and around the forum; homes, in residential districts. A modest <strong>first forum</strong> (70s–80s, about 100 × 50 m) is enlarged between 90 and 120 into a square of <strong>168 × 167 m</strong>, with a three-storey basilica.</p>
      <div class="compare" data-compare="length">
        <p class="compare-t">Length, in metres</p>
        <div class="bar" style="--v:167"><span>Basilica of Londinium</span><b>≈ 167</b></div>
        <div class="bar alt" style="--v:158"><span>St Paul’s Cathedral (today)</span><b>158</b></div>
        <div class="bar alt" style="--v:105"><span>Football pitch</span><b>105</b></div>
      </div>
      <p class="aside">The largest Roman building north of the Alps.</p>`,
  city6: `<p class="step-k">c. AD 100 – 120 · Shows and soldiers</p>
      <p>A timber <strong>amphitheatre</strong> (c. 70), rebuilt in stone some 30 years later, with coloured plaster and Egyptian marble, for up to <strong>7,000 spectators</strong>. A trapdoor released bulls, bears and wolves into the arena; gladiators were rare. To the north-west, a 5 ha <strong>fort</strong> for some 1,000 soldiers of the governor’s guard. The amphitheatre was forgotten for 1,600 years: it reappeared in 1988, during building work for the Guildhall Art Gallery.</p>
      <div class="compare" data-compare="pop">
        <p class="compare-t">People living in the City</p>
        <div class="bar" style="--v:60000;--max:60000"><span>Londinium, c. AD 100–140 (high estimate)</span><b>≈ 60,000</b></div>
        <div class="bar" style="--v:25000;--max:60000"><span>Londinium (low estimate, Museum of London)</span><b>&gt; 25,000</b></div>
        <div class="bar alt" style="--v:8583;--max:60000"><span>City of London, 2021 census</span><b>8,583</b></div>
      </div>
      <div class="compare">
        <p class="compare-t">Area, in km²</p>
        <div class="bar" style="--v:2.9;--max:2.9"><span>City of London today</span><b>2.9</b></div>
        <div class="bar" style="--v:1.42;--max:2.9"><span>Hyde Park</span><b>1.42</b></div>
        <div class="bar" style="--v:1.4;--max:2.9"><span>Londinium</span><b>≈ 1.4</b></div>
      </div>`,

  cityHadrian: `<p class="step-k">AD 122 · An imperial visit… and another fire</p>
      <h3>Hadrian in Londinium</h3>
      <p>Emperor Hadrian visits the city in 122, on his way to his wall in the north. Soon afterwards a great fire — or several — sweeps through whole districts north of the river. No written source mentions it: it is given away by <strong>burnt stocks of unsold pottery</strong> in shops and warehouses at Regis House and Bucklersbury, dated around 120–125. The city rises again.</p>
      <div class="stat-row"><div class="stat"><b>Bronze head</b><span>A portrait of Hadrian was found in the Thames. It is now in the British Museum.</span></div></div>`,

  ch5meta: 'Chapter V · 1st – 2nd century AD',
  ch5title: 'All roads lead from here',
  ch5lede: 'We pull the camera back: the bridge makes Londinium the hub of Britannia.',
  roadsAria: 'Map of the Roman roads of Britannia radiating from Londinium',
  roads0: `<p class="step-k">A star-shaped network</p>
      <p>From the bridge, roads fan out to the Channel ports, the legions of the north and the towns of the west. Some <strong>3,200 km</strong> of main roads were built in Britannia.</p>
      <div class="stat-row"><div class="stat"><b>7 of 15</b><span>routes in the Antonine Itinerary (2nd–3rd c.) begin or end in Londinium</span></div></div>`,
  roads1: `<p class="step-k">Straight and lasting</p>
      <p>Many still lie under the tarmac: the A2, A5 and A10 still follow the Roman line. Hover over a road or the table.</p>
      <div class="compare">
        <p class="compare-t">Width, in metres</p>
        <div class="bar" style="--v:20;--max:20"><span>Main road (max.)</span><b>12–20</b></div>
        <div class="bar" style="--v:10;--max:20"><span>Londinium high street</span><b>9–10</b></div>
        <div class="bar" style="--v:5;--max:20"><span>Side street</span><b>≈ 5</b></div>
        <div class="bar alt" style="--v:3.65;--max:20"><span>Modern motorway lane</span><b>3.65</b></div>
      </div>
      <p class="aside">To cross the marshes, the road was laid on one to three layers of oak logs.</p>`,
  roads2k: 'How long did it take?',
  roadsHead: '<th>Road</th><th>To</th><th>Today</th><th class="num">km</th><th class="num">On foot<br><small>30 km/day</small></th><th class="num">Courier<br><small>≈ 75 km/day</small></th>',
  roads2aside: 'Distances measured in code along the approximate route; speeds are indicative.',

  ch6meta: 'Chapter VI · 1st – 3rd century AD',
  ch6title: 'The port at the end of the world',
  ch6lede: 'From the Mediterranean to the Thames: what arrived at Londinium’s timber quays tells us who lived there.',
  tradeAria: 'Map of the trade route of the selected product',
  portFacts: `<div class="stat"><b>AD 49–52</b><span>The port is built. After Boudica it is extended on both banks with oak quays that reclaim land from the river. Only <strong>two large warehouses</strong> are known: a trading city, not a supply depot.</span></div>
    <div class="stat"><b>1962</b><span>On 6 September a 2nd-century Roman ship is found in the Thames at Blackfriars, sunk with its cargo: Kentish ragstone. Building material by river (<i>Blackfriars 1</i>).</span></div>
    <div class="stat"><b>Oyster shells, amphorae, pottery</b><span>Imports tell us what the city ate and drank: Spanish olive oil, Gaulish and Italian wine, fish sauces.</span></div>
    <div class="stat"><b>And Britain exported…</b><span>Hunting dogs, slaves, oysters and metal ingots, above all lead from the imperial mines in the Mendips.</span></div>`,

  ch7meta: 'Chapter VII · c. AD 190 – 225',
  ch7title: 'Walled in',
  ch7lede: 'More than a century after Boudica, Londinium surrounds itself with stone. It is built course by course; scroll down to watch.',
  wallSteps: `<p data-w="0"><b>1 · Trench and ditch.</b> A foundation trench is dug and, outside it, a V-shaped ditch.</p>
        <p data-w="1"><b>2 · Foundation.</b> Rammed clay and flint: a base about 3 m wide.</p>
        <p data-w="2"><b>3 · Kentish ragstone wall.</b> Faces of squared ragstone around a core of rubble and mortar.</p>
        <p data-w="3"><b>4 · Tile courses.</b> Every few courses, a band of red tiles to level and bond the wall.</p>
        <p data-w="4"><b>5 · Top.</b> About 6 m high, with a wall-walk and parapet. The figures are 1.69 and 1.58 m tall: the average height of a man and a woman in Londinium (in the UK today, ≈ 1.75 and 1.62 m).</p>`,
  wallAria: 'Line of the wall and its gates',
  wallStats: `<div class="stat"><b>≈ 5 km</b><span>in total: 3.2 km landward plus the riverside wall (c. 255–300). 2.7 m thick at the base and 20 to 30 years in the building</span></div>
    <div class="stat"><b>134 ha</b><span>enclosed: almost half of today’s City</span></div>
    <div class="stat"><b>≈ 86,000 t</b><span>of Kentish ragstone from the Maidstone quarries, shipped by barge down the Medway</span></div>
    <div class="stat"><b>4 + 2</b><span>4 main gates (Ludgate, Newgate, Bishopsgate, Aldgate) and 2 from the old fort, such as Cripplegate. Aldersgate came later. All the names are medieval</span></div>`,
  wallNote: '<span class="tag">Myth</span> “The wall was built to stop Boudica.” <b>False:</b> it went up 130 to 160 years later. Why then? Nobody knows: some link it to the Pictish invasion of the 180s; others to Clodius Albinus, the governor of Britain who tried to become emperor in the 190s. It survived 1,600 years and still marks the edge of the City.',

  ch8meta: 'Chapter VIII · c. AD 240',
  ch8title: 'A god in the dark',
  ch8lede: 'On the banks of the Walbrook, a small half-sunken temple for a secret cult from the East.',
  mithrasView: 'Temple view',
  mithrasRuin: 'As found',
  mithrasRecon: 'Reconstruction',
  mith0: `<p class="step-k">The building</p>
      <p>A long hall of about <strong>18 × 8 m</strong>, with two rows of seven columns and an apse at the end. You entered by going down steps: the cult of Mithras imitated a cave.</p>`,
  mith1: `<p class="step-k">The cult</p>
      <p>Men only, with seven grades of initiation. It attracted soldiers, officials and merchants. The marble head of Mithras in his Phrygian cap was found in the temple; it is now in the London Museum. In the 4th century the temple was rededicated, probably to Bacchus.</p>`,
  mith2: `<p class="step-k">September 1954</p>
      <p>W. F. Grimes uncovers it in the last days of the dig. The news brings queues of tens of thousands within days. The temple is taken apart and rebuilt — badly — somewhere else.</p>`,
  mith3: `<p class="step-k">2017 · Back home</p>
      <p>It is returned to its original site, <strong>7 m below the street</strong>, in the basement of Bloomberg’s headquarters. To visit the London Mithraeum today you have to go down, just as 1,800 years ago.</p>
`,
  mith4: `<p class="step-k">Gods from across the Empire</p>
      <h3>A city of many gods</h3>
      <ul class="gods">
        <li><b>Mithras</b><span>Persia, via the army. Temple on the Walbrook, c. 240.</span></li>
        <li><b>Isis</b><span>Egypt, protector of sailors. A 3rd-century altar records that the governor Marcus Martiannius Pulcher rebuilt her temple, which had collapsed through age; a graffito on a 1st-century flagon shows it existed long before.</span></li>
        <li><b>Mars</b><span>At Tabard Square (Southwark), two Romano-Celtic temples; one perhaps to Mars Camulus, merged with a god from Gaul. A slab to Mars names the <em>Londiniensi</em>: the earliest known mention of “the Londoners”.</span></li>
        <li><b>Jupiter</b><span>His temple was renovated in the 2nd century.</span></li>
        <li><b>Christ</b><span>In 314 a bishop of London (Restitutus or Adelphius: the text is damaged) attends the Council of Arles.</span></li>
      </ul>`,

  ch9meta: 'Chapter IX · 2nd – 4th century AD',
  ch9title: 'Tesserae',
  ch9lede: 'Wealthy homes were floored with thousands of little stones. Watch a Roman floor being laid, piece by piece.',
  tesserae: 'tesserae',
  mosaicSide: `<p class="mosaic-cap">A design generated in code, inspired by the geometric floors of Londinium (guilloche braid, central rosette). It does not reproduce any particular mosaic.</p>
      <ul class="finds">
        <li><b>1869 · Bucklersbury</b><span>Building Queen Victoria Street uncovers a mosaic; thousands of Londoners queue to see it. Today: London Museum.</span></li>
        <li><b>1848 · Billingsgate</b><span>A riverside house whose private baths were used until the mid-5th century. Still in situ on Lower Thames Street.</span></li>
        <li><b>2022 · Liberty of Southwark</b><span>The largest mosaics found in London for 50 years, from the dining room of a grand house.</span></li>
      </ul>`,

  ch10meta: 'Chapter X · c. AD 250 – 450',
  ch10title: 'How a city fades away',
  ch10lede: 'There was no last day. There were two centuries of growing smaller.',
  dec0: `<p class="step-k">c. AD 255 – 300 · A wall on the river</p>
      <p>The riverfront is closed off too, against Saxon pirates: a riverside wall, partly thrown up in haste in Carausius’s time, completes the circuit. The city turns inward. There are fewer houses, but some are larger and more luxurious.</p>`,
  dec1: `<p class="step-k">AD 286 – 296 · Emperors of their own</p>
      <p>The admiral Carausius declares himself emperor in Britain and mints coins in Londinium. His treasurer Allectus murders and replaces him. In 296, as Constantius Chlorus invades, Allectus’s Frankish mercenaries <strong>sack the city</strong> until the Roman fleet stops them on the Thames. A gold medallion minted at Trier — the earliest picture of London — shows the city kneeling at its gates (<em>LON</em>) to welcome its liberator. Tree rings date the foundations of a great building, perhaps the usurpers’ headquarters, to 294–295. New baths are built by the forum to mark the event.</p>`,
  dec2: `<p class="step-k">4th century · Augusta</p>
      <p>By around 300 the palace and the great forum are out of use. The city is given the title <strong>Augusta</strong> and becomes the capital of one of the provinces Britain is divided into. Around 350, <strong>at least 20 semicircular towers</strong>, 8–9 m high, are added to the east side of the wall as platforms for catapults, built from <strong>tombstones and funerary monuments</strong> taken from nearby cemeteries. And between 350 and 400 a huge building, <strong>100 × 50 m</strong>, with reused black marble, goes up on Tower Hill: perhaps a great church modelled on Milan’s cathedral.</p>`,
  dec3: `<p class="step-k">AD 410 · Without Rome</p>
      <p>Between 407 and 409 barbarians overrun Gaul and Spain and cut Britain off from the rest of the Empire. Constantine III takes the troops to the continent and Emperor Honorius leaves the Britons to defend themselves. With no wages to pay and no ships arriving, the port is quickly abandoned.</p>`,
  dec4: `<p class="step-k">5th century AD · Ruin</p>
      <p>A few wealthy families keep up a Roman way of life in the south-east of the city until the mid-5th century. By the end of the century Londinium is an <strong>uninhabited ruin</strong> and the great church on Tower Hill has burned. The <strong>“dark earth”</strong>, which had already begun to form in Roman times in gardens and empty plots, covers everything. The Saxons found <em>Lundenwic</em> a kilometre to the west (between Covent Garden and Aldwych). The walled city is not reoccupied until Alfred the Great, in <strong>886</strong>.</p>`,
  popK: 'The curve of a city',
  popTitle: 'Estimated population of Londinium, AD 43 – 500',
  popNote: 'Band: range of published estimates (from over 25,000 according to the Museum of London to 60,000 in other estimates, at the peak around 100–140; perhaps 10,000 before Boudica; after 150 it may have lost up to two thirds). Line: indicative central value. The shape of the curve is more reliable than its numbers. Reference line: City residents in 2021.',

  ch11meta: 'Chapter XI',
  ch11title: 'What people say and what we know',
  ch11lede: 'Tap each card to turn it over.',

  ch12meta: 'Chapter XII · 2026',
  ch12title: 'Back to the surface',
  ch12lede: 'We climb six metres. Londinium is still there, in basements, courtyards and Tube stations. This is what you can see.',
  todayAria: 'Map of the City with visitable Roman remains',
  todayK: 'Pick a point',
  todayP: 'Each marker is a place where Londinium has come to light. Many can be visited.',

  epiTitle: 'In short',
  epiLists: `<div>
      <p class="step-k">Londinium was</p>
      <ul>
        <li>A Roman foundation of around AD 47–50, born around a bridge and a port.</li>
        <li>A merchants’ town that burned in 60/61 and was reborn as a seat of government.</li>
        <li>The largest city in Britannia: between 25,000 and 60,000 people at its peak, far more than live in the City today.</li>
        <li>A walled city from c. 200, covering 134 ha, with four main gates and a wall that still outlines the City.</li>
        <li>A city that slowly emptied between the 3rd and 5th centuries, until it lay in ruins.</li>
      </ul>
    </div>
    <div>
      <p class="step-k">Londinium was not</p>
      <ul class="no">
        <li>A Celtic town older than Rome, nor the work of Brutus of Troy or King Lud (though its name is Brittonic).</li>
        <li>The first capital of Britannia (that was Colchester).</li>
        <li>The site of Boudica’s last battle, or her tomb, at King’s Cross.</li>
        <li>A city abandoned overnight in 410.</li>
        <li>The direct origin of today’s street plan, except for the gates and a few routes.</li>
      </ul>
    </div>`,
  sources: `<p class="step-k">Sources and further reading</p>
    <p>Tacitus, <i>Annals</i> XIV; C. Ross and J. Clark (eds.), <i>London: The Illustrated History</i>, Museum of London (Allen Lane, 2008; Penguin, 2011), chapter “Roman London”, pp. 26–49; Wikipedia, “Londinium”; MOLA (Museum of London Archaeology), reports on Bloomberg, Poultry and Liberty of Southwark; R. S. O. Tomlin, <i>Roman London’s First Voices</i> (2016); P. Marsden, <i>A Ship of the Roman Period, from Blackfriars</i>; London Museum; Historic England; British Museum; D. Perring, <i>London in the Roman World</i> (2022). Maps and models are approximate reconstructions made in code; population and tonnage figures are estimates.</p>`,

  wfK: 'A city advancing over the river',
  wfTitle: 'Section through the north bank, north to south',
  wfLede: 'The port began around 52 at the mouth of the Walbrook and spread more than 650 m eastwards. Each new oak quay — built from trees nearly 200 years old — went up in front of the last, and the space behind was filled in: the city was reclaiming land from the river.',
  wfAria: 'Schematic section of the Roman quays and riverside wall',
  wfNote: 'Diagram based on the section published by the Museum of London; heights exaggerated.',

  poK: 'No. 1 Poultry · one block over 350 years',
  poTitle: 'A street through time',
  poLede: 'Beneath the junction of Poultry and Queen Victoria Street, more than <strong>70 buildings</strong> have been excavated. The first timber houses lined the main street, the <em>Via Decumana</em>. After the Boudican fire they were rebuilt on the same lines. In the 3rd century much was cleared and the area changed character: larger stone houses, and perhaps a temple.',
  poStats: `<div class="stat"><b>10–15 years</b><span>was the life of a timber-and-clay house: prefabricated off-site, with no foundations, and rotted by damp.</span></div>
    <div class="stat"><b>7,000 l/hour</b><span>lifted by the largest bucket-chain machine. Londinium had no aqueduct: water came from wells.</span></div>
    <div class="stat"><b>2nd–3rd c.</b><span>stone houses arrive, with tiled roofs, underfloor heating, mosaics and private baths.</span></div>`,
  peK: 'Faces of Londinium',
  peTitle: 'Who lived here',
  peLede: 'Most were Britons: shopkeepers, craftsmen and labourers. But the capital drew people from all over the Empire, above all from Gaul and the Rhineland. Tombstones, tablets and bones let us know some of them by name.',
  peGrid: `<article class="person"><p class="p-orig">Italy, Spain or southern Gaul</p><h4>The Spitalfields woman</h4><p>She died in her early twenties in late Roman London; DNA and isotopes show she came as a child. Her coffin held <strong>Chinese silk</strong> woven in Syria with gold thread.</p><p class="p-src">Sarcophagus found at Spitalfields</p></article>
    <article class="person"><p class="p-orig">Northern Gaul</p><h4>Fortunata</h4><p>A slave bought at a high price by Vegetus — himself an imperial slave and deputy treasurer — with a guarantee that she was <strong>“healthy and not liable to run away”</strong>.</p><p class="p-src">Deed of sale on a tablet, Poultry excavation</p></article>
    <article class="person"><p class="p-orig">Londinium</p><h4>Claudia Martina</h4><p>The young wife of Anencletus, a provincial slave. That he could pay for a funerary monument says a lot about the standing of some public slaves.</p><p class="p-src">Funerary monument</p></article>
    <article class="person"><p class="p-orig">Athens</p><h4>Aulus Alfidius Olussa</h4><p>Born in Athens, possibly a merchant. His tombstone was found in London, thousands of kilometres from home.</p><p class="p-src">Tombstone</p></article>
    <article class="person"><p class="p-orig">Gaul</p><h4>Gaius Silvius Tetricus</h4><p>A travelling seller of <strong>eye ointments</strong>. Like Tiberinius Celerianus, an important trader also from Gaul, he shows how many people from the continent made their living from trade.</p><p class="p-src">Inscriptions</p></article>
    <article class="person"><p class="p-orig">Second Legion Augusta</p><h4>Vivius Marcianus and Januaria Martina</h4><p>A centurion seconded to the governor’s staff. His wife’s name on the tombstone matters: until 197, when Septimius Severus allowed it, soldiers could not legally marry.</p><p class="p-src">Tombstone</p></article>`,
  peStats: `<div class="stat"><b>1.69 m · 1.58 m</b><span>average height of men and women. Robust bones and a balanced diet, with fruit, vegetables and honey.</span></div>
    <div class="stat"><b>AD 212</b><span>all free men in the Empire become Roman citizens.</span></div>`,

  prK: 'A province split apart',
  prTitle: 'More and more governors, less and less power for London',
  prNote: 'Approximate boundaries: they are not known exactly. Splitting provinces reduced the risk of a governor rebelling. As Augusta, London was also the seat of the vicar of the whole diocese.',
};
