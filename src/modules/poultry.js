import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { T } from '../i18n.js';

// Tres estados esquemáticos de la misma manzana (No. 1 Poultry), inspirados en las
// plantas publicadas por el Museum of London: 60 d.C., 100 d.C. y s. III.
// Marco local alineado con la Via Decumana (eje x); la calle hacia el puente baja por y>0.

function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

function strips(rnd, { x0, x1, side, depth, width, gap, density }) {
  const out = [];
  for (let x = x0; x < x1;) {
    const w = width[0] + rnd() * (width[1] - width[0]);
    const d = depth[0] + rnd() * (depth[1] - depth[0]);
    if (rnd() < density) out.push({ x, y: side > 0 ? 9 : -9 - d, w, h: d });
    x += w + gap[0] + rnd() * (gap[1] - gap[0]);
  }
  return out;
}

function panel(stage) {
  const rnd = rng(stage === 0 ? 7 : stage === 1 ? 7 : 31);
  let b = [];
  const branchX = 30;
  if (stage < 2) {
    const dens = stage === 0 ? 0.62 : 0.95;
    b = b.concat(strips(rnd, { x0: -120, x1: branchX - 12, side: 1, depth: [26, 44], width: [7, 11], gap: [1, 4], density: dens }));
    b = b.concat(strips(rnd, { x0: branchX + 12, x1: 135, side: 1, depth: [26, 44], width: [7, 11], gap: [1, 4], density: dens }));
    b = b.concat(strips(rnd, { x0: -120, x1: 135, side: -1, depth: [24, 46], width: [7, 11], gap: [1, 4], density: dens }));
    // a lo largo de la calle del puente
    for (let y = 18; y < 120; y += 12 + rnd() * 4) {
      if (rnd() < dens) b.push({ x: branchX + 10, y, w: 26 + rnd() * 14, h: 9, rot: 0 });
      if (rnd() < dens && stage === 1) b.push({ x: branchX - 10 - 30, y, w: 28 + rnd() * 8, h: 9 });
    }
  } else {
    // s. III: menos edificios, más grandes; algunos de piedra; posible templo
    b.push({ x: -118, y: 9, w: 40, h: 46, stone: true, rooms: true }, { x: -72, y: 9, w: 30, h: 30 }, { x: -36, y: 9, w: 46, h: 36, stone: true, rooms: true });
    b.push({ x: -120, y: -52, w: 34, h: 43 }, { x: -80, y: -40, w: 22, h: 31 }, { x: -50, y: -55, w: 48, h: 46, stone: true }, { x: 6, y: -44, w: 28, h: 35 },
      { x: 42, y: -50, w: 40, h: 41 }, { x: 90, y: -38, w: 40, h: 29, stone: true });
    b.push({ x: 72, y: 9, w: 30, h: 26 }, { x: 108, y: 9, w: 26, h: 40 });
    b.push({ x: branchX + 12, y: 40, w: 52, h: 52, temple: true });
    b.push({ x: branchX - 54, y: 60, w: 34, h: 24, stone: true, rooms: true }, { x: branchX - 50, y: 96, w: 30, h: 18 });
  }
  let rects = '';
  b.forEach((r, i) => {
    const delay = (i * 18) % 900;
    if (r.temple) {
      rects += `<g class="pb" style="transition-delay:${delay}ms"><rect class="pb-stone-area" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/><rect class="pb-stone" x="${r.x + 16}" y="${r.y + 16}" width="${r.w - 32}" height="${r.h - 32}"/><text class="pb-t" x="${r.x + r.w / 2}" y="${r.y + r.h + 11}" text-anchor="middle">${T('¿templo?', 'temple?')}</text></g>`;
      return;
    }
    rects += `<g class="pb" style="transition-delay:${delay}ms"><rect class="${r.stone ? 'pb-stone' : 'pb-timber'}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>`;
    if (r.rooms) rects += `<path class="pb-room" d="M${r.x + r.w / 2} ${r.y} V${r.y + r.h} M${r.x} ${r.y + r.h / 2} H${r.x + r.w / 2}"/>`;
    rects += '</g>';
  });
  const stream = stage < 2
    ? `<path class="pb-stream" d="M-150 -120 C -140 -60, -170 -20, -150 20 S -135 90, -155 150"/>`
    : `<path class="pb-stream old" d="M-150 -120 C -140 -60, -170 -20, -150 20 S -135 90, -155 150"/>`;
  const title = [T('60 d.C.', 'AD 60'), T('100 d.C.', 'AD 100'), T('s. III', '3rd c.')][stage];
  const note = [T('casas de madera en tiras, con la tienda a la calle', 'timber strip houses, shopfront on the street'),
    T('reconstruida tras Boudica, más densa, sobre las mismas líneas', 'rebuilt after Boudica, denser, on the same lines'),
    T('solares despejados: casas grandes, de piedra, y quizá un templo', 'plots cleared: large stone houses, perhaps a temple')][stage];
  return `<figure class="po-panel"><svg viewBox="-170 -140 340 280" role="img" aria-label="${title}">
    <rect x="-170" y="-140" width="340" height="280" class="pb-bg"/>
    ${stream}
    <g transform="rotate(-24)">
      <rect class="pb-road" x="-220" y="-8" width="440" height="16"/>
      <rect class="pb-road" x="${branchX - 7}" y="0" width="14" height="200"/>
      ${rects}
      <text class="pb-t road" x="-60" y="4">VIA DECUMANA</text>
    </g>
    <text class="pb-t" x="-160" y="-120">Walbrook</text>
  </svg><figcaption><b>${title}</b><span>${note}</span></figcaption></figure>`;
}

export function initPoultry(section) {
  const box = document.getElementById('poultryPanels');
  if (!box) return;
  box.innerHTML = [0, 1, 2].map(panel).join('') +
    `<div class="po-legend"><span><i class="pb-timber"></i>${T('edificio de madera', 'timber building')}</span><span><i class="pb-stone"></i>${T('edificio de piedra', 'stone building')}</span><span><i class="pb-road"></i>${T('calle', 'road')}</span></div>`;
  ScrollTrigger.create({ trigger: box, start: 'top 75%', onEnter: () => box.classList.add('in') });
  void section;
}
