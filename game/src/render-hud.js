/* TIDEBINDER's crisp, high-contrast combat and voyage controls. */
import { drawIcon } from './render-scene.js';
import { RELIC_BY_ID } from './relics.js';

const INK = '#e8f4f8';
const GLASS = 'rgba(4,31,48,.88)';
const LINE = 'rgba(194,226,233,.32)';
const RELIC_ICONS = {
  'pearl-compass': 'coin', 'moon-shell': 'moon', 'storm-coil': 'bolt', 'warm-kettle': 'lantern',
  'red-hook': 'sword', 'driftwood-dice': 'wave', 'glass-eye': 'moon', 'kelp-purse': 'coin',
  'tide-bell': 'lantern', 'coral-crown-relic': 'coral'
};
function rr(ctx, x, y, w, h, r = 12) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function panel(ctx, x, y, w, h, fill = GLASS) { ctx.fillStyle = fill; rr(ctx, x, y, w, h, 13); ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 1; ctx.stroke(); }
function text(ctx, value, x, y, size = 14, color = INK, weight = 700, family = 'system-ui,sans-serif') { ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${family}`; ctx.fillText(String(value), x, y); }
function fitText(ctx, value, x, y, maxWidth, size = 14, color = INK, weight = 700) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui,sans-serif`;
  let s = String(value); while (ctx.measureText(s).width > maxWidth && s.length > 3) s = `${s.slice(0, -2)}…`; ctx.fillText(s, x, y);
}
function intentInfo(enemy) {
  const it = enemy?.intent || {}; const type = it.type || it.kind || it.action || 'attack';
  const amount = it.amount ?? it.damage ?? it.value ?? 0; const hits = it.hits ?? it.count ?? 1;
  const label = it.label || (type === 'attack' ? 'STRIKE' : type === 'defend' || type === 'shield' ? 'GUARD' : type.toUpperCase());
  return { type, amount, hits, label };
}
function healthBar(ctx, x, y, w, hp, maxHp, color = '#ff7a59') {
  const pct = Math.max(0, Math.min(1, hp / Math.max(maxHp, 1)));
  ctx.fillStyle = 'rgba(2,20,30,.88)'; rr(ctx, x, y, w, 11, 6); ctx.fill();
  ctx.fillStyle = color; rr(ctx, x, y, Math.max(2, w * pct), 11, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.72)'; ctx.lineWidth = 1; rr(ctx, x, y, w, 11, 6); ctx.stroke();
}

/** Shared top ribbon: voyage resources, run marker, and owned relic tokens. */
export function drawTopBar(ctx, run = {}, options = {}) {
  ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const c = run.combat; panel(ctx, 17, 14, 1246, 62, 'rgba(3,26,41,.91)');
  text(ctx, options.title || 'TIDEBINDER', 36, 42, 23, '#f5f0d9', 800, 'Georgia,serif');
  text(ctx, 'THE SHATTERED SEA', 37, 60, 9, '#8bbbc4', 700);
  ctx.fillStyle = '#ff7a59'; ctx.beginPath(); ctx.arc(257, 37, 12, 0, Math.PI * 2); ctx.fill();
  text(ctx, '♥', 249, 43, 14, '#fff2db', 800);
  text(ctx, `${run.hp ?? 72}`, 276, 43, 20, '#fff', 800); text(ctx, `/ ${run.maxHp ?? 72}`, 305, 42, 13, '#9ebdc3', 700);
  if (c) { text(ctx, `HULL ${c.block ?? 0}`, 268, 60, 11, '#95dbdf', 800); }
  ctx.fillStyle = '#ffc94d'; ctx.beginPath(); ctx.arc(390, 36, 8, 0, Math.PI * 2); ctx.fill();
  text(ctx, String(run.gold ?? 0), 405, 42, 18, '#fff', 800); text(ctx, 'PEARLS', 405, 59, 9, '#9ebdc3', 800);
  panel(ctx, 473, 23, 98, 42, 'rgba(14,69,78,.7)'); drawIcon(ctx, 'deck', 490, 44, 21, '#c1e8e7');
  text(ctx, `${run.deck?.length ?? 0}`, 509, 43, 17, '#fff', 800); text(ctx, 'DECK', 509, 57, 9, '#a9cdd1', 700);
  const relics = Array.isArray(run.relics) ? run.relics : [];
  if (relics.length) {
    text(ctx, 'TIDEBREAKERS', 594, 30, 8, '#91b8c0', 800);
    relics.slice(0, 5).forEach((relic, i) => {
      const id = typeof relic === 'string' ? relic : relic.id; const meta = RELIC_BY_ID[id] || relic || { name: String(id || 'Relic'), text: '' };
      const x = 590 + i * 99; panel(ctx, x, 35, 91, 29, 'rgba(11,69,76,.78)');
      drawIcon(ctx, RELIC_ICONS[id] || 'lantern', x + 17, 49, 15, '#ffc94d');
      fitText(ctx, meta.name || 'Relic', x + 31, 53, 54, 10, '#f3e8c9', 700);
    });
  } else text(ctx, 'NO RELICS YET', 594, 52, 11, '#89aeb5', 700);
  ctx.textAlign = 'right'; text(ctx, `SEED ${run.seed ?? '—'}`, 1240, 39, 12, '#d2e9eb', 700); text(ctx, options.subtitle || 'CHART YOUR OWN TIDE', 1240, 57, 9, '#83b5bd', 700); ctx.textAlign = 'left';
  ctx.restore();
}

/** Enemy intent, health, block, and status readout aligned to the creature's center. */
export function drawEnemyHud(ctx, enemy = {}, cx = 850, baseline = 415, time = 0) {
  const it = intentInfo(enemy); const badgeY = Math.max(102, baseline - 238); const phase = Math.sin(time * 2.3 + cx) * 2.5;
  ctx.save(); ctx.translate(cx, badgeY + phase);
  const badgeColor = it.type === 'attack' ? '#8e3430' : (it.type === 'defend' || it.type === 'shield' ? '#176274' : '#6750aa');
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
  rr(ctx, -82, -34, 164, 68, 19); ctx.fillStyle = badgeColor; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#e8f4f8'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff4de'; ctx.beginPath(); ctx.arc(-51, 0, 21, 0, Math.PI * 2); ctx.fill();
  const icon = it.type === 'attack' ? 'sword' : (it.type === 'defend' || it.type === 'shield' ? 'shield' : it.type === 'summon' ? 'gull' : 'bolt');
  drawIcon(ctx, icon, -51, 1, 24, badgeColor);
  text(ctx, it.type === 'attack' && it.hits > 1 ? `${it.amount}×${it.hits}` : String(it.amount), -20, 5, 26, '#fff', 900);
  text(ctx, String(it.label).slice(0, 12), -20, 23, 9, '#f6e4d2', 800);
  ctx.restore();
  const max = enemy.maxHp || enemy.hp || 1; const boss = enemy.kind === 'boss' || String(enemy.id).includes('guardian'); const width = boss ? 218 : 176;
  healthBar(ctx, cx - width / 2, baseline + 12, width, enemy.hp ?? max, max, boss ? '#d884ff' : '#ff765c');
  ctx.textAlign = 'center'; text(ctx, `${enemy.hp ?? max} / ${max}`, cx, baseline + 43, 17, '#fff', 850); ctx.textAlign = 'left';
  if ((enemy.block || 0) > 0) {
    panel(ctx, cx + width / 2 - 54, baseline + 27, 62, 27, 'rgba(11,74,99,.92)'); drawIcon(ctx, 'shield', cx + width / 2 - 42, baseline + 40, 14, '#a5e5ff');
    text(ctx, String(enemy.block), cx + width / 2 - 31, baseline + 45, 13, '#fff', 850);
  }
  const statuses = enemy.status || {};
  if ((statuses.soak || enemy.soak || 0) > 0) {
    panel(ctx, cx - 39, baseline + 51, 78, 27, 'rgba(21,95,112,.94)'); drawIcon(ctx, 'wave', cx - 23, baseline + 64, 13, '#72e8ee');
    text(ctx, `SOAK ${statuses.soak || enemy.soak}`, cx - 11, baseline + 69, 10, '#e3fbfa', 850);
  }
  if ((statuses.attack || 0) > 0) {
    panel(ctx, cx - 113, baseline + 51, 68, 27, 'rgba(119,59,44,.94)'); drawIcon(ctx, 'bolt', cx - 99, baseline + 64, 13, '#ffc94d');
    text(ctx, `+${statuses.attack}`, cx - 86, baseline + 69, 11, '#fff1d0', 850);
  }
  if ((statuses.weak || 0) > 0) {
    panel(ctx, cx + 45, baseline + 51, 70, 27, 'rgba(79,59,119,.94)'); drawIcon(ctx, 'moon', cx + 59, baseline + 64, 13, '#d9c9ff');
    text(ctx, `WEAK ${statuses.weak}`, cx + 72, baseline + 69, 9, '#f1eaff', 850);
  }
  if ((statuses.vulnerable || 0) > 0) { text(ctx, `✦ ${statuses.vulnerable}`, cx - 42, baseline + 98, 12, '#ffc94d', 800); }
}

/** Energy, draw/discard/exhaust piles and a large, deliberate end-turn control. */
export function drawCombatHud(ctx, run = {}, time = 0) {
  const c = run.combat || {}; const max = c.maxEnergy || 3; const energy = c.energy ?? max;
  panel(ctx, 20, 435, 174, 53, 'rgba(3,31,45,.86)'); text(ctx, 'TIDE', 35, 456, 12, '#b9dfe0', 800); text(ctx, `${energy} / ${max}`, 35, 478, 19, '#f5f0d9', 850);
  for (let i = 0; i < max; i++) {
    const x = 91 + i * 31; const lit = i < energy; ctx.save(); ctx.shadowColor = lit ? '#ffc94d' : 'transparent'; ctx.shadowBlur = lit ? 16 : 0;
    const g = ctx.createRadialGradient(x - 5, 461, 2, x, 461, 13); g.addColorStop(0, lit ? '#fff5c1' : '#546d72'); g.addColorStop(1, lit ? '#eea52a' : '#193b49');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, 461, 12, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.strokeStyle = lit ? '#fff0a8' : '#54727a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, 461, 12, 0, Math.PI * 2); ctx.stroke();
  }
  const drawX = 27, discardX = 1179;
  panel(ctx, drawX, 575, 83, 89, 'rgba(3,31,45,.93)'); drawIcon(ctx, 'deck', drawX + 25, 604, 22, '#bce6e6');
  text(ctx, `DRAW ${c.draw?.length ?? 0}`, drawX + 10, 638, 11, '#e8f4f8', 800); text(ctx, `OUT ${c.exhaust?.length ?? 0}`, drawX + 10, 654, 9, '#92b9c0', 700);
  panel(ctx, discardX, 575, 84, 89, 'rgba(3,31,45,.93)'); drawIcon(ctx, 'discard', discardX + 27, 604, 22, '#bce6e6');
  text(ctx, `DISCARD ${c.discard?.length ?? 0}`, discardX + 6, 638, 9, '#e8f4f8', 800); text(ctx, `TURN ${c.turn ?? 1}`, discardX + 8, 654, 9, '#92b9c0', 700);
  const endTurn = { x: 1086, y: 480, w: 172, h: 72 }; const pulse = .94 + Math.sin(time * 2.1) * .025;
  ctx.save(); ctx.translate(endTurn.x + endTurn.w / 2, endTurn.y + endTurn.h / 2); ctx.scale(pulse, pulse); ctx.translate(-endTurn.x - endTurn.w / 2, -endTurn.y - endTurn.h / 2);
  ctx.shadowColor = '#ff9d48'; ctx.shadowBlur = 18; rr(ctx, endTurn.x, endTurn.y, endTurn.w, endTurn.h, 18); ctx.fillStyle = '#b84b3d'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2; ctx.strokeStyle = '#ffd591'; ctx.stroke(); text(ctx, 'END TIDE', endTurn.x + 20, endTurn.y + 33, 21, '#fff8e5', 900, 'Georgia,serif');
  text(ctx, 'E  ·  ENTER  ·  SPACE', endTurn.x + 20, endTurn.y + 55, 9, '#ffe4bc', 800);
  ctx.restore(); return { endTurn, piles: [{ x: drawX, y: 575, w: 83, h: 89 }, { x: discardX, y: 575, w: 84, h: 89 }] };
}
