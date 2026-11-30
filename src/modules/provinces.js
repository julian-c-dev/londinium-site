import { geoMercator, geoPath } from 'd3-geo';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { T } from '../i18n.js';
import { europeLand } from './geo.js';

// Divisiones de Britannia (límites muy aproximados, como en los mapas del Museum of London).
const N = 55.0, S = 49.5, Wl = -6.5, El = 2.2;
const LINE_N = [[Wl, 53.35], [-3.2, 53.35], [-2.0, 53.2], [-1.0, 52.95], [0.4, 52.85], [El, 52.85]]; // Superior / Inferior
const STAGES = [
  { t: () => T('Finales del s. I', 'Late 1st century'), sub: () => T('una provincia', 'one province'),
    regions: [{ c: '#c86a4a', pts: [[Wl, N], [El, N], [El, S], [Wl, S]], name: 'BRITANNIA' }],
    caps: [{ n: 'Londinium', ll: [-0.09, 51.51], prov: true }] },
  { t: () => T('c. 200 d.C.', 'c. AD 200'), sub: () => T('dos provincias', 'two provinces'),
    regions: [
      { c: '#6f9a5a', pts: [[Wl, N], [El, N], ...LINE_N.slice().reverse()], name: 'INFERIOR', at: [-1.9, 54.3] },
      { c: '#c86a4a', pts: [...LINE_N, [El, S], [Wl, S]], name: 'SUPERIOR', at: [-2.6, 51.9] }],
    caps: [{ n: 'Londinium', ll: [-0.09, 51.51], prov: true }, { n: 'Eboracum', ll: [-1.08, 53.96], prov: true }] },
  { t: () => T('c. 300 d.C.', 'c. AD 300'), sub: () => T('cuatro provincias', 'four provinces'),
    regions: [
      { c: '#6f9a5a', pts: [[Wl, N], [El, N], ...LINE_N.slice().reverse()], name: 'SECUNDA', at: [-1.9, 54.3] },
      { c: '#d6a24a', pts: [[Wl, 53.35], [-3.2, 53.35], [-2.0, 53.2], [-1.6, 53.1], [-1.6, S], [Wl, S]], name: 'PRIMA', at: [-3.6, 52.0] },
      { c: '#b88a6a', pts: [[-1.6, 53.1], [-1.0, 52.95], [0.4, 52.85], [El, 52.85], [El, 52.15], [-1.6, 52.15]], name: 'FLAVIA', at: [-0.6, 52.6] },
      { c: '#c86a4a', pts: [[-1.6, 52.15], [El, 52.15], [El, S], [-1.6, S]], name: 'MAXIMA', at: [-0.4, 51.15] }],
    caps: [{ n: 'Londinium / Augusta', ll: [-0.09, 51.51], prov: true, dio: true }, { n: 'Eboracum', ll: [-1.08, 53.96], prov: true },
      { n: 'Lindum', ll: [-0.54, 53.23], prov: true }, { n: 'Corinium', ll: [-1.97, 51.72], prov: true }] },
];

export function initProvinces(section) {
  const box = document.getElementById('provMaps');
  if (!box) return;
  const land = europeLand();
  const draw = () => {
    const w = Math.min(340, (box.clientWidth - 40) / 3), h = w * 1.25;
    box.innerHTML = STAGES.map((st, i) => {
      const proj = geoMercator().fitExtent([[6, 6], [w - 6, h - 6]], { type: 'MultiPoint', coordinates: [[-5.8, 49.95], [1.8, 49.95], [-5.8, 55.6], [1.8, 55.6]] });
      const path = geoPath(proj);
      const P = (ll) => proj(ll).map((v) => v.toFixed(1)).join(',');
      const id = `provClip${i}`;
      let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><clipPath id="${id}"><path d="${path(land)}"/></clipPath></defs>`;
      s += `<path d="${path(land)}" class="pv-land"/>`;
      s += `<g clip-path="url(#${id})">${st.regions.map((r) => `<polygon points="${r.pts.map(P).join(' ')}" fill="${r.c}" class="pv-reg"/>`).join('')}</g>`;
      // Muro de Adriano como límite norte
      s += `<path d="${path({ type: 'LineString', coordinates: [[-3.05, 54.95], [-2.4, 54.98], [-1.53, 54.99]] })}" class="pv-wall"/>`;
      s += st.regions.filter((r) => r.at).map((r) => { const [x, y] = proj(r.at); return `<text class="pv-name" x="${x}" y="${y}" text-anchor="middle">${r.name}</text>`; }).join('');
      s += st.caps.map((c) => { const [x, y] = proj(c.ll); return `<g transform="translate(${x},${y})"><circle r="${c.dio ? 5 : 3.5}" class="${c.dio ? 'pv-dio' : 'pv-cap'}"/><text class="pv-c" x="${c.dio || c.n === 'Londinium' ? -8 : 7}" y="${c.n === 'Londinium' || c.dio ? 14 : 4}" text-anchor="${c.dio || c.n === 'Londinium' ? 'end' : 'start'}">${c.n}</text></g>`; }).join('');
      s += '</svg>';
      return `<figure class="pv" style="transition-delay:${i * 200}ms">${s}<figcaption><b>${st.t()}</b><span>${st.sub()}</span></figcaption></figure>`;
    }).join('');
  };
  draw();
  let to; addEventListener('resize', () => { clearTimeout(to); to = setTimeout(draw, 200); });
  ScrollTrigger.create({ trigger: box, start: 'top 75%', onEnter: () => box.classList.add('in') });
  void section;
}
