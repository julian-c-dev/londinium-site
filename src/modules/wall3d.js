import { T } from '../i18n.js';
import * as THREE from 'three';
import gsap from 'gsap';
import { makeRenderer, runLoop, dragOrbit, makeLabels, smooth } from './three-common.js';
import { landWall, riverWall, gates, romanThames } from '../data.js';
import { cityProjector, pathOf } from './localmap.js';

function blockTexture({ base, mortar, rows, cols, jitter, palette, seed = 1, w = 512, h = 256 }) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.fillStyle = mortar; g.fillRect(0, 0, w, h);
  const rh = h / rows;
  for (let r = 0; r < rows; r++) {
    let x = -rnd() * 40;
    while (x < w) {
      const bw = (w / cols) * (0.6 + rnd() * 0.8);
      g.fillStyle = palette[Math.floor(rnd() * palette.length)];
      const j = jitter * rh;
      g.beginPath();
      g.moveTo(x + 2 + rnd() * j, r * rh + 2 + rnd() * j);
      g.lineTo(x + bw - 2 - rnd() * j, r * rh + 2 + rnd() * j);
      g.lineTo(x + bw - 2 - rnd() * j, (r + 1) * rh - 2 - rnd() * j);
      g.lineTo(x + 2 + rnd() * j, (r + 1) * rh - 2 - rnd() * j);
      g.fill();
      x += bw;
    }
  }
  g.globalAlpha = 0.18;
  for (let i = 0; i < 4000; i++) { g.fillStyle = rnd() < 0.5 ? '#000' : '#fff'; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  void base;
  return t;
}

export function initWall(section) {
  const canvas = document.getElementById('wallCanvas');
  const steps = [...document.querySelectorAll('#wallSteps p')];
  const renderer = makeRenderer(canvas);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d9d3c7');
  scene.fog = new THREE.Fog('#d9d3c7', 40, 90);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x6a5a48, 1.4));
  const sun = new THREE.DirectionalLight(0xffe4c0, 2.8);
  sun.position.set(14, 22, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25 });
  scene.add(sun);

  const LEN = 22;
  const rag = blockTexture({ mortar: '#bdb4a2', rows: 6, cols: 7, jitter: 0.25, palette: ['#a79d8a', '#9a907c', '#b3a994', '#8f8571', '#a39985'], seed: 4 });
  const ragMat = (rep) => { const t = rag.clone(); t.needsUpdate = true; t.repeat.set(rep, 1); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); };
  const tile = blockTexture({ mortar: '#c9b9a0', rows: 3, cols: 5, jitter: 0.05, palette: ['#a94a2c', '#b8573a', '#9b3f26', '#c0603f'], seed: 7 });
  tile.repeat.set(8, 1);
  const tileMat = new THREE.MeshStandardMaterial({ map: tile, roughness: 0.85 });
  const core = blockTexture({ mortar: '#cdbf9f', rows: 10, cols: 10, jitter: 0.5, palette: ['#8f8571', '#a8a08f', '#6f6658', '#b4a78c'], seed: 9 });
  const coreMat = new THREE.MeshStandardMaterial({ map: core, roughness: 1 });
  const sandMat = new THREE.MeshStandardMaterial({ color: '#b0704a', roughness: 0.9 });
  const flint = new THREE.MeshStandardMaterial({ map: blockTexture({ mortar: '#8a7860', rows: 8, cols: 14, jitter: 0.6, palette: ['#3d3a38', '#5a5550', '#d8d2c4', '#2f2c2a'], seed: 2 }), roughness: 0.9 });
  const earth = new THREE.MeshStandardMaterial({ color: '#8a7253', roughness: 1 });
  const grass = new THREE.MeshStandardMaterial({ color: '#8d8a5c', roughness: 1 });

  // terreno con zanja y foso
  {
    const s = new THREE.Shape();
    const pts = [[-14, -4], [-14, 0], [-1.65, 0], [-1.65, -1.2], [1.65, -1.2], [1.65, 0], [6, 0], [8, -2], [10, 0], [18, 0], [18, -4]];
    s.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(([z, y]) => s.lineTo(z, y));
    const geo = new THREE.ExtrudeGeometry(s, { depth: LEN + 16, bevelEnabled: false });
    const m = new THREE.Mesh(geo, [earth, grass]);
    m.rotation.y = -Math.PI / 2; m.position.x = (LEN + 16) / 2; m.receiveShadow = true; scene.add(m);
    // agua en el foso
    const w = new THREE.Mesh(new THREE.BoxGeometry(LEN + 16, 0.1, 3), new THREE.MeshStandardMaterial({ color: '#5d6d5a', roughness: 0.3 }));
    w.position.set(0, -1.6, 8); w.scale.z = 0.7; scene.add(w);
  }

  const parts = []; // { mesh, step }
  const addPart = (w, h, d, mat, x, y0, z, step) => {
    const g = new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);
    const mats = Array.isArray(mat) ? mat : [coreMat, mat, mat, mat, mat, mat];
    const m = new THREE.Mesh(g, mats);
    m.position.set(x, y0, z); m.castShadow = m.receiveShadow = true;
    m.scale.y = 0.001; scene.add(m);
    parts.push({ m, step });
    return m;
  };
  // 1 cimiento
  addPart(LEN, 1.2, 3.3, [flint, flint, flint, flint, flint, flint], 0, -1.2, 0, 1);
  // 2–3 muro con hiladas de ladrillo
  addPart(LEN, 0.35, 2.9, sandMat, 0, 0, 0.05, 2);
  const layers = [[0.35, 1.6, 'r'], [1.6, 1.9, 't'], [1.9, 3.1, 'r'], [3.1, 3.4, 't'], [3.4, 4.6, 'r'], [4.6, 4.9, 't'], [4.9, 6.0, 'r']];
  layers.forEach(([y0, y1, k], i) => {
    const thick = 2.7 - (y0 / 6) * 0.45;
    const st = k === 't' ? 3 : 2 + i * 0.12;
    addPart(LEN, y1 - y0, thick, k === 't' ? tileMat : ragMat(LEN / 6), 0, y0, (2.5 - thick) / 2, k === 't' ? 3 + i * 0.04 : st);
  });
  // 5 coronación
  addPart(LEN, 0.25, 2.2, ragMat(LEN / 6), 0, 6.0, 0.15, 4);
  for (let x = -LEN / 2 + 0.6; x < LEN / 2; x += 1.8) addPart(0.9, 1.2, 0.5, ragMat(0.3), x, 6.25, 1.0, 4.2);
  addPart(LEN, 1.0, 0.5, ragMat(LEN / 6), 0, 6.25, 1.0, 4.1).scale.y = 0.001;
  // terraplén interior
  {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(-5, 0); s.lineTo(0, 2.6); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: LEN, bevelEnabled: false });
    const m = new THREE.Mesh(g, earth); m.rotation.y = -Math.PI / 2; m.position.set(LEN / 2, 0, -1.2);
    m.castShadow = m.receiveShadow = true; m.scale.y = 0.001; scene.add(m); parts.push({ m, step: 4.3 });
  }
  // figuras a escala: estatura media de un hombre (1,70 m) y una mujer (1,58 m) de Londinium
  const pm = new THREE.MeshStandardMaterial({ color: '#3b3029', roughness: 0.8 });
  const figure = (hgt, x, z, w = 0.2) => {
    const g = new THREE.Group();
    const headR = hgt * 0.076;
    const bodyLen = hgt - headR * 2 - w * 2 - 0.02;
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(w, bodyLen, 4, 10), pm); body.position.y = w + bodyLen / 2;
    const head = new THREE.Mesh(new THREE.SphereGeometry(headR, 16, 12), pm); head.position.y = hgt - headR;
    g.add(body, head); g.position.set(x, 0, z); g.traverse((o) => (o.castShadow = true)); scene.add(g);
  };
  figure(1.69, 3, 4);
  figure(1.58, 3.8, 4.3, 0.18);

  const labels = makeLabels(document.getElementById('wallLabels'), camera, canvas, [
    { text: T('Foso', 'Ditch'), pos: [-6, 0.2, 8], step: 0, cls: 'dark' },
    { text: T('Cimiento de arcilla y sílex', 'Clay and flint footing'), pos: [LEN / 2 + 0.2, -0.6, 0], step: 1, cls: 'dark' },
    { text: T('Plinto de arenisca', 'Sandstone plinth'), pos: [LEN / 2 + 0.1, 0.3, 1.4], step: 2, cls: 'dark' },
    { text: T('Núcleo de cascote', 'Rubble core'), pos: [LEN / 2 + 0.1, 2.2, -0.4], step: 2.2, cls: 'dark' },
    { text: T('Hiladas de ladrillo', 'Tile courses'), pos: [LEN / 2 + 0.1, 4.8, 1.2], step: 3, cls: 'dark' },
    { text: T('Parapeto', 'Parapet'), pos: [LEN / 2, 7.4, 1.0], step: 4.2, cls: 'dark' },
    { text: T('1,69 m', '1.69 m'), pos: [3, 1.84, 4], step: 4, cls: 'dark' },
    { text: T('1,58 m', '1.58 m'), pos: [3.8, 1.72, 4.3], step: 4.2, cls: 'dark' },
  ]);

  const orbit = dragOrbit(canvas, { minPitch: -0.4, maxPitch: 0.4 });
  const state = { p: 0 };
  gsap.to(state, { p: 5, ease: 'none', scrollTrigger: { trigger: section.querySelector('.wall-scroll'), start: 'top top', end: 'bottom bottom', scrub: 0.6 } });

  let lastStep = -1;
  runLoop(canvas, renderer, camera, () => {
    orbit.step();
    const p = state.p;
    parts.forEach(({ m, step }) => { m.scale.y = Math.max(0.001, smooth(step - 0.05, step + 0.55, p)); });
    const ang = 1.05 + orbit.yaw - p * 0.06;
    const r = 36 - p * 1.0;
    camera.position.set(4 + Math.sin(ang) * r, 9 + p * 1.0 + orbit.pitch * 10, 2 + Math.cos(ang) * r);
    camera.lookAt(5, 1.2 + p * 0.45, 2);
    renderer.render(scene, camera);
    labels((l) => p >= l.step + 0.35);
    const si = Math.min(4, Math.floor(p));
    if (si !== lastStep) {
      lastStep = si;
      steps.forEach((el, i) => { el.classList.toggle('on', i === si); el.classList.toggle('done', i < si); });
    }
  });

  // minimapa del trazado
  const svg = document.getElementById('wallMap');
  const drawMap = () => {
    const w = svg.clientWidth, h = svg.clientHeight;
    if (!w || !h) return;
    const P = cityProjector(w, h, [[-0.106, 51.5075], [-0.073, 51.5195]], 10, 'contain');
    let s = `<path d="${pathOf(romanThames, P, { closed: true, smooth: true })}" fill="#9fb8c0" opacity=".6"/>`;
    s += `<path class="w" d="${pathOf(landWall, P)}"/><path class="w river" d="${pathOf(riverWall, P)}"/>`;
    s += gates.map((g) => { const [x, y] = P.p(g.c); return `<g class="g ${g.kind}" transform="translate(${x},${y})"><circle r="3.5"/><text x="6" y="-6">${g.name}</text></g>`; }).join('');
    s += `<g class="g-legend" transform="translate(8,${h - 40})"><g class="g main"><circle r="3.5" cx="4"/><text x="12" y="3">${T('puerta principal', 'main gate')}</text></g>` +
      `<g class="g fort" transform="translate(0,13)"><circle r="3.5" cx="4"/><text x="12" y="3">${T('puerta del fuerte', 'fort gate')}</text></g>` +
      `<g class="g later" transform="translate(0,26)"><circle r="3.5" cx="4"/><text x="12" y="3">${T('añadida después · nombres medievales', 'added later · medieval names')}</text></g></g>`;
    svg.innerHTML = s;
    const wl = svg.querySelector('.w');
    const len = wl.getTotalLength();
    wl.style.strokeDasharray = len;
    gsap.fromTo(wl, { strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: section.querySelector('.wall-scroll'), start: 'top top', end: 'bottom bottom', scrub: true } });
  };
  drawMap();
}
