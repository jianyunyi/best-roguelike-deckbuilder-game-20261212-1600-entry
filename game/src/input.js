// Canvas pointer and keyboard input translated into stable 1280×720 game coordinates.
export function attachInput(canvas, actions, getRegions) {
  const point = event => {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * 1280 / rect.width, y: (event.clientY - rect.top) * 720 / rect.height };
  };
  let down = null;
  canvas.addEventListener('pointermove', event => actions.pointer?.({ ...point(event), kind: 'move', down: Boolean(down) }));
  canvas.addEventListener('pointerdown', event => {
    const at = point(event); down = at; canvas.setPointerCapture(event.pointerId);
    actions.pointer?.({ ...at, kind: 'down' });
  });
  canvas.addEventListener('pointerup', event => {
    const at = point(event); const start = down; down = null;
    const dragged = start && Math.hypot(at.x - start.x, at.y - start.y) > 34;
    actions.pointer?.({ ...at, kind: dragged ? 'drag' : 'click', start });
  });
  canvas.addEventListener('pointercancel', () => { down = null; });
  window.addEventListener('keydown', event => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(event.key)) event.preventDefault();
    actions.key?.(event.key, event, getRegions?.() || {});
  });
  return { point };
}

export function hitRegion(regions, x, y) {
  for (let i = (regions || []).length - 1; i >= 0; i--) {
    const region = regions[i];
    if (x >= region.x && x <= region.x + region.w && y >= region.y && y <= region.y + region.h) return region;
  }
  return null;
}
