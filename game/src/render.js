// Kantor Pos Hantu — all drawing. Single canvas, logical 1280x720.
// Draw order: sky, sea, ferry, lighthouse, bell, pier, gulls, ghosts,
// keeper, Raka, markers, inventory, dialogue, title/end, grain, cursor.
import {
  DIALOG,
  INV,
  LETTERS,
  PALETTE,
  PEOPLE,
  RESTART,
  slotRect,
} from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { ENDING_LINE } from './story.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'system-ui, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const word of words) {
    const test = cur ? cur + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && cur) {
      lines.push(cur);
      cur = word;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawSky(ctx, s) {
  const g = ctx.createLinearGradient(0, 0, 0, 380);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 380);
  // Stars (seeded, twinkling).
  for (const st of s.stars) {
    const a = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(s.elapsed * 0.7 + st.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#e8ecff';
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Pale moon, top-left.
  const mg = ctx.createRadialGradient(120, 90, 8, 120, 90, 70);
  mg.addColorStop(0, 'rgba(232,228,208,0.35)');
  mg.addColorStop(1, 'rgba(232,228,208,0)');
  ctx.fillStyle = mg;
  ctx.fillRect(40, 10, 160, 160);
  ctx.fillStyle = '#e8e4d0';
  ctx.beginPath();
  ctx.arc(120, 90, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,175,150,0.5)';
  ctx.beginPath();
  ctx.arc(108, 80, 7, 0, Math.PI * 2);
  ctx.arc(132, 100, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, s) {
  const g = ctx.createLinearGradient(0, 380, 0, 480);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 380, 1280, 100);
  // Four drifting wave lines.
  ctx.strokeStyle = 'rgba(190,220,230,0.28)';
  ctx.lineWidth = 2;
  for (const wv of s.waves) {
    ctx.beginPath();
    const off = (wv.off + s.elapsed * wv.speed) % 1280;
    for (let x = -20; x <= 1300; x += 20) {
      const xx = ((x + off) % 1280 + 1280) % 1280;
      const yy = wv.y + Math.sin((x + s.elapsed * 20) * 0.02) * 3;
      if (x === -20) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
  }
}

function drawFerry(ctx) {
  // Moored at the left, mostly behind the pier edge.
  ctx.fillStyle = '#22303a';
  ctx.beginPath();
  ctx.moveTo(48, 470);
  ctx.lineTo(332, 470);
  ctx.lineTo(312, 540);
  ctx.lineTo(68, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#31424e';
  rr(ctx, 90, 430, 200, 44, 8);
  ctx.fill();
  // Warm cabin windows.
  ctx.fillStyle = PALETTE.lampGlow;
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(104 + i * 36, 442, 20, 18);
  }
  ctx.fillStyle = 'rgba(255,217,138,0.16)';
  ctx.fillRect(96, 436, 188, 30);
  // Mast + flag.
  ctx.strokeStyle = '#3a4a55';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(300, 430);
  ctx.lineTo(300, 396);
  ctx.stroke();
  ctx.fillStyle = PALETTE.lighthouseBand;
  ctx.beginPath();
  ctx.moveTo(300, 396);
  ctx.lineTo(326, 402);
  ctx.lineTo(300, 410);
  ctx.closePath();
  ctx.fill();
}

function drawLighthouse(ctx, s) {
  const lampX = 1155;
  const lampY = 150;
  // Rotating beam: a translucent wedge from the lamp toward the left.
  ctx.save();
  ctx.translate(lampX, lampY);
  ctx.rotate(Math.PI + s.beamAngle * 0.5);
  const bg = ctx.createLinearGradient(0, 0, 620, 0);
  bg.addColorStop(0, 'rgba(255,217,138,0.30)');
  bg.addColorStop(1, 'rgba(255,217,138,0)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(620, -70);
  ctx.lineTo(620, 70);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Tower: cream, tapering, red band.
  ctx.fillStyle = PALETTE.lighthouse;
  ctx.beginPath();
  ctx.moveTo(1122, 168);
  ctx.lineTo(1188, 168);
  ctx.lineTo(1206, 560);
  ctx.lineTo(1104, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lighthouseBand;
  ctx.beginPath();
  ctx.moveTo(1126, 300);
  ctx.lineTo(1184, 300);
  ctx.lineTo(1190, 340);
  ctx.lineTo(1120, 340);
  ctx.closePath();
  ctx.fill();
  // Lamp room + glow.
  const lg = ctx.createRadialGradient(lampX, lampY, 4, lampX, lampY, 60);
  lg.addColorStop(0, 'rgba(255,217,138,0.85)');
  lg.addColorStop(1, 'rgba(255,217,138,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(lampX - 60, lampY - 60, 120, 120);
  ctx.fillStyle = '#2c2620';
  rr(ctx, 1132, 128, 46, 34, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.lampGlow;
  rr(ctx, 1138, 134, 34, 22, 3);
  ctx.fill();
  ctx.fillStyle = '#2c2620';
  ctx.beginPath();
  ctx.moveTo(1128, 128);
  ctx.lineTo(1182, 128);
  ctx.lineTo(1155, 112);
  ctx.closePath();
  ctx.fill();
}

function drawBell(ctx, s) {
  const px = 185;
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(px, 420);
  ctx.lineTo(px, 540);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px - 34, 424);
  ctx.lineTo(px + 34, 424);
  ctx.stroke();
  const swing = Math.sin(s.elapsed * 6) * 0.28 * Math.min(1, s.bellSwing);
  ctx.save();
  ctx.translate(px, 424);
  ctx.rotate(swing);
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.moveTo(-16, 26);
  ctx.quadraticCurveTo(-18, 0, 0, -2);
  ctx.quadraticCurveTo(18, 0, 16, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6f45';
  ctx.beginPath();
  ctx.arc(0, 30, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPier(ctx) {
  ctx.fillStyle = PALETTE.pierWood;
  ctx.fillRect(0, 470, 1280, 198);
  ctx.fillStyle = PALETTE.pierEdge;
  ctx.fillRect(0, 470, 1280, 12);
  ctx.fillStyle = PALETTE.pierDark;
  for (let x = 32; x < 1280; x += 64) {
    ctx.fillRect(x, 482, 3, 186);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 660, 1280, 8);
}

function drawGulls(ctx, s) {
  ctx.strokeStyle = 'rgba(20,20,40,0.8)';
  ctx.lineWidth = 2;
  for (const g of s.gulls) {
    const x = ((g.x + s.elapsed * g.speed) % 1300 + 1300) % 1300 - 10;
    const y = g.y + Math.sin(s.elapsed * 1.3 + g.phase) * 4;
    ctx.beginPath();
    ctx.moveTo(x - 10, y);
    ctx.quadraticCurveTo(x - 4, y - 6, x, y);
    ctx.quadraticCurveTo(x + 4, y - 6, x + 10, y);
    ctx.stroke();
  }
}

function drawGhost(ctx, id, g) {
  const p = PEOPLE[id];
  const bobY = Math.sin(g.bob) * 4;
  const x = g.x;
  const y = g.y + bobY;
  const tall = id === 'lilis' ? 88 : 118;
  const wide = id === 'lilis' ? 52 : 72;
  // Glow.
  const gg = ctx.createRadialGradient(x, y - tall / 2, 8, x, y - tall / 2, 90);
  gg.addColorStop(0, PALETTE.ghostGlow);
  gg.addColorStop(1, 'rgba(190,215,245,0)');
  ctx.fillStyle = gg;
  ctx.fillRect(x - 90, y - tall - 60, 180, tall + 120);
  // Sheet body: rounded top, wavy hem.
  ctx.globalAlpha = 0.88;
  ctx.fillStyle = PALETTE.ghost;
  ctx.beginPath();
  ctx.moveTo(x - wide / 2, y);
  ctx.lineTo(x - wide / 2, y - tall + 26);
  ctx.quadraticCurveTo(x - wide / 2, y - tall, x, y - tall);
  ctx.quadraticCurveTo(x + wide / 2, y - tall, x + wide / 2, y - tall + 26);
  ctx.lineTo(x + wide / 2, y);
  const hem = 4;
  for (let i = 0; i < hem; i += 1) {
    const x0 = x + wide / 2 - (i * wide) / hem;
    const x1 = x + wide / 2 - ((i + 1) * wide) / hem;
    ctx.quadraticCurveTo((x0 + x1) / 2, y + (i % 2 === 0 ? -9 : 7), x1, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  // Eyes.
  ctx.fillStyle = '#1c2438';
  const eyeY = y - tall + 34;
  ctx.beginPath();
  ctx.arc(x - 13, eyeY, 4.5, 0, Math.PI * 2);
  ctx.arc(x + 13, eyeY, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // Distinct silhouettes.
  if (id === 'marni') {
    // Headscarf + bun.
    ctx.fillStyle = '#c9b8a3';
    ctx.beginPath();
    ctx.arc(x, y - tall - 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y - tall + 6, 26, Math.PI, 0);
    ctx.fill();
  } else if (id === 'darma') {
    // Captain's cap.
    ctx.fillStyle = '#2e3a4a';
    ctx.beginPath();
    ctx.arc(x, y - tall + 4, 24, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 26, y - tall + 2, 52, 6);
  } else {
    // Lilis holds a paper boat.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 34);
    ctx.lineTo(x, y - 52);
    ctx.lineTo(x + 16, y - 34);
    ctx.lineTo(x, y - 28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8b8578';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawKeeper(ctx, s) {
  const x = PEOPLE.seno.x;
  const y = PEOPLE.seno.y;
  // Lantern glow.
  const lg = ctx.createRadialGradient(x + 34, y - 52, 4, x + 34, y - 52, 56);
  lg.addColorStop(0, 'rgba(255,217,138,0.5)');
  lg.addColorStop(1, 'rgba(255,217,138,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(x - 22, y - 108, 112, 112);
  // Green coat, head, hat.
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(x - 24, y);
  ctx.lineTo(x - 18, y - 74);
  ctx.quadraticCurveTo(x, y - 86, x + 18, y - 74);
  ctx.lineTo(x + 24, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, y - 92, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9d9d9';
  ctx.beginPath();
  ctx.arc(x, y - 100, 14, Math.PI, 0);
  ctx.fill();
  // Lantern in hand.
  ctx.fillStyle = '#2c2620';
  rr(ctx, x + 26, y - 62, 14, 20, 3);
  ctx.fill();
  ctx.fillStyle = PALETTE.lampGlow;
  rr(ctx, x + 29, y - 58, 8, 12, 2);
  ctx.fill();
}

function drawRaka(ctx, s) {
  const r = s.raka;
  const bob = r.walking ? Math.abs(Math.sin(r.phase)) * 3 : Math.sin(s.elapsed * 1.8) * 1;
  const x = r.x;
  const y = r.y - bob;
  // Legs.
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 7;
  const legSwing = r.walking ? Math.sin(r.phase) * 7 : 0;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 34);
  ctx.lineTo(x - 4 + legSwing, y);
  ctx.moveTo(x + 4, y - 34);
  ctx.lineTo(x + 4 - legSwing, y);
  ctx.stroke();
  // Red coat.
  ctx.fillStyle = PALETTE.rakaCoat;
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 6);
  ctx.lineTo(x - 15, y - 66);
  ctx.quadraticCurveTo(x, y - 76, x + 15, y - 66);
  ctx.lineTo(x + 20, y - 6);
  ctx.closePath();
  ctx.fill();
  // Mailbag on the side.
  ctx.fillStyle = '#6b4c2f';
  rr(ctx, x + (r.facing >= 0 ? 12 : -30), y - 48, 18, 22, 3);
  ctx.fill();
  // Head + cap.
  ctx.fillStyle = PALETTE.rakaSkin;
  ctx.beginPath();
  ctx.arc(x, y - 84, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.rakaCap;
  ctx.beginPath();
  ctx.arc(x, y - 90, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 14, y - 92, 28 + 6 * r.facing, 5);
}

function drawMarker(ctx, s) {
  // Gold ✦ pulsing above each WAITING ghost — never above boarding/gone.
  for (const id of ['marni', 'darma', 'lilis']) {
    const g = s.ghosts[id];
    if (g.mode !== 'waiting') continue;
    const p = PEOPLE[id];
    const pulse = 0.6 + 0.4 * Math.sin(s.elapsed * 3 + g.bob);
    const y = p.y - 138 + Math.sin(g.bob) * 4;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', p.x, y);
    ctx.restore();
  }
}

function drawInventory(ctx, s) {
  ctx.fillStyle = '#1a1420';
  ctx.fillRect(0, 668, 1280, 52);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + SANS;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TAS SURAT', 40, 694);
  for (let i = 0; i < LETTERS.length; i += 1) {
    const letter = LETTERS[i];
    const r = slotRect(i);
    const delivered = s.delivered[letter.owner];
    ctx.fillStyle = delivered ? '#3a2f24' : PALETTE.parchment;
    rr(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    if (s.selectedLetter === letter.id) {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 3;
      rr(ctx, r.x, r.y, r.w, r.h, 6);
      ctx.stroke();
    }
    // Coloured seal dot.
    ctx.fillStyle = letter.sealColor;
    ctx.beginPath();
    ctx.arc(r.x + 16, r.y + r.h / 2, 8, 0, Math.PI * 2);
    ctx.fill();
    if (delivered) {
      // Two lines so the stamp never strikes through the short name.
      ctx.fillStyle = PALETTE.muted;
      ctx.font = '12px ' + SANS;
      ctx.textAlign = 'left';
      ctx.fillText(letter.short, r.x + 30, r.y + 14);
      ctx.fillStyle = '#a33d2e';
      ctx.font = 'bold 10px ' + SANS;
      ctx.textAlign = 'center';
      ctx.fillText('— TERKIRIM —', r.x + r.w / 2, r.y + 30);
    } else {
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '13px ' + SANS;
      ctx.textAlign = 'left';
      ctx.fillText(letter.short, r.x + 30, r.y + r.h / 2 + 1);
    }
  }
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '14px ' + SANS;
  ctx.textAlign = 'right';
  ctx.fillText(`Terkirim ${['marni', 'darma', 'lilis'].filter((id) => s.delivered[id]).length}/3`, 1240, 694);
}

function drawDialogue(ctx, s) {
  const d = s.dialogue;
  if (!d) return;
  const b = DIALOG;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 16px ' + SANS;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(d.speaker, b.x + 20, b.y + 28);
  const line = d.lines[d.index];
  const shown = line.slice(0, Math.floor(d.typed));
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '18px ' + SERIF;
  const wrapped = wrapText(ctx, shown, b.w - 40);
  wrapped.slice(0, 2).forEach((ln, i) => {
    ctx.fillText(ln, b.x + 20, b.y + 56 + i * 24);
  });
  if (d.typed >= line.length) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '13px ' + SANS;
    ctx.textAlign = 'right';
    ctx.fillText('klik untuk menutup ×', b.x + b.w - 16, b.y + b.h - 12);
  }
}

function drawTitle(ctx, s) {
  ctx.fillStyle = 'rgba(10,8,20,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '16px ' + SANS;
  ctx.fillText('— SEBUAH PETUALANGAN KLIK —', 640, 190);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'bold 64px ' + SERIF;
  ctx.fillText('KANTOR POS HANTU', 640, 270);
  ctx.font = '20px ' + SERIF;
  ctx.fillText('Tiga surat tanpa alamat. Tiga hantu tanpa kabar.', 640, 320);
  ctx.fillText('Dengarkan cerita mereka — surat itu akan menemukan pemiliknya sendiri.', 640, 348);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '22px ' + SANS;
  ctx.fillText('▶ Klik untuk memulai malam', 640, 420);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '15px ' + SANS;
  ctx.fillText('Klik: berjalan & berbicara · 1/2/3: pilih surat · Enter: lanjut dialog', 640, 470);
  if (s.best !== null) {
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '16px ' + SANS;
    ctx.fillText(`Malam terbaik: ${s.best} salah kirim`, 640, 510);
  }
}

function drawEnd(ctx, s) {
  ctx.fillStyle = 'rgba(10,8,20,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '16px ' + SANS;
  ctx.fillText('— FAJAR MENYINGSING —', 640, 170);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'bold 48px ' + SERIF;
  ctx.fillText('Semua Surat Sampai', 640, 240);
  ctx.font = '20px ' + SERIF;
  const wrapped = wrapText(ctx, ENDING_LINE, 900);
  wrapped.forEach((ln, i) => ctx.fillText(ln, 640, 300 + i * 28));
  ctx.font = '18px ' + SANS;
  const statsY = 300 + wrapped.length * 28 + 22;
  ctx.fillText(`Surat terkirim: 3/3 · Salah kirim: ${s.endStats ? s.endStats.mistakes : 0}`, 640, statsY);
  if (s.record) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 18px ' + SANS;
    ctx.fillText(`★ Malam terbaik baru: ${s.endStats.mistakes} salah kirim ★`, 640, statsY + 30);
  }
  // "Main Lagi" button.
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, RESTART.x, RESTART.y, RESTART.w, RESTART.h, 8);
  ctx.fill();
  ctx.fillStyle = '#1a1420';
  ctx.font = 'bold 20px ' + SANS;
  ctx.fillText('Main Lagi', RESTART.x + RESTART.w / 2, RESTART.y + RESTART.h / 2 + 7);
}

function drawGrain(ctx, s) {
  ctx.fillStyle = '#ffffff';
  for (const g of s.grain) {
    ctx.globalAlpha = g.a;
    ctx.fillRect(g.x, g.y, 1.4, 1.4);
  }
  ctx.globalAlpha = 1;
}

function drawCursor(ctx, input) {
  if (!input.mouse.inside) return;
  const { x, y } = input.mouse;
  const kind = input.cursor;
  ctx.save();
  ctx.translate(x, y);
  // Pointer arrow.
  ctx.fillStyle = '#f5e6c8';
  ctx.strokeStyle = '#1a1420';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 18);
  ctx.lineTo(5, 13);
  ctx.lineTo(9, 20);
  ctx.lineTo(12, 18);
  ctx.lineTo(8, 11);
  ctx.lineTo(14, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Kind glyph, drawn beside the arrow.
  ctx.translate(16, 14);
  ctx.fillStyle = PALETTE.gold;
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  if (kind === 'talk') {
    ctx.beginPath();
    ctx.arc(6, 4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2, 10);
    ctx.lineTo(0, 16);
    ctx.lineTo(7, 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a1420';
    ctx.fillRect(3, 3, 2, 2);
    ctx.fillRect(6, 3, 2, 2);
    ctx.fillRect(9, 3, 2, 2);
  } else if (kind === 'deliver') {
    ctx.fillRect(0, 0, 14, 10);
    ctx.strokeStyle = '#1a1420';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(7, 6);
    ctx.lineTo(14, 0);
    ctx.stroke();
  } else if (kind === 'examine') {
    ctx.beginPath();
    ctx.arc(5, 5, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, 9);
    ctx.lineTo(14, 14);
    ctx.stroke();
  } else if (kind === 'select') {
    ctx.strokeRect(0, 0, 12, 12);
    ctx.beginPath();
    ctx.moveTo(3, 6);
    ctx.lineTo(9, 6);
    ctx.moveTo(6, 3);
    ctx.lineTo(6, 9);
    ctx.stroke();
  } else if (kind === 'walk') {
    ctx.beginPath();
    ctx.ellipse(4, 4, 3, 5, 0.3, 0, Math.PI * 2);
    ctx.ellipse(11, 10, 3, 5, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function render(ctx, world, input) {
  const s = world.state;
  ctx.clearRect(0, 0, 1280, 720);
  drawSky(ctx, s);
  drawSea(ctx, s);
  drawFerry(ctx);
  drawLighthouse(ctx, s);
  drawBell(ctx, s);
  drawPier(ctx);
  drawGulls(ctx, s);
  for (const id of ['marni', 'darma', 'lilis']) {
    const g = s.ghosts[id];
    if (g.mode !== 'gone') drawGhost(ctx, id, g);
  }
  drawKeeper(ctx, s);
  drawRaka(ctx, s);
  drawMarker(ctx, s);
  drawInventory(ctx, s);
  drawDialogue(ctx, s);
  if (s.screen === SCREEN_TITLE) drawTitle(ctx, s);
  if (s.screen === SCREEN_END) drawEnd(ctx, s);
  drawGrain(ctx, s);
  if (input) drawCursor(ctx, input);
}
