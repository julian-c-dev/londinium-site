import * as THREE from 'three';

// Pinta la textura del terreno en un canvas de alta resolución.
// Coordenadas locales en metros: x (este) en [X0, X1], z (sur) en [Z0, Z1]. Arriba del canvas = norte.

function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

export function paintTerrain(opts) {
  const { X0, X1, Z0, Z1, WATER, ISLANDS, MARSH, WALB, FLEET, HILLS, CITY_POLY, ruin = false, W = 2048 } = opts;
  const H = Math.round((W * (Z1 - Z0)) / (X1 - X0));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const k = W / (X1 - X0);
  const px = ([x, z]) => [(x - X0) * k, (z - Z0) * k];
  const path = (pts, close = true) => {
    g.beginPath();
    pts.forEach((p, i) => { const [a, b] = px(p); if (i) g.lineTo(a, b); else g.moveTo(a, b); });
    if (close) g.closePath();
  };
  const smoothPath = (pts) => { // contorno cerrado suavizado
    const P = pts.map(px); const n = P.length;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    g.beginPath(); const m0 = mid(P[n - 1], P[0]); g.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const m = mid(P[i], P[(i + 1) % n]); g.quadraticCurveTo(P[i][0], P[i][1], m[0], m[1]); }
    g.closePath();
  };
  const rnd = rng(ruin ? 41 : 17);

  // 1 · base: pradera con manchas grandes de color
  g.fillStyle = ruin ? '#7f8a58' : '#a3a268';
  g.fillRect(0, 0, W, H);
  // variación orgánica: ruido de baja resolución ampliado con suavizado (dos octavas)
  const meadow = ruin ? ['#6f7c4c', '#8a9160', '#75804f', '#7f8656'] : ['#b3ad6e', '#949a5c', '#a9a872', '#8d9457', '#bcb27a', '#a19c62'];
  [[48, 0.55], [140, 0.3]].forEach(([n, alpha]) => {
    const nw = n, nh = Math.round((n * H) / W);
    const nc = document.createElement('canvas'); nc.width = nw; nc.height = nh;
    const ng = nc.getContext('2d');
    for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) { ng.fillStyle = meadow[Math.floor(rnd() * meadow.length)]; ng.fillRect(x, y, 1, 1); }
    // ampliación en dos pasos (bilineal) para un degradado suave sin filtros costosos
    const mc = document.createElement('canvas'); mc.width = nw * 4; mc.height = nh * 4;
    const mg = mc.getContext('2d'); mg.imageSmoothingEnabled = true; mg.imageSmoothingQuality = 'high';
    mg.drawImage(nc, 0, 0, mc.width, mc.height);
    g.save(); g.globalAlpha = alpha; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(mc, -W / n, -H / nh, W + (2 * W) / n, H + (2 * H) / nh); g.restore();
  });

  // 2 · colinas de grava (más secas y claras)
  HILLS.forEach((h) => {
    const [x, y] = px(h.c); const r = h.r * k * 1.35;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, ruin ? 'rgba(160,150,100,.55)' : 'rgba(214,186,128,.85)');
    gr.addColorStop(0.55, ruin ? 'rgba(150,140,95,.3)' : 'rgba(204,178,122,.45)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  });

  // 3 · valles húmedos de los arroyos
  g.save(); g.filter = 'blur(10px)'; g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = 'rgba(96,120,70,.55)';
  g.lineWidth = 90 * k; path(WALB, false); g.stroke();
  g.lineWidth = 150 * k; path(FLEET, false); g.stroke();
  g.restore();

  // 4 · arboledas (manchas oscuras con copas)
  const woods = opts.woods || [];
  const wc = document.createElement('canvas'); wc.width = W; wc.height = H;
  const wg = wc.getContext('2d');
  woods.forEach(([x0, y0, r0]) => {
    for (let i = 0; i < 160; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r0;
      const [x, y] = px([x0 + Math.cos(a) * d, y0 + Math.sin(a) * d]);
      const r = (6 + rnd() * 10) * k * 1.4;
      wg.fillStyle = rnd() < 0.5 ? 'rgba(70,88,48,.32)' : 'rgba(92,108,60,.28)';
      wg.beginPath(); wg.arc(x, y, r, 0, Math.PI * 2); wg.fill();
    }
  });

  g.save(); g.filter = 'blur(3px)'; g.drawImage(wc, 0, 0); g.restore();

  // 5 · marisma con juncos
  g.save(); path(MARSH); g.clip();
  g.fillStyle = ruin ? '#6f7d56' : '#86906a'; g.fillRect(0, 0, W, H);
  g.lineWidth = 0.8;
  ['rgba(70,86,52,.55)', 'rgba(170,170,120,.45)'].forEach((col) => {
    g.strokeStyle = col; g.beginPath();
    for (let i = 0; i < 13000; i++) { const x = rnd() * W, y = rnd() * H; g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 1.5, y - 2 - rnd() * 4); }
    g.stroke();
  });
  // charcas
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W, y = rnd() * H, r = 2 + rnd() * 7;
    g.fillStyle = 'rgba(80,110,115,.45)'; g.beginPath(); g.ellipse(x, y, r * 1.6, r, rnd(), 0, Math.PI * 2); g.fill();
  }
  g.restore();

  // 6 · islas de grava
  ISLANDS.forEach((isl) => {
    g.save(); g.filter = 'blur(5px)'; g.fillStyle = ruin ? '#a69a72' : '#cdb98d'; smoothPath(isl); g.fill(); g.restore();
    g.save(); smoothPath(isl); g.clip(); // grano de grava
    for (let i = 0; i < 2500; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(120,100,70,.35)' : 'rgba(240,225,190,.35)'; g.fillRect(rnd() * W, rnd() * H, 1.5, 1.5); }
    g.restore();
  });

  // 7 · cauce y orillas: barro húmedo que se funde con el agua
  g.save(); g.fillStyle = '#5a4e3c'; path(WATER); g.fill(); g.restore();
  g.save(); g.filter = 'blur(6px)'; g.lineJoin = 'round';
  g.strokeStyle = 'rgba(122,104,74,.95)'; g.lineWidth = 26 * k; path(WATER); g.stroke();
  g.strokeStyle = 'rgba(176,156,112,.7)'; g.lineWidth = 10 * k; path(WATER); g.stroke();
  g.restore();

  // 8 · arroyos
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = '#4f7d86'; g.lineWidth = Math.max(2, 9 * k); path(WALB, false); g.stroke();
  g.lineWidth = Math.max(3, 16 * k); path(FLEET, false); g.stroke();
  g.restore();

  // 9 · ruina: tierra oscura dentro del recinto
  if (ruin) {
    g.save(); g.filter = 'blur(8px)'; g.fillStyle = 'rgba(58,54,40,.9)'; path(CITY_POLY); g.fill(); g.restore();
    g.save(); path(CITY_POLY); g.clip();
    for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(90,84,62,.5)' : 'rgba(40,38,30,.5)'; g.fillRect(rnd() * W, rnd() * H, 2, 2); }
    g.restore();
  }

  // 10 · grano fino
  const img = g.getImageData(0, 0, W, H); const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() - 0.5) * 18;
    d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.8;
  }
  g.putImageData(img, 0, 0);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Mapa de relieve para las ondas del agua (se repite y se desplaza). */
export function waterBump() {
  const S = 256; const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
  const rnd = rng(5);
  for (let i = 0; i < 900; i++) {
    const x = rnd() * S, y = rnd() * S, w = 6 + rnd() * 22;
    g.strokeStyle = rnd() < 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.3)';
    g.lineWidth = 1 + rnd() * 1.5;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y + (rnd() - 0.5) * 3, x + w, y); g.stroke();
    // copia para que la textura sea continua en los bordes
    if (x + w > S) { g.beginPath(); g.moveTo(x - S, y); g.quadraticCurveTo(x - S + w / 2, y, x - S + w, y); g.stroke(); }
  }
  g.filter = 'blur(1px)'; g.drawImage(c, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
