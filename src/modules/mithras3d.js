import { T } from '../i18n.js';
import * as THREE from 'three';
import gsap from 'gsap';
import { makeRenderer, runLoop, dragOrbit, makeLabels, smooth, noiseTexture } from './three-common.js';

// Templo de Mitra: ≈ 18 × 8 m, dos filas de 7 columnas, ábside al oeste,
// a ≈ 7 m bajo la calle actual. Medidas simplificadas.
export function initMithras(section) {
  const canvas = document.getElementById('mithrasCanvas');
  const renderer = makeRenderer(canvas);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#12100e');
  scene.fog = new THREE.Fog('#12100e', 40, 110);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 300);
  scene.add(new THREE.HemisphereLight(0xcfc0a8, 0x201810, 0.5));
  const spot = new THREE.SpotLight(0xffd7a0, 900, 80, 0.6, 0.6, 1.5);
  spot.position.set(6, 22, 10); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); scene.add(spot, spot.target);
  const torch = new THREE.PointLight(0xff9a4a, 30, 18, 1.5); torch.position.set(-7, 2, 0); scene.add(torch);

  const stoneTex = noiseTexture('#b9ab92', ['#9d8f78', '#cfc2aa', '#857a66'], 256, 5); stoneTex.repeat.set(4, 1);
  const stone = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.95 });
  const floorM = new THREE.MeshStandardMaterial({ color: '#7d6b55', roughness: 1 });
  const timber = new THREE.MeshStandardMaterial({ color: '#5b4330', roughness: 0.9 });
  const roofM = new THREE.MeshStandardMaterial({ color: '#8e4a2c', roughness: 0.85 });
  const ghost = new THREE.MeshStandardMaterial({ color: '#efe7d8', transparent: true, opacity: 0.06, depthWrite: false });

  const temple = new THREE.Group(); scene.add(temple);
  const L = 18, W = 8, TH = 0.6;
  const mk = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };

  // suelo de la nave hundido y pasillos laterales
  temple.add(mk(new THREE.BoxGeometry(L, 0.3, W), floorM, 0, -0.15, 0));
  temple.add(mk(new THREE.BoxGeometry(L - 2, 0.5, 1.6), stone, 0.5, 0.25, W / 2 - 1.2), mk(new THREE.BoxGeometry(L - 2, 0.5, 1.6), stone, 0.5, 0.25, -W / 2 + 1.2));

  const ruinWalls = new THREE.Group(), fullWalls = new THREE.Group();
  temple.add(ruinWalls, fullWalls);
  const wallSet = (g, h, m) => {
    g.add(mk(new THREE.BoxGeometry(L, h, TH), m, 0, h / 2, W / 2), mk(new THREE.BoxGeometry(L, h, TH), m, 0, h / 2, -W / 2));
    g.add(mk(new THREE.BoxGeometry(TH, h, 2.6), m, L / 2, h / 2, W / 2 - 1.3), mk(new THREE.BoxGeometry(TH, h, 2.6), m, L / 2, h / 2, -W / 2 + 1.3));
    const apse = mk(new THREE.CylinderGeometry(W / 2, W / 2, h, 32, 1, true, Math.PI, Math.PI), m, -L / 2, h / 2, 0);
    apse.material = m.clone(); apse.material.side = THREE.DoubleSide; g.add(apse);
  };
  wallSet(ruinWalls, 1.0, stone);
  wallSet(fullWalls, 6.0, stone);
  // columnas
  const colsRuin = new THREE.Group(), colsFull = new THREE.Group();
  temple.add(colsRuin, colsFull);
  for (let i = 0; i < 7; i++) {
    const x = -L / 2 + 2.6 + i * 2.1;
    [1, -1].forEach((s) => {
      colsRuin.add(mk(new THREE.CylinderGeometry(0.32, 0.36, 0.5, 16), stone, x, 0.75, s * 1.95));
      colsFull.add(mk(new THREE.CylinderGeometry(0.26, 0.3, 4.6, 16), stone, x, 2.8, s * 1.95));
    });
  }
  // escalones de entrada (este)
  for (let i = 0; i < 4; i++) temple.add(mk(new THREE.BoxGeometry(0.6, 0.25, 2.4), stone, L / 2 + 0.3 + i * 0.6, 0.12 + i * 0.25, 0));
  // tejado
  const roof = new THREE.Group(); temple.add(roof);
  {
    const s = new THREE.Shape(); s.moveTo(-W / 2 - 0.6, 0); s.lineTo(W / 2 + 0.6, 0); s.lineTo(0, 2.6); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }); g.translate(0, 0, -L / 2);
    const r = mk(g, roofM, 0, 6, 0); r.rotation.y = Math.PI / 2; roof.add(r);
  }
  // tauroctonía (relieve simbólico al fondo del ábside)
  const relief = mk(new THREE.BoxGeometry(0.3, 1.6, 2.2), new THREE.MeshStandardMaterial({ color: '#e8e0d0', roughness: 0.6 }), -L / 2 - 2.6, 1.4, 0);
  temple.add(relief);

  // corte estratigráfico detrás del templo: la calle actual está 7 m más arriba
  const strata = new THREE.Group(); scene.add(strata);
  const ZB = -W / 2 - 2.5;
  [[-0.6, 2.4, '#8a6a4b'], [2.4, 3.2, '#29231e'], [3.2, 5.2, '#6b543d'], [5.2, 5.6, '#2b2420'], [5.6, 6.6, '#5a4636'], [6.6, 7.0, '#3d3b38']]
    .forEach(([y0, y1, c]) => { const m = mk(new THREE.BoxGeometry(44, y1 - y0, 1.2), new THREE.MeshStandardMaterial({ color: c, roughness: 1, transparent: true, opacity: 1 }), 0, (y0 + y1) / 2, ZB); strata.add(m); });
  const street = mk(new THREE.BoxGeometry(44, 0.35, 10), new THREE.MeshStandardMaterial({ color: '#8d877c', roughness: 0.9, transparent: true, opacity: 1 }), 0, 7.17, ZB - 4.4);
  strata.add(street);
  const ped = mk(new THREE.CapsuleGeometry(0.25, 1.2, 4, 10), new THREE.MeshStandardMaterial({ color: '#d8d0c0', transparent: true, opacity: 1 }), 4, 8.2, ZB - 2.5); strata.add(ped);
  for (let y = 0; y <= 7; y++) { const t = mk(new THREE.BoxGeometry(y % 7 ? 0.5 : 1.2, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: '#efe7d8', transparent: true, opacity: 1 }), 22.4, y, ZB + 0.7); strata.add(t); }

  const labels = makeLabels(document.getElementById('mithrasLabels'), camera, canvas, [
    { text: T('Ábside', 'Apse'), pos: [-L / 2 - 2.4, 3.4, 0], k: 0 },
    { text: T('Nave (más baja)', 'Nave (sunken)'), pos: [0, 1.2, 0], k: 0 },
    { text: T('Entrada con escalones', 'Stepped entrance'), pos: [L / 2 + 1.5, 1.6, 0], k: 0 },
    { text: T('Calle actual (Walbrook) · 0 m', 'Today’s street (Walbrook) · 0 m'), pos: [4, 9.6, ZB - 2.5], k: 3 },
    { text: T('Suelo del templo · −7 m', 'Temple floor · −7 m'), pos: [0, 1.2, 0], k: 3 },
    { text: T('Tierra oscura', 'Dark earth'), pos: [-14, 2.8, ZB + 0.7], k: 3 },
  ]);

  // modo ruina / reconstrucción
  const view = { recon: 0 };
  section.querySelectorAll('.mithras-toggle button').forEach((b) => b.addEventListener('click', () => {
    section.querySelectorAll('.mithras-toggle button').forEach((x) => x.classList.toggle('on', x === b));
    gsap.to(view, { recon: b.dataset.mode === 'recon' ? 1 : 0, duration: 1.2, ease: 'power2.inOut' });
  }));

  // progreso por tarjetas
  const cards = [...section.querySelectorAll('.card')];
  const st = { m: 0 };
  const compute = () => {
    const mid = innerHeight * 0.55;
    const ys = cards.map((c) => { const r = c.getBoundingClientRect(); return r.top + r.height / 2; });
    let v = 0;
    for (let i = 0; i < ys.length; i++) if (mid > ys[i]) v = i + Math.min(1, (mid - ys[i]) / ((ys[i + 1] ?? ys[i] + 600) - ys[i]));
    st.m = Math.min(3, v);
  };
  addEventListener('scroll', compute, { passive: true });
  compute();

  const orbit = dragOrbit(canvas, { minPitch: -0.5, maxPitch: 0.5 });
  let m = 0;
  runLoop(canvas, renderer, camera, (dt, t) => {
    orbit.step();
    m += (st.m - m) * Math.min(1, dt * 3);
    const rec = view.recon;
    fullWalls.scale.y = Math.max(0.001, rec); fullWalls.visible = rec > 0.01;
    colsFull.scale.y = Math.max(0.001, rec); colsFull.visible = rec > 0.01;
    ruinWalls.visible = rec < 0.99;
    roof.visible = rec > 0.6; roof.position.y = (1 - smooth(0.6, 1, rec)) * 6;
    strata.visible = m > 2.2;
    strata.children.forEach((c) => { c.material.opacity = smooth(2.2, 2.9, m); });
    strata.position.y = (1 - smooth(2.2, 3, m)) * 10;
    torch.intensity = 25 + Math.sin(t * 11) * 4 + Math.sin(t * 7.3) * 3;
    const zoomOut = smooth(2.2, 3, m);
    const ang = -0.9 + m * 0.5 + orbit.yaw;
    const r = 26 + zoomOut * 18;
    camera.position.set(Math.cos(ang) * r, 11 + m * 1.2 + zoomOut * 6 + orbit.pitch * 12, Math.sin(ang) * r);
    camera.lookAt(0, 1 + zoomOut * 3, 0);
    renderer.render(scene, camera);
    labels((l) => (l.k === 3 ? m > 2.6 : m < 2.4));
  });
}
