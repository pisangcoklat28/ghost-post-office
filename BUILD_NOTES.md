# Kantor Pos Hantu — build notes

A complete point-and-click adventure, built from scratch in one session.
No engine, no assets, no third-party code: the whole game is hand-drawn on
canvas (dusk palette, grain, lighthouse beam) with a fixed 1/60 s step and a
seeded RNG, so every playthrough is deterministic.

## The game

Raka, night postman of Dusk Harbor, works one shift on a haunted pier. Three
letters lost their addresses; three ghosts wait on the pier. Each letter has
a seal and a story; each ghost has a memory. The player matches letter to
ghost **by listening** — the puzzle is reading, not combining items.

- **Surat Berlayar** (boat seal) → Nenek Marni, waiting for the grandson who
  sailed away and never wrote back.
- **Surat Jangkar** (anchor seal) → Kapten Darma, who lost his cap in a storm.
- **Surat Perahu Kertas** (paper-boat stamp) → Lilis, who never got to sail.

Talk first and a ghost tells you its story (its clue). Deliver the wrong
letter and the ghost refuses — with a teaching hint naming the sense of the
letter you hold — and the mistake is counted (3+ earns a whispered warning
from the keeper). Deliver the right one and the ghost boards the night ferry
and sails home. Deliver all three and the ferry departs at dawn.

**Pak Tua Seno**, the lighthouse keeper, is the memory NPC: his line changes
with how many letters are delivered and how many mistakes were made, so
re-talking to him is always worth it.

## Why it is not a hidden-object clone

- The core verb is **matching by story**, not finding objects or combining
  inventory items. Every letter can be read; every ghost can be asked.
- Wrong answers are **teaching moments**, not dead ends: each refusal names
  the clue you missed.
- The keeper **remembers**: dialogue state is a function of the whole night,
  not a per-NPC script.
- Two lose paths (give up / 3+ mistakes changes the ending's tone) and one
  win path; a best-night record (fewest mistakes) is kept in localStorage.
- Feel: walk-to-then-act (Raka walks to the person before speaking), a
  custom cursor that answers back (talk / deliver / examine / select / walk),
  typewriter dialogue (click to complete, click to close), keyboard shortcuts
  (1/2/3 select a letter, Enter advances dialogue).

## Architecture (one job per file)

```
game/
  index.html        canvas shell, 1280x720 logical field
  src/config.js     palette, layout, letters, people, constants
  src/random.js     mulberry32 seeded RNG (deterministic stars/waves)
  src/story.js      all dialogue lines, clues, refusals, endings
  src/world.js      state machine, hotspots, delivery/boarding rules
  src/input.js      mouse + keyboard, cursor state, walk-to-then-act
  src/render.js     painted scene: sky, sea, pier, lighthouse, ghosts, UI
  src/shots.js      scripted deterministic shots for the dossier
  src/main.js       game loop (fixed 1/60 s step), boot
main.ts             dossier builder (Node 22, stdlib only): copies game/ +
                    screenshots/ and writes dossier.json via
                    vendor/makefun-game.ts (kit copy, unchanged)
serve.ts            tiny static server for local play (node serve.ts)
```

## Verification (all passed, real headless Chromium)

- Real-browser playtest, 16/16 checks: title → opening → wrong delivery
  (refused, mistake counted) → correct deliveries → keeper remembers →
  win screen → restart; cursor states talk/examine/select; **zero console
  errors**.
- Determinism: `node main.ts` run twice into separate dirs — byte-identical
  outputs (diff -r clean).
- Dossier text 49,283 bytes (cap 163,840); 4 screenshots, 1280×800 JPEG,
  67–88 KiB each (cap 256 KiB); all real captures of this game's own code.
- Node logic tests: all 4 scripted shots stage correctly; full playthrough
  (wrong delivery → refusal → correct deliveries → win → restart) passes.
