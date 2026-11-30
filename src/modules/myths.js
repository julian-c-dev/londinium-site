import { T, tr } from '../i18n.js';

export const MYTHS = [
  { q: { es: 'Londres ya era una ciudad celta antes de que llegaran los romanos.', en: 'London was already a Celtic town before the Romans arrived.' },
    v: { es: 'Falso', en: 'False' },
    a: { es: 'Bajo la City no hay rastro de una población importante anterior al año 47. Hay hallazgos prehistóricos dispersos por el valle, pero la ciudad es una fundación romana.',
         en: 'There is no trace of a significant settlement beneath the City before AD 47. There are scattered prehistoric finds along the valley, but the town is a Roman foundation.' } },
  { q: { es: 'La fundó Bruto de Troya. O el rey Lud, que dio nombre a Ludgate.', en: 'It was founded by Brutus of Troy. Or by King Lud, who gave his name to Ludgate.' },
    v: { es: 'Leyenda', en: 'Legend' },
    a: { es: 'Viene de la Historia de los reyes de Britania de Geoffrey de Monmouth (c. 1136), una obra de ficción con apariencia de crónica. Ludgate es una puerta romana; su nombre es medieval.',
         en: 'It comes from Geoffrey of Monmouth’s History of the Kings of Britain (c. 1136), a work of fiction dressed as a chronicle. Ludgate is a Roman gate; its name is medieval.' } },
  { q: { es: '«Londinium» es un nombre latino, inventado por los romanos.', en: '“Londinium” is a Latin name, invented by the Romans.' },
    v: { es: 'Falso', en: 'False' },
    a: { es: 'Es un nombre britónico anterior, latinizado. Su significado es incierto; una hipótesis lo reconstruye como Plowonida, de dos raíces: «barco, nadar, inundar» y «río». Sería el tramo ancho del Támesis que solo se cruzaba en barca.',
         en: 'It is an earlier Brittonic name, Latinised. Its meaning is uncertain; one theory reconstructs it as Plowonida, from two roots: “boat, swim, flood” and “river”. It would be the wide stretch of the Thames that could only be crossed by boat.' } },
  { q: { es: 'Londinium fue la capital de Britannia desde el principio.', en: 'Londinium was the capital of Britannia from the start.' },
    v: { es: 'Falso', en: 'False' },
    a: { es: 'La primera capital fue Camulodunum (Colchester). Londinium pasa a ser el centro de gobierno tras la revuelta de Boudica, hacia finales del s. I.',
         en: 'The first capital was Camulodunum (Colchester). Londinium became the seat of government after Boudica’s revolt, towards the end of the 1st century.' } },
  { q: { es: 'Boudica está enterrada bajo el andén 9 o 10 de King’s Cross.', en: 'Boudica is buried under platform 9 or 10 at King’s Cross.' },
    v: { es: 'Falso', en: 'False' },
    a: { es: 'Leyenda moderna. Nace de que el pueblo medieval de la zona se llamaba Battle Bridge, y de ahí que se situara allí su batalla final. Tácito la sitúa en un desfiladero junto a un bosque. No se sabe dónde murió ni dónde está enterrada.',
         en: 'A modern legend. It grew from the medieval village there being called Battle Bridge, so her last battle was placed there. Tacitus puts it in a narrow defile backed by a forest. Nobody knows where she died or where she is buried.' } },
  { q: { es: 'El muro de Londres se construyó para defenderse de Boudica.', en: 'London’s wall was built to defend the city against Boudica.' },
    v: { es: 'Falso', en: 'False' },
    a: { es: 'Se levantó hacia 190–225 d.C., más de un siglo después de la revuelta del 60/61, cuando la ciudad ya había sido reconstruida.',
         en: 'It went up around AD 190–225, more than a century after the revolt of 60/61, long after the city had been rebuilt.' } },
  { q: { es: 'La London Stone era el miliario desde el que Roma medía todas las distancias de Britannia.', en: 'The London Stone was the milestone from which Rome measured every distance in Britannia.' },
    v: { es: 'No demostrado', en: 'Unproven' },
    a: { es: 'Es una hipótesis atractiva, pero no hay pruebas. Ni siquiera es seguro que la piedra sea romana; otra idea es que formara parte de la entrada del palacio del gobernador, que estaba al lado.',
         en: 'An attractive idea, but there is no evidence. It is not even certain that the stone is Roman; another theory is that it belonged to the entrance of the governor’s palace next door.' } },
  { q: { es: 'La catedral de San Pablo se levantó sobre un templo romano de Diana.', en: 'St Paul’s Cathedral was built over a Roman temple of Diana.' },
    v: { es: 'Sin pruebas', en: 'No evidence' },
    a: { es: 'Lo afirmó el anticuario William Camden en el s. XVI. Cuando Christopher Wren excavó para la nueva catedral tras el incendio de 1666, no encontró ni rastro del templo.',
         en: 'The antiquary William Camden claimed it in the 16th century. When Christopher Wren dug the foundations of the new cathedral after the 1666 fire, he found no trace of any temple.' } },
  { q: { es: 'St Peter upon Cornhill es la primera iglesia de Londres, fundada por el rey Lucio en el s. II.', en: 'St Peter upon Cornhill is London’s first church, founded by King Lucius in the 2nd century.' },
    v: { es: 'Leyenda', en: 'Legend' },
    a: { es: 'El rey Lucio y sus santos misioneros son una invención medieval. Lo curioso es que la iglesia está sobre la basílica romana, en el punto más alto de Londinium, y no se ha propuesto otro lugar para la comunidad cristiana del s. IV. Pero no hay pruebas de una iglesia romana allí.',
         en: 'King Lucius and his missionary saints are a medieval invention. Intriguingly, the church stands on the Roman basilica, at the highest point of Londinium, and no other site has been proposed for the 4th-century Christian community. But there is no evidence of a Roman church there.' } },
  { q: { es: 'Las calaveras halladas en el Walbrook son los soldados de Alecto, decapitados en el 296.', en: 'The skulls found in the Walbrook are Allectus’s soldiers, beheaded in 296.' },
    v: { es: 'Probablemente no', en: 'Probably not' },
    a: { es: 'En los años 1860 aparecieron muchísimos cráneos y casi ningún otro hueso, y Geoffrey de Monmouth cuenta una decapitación en masa junto a un río. Pero los cráneos están descoloridos: quedaron expuestos un tiempo tras la muerte. Lo más probable es un rito britano, heredero de la Edad del Hierro, que depositaba cabezas en el arroyo sagrado.',
         en: 'In the 1860s huge numbers of skulls, and almost no other bones, came to light, and Geoffrey of Monmouth tells of a mass beheading by a river. But the skulls are discoloured: they were exposed for some time after death. Most likely this was a native British rite, inherited from the Iron Age, of placing heads in the sacred stream.' } },
  { q: { es: 'Los romanos se marcharon de golpe en el año 410.', en: 'The Romans left all at once in AD 410.' },
    v: { es: 'Simplificación', en: 'Oversimplified' },
    a: { es: 'El declive empieza en el s. III y es gradual. El famoso «rescripto de Honorio» del 410 es ambiguo (quizá ni se refería a Britannia). Hacia el 450 la ciudad está casi vacía.',
         en: 'The decline begins in the 3rd century and is gradual. The famous “Rescript of Honorius” of 410 is ambiguous (it may not even refer to Britain). By around 450 the city is almost empty.' } },
  { q: { es: 'Las calles de la City siguen la cuadrícula romana.', en: 'The City’s streets follow the Roman grid.' },
    v: { es: 'Casi nunca', en: 'Hardly ever' },
    a: { es: 'Tras siglos de abandono, la trama medieval se trazó de nuevo. Sobreviven el muro, sus puertas y algunos ejes que salían por ellas, como Bishopsgate o Aldgate.',
         en: 'After centuries of abandonment, the medieval street plan was laid out afresh. What survives is the wall, its gates and some routes running out of them, such as Bishopsgate and Aldgate.' } },
];

export function initMyths() {
  const grid = document.getElementById('mythGrid');
  if (!grid) return;
  grid.innerHTML = MYTHS.map((m) => `<button class="myth" aria-pressed="false"><div class="myth-in">
    <div class="myth-f"><span class="tag">${T('Se dice', 'They say')}</span><q>${tr(m.q)}</q><span class="flip">${T('Pulsa para comprobar ↻', 'Tap to check ↻')}</span></div>
    <div class="myth-b"><span class="verdict">${tr(m.v)}</span><p>${tr(m.a)}</p></div></div></button>`).join('');
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.myth'); if (!b) return;
    b.classList.toggle('flipped');
    b.setAttribute('aria-pressed', b.classList.contains('flipped'));
  });
}
