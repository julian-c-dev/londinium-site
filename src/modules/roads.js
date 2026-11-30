import { T, tr, fmt } from '../i18n.js';
import gsap from 'gsap';
import { geoMercator, geoPath } from 'd3-geo';
import { roads, towns, fosseWay, hadriansWall, thamesLong, pathLength } from '../data.js';
import { europeLand } from './geo.js';

export function initRoads(section) {
  const svg = document.getElementById('roadsMap');
  const tbody = section.querySelector('#roadsTable tbody');
  const land = europeLand();
  const proj = geoMercator();
  const path = geoPath(proj);

  const data = roads.map((r) => {
    const km = pathLength(r.pts);
    return { ...r, name: tr(r.name), to: tr(r.to), modern: tr(r.modern), km, foot: km / 30, courier: km / 75 };
  });
  const maxFoot = Math.max(...data.map((d) => d.foot));
  tbody.innerHTML = data.map((d) => `<tr data-id="${d.id}"><td>${d.name}</td><td>${d.to}</td><td>${d.modern}</td>
    <td class="num">${Math.round(d.km)}</td>
    <td class="num"><span class="days" style="width:${(d.foot / maxFoot) * 46}px"></span>${fmt(d.foot, 1)} ${T('d', 'd')}</td>
    <td class="num">${fmt(d.courier, 1)} ${T('d', 'd')}</td></tr>`).join('');

  let roadEls = [], lengths = [];
  const state = { p: 0 };

  function draw() {
    const w = svg.clientWidth, h = svg.clientHeight;
    proj.fitExtent([[40, 40], [w - 40, h - 40]], { type: 'MultiPoint', coordinates: [[-5.5, 50.0], [1.8, 50.0], [-3.5, 55.2], [1.8, 55.2]] });
    let s = `<path class="land" d="${path(land)}"/>`;
    s += `<path d="${path({ type: 'LineString', coordinates: thamesLong })}" fill="none" stroke="#7f9fa9" stroke-width="2"/>`;
    s += `<path class="road-other" d="${path({ type: 'LineString', coordinates: fosseWay })}"/>`;
    s += `<path class="road-other" d="${path({ type: 'LineString', coordinates: hadriansWall })}" style="stroke-dasharray:none;stroke-width:3"/>`;
    const [fx, fy] = proj([-2.2, 52.0]);
    s += `<text class="sea-l" x="${fx - 60}" y="${fy}" style="font-size:12px;fill:#6d6458">${T('Fosse Way (no pasa por Londres)', 'Fosse Way (bypasses London)')}</text>`;
    const [hx, hy] = proj([-2.3, 55.08]);
    s += `<text class="sea-l" x="${hx}" y="${hy}" style="font-size:12px;fill:#6d6458">${T('Muro de Adriano', 'Hadrian’s Wall')}</text>`;
    const [sx, sy] = proj([2.3, 53.3]); s += `<text class="sea-l" x="${sx}" y="${sy}">Oceanus Germanicus</text>`;
    const [cx, cy] = proj([-2.2, 50.25]); s += `<text class="sea-l" x="${cx}" y="${cy}">Oceanus Britannicus</text>`;
    s += data.map((d) => `<path class="road" data-id="${d.id}" d="${path({ type: 'LineString', coordinates: d.pts })}"/><path class="road-hit" data-id="${d.id}" d="${path({ type: 'LineString', coordinates: d.pts })}"><title>${d.name}: ${Math.round(d.km)} km</title></path>`).join('');
    s += Object.entries(towns).map(([n, ll]) => {
      const [x, y] = proj(ll); const main = n === 'Londinium';
      return `<g class="town ${main ? 'main' : ''}" transform="translate(${x},${y})"><circle r="${main ? 6 : 3}"/><text x="${main ? 10 : 6}" y="4">${n}</text></g>`;
    }).join('');
    svg.innerHTML = s;
    roadEls = [...svg.querySelectorAll('.road')];
    lengths = roadEls.map((el) => el.getTotalLength());
    roadEls.forEach((el, i) => { el.style.strokeDasharray = lengths[i]; });
    svg.querySelectorAll('.road-hit').forEach((el) => {
      el.addEventListener('mouseenter', () => hl(el.dataset.id));
      el.addEventListener('mouseleave', () => hl(null));
    });
    render();
  }
  function render() {
    roadEls.forEach((el, i) => { el.style.strokeDashoffset = lengths[i] * (1 - Math.min(1, state.p * 1.6 - i * 0.08)); });
  }
  function hl(id) {
    roadEls.forEach((el) => { el.classList.toggle('hl', el.dataset.id === id); el.classList.toggle('dim', id && el.dataset.id !== id); });
    tbody.querySelectorAll('tr').forEach((tr) => tr.classList.toggle('hl', tr.dataset.id === id));
  }
  tbody.querySelectorAll('tr').forEach((tr) => {
    tr.addEventListener('mouseenter', () => hl(tr.dataset.id));
    tr.addEventListener('mouseleave', () => hl(null));
  });
  draw();
  addEventListener('resize', draw);
  gsap.to(state, { p: 1, ease: 'none', onUpdate: render, scrollTrigger: { trigger: section, start: 'top 60%', end: 'center center', scrub: 0.5 } });
}
