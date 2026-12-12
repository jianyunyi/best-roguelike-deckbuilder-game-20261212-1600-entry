/* TIDEBINDER card faces and the hand fan renderer. */
import { getCard } from './cards.js';
import { drawIcon } from './render-scene.js';

const TYPE = {
  attack: { frame: '#ff7a59', ink: '#8f2e2b', label: 'STRIKE' },
  skill: { frame: '#3ecf8e', ink: '#12634f', label: 'CURRENT' },
  power: { frame: '#9b7bff', ink: '#4a3289', label: 'RITUAL' }
};
const RARITY = { common: '#607d86', uncommon: '#38b77a', rare: '#ffc94d' };
const MOTIF_ICON = {
  spear: 'sword', spiral: 'wave', riptide: 'wave', needle: 'eel', lash: 'sword', turn: 'wave',
  storm: 'bolt', swell: 'wave', backwash: 'wave', shell: 'shield', spark: 'bolt', tempest: 'bolt',
  engine: 'bolt', barnacle: 'coral', eye: 'moon', star: 'moon', light: 'lantern', loop: 'wave',
  gale: 'sail', crown: 'coral', wake: 'wave', anchor: 'anchor', coral: 'coral', lantern: 'lantern',
  kelp: 'coral', gull: 'gull', sail: 'sail', moon: 'moon'
};

function roundRect(ctx, x, y, w, h, r) {
  const q = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + q, y); ctx.arcTo(x + w, y, x + w, y + h, q);
  ctx.arcTo(x + w, y + h, x, y + h, q); ctx.arcTo(x, y + h, x, y, q); ctx.arcTo(x, y, x + w, y, q); ctx.closePath();
}
function wrap(ctx, text, x, y, max, lh, maxLines = 4) {
  const words = String(text || '').split(/\s+/); let line = ''; let n = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > max && line) { ctx.fillText(line, x, y + n * lh); line = word; n++; if (n >= maxLines - 1) break; } else line = test;
  }
  if (n < maxLines) ctx.fillText(line, x, y + n * lh);
}
function motif(ctx, card, x, y, size, time = 0) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = .16; ctx.fillStyle = TYPE[card.type]?.frame || '#3ecf8e';
  ctx.beginPath(); ctx.arc(0, 0, size * .68, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  try { drawIcon(ctx, MOTIF_ICON[card.motif] || card.motif || card.icon || 'wave', 0, 0, size * .78, TYPE[card.type]?.frame || '#3ecf8e'); } catch (_) {
    ctx.strokeStyle = TYPE[card.type]?.frame || '#3ecf8e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, size * .42, 0, Math.PI * 1.6); ctx.stroke();
  }
  ctx.restore();
}

/** Draw one readable card. The returned bounds are useful for input hit tests. */
export function drawCard(ctx, instance, x, y, w = 154, h = 210, options = {}) {
  const card = instance?.name ? instance : getCard(instance || { id: 'undertow' });
  const upgraded = Boolean(card.upgraded || String(card.name || '').endsWith(' +'));
  const kind = TYPE[card.type] || TYPE.skill; const rare = RARITY[card.rarity] || RARITY.common;
  const lift = options.hover ? 11 : (options.selected ? 18 : 0); y -= lift;
  ctx.save(); ctx.translate(x, y); ctx.rotate(options.rotation || 0);
  ctx.shadowColor = options.selected ? '#ffc94d' : 'rgba(0,0,0,.48)'; ctx.shadowBlur = options.selected ? 22 : 12; ctx.shadowOffsetY = 7;
  roundRect(ctx, 0, 0, w, h, 15); ctx.fillStyle = '#fdf6e3'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = options.selected || card.rarity === 'rare' ? 5 : 3; ctx.strokeStyle = options.selected ? '#ffc94d' : (card.rarity === 'rare' ? '#d69c2f' : kind.frame); ctx.stroke();
  ctx.fillStyle = kind.frame; roundRect(ctx, 0, 0, w, 30, 13); ctx.fill();
  ctx.fillStyle = '#fff8e8'; ctx.font = '700 10px system-ui,sans-serif'; ctx.letterSpacing = '1px'; ctx.fillText(kind.label, 13, 20);
  ctx.fillStyle = '#06283d'; ctx.beginPath(); ctx.arc(20, 42, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffc94d'; ctx.font = '800 19px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(card.cost ?? 1, 20, 49); ctx.textAlign = 'left';
  ctx.font = `800 ${w < 125 ? 15 : 17}px Georgia,serif`; ctx.fillStyle = upgraded ? '#bb7812' : '#102f3b';
  const name = card.name || 'Unknown Current'; const title = name.endsWith(' +') || !upgraded ? name : `${name} +`; wrap(ctx, title, 43, 43, w - 51, 18, 2);
  motif(ctx, card, w / 2, 91, Math.min(45, w * .3), options.time || 0);
  ctx.fillStyle = '#174452'; ctx.font = `650 ${w < 125 ? 11.4 : 12.4}px system-ui,sans-serif`; wrap(ctx, card.text || card.description || 'Bind the tide.', 12, 145, w - 24, w < 125 ? 14 : 16, 4);
  ctx.fillStyle = card.rarity === 'rare' ? '#9d6912' : '#55737a'; ctx.font = '700 10px system-ui,sans-serif'; ctx.fillText(card.rarity?.toUpperCase() || 'COMMON', 12, h - 13);
  ctx.fillStyle = rare; ctx.fillRect(w - 48, h - 17, 35, 3);
  if (options.key != null) { ctx.fillStyle = '#06283d'; roundRect(ctx, w - 25, 7, 17, 17, 5); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '700 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(String(options.key), w - 16.5, 20); ctx.textAlign = 'left'; }
  if (options.disabled) { ctx.fillStyle = 'rgba(6,40,61,.42)'; roundRect(ctx, 0, 0, w, h, 15); ctx.fill(); }
  ctx.restore(); return { x, y, w, h };
}

/** Draw the five-to-ten-card hand, retaining enough overlap for a rich fan. */
export function drawHand(ctx, run, time = 0, hoverIndex = -1) {
  const hand = run?.combat?.hand || run?.hand || []; const count = hand.length; const regions = [];
  if (!count) return regions;
  const shown = hand.slice(0, 10); const compact = count > 8; const cardW = compact ? 112 : (count > 7 ? 132 : 154); const gap = compact ? 79 : (count > 6 ? 111 : 151);
  const center = compact ? 600 : 612; const start = center - ((shown.length - 1) * gap) / 2;
  shown.forEach((inst, i) => {
    const rot = (i - (shown.length - 1) / 2) * .018; const x = start + i * gap - cardW / 2; const y = 497 + Math.abs(i - (shown.length - 1) / 2) * 5;
    const key = i === 9 ? '0' : String(i + 1); const r = drawCard(ctx, inst, x, y, cardW, 206, { hover: i === hoverIndex, selected: run.combat?.selected === i, rotation: rot, key, time, disabled: run.combat && (getCard(inst).cost > run.combat.energy) });
    regions.push({ ...r, index: i });
  });
  return regions;
}
