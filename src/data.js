// Datos geográficos e históricos compartidos por mapas y escenas 3D.
// Coordenadas [lon, lat] (WGS84). Las líneas de la ribera romana, islas y
// arroyos son reconstrucciones aproximadas a partir de MOLA / London Museum.

export const ORIGIN = [-0.0868, 51.5093]; // extremo norte del puente romano

const M_PER_DEG_LAT = 111200;
const M_PER_DEG_LON = 111320 * Math.cos((ORIGIN[1] * Math.PI) / 180);

/** lon/lat -> metros locales (x = este, z = sur) */
export function toLocal([lon, lat]) {
  return [(lon - ORIGIN[0]) * M_PER_DEG_LON, -(lat - ORIGIN[1]) * M_PER_DEG_LAT];
}

// ---------- Ríos ----------
export const romanNorthBank = [
  [-0.121, 51.5092], [-0.112, 51.5104], [-0.1040, 51.5112], [-0.0985, 51.5108],
  [-0.0940, 51.5104], [-0.0900, 51.5099], [-0.0868, 51.5093], [-0.0830, 51.5090],
  [-0.0790, 51.5086], [-0.0760, 51.5081], [-0.0720, 51.5072], [-0.0640, 51.5062], [-0.055, 51.5055],
];
export const romanSouthBank = [
  [-0.121, 51.5060], [-0.112, 51.5066], [-0.1000, 51.5068], [-0.0958, 51.5067],
  [-0.0942, 51.5060], [-0.0915, 51.5063], [-0.0885, 51.5066], [-0.0862, 51.5062],
  [-0.0845, 51.5052], [-0.0800, 51.5044], [-0.0720, 51.5034], [-0.0640, 51.5024], [-0.055, 51.5018],
];
export const modernNorthBank = [
  [-0.121, 51.5072], [-0.1170, 51.5098], [-0.1100, 51.5104], [-0.1043, 51.5106],
  [-0.0990, 51.5099], [-0.0944, 51.5094], [-0.0877, 51.5089], [-0.0820, 51.5082],
  [-0.0770, 51.5068], [-0.0720, 51.5058], [-0.0640, 51.5052], [-0.055, 51.5048],
];
export const modernSouthBank = [
  [-0.121, 51.5038], [-0.1150, 51.5066], [-0.1100, 51.5074], [-0.1045, 51.5077],
  [-0.0990, 51.5075], [-0.0940, 51.5072], [-0.0880, 51.5068], [-0.0820, 51.5058],
  [-0.0770, 51.5045], [-0.0720, 51.5035], [-0.0640, 51.5022], [-0.055, 51.5012],
];
export const romanThames = [...romanNorthBank, ...romanSouthBank.slice().reverse()];
export const modernThames = [...modernNorthBank, ...modernSouthBank.slice().reverse()];

// Marismas de Southwark e islas de grava (aprox.)
export const southMarsh = [...romanSouthBank, [-0.055, 51.4950], [-0.121, 51.4950]];
export const islands = [
  // isla norte (Borough)
  [[-0.0955, 51.5062], [-0.0915, 51.5063], [-0.0885, 51.5066], [-0.0862, 51.5062], [-0.0848, 51.5050],
   [-0.0860, 51.5032], [-0.0895, 51.5024], [-0.0935, 51.5030], [-0.0960, 51.5045]],
  // isla sur
  [[-0.0960, 51.5012], [-0.0920, 51.5016], [-0.0895, 51.5006], [-0.0905, 51.4986], [-0.0945, 51.4982], [-0.0968, 51.4996]],
];

export const walbrook = [
  [-0.0878, 51.5215], [-0.0884, 51.5185], [-0.0890, 51.5160], [-0.0897, 51.5140],
  [-0.0903, 51.5122], [-0.0910, 51.5110], [-0.0918, 51.5102],
];
export const fleet = [
  [-0.1072, 51.5240], [-0.1058, 51.5200], [-0.1048, 51.5165], [-0.1042, 51.5138], [-0.1040, 51.5112],
];

export const hills = [
  { name: 'Cornhill', c: [-0.0838, 51.5134], r: 340, h: 16 },
  { name: 'Ludgate Hill', c: [-0.0990, 51.5142], r: 300, h: 18 },
];

// ---------- Muro (c. 190–225 d.C.) ----------
export const landWall = [
  [-0.0766, 51.5084], [-0.0762, 51.5105], [-0.0759, 51.5124], [-0.0760, 51.5140],
  [-0.0785, 51.5154], [-0.0815, 51.5168], [-0.0850, 51.5175], [-0.0890, 51.5179],
  [-0.0925, 51.5183], [-0.0970, 51.5185], [-0.0971, 51.5167], [-0.0985, 51.5161],
  [-0.1008, 51.5156], [-0.1016, 51.5146], [-0.1025, 51.5137], [-0.1031, 51.5122], [-0.1036, 51.5112],
];
export const riverWall = [
  [-0.1036, 51.5112], [-0.0985, 51.5108], [-0.0940, 51.5104], [-0.0900, 51.5099],
  [-0.0868, 51.5093], [-0.0830, 51.5090], [-0.0790, 51.5086], [-0.0766, 51.5084],
];
// Nombres medievales. kind: main = puerta principal; fort = puerta del antiguo fuerte; later = añadida después.
export const gates = [
  { name: 'Ludgate', c: [-0.1025, 51.5137], kind: 'main' },
  { name: 'Newgate', c: [-0.1010, 51.5155], kind: 'main' },
  { name: 'Aldersgate', c: [-0.0975, 51.5164], kind: 'later' },
  { name: 'Cripplegate', c: [-0.0948, 51.5184], kind: 'fort' },
  { name: 'Bishopsgate', c: [-0.0815, 51.5168], kind: 'main' },
  { name: 'Aldgate', c: [-0.0760, 51.5140], kind: 'main' },
];

// ---------- Calles principales dentro de la ciudad ----------
export const cityRoads = [
  // eje este-oeste (bajo Cheapside / Cornhill)
  [[-0.1060, 51.5136], [-0.1025, 51.5137], [-0.0980, 51.5142], [-0.0940, 51.5140], [-0.0900, 51.5134],
   [-0.0860, 51.5131], [-0.0810, 51.5135], [-0.0760, 51.5140], [-0.0700, 51.5148]],
  // del puente al foro y a Bishopsgate (Ermine Street)
  [[-0.0868, 51.5093], [-0.0858, 51.5112], [-0.0848, 51.5122], [-0.0835, 51.5145], [-0.0815, 51.5168], [-0.0790, 51.5215]],
  // al sur del puente (Southwark)
  [[-0.0872, 51.5064], [-0.0885, 51.5045], [-0.0905, 51.5025], [-0.0930, 51.4990], [-0.0955, 51.4955]],
  // segunda calle este-oeste junto al río
  [[-0.1030, 51.5118], [-0.0980, 51.5116], [-0.0930, 51.5112], [-0.0890, 51.5106], [-0.0868, 51.5100], [-0.0810, 51.5097], [-0.0770, 51.5094]],
];
export const bridge = [[-0.0866, 51.5093], [-0.0872, 51.5064]];

// ---------- Edificios y hallazgos ----------
export const buildings = {
  forum: { c: [-0.0845, 51.5128], w: 168, d: 167, label: { es: 'Foro y basílica', en: 'Forum and basilica' } },
  palace: { c: [-0.0905, 51.5106], w: 120, d: 70, label: { es: 'Palacio del gobernador (?)', en: 'Governor’s palace (?)' } },
  amphitheatre: { c: [-0.0918, 51.5156], rx: 52, rz: 42, label: { es: 'Anfiteatro', en: 'Amphitheatre' } },
  fort: { w0: -0.0970, e0: -0.0926, n0: 51.5185, s0: 51.5160, label: { es: 'Fuerte de Cripplegate', en: 'Cripplegate fort' } },
  hugginHill: { c: [-0.0955, 51.5110], label: { es: 'Termas de Huggin Hill', en: 'Huggin Hill baths' } },
  billingsgate: { c: [-0.0832, 51.5094], label: { es: 'Termas de Billingsgate', en: 'Billingsgate bath house' } },
  emergencyFort: { c: [-0.0826, 51.5114], w: 125, d: 120, label: { es: 'Fuerte de emergencia', en: 'Emergency fort' } },
  towerHillChurch: { c: [-0.0778, 51.5104], w: 100, d: 50, label: { es: 'Gran iglesia de Tower Hill', en: 'Tower Hill great church' } },
  mithraeum: { c: [-0.0907, 51.5126], label: { es: 'Templo de Mitra', en: 'Temple of Mithras' } },
};

// Lugares visitables hoy / hallazgos
export const sites = [
  { id: 'mithraeum', cat: { es: 'Templos', en: 'Temples' }, name: 'London Mithraeum', c: [-0.0907, 51.5126],
    when: { es: 'Hallado en 1954 · reabierto en 2017', en: 'Found in 1954 · reopened in 2017' }, where: { es: '12 Walbrook (sede de Bloomberg)', en: '12 Walbrook (Bloomberg HQ)' },
    text: { es: 'El templo de Mitra, reconstruido en su emplazamiento original, a 7 m bajo la calle. Junto a él se exhiben objetos hallados en la excavación de 2010–2014, incluidas las tablillas de Bloomberg.', en: 'The Temple of Mithras, rebuilt on its original site 7 m below the street. Objects from the 2010–2014 excavation are displayed alongside it, including the Bloomberg tablets.' } },
  { id: 'amphi', cat: { es: 'Edificios', en: 'Buildings' }, name: { es: 'Anfiteatro romano', en: 'Roman amphitheatre' }, c: [-0.0918, 51.5156],
    when: { es: 'Hallado en 1988', en: 'Found in 1988' }, where: { es: 'Bajo la Guildhall Art Gallery', en: 'Beneath the Guildhall Art Gallery' },
    text: { es: 'Restos de los muros de la entrada este y del drenaje de la arena. En el patio de Guildhall, una línea de piedra oscura marca el contorno de la arena sobre el pavimento.', en: 'Remains of the east entrance walls and the arena drains. In Guildhall Yard, a curve of dark stone in the paving marks the outline of the arena.' } },
  { id: 'towerhill', cat: { es: 'Muro', en: 'Wall' }, name: { es: 'Muro en Tower Hill', en: 'Wall at Tower Hill' }, c: [-0.0763, 51.5098],
    when: { es: 'c. 190–225 d.C. (parte baja)', en: 'c. AD 190–225 (lower part)' }, where: { es: 'Junto a la estación de Tower Hill', en: 'Next to Tower Hill station' },
    text: { es: 'El tramo más alto que se conserva: la base romana, con sus hiladas de ladrillo rojo, y encima recrecidos medievales. Al lado, una copia de la lápida del procurador Classicianus.', en: 'The tallest surviving stretch: the Roman base with its red tile courses, and medieval work on top. Nearby, a replica of the tombstone of the procurator Classicianus.' } },
  { id: 'coopers', cat: { es: 'Muro', en: 'Wall' }, name: { es: 'Muro en Cooper’s Row', en: 'Wall at Cooper’s Row' }, c: [-0.0762, 51.5112],
    when: { es: 'c. 200 d.C.', en: 'c. AD 200' }, where: { es: 'Patio del hotel en Cooper’s Row', en: 'Hotel courtyard, Cooper’s Row' },
    text: { es: 'Un tramo de muro romano y medieval visible desde un patio a cielo abierto.', en: 'A stretch of Roman and medieval wall visible from an open courtyard.' } },
  { id: 'noble', cat: { es: 'Muro', en: 'Wall' }, name: { es: 'Muro en Noble Street', en: 'Wall at Noble Street' }, c: [-0.0962, 51.5163],
    when: { es: 'c. 120 d.C. (fuerte) y c. 200 (muro)', en: 'c. AD 120 (fort) and c. 200 (wall)' }, where: 'Noble Street',
    text: { es: 'Aquí se ve cómo el muro de la ciudad engrosó el muro del antiguo fuerte de Cripplegate: dos obras de épocas distintas pegadas. También se conserva la base de la torre suroeste del fuerte.', en: 'Here you can see how the city wall thickened the wall of the older Cripplegate fort: two builds from different periods side by side. The base of the fort’s south-west tower also survives.' } },
  { id: 'alphage', cat: { es: 'Muro', en: 'Wall' }, name: { es: 'Muro en St Alphage', en: 'Wall at St Alphage' }, c: [-0.0928, 51.5180],
    when: { es: 'Romano y medieval', en: 'Roman and medieval' }, where: { es: 'London Wall, jardín de St Alphage', en: 'London Wall, St Alphage Garden' },
    text: { es: 'El nombre de la calle, London Wall, sigue el trazado del muro norte.', en: 'The street name, London Wall, follows the line of the northern wall.' } },
  { id: 'billingsgate', cat: { es: 'Edificios', en: 'Buildings' }, name: { es: 'Termas de Billingsgate', en: 'Billingsgate bath house' }, c: [-0.0832, 51.5094],
    when: { es: 'Halladas en 1848', en: 'Found in 1848' }, where: '101 Lower Thames Street',
    text: { es: 'Una casa de finales del s. II al borde del río. Sus baños, añadidos a finales del s. III, se usaron hasta mediados del s. V: uno de los últimos rastros de vida romana en Londres. Visitas guiadas ocasionales.', en: 'A late 2nd-century house at the river’s edge. Its baths, added in the late 3rd century, were used until the mid-5th: one of the last traces of Roman life in London. Occasional guided visits.' } },
  { id: 'leadenhall', cat: { es: 'Edificios', en: 'Buildings' }, name: { es: 'Basílica (Leadenhall)', en: 'Basilica (Leadenhall)' }, c: [-0.0838, 51.5128],
    when: { es: 'c. 90–120 d.C.', en: 'c. AD 90–120' }, where: { es: 'Sótano en Leadenhall Market', en: 'Basement in Leadenhall Market' },
    text: { es: 'Un fragmento de los cimientos de la basílica —el mayor edificio romano al norte de los Alpes— se conserva en un sótano del mercado.', en: 'A piece of the foundations of the basilica — the largest Roman building north of the Alps — survives in a basement in the market.' } },
  { id: 'allhallows', cat: { es: 'Mosaicos', en: 'Mosaics' }, name: { es: 'Cripta de All Hallows', en: 'All Hallows crypt' }, c: [-0.0796, 51.5097],
    when: { es: 'Pavimento romano in situ', en: 'Roman floor in situ' }, where: 'All Hallows by the Tower',
    text: { es: 'La iglesia más antigua de la City guarda en su cripta un suelo de una casa romana.', en: 'The City’s oldest church keeps the floor of a Roman house in its crypt.' } },
  { id: 'bucklersbury', cat: { es: 'Mosaicos', en: 'Mosaics' }, name: { es: 'Mosaico de Bucklersbury', en: 'Bucklersbury mosaic' }, c: [-0.0913, 51.5129],
    when: { es: 'Hallado en 1869', en: 'Found in 1869' }, where: { es: 'Hoy en el London Museum', en: 'Now in the London Museum' },
    text: { es: 'Apareció al abrir Queen Victoria Street. Miles de personas fueron a verlo antes de que lo levantaran.', en: 'It appeared when Queen Victoria Street was cut. Thousands came to see it before it was lifted.' } },
  { id: 'liberty', cat: { es: 'Mosaicos', en: 'Mosaics' }, name: { es: 'Mosaicos de Liberty of Southwark', en: 'Liberty of Southwark mosaics' }, c: [-0.0884, 51.5042],
    when: { es: 'Hallados en 2022', en: 'Found in 2022' }, where: { es: 'Southwark, junto a The Shard', en: 'Southwark, next to The Shard' },
    text: { es: 'Los mosaicos más grandes descubiertos en Londres en 50 años, del comedor (triclinium) de una gran casa de finales del s. II o principios del III.', en: 'The largest mosaics found in London for 50 years, from the dining room (triclinium) of a large house of the late 2nd or early 3rd century.' } },
  { id: 'museum', cat: { es: 'Museos', en: 'Museums' }, name: 'London Museum (West Smithfield)', c: [-0.1013, 51.5196],
    when: { es: 'Colección principal', en: 'Main collection' }, where: { es: 'Nueva sede en West Smithfield', en: 'New home in West Smithfield' },
    text: { es: 'Guarda la mayor colección de objetos de Londinium: la cabeza de Mitra, el mosaico de Bucklersbury, tablillas… Consulta fechas de apertura de las nuevas salas.', en: 'Holds the largest collection of objects from Londinium: the head of Mithras, the Bucklersbury mosaic, writing tablets… Check opening dates for the new galleries.' } },
  { id: 'stone', cat: { es: 'Mitos', en: 'Myths' }, name: 'London Stone', c: [-0.0897, 51.5113],
    when: { es: 'Origen desconocido', en: 'Unknown origin' }, where: '111 Cannon Street',
    text: { es: 'Un bloque de piedra caliza con mucha leyenda encima. No se sabe con seguridad si es romano ni para qué servía; una hipótesis lo sitúa en la entrada del palacio del gobernador, que estaba muy cerca.', en: 'A block of limestone with a great deal of legend attached. Nobody knows for sure whether it is Roman or what it was for; one theory places it at the entrance of the governor’s palace, which stood close by.' } },
  { id: 'vine', cat: { es: 'Muro', en: 'Wall' }, name: 'City Wall at Vine Street', c: [-0.0757, 51.5124],
    when: { es: 'Abierto al público en 2023', en: 'Opened to the public in 2023' }, where: '8 Vine Street',
    text: { es: 'Un tramo del muro integrado en un edificio nuevo, con una pequeña exposición de objetos hallados en la excavación.', en: 'A stretch of the wall built into a new development, with a small display of objects from the excavation.' } },
  { id: 'towerriver', cat: { es: 'Muro', en: 'Wall' }, name: { es: 'Muro ribereño (Torre de Londres)', en: 'Riverside wall (Tower of London)' }, c: [-0.0768, 51.5079],
    when: { es: 'Desde c. 255 d.C.', en: 'From c. AD 255' }, where: { es: 'Dentro de la Torre de Londres', en: 'Inside the Tower of London' },
    text: { es: 'Un tramo del muro que cerró la orilla del río contra los piratas sajones, visible dentro del recinto de la Torre.', en: 'A stretch of the wall that closed off the riverfront against Saxon pirates, visible within the Tower precinct.' } },
];

// ---------- Britannia: ciudades y calzadas ----------
export const towns = {
  Londinium: [-0.09, 51.51], Camulodunum: [0.90, 51.89], Verulamium: [-0.36, 51.75],
  Durovernum: [1.08, 51.28], Rutupiae: [1.33, 51.29], Dubris: [1.31, 51.13],
  Noviomagus: [-0.78, 50.84], Calleva: [-1.08, 51.36], 'Aquae Sulis': [-2.36, 51.38],
  Lindum: [-0.54, 53.23], Eboracum: [-1.08, 53.96], Deva: [-2.89, 53.19],
  Viroconium: [-2.65, 52.67], Isca: [-3.53, 50.72], Corinium: [-1.97, 51.72], Ratae: [-1.14, 52.63],
};

export const roads = [
  { id: 'watling-se', name: { es: 'Watling Street (sureste)', en: 'Watling Street (south-east)' }, latin: { es: 'a Rutupiae y Dubris', en: 'to Rutupiae and Dubris' }, modern: 'A2 · Old Kent Road',
    to: 'Dover / Richborough', pts: [[-0.09, 51.51], [0.2, 51.45], [0.50, 51.39], [0.75, 51.33], [1.08, 51.28], [1.33, 51.29]] },
  { id: 'watling-nw', name: { es: 'Watling Street (noroeste)', en: 'Watling Street (north-west)' }, latin: { es: 'a Viroconium y Deva', en: 'to Viroconium and Deva' }, modern: 'A5 · Edgware Road',
    to: 'Chester', pts: [[-0.09, 51.51], [-0.17, 51.53], [-0.36, 51.75], [-0.52, 51.89], [-0.99, 52.13], [-1.30, 52.50], [-1.85, 52.66], [-2.65, 52.67], [-2.89, 53.19]] },
  { id: 'ermine', name: 'Ermine Street', latin: { es: 'a Lindum y Eboracum', en: 'to Lindum and Eboracum' }, modern: 'A10 · Kingsland Road',
    to: 'York', pts: [[-0.09, 51.51], [-0.075, 51.55], [-0.03, 51.80], [-0.18, 52.32], [-0.36, 52.56], [-0.54, 53.23], [-0.58, 53.73], [-1.08, 53.96]] },
  { id: 'colchester', name: { es: 'Gran calzada del este', en: 'Great Road east' }, latin: { es: 'a Camulodunum', en: 'to Camulodunum' }, modern: 'A12 · Romford Road',
    to: 'Colchester', pts: [[-0.09, 51.51], [0.10, 51.56], [0.47, 51.73], [0.90, 51.89]] },
  { id: 'stane', name: { es: 'Stane Street (desde Southwark)', en: 'Stane Street (from Southwark)' }, latin: { es: 'a Noviomagus', en: 'to Noviomagus' }, modern: 'A3 · A29',
    to: 'Chichester', pts: [[-0.092, 51.501], [-0.10, 51.48], [-0.33, 51.23], [-0.50, 51.0], [-0.78, 50.84]] },
  { id: 'west', name: 'Devil’s Highway', latin: { es: 'a Calleva, por Staines', en: 'to Calleva, via Staines' }, modern: { es: 'A4 · A30 (en parte)', en: 'A4 · A30 (in part)' },
    to: 'Silchester', pts: [[-0.09, 51.51], [-0.15, 51.515], [-0.30, 51.485], [-0.51, 51.43], [-0.80, 51.37], [-1.08, 51.36]] },
];
export const fosseWay = [[-3.53, 50.72], [-2.68, 51.0], [-2.36, 51.38], [-1.97, 51.72], [-1.14, 52.63], [-0.54, 53.23]];
export const hadriansWall = [[-3.05, 54.95], [-2.93, 54.89], [-2.4, 54.98], [-1.9, 55.0], [-1.53, 54.99]];

export const thamesLong = [
  [-1.85, 51.66], [-1.5, 51.70], [-1.25, 51.75], [-1.15, 51.65], [-1.0, 51.55], [-0.97, 51.46], [-0.75, 51.53],
  [-0.6, 51.48], [-0.45, 51.42], [-0.33, 51.43], [-0.25, 51.47], [-0.18, 51.48], [-0.12, 51.49], [-0.09, 51.508],
  [-0.03, 51.50], [0.0, 51.49], [0.1, 51.49], [0.25, 51.46], [0.45, 51.47], [0.6, 51.5], [0.8, 51.52],
];

// ---------- Rutas comerciales (ánforas) ----------
export const amphorae = [
  { id: 'dressel20', name: 'Dressel 20', content: { es: 'Aceite de oliva', en: 'Olive oil' }, origin: { es: 'Bética (valle del Guadalquivir)', en: 'Baetica (Guadalquivir valley)' },
    o: [-5.98, 37.39], cap: { es: '≈ 65 litros', en: '≈ 65 litres' }, h: '≈ 70 cm', note: { es: 'La más común en Londinium. Con sus restos se levantó en Roma el Monte Testaccio: unos 50 millones de ánforas rotas.', en: 'The most common in Londinium. In Rome, its broken remains built Monte Testaccio: some 50 million smashed amphorae.' },
    route: [[-5.98, 37.39], [-6.35, 36.85], [-8.9, 36.9], [-9.6, 38.7], [-9.5, 42.9], [-6.0, 46.5], [-5.2, 48.4], [-2.0, 50.0], [1.0, 50.9], [1.4, 51.4], [0.4, 51.48], [-0.09, 51.51]] },
  { id: 'dressel2', name: 'Dressel 2–4', content: { es: 'Vino', en: 'Wine' }, origin: { es: 'Italia (Campania) e Hispania', en: 'Italy (Campania) and Spain' },
    o: [14.3, 40.8], cap: { es: '≈ 26 litros', en: '≈ 26 litres' }, h: '≈ 1 m', note: { es: 'Esbelta, de asas dobles. El vino de calidad viajaba miles de kilómetros para las mesas de Londinium.', en: 'Slender, with double handles. Fine wine travelled thousands of kilometres to Londinium’s tables.' },
    route: [[14.3, 40.8], [12.0, 39.8], [8.0, 38.6], [1.0, 37.5], [-5.6, 36.0], [-8.9, 36.9], [-9.6, 38.7], [-9.5, 42.9], [-6.0, 46.5], [-5.2, 48.4], [-2.0, 50.0], [1.0, 50.9], [1.4, 51.4], [0.4, 51.48], [-0.09, 51.51]] },
  { id: 'gauloise4', name: 'Gauloise 4', content: { es: 'Vino', en: 'Wine' }, origin: { es: 'Galia Narbonense', en: 'Gallia Narbonensis' },
    o: [4.6, 43.7], cap: { es: '≈ 35 litros', en: '≈ 35 litres' }, h: '≈ 65 cm', note: { es: 'De fondo plano: viajaba bien en barcazas fluviales, Ródano y Rin arriba, antes de cruzar el mar del Norte.', en: 'Flat-bottomed: it travelled well on river barges, up the Rhône and the Rhine, before crossing the North Sea.' },
    route: [[4.6, 43.7], [4.83, 45.76], [4.9, 46.8], [6.0, 47.6], [6.6, 49.0], [7.6, 50.36], [6.1, 51.8], [4.1, 51.95], [2.2, 51.6], [1.4, 51.45], [0.4, 51.48], [-0.09, 51.51]] },
  { id: 'dressel7', name: 'Dressel 7–11', content: { es: 'Garum (salsa de pescado)', en: 'Garum (fish sauce)' }, origin: 'Gades (Cádiz)',
    o: [-6.29, 36.53], cap: { es: '≈ 20 litros', en: '≈ 20 litres' }, h: '≈ 95 cm', note: { es: 'La salsa fermentada que condimentaba casi todo. Llegaba también de la Galia: una jarra hallada en Londres anuncia que «Lucio Tetio Africano sirve el mejor garum de Antibes».', en: 'The fermented sauce that seasoned almost everything. It also came from Gaul: a jar found in London announces that “Lucius Tettius Africanus supplies the finest garum from Antibes”.' },
    route: [[-6.29, 36.53], [-8.9, 36.9], [-9.6, 38.7], [-9.5, 42.9], [-6.0, 46.5], [-5.2, 48.4], [-2.0, 50.0], [1.0, 50.9], [1.4, 51.4], [0.4, 51.48], [-0.09, 51.51]] },
  { id: 'samian', name: 'Terra sigillata', content: { es: 'Vajilla de mesa', en: 'Tableware' }, origin: { es: 'La Graufesenque (Galia)', en: 'La Graufesenque (Gaul)' },
    o: [3.08, 44.10], cap: { es: 'Cuencos, platos', en: 'Bowls, plates' }, h: { es: '≈ 22 cm (cuenco)', en: '≈ 22 cm (bowl)' }, note: { es: 'Cerámica roja brillante, hecha en serie con moldes. En Regis House y Bucklersbury aparecieron lotes sin vender, quemados: así se fecha el incendio de época de Adriano (c. 120–125).', en: 'Glossy red pottery, mass-produced in moulds. Burnt stocks of unsold vessels at Regis House and Bucklersbury date the Hadrianic fire (c. 120–125).' },
    route: [[3.08, 44.10], [1.44, 43.60], [-0.58, 44.84], [-1.2, 45.6], [-2.6, 46.6], [-5.2, 48.4], [-2.0, 50.0], [1.0, 50.9], [1.4, 51.4], [0.4, 51.48], [-0.09, 51.51]] },
];

// ---------- Población estimada ----------
// Rangos orientativos construidos a partir de estimaciones publicadas
// (pico hacia 100–140 d.C.: >25.000 según el Museum of London, hasta 60.000 según otras; ≈ 10.000 antes de Boudica; tras el 150 cae hasta dos tercios; ruina a finales del s. V).
export const population = [
  [43, 0, 0, 0], [50, 300, 1000, 2000], [60, 5000, 10000, 12000], [61, 0, 300, 1500],
  [70, 3000, 6000, 10000], [100, 25000, 32000, 60000], [140, 25000, 32000, 60000],
  [160, 18000, 25000, 45000], [200, 10000, 14000, 24000], [250, 9000, 12500, 21000],
  [300, 8000, 11000, 18000], [350, 6000, 8500, 14000], [400, 2000, 4500, 8000],
  [450, 200, 800, 2000], [500, 0, 0, 200],
];

export function haversine(a, b) {
  const R = 6371;
  const toR = (d) => (d * Math.PI) / 180;
  const dLat = toR(b[1] - a[1]);
  const dLon = toR(b[0] - a[0]);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a[1])) * Math.cos(toR(b[1])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
export const pathLength = (pts) => pts.slice(1).reduce((s, p, i) => s + haversine(pts[i], p), 0);

// ---------- Planos del Museum of London (Ross y Clark, London: The Illustrated History, pp. 28 y 30) ----------
// Digitalizados a mano desde las fotos y georreferenciados con 6 estaciones de metro (error medio ≈ 25 m).
// pre: Londres antes de Boudica (c. 60 d.C.) · c120: la ciudad hacia el 120 d.C.
export const mol = {"pre":{"roads":[[[-0.10415,51.51671],[-0.10046,51.51584],[-0.09597,51.51478],[-0.091,51.5136],[-0.08555,51.51232],[-0.08154,51.51137]],[[-0.09796,51.51381],[-0.09394,51.5131],[-0.08832,51.51181],[-0.08215,51.51022]],[[-0.08867,51.51514],[-0.08335,51.51439],[-0.07852,51.51368],[-0.07272,51.51292]],[[-0.09746,51.51789],[-0.09464,51.51571],[-0.09236,51.51394]],[[-0.08093,51.51817],[-0.08247,51.51617],[-0.08417,51.51429],[-0.0854,51.51198],[-0.08629,51.50999]],[[-0.08084,51.51247],[-0.0769,51.51379],[-0.07262,51.51527]],[[-0.08577,51.5147],[-0.08652,51.5124],[-0.08718,51.5101]],[[-0.0832,51.51424],[-0.08427,51.51178]],[[-0.09306,51.51462],[-0.09394,51.5131]],[[-0.08812,51.50701],[-0.08955,51.5058],[-0.0909,51.50454]]],"ferry":[[-0.08629,51.50999],[-0.08804,51.50704]],"market":[[-0.08607,51.51332],[-0.08462,51.51312],[-0.08499,51.51217],[-0.08644,51.51234]],"warehouses":[[-0.08317,51.5118],[-0.08221,51.51166],[-0.08261,51.51082]],"defence":[[-0.08317,51.5118],[-0.08221,51.51166],[-0.08261,51.51082]],"armyBase":[-0.08341,51.51116],"urban":[[-0.10061,51.51615],[-0.09597,51.51487],[-0.09306,51.51477],[-0.09017,51.51405],[-0.08823,51.51406],[-0.08417,51.51434],[-0.07918,51.51337],[-0.08068,51.51242],[-0.08218,51.51158],[-0.08435,51.5099],[-0.08678,51.50999],[-0.0892,51.5103],[-0.09111,51.51092],[-0.09156,51.51196],[-0.09222,51.51154],[-0.0948,51.51184],[-0.09671,51.51256],[-0.09828,51.51381],[-0.10034,51.51495]],"roundhouses":[[-0.09861,51.51571],[-0.09511,51.51534],[-0.09243,51.5131],[-0.09954,51.51475],[-0.09681,51.51424],[-0.09441,51.51346]],"southSuburb":[[-0.09073,51.50465],[-0.08853,51.50696],[-0.08756,51.50696],[-0.08976,51.50455]],"granaries":[[-0.08791,51.50623],[-0.08842,51.5057],[-0.08892,51.50528],[-0.08761,51.50581]]},"c120":{"commercial":[[[-0.10188,51.51601],[-0.0974,51.51541],[-0.09283,51.51456],[-0.09084,51.51423],[-0.0909,51.51321],[-0.09289,51.51348],[-0.09746,51.51439],[-0.10193,51.51518]],[[-0.09084,51.51423],[-0.08679,51.51459],[-0.0831,51.51419],[-0.08304,51.5119],[-0.08451,51.50937],[-0.08711,51.50963],[-0.08969,51.51016],[-0.09106,51.51067],[-0.09078,51.51194]],[[-0.07819,51.51391],[-0.07678,51.51391],[-0.07765,51.51289]],[[-0.08867,51.5071],[-0.08707,51.50696],[-0.09206,51.50114],[-0.09327,51.50114]]],"westBoundary":[[-0.09641,51.51668],[-0.09758,51.51401],[-0.09889,51.51145]],"quays":[[-0.09134,51.51032],[-0.0895,51.50993],[-0.08711,51.50957],[-0.08321,51.50917]],"bridge":[[-0.08711,51.50961],[-0.08756,51.50716]],"buildings":{"religious":[-0.09778,51.51156],"bathsN":[-0.09366,51.51416],"bathsS":[-0.09584,51.51146],"govOffices":[-0.09055,51.51073],"waterLift":[-0.09432,51.51473],"mill":[-0.1035,51.5143],"forum":[-0.08543,51.51292],"amphi":[-0.09275,51.51577],"swGov":[-0.09211,51.5068],"swInn":[-0.09266,51.50438],"swWare1":[-0.08928,51.50697],"swWare2":[-0.08738,51.50684],"swWare3":[-0.0945,51.5056],"nWare1":[-0.08837,51.51034],"nWare2":[-0.08729,51.50995],"nWare3":[-0.08608,51.50988]},"fort":[[-0.09508,51.5186],[-0.09237,51.51793],[-0.09354,51.51605],[-0.09635,51.51678]],"wall":[[-0.10283,51.51219],[-0.10192,51.51641],[-0.09635,51.51678],[-0.09508,51.5186],[-0.09237,51.51793],[-0.08174,51.51669],[-0.07684,51.51397],[-0.07587,51.5076]]}};
