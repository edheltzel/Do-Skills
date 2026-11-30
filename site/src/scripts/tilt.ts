const fine = matchMedia('(hover: hover) and (pointer: fine)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const max = 7;

for (const card of document.querySelectorAll<HTMLElement>('.tilt')) {
  let frame = 0;
  let point: PointerEvent | null = null;

  const paint = () => {
    frame = 0;
    if (!point) return;
    const box = card.getBoundingClientRect();
    const x = (point.clientX - box.left) / box.width;
    const y = (point.clientY - box.top) / box.height;
    card.style.setProperty('--ry', `${((x - 0.5) * 2 * max).toFixed(2)}deg`);
    card.style.setProperty('--rx', `${((0.5 - y) * 2 * max).toFixed(2)}deg`);
    card.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
    card.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
  };

  card.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' || !fine.matches) return;
    card.classList.add('on');
  });

  card.addEventListener('pointermove', (event) => {
    if (!card.classList.contains('on') || reduced.matches) return;
    point = event;
    if (!frame) frame = requestAnimationFrame(paint);
  });

  card.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    point = null;
    card.classList.remove('on');
    for (const name of ['--rx', '--ry', '--gx', '--gy']) card.style.removeProperty(name);
  });
}
