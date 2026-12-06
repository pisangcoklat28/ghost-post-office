// Kantor Pos Hantu — boot + fixed-step loop + ?shot mode.
import { mulberry32 } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');

const rng = mulberry32(seed);
const world = createWorld(rng);
const input = createInput(world, canvas);

// Exposed for testing (the playtest drives the real game through this).
window.__game = { world, input, render };

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  ctx.setTransform((canvas.width / 1280), 0, 0, (canvas.height / 720), 0, 0);
}

function draw() {
  resize();
  render(ctx, world, input);
  if (statusEl) statusEl.textContent = world.statusLine();
}

if (shot) {
  // Scripted screenshot: stage the frozen scene, draw one frame, no loop.
  stageShot(world, shot);
  draw();
  if (statusEl) statusEl.textContent = `shot:${shot} ` + world.statusLine();
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    acc += dt;
    while (acc >= 1 / 60) {
      world.step(1 / 60);
      acc -= 1 / 60;
    }
    input.updateCursor();
    draw();
    requestAnimationFrame(frame);
  }
  draw();
  requestAnimationFrame(frame);
}
