import { T } from '../i18n.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { geoMercator, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import landTopo from 'world-atlas/land-50m.json';
import {
  towns, thamesLong, romanThames, southMarsh, islands, walbrook, fleet, hills, modernThames,
} from '../data.js';
import { cityProjector, pathOf, defs } from './localmap.js';

// Vistas del mapa. Capítulo I (#geo): 0 → 5. Capítulo II (#site): 6 → 7.
const KEYS = [
  { c: [1.25, 51.0], span: 2.4, label: T('Escala: el Canal', 'Scale: the Channel'), bar: 70 },
  { c: [0.5, 51.3], span: 3.6, label: T('Escala: sureste de Britania', 'Scale: south-east Britannia'), bar: 80 },
  { c: [9, 47], span: 34, label: T('Escala: Imperio', 'Scale: Empire'), bar: 120 },
  { fit: [[-5.75, 49.95], [1.8, 54.9]], c: [-2.2, 52.5], span: 9, label: T('Escala: Britania', 'Scale: Britannia'), bar: 90 },
  // 4 y 5: mismo encuadre (de la Galia a Camulodunum); en la 4 se ve el desembarco y el Medway, en la 5 el resto del camino
  { fit: [[-0.45, 50.62], [1.95, 51.98]], c: [0.75, 51.3], span: 3.2, label: T('Escala: sureste de Britania', 'Scale: south-east Britannia'), bar: 80 },
  { fit: [[-0.45, 50.62], [1.95, 51.98]], c: [0.75, 51.3], span: 3.2, label: T('Escala: sureste de Britania', 'Scale: south-east Britannia'), bar: 80 },
  { c: [-0.35, 51.52], span: 2.2, label: T('Escala: valle del Támesis', 'Scale: Thames valley'), bar: 70 },
  { c: [-0.09, 51.512], span: 0.06, label: T('Escala: 3 km', 'Scale: 3 km'), bar: 50 },
];
const LAST = KEYS.length - 1;
// El Támesis sin sus dos últimos puntos: con la costa simplificada del mapa, ese tramo final se pega al litoral.
const THAMES_MAP = thamesLong.slice(0, -2);

// Expediciones de César. Salida: Portus Itius (ubicación discutida; Boulogne la más citada).
// 55 a.C.: frente a Dover (acantilados ocupados) → costa abajo hasta la playa entre Deal y Walmer.
const PORTUS_ITIUS = coast([1.58, 50.74]);
const DEAL = coast([1.4, 51.2]);
const CAESAR55 = [PORTUS_ITIUS, [1.5, 50.95], [1.36, 51.09], [1.47, 51.15], DEAL];
// 54 a.C.: Pegwell Bay (hipótesis de Ebbsfleet, 2017) → Bigbury, en el Stour → cruce del Támesis (lugar desconocido) → ¿Wheathampstead?
const PEGWELL = coast([1.37, 51.32]);
const CAESAR54 = [PORTUS_ITIUS, [1.62, 51.05], [1.5, 51.27], PEGWELL];
const CAESAR54_LAND = [PEGWELL, [1.03, 51.27], [0.6, 51.32], [0.15, 51.38], [-0.12, 51.43], [-0.22, 51.47], [-0.26, 51.6], [-0.29, 51.8]];
const WHEATHAMPSTEAD = [-0.29, 51.81];
// Ruta probable de la invasión del 43: Rutupiae → Medway → Támesis → Camulodunum
// Rutupiae (Richborough) estaba en la costa, junto al canal de Wantsum; en este mapa simplificado se pone sobre el litoral
const RUTUPIAE = coast([1.33, 51.29]);
const GESORIACUM = coast([1.61, 50.73]); // Boulogne: puerto de salida probable (Dión Casio no lo nombra)
const INV_SEA = [GESORIACUM, [1.75, 50.98], [1.62, 51.2], RUTUPIAE];
const INV_A = [RUTUPIAE, [1.08, 51.28], [0.75, 51.33], [0.5, 51.37]];                  // hasta el Medway
const INV_B = [[0.5, 51.37], [0.3, 51.44], [0.25, 51.5], [0.45, 51.68], [0.9, 51.89]]; // Támesis → Camulodunum

var landCache; // var: se usa al cargar el módulo (coast) antes de esta línea
function europeLand() {
  if (landCache) return landCache;
  const land = feature(landTopo, landTopo.objects.land);
  const polys = [];
  land.features.forEach((f) => {
    const geoms = f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates];
    geoms.forEach((poly) => {
      const ring = poly[0];
      if (ring.some(([x, y]) => x > -30 && x < 45 && y > 25 && y < 72)) polys.push(poly);
    });
  });
  landCache = { type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: polys } };
  return landCache;
}
export { europeLand };

// Puertos de salida y lugares de desembarco: siempre sobre la línea de costa del mapa (el contorno es simplificado,
// así que las coordenadas reales pueden caer tierra adentro o en el mar). Devuelve el punto del litoral más cercano.
function coast(ll) {
  const k = Math.cos((ll[1] * Math.PI) / 180);
  let best = null;
  for (const poly of europeLand().geometry.coordinates) for (const ring of poly) for (let i = 1; i < ring.length; i++) {
    const a = ring[i - 1], b = ring[i];
    if (Math.abs(a[0] - ll[0]) > 1.5 || Math.abs(a[1] - ll[1]) > 1) continue;
    const ax = a[0] * k, ay = a[1], dx = b[0] * k - ax, dy = b[1] - ay, px = ll[0] * k, py = ll[1];
    const u = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
    const x = ax + u * dx, y = ay + u * dy, d = Math.hypot(x - px, y - py);
    if (!best || d < best[0]) best = [d, [x / k, y]];
  }
  return best ? best[1] : ll;
}

// Pueblos britanos hacia el 43 d.C. (centro aproximado de su territorio; según Ptolomeo y la distribución de monedas)
const TRIBES = [
  ['Cantiaci', [0.95, 51.15]], ['Regni', [-0.55, 50.95]], ['Atrebates', [-1.35, 51.3]], ['Catuvellauni', [-0.55, 51.95]],
  ['Trinovantes', [0.7, 52.12]], ['Iceni', [0.9, 52.6]], ['Corieltauvi', [-0.9, 52.85]], ['Dobunni', [-2.15, 51.8]],
  ['Durotriges', [-2.4, 50.8]], ['Dumnonii', [-4.1, 50.55]], ['Silures', [-3.35, 51.7]], ['Ordovices', [-3.8, 52.85]],
  ['Cornovii', [-2.6, 52.7]], ['Brigantes', [-2.0, 54.25]], ['Parisi', [-0.8, 53.95]],
];

// Ríos (aproximados, de la fuente a la desembocadura)
const RHINE = [[9.0, 46.6], [9.55, 47.2], [9.4, 47.6], [8.6, 47.6], [7.6, 47.56], [7.75, 48.58], [8.45, 49.49], [8.27, 50.0], [7.6, 50.36],
  [7.1, 50.73], [6.95, 50.94], [6.77, 51.23], [6.76, 51.43], [6.6, 51.66], [6.25, 51.84], [5.86, 51.85], [5.12, 52.09], [4.49, 52.16], [4.4, 52.22]];
const DANUBE = [[8.5, 47.95], [9.99, 48.4], [11.42, 48.76], [12.1, 49.02], [13.46, 48.57], [14.29, 48.31], [16.37, 48.21], [17.11, 48.14],
  [18.74, 47.79], [19.04, 47.5], [18.9, 46.4], [18.68, 45.99], [19.0, 45.35], [19.85, 45.25], [20.45, 44.82], [21.6, 44.65], [22.5, 44.6],
  [22.88, 43.99], [24.0, 43.72], [24.9, 43.7], [25.95, 43.85], [27.26, 44.12], [28.03, 44.34], [27.97, 45.27], [28.05, 45.43], [28.8, 45.17], [29.7, 45.2]];

// Imperio romano hacia el 43 d.C. (aproximado): la frontera sigue el Rin y el Danubio; Britannia y Germania quedan fuera.
// Por la costa el polígono va por el mar, así que al recortarlo con la tierra sólo se ven las fronteras terrestres.
const EMPIRE_43 = [
  [-12, 35], [-12, 44], [-6, 48.6], [-2, 49.8], [0.5, 50.4], [1.3, 50.85], [1.6, 51.05], [2.3, 51.4], [2.6, 51.6], [4.0, 52.35],
  ...RHINE.slice().reverse().slice(0, 15), // del mar al lago de Constanza, río arriba
  [9.4, 47.6], [9.2, 48.0], ...DANUBE.slice(1),
  [30, 44], [41.5, 41.5], [44, 39], [40, 37], [38.5, 33], [35.5, 29.5], [34, 27], [33, 23], [25, 29.5], [20, 30.5],
  [10, 31], [0, 33], [-10, 30], [-12, 35],
];

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function initGeo(section) {
  const svg = section.querySelector('.geo-map');
  const site = section.querySelector('.site-map'); // solo en el capítulo II
  const scaleLabel = section.querySelector('.geo-scale span');
  const scaleBar = section.querySelector('.geo-scale i');
  const uid = section.id;
  const land = europeLand();
  // Irlanda en su propia capa (por si hay que destacarla u ocultarla en alguna vista)
  const inIreland = (poly) => poly[0].every(([x, y]) => x > -10.8 && x < -5.3 && y > 51.3 && y < 55.5);
  const polys = land.geometry.coordinates;
  const landNoIrl = { type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: polys.filter((p) => !inIreland(p)) } };
  const ireland = { type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: polys.filter(inIreland) } };
  const grat = geoGraticule10();
  const proj = geoMercator();
  const path = geoPath(proj);
  let W = 0, H = 0;

  svg.innerHTML = `
    <defs><clipPath id="landClip-${uid}"><path class="land-clip"/></clipPath>
      <marker id="arrow-${uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#b4532a"/></marker></defs>
    <path class="grat"/><path class="land"/><path class="land"/><path class="empire" clip-path="url(#landClip-${uid})"/><path class="big-river"/><g class="empire-labels"></g><g class="tribes"></g><path class="rome-arrow"/>
    <path class="thames" clip-path="url(#landClip-${uid})"/><g class="caesar"></g><g class="invasion"></g><g class="towns"></g><g class="tide"></g>`;
  const [, gGrat, gLand, gIrl, gEmpire, gRivers, gEmpLab, gTribes, gArrow, gThames, gCaesar, gInv, gTowns, gTide] = svg.children;
  const gClip = svg.querySelector('.land-clip');
  const empire = { type: 'Feature', geometry: { type: 'Polygon', coordinates: [EMPIRE_43] } };
  const arrowRef = `url(#arrow-${uid})`;

  // show: [aparece, desaparece] en unidades de vista (t)
  const townList = [
    { n: 'Dover', ll: towns.Dubris, show: [-1, 0.5], left: true },
    { n: 'Deal–Walmer', ll: DEAL, show: [-1, 0.5], far: true },
    { n: T('Pegwell Bay|posible desembarco', 'Pegwell Bay|possible landing'), ll: PEGWELL, show: [0.7, 1.5], up: true },
    { n: T('Bigbury (Stour)', 'Bigbury (Stour)'), ll: [1.03, 51.27], show: [0.7, 1.5], below: true },
    { n: T('¿Wheathampstead? · Casivelauno', 'Wheathampstead? · Cassivellaunus'), ll: WHEATHAMPSTEAD, show: [0.7, 1.5] },
    { n: T('Roma', 'Rome'), ll: [12.5, 41.9], show: [1.7, 2.7], main: true },
    { n: 'Camulodunum', ll: towns.Camulodunum, show: [2.7, 5.6] },
    { n: T('Gesoriacum (Boulogne)|salida probable', 'Gesoriacum (Boulogne)|probable departure'), ll: GESORIACUM, show: [3.6, 5.6], up: true },
    { n: T('Rutupiae|desembarco probable', 'Rutupiae|probable landing'), ll: RUTUPIAE, show: [3.6, 5.6], up: true },
    { n: T('Londinium (aún no existe)', 'Londinium (not yet founded)'), ll: [-0.09, 51.51], show: [3.6, 5.7], main: true, left: true },
    { n: 'Londinium', ll: [-0.09, 51.51], show: [5.7, 7.0], main: true, up: true },
  ];
  gTowns.innerHTML = townList.map((t) => `<g class="town ${t.main ? 'main' : ''}"><circle r="4"/>${t.up ? `<text x="0" y="${-12 - 14 * (t.n.split('|').length - 1)}" text-anchor="middle" class="up">${t.n.split('|').map((s, i) => `<tspan x="0" dy="${i ? 14 : 0}">${s}</tspan>`).join('')}</text>` : t.below ? `<text x="0" y="20" text-anchor="middle">${t.n}</text>` : t.left ? `<text x="-8" y="-8" text-anchor="end">${t.n}</text>` : t.far ? `<text x="14" y="-10">${t.n}</text>` : `<text x="8" y="4">${t.n}</text>`}</g>`).join('');
  const townEls = [...gTowns.children];
  const fade = (a, b, c, d, t) => smooth(a, b, t) * (1 - smooth(c, d, t));
  const line = (pts) => path({ type: 'LineString', coordinates: pts }) || '';
  const at = (ll) => proj(ll).map((v) => v.toFixed(1));

  // ilustraciones sobre el mapa: visibles solo cerca de su vista (data-geo-show)
  const figs = [...section.querySelectorAll(".map-figure")].map((el) => ({ el, at: Number(el.dataset.geoShow) }));
  const state = { t: Number(section.dataset.geoStart || 0) };
  function render() {
    const t = state.t;
    const i = Math.min(KEYS.length - 2, Math.floor(t));
    const f = t - i;
    const A = KEYS[i], B = KEYS[i + 1];
    const span = Math.exp(Math.log(A.span) * (1 - f) + Math.log(B.span) * f);
    const c = [A.c[0] + (B.c[0] - A.c[0]) * f, A.c[1] + (B.c[1] - A.c[1]) * f];
    const k = W / ((span * Math.PI) / 180);
    proj.scale(k).center(c).translate([W / 2, H / 2]).clipExtent([[-10, -10], [W + 10, H + 10]]);
    gGrat.setAttribute('d', path(grat) || '');
    if (t < LAST - 0.05) {
      gLand.setAttribute('d', path(landNoIrl) || ''); gIrl.setAttribute('d', path(ireland) || ''); gClip.setAttribute('d', path(land) || '');
    }

    // César: 55 a.C. (t = 0) y 54 a.C. (t = 1). No se dibuja la frontera del 43, que sería anacrónica.
    const co = 1 - smooth(1.25, 1.6, t);
    gCaesar.style.opacity = co;
    if (co > 0) {
      const o55 = 1 - smooth(0.3, 0.7, t), o54 = smooth(0.3, 0.75, t);
      const [gx, gy] = at([2.0, 50.55]);
      // zona del cruce del Támesis (desconocido): entre Brentford y Westminster
      const [qx, qy] = at([-0.2, 51.47]);
      const rx = Math.max(10, Math.abs(at([-0.06, 51.47])[0] - qx));
      gCaesar.innerHTML = `<g style="opacity:${o55}"><path class="caesar-route" d="${line(CAESAR55)}" marker-end="${arrowRef}"/></g>
        <g style="opacity:${o54}"><path class="caesar-route c54" d="${line(CAESAR54)}"/><path class="caesar-route c54" d="${line(CAESAR54_LAND)}" marker-end="${arrowRef}"/>
          <g class="battle-mk" transform="translate(${at([1.03, 51.27]).join(',')}) translate(0,-20)"><circle r="14"/><path class="swords" d="M-7,-7 L6,6 M7,-7 L-6,6 M2.5,7.5 L7.5,2.5 M-2.5,7.5 L-7.5,2.5"/></g>
          <ellipse class="crossing" cx="${qx}" cy="${qy}" rx="${rx}" ry="${rx * 0.6}"/>
          <text class="map-label" x="${qx}" y="${(Number(qy) + rx * 0.6 + 16).toFixed(1)}" text-anchor="middle">${T('¿cruce del Támesis?', 'Thames crossing?')}</text></g>
        <text class="emp-label out" x="${gx}" y="${gy}" text-anchor="middle">${T('GALIA', 'GAUL')}</text>`;
    }

    // Imperio en el 43
    const eo = fade(1.4, 1.9, 2.3, 2.85, t);
    gEmpire.style.opacity = eo; gEmpLab.style.opacity = eo; gRivers.style.opacity = eo;
    if (eo > 0) {
      gEmpire.setAttribute('d', path(empire) || '');
      gRivers.setAttribute('d', path({ type: 'MultiLineString', coordinates: [RHINE, DANUBE] }) || '');
      const lab = (ll, txt, cls = '') => { const [x, y] = proj(ll); return `<text class="emp-label ${cls}" x="${x}" y="${y}" text-anchor="middle">${txt}</text>`; };
      gEmpLab.innerHTML = lab([2.5, 46.2], T('IMPERIO ROMANO', 'ROMAN EMPIRE'), 'big')
        + lab([8.0, 51.0], T('Rin', 'Rhine'), 'river') + lab([15.4, 48.75], T('Danubio', 'Danube'), 'river') + lab([-0.95, 51.18], T('Támesis', 'Thames'), 'river')
        + lab([-1.5, 53.2], T('Britania', 'Britannia'), 'out')
        + lab([12, 52.5], 'Germania', 'out');
    }
    // flecha Roma → Gesoriacum (Boulogne), el puerto de embarque
    const r = proj([12.5, 41.9]), b = proj([1.61, 50.73]);
    gArrow.setAttribute('d', `M${r[0]},${r[1]} Q${(r[0] + b[0]) / 2 - 80},${(r[1] + b[1]) / 2 - 60} ${b[0]},${b[1]}`);
    gArrow.style.opacity = fade(1.5, 1.9, 2.3, 2.8, t);

    // el Támesis, recortado con la tierra del mapa
    gThames.setAttribute('d', line(THAMES_MAP));
    gThames.style.opacity = smooth(0.3, 0.7, t); // oculto en la vista del 55 a.C.
    gThames.style.strokeWidth = 1.6 + smooth(5.5, 6.5, t) * 3;

    // pueblos britanos
    const to = fade(2.35, 2.85, 3.35, 3.75, t);
    gTribes.style.opacity = to;
    if (to > 0) gTribes.innerHTML = TRIBES.map(([n, ll]) => { const [x, y] = proj(ll); return `<text class="tribe" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${n}</text>`; }).join('');

    // ruta probable de la invasión del 43
    const io = fade(3.5, 3.9, 5.35, 5.75, t);   // desembarco y Medway (vistas 4 y 5)
    const ib = smooth(4.35, 4.85, t);            // el resto del camino aparece en la vista 5
    gInv.style.opacity = io;
    if (io > 0) {
      const [mx, my] = at([0.5, 51.37]);
      const [qx, qy] = at([0.22, 51.49]);
      const rx = Math.max(10, Math.abs(at([0.45, 51.49])[0] - qx));
      const [tx, ty] = at([-0.3, 51.36]);
      gInv.innerHTML = `<path class="inv-route" d="${line(INV_SEA)}"/><path class="inv-route" d="${line(INV_A)}" marker-end="${ib > 0.5 ? '' : arrowRef}"/>
        <g style="opacity:${ib}"><path class="inv-route" d="${line(INV_B)}" marker-end="${arrowRef}"/></g>
        <g transform="translate(${mx},${my})"><g class="battle-mk" transform="translate(0,-22)"><circle r="14"/><path class="swords" d="M-7,-7 L6,6 M7,-7 L-6,6 M2.5,7.5 L7.5,2.5 M-2.5,7.5 L-7.5,2.5"/></g><text class="map-label battle-l" x="0" y="20" text-anchor="middle">${T('batalla del Medway', 'battle of the Medway')}</text></g>
        <g style="opacity:${ib}"><ellipse class="crossing" cx="${qx}" cy="${qy}" rx="${rx}" ry="${rx * 0.55}"/>
        <text class="map-label" x="${qx}" y="${(qy - rx * 0.55 - 8).toFixed(1)}" text-anchor="middle">${T('¿cruce del Támesis?', 'Thames crossing?')}</text></g>
        <text class="emp-label river" x="${tx}" y="${ty}" text-anchor="middle">${T('Támesis', 'Thames')}</text>`;
    }

    townEls.forEach((el, j) => {
      const tt = townList[j];
      const [x, y] = proj(tt.ll);
      el.setAttribute('transform', `translate(${x},${y})`);
      const op = smooth(tt.show[0] - 0.2, tt.show[0], t) * (1 - smooth(tt.show[1], tt.show[1] + 0.2, t));
      el.style.opacity = op;
      if (op > 0) keepInside(el.querySelector('text'), x);
    });
    // límite de marea
    const [tx, ty] = proj([-0.125, 51.499]);
    gTide.innerHTML = `<g transform="translate(${tx},${ty})" style="opacity:${fade(5.7, 6.1, 6.6, 6.8, t)}">
      <line x1="0" y1="-26" x2="0" y2="26" stroke="#2a5668" stroke-width="2" stroke-dasharray="3 3"/>
      <g class="tide-row"><text x="-8" y="44" text-anchor="end" class="map-label">${T('← río sin marea', '← non-tidal river')}</text><text x="8" y="44" class="map-label">${T('marea, barcos de mar →', 'tidal, seagoing ships →')}</text></g>
      <text class="tide-title map-label" x="0" y="-36" text-anchor="middle" style="font-weight:500;fill:#2a5668">${T('LÍMITE DE MAREA c. 50 d.C. (WESTMINSTER)', 'TIDAL LIMIT c. AD 50 (WESTMINSTER)')}</text></g>`;
    if (fade(5.7, 6.1, 6.6, 6.8, t) > 0) [gTide.querySelector('.tide-row'), gTide.querySelector('.tide-title')].forEach((el) => keepInside(el, tx));
    figs.forEach(({ el, at }) => { const o = 1 - smooth(0.25, 0.55, Math.abs(t - at)); el.style.opacity = o; el.style.visibility = o > 0.01 ? "visible" : "hidden"; });
    if (site) site.style.opacity = smooth(LAST - 0.45, LAST - 0.05, t);
    svg.style.opacity = 1 - smooth(LAST - 0.25, LAST, t);
    const ki = Math.round(Math.min(LAST, t));
    scaleLabel.textContent = KEYS[ki].label;
    scaleBar.style.width = `${KEYS[ki].bar}px`;
  }

  // que ninguna etiqueta se salga por los lados del mapa (importa en pantallas estrechas)
  function keepInside(text, x) {
    if (!text) return;
    text.removeAttribute('transform');
    // etiqueta a la derecha de su punto que no cabe: pasa al lado izquierdo del punto
    if (text.tagName === 'text') {
      if (!text.dataset.ox) { text.dataset.ox = text.getAttribute('x') || '0'; text.dataset.oa = text.getAttribute('text-anchor') || 'start'; }
      text.setAttribute('x', text.dataset.ox); text.setAttribute('text-anchor', text.dataset.oa);
      const ox = Number(text.dataset.ox);
      if (text.dataset.oa === 'start' && ox > 0 && x + text.getBBox().x + text.getBBox().width > W - 6) {
        text.setAttribute('x', String(-ox)); text.setAttribute('text-anchor', 'end');
      }
    }
    const bb = text.getBBox();
    const left = x + bb.x, right = left + bb.width;
    // en escritorio la tarjeta se monta sobre el borde izquierdo del mapa (150px - 3vw, ver style.css)
    const safeL = innerWidth > 900 ? Math.max(6, 150 - innerWidth * 0.03 + 8) : 6;
    let dx = 0;
    if (right > W - 6) dx = W - 6 - right;
    if (left + dx < safeL) dx = safeL - left;
    if (dx) text.setAttribute('transform', `translate(${dx.toFixed(1)},0)`);
  }

  function drawSite() {
    const w = site.clientWidth, h = site.clientHeight;
    const P = cityProjector(w, h, [[-0.112, 51.4985], [-0.068, 51.522]], 0, 'cover');
    const m = (pts, o) => pathOf(pts, P, o);
    let s = defs;
    s += `<rect width="${w}" height="${h}" fill="#e8dcc3"/>`;
    hills.forEach((hh) => {
      const [x, y] = P.p(hh.c); const r = hh.r * P.k * 1.05;
      s += `<circle class="hill" cx="${x}" cy="${y}" r="${r}"/>`;
      for (let q = 1; q <= 3; q++) s += `<ellipse class="contour" cx="${x}" cy="${y}" rx="${r * (1 - q * 0.22)}" ry="${r * (1 - q * 0.22) * 0.8}"/>`;
    });
    s += `<path class="marsh" d="${m(southMarsh, { closed: true })}"/>`;
    s += `<path class="water" d="${m(romanThames, { closed: true, smooth: true })}"/>`;
    islands.forEach((isl) => { s += `<path class="island" d="${m(isl, { closed: true, smooth: true })}"/>`; });
    s += `<path class="stream" d="${m(walbrook, { smooth: true })}"/><path class="stream" d="${m(fleet, { smooth: true })}"/>`;
    s += `<path class="water modern" d="${m(modernThames, { closed: true, smooth: true })}"/>`;
    const L = (ll, txt, cls = '', anchor = 'middle') => { const [x, y] = P.p(ll); return `<text class="site-label ${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${txt}</text>`; };
    s += L([-0.0838, 51.5138], 'Cornhill') + L([-0.0990, 51.5146], 'Ludgate Hill');
    s += L([-0.0893, 51.5162], 'Walbrook', '', 'start') + L([-0.1035, 51.5185], 'Fleet', '', 'start');
    s += L([-0.074, 51.5068], T('Támesis', 'Thames'), 'water-l');
    s += L([-0.0905, 51.5042], T('islas de grava', 'gravel islands')) + L([-0.072, 51.5005], T('marismas', 'marshes'));
    const [mx, my] = P.p([-0.1, 51.5079]);
    s += `<text class="map-label" x="${mx}" y="${my}" style="fill:#2a5668">${T('‐ ‐ orilla actual', '‐ ‐ modern bank')}</text>`;
    // escala
    const bar = 500 * P.k;
    s += `<g transform="translate(${w - bar - 40},${h - 40})"><line x2="${bar}" stroke="#1c1814" stroke-width="2"/><text class="map-label" y="-8">500 m</text></g>`;
    site.innerHTML = s;
  }

  // vistas con «fit»: encuadre calculado para que quepa esa zona entera, dejando libre la franja que tapa la tarjeta
  const mercY = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
  function fitKeys() {
    const cover = innerWidth > 900 ? Math.max(0, 150 - innerWidth * 0.03) : 0;
    const w = Math.max(100, W - cover);
    KEYS.forEach((k) => {
      if (!k.fit) return;
      const [[x0, y0], [x1, y1]] = k.fit;
      const dy = mercY(y1) - mercY(y0);
      const spanFit = Math.max(x1 - x0, (dy * 180) / Math.PI * (w / H)) * 1.08;
      k.span = spanFit * (W / w);
      const ym = (mercY(y0) + mercY(y1)) / 2;
      const lat = (2 * Math.atan(Math.exp(ym)) - Math.PI / 2) * 180 / Math.PI;
      k.c = [(x0 + x1) / 2 - (cover / 2) * (k.span / W), lat];
    });
  }
  const resize = () => {
    W = svg.clientWidth; H = svg.clientHeight;
    fitKeys();
    if (site) drawSite();
    render();
  };
  resize();
  addEventListener('resize', resize);

  // progreso por pasos con mesetas
  const steps = [...section.querySelectorAll('.step')];
  const targets = steps.map((s) => Number(s.dataset.geo));
  // Móvil y tablet en vertical: el mapa está arriba y el texto pasa por debajo, así que cada tarjeta
  // mueve el mapa a su vista cuando entra en la zona de lectura (las tarjetas tienen alturas muy distintas).
  if (matchMedia('(max-width: 900px)').matches) {
    let tween;
    const go = (v) => { if (tween) tween.kill(); tween = gsap.to(state, { t: v, duration: 0.9, ease: 'power2.inOut', onUpdate: render }); };
    steps.forEach((step, j) => {
      ScrollTrigger.create({ trigger: step, start: 'top 72%', end: 'bottom 72%', onToggle: (s) => { if (s.isActive) go(targets[j]); } });
    });
    return;
  }
  const tl = gsap.timeline({
    scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
    onUpdate: render,
  });
  targets.forEach((v, j) => {
    if (j > 0) tl.to(state, { t: v, duration: 1, ease: 'power1.inOut' });
    else if (v !== state.t) tl.to(state, { t: v, duration: 0.5, ease: 'power1.out' }); // entrada rápida al primer paso
    tl.to(state, { t: v, duration: 0.6 });
  });
}
