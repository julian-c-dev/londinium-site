import { T, fmt, era } from '../i18n.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Columna estratigráfica idealizada de la City (profundidades orientativas).
export const LAYERS = [
  { from: -1.2, to: 0, name: T('Aire', 'Air'), year: 2026, color: '#1a1512', sky: true },
  { from: 0, to: 0.5, name: T('Asfalto y hormigón', 'Tarmac and Concrete'), year: 2026, when: '2026', color: '#3d3b38', c: '#bdb6aa',
    text: T('Arriba está la ciudad actual. Bajo el asfalto se extiende una maraña de cables, fibra óptica, tuberías de gas y agua. Gran parte de la City fue reconstruida tras los bombardeos del Blitz (1940–41). Al excavar los cimientos de los nuevos edificios, volvió a salir a la luz lo que permanecía oculto bajo tierra: así se descubrió el templo de Mitra en 1954.',
      'Above lies the city we know today. Beneath the tarmac stretches a maze of cables, fibre-optic lines, gas pipes and water mains. Much of the City was rebuilt following the Blitz of 1940–41. As foundations were dug for new buildings, the buried past came to light once more. That is how the Temple of Mithras was discovered in 1954.'),
    finds: T(['Cimientos de hormigón', 'Conducciones', 'Escombros del Blitz'], ['Concrete foundations', 'Underground utilities', 'Blitz rubble']) },
  { from: 0.5, to: 1.6, name: T('Londres georgiano y victoriano', 'Georgian and Victorian London'), year: 1850, when: '1700–1900', color: '#5a4636', c: '#d4a373',
    text: T('Bajo las calles se suceden sótanos de ladrillo, pozos negros y nuevas alcantarillas. Tras el Gran Hedor de 1858, se construye el sistema de saneamiento de Bazalgette. Generación tras generación, la basura y los escombros se acumulan, elevando el nivel del suelo. Las pipas de arcilla, la loza estampada y los objetos de uso cotidiano permiten fechar estos estratos con una precisión de apenas unas décadas.',
      'Beneath the streets, brick cellars, cesspits and new sewer systems began to reshape the underground city. Following the Great Stink of 1858, Joseph Bazalgette’s vast sewer network transformed London’s sanitation. Generation after generation added rubbish and building debris, gradually raising the ground level. Clay pipes, decorated pottery and everyday objects allow archaeologists to date these layers, sometimes to within just a few decades.'),
    finds: T(['Pipas de arcilla', 'Loza estampada', 'Conchas de ostra', 'Botellas'], ['Clay pipes', 'Transfer-printed pottery', 'Oyster shells', 'Bottles']) },
  { k: 'fire', from: 1.6, to: 2.0, name: T('El Gran Incendio', 'The Great Fire'), year: 1666, when: '1666', color: '#2b2420', c: '#ff8a4c',
    text: T('El 2 de septiembre de 1666, el fuego comienza en una panadería de Pudding Lane y se extiende sin control. En apenas cuatro días destruye unas 13.200 casas, 87 iglesias parroquiales y la antigua catedral de San Pablo. Bajo la ciudad queda una capa de ceniza, carbón y tejas calcinadas. Sobre ella se reconstruirá el Londres de ladrillo de Christopher Wren.',
      'On 2 September 1666, fire broke out in a bakery on Pudding Lane and quickly spread beyond control. In just four days, it destroyed around 13,200 houses, 87 parish churches and the old St Paul’s Cathedral. Beneath the city, it left a layer of ash, charcoal and burnt roof tiles. Above it, Christopher Wren’s brick-built London would rise.'),
    finds: T(['Carbón', 'Tejas quemadas', 'Vidrio fundido'], ['Charcoal', 'Burnt roof tiles', 'Molten glass']) },
  { from: 2.0, to: 3.4, name: T('Londres medieval', 'Medieval London'), year: 1200, when: '886–1600', color: '#6b543d', c: '#c9a76b',
    text: T('En el año 886, Alfredo el Grande recupera el antiguo recinto amurallado romano y la ciudad comienza a renacer dentro de sus murallas. Surgen casas de madera sobre cimientos de piedra y crecen los pozos, las letrinas y las iglesias parroquiales. Hacia 1300, unas 80.000 personas viven aquí, mientras los muelles ganan terreno al Támesis mediante sucesivos rellenos.',
      'In AD 886, Alfred the Great reoccupied the old Roman walled enclosure, and the city began to flourish once more within its ancient defences. Timber houses rose on stone foundations, while wells, cesspits and parish churches spread throughout the streets. By around 1300, some 80,000 people lived here, as the riverfront expanded out into the Thames through successive layers of reclaimed land.'),
    finds: T(['Zapatos de cuero', 'Cerámica vidriada', 'Insignias de peregrino', 'Monedas'], ['Leather shoes', 'Glazed pottery', 'Pilgrim badges', 'Coins']) },
  { k: 'dark', from: 3.4, to: 4.1, name: T('Tierra oscura', 'The Dark Earth'), year: 700, when: T('Siglos III–IX', '3rd–9th centuries'), color: '#29231e', c: '#9c9384',
    text: T('Una capa oscura y homogénea comienza a cubrir las ruinas romanas. Durante siglos se acumulan madera podrida, paja, restos de viviendas, huertos y basura. Su formación comienza en época romana y continúa durante el abandono de la ciudad. Mientras tanto, los sajones establecen nuevos asentamientos fuera de las antiguas murallas, en Lundenwic, cerca del actual Covent Garden.',
      'A dark, remarkably uniform layer gradually began to cover the Roman ruins. Over centuries, it accumulated decaying timber, thatch, household waste, garden soil and rubbish. Its formation began in Roman times and continued as the city declined. Meanwhile, the Saxons established new settlements beyond the old Roman walls, in Lundenwic, near today’s Covent Garden.'),
    finds: T(['Restos orgánicos', 'Cerámica tardorromana', 'Huesos de animales'], ['Organic remains', 'Late Roman pottery', 'Animal bones']) },
  { k: 'roman', from: 4.1, to: 5.9, name: T('Londinium romana', 'Roman Londinium'), year: 200, when: T('c. 70–400 d. C.', 'c. AD 70–400'), color: '#8a6a4b', c: '#e3b27a',
    text: T('Sobre las ruinas surge una nueva ciudad, y después otra. Cada reconstrucción se levanta sobre los restos de la anterior. Aparecen suelos de mortero y mosaico, paredes pintadas, muros de piedra de ragstone de Kent y tejados de teja. Hacia el año 125, un gran incendio deja una nueva capa de restos quemados.',
      'A new city rose from the ruins, and then another. Each rebuilding phase was laid over the remains of the one before it. Mortar and mosaic floors, painted walls, Kentish ragstone buildings and tiled roofs transformed the city. Around AD 125, a major fire left yet another layer of destruction buried beneath the streets.'),
    finds: T(['Mosaicos', 'Terra sigillata', 'Ánforas', 'Monedas', 'Tablillas de escritura'], ['Mosaics', 'Terra sigillata', 'Amphorae', 'Coins', 'Writing tablets']) },
  { from: 5.9, to: 6.25, name: T('La capa roja de Boudica', 'Boudica’s Red Layer'), year: 61, when: T('60–61 d. C.', 'AD 60–61'), color: '#9c3a22', c: '#ff6a2b',
    text: T('La rebelión de Boudica arrasa Londinium y reduce gran parte de la ciudad a cenizas. El fuego calcina el barro de las paredes y deja una característica capa rojiza, de apenas unos centímetros, que aparece por toda la City. Un horizonte arqueológico que permite fechar con gran precisión los restos que la rodean.',
      'Boudica’s rebellion swept through Londinium, leaving much of the city in ruins. The flames baked the clay walls red, creating a distinctive layer, just a few centimetres thick, found across the City. This archaeological horizon provides a remarkably precise marker for dating the remains above and below it.'),
    finds: T(['Barro cocido rojo', 'Cerámica quemada', 'Granos carbonizados'], ['Red-baked clay', 'Burnt pottery', 'Carbonised grains']) },
  { from: 6.25, to: 6.7, name: T('El primer Londinium', 'The First Londinium'), year: 50, when: T('c. 47–60 d. C.', 'c. 47–60 AD'), color: '#7c6448', c: '#e3b27a',
    text: T('Londinium nace hacia el año 47, junto al primer puente sobre el Támesis. Un desagüe de madera, fechado mediante dendrocronología en el año 47 d. C., confirma la antigüedad de sus primeros asentamientos. A su alrededor surgen calzadas de grava, casas de barro y madera, almacenes y el primer puerto.',
      'Londinium emerged around AD 47, beside the first bridge across the Thames. A timber drain, dated to AD 47 through dendrochronology, confirms the age of its earliest settlement. Around it, gravel roads, timber-and-clay houses, warehouses and the first harbour began to take shape.'),
    finds: T(['Desagües de madera', 'Calzadas de grava', 'Cerámica importada'], ['Timber drains', 'Gravel roads', 'Imported pottery']) },
  { k: 'gravel', from: 6.7, to: 8.2, name: T('Grava natural del Támesis', 'Natural Thames gravel'), year: 43, when: T('antes del 47 d.C.', 'before AD 47'), color: '#b59a6c', c: '#f0dcb0',
    text: T('Grava y arena que el Támesis depositó durante la Edad de Hielo, coronadas por un limo fino (brickearth). Forman las dos colinas secas, Ludgate Hill y Cornhill, que hicieron posible la ciudad. Debajo está la arcilla de Londres, de unos 50 millones de años. Aquí ya no hay ciudad.',
      'Gravel and sand laid down by the Thames in the Ice Age, capped by fine silt (brickearth). They form the two dry hills, Ludgate Hill and Cornhill, that made the town possible. Beneath lies the London Clay, some 50 million years old. Here, there is no city any more.'),
    finds: T(['grava', 'arena', 'brickearth'], ['gravel', 'sand', 'brickearth']) },
];

const noise = (seed, base) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${base}' numOctaves='3' seed='${seed}'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E")`;

export function initStrata() {
  const col = document.getElementById('strata');
  const notesEl = document.getElementById('strataNotes');
  const depthNum = document.getElementById('depthNum');
  const caveat = document.querySelector('.strata-caveat');
  if (!col) return;

  const top = LAYERS[0].from, bottom = LAYERS.at(-1).to;
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  LAYERS.forEach((L, i) => {
    const d = document.createElement('div');
    d.className = 'stratum';
    d.dataset.i = i;
    d.style.background = L.sky ? 'linear-gradient(#12100e, #1a1512)' : L.color;
    if (!L.sky) {
      d.style.setProperty('--tex', noise(i + 2, i === 3 || i === 5 ? 0.04 : 0.9));
    }
    if (L.sky) { // el título «Nivel de la calle actual» sigue encima del asfalto y se va por arriba al bajar
      d.innerHTML = `<p class="street-title in-strata">${T('Nivel de la calle actual', 'Today’s street level')}</p>`;
    }
    col.appendChild(d);

    if (!L.sky) {
      const n = document.createElement('div');
      n.className = 'strata-note';
      n.style.setProperty('--c', L.c);
      n.innerHTML = `<span class="k">${L.when} · ${fmt(L.from, 1)}–${fmt(L.to, 1)} m</span><h4>${L.name}</h4><p>${L.text}</p>` +
        (L.finds ? `<p class="sf-k">${T('Qué aparece', 'What we find')}</p><ul class="strata-finds">${L.finds.map((f) => `<li>${f}</li>`).join('')}</ul>` : '');
      notesEl.appendChild(n);
    }
  });
  const notes = [...notesEl.children];
  const strata = [...col.children];

  let pxPerM = 0;
  const stones = (L, i, w, h) => {
    seed = 3 + i * 17;
    const grav = L.k === 'gravel', rom = L.k === 'roman';
    const n = Math.round((w * h) / (grav ? 900 : rom ? 5000 : L.k === 'dark' ? 60000 : 14000));
    let svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;inset:0">`;
    for (let k = 0; k < n; k++) {
      const x = rnd() * w, y = rnd() * h, r = 2 + rnd() * (grav ? 7 : 12);
      const fill = rom && rnd() < 0.3 ? '#a8452a' : L.k === 'fire' ? 'rgba(255,120,60,.25)' : 'rgba(255,240,220,.16)';
      svg += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${r.toFixed(1)}" ry="${(r * (0.45 + rnd() * 0.35)).toFixed(1)}" transform="rotate(${(rnd() * 40 - 20).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="${fill}"/>`;
    }
    if (rom) { // fragmento de mosaico, ánfora y muro
      const cx = w * 0.36, cy = h * 0.7;
      for (let k = 0; k < 160; k++) svg += `<rect x="${cx + (k % 32) * 9}" y="${cy + Math.floor(k / 32) * 9}" width="8" height="8" fill="${['#e9e2d0', '#2f2c2a', '#a5452f', '#c79a3d'][(k * 7 + Math.floor(k / 32)) % 4]}"/>`;
      svg += `<path d="M${w * 0.5} ${h * 0.3} q 30 -40 60 0 l -8 50 q -22 14 -44 0 Z" fill="#b8704a" opacity=".85"/>`;
      for (let k = 0; k < 5; k++) svg += `<rect x="${w * 0.12}" y="${h * 0.2 + k * 22}" width="120" height="${k % 3 === 2 ? 8 : 18}" fill="${k % 3 === 2 ? '#a5452f' : '#9d9483'}"/>`;
    }
    if (L.k === 'fire') svg += `<rect x="${w * 0.4}" y="${h * 0.35}" width="200" height="12" fill="#1a1512" transform="rotate(-4 ${w * 0.4} ${h * 0.35})"/>`;
    return svg + '</svg>';
  };
  const layout = () => {
    pxPerM = innerHeight * 0.62;
    strata.forEach((d, i) => {
      const L = LAYERS[i];
      const h = (L.to - L.from) * pxPerM + 1;
      d.style.top = `${(L.from - top) * pxPerM}px`;
      d.style.height = `${h}px`;
      if (!L.sky) d.innerHTML = stones(L, i, innerWidth, h);
    });
    col.style.height = `${(bottom - top) * pxPerM}px`;
  };
  layout();
  addEventListener('resize', layout);

  const sec = document.getElementById('descent');
  const state = { p: 0 };
  let active = -1;
  const update = () => {
    // profundidad en el centro de la pantalla
    const depth = top + 0.5 * innerHeight / pxPerM + state.p * (bottom - top - innerHeight / pxPerM);
    const shown = Math.max(0, depth);
    col.style.transform = `translateY(${-(depth - top) * pxPerM + innerHeight / 2}px)`;
    depthNum.textContent = (shown > 0 ? '−' : '') + fmt(shown, 1);
    const idx = LAYERS.findIndex((L) => depth >= L.from && depth < L.to);
    if (idx !== active) {
      active = idx;
      notes.forEach((n, i) => n.classList.toggle('on', i === idx - 1));
    }
    caveat.style.display = depth > 0.2 ? 'block' : 'none';
    if (idx >= 0) sec.dataset.year = LAYERS[idx].year;
  };
  // Relevo con la portada: el descenso solo se muestra cuando llega arriba del todo,
  // y su primer fotograma coincide con el último de la portada.
  ScrollTrigger.create({ trigger: sec, start: 'top top+=1', end: 'bottom top', onToggle: (st) => sec.classList.toggle('live', st.isActive) });
  gsap.to(state, {
    p: 1, ease: 'none', onUpdate: update,
    scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.4 },
  });
  update();
}
