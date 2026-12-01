import { T } from '../i18n.js';

// Notas a pie: la lista .card-notes queda oculta; cada número volado (<sup>) muestra su nota
// al pasar el ratón o al enfocarlo, y al hacer clic o tocar la deja fija hasta cerrarla.
export function initFootnotes() {
  const tip = document.createElement('div');
  tip.className = 'note-tip';
  tip.setAttribute('role', 'tooltip');
  tip.id = 'noteTip';
  document.body.appendChild(tip);
  let pinned = null;

  const show = (sup, text) => {
    tip.innerHTML = `<b>${sup.textContent}</b>${text}`;
    tip.classList.add('on');
    const r = sup.getBoundingClientRect();
    const w = Math.min(320, innerWidth - 24);
    tip.style.width = `${w}px`;
    const x = Math.max(12, Math.min(innerWidth - w - 12, r.left - 20));
    const below = r.bottom + 10 + tip.offsetHeight < innerHeight;
    tip.style.left = `${x}px`;
    tip.style.top = `${below ? r.bottom + 10 : r.top - tip.offsetHeight - 10}px`;
  };
  const hide = () => { tip.classList.remove('on'); };

  document.querySelectorAll('.card-notes').forEach((list) => {
    const card = list.parentElement;
    const notes = [...list.children].map((li) => li.innerHTML);
    const start = parseInt(list.getAttribute('start') || '1', 10);
    // data-also: selector de elementos fuera de la tarjeta (p. ej. una ilustración sobre el mapa) que usan estas notas
    const hosts = [card, ...(list.dataset.also ? document.querySelectorAll(list.dataset.also) : [])];
    hosts.flatMap((h) => [...h.querySelectorAll('sup')]).forEach((sup) => {
      const text = notes[parseInt(sup.textContent, 10) - start];
      if (!text) return;
      sup.classList.add('fn');
      sup.tabIndex = 0;
      sup.setAttribute('role', 'button');
      sup.setAttribute('aria-describedby', 'noteTip');
      sup.setAttribute('aria-label', `${T('Nota', 'Note')} ${sup.textContent}`);
      sup.addEventListener('mouseenter', () => { if (!pinned) show(sup, text); });
      sup.addEventListener('mouseleave', () => { if (!pinned) hide(); });
      sup.addEventListener('focus', () => { if (!pinned) show(sup, text); });
      sup.addEventListener('blur', () => { if (!pinned) hide(); });
      const toggle = (e) => {
        e.preventDefault(); e.stopPropagation();
        if (pinned === sup) { pinned = null; hide(); return; }
        pinned = sup; show(sup, text);
      };
      sup.addEventListener('click', toggle);
      sup.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') toggle(e); if (e.key === 'Escape') { pinned = null; hide(); } });
    });
  });
  document.addEventListener('click', () => { if (pinned) { pinned = null; hide(); } });
  addEventListener('scroll', () => { if (tip.classList.contains('on')) { pinned = null; hide(); } }, { passive: true });
}
