import gsap from 'gsap';
import { T } from '../i18n.js';
import legionarySheet from '../assets/legionary-cloak.webp';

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
  const nWin = rnd() < 0.6 ? (w > 22 && rnd() < 0.5 ? 2 : 1) : 0;
  for (let i = 0; i < nWin; i++) {
    const wx = x + w * (nWin === 2 ? 0.22 + i * 0.42 : 0.3 + rnd() * 0.3);
    s += `<rect x="${wx.toFixed(1)}" y="${(g - h * (0.45 + rnd() * 0.25)).toFixed(1)}" width="3" height="4" fill="${C.lamp}" opacity="${(0.55 + rnd() * 0.45).toFixed(2)}"/>`;
  }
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

// Templo dórico: gradas, columnas acanaladas sin basa, capitel liso, triglifos y frontón
function doricTemple(cx) {
  const g = groundY(cx) + 2, n = 6, w = 116, col = C.mid2, ch = 42;
  let s = '';
  for (let i = 0; i < 3; i++) s += `<rect x="${cx - w / 2 - 12 + i * 4}" y="${g - 4 - i * 4}" width="${w + 24 - i * 8}" height="${44 + i * 4}" fill="${col}"/>`;
  const top = g - 12 - ch, gap = (w - 10) / (n - 1);
  for (let i = 0; i < n; i++) {
    const x = cx - w / 2 + 5 + i * gap;
    s += `<path d="M${x - 4.6} ${g - 12} L${x - 3.6} ${top + 4} L${x + 3.6} ${top + 4} L${x + 4.6} ${g - 12} Z" fill="${col}"/>`;
    s += `<path d="M${x - 1.6} ${g - 13} V${top + 6} M${x + 1.6} ${g - 13} V${top + 6}" stroke="${C.mid}" stroke-width=".7" opacity=".7"/>`;
    s += `<path d="M${x - 3.8} ${top + 4} Q${x} ${top + 6} ${x + 3.8} ${top + 4} L${x + 5.6} ${top + 1.5} L${x - 5.6} ${top + 1.5} Z" fill="${col}"/>`;
    s += `<rect x="${x - 6}" y="${top - 1}" width="12" height="2.6" fill="${col}"/>`;
  }
  const ax = cx - w / 2 - 6, aw = w + 12;
  s += `<rect x="${ax}" y="${top - 8}" width="${aw}" height="7" fill="${col}"/>`;
  s += `<rect x="${ax}" y="${top - 17}" width="${aw}" height="9" fill="${col}"/>`;
  for (let x = ax + 3; x < ax + aw - 4; x += 9.6) s += `<rect x="${x}" y="${top - 16}" width="4" height="7" fill="${C.mid}" opacity=".75"/>`;
  s += `<rect x="${ax - 3}" y="${top - 20}" width="${aw + 6}" height="3" fill="${col}"/>`;
  s += `<path d="M${ax - 3} ${top - 20} L${cx} ${top - 40} L${ax + aw + 3} ${top - 20} Z" fill="${col}"/>`;
  s += `<path d="M${cx - 3} ${top - 40} l3 -8 l3 8 Z M${ax - 1} ${top - 20} v-6 h4 v6 M${ax + aw - 3} ${top - 20} v-6 h4 v6" fill="${col}"/>`;
  return s;
}

// Columna honoraria coronada por un dios (Júpiter con cetro, brazo tendido), en silueta
function columnStatue(cx) {
  const g = groundY(cx) + 2, c = C.mid2;
  // figura dibujada a escala 1 = 1 unidad, con los pies en (0,0)
  const god = `<path d="M-3.4 0 C-3.2 -4 -2.6 -8 -2.4 -11 C-3 -12.5 -3.2 -14.5 -2.6 -16 L-1.2 -16.8 L1.4 -16.8 L2.8 -15.6 L2.4 -12 C2.6 -8 3 -4 3.6 0 Z"/>
    <path d="M-2.6 -15.8 L-5.4 -13.2 L-6.6 -13.6 L-6.8 -12.8 L-5.2 -12.2 L-2.2 -14"/>
    <path d="M2.6 -15.4 L4.6 -18.6 L5.4 -18.2 L3.4 -14.6 Z"/>
    <circle cx="0.1" cy="-18.6" r="1.7"/>
    <rect x="4.6" y="-23" width="0.9" height="23.4"/><circle cx="5.05" cy="-23.4" r="0.9"/>`;
  return `<g fill="${c}">
    <rect x="${cx - 6}" y="${g - 6}" width="12" height="8"/><rect x="${cx - 4.6}" y="${g - 8}" width="9.2" height="2.2"/>
    <path d="M${cx - 2.8} ${g - 8} L${cx - 2.3} ${g - 42} L${cx + 2.3} ${g - 42} L${cx + 2.8} ${g - 8} Z"/>
    <path d="M${cx - 0.8} ${g - 9} V${g - 41} M${cx + 0.8} ${g - 9} V${g - 41}" stroke="${C.mid}" stroke-width=".45" opacity=".6"/>
    <path d="M${cx - 2.6} ${g - 42} L${cx - 4.2} ${g - 44} L${cx + 4.2} ${g - 44} L${cx + 2.6} ${g - 42} Z"/><rect x="${cx - 4.6}" y="${g - 45.6}" width="9.2" height="1.8"/>
    <g transform="translate(${cx} ${g - 45.6}) scale(.92)">${god}</g></g>`;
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
  const N = 11, dur = 9 + rnd() * 3;
  let s = `<g filter="url(#smokeFx)">`;
  for (let i = 0; i < N; i++) {
    s += `<circle class="smoke-p" cx="${(x + (rnd() - 0.5) * 3).toFixed(1)}" cy="${y}" r="${(4 + rnd() * 3).toFixed(1)}" fill="#c9a08a" style="animation-duration:${dur.toFixed(1)}s;animation-delay:${(-(i / N) * dur).toFixed(2)}s"/>`;
  }
  return s + '</g>';
}

// Antorcha: poste, llama que tiembla y halo de luz
function torch(x, h = 14, base = null) {
  const g = base ?? groundY(x) + 2;
  return `<g class="torch" style="animation-delay:${(-rnd() * 3).toFixed(2)}s">
    <circle cx="${x}" cy="${g - h - 3}" r="16" fill="url(#torchGlow)"/>
    <rect x="${x - 0.9}" y="${g - h}" width="1.8" height="${h}" fill="${C.near}"/>
    <path class="flame" d="M${x - 2.6} ${g - h} Q${x - 3} ${g - h - 4} ${x} ${g - h - 8} Q${x + 3} ${g - h - 4} ${x + 2.6} ${g - h} Z" fill="#ffd38a"/>
  </g>`;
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
  const busy = [[360, 500], [560, 760], [790, 870], [880, 1290], [1310, 1450]];
  const free = (x, w) => !busy.some(([a, b]) => x + w > a && x < b);
  // casas de fondo (más claras) y delante (más oscuras)
  for (let x = -10; x < 1610;) {
    const w = 14 + rnd() * 16;
    if (free(x, w) || rnd() < 0.15) s += house(x, w, 10 + rnd() * 12, C.mid2);
    x += w + 2 + rnd() * 6;
  }
  s += temple(430) + amphitheatre(640) + baths(830) + basilica(1040) + doricTemple(1380);
  for (let x = -10; x < 1610;) {
    const w = 16 + rnd() * 20;
    if (free(x, w) || rnd() < 0.4) s += house(x, w, 8 + rnd() * 14, C.mid);
    x += w + 1 + rnd() * 4;
  }
  // escultura: dios sobre columna honoraria
  s += columnStatue(878);
  s = `<defs><filter id="smokeFx" x="-200%" y="-200%" width="500%" height="500%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="3.2"/></filter><radialGradient id="torchGlow"><stop offset="0" stop-color="#ffb35c" stop-opacity=".55"/><stop offset=".45" stop-color="#ff8a3a" stop-opacity=".18"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></radialGradient></defs>` + s;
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
    const x = 300 + (rnd() - 0.5) * 520, y = 450 + rnd() * 46, w = 20 + rnd() * 70;
    s += `<rect class="glint" x="${x}" y="${y}" width="${w}" height="1.6" fill="#ffc07a" opacity="${0.15 + rnd() * 0.4}" style="animation-delay:${(rnd() * 3).toFixed(2)}s"/>`;
  }
  // puente de madera, con antorchas en los postes
  s += `<rect x="1230" y="408" width="400" height="9" fill="${C.near}"/><rect x="1230" y="398" width="400" height="2" fill="${C.near}"/>`;
  for (let x = 1236; x < 1620; x += 12) s += `<rect x="${x}" y="398" width="1.6" height="10" fill="${C.near}"/>`;
  [1258, 1352, 1450, 1540].forEach((x) => { s += torch(x, 20, 400); });
  for (let x = 1250; x < 1620; x += 46) s += `<path d="M${x} 417 L${x - 7} 500 M${x} 417 L${x + 7} 500 M${x - 6} 452 L${x + 6} 452" stroke="${C.near}" stroke-width="4"/>`;
  // barcos mercantes (el segundo, más a la derecha y algo más lejos)
  const ship = `
    <path d="M-110 0 Q-100 26 -60 28 L80 28 Q118 22 128 -6 L120 -2 Q112 6 96 6 L-96 6 Z" fill="${C.near}"/>
    <path d="M124 -4 q14 -16 2 -30 q-6 8 2 12" stroke="${C.near}" stroke-width="4" fill="none"/>
    <rect x="-2" y="-118" width="4" height="124" fill="${C.near}"/>
    <rect x="-62" y="-112" width="124" height="3" fill="${C.near}"/>
    <path d="M-58 -109 Q0 -98 58 -109 L54 -34 Q0 -24 -54 -34 Z" fill="#2b1c1a"/>
    <path d="M-100 4 L-118 -30" stroke="${C.near}" stroke-width="4"/>`;
  s += `<g class="ship" transform="translate(470 452)">${ship}</g>`;
  s += `<g class="ship ship2" transform="translate(1010 470) scale(.8)">${ship}</g>`;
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
  // Legionario en primer plano, de espaldas, mirando la ciudad
  // (6 fotogramas de la capa al viento; se reproduce una vez cada 10–16 s)
  near.insertAdjacentHTML('afterend', `<div class="hero-legionary" aria-hidden="true" style="background-image:url(${legionarySheet})"></div>`);
  const legionary = hero.querySelector('.hero-legionary');
  const FRAMES = 6, FRAME_MS = 180;
  const showFrame = (i) => { legionary.style.backgroundPosition = `${(i / (FRAMES - 1)) * 100}% 0`; };
  const gust = () => {
    if (!document.hidden && hero.getBoundingClientRect().bottom > 0) {
      for (let i = 1; i <= FRAMES; i++) setTimeout(() => showFrame(i % FRAMES), i * FRAME_MS);
    }
    setTimeout(gust, 10000 + Math.random() * 6000);
  };
  showFrame(0);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(gust, 3000);

  // Segunda parte: la noche cae sobre Londinium, veinte siglos pasan y la ciudad queda bajo el asfalto.
  // (El skyline moderno está guardado en heroModern.js, sin usar por ahora.)
  const pin = hero.querySelector('.hero-pin');
  legionary.insertAdjacentHTML('afterend', '<div class="hero-night"></div>');
  const night = pin.querySelector('.hero-night');
  const later = document.getElementById('heroLater');
  const roman = [far, mid, near, legionary, sun];

  // sube el asfalto (nivel de la calle) hasta donde empieza el descenso: 74vh
  const street = document.createElement('div');
  street.className = 'hero-band';
  street.style.background = '#3d3b38';
  street.style.setProperty('--tex', `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' seed='7'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E")`);
  street.innerHTML = `<p class="street-title">${T('Nivel de la calle actual', 'Today’s street level')}</p>`;
  strata.appendChild(street);

  gsap.set([later, buried], { yPercent: -50 }); // centrados en vertical, ocupen una o dos líneas
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.5,
      onUpdate: (st) => { hero.dataset.year = st.progress > 0.4 ? '2026' : '150'; },
    },
  });
  // 1 · el sol se pone y Londinium se difumina hasta la noche
  tl.to(copy, { opacity: 0, y: -60, duration: 0.12 }, 0)
    .to(cue, { opacity: 0, duration: 0.06 }, 0)
    .to(sun, { yPercent: 70, duration: 0.24 }, 0.05)
    .fromTo(roman, { filter: 'blur(0px)' }, { filter: 'blur(14px)', duration: 0.24 }, 0.12)
    .to([far, mid, near, legionary], { yPercent: 4, duration: 0.24 }, 0.12)
    .to(roman, { opacity: 0, duration: 0.14 }, 0.22)
    .to(night, { opacity: 1, duration: 0.16 }, 0.2)
  // 2 · pantalla de noche: «Veinte siglos después…» se queda un buen rato, se desvanece y en su lugar surge la frase final
    .fromTo(later, { opacity: 0, filter: 'blur(10px)', letterSpacing: '0.12em', scale: 0.96 }, { opacity: 1, filter: 'blur(0px)', letterSpacing: '0.02em', scale: 1, duration: 0.1, ease: 'power2.out' }, 0.28)
    .to(later, { opacity: 0, filter: 'blur(12px)', letterSpacing: '0.18em', scale: 1.04, duration: 0.08, ease: 'power1.in' }, 0.56)
    .fromTo(buried, { opacity: 0, filter: 'blur(14px)', scale: 1.08 }, { opacity: 1, filter: 'blur(0px)', scale: 1, duration: 0.1, ease: 'power2.out' }, 0.6)
    .to(buried, { opacity: 0, filter: 'blur(12px)', letterSpacing: '0.12em', scale: 1.04, duration: 0.08, ease: 'power1.in' }, 0.76)
  // 3 · sube el asfalto con su título encima; en el descenso sigue pegado a la calle y se va por arriba
    .fromTo(street, { top: '100vh' }, { top: '74vh', duration: 0.18, ease: 'power1.out' }, 0.8)
    .fromTo(street.querySelector('.street-title'), { opacity: 0, filter: 'blur(10px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.08 }, 0.84)
    .to(sky, { '--dark': 1, duration: 0.01 }, 0.8)
    .to(night, { opacity: 0, duration: 0.12 }, 0.84)
    .to({}, { duration: 0.01 }, 1);
}
