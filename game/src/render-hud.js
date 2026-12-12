/* Brass, shell and moon-silver voyage instruments. */
import { drawIcon } from './render-scene.js';
import { RELIC_BY_ID } from './relics.js';

const CREAM = '#fff8e8';
const ABYSS = '#031a28';
const RELIC_ICONS = { 'pearl-compass': 'coin', 'moon-shell': 'moon', 'storm-coil': 'bolt', 'warm-kettle': 'lantern', 'red-hook': 'sword', 'driftwood-dice': 'wave', 'glass-eye': 'moon', 'kelp-purse': 'coin', 'tide-bell': 'lantern', 'coral-crown-relic': 'coral' };
function rr(ctx, x, y, w, h, r = 10) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(ctx, value, x, y, size = 16, color = CREAM, weight = 700, serif = false) {
  ctx.font = `${weight} ${size}px ${serif ? 'Georgia,Palatino,serif' : 'system-ui,sans-serif'}`; ctx.fillStyle = color; ctx.fillText(String(value), x, y);
}
function number(ctx, value, x, y, size = 44, color = '#fff') {
  ctx.font = `900 ${size}px system-ui,sans-serif`; ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = ABYSS;
  ctx.strokeText(String(value), x, y); ctx.fillStyle = color; ctx.fillText(String(value), x, y);
}
function circle(ctx, x, y, radius, fill, stroke = '#1b1410', width = 3) {
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
}

/** Full relic names share the resource ribbon without truncation. */
export function drawTopBar(ctx, run = {}, options = {}) {
  ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = 'rgba(3,26,40,.96)'; ctx.fillRect(0, 0, 1280, 57);
  ctx.strokeStyle = 'rgba(223,232,239,.28)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 56); ctx.lineTo(1280, 56); ctx.stroke();
  text(ctx, options.title || 'TIDEBINDER', 24, 35, 23, '#f3e6c8', 800, true);
  text(ctx, '♥', 222, 34, 24, '#ff7a59', 900); text(ctx, `${run.hp ?? 72}/${run.maxHp ?? 72}`, 253, 33, 20);
  drawIcon(ctx, 'coin', 372, 28, 24, '#ffc94d'); text(ctx, run.gold ?? 0, 391, 33, 20);
  drawIcon(ctx, 'deck', 465, 28, 25, '#c4e4e4'); text(ctx, run.deck?.length ?? 0, 486, 33, 20);
  const relics = (run.relics || []).slice(0, 5); const width = relics.length > 4 ? 112 : 132;
  relics.forEach((relic, index) => {
    const id = typeof relic === 'string' ? relic : relic.id; const meta = RELIC_BY_ID[id] || relic; const x = 539 + index * (width + 7);
    rr(ctx, x, 8, width, 41, 8); ctx.fillStyle = '#103b48'; ctx.fill(); ctx.strokeStyle = '#42626a'; ctx.lineWidth = 1; ctx.stroke();
    drawIcon(ctx, RELIC_ICONS[id] || 'lantern', x + 17, 28, 23, '#ffc94d');
    const words = String(meta.name || 'Sea Relic').split(' '); const split = Math.ceil(words.length / 2);
    text(ctx, words.slice(0, split).join(' '), x + 34, 24, 13, '#f3e6c8'); text(ctx, words.slice(split).join(' '), x + 34, 40, 13, '#f3e6c8');
  });
  ctx.textAlign = 'right'; text(ctx, `SEED ${run.seed ?? '—'}`, 1258, 23, 13, '#bfd8db'); text(ctx, `ROOM ${run.stats?.rooms ?? 0} / 16`, 1258, 43, 13, '#88b8c1'); ctx.restore();
}

function hpBar(ctx, enemy, x, y, width, chip = 0) {
  const pct = Math.max(0, Math.min(1, enemy.hp / Math.max(1, enemy.maxHp)));
  rr(ctx, x, y, width, 20, 7); ctx.fillStyle = '#1a1424'; ctx.fill(); ctx.save(); ctx.clip();
  if (chip) { ctx.fillStyle = '#fff8e8'; ctx.fillRect(x, y, width * Math.min(1, pct + chip), 20); }
  ctx.fillStyle = '#e5484d'; ctx.fillRect(x, y, width * pct, 20); ctx.fillStyle = '#ff9395'; ctx.fillRect(x, y, width * pct, 4); ctx.restore();
  rr(ctx, x, y, width, 20, 7); ctx.strokeStyle = '#b7bfc8'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'center'; number(ctx, `${Math.ceil(enemy.hp)} / ${enemy.maxHp}`, x + width / 2, y + 16, 16);
  if (enemy.block > 0) { circle(ctx, x, y + 10, 20, '#175581', '#99ddff', 2); drawIcon(ctx, 'shield', x, y + 10, 31, '#83caff'); number(ctx, enemy.block, x, y + 16, 18); }
}

/** Intent badges keep the enemy's next action readable at thumbnail size. */
export function drawEnemyHud(ctx, enemy = {}, cx = 850, baseline = 422, time = 0, options = {}) {
  const intent = enemy.intent || {}; const type = intent.type || 'attack'; const attack = type === 'attack';
  const color = attack ? '#ff7a59' : type === 'defend' ? '#4fb3ff' : type === 'buff' ? '#ffc94d' : '#b9a4ff';
  const badgeX = options.intentX ?? cx; const badgeY = options.intentY ?? 137; const amount = attack && intent.hits > 1 ? `${intent.amount}×${intent.hits}` : String(intent.amount || 0);
  ctx.save(); ctx.textAlign = 'left'; rr(ctx, badgeX - 82, badgeY - 35, 164, 70, 17); ctx.fillStyle = '#031a28'; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(badgeX - 9, badgeY + 35); ctx.lineTo(badgeX, badgeY + 45); ctx.lineTo(badgeX + 9, badgeY + 35); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  drawIcon(ctx, attack ? 'sword' : type === 'defend' ? 'shield' : type === 'summon' ? 'gull' : 'bolt', badgeX - 55, badgeY - 1, 35, color);
  number(ctx, amount, badgeX - 28, badgeY + 9, amount.length > 3 ? 38 : 44); text(ctx, attack ? 'STRIKE' : type === 'defend' ? 'GUARD' : type === 'buff' ? 'CHARGE' : 'BIND', badgeX - 25, badgeY + 27, 13, color);
  if (options.boss) {
    ctx.textAlign = 'center'; text(ctx, enemy.name || 'Guardian of the Drowned Moon', 640, 78, 20, '#f3e6c8', 700, true); hpBar(ctx, enemy, 340, 91, 600);
    circle(ctx, 311, 101, 7, enemy.phase >= 2 ? '#17223b' : '#ffc94d', '#ffc94d', 2); circle(ctx, 969, 101, 7, enemy.phase >= 2 ? '#ffc94d' : '#17223b', '#ffc94d', 2);
  } else {
    const hpY = options.hpY ?? baseline + 12; hpBar(ctx, enemy, cx - 95, hpY, 190, options.chip || 0);
    const statuses = Object.entries(enemy.status || {}).filter(([, value]) => value > 0).slice(0, 4); const colors = { soak: '#72dadd', weak: '#b9a4ff', attack: '#ffc94d', vulnerable: '#ff7a59' };
    statuses.forEach(([key, value], index) => {
      const statusCenter = options.statusX ?? cx; const x = statusCenter - (statuses.length - 1) * 21 + index * 42; const y = hpY + 44;
      circle(ctx, x, y, 14, '#0b2c3f', colors[key] || '#a9d6e5', 2); drawIcon(ctx, key === 'soak' ? 'wave' : key === 'attack' ? 'sword' : 'moon', x, y, 19, colors[key] || '#a9d6e5'); ctx.textAlign = 'center'; number(ctx, value, x + 13, y + 14, 14);
    });
  }
  ctx.restore();
}

function pile(ctx, x, y, count, label) {
  ctx.save();
  for (let layer = 2; layer >= 0; layer--) { const px = x + layer * 4; const py = y - layer * 4; rr(ctx, px, py, 48, 59, 6); ctx.fillStyle = '#0e3f50'; ctx.fill(); ctx.strokeStyle = '#8facb2'; ctx.lineWidth = 2; ctx.stroke(); rr(ctx, px + 6, py + 6, 36, 47, 4); ctx.strokeStyle = '#597f89'; ctx.lineWidth = 1; ctx.stroke(); }
  drawIcon(ctx, 'moon', x + 24, y + 29, 25, '#c6e3e6'); circle(ctx, x + 47, y + 51, 16, '#f3e6c8'); ctx.textAlign = 'center'; text(ctx, count, x + 47, y + 57, 20, '#1b1410', 900); text(ctx, label, x + 25, y + 79, 13, '#b9d9de'); ctx.restore();
}

/** A large tide orb, physical card piles, and the end-tide control. */
export function drawCombatHud(ctx, run = {}, time = 0) {
  const combat = run.combat || {}; const max = combat.maxEnergy || 3; const energy = combat.energy ?? max; ctx.save();
  const gradient = ctx.createRadialGradient(100, 568, 3, 118, 591, 51); gradient.addColorStop(0, '#fff0b8'); gradient.addColorStop(.45, '#eab342'); gradient.addColorStop(1, '#976018');
  circle(ctx, 118, 591, 50, gradient, '#1b1410', 5); circle(ctx, 118, 591, 45, 'rgba(0,0,0,0)', '#ffe5a2', 2);
  ctx.textAlign = 'center'; number(ctx, `${energy}/${max}`, 118, 604, 40, '#fff8e8'); text(ctx, 'TIDE', 118, 534, 16, '#f3e6c8');
  for (let index = 0; index < max; index++) circle(ctx, 118 + (index - (max - 1) / 2) * 23, 654, 8, index < energy ? '#ffc94d' : '#193b49', '#b69352', 2);
  pile(ctx, 29, 616, combat.draw?.length ?? 0, 'DRAW'); pile(ctx, 1196, 616, combat.discard?.length ?? 0, 'DISCARD');
  const endTurn = { x: 1088, y: 537, w: 170, h: 63 }; rr(ctx, endTurn.x, endTurn.y, endTurn.w, endTurn.h, 13); ctx.fillStyle = '#7e352f'; ctx.fill(); ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, endTurn.x + 5, endTurn.y + 5, endTurn.w - 10, endTurn.h - 10, 9); ctx.strokeStyle = '#ba8254'; ctx.lineWidth = 1; ctx.stroke();
  text(ctx, 'END TIDE', endTurn.x + endTurn.w / 2, endTurn.y + 30, 22, '#fff8e8', 800, true); text(ctx, 'E / ENTER', endTurn.x + endTurn.w / 2, endTurn.y + 49, 13, '#e6c39f'); ctx.restore();
  return { endTurn, piles: [{ x: 29, y: 616, w: 65, h: 80 }, { x: 1196, y: 616, w: 65, h: 80 }] };
}
