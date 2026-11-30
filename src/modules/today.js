import { T, tr } from '../i18n.js';
import gsap from 'gsap';
import {
  sites, romanThames, modernThames, landWall, riverWall, buildings, toLocal, gates, mol,
} from '../data.js';
import { cityProjector, pathOf } from './localmap.js';

// Referencias modernas (aprox.) para orientarse
const LANDMARKS = [
  { n: T('Catedral de San Pablo', 'St Paul’s Cathedral'), c: [-0.0984, 51.5138] }, { n: T('Torre de Londres', 'Tower of London'), c: [-0.0760, 51.5081] },
  { n: 'Bank', c: [-0.0886, 51.5133], st: true }, { n: 'Liverpool St', c: [-0.0823, 51.5178], st: true },
  { n: 'Monument', c: [-0.0862, 51.5108], st: true }, { n: 'Moorgate', c: [-0.0886, 51.5186], st: true },
  { n: 'Barbican', c: [-0.0979, 51.5203], st: true }, { n: 'Blackfriars', c: [-0.1037, 51.5117], st: true },
];
const BRIDGES = [
  [[-0.1043, 51.5106], [-0.1045, 51.5077]], [[-0.0985, 51.5099], [-0.0985, 51.5076]],
  [[-0.0944, 51.5094], [-0.0940, 51.5072]], [[-0.0877, 51.5089], [-0.0880, 51.5068]], [[-0.0754, 51.5064], [-0.0752, 51.5043]],
];

export function initToday(section) {
  const svg = document.getElementById('todayMap');
  const panel = document.getElementById('todayPanel');
  const toggles = document.getElementById('layerToggles');
  const layers = [
    { id: 'modern', label: T('Río y puentes hoy', 'River and bridges today'), sw: '#2a5668', on: true },
    { id: 'roman', label: T('Río en época romana', 'River in Roman times'), sw: '#9fb8c0', on: true },
    { id: 'wall', label: T('Muro romano', 'Roman wall'), sw: '#b4532a', on: true },
    { id: 'roads', label: T('Calles romanas', 'Roman streets'), sw: '#c4973f', on: false },
    { id: 'blds', label: T('Grandes edificios', 'Major buildings'), sw: 'rgba(180,83,42,.5)', on: true },
  ];
  toggles.innerHTML = layers.map((l) => `<label><input type="checkbox" data-l="${l.id}" ${l.on ? 'checked' : ''}><span class="sw" style="background:${l.sw}"></span>${l.label}</label>`).join('');
  toggles.addEventListener('change', (e) => {
    const g = svg.querySelector(`[data-layer="${e.target.dataset.l}"]`);
    if (g) gsap.to(g, { opacity: e.target.checked ? 1 : 0, duration: 0.4 });
  });

  let current = null;
  function draw() {
    const w = svg.clientWidth, h = svg.clientHeight;
    const P = cityProjector(w, h, [[-0.1065, 51.5028], [-0.0735, 51.5210]], 20, 'contain');
    const on = (id) => (layers.find((l) => l.id === id).on && toggles.querySelector(`[data-l="${id}"]`)?.checked !== false ? 1 : 0);
    let s = '<g class="street-grid">';
    for (let x = 0; x < w; x += 40) s += `<line x1="${x}" x2="${x}" y2="${h}"/>`;
    for (let y = 0; y < h; y += 40) s += `<line y1="${y}" y2="${y}" x2="${w}"/>`;
    s += '</g>';
    s += `<g data-layer="roman" style="opacity:${on('roman')}"><path d="${pathOf(romanThames, P, { closed: true, smooth: true })}" fill="#9fb8c0" opacity=".75"/></g>`;
    s += `<g data-layer="modern" style="opacity:${on('modern')}"><path d="${pathOf(modernThames, P, { closed: true, smooth: true })}" fill="none" stroke="#2a5668" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    s += BRIDGES.map((b) => `<path d="${pathOf(b, P)}" stroke="#2a5668" stroke-width="5" opacity=".5"/>`).join('') + '</g>';
    s += `<g data-layer="roads" style="opacity:${on('roads')}">${mol.pre.roads.map((r) => `<path class="road-l" d="${pathOf(r, P)}"/>`).join('')}</g>`;
    // edificios
    const rect = (b) => { const [x, y] = P.p(b.c); return `<rect class="bld" x="${x - (b.w * P.k) / 2}" y="${y - (b.d * P.k) / 2}" width="${b.w * P.k}" height="${b.d * P.k}"/>`; };
    const f = buildings.fort; const [fx0, fy0] = P.p([f.w0, f.n0]); const [fx1, fy1] = P.p([f.e0, f.s0]);
    const [ax, ay] = P.p(buildings.amphitheatre.c);
    s += `<g data-layer="blds" style="opacity:${on('blds')}">${rect(buildings.forum)}${rect(buildings.palace)}
      <rect class="bld" x="${fx0}" y="${fy0}" width="${fx1 - fx0}" height="${fy1 - fy0}" style="fill:none;stroke-dasharray:3 3"/>
      <ellipse class="bld" cx="${ax}" cy="${ay}" rx="${buildings.amphitheatre.rx * P.k}" ry="${buildings.amphitheatre.rz * P.k}"/></g>`;
    s += `<g data-layer="wall" style="opacity:${on('wall')}"><path class="wall-l" d="${pathOf(landWall, P)}"/><path class="wall-l" d="${pathOf(riverWall, P)}" style="stroke-dasharray:6 4;stroke-width:2"/>`;
    s += gates.map((g) => { const [x, y] = P.p(g.c); return `<text x="${x + 6}" y="${y - 6}" style="font:10px var(--mono);fill:#b4532a">${g.name}</text>`; }).join('') + '</g>';
    s += LANDMARKS.map((l) => { const [x, y] = P.p(l.c); return `<g transform="translate(${x},${y})" style="opacity:.75">${l.st ? '<circle r="5" fill="none" stroke="#6d6458" stroke-width="1.5"/>' : '<rect x="-4" y="-4" width="8" height="8" fill="#6d6458"/>'}<text x="8" y="12" style="font:10px var(--mono);fill:#6d6458">${l.n}</text></g>`; }).join('');
    s += sites.map((st, i) => { const [x, y] = P.p(st.c); return `<g class="site" tabindex="0" role="button" aria-label="${tr(st.name)}" data-id="${st.id}" transform="translate(${x},${y})"><circle r="9"/><text class="n" y="3.5">${i + 1}</text><text class="nm" x="13" y="-10">${tr(st.name)}</text></g>`; }).join('');
    const bar = 250 * P.k;
    s += `<g transform="translate(${w - bar - 24},${h - 24})"><line x2="${bar}" stroke="#1c1814" stroke-width="2"/><text y="-6" style="font:10px var(--mono)">250 m</text></g>`;
    svg.innerHTML = s;
    svg.querySelectorAll('.site').forEach((g) => {
      const open = () => select(g.dataset.id);
      g.addEventListener('click', open);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    if (current) select(current);
  }
  function select(id) {
    current = id;
    const st = sites.find((x) => x.id === id);
    const num = sites.indexOf(st) + 1;
    svg.querySelectorAll('.site').forEach((g) => g.classList.toggle('on', g.dataset.id === id));
    panel.innerHTML = `<p class="step-k">${num} · ${tr(st.cat)}</p><h3>${tr(st.name)}</h3><p>${tr(st.text)}</p>
      <dl><div><dt>${T('Cuándo', 'When')}</dt><dd>${tr(st.when)}</dd></div><div><dt>${T('Dónde', 'Where')}</dt><dd>${tr(st.where)}</dd></div></dl>
      <p class="aside">${T('Todos los lugares:', 'All places:')}</p><ul class="today-list">${sites.map((x, i) => `<li data-id="${x.id}"><i>${i + 1}</i>${tr(x.name)}</li>`).join('')}</ul>`;
    panel.querySelectorAll('li').forEach((li) => li.addEventListener('click', () => select(li.dataset.id)));
  }
  draw();
  let to; addEventListener('resize', () => { clearTimeout(to); to = setTimeout(draw, 200); });
  panel.innerHTML += `<ul class="today-list">${sites.map((x, i) => `<li data-id="${x.id}"><i>${i + 1}</i>${tr(x.name)}</li>`).join('')}</ul>`;
  panel.querySelectorAll('li').forEach((li) => li.addEventListener('click', () => select(li.dataset.id)));
  void toLocal; void section;
}
