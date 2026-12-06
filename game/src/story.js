// Kantor Pos Hantu — all dialogue, in Indonesian. Data only; the rules that
// pick a line live in world.js.

export const OPENING_LINE =
  'Malam ini dermaga penuh dengan yang menunggu. Tiga surat tanpa alamat. Tiga hantu tanpa kabar. — Pak Tua Seno';

export const ENDING_LINE =
  'Feri Senja berlayar membawa mereka pulang. Dan untuk pertama kalinya dalam seratus tahun, mercusuar menyala emas.';

export const KEEPER_NAME = 'Pak Tua Seno';

// First talk — each ghost's intro carries its clue.
export const INTROS = {
  marni:
    'Kau tukang pos malam ini? Aku menunggu kabar dari cucuku. Ia berlayar dua puluh tahun lalu, dan tak pernah kembali.',
  darma:
    'Sst! Kau lihat topi kapten di sekitar sini? Badai tahun lalu merenggutnya — dan suratku pasti ikut bersamanya.',
  lilis:
    'Kak, aku mau berlayar. Tapi feri tidak mau membawaku sebelum suratku datang. Suratku... perahu kertasnya belum sampai.',
};

// Second talk — the clue sharpened.
export const CLUES = {
  marni:
    'Surat cucuku pasti berbau angin laut dan rindu. Ia selalu menulis "untuk yang menunggu di ujung dermaga".',
  darma:
    'Suratku berat, Nak. Seperti jangkar. Dan baunya... badai. Kalau kau pegang surat yang berat dan berbau badai, itu punyaku.',
  lilis:
    'Suratku ringan sekali. Ringan seperti perahu kertas. Dan di perangkonya... ada gambar perahu kertas kecil.',
};

// Correct delivery.
export const THANKS = {
  marni:
    'Cucuku... akhirnya. Dua puluh tahun aku menunggu kabar ini. Terima kasih, Nak. Terima kasih.',
  darma:
    'Topiku! Maksudku — suratku! Ha! Akhirnya ada yang ingat kapten tua ini. Kau tukang pos yang baik.',
  lilis:
    'Ini... untukku? Aku boleh naik feri sekarang? Aku boleh berlayar, sungguhan?',
};

// Talked to again after delivery.
export const AFTER = {
  marni:
    'Aku sudah tidak sabar naik feri. Kau lihat? Ombak pun seperti tersenyum malam ini.',
  darma:
    'Jangan khawatir soal topi itu lagi. Surat ini lebih berharga dari seribu topi.',
  lilis:
    'Aku sudah lipat perahu kertas baru. Yang ini tidak akan tenggelam, kataku pada laut.',
};

// Wrong letter -> ghost. Each refusal names the sense of the letter held,
// never the answer outright. Key: `${letterId}->${ghostId}`.
export const REFUSALS = {
  'boat->marni': 'Bukan... suratku berbau angin laut dan rindu, bukan garam dan jangkar.',
  'anchor->marni': 'Surat ini berat, seperti jangkar. Bukan untukku — tanyakan pada yang kehilangan topinya.',
  'paperboat->marni': 'Perahu kertas... manis sekali. Tapi aku menunggu perahu yang sungguhan.',
  'boat->darma': 'Berlayar dan tak kembali? Itu urusan orang yang menunggu, bukan orang yang pergi.',
  'anchor->darma': 'Hmm, jangkar... Bukan suratku. Suratku pasti tentang topi yang hilang itu.',
  'paperboat->darma': 'Perahu kertas tidak tahan badai, Nak. Bukan untuk kapten sepertiku.',
  'boat->lilis': 'Aku tidak menunggu siapa-siapa... aku menunggu giliranku berlayar.',
  'anchor->lilis': 'Jangkar itu berat. Aku cuma bawa perahu kertas, lihat.',
  'paperboat->lilis': 'Eh? Bukan... suratku tidak berbau kertas baru. Suratku berbau... tunggu, aku lupa.',
};

// Appended as a second dialogue line when mistakes reach 3.
export const WARNING_LINE =
  'Para hantu saling berpandangan. "Mungkin tukang pos ini perlu lebih banyak mendengarkan," bisik mereka.';

// The keeper's line is a function of the whole night.
export function keeperLine(delivered, mistakes, talkedBefore) {
  if (delivered >= 3) {
    return 'Semua surat sudah sampai. Lihat — mercusuar menyala emas. Kau sudah menyelesaikan malammu, Nak.';
  }
  if (!talkedBefore) {
    return 'Selamat datang di Kantor Pos Hantu. Tiga surat kehilangan alamatnya malam ini. Tiga hantu menunggu di dermaga. Bacalah suratnya, dengarkan cerita mereka — surat itu akan menemukan pemiliknya sendiri.';
  }
  if (mistakes > 0 && delivered === 0) {
    return 'Jangan buru-buru, Nak. Surat yang salah alamat hanya membuat hantu bersedih. Dengarkan dulu cerita mereka, baru serahkan.';
  }
  if (delivered === 1) {
    return 'Satu surat sudah sampai. Dua lagi. Kau bekerja dengan baik — hantu-hantu itu jarang tersenyum seperti malam ini.';
  }
  if (delivered === 2) {
    return 'Dua sudah sampai. Satu lagi, dan feri bisa berlayar. Mercusuar sudah mulai hangat, kau merasakannya?';
  }
  return 'Tiga hantu, tiga surat. Semuanya menunggu di dermaga. Kalau kau ragu, tanyakan pada mereka — mereka ingat suratnya masing-masing.';
}

export const BELL_PREFIX = 'Deng! Suara lonceng bergema di atas air. ';

// Second line when reading a letter (first line is the letter's clue).
export const LETTER_SECOND_LINE =
  'Pemilik surat ini pasti ada di antara para hantu. Dengarkan cerita mereka.';
