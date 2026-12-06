// Kantor Pos Hantu — scripted screenshot staging. Each scene is staged from
// a fresh world using only the real rules and scripted clicks (the same clicks
// a player makes), so the frame is what a real game looks like. Seed 1.
import { PEOPLE } from './config.js';

export const SHOTS = [
  { name: 'start', query: '?shot=start&seed=1' },
  { name: 'play', query: '?shot=play&seed=1' },
  { name: 'delivery', query: '?shot=delivery&seed=1' },
  { name: 'end', query: '?shot=end&seed=1' },
];

const STEP = 1 / 60;

function stepFor(world, seconds) {
  const n = Math.round(seconds * 60);
  for (let i = 0; i < n; i += 1) world.step(STEP);
}

// Close the open dialogue by advancing until it is gone (a player clicking).
function closeDialogue(world) {
  let guard = 0;
  while (world.state.dialogue && guard < 12) {
    world.advanceDialogue();
    guard += 1;
  }
}

// Step until the open line is fully typed (bounded, deterministic).
function stepUntilTyped(world, maxSeconds = 6) {
  const n = Math.round(maxSeconds * 60);
  for (let i = 0; i < n; i += 1) {
    const d = world.state.dialogue;
    if (!d || d.typed >= d.lines[d.index].length) return;
    world.step(STEP);
  }
}

function clickSlot(world, index) {
  // Slot centres: x 440 + i*140 + 66, y 694.
  world.click(440 + index * 140 + 66, 694);
}

function clickPerson(world, id) {
  const p = PEOPLE[id];
  world.click(p.x, p.y - 45);
}

function startNight(world) {
  world.reset();
  world.click(640, 360); // title -> start game
  closeDialogue(world); // close the opening line
}

export function stageShot(world, name) {
  if (name === 'start') {
    world.reset();
    stepFor(world, 2);
    return;
  }
  if (name === 'play') {
    startNight(world);
    clickSlot(world, 0); // select Surat Berlayar
    clickPerson(world, 'seno'); // walk to the keeper and talk
    stepFor(world, 3.0);
    stepUntilTyped(world);
    return;
  }
  if (name === 'delivery') {
    startNight(world);
    clickSlot(world, 1); // select Surat Jangkar
    clickPerson(world, 'darma'); // deliver to Kapten Darma
    stepFor(world, 3.5);
    return;
  }
  if (name === 'end') {
    startNight(world);
    const plan = [
      [0, 'marni'],
      [1, 'darma'],
      [2, 'lilis'],
    ];
    for (const [slot, ghost] of plan) {
      clickSlot(world, slot);
      clickPerson(world, ghost);
      stepFor(world, 3.2);
      closeDialogue(world);
    }
    stepFor(world, 1.5);
    return;
  }
  throw new Error(`unknown shot: ${name}`);
}
