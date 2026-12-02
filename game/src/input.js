// Sunny Acres — A Season of Growing.
// Keyboard + mouse input: held keys, keys pressed this frame, and clicks in
// canvas coordinates. Nothing here knows what the keys mean in the game.

export function makeInput(canvas) {
  const input = {
    held: new Set(),
    pressed: new Set(),
    click: null, // {x, y} in canvas pixels, consumed at end of frame
    mouse: { x: 0, y: 0 },
  };

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    input.held.add(event.code);
    input.pressed.add(event.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    input.held.delete(event.code);
  });
  window.addEventListener('blur', () => {
    input.held.clear();
  });
  canvas.addEventListener('mousemove', (event) => {
    input.mouse = canvasPos(event);
  });
  canvas.addEventListener('mousedown', (event) => {
    input.click = canvasPos(event);
  });
  return input;
}

export function endFrame(input) {
  input.pressed.clear();
  input.click = null;
}
