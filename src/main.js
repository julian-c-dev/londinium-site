import './style.css';
import { applyHTML, mountSwitch, era, T } from './i18n.js';
import { initFootnotes } from './modules/footnotes.js';
applyHTML();
mountSwitch();
initFootnotes();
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
const hudEra = document.getElementById('hudEra');
hudEra.textContent = era;
const yearObj = { v: 150 };
let yearTween;
// Años negativos = antes de Cristo (no hay año 0: del -1 se pasa al 1)
function showYear(v) {
  const n = Math.round(v) || 1;
  hudYear.textContent = Math.abs(n);
  hudEra.textContent = n < 0 ? T('a.C.', 'BC') : era;
}
function setYear(y, intro = false) {
  y = Number(y);
  if (yearTween) yearTween.kill();
  yearTween = gsap.to(yearObj, {
    v: y, duration: intro ? 1.6 : Math.abs(y - yearObj.v) > 500 ? 1.2 : 0.8, ease: intro ? 'power1.out' : 'power2.out',
    onUpdate: () => showYear(yearObj.v),
  });
  // la barra va del 55 a.C. (preámbulo de César) al 450 d.C.; arranca con un mínimo visible: «acabamos de empezar a contar»
  const p = Math.max(0.025, Math.min(1, (y + 55) / (450 + 55)));
  hudFill.style.width = `${y > 1000 ? 100 : p * 100}%`;
  hud.classList.toggle('modern', y > 1000);
}

// El año y el tema se deciden por posición: el último elemento cuyo borde
// superior ha cruzado la línea de lectura (robusto ante saltos de scroll).
const yearEls = [...document.querySelectorAll('[data-year]')];
const themeEls = [...document.querySelectorAll('main > section[data-theme], .card[data-theme]')];
let curYear = null;
// El contador aparece al empezar el preámbulo de César (55 a.C.); en la portada no se ve.
const hudStart = document.querySelector('[data-hud-start]');
let hudOn = false;
function syncHud() {
  const ref = hudStart || document.querySelector('.chapter-head');
  const on = !!ref && ref.getBoundingClientRect().top < innerHeight * 0.75;
  hud.classList.toggle('off', !on);
  if (on && !hudOn) {
    // empezar a contar: el número sube desde 0 y la barra arranca vacía
    hudOn = true; curYear = null; yearObj.v = 0; showYear(0);
    hudFill.style.transition = 'none'; hudFill.style.width = '0%'; void hudFill.offsetWidth; hudFill.style.transition = '';
    hud.classList.remove('counting'); void hud.offsetWidth; hud.classList.add('counting');
  } else if (!on) hudOn = false;
  const line = innerHeight * 0.55;
  let y = null;
  for (const el of yearEls) {
    if (el.id === 'descent' && !el.classList.contains('live')) continue; // oculto hasta el relevo con la portada
    if (el.getBoundingClientRect().top < line) y = el.dataset.year;
  }
  if (y === null) y = yearEls[0].dataset.year;
  if (y !== curYear) { const intro = curYear === null; curYear = y; setYear(y, intro); }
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
// Claudio sube desde abajo, de fondo, al entrar en el capítulo I
document.querySelectorAll('.ch-claudius').forEach((el) => {
  gsap.fromTo(el, { yPercent: 45 }, {
    yPercent: 0, ease: 'none',
    scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'center center', scrub: true },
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
// Al saltar, las secciones que se inicializan por el camino (mapas, 3D, pines) cambian la altura de la página
// y el destino se desplaza. Por eso, al acabar el desplazamiento se comprueba y se corrige hasta llegar.
function goTo(el, tries = 0) {
  if (!lenis) { el.scrollIntoView({ behavior: 'smooth' }); return; }
  lenis.scrollTo(el, {
    duration: tries ? 0.6 : 1.4, force: true, lock: true,
    easing: (t) => 1 - Math.pow(1 - t, 3),
    onComplete: () => {
      ScrollTrigger.refresh();
      requestAnimationFrame(() => { if (Math.abs(el.getBoundingClientRect().top) > 4 && tries < 4) goTo(el, tries + 1); });
    },
  });
}
const nav = document.getElementById('chapNav');
document.querySelectorAll('[data-chapter]').forEach((el, i) => {
  if (!el.id) el.id = `cap-${i}`;
  const a = document.createElement('a');
  a.href = `#${el.id}`;
  a.innerHTML = `<span>${el.dataset.chapter}</span><i></i>`;
  a.addEventListener('click', (e) => { e.preventDefault(); goTo(el); });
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
lazy('#site', initGeo);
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
