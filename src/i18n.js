// Idioma: ES / EN.
// - En el HTML, los elementos con data-i18n="clave" se traducen desde EN_HTML (el español es el texto original).
// - En el código, T('texto es', 'text en') devuelve el del idioma activo.
// - En los datos, tr({ es, en }) hace lo mismo con objetos.
import { EN_HTML } from './i18n-en.js';

const params = new URLSearchParams(location.search);
const pick = (v) => (v === 'es' || v === 'en' ? v : null);
export const lang = pick(params.get('lang')) || pick(localStorage.getItem('lang')) ||
  ((navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en');

export const isEn = lang === 'en';
export const T = (es, en) => (isEn ? en : es);
export const tr = (v) => (v && typeof v === 'object' && !Array.isArray(v) && 'es' in v ? (isEn ? v.en ?? v.es : v.es) : v);
export const locale = isEn ? 'en-GB' : 'es-ES';
export const fmt = (n, d = 0) => Number(n).toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d });
export const era = T('d.C.', 'AD');

export function applyHTML() {
  document.documentElement.lang = lang;
  if (!isEn) return;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const v = EN_HTML[el.dataset.i18n];
    if (v !== undefined) el.innerHTML = v;
  });
  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    // formato: "atributo:clave;atributo:clave"
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':');
      if (EN_HTML[key] !== undefined) el.setAttribute(attr, EN_HTML[key]);
    });
  });
  document.querySelectorAll('[data-chapter-en]').forEach((el) => { el.dataset.chapter = el.dataset.chapterEn; });
}

export function setLang(l) {
  if (l === lang) return;
  sessionStorage.setItem('restoreY', String(scrollY));
  localStorage.setItem('lang', l);
  const u = new URL(location.href); u.searchParams.delete('lang');
  location.replace(u.toString());
}

export function mountSwitch() {
  const el = document.createElement('div');
  el.className = 'lang-switch';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', T('Idioma', 'Language'));
  el.innerHTML = ['es', 'en'].map((l) => `<button lang="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join('');
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setLang(b.lang); });
  let bar = document.querySelector('.top-controls');
  if (!bar) { bar = document.createElement('div'); bar.className = 'top-controls'; document.body.appendChild(bar); }
  bar.appendChild(el);
}
