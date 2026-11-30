import { T } from '../i18n.js';
import gsap from 'gsap';

export const EVENTS = [
  [47, T('Fundación', 'Foundation')], [61, 'Boudica'],
  [100, T('Gran foro y basílica', 'Great forum and basilica')], [122, T('Visita de Adriano', 'Hadrian visits')], [200, T('Muro', 'Wall')], [240, T('Templo de Mitra', 'Temple of Mithras')],
  [270, T('Muro ribereño', 'Riverside wall')], [296, T('Constancio en LON', 'Constantius at LON')], [314, T('Obispo en Arlés', 'Bishop at Arles')], [350, T('20 torres en el muro', '20 towers on the wall')], [410, T('Fin del gobierno romano', 'End of Roman rule')], [490, T('Ruina deshabitada', 'Uninhabited ruin')],
];

export function initTimeline() {
  const el = document.getElementById('timeline');
  if (!el) return;
  const x = (y) => ((y - 30) / (510 - 30)) * 100;
  el.innerHTML = '<div class="tl-axis"></div>' + EVENTS.map(([y, t], i) =>
    `<div class="tl-ev ${i % 2 ? 'up' : ''}" style="left:${x(y)}%"><i></i><b>${y}</b><span>${t}</span></div>`).join('');
  gsap.from(el.querySelectorAll('.tl-ev'), { opacity: 0, y: 20, stagger: 0.06, scrollTrigger: { trigger: el, start: 'top 80%' } });
}
