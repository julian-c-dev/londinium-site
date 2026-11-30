import * as THREE from 'three';

export const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

export function makeRenderer(canvas, { alpha = false } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.0;
  return r;
}

/** Ajusta tamaño, y llama a frame(dt) solo mientras el canvas está en pantalla. */
export function runLoop(canvas, renderer, camera, frame) {
  let visible = false, raf = 0, last = performance.now();
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    frame(dt, now / 1000);
  };
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    if (!visible && raf) { cancelAnimationFrame(raf); raf = 0; }
  }).observe(canvas);
  resize();
  return { resize };
}

/** Arrastre horizontal/vertical → yaw/pitch con inercia. */
export function dragOrbit(el, opts = {}) {
  const s = { yaw: 0, pitch: 0, vy: 0, vp: 0, down: false };
  let px = 0, py = 0;
  el.addEventListener('pointerdown', (e) => { s.down = true; px = e.clientX; py = e.clientY; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => {
    if (!s.down) return;
    const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY;
    s.vy = dx * 0.006; s.vp = dy * 0.004;
    s.yaw += s.vy; s.pitch = Math.max(opts.minPitch ?? -0.6, Math.min(opts.maxPitch ?? 0.6, s.pitch + s.vp));
  });
  const up = () => { s.down = false; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  s.step = () => {
    if (!s.down) { s.yaw += s.vy; s.vy *= 0.93; s.vp *= 0.9; }
  };
  return s;
}

/** Etiquetas HTML proyectadas desde 3D. */
export function makeLabels(container, camera, canvas, list) {
  const els = list.map((l) => {
    const d = document.createElement('div');
    d.className = `lbl ${l.cls || ''}`;
    d.textContent = l.text;
    container.appendChild(d);
    return d;
  });
  const v = new THREE.Vector3();
  return (visibleFn) => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    list.forEach((l, i) => {
      const on = visibleFn(l);
      v.set(...l.pos).project(camera);
      const inFront = v.z < 1;
      els[i].classList.toggle('on', on && inFront);
      if (on && inFront) els[i].style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px) translate(-50%, -100%)`;
    });
  };
}

/** Textura de ruido procedural en canvas. */
export function noiseTexture(base, spots, size = 256, seed = 1) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < size * 6; i++) {
    g.fillStyle = spots[Math.floor(rnd() * spots.length)];
    g.globalAlpha = 0.15 + rnd() * 0.35;
    g.fillRect(rnd() * size, rnd() * size, 1 + rnd() * 3, 1 + rnd() * 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
