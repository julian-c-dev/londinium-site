// Contenido editable: los textos de la web viven en contenido/*.md (español e inglés juntos).
// Este módulo los lee y los convierte en el HTML que usa la página.
//
// Formato de cada archivo (ver contenido/LEEME.md):
//   ## clave            → un bloque de texto; «clave» es el data-i18n del elemento en index.html
//   ### es / ### en     → versión en cada idioma
//   #### Título         → rótulo de la tarjeta (rojo, mayúsculas)
//   ##### Subtítulo     → rótulo pequeño de una lista (p. ej. las legiones)
//   **negrita**  *cursiva*  ~~tachado~~  [^5] llamada a la nota 5
//   [^5]: texto         → la nota 5 (se muestra al pasar el ratón por el número)
//   > texto             → párrafo secundario (letra más pequeña)
//   = 800 | barcos      → cifra destacada (varias líneas seguidas = varias cifras en fila)
//   - elemento          → lista
//   ![pie](archivo.webp "texto alternativo")   → imagen de src/assets
//   {.clase}            → en su propia línea, aplica esa clase al bloque siguiente
//   <!-- comentario -->  → no se muestra
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const inline = (s) => s
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/~~(.+?)~~/g, '<s>$1</s>')
  .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, '$1<i>$2</i>')
  .replace(/\[\^(\d+)\]/g, '<sup>$1</sup>');

const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const IMG = /!\[((?:[^\][]|\[\^\d+\])*)\]\(([^\s)]+)(?:\s+"([^"]*)")?\)/g; // el pie puede llevar llamadas a nota [^n]
function figure(cap, src, alt, cls) {
  const c = cls ? ` class="${cls}"` : '';
  const fc = cap ? `<figcaption>${inline(cap)}</figcaption>` : '';
  return `<figure${c}><img src="/src/assets/${src}" alt="${attr(alt || '')}" loading="lazy">${fc}</figure>`;
}

// Convierte el texto de un idioma en HTML. Si es un único párrafo sin marcas, devuelve solo el texto (títulos, rótulos…).
export function render(md) {
  const notes = [];
  const lines = md.replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/);
  const kept = [];
  for (const l of lines) {
    const m = l.match(/^\[\^(\d+)\]:\s*(.*)$/);
    if (m) notes.push([Number(m[1]), m[2]]);
    else kept.push(l);
  }
  const blocks = kept.join('\n').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const out = [];
  let cls = '';
  for (let b of blocks) {
    const c = b.match(/^\{((?:\.[\w-]+\s*)+)\}\s*(?:\n|$)/);
    if (c) { cls = c[1].trim().split(/\s+/).map((x) => x.slice(1)).join(' '); b = b.slice(c[0].length).trim(); if (!b) continue; }
    const k = cls ? ` class="${cls}"` : '';
    const ls = b.split('\n');
    if (b.startsWith('##### ')) out.push(`<p class="legions-k">${inline(b.slice(6))}</p>`);
    else if (b.startsWith('#### ')) out.push(`<p class="step-k">${inline(b.slice(5))}</p>`);
    else if (ls.every((l) => l.startsWith('= '))) {
      out.push(`<div class="stat-row">${ls.map((l) => { const [big, small = ''] = l.slice(2).split('|').map((x) => x.trim()); return `<div class="stat"><b>${inline(big)}</b><span>${inline(small)}</span></div>`; }).join('')}</div>`);
    } else if (ls.every((l) => l.startsWith('- '))) {
      const wrap = cls.split(' ').includes('legions');
      out.push(`<ul${k}>${ls.map((l) => `<li>${wrap ? `<b>${inline(l.slice(2))}</b>` : inline(l.slice(2))}</li>`).join('')}</ul>`);
    } else if (b.startsWith('> ')) out.push(`<p class="aside${cls ? ' ' + cls : ''}">${inline(ls.map((l) => l.replace(/^>\s?/, '')).join(' '))}</p>`);
    else if (b.replace(IMG, '').trim() === '') {
      const imgs = [...b.matchAll(IMG)];
      if (imgs.length > 1) out.push(`<div${k}>${imgs.map((m) => figure(m[1], m[2], m[3])).join('')}</div>`);
      else out.push(figure(imgs[0][1], imgs[0][2], imgs[0][3], cls));
    } else if (/^[↘↓]/.test(b)) out.push(`<p class="fig-ref">${inline(ls.join(' '))}</p>`);
    else out.push(`<p${k}>${inline(ls.join(' '))}</p>`);
    cls = '';
  }
  if (notes.length) {
    notes.sort((a, b) => a[0] - b[0]);
    out.push(`<ol class="card-notes"${notes[0][0] > 1 ? ` start="${notes[0][0]}"` : ''}>${notes.map(([, t]) => `<li>${inline(t)}</li>`).join('')}</ol>`);
  }
  if (out.length === 1 && /^<p>/.test(out[0]) && !notes.length) return out[0].slice(3, -4);
  return out.join('\n');
}

// Lee todos los archivos de la carpeta y devuelve { es: {clave: html}, en: {clave: html} }
export function loadContent(dir) {
  const es = {}, en = {};
  for (const f of readdirSync(dir).filter((x) => /^\d.*\.md$/.test(x)).sort()) {
    const text = readFileSync(join(dir, f), 'utf8');
    let key = null, lang = null, buf = [];
    const flush = () => { if (key && lang) (lang === 'es' ? es : en)[key] = render(buf.join('\n')); buf = []; };
    for (const line of text.split(/\r?\n/)) {
      const h2 = line.match(/^## (\S+)/);
      const h3 = line.match(/^### (es|en)\s*$/);
      if (h2) { flush(); key = h2[1]; lang = null; }
      else if (h3) { flush(); lang = h3[1]; }
      else if (lang) buf.push(line);
    }
    flush();
  }
  return { es, en };
}

// Plugin de Vite: mete el español en index.html y ofrece el inglés como módulo virtual.
export function contenidoPlugin(dir) {
  const VIRTUAL = 'virtual:contenido-en', RESOLVED = '\0' + VIRTUAL;
  return {
    name: 'londinium-contenido',
    resolveId(id) { return id === VIRTUAL ? RESOLVED : null; },
    load(id) {
      if (id !== RESOLVED) return null;
      return `export default ${JSON.stringify(loadContent(dir).en)};`;
    },
    transformIndexHtml(html) {
      const { es } = loadContent(dir);
      return html
        .replace(/<!--c:([\w-]+)-->/g, (m, k) => (k in es ? es[k] : m))
        .replace(/\{\{c:([\w-]+)\}\}/g, (m, k) => (k in es ? attr(es[k]) : m));
    },
    configureServer(server) {
      server.watcher.add(dir);
      server.watcher.on('change', (file) => {
        if (!file.replace(/\\/g, '/').includes('/contenido/') || !file.endsWith('.md')) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}
