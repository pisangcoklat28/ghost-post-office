// Kantor Pos Hantu — state machine + rules. No DOM here except a guarded
// localStorage for the best-night record, so Node can import this file for
// logic tests.
import {
  ARRIVE,
  BEST_KEY,
  BOARD_SPEED,
  DIALOG,
  FERRY_ANCHOR,
  INV,
  LETTERS,
  MISTAKE_WARNING,
  PEOPLE,
  SCENERY,
  TYPE_SPEED,
  WALK_SPEED,
  WALK_Y,
  slotRect,
} from './config.js';
import { randInt, randRange } from './random.js';
import {
  AFTER,
  BELL_PREFIX,
  CLUES,
  ENDING_LINE,
  INTROS,
  KEEPER_NAME,
  LETTER_SECOND_LINE,
  OPENING_LINE,
  REFUSALS,
  THANKS,
  WARNING_LINE,
  keeperLine,
} from './story.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_END = 2;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const GHOST_IDS = ['marni', 'darma', 'lilis'];

function readBest() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(BEST_KEY);
    if (raw === null) return null;
    const n = Number(raw);
    return Number.isSafeInteger(n) && n >= 0 ? n : null;
  } catch {
    return null;
  }
}

function writeBest(n) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(BEST_KEY, String(n));
  } catch {
    // record is a nicety; a night without storage still plays.
  }
}

export function createWorld(rng) {
  const world = {
    state: null,

    reset() {
      const s = this.state;
      s.screen = SCREEN_TITLE;
      s.elapsed = 0;
      s.beamAngle = -0.5;
      s.raka = { x: 640, y: WALK_Y, facing: 1, walking: false, targetX: null, phase: 0 };
      s.selectedLetter = null;
      s.delivered = { marni: false, darma: false, lilis: false };
      s.deliveredOrder = [];
      s.talked = { marni: 0, darma: 0, lilis: 0, seno: 0 };
      s.keeperTalked = false;
      s.dialogue = null;
      s.mistakes = 0;
      s.pending = null;
      s.bellSwing = 0;
      for (const id of GHOST_IDS) {
        s.ghosts[id].mode = 'waiting';
        s.ghosts[id].x = PEOPLE[id].x;
        s.ghosts[id].y = PEOPLE[id].y;
      }
      s.best = readBest();
      s.record = false;
      s.endStats = null;
    },

    startGame() {
      const s = this.state;
      s.screen = SCREEN_PLAY;
      s.keeperTalked = true;
      this.openDialogue(KEEPER_NAME, [OPENING_LINE]);
    },

    openDialogue(speaker, lines) {
      this.state.dialogue = { speaker, lines: [...lines], index: 0, typed: 0 };
    },

    advanceDialogue() {
      const s = this.state;
      const d = s.dialogue;
      if (!d) return;
      const line = d.lines[d.index];
      if (d.typed < line.length) {
        d.typed = line.length; // click completes the line instantly
        return;
      }
      d.index += 1;
      d.typed = 0;
      if (d.index >= d.lines.length) {
        s.dialogue = null;
        if (s.screen === SCREEN_PLAY && this.deliveredCount() === 3) this.finishNight();
      }
    },

    deliveredCount() {
      const s = this.state;
      return GHOST_IDS.filter((id) => s.delivered[id]).length;
    },

    finishNight() {
      const s = this.state;
      s.screen = SCREEN_END;
      s.endStats = { delivered: 3, mistakes: s.mistakes };
      if (s.best === null || s.mistakes < s.best) {
        s.best = s.mistakes;
        s.record = true;
        writeBest(s.mistakes);
      }
    },

    step(dt) {
      const s = this.state;
      s.elapsed += dt;
      s.beamAngle = -0.5 + Math.sin(s.elapsed * 0.12) * 0.55;
      if (s.bellSwing > 0) s.bellSwing = Math.max(0, s.bellSwing - dt * 0.9);
      // Raka walks toward targetX at 420 px/s; the pending action fires on arrival.
      const r = s.raka;
      if (r.walking && r.targetX !== null) {
        const dx = r.targetX - r.x;
        const stepLen = WALK_SPEED * dt;
        if (Math.abs(dx) <= Math.max(stepLen, ARRIVE)) {
          r.x = r.targetX;
          r.walking = false;
          r.targetX = null;
          const pending = s.pending;
          s.pending = null;
          if (pending) this.runPending(pending);
        } else {
          r.facing = dx > 0 ? 1 : -1;
          r.x += Math.sign(dx) * stepLen;
          r.phase += dt * 11;
        }
      }
      // Boarding ghosts drift toward the ferry anchor; gone within 4 px.
      for (const id of GHOST_IDS) {
        const g = s.ghosts[id];
        if (g.mode === 'boarding') {
          const dx = FERRY_ANCHOR.x - g.x;
          const dy = FERRY_ANCHOR.y - g.y;
          const dist = Math.hypot(dx, dy);
          const stepLen = BOARD_SPEED * dt;
          if (dist <= Math.max(stepLen, 4)) {
            g.x = FERRY_ANCHOR.x;
            g.y = FERRY_ANCHOR.y;
            g.mode = 'gone';
          } else {
            g.x += (dx / dist) * stepLen;
            g.y += (dy / dist) * stepLen;
          }
        }
        g.bob += dt * 1.4;
      }
      // Typewriter advances the open line at 55 chars/s.
      const d = s.dialogue;
      if (d) {
        const line = d.lines[d.index];
        d.typed = Math.min(line.length, d.typed + TYPE_SPEED * dt);
      }
    },

    runPending(pending) {
      if (pending.kind === 'talk') this.talk(pending.target);
      else if (pending.kind === 'deliver') this.deliver(pending.target);
      else if (pending.kind === 'examine') this.examine(pending.target);
      else if (pending.kind === 'bell') this.ringBell();
    },

    talk(id) {
      const s = this.state;
      const person = PEOPLE[id];
      const before = s.talked[id];
      s.talked[id] += 1;
      if (id === 'seno') {
        s.keeperTalked = true;
        this.openDialogue(KEEPER_NAME, [keeperLine(this.deliveredCount(), s.mistakes, before > 0)]);
        return;
      }
      if (s.delivered[id]) {
        this.openDialogue(person.name, [AFTER[id]]);
      } else if (before === 0) {
        this.openDialogue(person.name, [INTROS[id]]);
      } else {
        this.openDialogue(person.name, [CLUES[id]]);
      }
    },

    deliver(id) {
      const s = this.state;
      const letterId = s.selectedLetter;
      if (!letterId) return;
      const letter = LETTERS.find((l) => l.id === letterId);
      s.selectedLetter = null;
      const person = PEOPLE[id];
      if (letter.owner === id) {
        s.delivered[id] = true;
        s.deliveredOrder.push(id);
        s.ghosts[id].mode = 'boarding';
        this.openDialogue(person.name, [THANKS[id]]);
      } else {
        s.mistakes += 1;
        const lines = [REFUSALS[`${letterId}->${id}`]];
        if (s.mistakes >= MISTAKE_WARNING) lines.push(WARNING_LINE);
        this.openDialogue(person.name, lines);
      }
    },

    examine(id) {
      const spot = SCENERY.find((c) => c.id === id);
      if (spot) this.openDialogue(spot.name, [spot.line]);
    },

    ringBell() {
      const s = this.state;
      s.bellSwing = 1.2;
      const line = BELL_PREFIX + keeperLine(this.deliveredCount(), s.mistakes, s.keeperTalked);
      s.keeperTalked = true;
      this.openDialogue('Lonceng Pasang', [line]);
    },

    selectLetter(index) {
      const s = this.state;
      if (s.screen !== SCREEN_PLAY || s.dialogue) return;
      const letter = LETTERS[index];
      if (!letter || s.delivered[letter.owner]) return;
      s.selectedLetter = letter.id;
    },

    clearSelection() {
      this.state.selectedLetter = null;
    },

    // Hotspot resolution, in order: inventory band, people (waiting ghosts
    // only — a departing ghost NEVER steals another's click), scenery, walk.
    hotspotAt(x, y) {
      const s = this.state;
      if (y >= INV.y) {
        for (let i = 0; i < LETTERS.length; i += 1) {
          const r = slotRect(i);
          if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
            return { kind: 'letter', index: i, letter: LETTERS[i] };
          }
        }
        return { kind: 'none' };
      }
      for (const id of ['marni', 'darma', 'lilis', 'seno']) {
        const p = PEOPLE[id];
        if (p.kind === 'ghost' && s.ghosts[id].mode !== 'waiting') continue;
        if (Math.abs(x - p.x) <= p.halfW && y >= p.y - 130 && y <= p.y + 30) {
          return { kind: 'person', id, person: p };
        }
      }
      for (const spot of SCENERY) {
        const r = spot.rect;
        if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
          return { kind: 'scenery', id: spot.id, spot };
        }
      }
      return { kind: 'walk', x };
    },

    click(x, y) {
      const s = this.state;
      if (s.screen === SCREEN_TITLE) {
        this.startGame();
        return;
      }
      if (s.screen === SCREEN_END) {
        this.reset();
        return;
      }
      if (s.dialogue) {
        this.advanceDialogue();
        return;
      }
      const hit = this.hotspotAt(x, y);
      if (hit.kind === 'letter') {
        const letter = hit.letter;
        if (s.delivered[letter.owner]) return; // delivered slot: ignore
        if (s.selectedLetter === letter.id) {
          // Click an already-selected letter: read it (2 lines).
          this.openDialogue(letter.name, [letter.clue, LETTER_SECOND_LINE]);
        } else {
          s.selectedLetter = letter.id;
        }
        return;
      }
      if (hit.kind === 'person') {
        const p = hit.person;
        const kind = s.selectedLetter && p.kind === 'ghost' ? 'deliver' : 'talk';
        s.raka.targetX = p.stand;
        s.raka.walking = true;
        s.pending = { kind, target: hit.id };
        return;
      }
      if (hit.kind === 'scenery') {
        s.raka.targetX = hit.spot.stand;
        s.raka.walking = true;
        s.pending = { kind: hit.id === 'bell' ? 'bell' : 'examine', target: hit.id };
        return;
      }
      if (hit.kind === 'walk') {
        s.raka.targetX = clamp(x, 40, 1240);
        s.raka.walking = true;
        s.pending = null;
      }
      // 'none' (inventory band, between slots): nothing.
    },

    // Keyboard: Enter/Space starts / restarts / advances; Escape advances
    // dialogue or clears the selection; 1/2/3 select letters.
    key(key) {
      const s = this.state;
      if (key === 'Enter' || key === ' ') {
        if (s.screen === SCREEN_TITLE) this.startGame();
        else if (s.screen === SCREEN_END) this.reset();
        else if (s.dialogue) this.advanceDialogue();
        return;
      }
      if (key === 'Escape') {
        if (s.dialogue) this.advanceDialogue();
        else s.selectedLetter = null;
        return;
      }
      if (s.screen === SCREEN_PLAY && !s.dialogue && (key === '1' || key === '2' || key === '3')) {
        this.selectLetter(Number(key) - 1);
      }
    },

    statusLine() {
      const s = this.state;
      if (s.screen === SCREEN_TITLE) {
        return s.best === null
          ? 'Kantor Pos Hantu. Klik untuk memulai malam.'
          : `Kantor Pos Hantu. Malam terbaik: ${s.best} salah kirim. Klik untuk memulai malam.`;
      }
      if (s.screen === SCREEN_END) {
        return `Semua surat sampai. Salah kirim: ${s.endStats ? s.endStats.mistakes : 0}. Klik untuk main lagi.`;
      }
      if (s.dialogue) {
        const d = s.dialogue;
        return `${d.speaker}: ${d.lines[d.index].slice(0, Math.floor(d.typed))}`;
      }
      return `Terkirim ${this.deliveredCount()} dari 3 surat.`;
    },
  };

  // Fresh state, with seeded decoration (gulls, stars, grain) drawn once.
  const ghosts = {};
  for (const id of GHOST_IDS) {
    ghosts[id] = { mode: 'waiting', x: PEOPLE[id].x, y: PEOPLE[id].y, bob: randRange(rng, 0, 6.28) };
  }
  const gulls = [];
  for (let i = 0; i < 3; i += 1) {
    gulls.push({
      x: randRange(rng, 150, 1050),
      y: randRange(rng, 90, 220),
      speed: randRange(rng, 12, 30),
      phase: randRange(rng, 0, 6.28),
    });
  }
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: randRange(rng, 0, 1280), y: randRange(rng, 0, 360), r: randRange(rng, 0.5, 1.6), tw: randRange(rng, 0, 6.28) });
  }
  const grain = [];
  for (let i = 0; i < 420; i += 1) {
    grain.push({ x: randRange(rng, 0, 1280), y: randRange(rng, 0, 720), a: randRange(rng, 0.02, 0.09) });
  }
  const waves = [];
  for (let i = 0; i < 4; i += 1) {
    waves.push({ y: 398 + i * 22, off: randRange(rng, 0, 1280), speed: randRange(rng, 6, 16), len: randRange(rng, 60, 160) });
  }

  world.state = {
    screen: SCREEN_TITLE,
    elapsed: 0,
    beamAngle: -0.5,
    raka: { x: 640, y: WALK_Y, facing: 1, walking: false, targetX: null, phase: 0 },
    selectedLetter: null,
    delivered: { marni: false, darma: false, lilis: false },
    deliveredOrder: [],
    talked: { marni: 0, darma: 0, lilis: 0, seno: 0 },
    keeperTalked: false,
    dialogue: null,
    mistakes: 0,
    pending: null,
    bellSwing: 0,
    ghosts,
    best: readBest(),
    record: false,
    endStats: null,
    gulls,
    stars,
    grain,
    waves,
  };
  return world;
}

export { DIALOG, ENDING_LINE };
