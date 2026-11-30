import './style.css';
import { applyHTML, mountSwitch, era } from './i18n.js';
applyHTML();
mountSwitch();
history.scrollRestoration = 'manual';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { initHeroRoman } from './modules/heroRoman.js';
import { initStrata } from './modules/strata.js';
import { initGeo } from './modules/geo.js';
import { initCity } from './modules/city3d.js';
import { initRoads } from './modules/roads.js';
import { initPort } from './modules/port.js';
import { initWall } from './modules/wall3d.js';
import { initMithras } from './modules/mithras3d.js';
import { initMosaic } from './modules/mosaic.js';
import { initPopulation } from './modules/population.js';
import { initMyths } from './modules/myths.js';
import { initToday } from './modules/today.js';
import { initTimeline } from './modules/timeline.js';
import { initWaterfront } from './modules/waterfront.js';
import { initPoultry } from './modules/poultry.js';
import { initProvinces } from './modules/provinces.js';

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Scroll suave ----------
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

// ---------- HUD de año ----------
const hudYear = document.getElementById('hudYear');
const hudFill = document.getElementById('hudFill');
const hud = document.querySelector('.hud');
document.getElementById('hudEra').textContent = era;
const yearObj = { v: 150 };
let yearTween;
function setYear(y) {
  y = Number(y);
  if (yearTween) yearTween.kill();
  yearTween = gsap.to(yearObj, {
    v: y, duration: Math.abs(y - yearObj.v) > 500 ? 1.2 : 0.8, ease: 'power2.out',
    onUpdate: () => { hudYear.textContent = Math.round(yearObj.v); },
  });
  const p = Math.max(0, Math.min(1, (y - 43) / (450 - 43)));
  hudFill.style.width = `${y > 1000 ? 100 : p * 100}%`;
  hud.classList.toggle('modern', y > 1000);
}

// El año y el tema se deciden por posición: el último elemento cuyo borde
// superior ha cruzado la línea de lectura (robusto ante saltos de scroll).
const yearEls = [...document.querySelectorAll('[data-year]')];
const themeEls = [...document.querySelectorAll('main > section[data-theme], .card[data-theme]')];
let curYear = null;
function syncHud() {
  const line = innerHeight * 0.55;
  let y = null;
  for (const el of yearEls) {
    if (el.id === 'descent' && !el.classList.contains('live')) continue; // oculto hasta el relevo con la portada
    if (el.getBoundingClientRect().top < line) y = el.dataset.year;
  }
  if (y === null) y = yearEls[0].dataset.year;
  if (y !== curYear) { curYear = y; setYear(y); }
  let t = null;
  for (const el of themeEls) {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * 0.5 && (!el.classList.contains('card') || r.bottom > innerHeight * 0.35)) t = el.dataset.theme;
  }
  if (t) setTheme(t);
}
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: syncHud });
addEventListener('scroll', () => requestAnimationFrame(syncHud), { passive: true });

// ---------- Temas por sección ----------
function setTheme(t) { if (document.body.dataset.theme !== t) document.body.dataset.theme = t; }

// ---------- Parallax ----------
document.querySelectorAll('[data-speed]').forEach((el) => {
  const speed = parseFloat(el.dataset.speed);
  const host = el.closest('section');
  gsap.fromTo(el, { y: () => -speed * innerHeight * 0.5 }, {
    y: () => speed * innerHeight * 0.5, ease: 'none',
    scrollTrigger: { trigger: host, start: host.id === 'hero' ? 'top top' : 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
  });
});
// cabeceras de capítulo: entrada del texto
document.querySelectorAll('.chapter-head .ch-body').forEach((el) => {
  gsap.from(el.children, {
    y: 60, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 80%' },
  });
});

// tarjetas con barras comparativas
document.querySelectorAll('.card').forEach((c) => {
  ScrollTrigger.create({ trigger: c, start: 'top 75%', onEnter: () => c.classList.add('in') });
});

// ---------- Navegación de capítulos ----------
const nav = document.getElementById('chapNav');
document.querySelectorAll('[data-chapter]').forEach((el, i) => {
  if (!el.id) el.id = `cap-${i}`;
  const a = document.createElement('a');
  a.href = `#${el.id}`;
  a.innerHTML = `<span>${el.dataset.chapter}</span><i></i>`;
  a.addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'smooth' }); });
  nav.appendChild(a);
  const next = el.nextElementSibling;
  ScrollTrigger.create({
    trigger: el, endTrigger: next || el, start: 'top 50%', end: 'bottom 50%',
    onToggle: (s) => a.classList.toggle('on', s.isActive),
  });
});

// ---------- Módulos (perezosos: se crean cerca de su sección) ----------
const lazy = (sel, fn) => {
  const el = document.querySelector(sel);
  if (!el) return;
  const io = new IntersectionObserver((ents) => {
    if (ents.some((e) => e.isIntersecting)) { io.disconnect(); fn(el); ScrollTrigger.refresh(); }
  }, { rootMargin: '150% 0px' });
  io.observe(el);
};

initHeroRoman();
initStrata();
lazy('#geo', initGeo);
lazy('#city', (el) => initCity(el, { mode: 'rise' }));
lazy('#roads', initRoads);
lazy('#port', initPort);
lazy('#wall', initWall);
lazy('#mithras', initMithras);
lazy('#mosaic', initMosaic);
lazy('#decline', (el) => initCity(el, { mode: 'fall' }));
lazy('#pop', initPopulation);
lazy('#waterfront', initWaterfront);
lazy('#poultry', initPoultry);
lazy('#provinces', initProvinces);
initMyths();
lazy('#today', initToday);
initTimeline();

addEventListener('load', () => {
  ScrollTrigger.refresh();
  // tras cambiar de idioma, volver al mismo punto de la historia
  const y = Number(sessionStorage.getItem('restoreY'));
  sessionStorage.removeItem('restoreY');
  if (y > 0) { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); }
  syncHud();
});
