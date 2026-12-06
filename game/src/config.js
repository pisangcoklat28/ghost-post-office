// Kantor Pos Hantu — all constants: field, rules, letters, people, scenery, palette.
export const W = 1280;
export const H = 720;

export const WALK_SPEED = 420; // px/s
export const ARRIVE = 6; // px tolerance
export const WALK_Y = 600; // the walk line
export const TYPE_SPEED = 55; // chars/s, typewriter
export const BOARD_SPEED = 90; // px/s, boarding ghost drift
export const MISTAKE_WARNING = 3; // mistakes before the whispered warning
export const BEST_KEY = 'kantor-pos-hantu.best';

export const FERRY_ANCHOR = { x: 190, y: 470 };

// Inventory strip: 3 slots, 132x40, gap 8, first slot at x 440, y 674.
export const INV = { x0: 440, y: 674, w: 132, h: 40, gap: 8 };
export const slotRect = (i) => ({
  x: INV.x0 + i * (INV.w + INV.gap),
  y: INV.y,
  w: INV.w,
  h: INV.h,
});

// Restart button on the end screen.
export const RESTART = { x: 540, y: 520, w: 200, h: 56 };

// Dialogue box: below the characters' feet (feet at y 545..575).
export const DIALOG = { x: 140, y: 556, w: 1000, h: 112 };

export const LETTERS = [
  {
    id: 'boat',
    name: 'Surat Berlayar',
    short: 'Berlayar',
    seal: 'boat',
    clue: 'Untuk yang menunggu seseorang yang berlayar dan tak pernah kembali.',
    owner: 'marni',
    sealColor: '#3f6fb5',
  },
  {
    id: 'anchor',
    name: 'Surat Jangkar',
    short: 'Jangkar',
    seal: 'anchor',
    clue: 'Untuk yang kehilangan topinya di tengah badai.',
    owner: 'darma',
    sealColor: '#8e3b34',
  },
  {
    id: 'paperboat',
    name: 'Surat Perahu Kertas',
    short: 'Perahu Kertas',
    seal: 'paperboat',
    clue: 'Untuk yang tak pernah sempat berlayar.',
    owner: 'lilis',
    sealColor: '#c98f2e',
  },
];

export const PEOPLE = {
  marni: {
    id: 'marni',
    name: 'Nenek Marni',
    kind: 'ghost',
    x: 880,
    y: 545,
    stand: 800,
    halfW: 60,
    blurb: 'Menunggu di ujung dermaga.',
  },
  darma: {
    id: 'darma',
    name: 'Kapten Darma',
    kind: 'ghost',
    x: 620,
    y: 560,
    stand: 540,
    halfW: 60,
    blurb: 'Topinya hilang di tengah badai.',
  },
  lilis: {
    id: 'lilis',
    name: 'Lilis',
    kind: 'ghost',
    x: 300,
    y: 575,
    stand: 380,
    halfW: 46,
    blurb: 'Memegang perahu kertas.',
  },
  seno: {
    id: 'seno',
    name: 'Pak Tua Seno',
    kind: 'keeper',
    x: 1010,
    y: 565,
    stand: 930,
    halfW: 60,
    blurb: 'Penjaga mercusuar. Ia mengingat segalanya.',
  },
};

export const SCENERY = [
  {
    id: 'lighthouse',
    name: 'Mercusuar',
    rect: { x: 1080, y: 120, w: 150, h: 440 },
    stand: 960,
    line: 'Mercusuar tua itu sudah menyala seratus tahun. Cahayanya tidak pernah padam — bahkan untuk orang mati.',
  },
  {
    // The bell post stands in front of the ferry, so its rect is checked
    // before the ferry's (their rects overlap) — otherwise the bell could
    // never be rung.
    id: 'bell',
    name: 'Lonceng Pasang',
    rect: { x: 150, y: 420, w: 70, h: 140 },
    stand: 200,
    line: null, // bell line is built from the keeper line (see story.js)
  },
  {
    id: 'ferry',
    name: 'Feri Senja',
    rect: { x: 40, y: 440, w: 300, h: 130 },
    stand: 240,
    line: 'Feri Senja menunggu di ujung dermaga. Ia hanya berlayar bila semua surat sudah sampai.',
  },
  {
    id: 'sea',
    name: 'Laut',
    rect: { x: 0, y: 380, w: 1280, h: 100 },
    stand: 640,
    line: 'Laut malam ini tenang. Terlalu tenang untuk dermaga yang penuh orang mati.',
  },
];

export const PALETTE = {
  skyTop: '#141a33',
  skyMid: '#2a2f55',
  skyLow: '#57436b',
  seaDeep: '#122e3d',
  seaLight: '#1e4a52',
  pierWood: '#4a3423',
  pierDark: '#38271a',
  pierEdge: '#6b4c2f',
  lighthouse: '#e8dcc3',
  lighthouseBand: '#8e3b34',
  lampGlow: '#ffd98a',
  beam: 'rgba(255,217,138,0.16)',
  ghost: '#dfe9f5',
  ghostGlow: 'rgba(190,215,245,0.35)',
  rakaCoat: '#b8452f',
  rakaSkin: '#e8b98a',
  rakaCap: '#3a2c22',
  keeperCoat: '#3f6b4a',
  parchment: '#f5e6c8',
  parchmentDark: '#d9c49a',
  ink: '#2e2118',
  muted: '#8b8578',
  gold: '#f2b04c',
  panel: 'rgba(20,16,28,0.92)',
  panelEdge: '#8a6f45',
};
