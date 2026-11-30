// Proyección local (metros) para mapas a escala de ciudad, en píxeles de pantalla.
import { line, curveCatmullRom, curveCatmullRomClosed, curveLinearClosed } from 'd3-shape';
import { toLocal } from '../data.js';

export function cityProjector(w, h, bounds, pad = 0, mode = 'cover') {
  const a = toLocal(bounds[0]), b = toLocal(bounds[1]);
  const minX = Math.min(a[0], b[0]), maxX = Math.max(a[0], b[0]);
  const minZ = Math.min(a[1], b[1]), maxZ = Math.max(a[1], b[1]);
  const sx = (w - pad * 2) / (maxX - minX), sz = (h - pad * 2) / (maxZ - minZ);
  const k = mode === 'cover' ? Math.max(sx, sz) : Math.min(sx, sz);
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
  const p = (ll) => { const [x, z] = toLocal(ll); return [w / 2 + (x - cx) * k, h / 2 + (z - cz) * k]; };
  return { p, k };
}

export const pathOf = (pts, proj, { closed = false, smooth = false } = {}) => {
  const gen = line();
  if (smooth) gen.curve(closed ? curveCatmullRomClosed : curveCatmullRom);
  else if (closed) gen.curve(curveLinearClosed);
  return gen(pts.map(proj.p));
};

export const defs = `
<defs>
  <pattern id="marshPat" width="14" height="10" patternUnits="userSpaceOnUse">
    <rect width="14" height="10" fill="#d8d5b8"/>
    <path d="M2 8 v-4 M5 8 v-6 M8 8 v-3" stroke="#8f9a6a" stroke-width="1" fill="none"/>
  </pattern>
  <radialGradient id="hillGrad"><stop offset="0" stop-color="#c9a36b" stop-opacity=".55"/><stop offset="1" stop-color="#c9a36b" stop-opacity="0"/></radialGradient>
</defs>`;
