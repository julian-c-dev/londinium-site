import { T } from '../i18n.js';

// Portada, segunda escena: el mismo encuadre en 2026, a la hora azul, visto desde la orilla sur.
// Oeste a la izquierda: Blackfriars, St Paul's y el Millennium Bridge; la City en Cornhill;
// Monument y London Bridge; la Torre de Londres al este. viewBox 1600×500.

const M = {
  far: '#1d3463', far2: '#203a6c', mid: '#0f1a33', mid2: '#14203b', glass: '#1a2c52', near: '#08101f',
  warm: '#ffcf86', warm2: '#ffb35e', cool: '#d6e6ff', green: '#5ef0a0', gold: '#b99556',
  stone: '#a9a8a6', stone2: '#8f8f93', stoneD: '#6d6f78', tower: '#8f846f', towerD: '#6c6455',
};

let seed = 41;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
let clipN = 0;

// rejilla de ventanas dentro de un rectángulo (nunca se sale de él)
function windows(x, y, w, h, o = {}) {
  const { density = 0.45, sx = 4.2, sy = 4.6, ww = 2.4, wh = 2.2, warm = 0.8 } = o;
  let s = '';
  for (let wy = y + 3; wy + wh < y + h - 1; wy += sy) {
    for (let wx = x + 2.5; wx + ww < x + w - 2; wx += sx) {
      if (rnd() < density) s += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="${ww}" height="${wh}" fill="${rnd() < warm ? M.warm : M.cool}" opacity="${(0.4 + rnd() * 0.6).toFixed(2)}"/>`;
    }
  }
  return s;
}

// edificio de oficinas: bloque con plantas iluminadas (bandas) o ventanas sueltas
function block(x, w, h, col, gy, lit = 0.5) {
  const g = gy(x + w / 2) + 2, y = g - h;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h + 40}" fill="${col}"/>`;
  if (rnd() < 0.3) s += `<rect x="${x + w * 0.15}" y="${y - 3}" width="${w * 0.35}" height="3" fill="${col}"/>`;
  if (rnd() < 0.35) { // fachada de oficinas: plantas enteras encendidas
    for (let k = y + 3; k < g - 2; k += 4.2) if (rnd() < lit + 0.2) s += `<rect x="${x + 1.5}" y="${k.toFixed(1)}" width="${w - 3}" height="2.2" fill="${rnd() < 0.85 ? M.warm : M.cool}" opacity="${(0.35 + rnd() * 0.5).toFixed(2)}"/>`;
  } else s += windows(x, y, w, h, { density: lit });
  return s;
}

// forma recortada: lo de dentro (ventanas, líneas) nunca sobresale del contorno
function shaped(d, fill, inner) {
  const id = `mc${++clipN}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${inner}</g>`;
}
const beacon = (x, y) => `<circle class="beacon" cx="${x}" cy="${y}" r="1.5" fill="#ff4a3a" style="animation-delay:${(-rnd() * 2).toFixed(2)}s"/>`;
const floorLines = (x0, x1, y0, y1, step, col = M.warm, op = [0.35, 0.8]) => {
  let s = '';
  for (let k = y0; k < y1; k += step) s += `<rect x="${x0}" y="${k.toFixed(1)}" width="${x1 - x0}" height="${(step * 0.5).toFixed(1)}" fill="${col}" opacity="${(op[0] + rnd() * (op[1] - op[0])).toFixed(2)}"/>`;
  return s;
};

function stPauls(cx, gy) {
  const g = gy(cx) + 2, c = M.stone, c2 = M.stone2, d = M.stoneD;
  let s = `<rect x="${cx - 100}" y="${g - 36}" width="200" height="60" fill="${c2}"/>`; // nave
  s += `<rect x="${cx - 100}" y="${g - 40}" width="200" height="5" fill="${c}"/>`;
  for (let i = 0; i < 24; i++) s += `<rect x="${cx - 96 + i * 8.2}" y="${g - 32}" width="3" height="10" fill="${d}" opacity=".7"/>`;
  s += `<rect x="${cx - 28}" y="${g - 48}" width="56" height="14" fill="${c}"/><path d="M${cx - 30} ${g - 48} L${cx} ${g - 58} L${cx + 30} ${g - 48} Z" fill="${c}"/>`; // crucero y frontón
  // torre de la fachada oeste
  const tx = cx - 90;
  s += `<rect x="${tx - 9}" y="${g - 74}" width="18" height="36" fill="${c}"/><rect x="${tx - 7}" y="${g - 86}" width="14" height="12" fill="${c}"/>`;
  s += `<path d="M${tx - 7} ${g - 86} Q${tx} ${g - 101} ${tx + 7} ${g - 86} Z" fill="${c}"/><rect x="${tx - 1}" y="${g - 104}" width="2" height="6" fill="${c}"/>`;
  s += `<rect x="${tx - 5}" y="${g - 68}" width="3" height="8" fill="${d}"/><rect x="${tx + 2}" y="${g - 68}" width="3" height="8" fill="${d}"/>`;
  // tambor con peristilo, cúpula, linterna, bola y cruz
  s += `<rect x="${cx - 36}" y="${g - 66}" width="72" height="20" fill="${c}"/>`;
  for (let i = 0; i < 10; i++) s += `<rect x="${cx - 33 + i * 7.1}" y="${g - 63}" width="2.6" height="14" fill="${d}"/>`;
  s += `<rect x="${cx - 38}" y="${g - 68}" width="76" height="3" fill="${c}"/><rect x="${cx - 29}" y="${g - 76}" width="58" height="8" fill="${c2}"/>`;
  s += `<path d="M${cx - 29} ${g - 76} C${cx - 29} ${g - 112} ${cx + 29} ${g - 112} ${cx + 29} ${g - 76} Z" fill="${c}"/>`;
  for (const k of [-18, -8, 8, 18]) s += `<path d="M${cx + k} ${g - 77} Q${cx + k * 0.5} ${g - 102} ${cx} ${g - 105}" stroke="${d}" stroke-width=".7" fill="none" opacity=".7"/>`;
  s += `<rect x="${cx - 5}" y="${g - 120}" width="10" height="14" fill="${c}"/><path d="M${cx - 5} ${g - 120} Q${cx} ${g - 128} ${cx + 5} ${g - 120} Z" fill="${c}"/>`;
  s += `<circle cx="${cx}" cy="${g - 130}" r="2" fill="${M.gold}"/><path d="M${cx} ${g - 132} v-7 M${cx - 2.6} ${g - 136.4} h5.2" stroke="${M.gold}" stroke-width="1.2"/>`;
  return `<g class="floodlit">${s}</g>`;
}

function crane(x, base, h, dir = 1) {
  const top = base - h;
  return `<g stroke="#2a3a5e" stroke-width="1.4" fill="none"><path d="M${x} ${base} V${top}"/><path d="M${x - 2} ${base} V${top} M${x + 2} ${base} V${top}" stroke-width=".6"/>
    <path d="M${x - dir * 24} ${top + 4} H${x + dir * 70}"/><path d="M${x} ${top - 10} L${x + dir * 70} ${top + 4} M${x} ${top - 10} L${x - dir * 24} ${top + 4}" stroke-width=".7"/><path d="M${x + dir * 50} ${top + 4} v24" stroke-width=".6"/></g>
    <rect x="${x - dir * 26}" y="${top + 3}" width="8" height="6" fill="#2a3a5e"/>${beacon(x, top - 11)}${beacon(x + dir * 70, top + 3)}`;
}

function towers(gy) {
  let s = '';
  // Tower 42
  let x = 806, g = gy(x + 18) + 2;
  s += shaped(`M${x} ${g + 40} V${g - 150} H${x + 36} V${g + 40} Z`, M.glass, windows(x, g - 150, 36, 190, { density: 0.55, warm: 0.7 }));
  s += `<rect x="${x + 7}" y="${g - 158}" width="22" height="8" fill="${M.glass}"/>` + beacon(x + 18, g - 160);
  // torre con coronación verde (como en la foto)
  x = 760; g = gy(x + 14) + 2;
  s += shaped(`M${x} ${g + 40} V${g - 104} H${x + 28} V${g + 40} Z`, M.mid2, windows(x, g - 104, 28, 144, { density: 0.5 }));
  s += `<rect x="${x + 2}" y="${g - 116}" width="24" height="12" fill="${M.green}" opacity=".85"/><rect x="${x + 6}" y="${g - 122}" width="16" height="6" fill="${M.green}" opacity=".6"/>`;
  // 22 Bishopsgate, la más alta
  x = 854; g = gy(x + 26) + 2;
  s += shaped(`M${x} ${g + 40} V${g - 206} L${x + 8} ${g - 214} H${x + 54} V${g + 40} Z`, M.glass, floorLines(x, x + 54, g - 210, g + 40, 4.4, M.warm, [0.25, 0.75]));
  s += beacon(x + 30, g - 216);
  // Gherkin (al fondo)
  x = 1012; g = gy(x) + 2;
  let lines = '';
  for (let k = -12; k < 20; k++) lines += `<path d="M${x - 30} ${g - k * 10} L${x + 30} ${g - k * 10 - 40}" stroke="${M.cool}" stroke-width="1" opacity=".35"/><path d="M${x - 30} ${g - k * 10 - 40} L${x + 30} ${g - k * 10}" stroke="#7fb0ff" stroke-width=".6" opacity=".18"/>`;
  s += shaped(`M${x - 20} ${g + 30} C${x - 24} ${g - 60} ${x - 18} ${g - 120} ${x} ${g - 144} C${x + 18} ${g - 120} ${x + 24} ${g - 60} ${x + 20} ${g + 30} Z`, '#16264a', lines);
  // Cheesegrater (cuña)
  x = 922; g = gy(x + 28) + 2;
  s += shaped(`M${x} ${g + 40} V${g - 26} L${x + 58} ${g - 184} V${g + 40} Z`, M.glass, floorLines(x, x + 58, g - 184, g + 40, 4.6, M.warm, [0.3, 0.8]) +
    [1, 2, 3, 4, 5].map((k) => `<rect x="${x + k * 9.6}" y="${g - 190}" width="1.2" height="240" fill="${M.mid}" opacity=".7"/>`).join(''));
  s += beacon(x + 57, g - 186);
  // Scalpel
  x = 1044; g = gy(x + 18) + 2;
  s += shaped(`M${x} ${g + 40} V${g - 112} L${x + 22} ${g - 158} L${x + 36} ${g - 124} V${g + 40} Z`, M.glass, floorLines(x, x + 36, g - 158, g + 40, 4.4, M.cool, [0.2, 0.55]));
  s += beacon(x + 22, g - 160);
  // Walkie-Talkie: se ensancha hacia arriba, fachada dorada encendida y jardín en lo alto
  x = 1088; g = gy(x + 26) + 2;
  const wt = `M${x + 6} ${g + 40} L${x + 4} ${g - 40} C${x} ${g - 80} ${x - 4} ${g - 110} ${x - 7} ${g - 128} C${x + 20} ${g - 138} ${x + 40} ${g - 138} ${x + 59} ${g - 128} C${x + 56} ${g - 110} ${x + 52} ${g - 80} ${x + 48} ${g - 40} L${x + 46} ${g + 40} Z`;
  s += shaped(wt, M.glass, windows(x - 8, g - 140, 70, 180, { density: 0.75, sx: 3.6, sy: 4, ww: 2.2, wh: 2.4, warm: 0.92 }) + `<rect x="${x - 8}" y="${g - 140}" width="70" height="10" fill="#9be0a8" opacity=".35"/>`);
  return s;
}

// Agujas de las iglesias de Wren y torres góticas de la City (silueta en piedra apagada)
function church(cx, gy, kind) {
  const g = gy(cx) + 2, c = M.stoneD, l = M.stone2;
  let s = '';
  if (kind === 'bride') { // St Bride's: aguja escalonada "de tarta de boda"
    s += `<rect x="${cx - 7}" y="${g - 50}" width="14" height="50" fill="${c}"/>`;
    [[6, 10], [5, 9], [4, 8], [3.2, 7], [2.4, 6]].forEach(([w, h], i) => { const y = g - 50 - (i + 1) * h - i * 0.5; s += `<rect x="${cx - w}" y="${y}" width="${w * 2}" height="${h}" fill="${c}"/><rect x="${cx - w * 0.5}" y="${y + 2}" width="${w}" height="${h - 4}" fill="${M.warm}" opacity=".25"/>`; });
    s += `<path d="M${cx - 1.6} ${g - 92} L${cx} ${g - 104} L${cx + 1.6} ${g - 92} Z" fill="${c}"/>`;
  } else if (kind === 'bow') { // St Mary-le-Bow: torre, linterna con columnas y aguja
    s += `<rect x="${cx - 8}" y="${g - 52}" width="16" height="52" fill="${c}"/><rect x="${cx - 9}" y="${g - 55}" width="18" height="3" fill="${l}"/>`;
    s += `<rect x="${cx - 6}" y="${g - 68}" width="12" height="13" fill="${c}"/><rect x="${cx - 4}" y="${g - 78}" width="8" height="10" fill="${c}"/>`;
    s += `<path d="M${cx - 3} ${g - 78} L${cx} ${g - 98} L${cx + 3} ${g - 78} Z" fill="${c}"/><path d="M${cx} ${g - 98} v-5" stroke="${M.gold}" stroke-width="1"/>`;
  } else if (kind === 'gothic') { // torre gótica con pináculos (St Michael Cornhill, St Dunstan-in-the-East)
    s += `<rect x="${cx - 8}" y="${g - 58}" width="16" height="58" fill="${c}"/>`;
    for (const px of [cx - 8, cx - 1.2, cx + 5.6]) s += `<path d="M${px} ${g - 58} L${px + 1.2} ${g - 68} L${px + 2.4} ${g - 58} Z" fill="${c}"/>`;
    s += `<rect x="${cx - 3}" y="${g - 50}" width="2.2" height="10" fill="${M.warm}" opacity=".3"/><rect x="${cx + 1}" y="${g - 50}" width="2.2" height="10" fill="${M.warm}" opacity=".3"/>`;
  } else { // aguja fina de plomo (St Magnus, St Margaret Pattens)
    s += `<rect x="${cx - 6}" y="${g - 40}" width="12" height="40" fill="${c}"/><rect x="${cx - 4.5}" y="${g - 50}" width="9" height="10" fill="${c}"/>`;
    s += `<path d="M${cx - 3.4} ${g - 50} L${cx} ${g - 82} L${cx + 3.4} ${g - 50} Z" fill="${c}"/>`;
  }
  return s;
}

// Estación de Cannon Street: las dos torres victorianas sobre el río y la nave de la estación
function cannonStreet(x0) {
  const g = 412, c = M.stoneD, d = '#4d4f58';
  let s = `<rect x="${x0}" y="${g - 30}" width="96" height="34" fill="${d}"/>`;
  s += `<path d="M${x0 + 10} ${g - 30} Q${x0 + 48} ${g - 44} ${x0 + 86} ${g - 30} Z" fill="${d}"/>`;
  for (let k = 0; k < 9; k++) s += `<rect x="${x0 + 14 + k * 8}" y="${g - 26}" width="4" height="14" fill="${M.warm}" opacity="${(0.3 + rnd() * 0.4).toFixed(2)}"/>`;
  for (const tx of [x0 - 4, x0 + 88]) {
    s += `<rect x="${tx}" y="${g - 74}" width="14" height="78" fill="${c}"/><rect x="${tx - 1}" y="${g - 77}" width="16" height="3" fill="${M.stone2}"/>`;
    s += `<path d="M${tx} ${g - 77} L${tx + 7} ${g - 92} L${tx + 14} ${g - 77} Z" fill="${c}"/><path d="M${tx + 7} ${g - 92} v-6" stroke="${M.gold}" stroke-width="1"/>`;
    s += `<rect x="${tx + 4}" y="${g - 66}" width="2.2" height="9" fill="${M.warm}" opacity=".35"/><rect x="${tx + 8}" y="${g - 66}" width="2.2" height="9" fill="${M.warm}" opacity=".35"/>`;
  }
  return s;
}

// edificio de la primera línea, apoyado en el muelle (no en la colina)
function front(x, w, top) {
  const h = 412 - top;
  let s = `<rect x="${x}" y="${top}" width="${w}" height="${h + 4}" fill="${M.mid}"/>`;
  if (rnd() < 0.5) for (let k = top + 3; k < 410; k += 4.2) { if (rnd() < 0.7) s += `<rect x="${x + 1.5}" y="${k.toFixed(1)}" width="${w - 3}" height="2.2" fill="${rnd() < 0.85 ? M.warm : M.cool}" opacity="${(0.3 + rnd() * 0.5).toFixed(2)}"/>`; }
  else s += windows(x, top, w, h, { density: 0.55 });
  return s;
}

function monument(cx, gy) {
  const g = gy(cx) + 2, c = M.stone2;
  return `<g class="floodlit"><rect x="${cx - 8}" y="${g - 12}" width="16" height="16" fill="${c}"/><rect x="${cx - 3.6}" y="${g - 64}" width="7.2" height="52" fill="${c}"/>
    <rect x="${cx - 5.6}" y="${g - 67}" width="11.2" height="3" fill="${c}"/><rect x="${cx - 2}" y="${g - 72}" width="4" height="5" fill="${c}"/>
    <path d="M${cx - 3} ${g - 72} Q${cx - 4} ${g - 78} ${cx} ${g - 84} Q${cx + 4} ${g - 78} ${cx + 3} ${g - 72} Z" fill="${M.gold}"/></g>`;
}

function towerOfLondon(cx) {
  const g = 412, c = M.tower, d = M.towerD;
  let s = `<rect x="${cx - 110}" y="${g - 16}" width="220" height="50" fill="${d}"/>`;
  for (let x = cx - 110; x < cx + 110; x += 8) s += `<rect x="${x}" y="${g - 20}" width="4.5" height="4" fill="${d}"/>`;
  for (const tx of [cx - 104, cx - 44, cx + 50, cx + 104]) s += `<rect x="${tx - 8}" y="${g - 26}" width="16" height="26" fill="${c}"/><rect x="${tx - 8}" y="${g - 29}" width="16" height="3" fill="${c}"/>`;
  s += `<rect x="${cx - 34}" y="${g - 52}" width="68" height="40" fill="${c}"/>`;
  for (const tx of [cx - 34, cx + 26]) s += `<rect x="${tx}" y="${g - 62}" width="8" height="12" fill="${c}"/><path d="M${tx} ${g - 62} Q${tx + 4} ${g - 70} ${tx + 8} ${g - 62} Z M${tx + 3.4} ${g - 69} h1.2 v-4 h-1.2 Z" fill="${c}"/>`;
  s += `<rect x="${cx + 6}" y="${g - 60}" width="9" height="10" fill="${c}"/><path d="M${cx + 6} ${g - 60} Q${cx + 10.5} ${g - 69} ${cx + 15} ${g - 60} Z" fill="${c}"/>`;
  for (let i = 0; i < 4; i++) s += `<rect x="${cx - 24 + i * 15}" y="${g - 44}" width="2.4" height="6" fill="#4a3c28" opacity=".8"/>`;
  return `<g class="floodlit">${s}</g>`;
}

export function buildModernFar() {
  seed = 41; clipN = 0;
  let s = `<path d="M0 500 V330 C 200 300 330 320 520 296 C 700 274 860 306 1040 286 C 1240 264 1400 300 1600 284 V500 Z" fill="${M.far}" opacity=".55"/>`;
  for (let x = -10; x < 1610;) {
    const w = 14 + rnd() * 30, h = 10 + rnd() * 28, y = 334;
    s += `<rect x="${x}" y="${y - h}" width="${w}" height="${h + 60}" fill="${M.far2}"/>` + windows(x, y - h, w, h, { density: 0.18, warm: 0.6 });
    x += w + rnd() * 4;
  }
  return s;
}

// toda la City (y su orilla) un poco a la izquierda respecto al encuadre romano
export const SHIFT = -80;

export function buildModernMid(gy) {
  seed = 57;
  let d = 'M-20 500';
  for (let x = -20; x <= 1720; x += 10) d += ` L${x} ${gy(x)}`;
  let s = `<path d="${d} L1720 500 Z" fill="${M.mid}"/>`;
  [[150, 120, 1], [560, 96, 1], [640, 104, -1], [1190, 118, -1], [1250, 92, 1], [700, 130, 1]].forEach(([x, h, dir]) => { s += crane(x, gy(x), h, dir); });
  const keep = [[290, 510]]; // St Paul's, despejado
  const out = (x, w) => keep.some(([a, b]) => x + w > a && x < b);
  // ciudad de fondo, también entre los rascacielos para que la City sea un bloque
  for (let x = -10; x < 1700;) {
    const w = 18 + rnd() * 36, cluster = x > 740 && x < 1150;
    if (!out(x, w)) s += block(x, w, (cluster ? 40 : 18) + rnd() * (cluster ? 60 : 50), M.mid2, gy, 0.45);
    x += w + 1 + rnd() * 3;
  }
  s += [[230, 'bride'], [560, 'bow'], [700, 'gothic'], [1196, 'lead'], [1262, 'gothic'], [150, 'lead']].map(([x, k]) => church(x, gy, k)).join('');
  s += towers(gy) + stPauls(400, gy) + monument(1160, gy);
  { const top = gy(1160) - 30; s += `<rect x="1128" y="${top}" width="62" height="${412 - top + 4}" fill="${M.mid2}"/>` + windows(1128, top, 62, 412 - top, { density: 0.5 }); }
  // primera línea continua junto al río: oficinas y almacenes apoyados en el muelle
  for (let x = -10; x < 1700;) {
    const w = 24 + rnd() * 34;
    const lowSP = x + w > 300 && x < 500; // delante de St Paul's, más baja
    if (!(x > 940 && x < 1050)) s += front(x, w, lowSP ? 386 + rnd() * 8 : 352 + rnd() * 36);
    x += w + rnd() * 2;
  }
  s += cannonStreet(946);
  // la Torre de Londres se ancla al borde derecho de la pantalla (ver placeTower): termina justo ahí, sin Tower Bridge
  s += `<g class="tower-of-london">${towerOfLondon(-112)}<g class="modern-labels"><text x="-112" y="${412 - 78}" text-anchor="middle">${T('Torre de Londres', 'Tower of London')}</text></g></g>`;
  const L = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle">${t}</text>`;
  s += `<g class="modern-labels">${L(400, gy(400) - 144, "St Paul's")}${L(960, gy(960) - 228, T('La City', 'The City'))}${L(1160, gy(1160) - 92, 'Monument')}${L(994, 412 - 104, 'Cannon St')}</g>`;
  return `<g transform="translate(${SHIFT} 0)">${s}</g>`;
}

// Puente visto en perspectiva: arranca en la orilla norte (F) y viene hacia nosotros (N), en diagonal
function bridgeP(xf, xn, o = {}) {
  const { wf = 13, wn = 46, col = '#0d1529', side = '#070d1c', light = M.warm, lamps = 9, arch = null, train = false } = o;
  const yf = 411, yn = 508, toC = xn < 800 ? 1 : -1; // la cara lateral visible mira hacia el centro
  const L = (t) => [xf + (xn - xf) * t, yf + (yn - yf) * t, wf + (wn - wf) * t];
  const [a, b] = [L(0), L(1)];
  let s = '';
  // cara lateral (espesor del tablero) y pilas
  const th = (t) => 2 + 8 * t;
  const e = (t) => { const [x, y, w] = L(t); return [x + toC * w, y]; };
  const e0 = e(0), e1 = e(1);
  s += `<path d="M${e0[0]} ${e0[1]} L${e1[0]} ${e1[1]} L${e1[0]} ${e1[1] + th(1)} L${e0[0]} ${e0[1] + th(0)} Z" fill="${side}"/>`;
  for (const t of [0.22, 0.48, 0.78]) {
    const [px, py] = e(t), pw = 2 + 6 * t;
    if (arch) s += `<path d="M${px - toC * pw * 3} ${py + th(t)} Q${px - toC * pw * 1.5} ${py + th(t) + 10 * t + 3} ${px} ${py + th(t)}" stroke="${arch}" stroke-width="${1 + t * 2}" fill="none"/>`;
    s += `<rect x="${px - pw / 2}" y="${py + th(t)}" width="${pw}" height="${(6 + 30 * t).toFixed(1)}" fill="${side}"/>`;
  }
  // tablero
  s += `<path d="M${a[0] - a[2]} ${a[1]} L${a[0] + a[2]} ${a[1]} L${b[0] + b[2]} ${b[1]} L${b[0] - b[2]} ${b[1]} Z" fill="${col}"/>`;
  // pretiles con luz y farolas en perspectiva
  for (const sgn of [-1, 1]) s += `<path d="M${a[0] + sgn * a[2]} ${a[1]} L${b[0] + sgn * b[2]} ${b[1]}" stroke="${light}" stroke-width="${o.thin ? 0.6 : 0.9}" opacity=".55"/>`;
  for (let i = 1; i <= lamps; i++) {
    const t = Math.pow(i / (lamps + 1), 1.4);
    for (const sgn of [-1, 1]) { const [x, y, w] = L(t); s += `<circle cx="${(x + sgn * w).toFixed(1)}" cy="${(y - 1 - 3 * t).toFixed(1)}" r="${(0.7 + 1.3 * t).toFixed(2)}" fill="${light}" opacity=".9"/>`; }
  }
  if (train) for (let i = 0; i < 8; i++) { const t = 0.1 + i * 0.07; const [x, y] = L(t); s += `<rect x="${(x - 2 - 3 * t).toFixed(1)}" y="${(y - 3 - 4 * t).toFixed(1)}" width="${(4 + 6 * t).toFixed(1)}" height="${(2 + 3 * t).toFixed(1)}" fill="${M.cool}" opacity=".75"/>`; }
  return s;
}

// Millennium Bridge: tablero finísimo de aluminio, la "cuchilla de luz" a lo largo de los bordes,
// cables de suspensión que van por los lados y pilas en Y con brazos transversales
function millennium(xf, xn) {
  const yf = 411, yn = 508, wf = 6, wn = 22;
  const L = (t) => [xf + (xn - xf) * t, yf + (yn - yf) * t, wf + (wn - wf) * t];
  const a = L(0), b = L(1);
  let s = '';
  // pilas en Y (de hormigón claro) con brazos que sostienen los cables
  for (const t of [0.3, 0.68]) {
    const [x, y, w] = L(t), arm = w * 1.5, h = 6 + 30 * t;
    s += `<path d="M${x} ${y + h} V${y + 3 + 4 * t} M${x} ${y + 3 + 4 * t} L${x - arm} ${y + 1} M${x} ${y + 3 + 4 * t} L${x + arm} ${y + 1}" stroke="#7f8dab" stroke-width="${1.2 + 2.4 * t}" stroke-linecap="round" fill="none"/>`;
  }
  // cables laterales: curvas suaves entre los brazos de las pilas, por debajo del pretil
  for (const sgn of [-1, 1]) {
    const pts = [0, 0.3, 0.68, 1].map((t) => { const [x, y, w] = L(t); return [x + sgn * w * (t === 0.3 || t === 0.68 ? 1.5 : 1.05), y + 1]; });
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; d += ` Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + 2 + i} ${x1} ${y1}`; }
    s += `<path d="${d}" stroke="#9fb0cc" stroke-width="${0.6}" fill="none" opacity=".8"/>`;
  }
  // tablero (canto muy fino) y superficie plateada
  s += `<path d="M${a[0] - a[2]} ${a[1]} L${a[0] + a[2]} ${a[1]} L${b[0] + b[2]} ${b[1]} L${b[0] - b[2]} ${b[1]} Z" fill="#2a3550"/>`;
  s += `<path d="M${a[0] - a[2] * 0.8} ${a[1]} L${a[0] + a[2] * 0.8} ${a[1]} L${b[0] + b[2] * 0.8} ${b[1]} L${b[0] - b[2] * 0.8} ${b[1]} Z" fill="#46557a" opacity=".55"/>`;
  // la cuchilla de luz: línea continua en ambos bordes, con halo
  for (const sgn of [-1, 1]) {
    const d = `M${a[0] + sgn * a[2]} ${a[1]} L${b[0] + sgn * b[2]} ${b[1]}`;
    s += `<path d="${d}" stroke="#bfe0ff" stroke-width="3" opacity=".22"/><path d="${d}" stroke="#e8f4ff" stroke-width="1" opacity=".95"/>`;
  }
  return s;
}

function bridgesP() {
  return bridgeP(300, 205, { arch: '#7a2230' }) // Blackfriars, al oeste
    + millennium(400, 310) // arranca bajo la cruz de St Paul's (cx = 400), como el puente real
    + bridgeP(1000, 1050, { train: true, lamps: 5 }) // Cannon Street (ferrocarril)
    + bridgeP(1250, 1400, { wf: 16, wn: 54 }); // London Bridge
}

// barcos del Támesis: turísticos, un clipper, un remolcador con gabarras
function boat(x, y, len, kind) {
  let s = `<g transform="translate(${x} ${y})">`;
  if (kind === 'tug') {
    s += `<path d="M0 0 L36 0 Q44 0 46 -6 L-2 -6 Z" fill="${M.near}"/><rect x="8" y="-14" width="16" height="8" fill="${M.near}"/><rect x="11" y="-12" width="4" height="3" fill="${M.warm}" opacity=".8"/><rect x="18" y="-20" width="3" height="6" fill="${M.near}"/>`;
    for (let i = 0; i < 2; i++) s += `<rect x="${52 + i * 58}" y="-5" width="54" height="6" fill="#0c1428"/>`;
    s += `<circle cx="22" cy="-21" r="1.2" fill="#ff4a3a"/>`;
  } else {
    const h = kind === 'clipper' ? 9 : 12;
    s += `<path d="M${-len / 2} 0 L${len / 2 - 10} 0 Q${len / 2 + 2} 0 ${len / 2 + 6} -8 L${-len / 2 - 4} -8 Z" fill="${M.near}"/><rect x="${-len / 2 + 8}" y="${-8 - h}" width="${len - 18}" height="${h}" rx="3" fill="${M.near}"/>`;
    for (let wx = -len / 2 + 12; wx < len / 2 - 14; wx += 8) s += `<rect x="${wx}" y="${-6 - h + 2}" width="5" height="${h - 6}" fill="${kind === 'clipper' ? M.cool : M.warm}" opacity="${(0.5 + rnd() * 0.4).toFixed(2)}"/>`;
    if (kind === 'party') for (let wx = -len / 2 + 10; wx < len / 2 - 10; wx += 10) s += `<circle cx="${wx}" cy="${-10 - h}" r="1.2" fill="${M.warm}"/>`;
  }
  return s + '</g>';
}

export function buildModernNear() {
  seed = 73;
  let s = `<defs><linearGradient id="riv2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c5596"/><stop offset=".45" stop-color="#1a3566"/><stop offset="1" stop-color="#0a1631"/></linearGradient>
    <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffd59a" stop-opacity=".55"/><stop offset=".5" stop-color="#ffb46a" stop-opacity=".14"/><stop offset="1" stop-color="#ffb46a" stop-opacity="0"/></radialGradient>
    <linearGradient id="refl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf86" stop-opacity=".45"/><stop offset="1" stop-color="#ffcf86" stop-opacity="0"/></linearGradient></defs>`;
  const defs = s; s = '';
  // muro del Embankment y farolas
  s += `<rect x="-10" y="414" width="1720" height="30" fill="${M.near}"/><rect x="-10" y="410" width="1720" height="4" fill="#15203a"/>`;
  for (let x = 30; x < 1720; x += 64) s += `<circle cx="${x}" cy="397" r="12" fill="url(#lampGlow)"/><rect x="${x - 0.8}" y="398" width="1.6" height="13" fill="${M.near}"/><circle cx="${x}" cy="397" r="2.2" fill="#ffe2b0"/>`;
  // río azul con reflejos de la ciudad: estelas verticales bajo lo iluminado y destellos
  s += `<rect x="-10" y="444" width="1720" height="70" fill="url(#riv2)"/>`;
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 1700, y = 448 + rnd() * 48, w = 8 + rnd() * 46;
    s += `<rect class="glint" x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="1.3" fill="${rnd() < 0.7 ? '#ffd08e' : '#bfe0ff'}" opacity="${(0.15 + rnd() * 0.4).toFixed(2)}" style="animation-delay:${(rnd() * 3).toFixed(2)}s"/>`;
  }
  s += bridgesP();
  s += boat(820, 482, 120, 'clipper') + boat(1090, 458, 0, 'tug') + boat(555, 490, 160, 'party') + boat(1510, 458, 110, 'tour');
  return defs + `<g transform="translate(${SHIFT} 0)">${s}</g>`;

}

// Coloca la Torre de Londres para que acabe en el borde derecho visible del encuadre (depende del ancho de pantalla)
export function placeTower(svg) {
  const g = svg.querySelector('.tower-of-london');
  if (!g) return;
  const w = svg.clientWidth, h = svg.clientHeight, k = Math.max(w / 1600, h / 500);
  const right = 800 + w / (2 * k); // borde derecho visible, en coordenadas del viewBox
  g.setAttribute('transform', `translate(${(right - SHIFT).toFixed(1)} 0)`);
}
