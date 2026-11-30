import { T } from '../i18n.js';
import * as THREE from 'three';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  toLocal, romanNorthBank, romanSouthBank, islands, southMarsh, walbrook, fleet, hills,
  landWall, riverWall, gates, cityRoads, bridge, buildings, mol,
} from '../data.js';
import { makeRenderer, runLoop, dragOrbit, makeLabels, smooth, lerp } from './three-common.js';
import { paintTerrain, waterBump } from './terrain-paint.js';

const VE = 3;   // exageración vertical del terreno
const BVE = 2.2; // exageración de alturas de edificios
const X0 = -2800, X1 = 1900, Z0 = -1700, Z1 = 1300;

// ---------- geometría auxiliar ----------
const L = (pts) => pts.map(toLocal);
function inPoly([x, z], poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
function distToLine([x, z], pts) {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const ex = ax + t * dx - x, ez = az + t * dz - z;
    best = Math.min(best, Math.hypot(ex, ez));
  }
  return best;
}

// Río extendido hacia el oeste para cubrir Lundenwic
const north = [[-0.150, 51.5060], [-0.135, 51.5085], ...romanNorthBank, [-0.040, 51.5048]];
const south = [[-0.150, 51.5010], [-0.135, 51.5040], ...romanSouthBank, [-0.040, 51.5010]];
const WATER = L([...north, ...south.slice().reverse()]);
const ISLANDS = islands.map(L);
const MARSH = L([[-0.150, 51.5010], ...southMarsh.slice(0, 2), [-0.040, 51.5010], [-0.040, 51.490], [-0.150, 51.490]]);
const WALB = L(walbrook), FLEET = L(fleet);
const HILLS = hills.map((h) => ({ ...h, c: toLocal(h.c) }));
const CITY_POLY = L([...landWall, ...riverWall.slice(1)]);

const WATER_RING = [...WATER, WATER[0]];
const EDGE = 520; // metros de fundido en los bordes del tablero
/** Funde los bordes del tablero con el color de fondo (niebla) para que no se vea el corte. */
function edgeFade(material, extra) {
  material.onBeforeCompile = (sh) => {
    if (extra) extra(sh);
    sh.uniforms.uBounds = { value: new THREE.Vector4(X0, X1, Z0, Z1) };
    sh.vertexShader = 'varying vec3 vWPos;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vWPos;\nuniform vec4 uBounds;\n' + sh.fragmentShader.replace('#include <fog_fragment>',
      `#include <fog_fragment>
  float eD = min(min(vWPos.x - uBounds.x, uBounds.y - vWPos.x), min(vWPos.z - uBounds.z, uBounds.w - vWPos.z));
  gl_FragColor.rgb = mix(fogColor, gl_FragColor.rgb, smoothstep(0.0, ${EDGE.toFixed(1)}, eD));`);
  };
}
function landHeight(x, z) {
  const p = [x, z];
  if (ISLANDS.some((i) => inPoly(p, i))) return 3.2;
  if (inPoly(p, MARSH)) return 1.3;
  let h = 6.5;
  HILLS.forEach((hh) => { const d = Math.hypot(x - hh.c[0], z - hh.c[1]); h += (hh.h - 6) * Math.exp(-((d / hh.r) ** 2)); });
  h += Math.max(0, -z - 300) * 0.003; // pendiente suave hacia el norte
  h -= 5 * Math.exp(-((distToLine(p, WALB) / 70) ** 2));
  h -= 8 * Math.exp(-((distToLine(p, FLEET) / 120) ** 2));
  return h;
}
function rawHeight(x, z) {
  const p = [x, z];
  const d = distToLine(p, WATER_RING);
  if (inPoly(p, WATER)) return -0.3 - 3.2 * smooth(0, 70, d); // cauce: más hondo hacia el centro
  return lerp(0.35, landHeight(x, z), smooth(0, 55, d)); // orilla: sube suavemente desde el agua
}

function buildHeightGrid(nx, nz) {
  const g = new Float32Array((nx + 1) * (nz + 1));
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    g[j * (nx + 1) + i] = rawHeight(X0 + (i / nx) * (X1 - X0), Z0 + (j / nz) * (Z1 - Z0));
  }
  // suavizado
  for (let pass = 0; pass < 2; pass++) {
    const c = g.slice();
    for (let j = 1; j < nz; j++) for (let i = 1; i < nx; i++) {
      const k = j * (nx + 1) + i;
      g[k] = (c[k] * 4 + c[k - 1] + c[k + 1] + c[k - nx - 1] + c[k + nx + 1]) / 8;
    }
  }
  return g;
}

export function initCity(section, { mode }) {
  const canvas = section.querySelector('canvas');
  const labelsEl = section.querySelector('.labels');
  const renderer = makeRenderer(canvas);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 10, 12000);
  const fogColor = new THREE.Color();
  scene.fog = new THREE.Fog(0xcbb89a, 2500, 7000);
  scene.background = new THREE.Color(0xcbb89a);

  const hemi = new THREE.HemisphereLight(0xfff1dc, 0x5a4a36, 1.3);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe2b8, 2.6);
  sun.position.set(1400, 1800, 900);
  sun.target.position.set(-400, 0, -300);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -2000, right: 2000, top: 1600, bottom: -1600, near: 100, far: 5000 });
  sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);

  // ---------- Terreno ----------
  const NX = 280, NZ = 180;
  const grid = buildHeightGrid(NX, NZ);
  const groundY = (x, z) => {
    const fx = ((x - X0) / (X1 - X0)) * NX, fz = ((z - Z0) / (Z1 - Z0)) * NZ;
    const i = Math.max(0, Math.min(NX - 1, Math.floor(fx))), j = Math.max(0, Math.min(NZ - 1, Math.floor(fz)));
    const u = Math.min(1, Math.max(0, fx - i)), v = Math.min(1, Math.max(0, fz - j));
    const k = j * (NX + 1) + i;
    const a = grid[k], b = grid[k + 1], c = grid[k + NX + 1], d = grid[k + NX + 2];
    return (a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v) * VE;
  };
  const tGeo = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, NX, NZ);
  tGeo.rotateX(-Math.PI / 2);
  tGeo.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const pos = tGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const gi = Math.round(((x - X0) / (X1 - X0)) * NX), gj = Math.round(((z - Z0) / (Z1 - Z0)) * NZ);
    pos.setY(i, grid[gj * (NX + 1) + gi] * VE);
  }
  tGeo.computeVertexNormals();
  // arboledas del paisaje previo (centro x, z, radio en metros)
  const WOODS = [[-1900, -1250, 380], [-900, -1450, 420], [600, -1400, 380], [1500, -1000, 320], [-2400, 700, 300], [1300, 900, 260], [-600, 1050, 240]];
  const paintOpts = { X0, X1, Z0, Z1, WATER, ISLANDS, MARSH, WALB, FLEET, HILLS, CITY_POLY, woods: WOODS };
  const texLive = paintTerrain(paintOpts);
  const texRuin = mode === 'fall' ? paintTerrain({ ...paintOpts, ruin: true }) : texLive;
  const tMat = new THREE.MeshStandardMaterial({ map: texLive, roughness: 0.96 });
  const ruinMix = { value: 0 };
  edgeFade(tMat, (sh) => {
    sh.uniforms.map2 = { value: texRuin };
    sh.uniforms.uMix = ruinMix;
    sh.fragmentShader = 'uniform sampler2D map2;\nuniform float uMix;\n' + sh.fragmentShader.replace('#include <map_fragment>',
      '#ifdef USE_MAP\n  vec4 tA = texture2D( map, vMapUv );\n  vec4 tB = texture2D( map2, vMapUv );\n  diffuseColor *= mix( tA, tB, uMix );\n#endif');
  });
  const terrain = new THREE.Mesh(tGeo, tMat);
  terrain.receiveShadow = true;
  scene.add(terrain);

  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(X1 - X0, Z1 - Z0).rotateX(-Math.PI / 2).translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2),
    new THREE.MeshStandardMaterial({ color: 0x4a7480, roughness: 0.32, metalness: 0.15, transparent: true, opacity: 0.86, bumpMap: waterBump(), bumpScale: 0.6 }),
  );
  water.material.bumpMap.repeat.set(36, 24);
  edgeFade(water.material);
  water.receiveShadow = true;
  scene.add(water);

  // ---------- Objetos con fase ----------
  const phased = []; // { obj, in, out, base }
  const mat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...extra });
  const M = {
    wallStone: mat('#d9cfbd'), roof: mat('#a6532f'), stone: mat('#cfc3ad'), timber: mat('#6b4e34'),
    sand: mat('#d8c18c'), road: mat('#b8a47f'), wall: mat('#bdb2a0'),
  };
  function addPhased(obj, pin, pout = 99, extra = {}) {
    obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    scene.add(obj);
    phased.push({ obj, pin, pout, ...extra });
    return obj;
  }
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y + h / 2, z); return b; };
  const gable = (w, h, d, m) => { // tejado a dos aguas (prisma)
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2);
    return new THREE.Mesh(g, m);
  };
  const at = (ll, obj, rot = 0) => { const [x, z] = toLocal(ll); obj.position.set(x, groundY(x, z), z); obj.rotation.y = rot; return obj; };

  // Foro + basílica
  {
    const g = new THREE.Group();
    const { w, d } = buildings.forum; const H = 9 * BVE;
    g.add(box(w, H, 14, M.wallStone, 0, 0, d / 2 - 7), box(14, H, d, M.wallStone, -w / 2 + 7, 0, 0), box(14, H, d, M.wallStone, w / 2 - 7, 0, 0));
    const bas = box(w, 24 * BVE, 46, M.wallStone, 0, 0, -d / 2 + 23); g.add(bas);
    const r = gable(48, 10 * BVE, w, M.roof); r.rotation.y = Math.PI / 2; r.position.set(0, 24 * BVE, -d / 2 + 23); g.add(r);
    g.add(box(w - 28, 0.5, d - 60, M.sand, 0, 0, 10));
    addPhased(at(buildings.forum.c, g, 0.05), 3.3, 4.6, { label: true });
  }
  // Primer foro (años 70–80): ≈ 100 × 50 m, sustituido por el grande
  {
    const g = new THREE.Group(); const H = 7 * BVE;
    g.add(box(100, H, 12, M.wallStone, 0, 0, 19), box(10, H, 50, M.wallStone, -45, 0, 0), box(10, H, 50, M.wallStone, 45, 0, 0));
    g.add(box(100, 14 * BVE, 18, M.wallStone, 0, 0, -16));
    const r = gable(20, 6 * BVE, 100, M.roof); r.rotation.y = Math.PI / 2; r.position.set(0, 14 * BVE, -16); g.add(r);
    const [fx, fz] = toLocal(buildings.forum.c);
    g.position.set(fx, groundY(fx, fz - 50), fz - 50); g.rotation.y = 0.05;
    addPhased(g, 2.95, 99, { riseOut: 3.32 });
  }
  // Fuerte de emergencia tras Boudica (Plantation Place): terraplenes y doble foso
  {
    const f = buildings.emergencyFort; const g = new THREE.Group();
    const bank = mat('#8a7450'), ditch = mat('#4a3f30');
    const ring = (w, d, t, h, m, y = 0) => { g.add(box(w, h, t, m, 0, y, -d / 2), box(w, h, t, m, 0, y, d / 2), box(t, h, d, m, -w / 2, y, 0), box(t, h, d, m, w / 2, y, 0)); };
    ring(f.w, f.d, 6, 3 * BVE, bank);
    ring(f.w + 16, f.d + 16, 3, 0.6, ditch, -0.2);
    ring(f.w + 26, f.d + 26, 3, 0.6, ditch, -0.2);
    for (let i = 0; i < 5; i++) g.add(box(f.w * 0.7, 3 * BVE, 7, mat('#b09a78'), 0, 0, -f.d / 2 + 18 + i * 20));
    g.add(box(10, 6 * BVE, 10, M.timber, 0, 0, f.d / 2));
    const [x, z] = toLocal(f.c); g.position.set(x, groundY(x, z), z);
    addPhased(g, 2.72, 99, { riseOut: 3.15 });
  }
  // Gran iglesia de Tower Hill (c. 350–400), quemada a finales del s. V
  {
    const f = buildings.towerHillChurch; const g = new THREE.Group();
    const marble = new THREE.MeshStandardMaterial({ color: '#4a4744', roughness: 0.5 });
    g.add(box(f.w, 16 * BVE, f.d, marble));
    const r = gable(f.d + 4, 9 * BVE, f.w, new THREE.MeshStandardMaterial({ color: '#6e4a36', roughness: 0.8 })); r.rotation.y = Math.PI / 2; r.position.y = 16 * BVE; g.add(r);
    const ap = new THREE.Mesh(new THREE.CylinderGeometry(f.d / 2, f.d / 2, 14 * BVE, 24, 1, false, 0, Math.PI), marble); ap.position.set(f.w / 2, 7 * BVE, 0); g.add(ap);
    const [x, z] = toLocal(f.c); g.position.set(x, groundY(x, z), z); g.rotation.y = 0.1;
    addPhased(g, 5.25, 99, { char: [marble, r.material] });
  }
  // Palacio
  {
    const g = new THREE.Group(); const H = 8 * BVE;
    g.add(box(120, H, 18, M.wallStone, 0, 0, -26), box(18, H, 70, M.wallStone, -51, 0, 0), box(18, H, 70, M.wallStone, 51, 0, 0));
    const r = gable(20, 5 * BVE, 120, M.roof); r.rotation.y = Math.PI / 2; r.position.set(0, H, -26); g.add(r);
    g.add(box(84, 0.4, 40, mat('#7f9a6a'), 0, 0, 6));
    addPhased(at(buildings.palace.c, g, 0.05), 3.1, 4.6);
  }
  // Anfiteatro
  {
    const { rx, rz } = buildings.amphitheatre;
    const s = new THREE.Shape(); s.absellipse(0, 0, rx, rz, 0, Math.PI * 2);
    const hole = new THREE.Path(); hole.absellipse(0, 0, rx * 0.6, rz * 0.5, 0, Math.PI * 2, true); s.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 9 * BVE, bevelEnabled: true, bevelSize: 6, bevelThickness: 4, bevelSegments: 1, curveSegments: 48 });
    geo.rotateX(-Math.PI / 2);
    const g = new THREE.Group(); g.add(new THREE.Mesh(geo, M.stone));
    const arena = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), M.sand); arena.scale.set(rx * 0.6, 1, rz * 0.5); arena.position.y = 0.6; g.add(arena);
    addPhased(at(buildings.amphitheatre.c, g, 0.3), 3.3, 5.2);
  }
  // Fuerte
  {
    const f = buildings.fort;
    const [x0, z0] = toLocal([f.w0, f.n0]), [x1, z1] = toLocal([f.e0, f.s0]);
    const W = x1 - x0, D = z1 - z0, H = 5 * BVE;
    const g = new THREE.Group();
    g.add(box(W, H, 4, M.wall, 0, 0, -D / 2), box(W, H, 4, M.wall, 0, 0, D / 2), box(4, H, D, M.wall, -W / 2, 0, 0), box(4, H, D, M.wall, W / 2, 0, 0));
    for (let i = 0; i < 6; i++) g.add(box(W * 0.36, 4 * BVE, 10, M.wallStone, -W * 0.25, 0, -D / 2 + 30 + i * (D - 60) / 5), box(W * 0.36, 4 * BVE, 10, M.wallStone, W * 0.25, 0, -D / 2 + 30 + i * (D - 60) / 5));
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; g.position.set(cx, groundY(cx, cz), cz);
    addPhased(g, 3.4, 3.95);
  }
  // Termas de Huggin Hill (s. I–II)
  {
    const g = new THREE.Group();
    g.add(box(60, 9 * BVE, 30, M.wallStone), box(30, 6 * BVE, 26, M.wallStone, 40, 0, 4));
    const ap = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 9 * BVE, 20, 1, false, 0, Math.PI), M.wallStone); ap.position.set(-30, 9 * BVE / 2, 0); ap.rotation.y = Math.PI / 2; g.add(ap);
    addPhased(at(buildings.hugginHill.c, g, 0.1), 3.1, 3.9);
  }
  // Billingsgate (finales s. II)
  addPhased(at(buildings.billingsgate.c, (() => { const g = new THREE.Group(); g.add(box(40, 6 * BVE, 24, M.wallStone)); const r = gable(26, 4 * BVE, 40, M.roof); r.rotation.y = Math.PI / 2; r.position.y = 6 * BVE; g.add(r); return g; })(), 0.1), 3.8, 5.8);
  // Mitreo
  addPhased(at(buildings.mithraeum.c, (() => { const g = new THREE.Group(); g.add(box(18, 5 * BVE, 8, M.wallStone)); const r = gable(9, 3 * BVE, 18, M.roof); r.rotation.y = Math.PI / 2; r.position.y = 5 * BVE; g.add(r); return g; })(), -0.4), 3.9, 5.4);

  // Puente
  {
    const [ax, az] = toLocal(bridge[0]), [bx, bz] = toLocal(bridge[1]);
    const len = Math.hypot(bx - ax, bz - az) + 60;
    const g = new THREE.Group();
    g.add(box(9, 2, len, M.timber, 0, 9, 0));
    for (let i = -len / 2 + 15; i < len / 2; i += 22) g.add(box(10, 11, 3, M.timber, 0, -2, i));
    g.position.set((ax + bx) / 2, 0, (az + bz) / 2); g.rotation.y = Math.atan2(bx - ax, bz - az);
    addPhased(g, 3.0, 99); // primer puente permanente: c. 85–90 (pilar hallado en 1981)
  }
  // Ferry (Museum of London: «ferry crossing» en el Londres anterior a Boudica)
  const ferryLine = L(mol.pre.ferry);
  const ferry = new THREE.Group();
  {
    const hull = box(7, 2.5, 16, M.timber); ferry.add(hull);
    const deck = box(6, 0.6, 12, M.sand, 0, 2.5, 0); ferry.add(deck);
    addPhased(ferry, 1.0, 3.0, { riseOut: 3.0 });
    ferryLine.forEach(([x, z]) => { // embarcaderos
      const st = box(12, 2, 22, M.timber); st.position.set(x, 1, z); addPhased(st, 1.0, 3.0, { riseOut: 3.0 });
    });
  }
  // Mercado abierto: gran explanada de grava en Cornhill (después, el foro)
  {
    const pts = L(mol.pre.market);
    const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
    const geo = new THREE.ShapeGeometry(sh); geo.rotateX(-Math.PI / 2);
    const cx = pts.reduce((a, q) => a + q[0], 0) / 4, cz = pts.reduce((a, q) => a + q[1], 0) / 4;
    const m = new THREE.Mesh(geo, mat('#cdb487')); m.position.y = groundY(cx, cz) + 1.2;
    addPhased(m, 1.0, 2.95, { flat: true, riseOut: 2.95 });
  }
  // Cabañas redondas britanas del arrabal oeste (sobrevivieron al incendio)
  {
    const thatch = mat('#9c8452'), clay = mat('#b9a27a');
    L(mol.pre.roundhouses).forEach(([x, z], i) => {
      const g = new THREE.Group();
      const r = 6 + (i % 3);
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 2.2 * BVE, 14), clay); wall.position.y = 1.1 * BVE; g.add(wall);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(r * 1.25, 3.4 * BVE, 14), thatch); roof.position.y = 2.2 * BVE + 1.7 * BVE; g.add(roof);
      g.position.set(x, groundY(x, z), z);
      addPhased(g, 0.95, 3.35, { riseOut: 3.35 });
    });
  }
  // Edificios hacia el 120 d.C. (plano del Museum of London)
  {
    const B = mol.c120.buildings;
    const place = (ll, g, pin, pout = 4.8, rot = 0.1) => { const [x, z] = toLocal(ll); g.position.set(x, groundY(x, z), z); g.rotation.y = rot; addPhased(g, pin, pout); };
    const shed = (w, d, h) => { const g = new THREE.Group(); g.add(box(w, h * BVE, d, M.wallStone)); const r = gable(d + 2, 3 * BVE, w, M.roof); r.rotation.y = Math.PI / 2; r.position.y = h * BVE; g.add(r); return g; };
    // termas de Cheapside
    { const g = shed(40, 24, 6); const ap = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 6 * BVE, 16, 1, false, 0, Math.PI), M.wallStone); ap.position.set(20, 3 * BVE, 0); g.add(ap); place(B.bathsN, g, 3.2, 4.4); }
    // recinto religioso: muro con templo
    { const g = new THREE.Group(); const W = 56, D = 44, H = 3 * BVE;
      g.add(box(W, H, 2, M.wall, 0, 0, -D / 2), box(W, H, 2, M.wall, 0, 0, D / 2), box(2, H, D, M.wall, -W / 2, 0, 0), box(2, H, D, M.wall, W / 2, 0, 0));
      g.add(box(14, 8 * BVE, 20, M.wallStone)); const r = gable(16, 3 * BVE, 22, M.roof); r.position.y = 8 * BVE; g.add(r);
      place(B.religious, g, 3.2, 4.8); }
    // noria de cangilones
    { const g = new THREE.Group(); g.add(box(8, 9 * BVE, 8, M.timber)); const wheel = new THREE.Mesh(new THREE.TorusGeometry(6, 0.8, 6, 18), M.timber); wheel.position.set(0, 9 * BVE, 5); g.add(wheel); place(B.waterLift, g, 3.3, 4.6); }
    // molino y almacenes del Fleet
    place(B.mill, shed(34, 14, 5), 3.2, 4.8, 1.3);
    // almacenes de la orilla norte
    [B.nWare1, B.nWare2, B.nWare3].forEach((ll) => place(ll, shed(36, 12, 5), 3.0, 5.4, 0.15));
    // Southwark: edificio oficial, posada y almacenes
    place(B.swGov, shed(40, 28, 7), 3.1, 5.4, 0.3);
    { const g = new THREE.Group(); const W = 30;
      g.add(box(W, 5 * BVE, 8, M.wallStone, 0, 0, -11), box(W, 5 * BVE, 8, M.wallStone, 0, 0, 11), box(8, 5 * BVE, 30, M.wallStone, -11, 0, 0));
      place(B.swInn, g, 3.1, 5.4, 0.3); }
    [B.swWare1, B.swWare2, B.swWare3].forEach((ll) => place(ll, shed(34, 12, 5), 3.1, 5.2, 0.4));
  }
  // Muelles
  {
    const qpts = L(romanNorthBank).filter(([x]) => x > -1500 && x < 900);
    const mk = (pin, x0, x1) => {
      const g = new THREE.Group();
      for (let i = 0; i < qpts.length - 1; i++) {
        const [ax, az] = qpts[i], [bx, bz] = qpts[i + 1];
        if (ax < x0 || bx > x1) continue;
        const len = Math.hypot(bx - ax, bz - az);
        const b = box(len, 3, 10, M.timber); b.position.set((ax + bx) / 2, 2, (az + bz) / 2 + 4); b.rotation.y = -Math.atan2(bz - az, bx - ax); g.add(b);
      }
      return addPhased(g, pin, 99);
    };
    mk(1.15, -160, 160);
    const qg = new THREE.Group(); const qp = L(mol.c120.quays);
    for (let i = 0; i < qp.length - 1; i++) {
      const [ax, az] = qp[i], [bx, bz] = qp[i + 1]; const len = Math.hypot(bx - ax, bz - az);
      const b = box(len + 2, 3.5, 12, M.timber); b.position.set((ax + bx) / 2, 1.8, (az + bz) / 2); b.rotation.y = -Math.atan2(bz - az, bx - ax); qg.add(b);
    }
    addPhased(qg, 3.0, 5.7);
  }
  // Calles (cintas sobre el terreno)
  function ribbon(pts, width, m, yOff = 0.8) {
    const P = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 15));
      for (let k = 0; k < n; k++) P.push([lerp(ax, bx, k / n), lerp(az, bz, k / n)]);
    }
    P.push(pts.at(-1));
    const v = [], idx = [];
    P.forEach((p, i) => {
      const q = P[Math.min(P.length - 1, i + 1)], o = P[Math.max(0, i - 1)];
      let dx = q[0] - o[0], dz = q[1] - o[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      const nx = -dz * width / 2, nz = dx * width / 2;
      v.push(p[0] + nx, Math.max(groundY(p[0] + nx, p[1] + nz), 0.5) + yOff, p[1] + nz, p[0] - nx, Math.max(groundY(p[0] - nx, p[1] - nz), 0.5) + yOff, p[1] - nz);
      if (i < P.length - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; return mesh;
  }
  const ROAD_W = [10, 9, 9, 8, 10, 9, 6, 6, 6, 9];
  mol.pre.roads.forEach((r, i) => addPhased(ribbon(L(r), ROAD_W[i] ?? 7, M.road), i >= 6 && i <= 8 ? 1.08 : 1.0, 99, { flat: true }));
  addPhased(ribbon(L(cityRoads[3]), 6, M.road), 3.0, 99, { flat: true });

  // Muro
  {
    const mkWall = (pts, pin) => {
      const g = new THREE.Group();
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
        const len = Math.hypot(bx - ax, bz - az);
        const mx = (ax + bx) / 2, mz = (az + bz) / 2;
        const b = box(len + 3, 6 * BVE, 4, M.wall); b.position.set(mx, Math.min(groundY(ax, az), groundY(bx, bz)) - 2, mz); b.rotation.y = -Math.atan2(bz - az, bx - ax);
        g.add(b);
      }
      return addPhased(g, pin, 99, { wall: true });
    };
    mkWall(L(landWall), 3.85);
    mkWall(L(riverWall), 4.25);
    gates.forEach((gt) => {
      const [x, z] = toLocal(gt.c);
      const t = new THREE.Group(); t.add(box(10, 9 * BVE, 10, M.wall, -8, 0, 0), box(10, 9 * BVE, 10, M.wall, 8, 0, 0));
      t.position.set(x, groundY(x, z) - 2, z);
      addPhased(t, 3.85, 99, { wall: true });
    });
    // bastiones (s. IV) en el lado este
    const lw = L(landWall).slice(0, 6); // lado este: de la Torre a Bishopsgate
    const segs = lw.slice(1).map((p, i) => Math.hypot(p[0] - lw[i][0], p[1] - lw[i][1]));
    const total = segs.reduce((a, b) => a + b, 0);
    const cx = CITY_POLY.reduce((a, p) => a + p[0], 0) / CITY_POLY.length, cz = CITY_POLY.reduce((a, p) => a + p[1], 0) / CITY_POLY.length;
    for (let k = 0; k < 20; k++) {
      let d = ((k + 0.5) / 20) * total, i = 0;
      while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
      const t = d / segs[i];
      const x = lw[i][0] + (lw[i + 1][0] - lw[i][0]) * t, z = lw[i][1] + (lw[i + 1][1] - lw[i][1]) * t;
      const ox = x - cx, oz = z - cz, ol = Math.hypot(ox, oz) || 1;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 7 * BVE, 12), M.wall);
      b.position.set(x + (ox / ol) * 5, groundY(x, z) + 3 * BVE, z + (oz / ol) * 5);
      addPhased(b, 5.0, 99, { wall: true });
    }
  }

  // Lundenwic (s. VII) al oeste
  {
    const g = new THREE.Group();
    let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 70; i++) {
      const x = -2700 + rnd() * 450, z = -450 + rnd() * 300;
      const hut = box(6 + rnd() * 6, 3 * BVE, 10 + rnd() * 8, M.timber);
      hut.position.set(x, groundY(x, z), z); hut.rotation.y = rnd();
      const r = gable(14, 4 * BVE, 18, mat('#8a7a4c')); r.position.set(x, groundY(x, z) + 3 * BVE, z); r.rotation.y = hut.rotation.y + Math.PI / 2; r.scale.set(0.7, 1, 0.9);
      g.add(hut, r);
    }
    addPhased(g, 5.9, 99);
  }

  // ---------- Árboles ----------
  const trees = [];
  {
    const tr = (seed) => { let s0 = seed; return () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647); };
    const r = tr(99);
    const add = (x, z) => {
      const y = groundY(x, z);
      if (y < 2 * VE || inPoly([x, z], WATER)) return;
      if (Math.min(x - X0, X1 - x, z - Z0, Z1 - z) < EDGE * 0.9) return; // sin árboles en el margen que se funde
      const inC = inPoly([x, z], CITY_POLY) || ISLANDS.some((q) => inPoly([x, z], q));
      trees.push({ x, z, y, s: 0.7 + r() * 0.8, inC, cut: 0.85 + Math.hypot(x, z + 150) / 1600 + r() * 0.3, c: r() });
    };
    WOODS.forEach(([cx, cz, rad]) => { for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * rad; add(cx + Math.cos(a) * d, cz + Math.sin(a) * d); } });
    for (let i = 0; i < 260; i++) add(X0 + r() * (X1 - X0), Z0 + r() * (Z1 - Z0));
  }
  const treeMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(7, 18, 7).translate(0, 9, 0), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), trees.length);
  treeMesh.castShadow = true; treeMesh.receiveShadow = true; treeMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const tc = new THREE.Color();
  trees.forEach((t, i) => treeMesh.setColorAt(i, tc.set(t.c < 0.5 ? '#4d5f34' : '#5f7040').offsetHSL(0, 0, (t.c - 0.5) * 0.06)));
  scene.add(treeMesh);
  const tm = new THREE.Matrix4(), tq = new THREE.Quaternion(), tv = new THREE.Vector3(), ts = new THREE.Vector3();
  let lastTreeP = -1;
  function updateTrees(P) {
    if (Math.abs(P - lastTreeP) < 0.004) return;
    lastTreeP = P;
    trees.forEach((t, i) => {
      let k = 1;
      if (mode === 'rise' && t.inC) k = 1 - smooth(t.cut - 0.25, t.cut, P); // se talan al crecer la ciudad
      if (mode === 'fall' && t.inC) k = 0.85 * smooth(5.7, 6, P); // y vuelven entre las ruinas
      ts.setScalar(Math.max(0.0001, t.s * k));
      tv.set(t.x, t.y - 1, t.z);
      tm.compose(tv, tq, ts); treeMesh.setMatrixAt(i, tm);
    });
    treeMesh.instanceMatrix.needsUpdate = true;
  }
  updateTrees(mode === 'rise' ? 0 : 4);

  // ---------- Casas (instanciadas) ----------
  const houses = [];
  let seed = mode === 'rise' ? 5 : 9;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const bigFoot = [buildings.forum, buildings.palace, buildings.amphitheatre].map((b) => ({ c: toLocal(b.c), r: 110 }));
  const fortC = toLocal([(buildings.fort.w0 + buildings.fort.e0) / 2, (buildings.fort.n0 + buildings.fort.s0) / 2]);
  const forumC = toLocal(buildings.forum.c);
  const efC = toLocal(buildings.emergencyFort.c);
  const free = (x, z) => !bigFoot.some((b) => Math.hypot(x - b.c[0], z - b.c[1]) < b.r) && Math.hypot(x - fortC[0], z - fortC[1]) > 170 &&
    distToLine([x, z], WALB) > 22 && groundY(x, z) > 4;
  // primera ciudad: casas en tira a lo largo de las calles, dentro del área urbana del plano (c. 60 d.C.)
  const URBAN = L(mol.pre.urban), MARKET = L(mol.pre.market), SOUTH = L(mol.pre.southSuburb);
  const ferryN = ferryLine[0];
  const walbX = (z) => { // x del Walbrook a una z dada (aprox.)
    let best = WALB[0][0], bd = Infinity; WALB.forEach(([x, zz]) => { const d = Math.abs(zz - z); if (d < bd) { bd = d; best = x; } }); return best;
  };
  mol.pre.roads.forEach((r, ri) => {
    const road = L(r);
    const southRoad = ri === 9;
    for (let i = 0; i < road.length - 1; i++) {
      const [ax, az] = road[i], [bx, bz] = road[i + 1];
      const len = Math.hypot(bx - ax, bz - az); const ang = Math.atan2(bz - az, bx - ax);
      for (let s0 = 6; s0 < len; s0 += 11) {
        const x = ax + Math.cos(ang) * s0, z = az + Math.sin(ang) * s0;
        for (const side of [-1, 1]) {
          const d = 14 + rnd() * 8;
          const ox = x - Math.sin(ang) * side * (8 + d / 2), oz = z + Math.cos(ang) * side * (8 + d / 2);
          const inside = southRoad ? Math.hypot(ox - ferryLine[1][0], oz - ferryLine[1][1]) < 380 && groundY(ox, oz) > 2 : inPoly([ox, oz], URBAN);
          if (!inside || inPoly([ox, oz], MARKET) || inPoly([ox, oz], WATER)) continue;
          if (distToLine([ox, oz], WALB) < 18) continue;
          const west = !southRoad && ox < walbX(oz); // arrabal oeste: menos denso
          if (west && rnd() < 0.55) continue;
          if (rnd() < 0.12) continue;
          const dist = Math.hypot(ox - ferryN[0], oz - ferryN[1]);
          houses.push({ x: ox, z: oz, w: 7 + rnd() * 3, d, h: (3 + rnd() * 2) * BVE, rot: -ang, pin: 0.85 + dist / 2500, burn: true, fade: 4 });
        }
      }
    }
  });
  // almacenes junto al río y graneros de Southwark (también ardieron)
  L(mol.pre.warehouses).slice(0, 2).forEach(([x, z]) => houses.push({ x, z, w: 14, d: 40, h: 5 * BVE, rot: 0.2, pin: 1.1, burn: true, fade: 4 }));
  L(mol.pre.granaries).forEach(([x, z]) => houses.push({ x, z, w: 12, d: 26, h: 5 * BVE, rot: 0.5, pin: 1.1, burn: true, fade: 4 }));
  // ciudad grande: retícula, clasificada según el plano de c. 120
  const COMM = mol.c120.commercial.map(L);
  const BND = L(mol.c120.westBoundary);
  const boundaryX = (z) => { // x del límite occidental de c. 100 a una z dada
    for (let i = 0; i < BND.length - 1; i++) {
      const [ax, az] = BND[i], [bx, bz] = BND[i + 1];
      if ((z - az) * (z - bz) <= 0) return ax + ((z - az) / (bz - az || 1)) * (bx - ax);
    }
    return BND[z < BND[0][1] ? 0 : BND.length - 1][0];
  };
  const ang0 = -0.09;
  for (let gx = -1500; gx < 900; gx += 34) for (let gz = -1050; gz < 1000; gz += 30) {
    const x = gx * Math.cos(ang0) - gz * Math.sin(ang0) + (rnd() - 0.5) * 8;
    const z = gx * Math.sin(ang0) + gz * Math.cos(ang0) + (rnd() - 0.5) * 8;
    const inCity = inPoly([x, z], CITY_POLY);
    const inSouth = ISLANDS.some((q) => inPoly([x, z], q));
    if (!inCity && !inSouth) continue;
    if (!free(x, z)) continue;
    const commercial = COMM.some((q) => inPoly([x, z], q));
    if (rnd() < (commercial ? 0.06 : 0.42)) continue; // comercial: denso; residencial: casas grandes y huecos
    const west = x < boundaryX(z); // al oeste del límite de c. 100: se urbaniza más tarde
    const dist = Math.hypot(x - forumC[0], z - forumC[1]);
    const w = commercial ? 8 + rnd() * 4 : 16 + rnd() * 10, dd = commercial ? 18 + rnd() * 8 : 16 + rnd() * 10;
    houses.push({ x, z, w, d: dd, h: (commercial ? 4 + rnd() * 2 : 4.5 + rnd() * 2.5) * BVE, rot: -ang0 + (commercial ? 0 : rnd() < 0.5 ? 0 : Math.PI / 2),
      pin: (Math.hypot(x - efC[0], z - efC[1]) < 110 ? 3.22 : 3.05) + dist / 2400 + (west ? 0.28 : 0), burn: false, burn2: inCity && rnd() < 0.35, fade: (x > -230 && x < 650 && z > -650 && inCity) ? 5.55 + rnd() * 0.4 : 4.3 + rnd() * 1.25, big: rnd() < 0.08 });
  }
  const N = houses.length;
  const bodyGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const rs = new THREE.Shape(); rs.moveTo(-0.5, 0); rs.lineTo(0.5, 0); rs.lineTo(0, 1); rs.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(rs, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
  const bodies = new THREE.InstancedMesh(bodyGeo, new THREE.MeshStandardMaterial({ roughness: 0.9 }), N);
  const roofs = new THREE.InstancedMesh(roofGeo, new THREE.MeshStandardMaterial({ roughness: 0.8 }), N);
  [bodies, roofs].forEach((m) => { m.castShadow = true; m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); });
  houses.forEach((h) => { h.y = groundY(h.x, h.z); h.cw = new THREE.Color(h.burn ? '#c9b48e' : '#e3d8c3').offsetHSL(0, 0, (rnd() - 0.5) * 0.06); h.cr = new THREE.Color(h.burn ? '#8a7b5a' : '#a9552f').offsetHSL(0, 0, (rnd() - 0.5) * 0.08); });
  const glow = new THREE.Color('#e0541c'), glow2 = new THREE.Color('#f08a2c'), charc = new THREE.Color('#2a2420'), grey = new THREE.Color('#77736a');
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), tr = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), cc = new THREE.Color();

  // ---------- Fuego ----------
  const EMB = 600;
  const embGeo = new THREE.BufferGeometry();
  const embPos = new Float32Array(EMB * 3), embSeed = new Float32Array(EMB);
  const burnHouses = houses.filter((h) => h.burn);
  for (let i = 0; i < EMB; i++) {
    const h = burnHouses[Math.floor(rnd() * burnHouses.length)] || { x: 0, z: 0, y: 0 };
    embPos[i * 3] = h.x + (rnd() - 0.5) * 30; embPos[i * 3 + 1] = h.y; embPos[i * 3 + 2] = h.z + (rnd() - 0.5) * 30; embSeed[i] = rnd();
  }
  embGeo.setAttribute('position', new THREE.BufferAttribute(embPos, 3));
  const embers = new THREE.Points(embGeo, new THREE.PointsMaterial({ color: 0xffa040, size: 7, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(embers);
  const fireLights = [0, 1, 2].map((i) => { const l = new THREE.PointLight(0xff6a20, 0, 900, 1); l.position.set(-150 + i * 150, 60, -150 - i * 40); scene.add(l); return l; });

  // ---------- Etiquetas ----------
  const lab = (ll, text, pin, pout = 99, dy = 40) => { const [x, z] = toLocal(ll); return { text, pos: [x, groundY(x, z) + dy, z], pin, pout }; };
  const labelList = [
    lab([-0.0985, 51.5145], 'Ludgate Hill', -1, 0.8, 70), lab([-0.0848, 51.5136], 'Cornhill', -1, 0.8, 70),
    lab([-0.0897, 51.5150], 'Walbrook', -1, 0.8, 20), lab([-0.0750, 51.5062], T('Támesis', 'Thames'), -1, 1.2, 10),
    lab([-0.0869, 51.5078], T('Puente (c. 85–90)', 'Bridge (c. 85–90)'), 3.0, 3.7, 30), lab(mol.pre.roads[0][3], T('Calle principal', 'Main street'), 1, 1.6, 30),
    lab([(mol.pre.ferry[0][0] + mol.pre.ferry[1][0]) / 2, (mol.pre.ferry[0][1] + mol.pre.ferry[1][1]) / 2], T('Ferry', 'Ferry'), 1, 2.95, 20),
    lab(mol.pre.market[0], T('Mercado abierto', 'Open market'), 1.05, 2.9, 30), lab(mol.pre.roundhouses[1], T('Cabañas britanas', 'British roundhouses'), 1.0, 1.6, 30),
    lab(mol.pre.warehouses[1], T('Almacenes', 'Warehouses'), 1.15, 1.6, 30), lab(mol.pre.granaries[0], T('Graneros y panadería', 'Granaries and bakery'), 1.15, 1.6, 25),
    lab(mol.c120.westBoundary[1], T('Límite oeste (c. 100)', 'Western limit (c. 100)'), 3.0, 3.45, 30),
    lab(mol.c120.buildings.swInn, T('Posada', 'Inn'), 3.4, 3.8, 30), lab(mol.c120.buildings.religious, T('Recinto religioso', 'Religious precinct'), 3.4, 3.8, 35),
    lab([-0.0870, 51.5110], T('Incendio', 'Fire'), 1.8, 2.5, 80),
    lab(buildings.forum.c, T('Foro y basílica', 'Forum and basilica'), 3.3, 4.6, 90), lab([-0.0845, 51.5133], T('Primer foro', 'First forum'), 2.95, 3.3, 60),
    lab(buildings.emergencyFort.c, T('Fuerte de emergencia', 'Emergency fort'), 2.72, 3.15, 40), lab([-0.0900, 51.5140], T('Incendio (c. 125)', 'Fire (c. 125)'), 3.55, 3.8, 70),
    lab(buildings.towerHillChurch.c, T('Gran iglesia (c. 350–400)', 'Great church (c. 350–400)'), 5.25, 99, 70),
    lab([-0.0845, 51.5135], T('Foro derribado (c. 300)', 'Forum demolished (c. 300)'), 4.45, 5.25, 50),
    lab([-0.0918, 51.5160], T('Anfiteatro abandonado (c. 350)', 'Amphitheatre abandoned (c. 350)'), 5.0, 5.7, 40),
    lab([-0.0840, 51.5093], T('Muelles abandonados (c. 380)', 'Quays abandoned (c. 380)'), 5.45, 99, 25),
    lab([-0.0855, 51.5112], T('Augusta: el último núcleo habitado', 'Augusta: the last inhabited core'), 5.5, 6.1, 45), lab(buildings.palace.c, T('Palacio (?)', 'Palace (?)'), 3.1, 4.6, 50),
    lab(buildings.amphitheatre.c, T('Anfiteatro', 'Amphitheatre'), 3.3, 5.2, 50), lab([-0.0948, 51.5172], T('Fuerte', 'Fort'), 3.4, 3.95, 40),
    lab(buildings.hugginHill.c, T('Termas', 'Baths'), 3.1, 3.9, 40), lab([-0.0800, 51.5091], T('Muelles', 'Quays'), 3.0, 3.6, 25),
    lab([-0.0760, 51.5122], T('Muro', 'Wall'), 4, 99, 50), lab([-0.0768, 51.5128], T('20 torres', '20 towers'), 5.0, 99, 50), lab([-0.0870, 51.5092], T('Muro ribereño', 'Riverside wall'), 4.2, 4.8, 30),
    lab(buildings.mithraeum.c, T('Templo de Mitra', 'Temple of Mithras'), 4, 5.4, 35), lab([-0.0832, 51.5096], T('Casa de Billingsgate', 'Billingsgate house'), 4.3, 5.0, 30),
    lab([-0.1225, 51.5112], T('Lundenwic (sajón)', 'Lundenwic (Saxon)'), 5.95, 99, 40), lab([-0.0870, 51.5130], T('Tierra oscura', 'Dark earth'), 5.95, 99, 40),
  ];
  const updLabels = makeLabels(labelsEl, camera, canvas, labelList);

  // ---------- Cámara por fases ----------
  const V = (a) => new THREE.Vector3(...a);
  const KEYS = mode === 'rise' ? [
    { p: 0, pos: V([-300, 3300, -300]), tg: V([-300, 0, -360]) },
    { p: 1, pos: V([320, 420, 520]), tg: V([-120, 0, -170]) },
    { p: 1.35, pos: V([60, 380, 480]), tg: V([-220, 0, -230]) },
    { p: 2, pos: V([480, 520, 560]), tg: V([-150, 0, -220]) },
    { p: 2.5, pos: V([-250, 480, 800]), tg: V([-150, 0, -250]) },
    { p: 2.8, pos: V([900, 520, 420]), tg: V([200, 0, -240]) },
    { p: 3, pos: V([1000, 1350, 1300]), tg: V([-300, 0, -380]) },
    { p: 3.4, pos: V([-1400, 1100, 900]), tg: V([-500, 0, -520]) },
    { p: 3.75, pos: V([1200, 1500, 1100]), tg: V([-400, 0, -450]) },
  ] : [
    { p: 4, pos: V([1300, 1500, 1400]), tg: V([-350, 0, -380]) },
    { p: 4.4, pos: V([500, 900, 1200]), tg: V([-300, 0, -300]) },
    { p: 5, pos: V([-1400, 1400, 1000]), tg: V([-350, 0, -450]) },
    { p: 5.6, pos: V([-200, 1900, 1800]), tg: V([-450, 0, -380]) },
    { p: 6, pos: V([-300, 2200, 2000]), tg: V([-1150, 0, -380]) },
  ];
  const camAt = (p) => {
    let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
    const A = KEYS[i], B = KEYS[i + 1];
    const t = smooth(A.p, B.p, p);
    return [A.pos.clone().lerp(B.pos, t), A.tg.clone().lerp(B.tg, t)];
  };

  // ---------- Fase desde el scroll ----------
  const cards = [...section.querySelectorAll('.card')];
  const phases = cards.map((c) => Number(c.dataset.phase));
  let target = phases[0], phase = phases[0];
  const computePhase = () => {
    const mid = innerHeight * 0.55;
    const ys = cards.map((c) => { const r = c.getBoundingClientRect(); return r.top + r.height / 2; });
    if (mid <= ys[0]) { target = phases[0]; return; }
    for (let i = 0; i < ys.length - 1; i++) {
      if (mid >= ys[i] && mid <= ys[i + 1]) {
        const f = (mid - ys[i]) / (ys[i + 1] - ys[i]);
        target = lerp(phases[i], phases[i + 1], smooth(0.25, 0.85, f));
        return;
      }
    }
    target = phases.at(-1);
  };
  ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', onUpdate: computePhase });

  const orbit = dragOrbit(canvas, { minPitch: -0.3, maxPitch: 0.5 });
  const skyA = new THREE.Color(mode === 'rise' ? '#cdbb9d' : '#a19e94');
  const skyFire = new THREE.Color('#2a0c06');
  const skyEnd = new THREE.Color('#6d7268');

  runLoop(canvas, renderer, camera, (dt, time) => {
    phase += (target - phase) * Math.min(1, dt * 3.5);
    const P = phase;
    orbit.step();

    // cámara
    const [cp, ct] = camAt(P);
    const off = cp.clone().sub(ct);
    off.applyAxisAngle(up, orbit.yaw);
    const r = off.length();
    const pitch = Math.asin(off.y / r) + orbit.pitch * 0.4;
    const flat = Math.hypot(off.x, off.z);
    const k = (r * Math.cos(Math.max(0.15, Math.min(1.5, pitch)))) / (flat || 1);
    camera.position.set(ct.x + off.x * k, ct.y + r * Math.sin(Math.max(0.15, Math.min(1.5, pitch))), ct.z + off.z * k);
    camera.lookAt(ct);

    // atmósfera
    const fireT = mode === 'rise' ? smooth(1.65, 2.0, P) * (1 - smooth(2.55, 2.95, P)) + 0.55 * smooth(3.5, 3.72, P) : 0;
    const endT = mode === 'fall' ? smooth(5.3, 6, P) : 0;
    fogColor.copy(skyA).lerp(skyFire, fireT).lerp(skyEnd, endT);
    scene.background.copy(fogColor); scene.fog.color.copy(fogColor);
    scene.fog.near = lerp(2500, 1800, fireT + endT * 0.6);
    sun.intensity = lerp(2.6, 0.25, fireT) * lerp(1, 0.55, endT);
    hemi.intensity = lerp(1.3, 0.35, fireT);
    hemi.color.set(fireT > 0.5 ? 0xff9a6a : 0xfff1dc);
    fireLights.forEach((l, i) => { l.intensity = fireT * (2500 + Math.sin(time * 9 + i * 2) * 700); });
    embers.material.opacity = fireT;
    if (fireT > 0.01) {
      const a = embGeo.attributes.position.array;
      for (let i = 0; i < EMB; i++) {
        a[i * 3 + 1] += dt * (25 + embSeed[i] * 45);
        a[i * 3] += Math.sin(time * 2 + i) * dt * 6;
        if (a[i * 3 + 1] > 260 * embSeed[i] + 40) a[i * 3 + 1] = 5;
      }
      embGeo.attributes.position.needsUpdate = true;
    }
    // terreno: tierra oscura al final
    ruinMix.value = endT;
    if (ferry.visible) { const f = (Math.sin(time * 0.25) + 1) / 2; ferry.position.set(lerp(ferryLine[0][0], ferryLine[1][0], f), 0.6, lerp(ferryLine[0][1], ferryLine[1][1], f)); ferry.rotation.y = Math.atan2(ferryLine[1][0] - ferryLine[0][0], ferryLine[1][1] - ferryLine[0][1]); }
    water.material.bumpMap.offset.set(time * 0.004, time * 0.0025);
    updateTrees(P);

    // objetos con fase
    phased.forEach((o) => {
      const appear = smooth(o.pin - 0.2, o.pin, P);
      const gone = mode === 'fall' ? smooth(o.pout - 0.35, o.pout, P) : (o.riseOut ? smooth(o.riseOut - 0.15, o.riseOut, P) : 0);
      const s = appear * (1 - gone);
      o.obj.visible = s > 0.002;
      if (o.flat) return;
      if (o.char) {
        const ch = smooth(5.65, 6, P);
        o.char.forEach((m) => { m.userData.base ??= m.color.clone(); m.color.copy(m.userData.base).lerp(charc, ch); });
        o.obj.scale.y = Math.max(0.001, s * (1 - 0.65 * ch));
        return;
      }
      o.obj.scale.y = Math.max(0.001, s);
    });

    // casas
    houses.forEach((h, i) => {
      let s = smooth(h.pin - 0.25, h.pin, P);
      cc.copy(h.cw);
      let rc = h.cr;
      if (mode === 'rise' && h.burn) {
        const f = smooth(1.7 + (i % 7) * 0.02, 2.05, P), ch = smooth(2.1, 2.45, P), gone = smooth(2.7, 2.95, P);
        s *= (1 - 0.8 * ch) * (1 - gone);
        cc.lerp(i % 3 ? glow : glow2, f * (1 - ch)).lerp(charc, ch);
        rc = cc;
      }
      if (mode === 'rise' && h.burn2) {
        const f2 = smooth(3.5 + (i % 5) * 0.02, 3.72, P);
        cc.lerp(i % 3 ? glow : glow2, f2);
        rc = cc;
      }
      if (mode === 'fall') {
        if (h.burn) s = 0;
        else {
          s = smooth(h.pin - 0.25, h.pin, Math.max(P, 3.5));
          const decay = smooth(h.fade - 0.3, h.fade, P);
          cc.lerp(grey, smooth(h.fade - 0.7, h.fade - 0.3, P));
          s *= 1 - decay;
        }
        rc = mode === 'fall' && P > h.fade - 0.5 ? cc : h.cr;
      }
      const vis = s > 0.003;
      q.setFromAxisAngle(up, h.rot);
      tr.set(h.x, h.y - 0.5, h.z);
      sc.set(vis ? h.w : 0.0001, vis ? h.h * s : 0.0001, vis ? h.d : 0.0001);
      m4.compose(tr, q, sc); bodies.setMatrixAt(i, m4); bodies.setColorAt(i, cc);
      tr.set(h.x, h.y - 0.5 + h.h * s, h.z);
      sc.set(vis ? h.w * 1.15 : 0.0001, vis ? h.w * 0.45 * s : 0.0001, vis ? h.d * 1.05 : 0.0001);
      m4.compose(tr, q, sc); roofs.setMatrixAt(i, m4); roofs.setColorAt(i, rc);
    });
    bodies.instanceMatrix.needsUpdate = roofs.instanceMatrix.needsUpdate = true;
    bodies.instanceColor.needsUpdate = roofs.instanceColor.needsUpdate = true;

    renderer.render(scene, camera);
    updLabels((l) => P >= l.pin - 0.05 && P < l.pout - 0.05 && (mode === 'rise' ? l.pin < 3.8 : l.pout > 4));
  });
  computePhase(); phase = target;
}
