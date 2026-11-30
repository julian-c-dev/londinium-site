import { fmt } from '../i18n.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Mosaico geométrico generado tesela a tesela.
const C = { w: '#ebe3d0', w2: '#ddd3bd', k: '#2f2c2a', r: '#a5452f', r2: '#c0603f', y: '#c79a3d', g: '#7c8467' };

function colorAt(u0, v0) {
  // u, v en [-1, 1]
  let u = u0, v = v0;
  let au = Math.abs(u), av = Math.abs(v), m = Math.max(au, av), r = Math.hypot(u, v);
  if (m > 0.97) return C.k;
  if (m > 0.93) return C.w;
  // banda de trenza (guilloche): dos cintas entrelazadas con borde negro
  if (m > 0.72) {
    const along = au > av ? v : u;
    const t = along * 5 * Math.PI;
    const d = (m - 0.825) / 0.1; // -1..1 a lo ancho de la banda
    if (Math.abs(d) > 0.98) return C.k;
    const s1 = Math.sin(t) * 0.55, s2 = -s1;
    const w = 0.42;
    const in1 = Math.abs(d - s1) < w, in2 = Math.abs(d - s2) < w;
    const top1 = Math.cos(t) > 0; // qué cinta pasa por encima
    const pick = in1 && in2 ? (top1 ? 1 : 2) : in1 ? 1 : in2 ? 2 : 0;
    if (!pick) return C.w;
    const dd = Math.abs(d - (pick === 1 ? s1 : s2));
    if (dd > w - 0.13) return C.k;
    if (dd < 0.12) return C.w;
    return pick === 1 ? C.r : C.y;
  }
  if (m > 0.69) return C.k;
  // interior reescalado para dejar sitio a la trenza
  u *= 1.08; v *= 1.08; au = Math.abs(u); av = Math.abs(v); m = Math.max(au, av); r = Math.hypot(u, v);
  // esquinas: hojas de hiedra
  const cu = au - 0.6, cv = av - 0.6;
  if (au > 0.47 && av > 0.47 && r > 0.72) {
    const lr = Math.hypot(cu, cv);
    if (lr < 0.08) return C.g;
    if (lr < 0.1) return C.k;
    return C.w;
  }
  // círculo central
  if (r > 0.7) return C.w;
  if (r > 0.66) return C.k;
  if (r > 0.6) return ((Math.atan2(v, u) * 24) / Math.PI) % 2 < 1 ? C.r : C.y;
  if (r > 0.57) return C.k;
  // roseta de 8 pétalos
  const a = Math.atan2(v, u);
  const petal = Math.abs(Math.cos(4 * a));
  const pr = 0.5 * Math.pow(petal, 0.6);
  if (r < pr) {
    if (r < pr - 0.05) return r < 0.12 ? C.y : (Math.cos(8 * a) > 0 ? C.r2 : C.r);
    return C.k;
  }
  if (r < 0.09) return C.k;
  return C.w2;
}

export function initMosaic(section) {
  const canvas = document.getElementById('mosaicCanvas');
  const count = document.getElementById('tessCount');
  const ctx = canvas.getContext('2d');
  const N = 120; // teselas por lado
  let tiles = [], drawn = 0, size = 0, cell = 0;

  let s = 21; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = ((i + 0.5) / N) * 2 - 1, v = ((j + 0.5) / N) * 2 - 1;
    const col = colorAt(u, v);
    const r = Math.hypot(u, v);
    // orden: del centro hacia fuera, con algo de azar, como un artesano por zonas
    tiles.push({ i, j, col, jx: rnd(), jy: rnd(), sh: rnd(), order: r + rnd() * 0.18 });
  }
  tiles.sort((a, b) => a.order - b.order);

  function setup() {
    const dpr = Math.min(devicePixelRatio, 2);
    size = canvas.clientWidth * dpr;
    canvas.width = canvas.height = size;
    cell = size / N;
    ctx.fillStyle = '#cfc4ad'; ctx.fillRect(0, 0, size, size);
    const n = drawn; drawn = 0; drawTo(n);
  }
  function drawTile(t) {
    const g = cell * 0.12;
    const x = t.i * cell + g / 2 + (t.jx - 0.5) * g, y = t.j * cell + g / 2 + (t.jy - 0.5) * g;
    ctx.fillStyle = t.col;
    ctx.globalAlpha = 0.86 + t.sh * 0.14;
    ctx.fillRect(x, y, cell - g, cell - g);
  }
  function drawTo(n) {
    if (n < drawn) { ctx.globalAlpha = 1; ctx.fillStyle = '#cfc4ad'; ctx.fillRect(0, 0, size, size); drawn = 0; }
    for (let k = drawn; k < n; k++) drawTile(tiles[k]);
    ctx.globalAlpha = 1;
    drawn = n;
    count.textContent = fmt(n);
  }
  setup();
  new ResizeObserver(setup).observe(canvas);
  ScrollTrigger.create({
    trigger: section.querySelector('.mosaic-scroll'), start: 'top top', end: 'bottom bottom',
    onUpdate: (st) => drawTo(Math.round(Math.min(1, st.progress * 1.08) * tiles.length)),
  });
}
