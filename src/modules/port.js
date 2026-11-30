import { T, tr, fmt } from '../i18n.js';
import * as THREE from 'three';
import gsap from 'gsap';
import { geoConicConformal, geoPath } from 'd3-geo';
import { amphorae, pathLength } from '../data.js';
import { europeLand } from './geo.js';
import { makeRenderer, runLoop, dragOrbit, noiseTexture } from './three-common.js';

// Perfiles [radio, altura] en metros (aproximados, simplificados)
const PROFILES = {
  dressel20: [[0, 0], [0.04, 0.01], [0.06, 0.04], [0.16, 0.12], [0.27, 0.25], [0.30, 0.36], [0.28, 0.46], [0.2, 0.55], [0.09, 0.6], [0.075, 0.64], [0.09, 0.67], [0.095, 0.7], [0.07, 0.7]],
  dressel2: [[0, 0], [0.02, 0.0], [0.025, 0.12], [0.06, 0.2], [0.12, 0.32], [0.15, 0.5], [0.155, 0.66], [0.14, 0.72], [0.06, 0.76], [0.05, 0.92], [0.065, 0.96], [0.065, 0.99], [0.045, 0.99]],
  gauloise4: [[0, 0], [0.05, 0.0], [0.06, 0.02], [0.07, 0.06], [0.13, 0.2], [0.19, 0.38], [0.2, 0.45], [0.16, 0.53], [0.06, 0.57], [0.05, 0.62], [0.07, 0.65], [0.05, 0.65]],
  dressel7: [[0, 0], [0.02, 0.0], [0.03, 0.1], [0.08, 0.3], [0.14, 0.55], [0.16, 0.68], [0.12, 0.76], [0.07, 0.8], [0.08, 0.88], [0.12, 0.95], [0.11, 0.96], [0.06, 0.86]],
  samian: [[0, 0], [0.035, 0], [0.04, 0.012], [0.05, 0.02], [0.09, 0.05], [0.11, 0.1], [0.115, 0.15], [0.12, 0.18], [0.128, 0.2], [0.124, 0.2], [0.105, 0.17], [0.1, 0.1], [0.08, 0.05], [0, 0.03]],
};
const HANDLES = {
  dressel20: { y0: 0.62, y1: 0.5, out: 0.16, top: 0.62 },
  dressel2: { y0: 0.93, y1: 0.73, out: 0.13, top: 0.98, double: true },
  gauloise4: { y0: 0.62, y1: 0.54, out: 0.1, top: 0.63 },
  dressel7: { y0: 0.84, y1: 0.74, out: 0.12, top: 0.87 },
};

export function initPort(section) {
  const canvas = document.getElementById('amphoraCanvas');
  const tabs = document.getElementById('amphTabs');
  const card = document.getElementById('amphCard');
  const map = document.getElementById('tradeMap');

  // ---------- 3D ----------
  const renderer = makeRenderer(canvas, { alpha: true });
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 20);
  scene.add(new THREE.HemisphereLight(0xdfeef2, 0x1a2a30, 1.2));
  const key = new THREE.DirectionalLight(0xffe6c4, 3); key.position.set(1.5, 2, 1.8); key.castShadow = true; scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fc7d8, 1.6); rim.position.set(-2, 1, -2); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1.2, 48).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.35 }));
  floor.receiveShadow = true; scene.add(floor);

  const clayTex = noiseTexture('#c98a5e', ['#a86a44', '#e0a87e', '#8d5638', '#f0c9a4'], 256, 3);
  clayTex.repeat.set(3, 2);
  const clay = new THREE.MeshStandardMaterial({ map: clayTex, roughness: 0.92, side: THREE.DoubleSide });
  const samian = new THREE.MeshStandardMaterial({ color: '#b8452a', roughness: 0.3, metalness: 0.05, side: THREE.DoubleSide });

  const models = {};
  function build(id) {
    if (models[id]) return models[id];
    const g = new THREE.Group();
    const prof = new THREE.SplineCurve(PROFILES[id].map(([r, y]) => new THREE.Vector2(r, y))).getPoints(90);
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), id === 'samian' ? samian : clay);
    body.castShadow = true; g.add(body);
    const hd = HANDLES[id];
    if (hd) {
      [1, -1].forEach((side) => {
        const rTop = PROFILES[id].find(([, y]) => y >= hd.y0)?.[0] ?? 0.07;
        const rBot = PROFILES[id].find(([, y]) => y >= hd.y1)?.[0] ?? 0.15;
        const curve = new THREE.CubicBezierCurve3(
          new THREE.Vector3(side * rTop * 0.9, hd.y0, 0), new THREE.Vector3(side * (rTop + hd.out), hd.top, 0),
          new THREE.Vector3(side * (rBot + hd.out * 0.8), hd.y1 + 0.08, 0), new THREE.Vector3(side * rBot * 0.95, hd.y1, 0));
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, hd.double ? 0.014 : 0.022, 10), clay);
        tube.castShadow = true; g.add(tube);
        if (hd.double) { const t2 = tube.clone(); t2.position.z = 0.03; g.add(t2); }
      });
    }
    if (id === 'samian') { // banda decorada en relieve
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.006, 8, 64), samian); ring.rotation.x = Math.PI / 2; ring.position.y = 0.1; g.add(ring);
      for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), samian); const a = (i / 18) * Math.PI * 2; b.position.set(Math.cos(a) * 0.106, 0.075, Math.sin(a) * 0.106); g.add(b); }
    }
    const box = new THREE.Box3().setFromObject(g);
    g.userData.h = box.max.y;
    models[id] = g;
    return g;
  }

  // figura de escala: una mano de 19 cm (simplificada como regla)
  const ruler = new THREE.Group();
  for (let i = 0; i <= 10; i++) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(i % 5 ? 0.02 : 0.04, 0.003, 0.003), new THREE.MeshBasicMaterial({ color: 0xcfe0e6 }));
    t.position.set(0, i * 0.1, 0); ruler.add(t);
  }
  const rLine = new THREE.Mesh(new THREE.BoxGeometry(0.003, 1, 0.003), new THREE.MeshBasicMaterial({ color: 0xcfe0e6 })); rLine.position.y = 0.5; ruler.add(rLine);
  ruler.position.set(-0.42, 0, 0); scene.add(ruler);

  let current = null;
  const holder = new THREE.Group(); scene.add(holder);
  const orbit = dragOrbit(canvas);
  const camState = { h: 0.7 };

  function show(id) {
    const m = build(id);
    if (current) holder.remove(current);
    current = m; holder.add(m);
    gsap.fromTo(m.scale, { x: 0.6, y: 0.6, z: 0.6 }, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'back.out(1.6)' });
    gsap.fromTo(m.position, { y: 0.25 }, { y: 0, duration: 0.8, ease: 'power3.out' });
    gsap.to(camState, { h: Math.max(0.35, m.userData.h), duration: 0.8, ease: 'power2.inOut' });
  }

  let scrollSpin = 0;
  gsap.to({}, { scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true, onUpdate: (s) => { scrollSpin = s.progress * Math.PI * 2; } } });

  runLoop(canvas, renderer, camera, (dt, t) => {
    orbit.step();
    holder.rotation.y = orbit.yaw + scrollSpin + t * 0.15;
    const h = camState.h;
    const d = h * 2.4 + 0.4;
    camera.position.set(0, h * 0.62 + orbit.pitch * 0.5, d);
    camera.lookAt(-0.08, h * 0.48, 0);
    ruler.scale.y = 1; ruler.visible = true;
    renderer.render(scene, camera);
  });

  // ---------- mapa de rutas ----------
  const land = europeLand();
  const proj = geoConicConformal().parallels([40, 55]).rotate([-3, 0]);
  const path = geoPath(proj);
  let routeEl, routeLen = 0;
  function drawMap(sel) {
    const w = map.clientWidth, h = map.clientHeight;
    proj.fitExtent([[10, 10], [w - 10, h - 10]], { type: 'MultiPoint', coordinates: [[-10, 36], [16, 36], [-8, 54], [12, 54]] });
    let s = `<path class="land" d="${path(land)}"/>`;
    s += amphorae.map((a) => `<path class="route-bg" d="${path({ type: 'LineString', coordinates: a.route })}"/>`).join('');
    s += `<path class="route" d="${path({ type: 'LineString', coordinates: sel.route })}"/>`;
    const [lx, ly] = proj([-0.09, 51.51]); const [ox, oy] = proj(sel.o);
    s += `<g class="pt lon" transform="translate(${lx},${ly})"><circle r="5"/><text x="8" y="-6">Londinium</text></g>`;
    s += `<g class="pt" transform="translate(${ox},${oy})"><circle r="5"/><text x="8" y="16">${tr(sel.origin)}</text></g>`;
    // otros productos (puntos fijos) y lo que llegaba de fuera del mapa
    const extras = [
      { ll: [7.4, 50.6], t: T('Renania: vidrio, muelas, vino en toneles', 'Rhineland: glass, millstones, wine in barrels') },
      { ll: [7.12, 43.58], t: T('Antibes: garum', 'Antibes: garum') },
      { ll: [-2.65, 51.27], t: T('Mendip: plomo (exportación)', 'Mendips: lead (export)'), exp: true },
    ];
    s += extras.map((x) => { const [ex, ey] = proj(x.ll); return `<g class="pt extra ${x.exp ? 'exp' : ''}" transform="translate(${ex},${ey})"><rect x="-3.5" y="-3.5" width="7" height="7" transform="rotate(45)"/><text x="8" y="4">${x.t}</text></g>`; }).join('');
    s += `<g class="offmap" transform="translate(16,${h - 70})"><text class="om-t" y="0">${T('Y DE MÁS LEJOS:', 'AND FROM FURTHER AWAY:')}</text>` +
      `<text y="16">${T('mármol de Grecia y Turquía · esmeraldas de Egipto', 'marble from Greece and Turkey · emeralds from Egypt')}</text>` +
      `<text y="31">${T('seda damasco de Siria · ámbar del Báltico', 'silk damask from Syria · amber from the Baltic')}</text></g>`;
    const km = Math.round(pathLength(sel.route) / 50) * 50;
    s += `<text class="km" x="${w - 20}" y="34" text-anchor="end">≈ ${fmt(km)} km</text><text x="${w - 20}" y="54" text-anchor="end">${T('recorrido aproximado hasta Londinium', 'approximate route to Londinium')}</text>`;
    map.innerHTML = s;
    routeEl = map.querySelector('.route');
    routeLen = routeEl.getTotalLength();
    routeEl.style.strokeDasharray = routeLen;
    gsap.fromTo(routeEl, { strokeDashoffset: routeLen }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' });
  }

  let sel = amphorae[0];
  tabs.innerHTML = amphorae.map((a, i) => `<button role="tab" aria-selected="${i === 0}" data-id="${a.id}">${a.name}</button>`).join('');
  function select(id) {
    sel = amphorae.find((a) => a.id === id);
    tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', b.dataset.id === id));
    card.innerHTML = `<p class="step-k">${T('Llegó a los muelles de Londinium', 'Landed on Londinium’s quays')}</p><h3>${sel.name}</h3><p class="what">${tr(sel.content)}</p>
      <dl><div><dt>${T('Origen', 'Origin')}</dt><dd>${tr(sel.origin)}</dd></div><div><dt>${T('Capacidad', 'Capacity')}</dt><dd>${tr(sel.cap)}</dd></div><div><dt>${T('Altura', 'Height')}</dt><dd>${tr(sel.h)}</dd></div></dl>
      <p>${tr(sel.note)}</p>`;
    show(id);
    drawMap(sel);
  }
  tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) select(b.dataset.id); });
  select(sel.id);
  addEventListener('resize', () => drawMap(sel));
}
