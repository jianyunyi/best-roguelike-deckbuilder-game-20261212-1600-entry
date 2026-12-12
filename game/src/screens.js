// Title, voyage map, room choices, rewards, and end-of-run canvases.
import { drawCard } from './render-cards.js';
import { drawIcon } from './render-scene.js';
import { RELIC_BY_ID } from './relics.js';
import { getCard } from './cards.js';

const ink = '#092d3a';
const pale = '#edf7f2';
const gold = '#ffc94d';

function panel(ctx, x, y, w, h, fill = 'rgba(4,30,43,.88)') {
  ctx.fillStyle = fill; ctx.strokeStyle = 'rgba(207,239,235,.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill(); ctx.stroke();
}

function label(ctx, text, x, y, size = 18, color = pale, align = 'center', font = 'system-ui') {
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
  ctx.font = `600 ${size}px ${font}`; ctx.fillText(text, x, y);
}

function button(ctx, text, x, y, w, h, kind, value = null, accent = gold) {
  ctx.fillStyle = 'rgba(14,75,83,.92)'; ctx.strokeStyle = accent; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
  label(ctx, text, x + w / 2, y + h / 2, 19, pale);
  return { x, y, w, h, kind, value };
}

const roomStyle = {
  battle: ['⚔', '#ff866b', 'Skirmish'], elite: ['✦', '#ff866b', 'Elite'],
  event: ['?', '#9b7bff', 'Tide omen'], rest: ['⚓', '#3ecf8e', 'Harbor'],
  shop: ['◈', '#ffc94d', 'Drift-market'], treasure: ['◇', '#ffc94d', 'Wreck chest'],
  boss: ['☾', '#e8f4f8', 'Moon guardian'],
};

export function drawMapScreen(ctx, run, reachable, time) {
  const regions = [];
  ctx.fillStyle = 'rgba(2,24,37,.55)'; ctx.fillRect(0, 75, 1280, 645);
  label(ctx, 'THE SHATTERED SEA', 640, 102, 29, pale, 'center', 'Georgia,serif');
  label(ctx, 'Choose a current. The moon waits beyond the last reef.', 640, 132, 15, '#b7d9dc');
  const nodeById = new Map(run.map.map(node => [node.id, node]));
  for (const node of run.map) for (const id of node.next || []) {
    const next = nodeById.get(id); if (!next) continue;
    const pathVisited = node.visited && next.visited;
    ctx.save(); ctx.setLineDash([3, 10]); ctx.lineWidth = pathVisited ? 4 : 2;
    ctx.strokeStyle = pathVisited ? 'rgba(255,201,77,.85)' : 'rgba(151,208,213,.32)';
    ctx.beginPath(); ctx.moveTo(node.x, node.y); ctx.quadraticCurveTo((node.x + next.x) / 2, (node.y + next.y) / 2 - 16, next.x, next.y); ctx.stroke(); ctx.restore();
  }
  const possible = new Set(reachable || []);
  for (const node of run.map) {
    const [glyph, color, name] = roomStyle[node.type] || roomStyle.battle;
    const boss = node.type === 'boss'; const radius = boss ? 42 : 27;
    const current = node.id === run.currentNode;
    const pulse = current ? 1 + .09 * Math.sin(time * 3) : 1;
    ctx.save(); ctx.translate(node.x, node.y); ctx.scale(pulse, pulse);
    if (current) { ctx.shadowColor = gold; ctx.shadowBlur = 26; }
    ctx.fillStyle = node.visited ? '#124e56' : (possible.has(node.id) ? '#0e5961' : '#092f41');
    ctx.strokeStyle = node.visited ? gold : (possible.has(node.id) ? color : 'rgba(175,212,211,.34)');
    ctx.lineWidth = current ? 3 : 2; ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
    if (boss) drawIcon(ctx, 'moon', 0, 0, 40, color);
    else { ctx.fillStyle = color; ctx.font = 'bold 25px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(glyph, 0, 1); }
    ctx.restore();
    if (!boss) label(ctx, name, node.x, node.y + 42, 12, node.visited ? gold : '#c8e0dd');
    if (possible.has(node.id) && !node.visited) regions.push({ x: node.x - radius - 8, y: node.y - radius - 8, w: radius * 2 + 16, h: radius * 2 + 16, kind: 'node', value: node.id });
  }
  panel(ctx, 84, 575, 1112, 100, 'rgba(4,30,43,.94)');
  label(ctx, 'CHART KEY', 120, 600, 12, '#9bbdc1', 'left');
  const legend = [['battle', 'Battle'], ['elite', 'Elite'], ['rest', 'Harbor'], ['shop', 'Market'], ['event', 'Omen'], ['treasure', 'Treasure'], ['boss', 'Guardian']];
  legend.forEach(([type, name], i) => {
    const x = 130 + i * 151; const [glyph, color] = roomStyle[type];
    if (type === 'boss') drawIcon(ctx, 'moon', x, 639, 20, color);
    else { ctx.fillStyle = color; ctx.font = 'bold 20px system-ui'; ctx.textAlign = 'center'; ctx.fillText(glyph, x, 646); }
    label(ctx, name, x + 17, 645, 13, pale, 'left');
  });
  label(ctx, 'A route lit in gold remembers your wake.', 1154, 608, 12, '#b7d9dc', 'right');
  return regions;
}

export function drawTitleScreen(ctx, run, time) {
  const regions = [];
  ctx.fillStyle = 'rgba(1,20,33,.22)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.save(); ctx.shadowColor = '#75d8d2'; ctx.shadowBlur = 26;
  label(ctx, 'TIDEBINDER', 640, 154 + Math.sin(time * 1.2) * 3, 76, pale, 'center', 'Georgia,serif'); ctx.restore();
  label(ctx, 'THE SHATTERED SEA', 640, 211, 20, gold, 'center', 'Georgia,serif');
  label(ctx, 'A moon fell into the water. Teach the tide to rise.', 640, 248, 18, '#d2e8e7');
  const sail = button(ctx, 'SET SAIL', 467, 300, 346, 64, 'start', null, gold); regions.push(sail);
  panel(ctx, 276, 405, 728, 182, 'rgba(4,30,43,.78)');
  label(ctx, 'BIND THE ELEMENTS', 640, 440, 16, gold);
  label(ctx, 'Spend Tide to play cards. Read the intent before each strike.', 640, 474, 17);
  label(ctx, 'Hull catches blows • Soak adds 4 to your next attack • Surges return as Tide', 640, 507, 15, '#b7d9dc');
  label(ctx, 'Chart five shifting reefs. Gather relics. Lift the Drowned Moon.', 640, 541, 16);
  label(ctx, `VOYAGE SEED  ${run.seed}`, 640, 626, 14, '#a6c9cb');
  return regions;
}

export function drawRewardScreen(ctx, run) {
  const regions = [];
  ctx.fillStyle = 'rgba(3,24,36,.58)'; ctx.fillRect(0, 90, 1280, 630);
  panel(ctx, 98, 106, 1084, 80, 'rgba(4,30,43,.92)');
  const relicChoice = run.reward?.step === 'relic';
  label(ctx, relicChoice ? 'A TIDEBREAKER WASHES ASHORE' : 'THE CURRENT TURNS', 640, 133, 27, pale, 'center', 'Georgia,serif');
  label(ctx, relicChoice ? 'Choose one relic to carry into the next tide.' : `Choose a card to bind • +${run.reward?.gold ?? 0} pearls`, 640, 163, 16, gold);
  if (relicChoice) {
    const relicIds = run.reward?.relicIds || [];
    const icons = ['coin', 'moon', 'bolt'];
    relicIds.slice(0, 3).forEach((id, index) => {
      const x = 238 + index * 300; const relic = RELIC_BY_ID[id];
      panel(ctx, x, 244, 224, 248, 'rgba(7,47,62,.96)');
      drawIcon(ctx, icons[index % icons.length], x + 112, 303, 66, gold);
      label(ctx, relic?.name || id, x + 112, 371, 20, gold);
      label(ctx, relic?.text || 'A moon-touched keepsake.', x + 112, 422, 14, pale);
      regions.push({ x, y: 244, w: 224, h: 248, kind: 'reward', value: index });
    });
    regions.push(button(ctx, 'SAIL WITHOUT A RELIC', 438, 566, 404, 56, 'reward', -1, '#8fbec0'));
    return regions;
  }
  const cards = run.reward?.cards || [];
  const xs = [236, 532, 828];
  cards.slice(0, 3).forEach((card, index) => {
    drawCard(ctx, card, xs[index], 222, 216, 302, { key: '', time: 0 });
    regions.push({ x: xs[index], y: 222, w: 216, h: 302, kind: 'reward', value: index });
  });
  regions.push(button(ctx, 'SKIP  ·  KEEP YOUR COURSE', 438, 566, 404, 56, 'reward', -1, '#8fbec0'));
  return regions;
}

function heading(ctx, title, subtitle) {
  panel(ctx, 260, 135, 760, 116, 'rgba(4,30,43,.93)');
  label(ctx, title, 640, 174, 30, pale, 'center', 'Georgia,serif');
  label(ctx, subtitle, 640, 215, 16, '#c4dedc');
}

export function drawRestScreen(ctx, run) {
  heading(ctx, 'A QUIET HARBOR', 'The sea gives you one safe hour. Choose how to spend it.');
  const regions = [button(ctx, `MEND HULL  ·  +${Math.min(22, run.maxHp - run.hp)} HP`, 312, 330, 290, 96, 'restHeal', null, '#3ecf8e'), button(ctx, 'ETCH AN UPGRADE  ·  +', 678, 330, 290, 96, 'restUpgrade', null, gold)];
  label(ctx, 'Every card remembers the hand that shaped it.', 640, 492, 16, '#b7d9dc');
  return regions;
}

export function drawUpgradeScreen(ctx, run) {
  heading(ctx, 'ETCH A CARD', 'Choose one card. Its stronger tide will stay with you.');
  const regions = [];
  const cards = run.deck.slice(0, 7);
  cards.forEach((card, index) => {
    const col = index % 4; const row = Math.floor(index / 4); const x = 144 + col * 254; const y = 275 + row * 174;
    const data = getCard(card);
    panel(ctx, x, y, 230, 144, 'rgba(4,30,43,.88)');
    label(ctx, data.name, x + 115, y + 38, 19, card.upgraded ? gold : pale);
    label(ctx, `${data.cost} Tide  ·  ${data.type.toUpperCase()}`, x + 115, y + 70, 13, '#a9ced0');
    label(ctx, data.text, x + 115, y + 101, 13, pale);
    regions.push({ x, y, w: 230, h: 144, kind: 'upgrade', value: index });
  });
  return regions;
}

export function drawEventScreen(ctx, run) {
  const event = run.event || { title: 'THE GLASS TIDE', text: 'A bright current whispers beneath the wreck.', choices: [{ label: 'Trade 8 pearls for a card', effect: 'card' }, { label: 'Take 9 damage to gain a relic', effect: 'relic' }, { label: 'Sail on', effect: 'leave' }] };
  heading(ctx, event.title, event.text);
  const regions = [];
  (event.choices || []).forEach((choice, index) => {
    const y = 302 + index * 92;
    panel(ctx, 300, y, 680, 66, 'rgba(4,30,43,.92)');
    label(ctx, `${index + 1}   ${choice.label}`, 640, y + 33, 18, pale);
    regions.push({ x: 300, y, w: 680, h: 66, kind: 'event', value: index });
  });
  return regions;
}

export function drawShopScreen(ctx, run) {
  heading(ctx, 'DRIFT-MARKET', 'Wreckage washes ashore with every moonfall.');
  const regions = [];
  const goods = [...(run.shop?.cards || []).slice(0, 3).map((item, index) => ({ kind: 'card', item: item.card, index, title: getCard(item.card).name, cost: item.price })), ...(run.shop?.relics || []).slice(0, 2).map((item, index) => ({ kind: 'relic', item, index, title: RELIC_BY_ID[item.id]?.name || item.id, cost: item.price }))];
  goods.forEach((good, index) => {
    const x = 115 + index * 211;
    panel(ctx, x, 292, 190, 176, 'rgba(4,30,43,.92)');
    drawIcon(ctx, good.kind === 'card' ? getCard(good.item).motif : (RELIC_BY_ID[good.item.id]?.icon || 'moon'), x + 95, 335, 42, gold);
    label(ctx, good.title, x + 95, 390, 16, pale);
    label(ctx, `${good.cost} pearls`, x + 95, 427, 14, gold);
    regions.push({ x, y: 292, w: 190, h: 176, kind: 'buy', value: { kind: good.kind, index: good.index } });
  });
  regions.push(button(ctx, 'PATCH THE HULL  ·  20 PEARLS', 184, 520, 300, 60, 'buyHeal', null, '#3ecf8e'));
  regions.push(button(ctx, 'REMOVE A CARD  ·  35 PEARLS', 496, 520, 300, 60, 'buyRemove', null, '#9b7bff'));
  regions.push(button(ctx, 'LEAVE MARKET', 808, 520, 286, 60, 'leave', null, '#8fbec0'));
  return regions;
}

export function drawTreasureScreen(ctx, run) {
  heading(ctx, 'A WRECK FULL OF MOONLIGHT', 'One relic, still warm with the tide that swallowed it.');
  const relic = run.reward?.relicIds?.[0];
  panel(ctx, 430, 318, 420, 168, 'rgba(4,30,43,.92)');
  drawIcon(ctx, 'lantern', 640, 365, 50, gold);
  label(ctx, typeof relic === 'string' ? relic : 'Pearl Lantern', 640, 426, 22, gold);
  label(ctx, 'The deep gives. The deep remembers.', 640, 459, 15, '#c4dedc');
  return [button(ctx, 'CLAIM & SAIL', 490, 536, 300, 60, 'claim', null, gold)];
}

export function drawEndScreen(ctx, run, time) {
  const won = run.screen === 'victory'; const regions = [];
  ctx.fillStyle = won ? 'rgba(9,55,65,.42)' : 'rgba(8,12,26,.64)'; ctx.fillRect(0, 0, 1280, 720);
  label(ctx, won ? 'THE MOON RISES' : 'LOST TO THE TIDE', 640, 183, 54, won ? gold : pale, 'center', 'Georgia,serif');
  label(ctx, won ? 'Silver pours back across the shattered sea.' : 'The sea keeps what it takes. Another voyage can begin.', 640, 244, 19, pale);
  panel(ctx, 258, 286, 764, 292, 'rgba(4,30,43,.9)');
  const stats = run.stats || {};
  const elapsed = Math.max(0, Math.floor(((run.finishedAt || Date.now()) - (run.startedAt || Date.now())) / 1000));
  const duration = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`;
  label(ctx, `Turns sailed   ${stats.turns || 0}`, 454, 335, 17, pale, 'left');
  label(ctx, `Cards bound   ${stats.cardsPlayed || 0}`, 454, 376, 17, pale, 'left');
  label(ctx, `Damage dealt   ${stats.damageDealt || 0}`, 454, 417, 17, pale, 'left');
  label(ctx, `Time at sea   ${duration}`, 454, 458, 17, pale, 'left');
  label(ctx, `Pearls   ${run.gold || 0}`, 454, 499, 17, gold, 'left');
  label(ctx, 'FINAL DECK', 704, 328, 13, '#a8d3d4', 'left');
  const deckNames = (run.deck || []).map(instance => getCard(instance).name);
  const lines = [];
  let lineText = '';
  for (const name of deckNames.slice(0, 15)) {
    const next = lineText ? `${lineText} · ${name}` : name;
    if (ctx.measureText) {
      ctx.font = '600 13px system-ui';
      if (ctx.measureText(next).width > 283 && lineText) { lines.push(lineText); lineText = name; } else lineText = next;
    }
  }
  if (lineText) lines.push(lineText);
  if (deckNames.length > 15) lines.push(`+ ${deckNames.length - 15} more cards`);
  lines.slice(0, 7).forEach((line, index) => label(ctx, line, 704, 356 + index * 27, 13, pale, 'left'));
  regions.push(button(ctx, 'SAIL AGAIN', 490, 603, 300, 58, 'restart', null, gold));
  return regions;
}

export function drawHelp(ctx) {
  panel(ctx, 365, 174, 550, 394, 'rgba(4,24,37,.97)');
  label(ctx, 'SAILOR’S FIELD NOTES', 640, 214, 27, gold, 'center', 'Georgia,serif');
  const lines = ['1–0  Play a card     Tab / arrows  Change target', 'Enter / E / Space  End turn     Esc  Pause / close', 'D  View your deck     H  Field notes     M  Mute', '', 'Soak: your next attack deals +4 damage, then clears.', 'Hull blocks incoming damage and washes away each turn.', 'Surge returns as extra Tide when your next turn begins.', 'Choose a room connected to your current node.'];
  lines.forEach((line, i) => label(ctx, line, 640, 260 + i * 34, line ? 15 : 10, pale));
}

export function drawDeck(ctx, run) {
  panel(ctx, 180, 96, 920, 548, 'rgba(4,24,37,.97)');
  label(ctx, `YOUR DECK  ·  ${run.deck.length} CARDS`, 640, 133, 26, gold, 'center', 'Georgia,serif');
  const regions = [];
  run.deck.slice(0, 15).forEach((instance, index) => {
    const col = index % 5; const row = Math.floor(index / 5); const x = 220 + col * 170; const y = 170 + row * 145;
    const data = getCard(instance);
    panel(ctx, x, y, 150, 118, 'rgba(12,65,73,.9)');
    label(ctx, data.name, x + 75, y + 34, 16, instance.upgraded ? gold : pale);
    label(ctx, `${data.cost} Tide · ${data.type}`, x + 75, y + 64, 12, '#b9d9d8');
    label(ctx, data.text, x + 75, y + 91, 11, pale);
  });
  label(ctx, 'Click D or press Esc to return', 640, 611, 13, '#a9c9cb');
  return regions;
}

export function drawPause(ctx) {
  panel(ctx, 470, 248, 340, 204, 'rgba(4,24,37,.96)');
  label(ctx, 'VOYAGE PAUSED', 640, 294, 27, gold, 'center', 'Georgia,serif');
  label(ctx, 'Escape to return to the sea', 640, 350, 16);
  label(ctx, 'H  Field notes     M  Sound', 640, 390, 14, '#b7d9dc');
}
