import gsap from 'gsap';
import { T } from '../i18n.js';

// Corte esquemático de la orilla norte (norte a la izquierda, río a la derecha).
// Basado en el corte del Museum of London: muelle c. 100, muelle c. 250, muro ribereño c. 270,
// marea media más alta a finales del s. I que en el s. III. Alturas exageradas.
export function initWaterfront(section) {
  const svg = document.getElementById('wfSvg');
  if (!svg) return;
  const W = 1000, H = 380;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  // coordenadas: x en metros (0 = Thames Street) -> px ; y en metros sobre la marea del s. I -> px
  const X = (m) => 60 + m * 7.4, Y = (m) => 230 - m * 26;
  const poly = (pts) => pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');

  const s = `
  <defs>
    <pattern id="fillPat" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#9c8462"/><circle cx="2" cy="3" r="1" fill="#7d6748"/><circle cx="6" cy="6" r="1.2" fill="#b39a74"/></pattern>
    <pattern id="modernPat" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#6f655a"/><path d="M0 10 L10 0" stroke="#5d544a" stroke-width="2"/></pattern>
  </defs>
  <g class="wf-water"><rect class="wf-river" x="${X(-8)}" y="${Y(0)}" width="${X(125) - X(-8)}" height="${Y(-5) - Y(0)}"/></g>
  <polygon class="wf-ground" points="${poly([[-8, 4], [4, 3.2], [14, 1.2], [22, -1.6], [40, -2.8], [125, -3.4], [125, -5], [-8, -5]])}"/>
  <g class="wf-s s1">
    <polygon class="wf-fill" points="${poly([[14, 1.2], [26, 1.0], [26, -2.2], [22, -1.6]])}"/>
    <rect class="wf-timber" x="${X(26)}" y="${Y(1.0)}" width="${X(27.2) - X(26)}" height="${Y(-2.4) - Y(1.0)}"/>
    <rect class="wf-bldg" x="${X(8)}" y="${Y(4.4)}" width="${X(20) - X(8)}" height="${Y(1.4) - Y(4.4)}"/>
    <polygon class="wf-bldg" points="${poly([[7, 4.4], [14, 5.6], [21, 4.4]])}"/>
    <text class="wf-l" x="${X(14)}" y="${Y(6.2)}" text-anchor="middle">${T('almacén', 'warehouse')}</text>
    <text class="wf-l strong" x="${X(26.6)}" y="${Y(1.9)}" text-anchor="middle">${T('muelle c. 100', 'quay c. 100')}</text>
  </g>
  <g class="wf-tide t1"><line x1="${X(-8)}" x2="${X(125)}" y1="${Y(0)}" y2="${Y(0)}"/><text class="wf-l blue" x="${X(124)}" y="${Y(0) - 6}" text-anchor="end">${T('marea alta media, finales del s. I', 'average high tide, late 1st c.')}</text></g>
  <g class="wf-tide t2"><line x1="${X(-8)}" x2="${X(125)}" y1="${Y(-1.4)}" y2="${Y(-1.4)}"/><text class="wf-l blue" x="${X(124)}" y="${Y(-1.4) + 16}" text-anchor="end">${T('marea alta media, s. III: más baja', 'average high tide, 3rd c.: lower')}</text></g>
  <g class="wf-s s2">
    <polygon class="wf-fill" points="${poly([[27.2, 1.0], [27.2, -0.4], [58, -0.4], [58, -3.0], [27.2, -2.5]])}"/>
    <rect class="wf-timber" x="${X(58)}" y="${Y(-0.4)}" width="${X(59.2) - X(58)}" height="${Y(-3.2) - Y(-0.4)}"/>
    <text class="wf-l strong" x="${X(58.6)}" y="${Y(0.5)}" text-anchor="middle">${T('muelle c. 250', 'quay c. 250')}</text>
    <text class="wf-l" x="${X(42)}" y="${Y(-1.5)}" text-anchor="middle">${T('terreno ganado al río', 'land reclaimed from the river')}</text>
  </g>
  <g class="wf-s s3">
    <rect class="wf-wall" x="${X(48)}" y="${Y(4.2)}" width="${X(51)} " height="${Y(-1.6) - Y(4.2)}" />
    <text class="wf-l strong" x="${X(49.5)}" y="${Y(4.9)}" text-anchor="middle">${T('muro ribereño c. 270', 'riverside wall c. 270')}</text>
  </g>
  <g class="wf-s s4">
    <polygon class="wf-modern" points="${poly([[-8, 6.4], [70, 6.4], [70, 4.2], [-8, 4.2]])}" />
    <rect x="${X(-8)}" y="${Y(6.4) - 3}" width="${X(70) - X(-8)}" height="3" fill="#3d3b38"/>
    <text class="wf-l light" x="${X(40)}" y="${Y(5.3)}" text-anchor="middle">${T('Thames Street hoy: sigue la línea del muelle romano', 'Thames Street today: it follows the Roman quayside')}</text>
  </g>
  <g transform="translate(${X(0)},${H - 14})"><line x2="${X(10) - X(0)}" stroke="currentColor" stroke-width="2"/><text class="wf-l" y="-6">10 m</text></g>
  <text class="wf-l" x="${X(-6)}" y="22">${T('← NORTE · ciudad', '← NORTH · city')}</text>
  <text class="wf-l" x="${X(124)}" y="22" text-anchor="end">${T('río · SUR →', 'river · SOUTH →')}</text>`;
  svg.innerHTML = s;
  // corrige el ancho del muro (atributo calculado arriba como posición)
  const wall = svg.querySelector('.wf-wall');
  wall.setAttribute('width', X(51) - X(48));

  const river = svg.querySelector('.wf-river');
  const tl = gsap.timeline({
    defaults: { ease: 'power2.out', duration: 1 },
    scrollTrigger: { trigger: svg, start: 'top 85%', end: 'bottom 35%', scrub: 0.6 },
  });
  tl.from(svg.querySelector('.t1'), { opacity: 0 })
    .from(svg.querySelector('.s1'), { opacity: 0, y: 20 })
    .to(river, { attr: { y: Y(-1.4), height: Y(-5) - Y(-1.4) } })
    .from(svg.querySelector('.t2'), { opacity: 0 }, '<')
    .to(svg.querySelector('.t1'), { opacity: 0.35 }, '<')
    .from(svg.querySelector('.s2'), { opacity: 0, y: 20 })
    .from(svg.querySelector('.s3'), { opacity: 0, y: -20 })
    .from(svg.querySelector('.s4'), { opacity: 0 });
  void section;
}
