import gsap from 'gsap';
import { T } from '../i18n.js';

// Portada: Londinium hacia el 150 d.C., visto desde la orilla sur al atardecer.
// Tres capas SVG con parallax; al bajar, la tierra sube y entierra la ciudad.
const W = 1600, H = 500;

let seed = 17;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// Perfil del terreno: Ludgate Hill (izq.), valle del Walbrook, Cornhill (dcha.)
const KP = [[-20, 418], [180, 400], [430, 352], [600, 372], [760, 398], [900, 372], [1120, 340], [1330, 368], [1500, 392], [1620, 404]];
function groundY(x) {
  for (let i = 0; i < KP.length - 1; i++) {
    const [x0, y0] = KP[i], [x1, y1] = KP[i + 1];
    if (x >= x0 && x <= x1) { const t = (x - x0) / (x1 - x0); return y0 + (y1 - y0) * (1 - Math.cos(t * Math.PI)) / 2; }
  }
  return 410;
}

const C = { far: '#6a3f3d', mid: '#2e1f1f', mid2: '#3a2725', near: '#1a1212', lamp: '#ffbe6e' };

function house(x, w, h, col) {
  const g = groundY(x + w / 2);
  const roofH = w * 0.32;
  let s = `<rect x="${x}" y="${g - h}" width="${w}" height="${h + 40}" fill="${col}"/>`;
  s += `<path d="M${x - 2} ${g - h} L${x + w / 2} ${g - h - roofH} L${x + w + 2} ${g - h} Z" fill="${col}"/>`;
  if (rnd() < 0.22) s += `<rect x="${x + w * 0.3}" y="${g - h * 0.6}" width="3" height="4" fill="${C.lamp}" opacity="${0.5 + rnd() * 0.5}"/>`;
  return s;
}

function temple(cx) {
  const g = groundY(cx);
  const w = 96, col = C.mid2;
  let s = `<rect x="${cx - w / 2 - 6}" y="${g - 16}" width="${w + 12}" height="56" fill="${col}"/>`;
  for (let i = 0; i < 6; i++) s += `<rect x="${cx - w / 2 + 4 + i * ((w - 14) / 5)}" y="${g - 52}" width="6" height="36" fill="${col}"/>`;
  s += `<rect x="${cx - w / 2 - 2}" y="${g - 60}" width="${w + 4}" height="9" fill="${col}"/>`;
  s += `<path d="M${cx - w / 2 - 6} ${g - 60} L${cx} ${g - 84} L${cx + w / 2 + 6} ${g - 60} Z" fill="${col}"/>`;
  s += `<rect x="${cx - w / 2 + 10}" y="${g - 50}" width="${w - 20}" height="32" fill="${col}" opacity=".55"/>`;
  return s;
}

function basilica(x0) {
  const w = 250, g = groundY(x0 + w / 2) + 4, col = C.mid2;
  let s = `<rect x="${x0}" y="${g - 62}" width="${w}" height="100" fill="${col}"/>`;
  s += `<rect x="${x0 + 30}" y="${g - 86}" width="${w - 60}" height="26" fill="${col}"/>`;
  s += `<path d="M${x0 + 24} ${g - 86} L${x0 + w / 2} ${g - 104} L${x0 + w - 24} ${g - 86} Z" fill="${col}"/>`;
  s += `<path d="M${x0 - 4} ${g - 62} L${x0 + 26} ${g - 72} L${x0 + w - 26} ${g - 72} L${x0 + w + 4} ${g - 62} Z" fill="${col}"/>`;
  for (let i = 0; i < 12; i++) s += `<path d="M${x0 + 42 + i * 14} ${g - 64} v-12 a3 3 0 0 1 6 0 v12 Z" fill="${C.lamp}" opacity="${0.25 + rnd() * 0.35}"/>`;
  // pórtico del foro delante
  const pg = groundY(x0 - 60) + 6;
  s += `<rect x="${x0 - 150}" y="${pg - 26}" width="150" height="50" fill="${col}"/>`;
  for (let i = 0; i < 10; i++) s += `<rect x="${x0 - 144 + i * 15}" y="${pg - 22}" width="9" height="16" fill="${C.mid}" opacity=".6"/>`;
  return s;
}

function amphitheatre(cx) {
  const g = groundY(cx) + 4, w = 120, h = 34, col = C.mid2;
  let s = `<path d="M${cx - w / 2} ${g + 20} V${g - h + 8} Q${cx} ${g - h - 10} ${cx + w / 2} ${g - h + 8} V${g + 20} Z" fill="${col}"/>`;
  for (let i = 0; i < 9; i++) s += `<path d="M${cx - w / 2 + 8 + i * 12.5} ${g - 2} v-12 a4 4 0 0 1 8 0 v12 Z" fill="${C.mid}" opacity=".7"/>`;
  return s;
}

function baths(cx) {
  const g = groundY(cx), col = C.mid2;
  return `<rect x="${cx - 40}" y="${g - 30}" width="80" height="60" fill="${col}"/><path d="M${cx - 22} ${g - 30} a22 22 0 0 1 44 0 Z" fill="${col}"/>` +
    `<rect x="${cx + 26}" y="${g - 46}" width="5" height="18" fill="${col}"/>`;
}

function smoke(x, y) {
  return `<path class="smoke" d="M${x} ${y} c -6 -14 10 -22 2 -38 c -6 -12 8 -20 4 -34" stroke="#c9a08a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".18"/>`;
}

function buildFar() {
  let s = `<path d="M0 ${H} V330 C 200 300 330 320 520 296 C 700 274 860 306 1040 286 C 1240 264 1400 300 1600 284 V${H} Z" fill="${C.far}" opacity=".55"/>`;
  s += `<path d="M0 ${H} V360 C 260 340 420 352 640 336 C 860 320 1080 344 1300 326 C 1440 316 1520 330 1600 324 V${H} Z" fill="${C.far}" opacity=".8"/>`;
  return s;
}

function buildMid() {
  let pts = KP.map(([x, y]) => [x, y]);
  let d = `M${pts[0][0]} ${H}`;
  for (let x = -20; x <= 1620; x += 10) d += ` L${x} ${groundY(x)}`;
  d += ` L1620 ${H} Z`;
  let s = `<path d="${d}" fill="${C.mid}"/>`;
  const busy = [[360, 500], [560, 720], [790, 870], [880, 1290]];
  const free = (x, w) => !busy.some(([a, b]) => x + w > a && x < b);
  // casas de fondo (más claras) y delante (más oscuras)
  for (let x = -10; x < 1610;) {
    const w = 14 + rnd() * 16;
    if (free(x, w) || rnd() < 0.15) s += house(x, w, 10 + rnd() * 12, C.mid2);
    x += w + 2 + rnd() * 6;
  }
  s += temple(430) + amphitheatre(640) + baths(830) + basilica(1040);
  for (let x = -10; x < 1610;) {
    const w = 16 + rnd() * 20;
    if (free(x, w) || rnd() < 0.4) s += house(x, w, 8 + rnd() * 14, C.mid);
    x += w + 1 + rnd() * 4;
  }
  [[150, groundY(150) - 28], [520, groundY(520) - 24], [980, groundY(980) - 26], [1420, groundY(1420) - 24]].forEach(([x, y]) => { s += smoke(x, y); });
  return s;
}

function buildNear() {
  let s = `<defs><linearGradient id="riv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a4c3a"/><stop offset=".35" stop-color="#4a2a28"/><stop offset="1" stop-color="#1a1212"/></linearGradient></defs>`;
  // orilla norte: muelle de madera
  s += `<rect x="-10" y="418" width="1620" height="22" fill="${C.near}"/>`;
  for (let x = 0; x < 1600; x += 22) s += `<rect x="${x}" y="430" width="4" height="16" fill="${C.near}"/>`;
  // almacenes
  [[150, 220], [880, 200]].forEach(([x, w]) => {
    s += `<rect x="${x}" y="392" width="${w}" height="30" fill="${C.near}"/><path d="M${x - 6} 392 L${x + w / 2} 374 L${x + w + 6} 392 Z" fill="${C.near}"/>`;
    for (let i = 0; i < w / 26 - 1; i++) s += `<rect x="${x + 14 + i * 26}" y="404" width="10" height="18" fill="#2a1d1b"/>`;
  });
  // grúa de rueda
  s += `<path d="M640 420 L668 330 L696 420" stroke="${C.near}" stroke-width="6" fill="none"/><path d="M668 334 L740 352" stroke="${C.near}" stroke-width="5"/>`;
  s += `<circle cx="668" cy="404" r="18" stroke="${C.near}" stroke-width="5" fill="none"/><path d="M740 352 V392" stroke="${C.near}" stroke-width="1.5"/><rect x="733" y="390" width="14" height="10" fill="${C.near}"/>`;
  // río
  s += `<rect x="-10" y="444" width="1620" height="70" fill="url(#riv)"/>`;
  for (let i = 0; i < 40; i++) {
    const x = 760 + (rnd() - 0.5) * 520, y = 450 + rnd() * 46, w = 20 + rnd() * 70;
    s += `<rect class="glint" x="${x}" y="${y}" width="${w}" height="1.6" fill="#ffc07a" opacity="${0.15 + rnd() * 0.4}" style="animation-delay:${(rnd() * 3).toFixed(2)}s"/>`;
  }
  // puente de madera
  s += `<rect x="1230" y="408" width="400" height="9" fill="${C.near}"/><rect x="1230" y="398" width="400" height="2" fill="${C.near}"/>`;
  for (let x = 1236; x < 1620; x += 12) s += `<rect x="${x}" y="398" width="1.6" height="10" fill="${C.near}"/>`;
  for (let x = 1250; x < 1620; x += 46) s += `<path d="M${x} 417 L${x - 7} 500 M${x} 417 L${x + 7} 500 M${x - 6} 452 L${x + 6} 452" stroke="${C.near}" stroke-width="4"/>`;
  // barco mercante
  s += `<g class="ship" transform="translate(470 452)">
    <path d="M-110 0 Q-100 26 -60 28 L80 28 Q118 22 128 -6 L120 -2 Q112 6 96 6 L-96 6 Z" fill="${C.near}"/>
    <path d="M124 -4 q14 -16 2 -30 q-6 8 2 12" stroke="${C.near}" stroke-width="4" fill="none"/>
    <rect x="-2" y="-118" width="4" height="124" fill="${C.near}"/>
    <rect x="-62" y="-112" width="124" height="3" fill="${C.near}"/>
    <path d="M-58 -109 Q0 -98 58 -109 L54 -34 Q0 -24 -54 -34 Z" fill="#2b1c1a"/>
    <path d="M-100 4 L-118 -30" stroke="${C.near}" stroke-width="4"/>
  </g>`;
  // barca con remero
  s += `<g class="ship ship2" transform="translate(1080 470)"><path d="M-34 0 Q-30 9 -18 10 L22 10 Q32 8 36 -2 Z" fill="${C.near}"/><circle cx="0" cy="-12" r="4" fill="${C.near}"/><rect x="-3" y="-9" width="6" height="10" fill="${C.near}"/><path d="M2 -4 L24 16" stroke="${C.near}" stroke-width="2"/></g>`;
  // juncos en primer plano (orilla sur)
  let reeds = '';
  for (let i = 0; i < 90; i++) {
    const side = i < 50 ? rnd() * 320 : 1300 + rnd() * 320;
    const h = 20 + rnd() * 46, lean = (rnd() - 0.5) * 18;
    reeds += `<path d="M${side} 502 q ${lean / 2} ${-h / 2} ${lean} ${-h}" stroke="#0f0a0a" stroke-width="${1.5 + rnd() * 2}" fill="none"/>`;
  }
  s += reeds;
  return s;
}

export function initHeroRoman() {
  const hero = document.getElementById('hero');
  if (!hero) return;
  const far = document.getElementById('heroFar'), mid = document.getElementById('heroMid'), near = document.getElementById('heroNear');
  far.innerHTML = buildFar();
  mid.innerHTML = buildMid();
  near.innerHTML = buildNear();

  const sky = hero.querySelector('.hero-sky'), sun = hero.querySelector('.hero-sun');
  const strata = document.getElementById('heroStrata');
  const copy = hero.querySelector('.hero-copy'), cue = hero.querySelector('.scroll-cue');
  const buried = document.getElementById('heroBuried');

  // Estratos que se depositan sobre la ciudad (de más antiguo a más reciente).
  // t0–t1: tramo del scroll en que sube; top: altura final (vh); out: altura tras el ajuste final.
  const BANDS = [
    { c: '#29231e', label: T('s. III – IX · tierra oscura', '3rd – 9th c. · dark earth'), year: 600, t0: 0.18, t1: 0.32, top: 88, out: 106 },
    { c: '#6b543d', label: T('886 – 1600 · Londres medieval', '886 – 1600 · medieval London'), year: 1200, t0: 0.32, t1: 0.45, top: 79, out: 106 },
    { c: '#2b2420', label: T('1666 · Gran Incendio', '1666 · Great Fire'), year: 1666, t0: 0.45, t1: 0.54, top: 75, out: 106 },
    { c: '#5a4636', label: T('1700 – 1900 · Londres georgiano y victoriano', '1700 – 1900 · Georgian and Victorian London'), year: 1850, t0: 0.54, t1: 0.68, top: 64, out: 106 },
    { c: '#3d3b38', label: T('2026 · nivel de la calle', '2026 · street level'), year: 2026, t0: 0.68, t1: 0.82, top: 56, out: 74 },
  ];
  const noise = (seed) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' seed='${seed}'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E")`;
  const bandEls = BANDS.map((b, i) => {
    const d = document.createElement('div');
    d.className = 'hero-band';
    d.style.background = b.c;
    d.style.zIndex = String(10 - i); // los más antiguos tapan la parte baja de los nuevos
    d.style.setProperty('--tex', noise(i + 3));
    d.innerHTML = `<span>${b.label}</span>`;
    strata.appendChild(d);
    return d;
  });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.5,
      onUpdate: (st) => {
        let y = 150;
        BANDS.forEach((b) => { if (st.progress > (b.t0 + b.t1) / 2) y = b.year; });
        hero.dataset.year = String(y);
      },
    },
  });
  tl.to(copy, { opacity: 0, y: -60, duration: 0.22 }, 0)
    .to(cue, { opacity: 0, duration: 0.08 }, 0)
    .to(far, { yPercent: 2, duration: 1 }, 0)
    .to(mid, { yPercent: 3, duration: 1 }, 0)
    .to(near, { yPercent: 5, duration: 1 }, 0)
    .to(sun, { yPercent: 40, opacity: 0, duration: 0.4 }, 0.35)
    .to(sky, { '--dark': 1, duration: 0.4 }, 0.45)
    .to([far, mid, near], { opacity: 0, duration: 0.15 }, 0.72);
  BANDS.forEach((b, i) => {
    tl.fromTo(bandEls[i], { top: '100vh' }, { top: `${b.top}vh`, duration: b.t1 - b.t0, ease: 'power2.out' }, b.t0);
    tl.fromTo(bandEls[i].querySelector('span'), { opacity: 0 }, { opacity: 1, duration: 0.05 }, b.t0 + 0.03);
    if (b.out !== b.top) tl.to(bandEls[i], { top: `${b.out}vh`, duration: 0.14, ease: 'power1.in' }, 0.86);
    if (i < BANDS.length - 1) tl.to(bandEls[i].querySelector('span'), { opacity: 0, duration: 0.05 }, 0.86);
    else tl.to(bandEls[i].querySelector('span'), { opacity: 0, duration: 0.06 }, 0.92);
  });
  tl.fromTo(buried, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.14 }, 0.6)
    .to(buried, { opacity: 0, duration: 0.1 }, 0.9)
    .to({}, { duration: 0.01 }, 1);
}

