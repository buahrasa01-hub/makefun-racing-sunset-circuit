import { VIEW_HEIGHT, VIEW_WIDTH } from './render.js';

const mouseButtons = {
  left: { x: 1242, y: 876, width: 62, height: 62, control: 'left' },
  brake: { x: 1312, y: 876, width: 62, height: 62, control: 'brake' },
  right: { x: 1382, y: 876, width: 62, height: 62, control: 'right' },
  accelerate: { x: 1452, y: 876, width: 104, height: 62, control: 'accelerate' },
  handbrake: { x: 1312, y: 944, width: 132, height: 38, control: 'handbrake' }
};

function isPointInside(point, rectangle) {
  return point.x >= rectangle.x && point.x <= rectangle.x + rectangle.width
    && point.y >= rectangle.y && point.y <= rectangle.y + rectangle.height;
}

export function createInputController(canvas) {
  const keys = new Set();
  const pointerControls = new Set();
  const actions = { start: false, restart: false, togglePause: false };

  function toCanvasPoint(event) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * VIEW_WIDTH,
      y: ((event.clientY - bounds.top) / bounds.height) * VIEW_HEIGHT
    };
  }

  function handleKeyDown(event) {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    keys.add(key);
    if (key === 'r' && !event.repeat) actions.restart = true;
    if ((key === 'p' || key === 'escape') && !event.repeat) actions.togglePause = true;
    if ((key === 'enter' || key === ' ') && !event.repeat) actions.start = true;
  }

  function handleKeyUp(event) {
    keys.delete(event.key.toLowerCase());
  }

  function handlePointerDown(event) {
    const point = toCanvasPoint(event);
    pointerControls.clear();
    Object.values(mouseButtons).forEach((button) => {
      if (isPointInside(point, button)) pointerControls.add(button.control);
    });

    const startButton = { x: 650, y: 443, width: 300, height: 68 };
    const finishButton = { x: 650, y: 666, width: 300, height: 55 };
    if (isPointInside(point, startButton) || isPointInside(point, finishButton)) actions.start = true;
    canvas.setPointerCapture(event.pointerId);
  }

  function handlePointerUp() {
    pointerControls.clear();
  }

  function handleBlur() {
    keys.clear();
    pointerControls.clear();
  }

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleBlur);
  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointercancel', handlePointerUp);

  return {
    readControls() {
      return {
        accelerate: keys.has('w') || keys.has('arrowup') || pointerControls.has('accelerate'),
        brake: keys.has('s') || keys.has('arrowdown') || pointerControls.has('brake'),
        left: keys.has('a') || keys.has('arrowleft') || pointerControls.has('left'),
        right: keys.has('d') || keys.has('arrowright') || pointerControls.has('right'),
        handbrake: keys.has(' ') || pointerControls.has('handbrake')
      };
    },
    consumeActions() {
      const nextActions = { ...actions };
      actions.start = false;
      actions.restart = false;
      actions.togglePause = false;
      return nextActions;
    },
    dispose() {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerUp);
    }
  };
}
