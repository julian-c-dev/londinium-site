import { T, fmt, era } from '../i18n.js';
import { scaleLinear } from 'd3-scale';
import { area, line, curveMonotoneX } from 'd3-shape';
import gsap from 'gsap';
import { population } from '../data.js';

const EVENTS = [
  [61, 'Boudica'], [122, T('Adriano · incendio', 'Hadrian · fire')], [170, T('Peste antonina', 'Antonine Plague')], [200, T('Muro', 'Wall')], [296, T('Saqueo de Alecto', 'Allectus’s sack')], [410, T('Fin del gobierno romano', 'End of Roman rule')],
];
const CITY_TODAY = 8583;

export function initPopulation(section) {
  const box = document.getElementById('popChart');
  const tip = document.createElement('div'); tip.className = 'tip'; box.appendChild(tip);
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg'); box.appendChild(svg);

  function draw() {
    const w = box.clientWidth, h = box.clientHeight;
    const m = { l: 56, r: 16, t: 30, b: 34 };
    const x = scaleLinear().domain([43, 500]).range([m.l, w - m.r]);
    const y = scaleLinear().domain([0, 62000]).range([h - m.b, m.t]);
    const band = area().x((d) => x(d[0])).y0((d) => y(d[1])).y1((d) => y(d[3])).curve(curveMonotoneX);
    const ln = line().x((d) => x(d[0])).y((d) => y(d[2])).curve(curveMonotoneX);
    let s = '<g class="axis">';
    [0, 10000, 20000, 30000, 40000, 50000, 60000].forEach((v) => { s += `<line x1="${m.l}" x2="${w - m.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`; });
    [50, 100, 150, 200, 250, 300, 350, 400, 450, 500].forEach((v) => { s += `<text x="${x(v)}" y="${h - 10}" text-anchor="middle">${v}</text>`; });
    s += '</g>';
    s += `<line class="ref" x1="${m.l}" x2="${w - m.r}" y1="${y(CITY_TODAY)}" y2="${y(CITY_TODAY)}"/><text x="${w - m.r}" y="${y(CITY_TODAY) - 6}" text-anchor="end" style="font:11px var(--mono);fill:var(--fg-2)">${T('City hoy', 'City today')}: ${fmt(CITY_TODAY)}</text>`;
    s += `<path class="band" d="${band(population)}"/><path class="line" d="${ln(population)}"/>`;
    EVENTS.forEach(([yr, t], i) => {
      const yy = m.t - 10 + (i % 2) * 14;
      const last = i === EVENTS.length - 1;
      s += `<g class="ev"><line x1="${x(yr)}" x2="${x(yr)}" y1="${yy + 4}" y2="${h - m.b}"/><text x="${x(yr) + (last ? -4 : 4)}" y="${yy}" text-anchor="${last ? 'end' : 'start'}">${t}</text></g>`;
    });
    s += `<line class="xh" y1="${m.t}" y2="${h - m.b}" style="opacity:0"/><circle class="dot" r="5" style="opacity:0"/>`;
    s += `<rect class="hit" x="${m.l}" y="${m.t}" width="${w - m.l - m.r}" height="${h - m.t - m.b}" fill="transparent"/>`;
    svg.innerHTML = s;
    const path = svg.querySelector('.line');
    const len = path.getTotalLength();
    path.style.strokeDasharray = len;
    gsap.fromTo(path, { strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: box, start: 'top 80%', end: 'center 45%', scrub: true } });
    gsap.fromTo(svg.querySelector('.band'), { opacity: 0 }, { opacity: 1, scrollTrigger: { trigger: box, start: 'top 60%', end: 'center 45%', scrub: true } });

    const xh = svg.querySelector('.xh'), dot = svg.querySelector('.dot');
    const interp = (yr) => {
      const i = Math.max(0, population.findIndex((d) => d[0] >= yr) - 1);
      const a = population[i], b = population[i + 1] || a;
      const t = b[0] === a[0] ? 0 : (yr - a[0]) / (b[0] - a[0]);
      return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * t);
    };
    svg.querySelector('.hit').addEventListener('pointermove', (e) => {
      const r = svg.getBoundingClientRect();
      const yr = Math.round(x.invert(e.clientX - r.left));
      const [lo, mid, hi] = interp(yr);
      const px = x(yr), py = y(mid);
      xh.setAttribute('x1', px); xh.setAttribute('x2', px); xh.style.opacity = 0.5;
      dot.setAttribute('cx', px); dot.setAttribute('cy', py); dot.style.opacity = 1;
      const rd = (v) => fmt(Math.round(v / 500) * 500);
      tip.innerHTML = `<b>${T(yr + ' d.C.', 'AD ' + yr)}</b><br>≈ ${rd(mid)} ${T('hab.', 'people')}<br><span style="opacity:.7">${T('rango', 'range')} ${rd(lo)}–${rd(hi)}</span>`;
      tip.style.left = `${px}px`; tip.style.top = `${py}px`; tip.style.opacity = 1;
    });
    svg.querySelector('.hit').addEventListener('pointerleave', () => { tip.style.opacity = 0; xh.style.opacity = 0; dot.style.opacity = 0; });
  }
  draw();
  let to; addEventListener('resize', () => { clearTimeout(to); to = setTimeout(draw, 200); });
  void section;
}
