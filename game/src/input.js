// Kantor Pos Hantu — mouse + keyboard + cursor. Maps client coords to the
// logical 1280x720 field via the canvas bounding rect.
import { SCREEN_PLAY } from './world.js';
import { H, W } from './config.js';

export function createInput(world, canvas) {
  const input = {
    cursor: 'default',
    mouse: { x: 640, y: 360, inside: false },

    toLogical(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * W,
        y: ((clientY - rect.top) / rect.height) * H,
      };
    },

    updateCursor() {
      const s = world.state;
      if (s.screen !== SCREEN_PLAY || s.dialogue) {
        this.cursor = 'default';
        return;
      }
      if (!this.mouse.inside) {
        this.cursor = 'default';
        return;
      }
      const hit = world.hotspotAt(this.mouse.x, this.mouse.y);
      if (hit.kind === 'person') {
        this.cursor = world.state.selectedLetter && hit.person.kind === 'ghost' ? 'deliver' : 'talk';
      } else if (hit.kind === 'scenery') {
        this.cursor = 'examine';
      } else if (hit.kind === 'letter') {
        const letter = hit.letter;
        this.cursor = world.state.delivered[letter.owner] ? 'default' : 'select';
      } else if (hit.kind === 'walk') {
        this.cursor = 'walk';
      } else {
        this.cursor = 'default';
      }
    },
  };

  canvas.addEventListener('pointermove', (e) => {
    const p = input.toLogical(e.clientX, e.clientY);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.inside = true;
    input.updateCursor();
  });
  canvas.addEventListener('pointerleave', () => {
    input.mouse.inside = false;
    input.cursor = 'default';
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = input.toLogical(e.clientX, e.clientY);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.inside = true;
    world.click(p.x, p.y);
    input.updateCursor();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape' || e.key === '1' || e.key === '2' || e.key === '3') {
      e.preventDefault();
      world.key(e.key);
      input.updateCursor();
    }
  });

  return input;
}
