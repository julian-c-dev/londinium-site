import { T } from '../i18n.js';
import gsap from 'gsap';
import { geoMercator, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import landTopo from 'world-atlas/land-50m.json';
import {
  towns, thamesLong, romanThames, southMarsh, islands, walbrook, fleet, hills, modernThames,
} from '../data.js';
import { cityProjector, pathOf, defs } from './localmap.js';

const KEYS = [
  { c: [9, 47], span: 34, label: T('Escala: Imperio', 'Scale: Empire'), bar: 120 },
  { c: [-2.6, 53.6], span: 11, label: T('Escala: Britannia', 'Scale: Britannia'), bar: 90 },
  { c: [-0.35, 51.52], span: 2.2, label: T('Escala: valle del Támesis', 'Scale: Thames valley'), bar: 70 },
  { c: [-0.09, 51.512], span: 0.06, label: T('Escala: 3 km', 'Scale: 3 km'), bar: 50 },
];

let landCache;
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

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function initGeo(section) {
  const svg = document.getElementById('geoMap');
  const site = document.getElementById('siteMap');
  const scaleLabel = document.getElementById('geoScaleLabel');
  const scaleBar = document.getElementById('geoScaleBar');
  const land = europeLand();
  const grat = geoGraticule10();
  const proj = geoMercator();
  const path = geoPath(proj);
  let W = 0, H = 0;

  svg.innerHTML = `
    <path class="grat"/><path class="land"/><path class="rome-arrow"/>
    <path class="thames"/><g class="towns"></g><g class="tide"></g>`;
  const [gGrat, gLand, gArrow, gThames, gTowns, gTide] = svg.children;

  const townList = [
    { n: T('Roma', 'Rome'), ll: [12.5, 41.9], show: [0, 0.8], main: true },
    { n: 'Camulodunum', ll: towns.Camulodunum, show: [0.6, 2.6] },
    { n: 'Verulamium', ll: towns.Verulamium, show: [0.8, 2.6] },
    { n: T('Rutupiae (desembarco)', 'Rutupiae (landing)'), ll: towns.Rutupiae, show: [0.6, 2.6] },
    { n: 'Eboracum', ll: towns.Eboracum, show: [0.6, 1.6] },
    { n: T('aquí: Londres', 'here: London'), ll: [-0.09, 51.51], show: [0, 2.8], main: true },
  ];
  gTowns.innerHTML = townList.map((t) => `<g class="town ${t.main ? 'main' : ''}"><circle r="4"/><text x="8" y="4">${t.n}</text></g>`).join('');
  const townEls = [...gTowns.children];

  const state = { t: 0 };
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
    if (t < 2.95) gLand.setAttribute('d', path(land) || '');
    const th = proj.stream ? path({ type: 'LineString', coordinates: thamesLong }) : '';
    gThames.setAttribute('d', th || '');
    gThames.style.opacity = smooth(1.2, 1.9, t);
    gThames.style.strokeWidth = 1.5 + smooth(1.5, 2.5, t) * 3;
    // flecha Roma -> Britannia
    const r = proj([12.5, 41.9]), b = proj([1.3, 51.3]);
    gArrow.setAttribute('d', `M${r[0]},${r[1]} Q${(r[0] + b[0]) / 2 - 80},${(r[1] + b[1]) / 2 - 60} ${b[0]},${b[1]}`);
    gArrow.style.opacity = 1 - smooth(0.3, 0.9, t);
    townEls.forEach((el, j) => {
      const tt = townList[j];
      const [x, y] = proj(tt.ll);
      el.setAttribute('transform', `translate(${x},${y})`);
      el.style.opacity = smooth(tt.show[0] - 0.2, tt.show[0], t) * (1 - smooth(tt.show[1], tt.show[1] + 0.2, t));
    });
    // límite de marea
    const [tx, ty] = proj([-0.125, 51.499]);
    gTide.innerHTML = `<g transform="translate(${tx},${ty})" style="opacity:${smooth(1.7, 2.1, t) * (1 - smooth(2.6, 2.8, t))}">
      <line x1="0" y1="-26" x2="0" y2="26" stroke="#2a5668" stroke-width="2" stroke-dasharray="3 3"/>
      <text x="-8" y="44" text-anchor="end" class="map-label">${T('← río sin marea', '← non-tidal river')}</text><text x="8" y="44" class="map-label">${T('marea, barcos de mar →', 'tidal, seagoing ships →')}</text>
      <text x="0" y="-36" text-anchor="middle" class="map-label" style="font-weight:500;fill:#2a5668">${T('LÍMITE DE MAREA c. 50 d.C. (WESTMINSTER)', 'TIDAL LIMIT c. AD 50 (WESTMINSTER)')}</text></g>`;
    site.style.opacity = smooth(2.55, 2.95, t);
    svg.style.opacity = 1 - smooth(2.75, 3.0, t);
    const ki = Math.round(Math.min(3, t));
    scaleLabel.textContent = KEYS[ki].label;
    scaleBar.style.width = `${KEYS[ki].bar}px`;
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
    const [mx, my] = P.p([-0.1095, 51.5079]);
    s += `<text class="map-label" x="${mx}" y="${my}" style="fill:#2a5668">${T('‐ ‐ orilla actual', '‐ ‐ modern bank')}</text>`;
    // escala
    const bar = 500 * P.k;
    s += `<g transform="translate(${w - bar - 40},${h - 40})"><line x2="${bar}" stroke="#1c1814" stroke-width="2"/><text class="map-label" y="-8">500 m</text></g>`;
    site.innerHTML = s;
  }

  const resize = () => {
    W = svg.clientWidth; H = svg.clientHeight;
    drawSite(); render();
  };
  resize();
  addEventListener('resize', resize);

  // progreso por pasos con mesetas
  const steps = [...section.querySelectorAll('.step')];
  const stepTargets = steps.map((s) => Number(s.dataset.geo));
  ScrollTrigger_create(section, steps, stepTargets, state, render);
}

function ScrollTrigger_create(section, steps, targets, state, render) {
  // Cada paso mueve t hacia su valor cuando cruza el centro de la pantalla (scrub).
  const tl = gsap.timeline({
    scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
    onUpdate: render,
  });
  const total = steps.length;
  targets.forEach((v, i) => {
    if (i === 0) { tl.to(state, { t: v, duration: 0.6 }); return; }
    tl.to(state, { t: v, duration: 1, ease: 'power1.inOut' }).to(state, { t: v, duration: 0.6 });
  });
  tl.to(state, { t: 3, duration: 0.6 });
  void total;
}
