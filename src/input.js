export function createInput(canvas, renderer) {
  const held = { left: false, right: false, up: false, down: false };
  const queue = [];
  const pointer = { x: -1, y: -1, inside: false };

  function pushKey(code, event) {
    if (event.repeat) return;
    if (code === 'Enter' || code === 'Space') queue.push({ type: 'confirm' });
    else if (code === 'KeyH') queue.push({ type: 'hint' });
    else if (code === 'KeyP' || code === 'Escape') queue.push({ type: 'pause' });
    else if (code === 'KeyR') queue.push({ type: 'restart' });
    else if (code === 'KeyM') queue.push({ type: 'mute' });
    else if (code === 'ArrowLeft' || code === 'KeyA') queue.push({ type: 'navLeft' });
    else if (code === 'ArrowRight' || code === 'KeyD') queue.push({ type: 'navRight' });
  }

  window.addEventListener('keydown', (event) => {
    const code = event.code;
    if (code === 'ArrowLeft' || code === 'KeyA') held.left = true;
    else if (code === 'ArrowRight' || code === 'KeyD') held.right = true;
    else if (code === 'ArrowUp' || code === 'KeyW') held.up = true;
    else if (code === 'ArrowDown' || code === 'KeyS') held.down = true;
    else if (
      code === 'Enter' ||
      code === 'Space' ||
      code === 'KeyH' ||
      code === 'KeyP' ||
      code === 'Escape' ||
      code === 'KeyR' ||
      code === 'KeyM'
    ) {
      if (!event.repeat) pushKey(code, event);
      event.preventDefault();
      return;
    } else {
      return;
    }
    if (!event.repeat) pushKey(code, event);
    event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    const code = event.code;
    if (code === 'ArrowLeft' || code === 'KeyA') held.left = false;
    else if (code === 'ArrowRight' || code === 'KeyD') held.right = false;
    else if (code === 'ArrowUp' || code === 'KeyW') held.up = false;
    else if (code === 'ArrowDown' || code === 'KeyS') held.down = false;
  });

  window.addEventListener('blur', () => {
    held.left = false;
    held.right = false;
    held.up = false;
    held.down = false;
  });

  canvas.addEventListener('pointermove', (event) => {
    const point = renderer.toLogical(event.clientX, event.clientY);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.inside = point.x >= 0 && point.x <= 1280 && point.y >= 0 && point.y <= 800;
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = renderer.toLogical(event.clientX, event.clientY);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.inside = point.x >= 0 && point.x <= 1280 && point.y >= 0 && point.y <= 800;
    queue.push({ type: 'pointer', x: point.x, y: point.y });
    event.preventDefault();
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    held,
    pointer,
    take() {
      const items = queue.slice();
      queue.length = 0;
      return items;
    },
  };
}
