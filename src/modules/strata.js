import { T, fmt, era } from '../i18n.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Columna estratigráfica idealizada de la City (profundidades orientativas).
export const LAYERS = [
  { from: -1.2, to: 0, name: T('Aire', 'Air'), year: 2026, color: '#1a1512', sky: true },
  { from: 0, to: 0.5, name: T('Asfalto y hormigón', 'Tarmac and concrete'), year: 2026, when: '2026', color: '#3d3b38', c: '#bdb6aa',
    text: T('La calle de hoy. Debajo, cables, tuberías y cimientos de oficinas.', 'Today’s street. Beneath it, cables, pipes and office foundations.') },
  { from: 0.5, to: 1.6, name: T('Londres victoriano y georgiano', 'Georgian and Victorian London'), year: 1850, when: '1700 – 1900', color: '#5a4636', c: '#d4a373',
    text: T('Sótanos de ladrillo, loza, pipas de arcilla. Cada siglo levanta el suelo unos centímetros.', 'Brick cellars, china, clay pipes. Every century raises the ground a few centimetres.') },
  { k: 'fire', from: 1.6, to: 2.0, name: T('Gran Incendio', 'Great Fire'), year: 1666, when: '1666', color: '#2b2420', c: '#ff8a4c',
    text: T('Una capa de ceniza y escombro quemado. No es la primera vez que la ciudad arde.', 'A layer of ash and burnt rubble. Not the first time the city has burned.') },
  { from: 2.0, to: 3.4, name: T('Londres medieval', 'Medieval London'), year: 1200, when: '886 – 1600', color: '#6b543d', c: '#c9a76b',
    text: T('Pozos negros, suelos de iglesia, cimientos de piedra. La ciudad vuelve a llenar el recinto romano.', 'Cesspits, church floors, stone foundations. The city fills the Roman walls again.') },
  { k: 'dark', from: 3.4, to: 4.1, name: T('Tierra oscura', 'Dark earth'), year: 700, when: T('s. III – IX', '3rd – 9th c.'), color: '#29231e', c: '#9c9384',
    text: T('Tierra negra y homogénea. Empezó a formarse ya en época romana, en huertos y solares vacíos, y siguió durante siglos de abandono.', 'Black, even soil. It began to form in Roman times, in gardens and empty plots, and kept building up through centuries of abandonment.') },
  { k: 'roman', from: 4.1, to: 5.9, name: 'Londinium', year: 200, when: T('c. 70 – 400 d.C.', 'c. AD 70 – 400'), color: '#8a6a4b', c: '#e3b27a',
    text: T('Suelos de mortero, mosaicos, muros de ragstone, monedas, ánforas. Varias ciudades romanas apiladas.', 'Mortar floors, mosaics, ragstone walls, coins, amphorae. Several Roman cities stacked on top of each other.') },
  { from: 5.9, to: 6.25, name: T('Capa roja de Boudica', 'Boudica’s red layer'), year: 61, when: T('60 / 61 d.C.', 'AD 60 / 61'), color: '#9c3a22', c: '#ff6a2b',
    text: T('Barro de paredes cocido por el incendio. Una fecha exacta escrita en la tierra.', 'Wall clay baked by the fire. An exact date written in the ground.') },
  { from: 6.25, to: 6.7, name: T('El primer Londinium', 'The first Londinium'), year: 50, when: T('c. 47 – 60 d.C.', 'c. AD 47 – 60'), color: '#7c6448', c: '#e3b27a',
    text: T('Desagües de madera, cimientos de casas de barro. El principio de todo.', 'Timber drains, footings of clay houses. The beginning of it all.') },
  { k: 'gravel', from: 6.7, to: 8.2, name: T('Grava natural del Támesis', 'Natural Thames gravel'), year: 43, when: T('antes del 47 d.C.', 'before AD 47'), color: '#b59a6c', c: '#f0dcb0',
    text: T('Grava y arena depositadas por el río durante la Edad de Hielo. Debajo de esto, no hay ciudad.', 'Gravel and sand laid down by the river in the Ice Age. Below this, there is no city.') },
];

const noise = (seed, base) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${base}' numOctaves='3' seed='${seed}'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E")`;

export function initStrata() {
  const col = document.getElementById('strata');
  const notesEl = document.getElementById('strataNotes');
  const depthNum = document.getElementById('depthNum');
  const caveat = document.querySelector('.strata-caveat');
  if (!col) return;

  const top = LAYERS[0].from, bottom = LAYERS.at(-1).to;
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  LAYERS.forEach((L, i) => {
    const d = document.createElement('div');
    d.className = 'stratum';
    d.dataset.i = i;
    d.style.background = L.sky ? 'linear-gradient(#12100e, #1a1512)' : L.color;
    if (!L.sky) {
      d.style.setProperty('--tex', noise(i + 2, i === 3 || i === 5 ? 0.04 : 0.9));
    }
    col.appendChild(d);

    if (!L.sky) {
      const n = document.createElement('div');
      n.className = 'strata-note';
      n.style.setProperty('--c', L.c);
      n.innerHTML = `<span class="k">${L.when} · ${fmt(L.from, 1)}–${fmt(L.to, 1)} m</span><h4>${L.name}</h4><p>${L.text}</p>`;
      notesEl.appendChild(n);
    }
  });
  const notes = [...notesEl.children];
  const strata = [...col.children];

  let pxPerM = 0;
  const stones = (L, i, w, h) => {
    seed = 3 + i * 17;
    const grav = L.k === 'gravel', rom = L.k === 'roman';
    const n = Math.round((w * h) / (grav ? 900 : rom ? 5000 : L.k === 'dark' ? 60000 : 14000));
    let svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;inset:0">`;
    for (let k = 0; k < n; k++) {
      const x = rnd() * w, y = rnd() * h, r = 2 + rnd() * (grav ? 7 : 12);
      const fill = rom && rnd() < 0.3 ? '#a8452a' : L.k === 'fire' ? 'rgba(255,120,60,.25)' : 'rgba(255,240,220,.16)';
      svg += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${r.toFixed(1)}" ry="${(r * (0.45 + rnd() * 0.35)).toFixed(1)}" transform="rotate(${(rnd() * 40 - 20).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="${fill}"/>`;
    }
    if (rom) { // fragmento de mosaico, ánfora y muro
      const cx = w * 0.36, cy = h * 0.7;
      for (let k = 0; k < 160; k++) svg += `<rect x="${cx + (k % 32) * 9}" y="${cy + Math.floor(k / 32) * 9}" width="8" height="8" fill="${['#e9e2d0', '#2f2c2a', '#a5452f', '#c79a3d'][(k * 7 + Math.floor(k / 32)) % 4]}"/>`;
      svg += `<path d="M${w * 0.5} ${h * 0.3} q 30 -40 60 0 l -8 50 q -22 14 -44 0 Z" fill="#b8704a" opacity=".85"/>`;
      for (let k = 0; k < 5; k++) svg += `<rect x="${w * 0.12}" y="${h * 0.2 + k * 22}" width="120" height="${k % 3 === 2 ? 8 : 18}" fill="${k % 3 === 2 ? '#a5452f' : '#9d9483'}"/>`;
    }
    if (L.k === 'fire') svg += `<rect x="${w * 0.4}" y="${h * 0.35}" width="200" height="12" fill="#1a1512" transform="rotate(-4 ${w * 0.4} ${h * 0.35})"/>`;
    return svg + '</svg>';
  };
  const layout = () => {
    pxPerM = innerHeight * 0.62;
    strata.forEach((d, i) => {
      const L = LAYERS[i];
      const h = (L.to - L.from) * pxPerM + 1;
      d.style.top = `${(L.from - top) * pxPerM}px`;
      d.style.height = `${h}px`;
      if (!L.sky) d.innerHTML = stones(L, i, innerWidth, h);
    });
    col.style.height = `${(bottom - top) * pxPerM}px`;
  };
  layout();
  addEventListener('resize', layout);

  const sec = document.getElementById('descent');
  const state = { p: 0 };
  let active = -1;
  const update = () => {
    // profundidad en el centro de la pantalla
    const depth = top + 0.5 * innerHeight / pxPerM + state.p * (bottom - top - innerHeight / pxPerM);
    const shown = Math.max(0, depth);
    col.style.transform = `translateY(${-(depth - top) * pxPerM + innerHeight / 2}px)`;
    depthNum.textContent = (shown > 0 ? '−' : '') + fmt(shown, 1);
    const idx = LAYERS.findIndex((L) => depth >= L.from && depth < L.to);
    if (idx !== active) {
      active = idx;
      notes.forEach((n, i) => n.classList.toggle('on', i === idx - 1));
    }
    caveat.style.display = depth > 0.2 ? 'block' : 'none';
    if (idx >= 0) sec.dataset.year = LAYERS[idx].year;
  };
  // Relevo con la portada: el descenso solo se muestra cuando llega arriba del todo,
  // y su primer fotograma coincide con el último de la portada.
  ScrollTrigger.create({ trigger: sec, start: 'top top+=1', end: 'bottom top', onToggle: (st) => sec.classList.toggle('live', st.isActive) });
  gsap.to(state, {
    p: 1, ease: 'none', onUpdate: update,
    scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.4 },
  });
  update();
}
