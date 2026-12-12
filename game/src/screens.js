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

function islandPath(ctx, radius, seed) {
  const points = Array.from({ length: 11 }, (_, index) => {
    const angle = index * Math.PI * 2 / 11;
    const extent = radius * (.84 + .13 * Math.sin(index * 2.43 + seed) + .07 * Math.cos(index * 4.1 - seed));
    return [Math.cos(angle) * extent, Math.sin(angle) * extent * .78];
  });
  ctx.beginPath();
  ctx.moveTo((points[10][0] + points[0][0]) / 2, (points[10][1] + points[0][1]) / 2);
  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length];
    ctx.quadraticCurveTo(point[0], point[1], (point[0] + next[0]) / 2, (point[1] + next[1]) / 2);
  });
  ctx.closePath();
}

function chartIcon(ctx, type, x, y, size = 31, color = '#153b43') {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 32, size / 32);
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (type === 'battle') {
    for (const flip of [-1, 1]) {
      ctx.save(); ctx.rotate(flip * .68);
      ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, -8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4, -7); ctx.lineTo(-4, -17); ctx.quadraticCurveTo(0, -21, 4, -17); ctx.lineTo(4, -7); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  } else if (type === 'elite') {
    ctx.beginPath(); ctx.moveTo(-10, 11); ctx.lineTo(-13, -2); ctx.quadraticCurveTo(-15, -17, 0, -17); ctx.quadraticCurveTo(15, -17, 13, -2); ctx.lineTo(10, 11); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e2cfa4'; ctx.beginPath(); ctx.arc(-6, -3, 3, 0, Math.PI * 2); ctx.arc(6, -3, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e2cfa4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-4, 7); ctx.lineTo(-4, 12); ctx.moveTo(3, 7); ctx.lineTo(3, 12); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = 3;
    for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * 9, -10); ctx.lineTo(side * 17, -19); ctx.lineTo(side * 16, -26); ctx.moveTo(side * 16, -19); ctx.lineTo(side * 23, -19); ctx.stroke(); }
  } else if (type === 'rest') {
    ctx.beginPath(); ctx.moveTo(-9, 16); ctx.lineTo(-6, -11); ctx.lineTo(6, -11); ctx.lineTo(9, 16); ctx.closePath(); ctx.fill();
    ctx.fillRect(-9, -16, 18, 5); ctx.beginPath(); ctx.moveTo(-12, -17); ctx.lineTo(0, -25); ctx.lineTo(12, -17); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e2cfa4'; ctx.fillRect(-3, -10, 6, 7); ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-12, -9); ctx.lineTo(-21, -5); ctx.moveTo(12, -9); ctx.lineTo(21, -5); ctx.stroke();
  } else if (type === 'shop') {
    drawIcon(ctx, 'anchor', -4, 1, 30, color);
    ctx.fillStyle = '#ffc94d'; ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(12, 10, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, 5); ctx.lineTo(12, 15); ctx.stroke();
  } else if (type === 'treasure') {
    ctx.beginPath(); ctx.roundRect(-17, -8, 34, 25, 3); ctx.fill(); ctx.strokeStyle = '#e2cfa4'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-15, 1); ctx.lineTo(15, 1); ctx.moveTo(-9, -7); ctx.lineTo(-9, 15); ctx.moveTo(9, -7); ctx.lineTo(9, 15); ctx.stroke(); ctx.fillStyle = '#ffc94d'; ctx.fillRect(-3, -1, 6, 7);
  } else if (type === 'event') {
    ctx.beginPath(); ctx.moveTo(-5, -20); ctx.lineTo(5, -20); ctx.lineTo(5, -10); ctx.quadraticCurveTo(17, 0, 13, 15); ctx.quadraticCurveTo(0, 22, -13, 15); ctx.quadraticCurveTo(-17, 0, -5, -10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e2cfa4'; ctx.font = '800 24px Georgia,serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 5);
  } else drawIcon(ctx, 'moon', 0, 0, 34, color);
  ctx.restore();
}

function chartBoat(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(223,232,239,.65)'; ctx.lineWidth = 2;
  for (let index = 0; index < 3; index++) { ctx.beginPath(); ctx.moveTo(-38 - index * 7, 17 + index * 4); ctx.quadraticCurveTo(-20, 25 + index * 4, 12, 18 + index * 4); ctx.stroke(); }
  ctx.fillStyle = '#60452f'; ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-25, 10); ctx.lineTo(28, 9); ctx.lineTo(15, 24); ctx.lineTo(-13, 24); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#dfe8ef'; ctx.beginPath(); ctx.moveTo(-2, 11); ctx.lineTo(-2, -28); ctx.stroke();
  ctx.fillStyle = '#f3e6c8'; ctx.beginPath(); ctx.moveTo(-5, -26); ctx.lineTo(-23, 5); ctx.lineTo(-5, 5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff7a59'; ctx.beginPath(); ctx.moveTo(2, -23); ctx.lineTo(20, 4); ctx.lineTo(2, 4); ctx.closePath(); ctx.fill(); ctx.restore();
}

export function drawMapScreen(ctx, run, reachable, time) {
  const regions = [];
  ctx.save();
  const chart = ctx.createLinearGradient(0, 65, 0, 720); chart.addColorStop(0, '#06283d'); chart.addColorStop(1, '#031c2c');
  ctx.fillStyle = chart; ctx.fillRect(0, 65, 1280, 655);
  ctx.strokeStyle = 'rgba(243,230,200,.065)'; ctx.lineWidth = 1;
  for (let x = 22; x < 1280; x += 44) { ctx.beginPath(); ctx.moveTo(x, 65); ctx.lineTo(x, 720); ctx.stroke(); }
  for (let y = 74; y < 720; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(127,214,208,.08)'; ctx.lineWidth = 2;
  for (let index = 0; index < 6; index++) { ctx.beginPath(); ctx.moveTo(-80, 200 + index * 82); ctx.bezierCurveTo(380, 75 + index * 78, 790, 405 + index * 65, 1370, 170 + index * 79); ctx.stroke(); }
  ctx.save(); ctx.translate(1125, 572); ctx.globalAlpha = .17; ctx.strokeStyle = '#f3e6c8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 72, 0, Math.PI * 2); ctx.stroke();
  for (let index = 0; index < 8; index++) {
    ctx.save(); ctx.rotate(index * Math.PI / 4); ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(9, 0); ctx.lineTo(0, 20); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fillStyle = index % 2 ? '#0b4f5c' : '#f3e6c8'; ctx.fill(); ctx.stroke(); ctx.restore();
  }
  label(ctx, 'N', 0, -94, 19, '#f3e6c8', 'center', 'Georgia,serif'); ctx.restore();
  panel(ctx, 38, 86, 700, 66, 'rgba(3,26,40,.92)');
  label(ctx, 'THE SHATTERED SEA — ACT I', 64, 117, 29, '#f3e6c8', 'left', 'Georgia,serif');
  label(ctx, 'CHOOSE YOUR NEXT CURRENT', 46, 182, 15, '#a9cdd1', 'left');
  label(ctx, 'THE MOON WAITS BEYOND THE LAST REEF', 1238, 182, 14, '#a9cdd1', 'right');
  const location = node => ({
    x: node.type === 'boss' ? 1177 : node.x + Math.sin(node.col * 3.7 + node.row * 2.9) * 15,
    y: node.type === 'boss' ? 373 : node.y + Math.cos(node.col * 2.2 + node.row * 3.8) * 16,
  });
  const nodeById = new Map(run.map.map(node => [node.id, node]));
  for (const node of run.map) for (const id of node.next || []) {
    const next = nodeById.get(id); if (!next) continue;
    const from = location(node); const to = location(next); const pathVisited = node.visited && next.visited;
    ctx.save(); ctx.setLineDash(pathVisited ? [] : [2, 10]); ctx.lineCap = 'round'; ctx.lineWidth = pathVisited ? 4 : 3;
    ctx.strokeStyle = pathVisited ? 'rgba(255,201,77,.9)' : 'rgba(243,230,200,.32)';
    ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 - 22, to.x, to.y); ctx.stroke(); ctx.restore();
  }
  const possible = new Set(reachable || []);
  for (const node of run.map) {
    const [, , name] = roomStyle[node.type] || roomStyle.battle;
    const boss = node.type === 'boss'; const radius = boss ? 72 : 36 + ((node.col + node.row * 2) % 3) * 3;
    const current = node.id === run.currentNode; const at = location(node); const seed = node.col * 2.1 + node.row * 5.3;
    ctx.save(); ctx.translate(at.x, at.y);
    if (boss) {
      ctx.save(); ctx.beginPath(); ctx.rect(-88, -132, 176, 129); ctx.clip();
      const moon = ctx.createRadialGradient(-16, -69, 4, 0, -45, 69); moon.addColorStop(0, '#e8f4f8'); moon.addColorStop(1, '#86b9cb');
      ctx.fillStyle = moon; ctx.beginPath(); ctx.arc(0, -45, 67, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(72,122,144,.27)';
      for (const [x, y, rx, ry] of [[-20, -72, 16, 10], [23, -49, 12, 17], [-31, -28, 9, 6], [12, -91, 8, 5]]) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, -.3, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    if (possible.has(node.id) && !node.visited) {
      ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 3; ctx.globalAlpha = .7;
      ctx.beginPath(); ctx.ellipse(0, 0, radius + 10 + Math.sin(time * .002) * 3, radius * .78 + 10 + Math.sin(time * .002) * 3, -.08, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    }
    islandPath(ctx, radius + 7, seed); ctx.fillStyle = '#1f7a7a'; ctx.fill();
    ctx.strokeStyle = 'rgba(127,214,208,.4)'; ctx.lineWidth = 3; ctx.stroke();
    islandPath(ctx, radius, seed); ctx.fillStyle = boss ? '#25414b' : (node.visited || possible.has(node.id) ? '#e2cfa4' : '#b5b795'); ctx.fill(); ctx.strokeStyle = '#122e37'; ctx.lineWidth = 3; ctx.stroke();
    islandPath(ctx, radius - 5, seed); ctx.strokeStyle = boss ? '#668b91' : '#f3e6c8'; ctx.lineWidth = 1.3; ctx.stroke();
    if (boss) {
      ctx.fillStyle = '#122e37'; ctx.beginPath(); ctx.moveTo(-48, 6); ctx.lineTo(-22, -36); ctx.lineTo(-4, -10); ctx.lineTo(15, -44); ctx.lineTo(45, 6); ctx.closePath(); ctx.fill();
      chartIcon(ctx, 'boss', 0, 4, 38, '#dfe8ef');
    } else if (!current) chartIcon(ctx, node.type, 0, -2, node.type === 'elite' ? 28 : 31);
    ctx.restore();
    if (current) chartBoat(ctx, at.x, at.y - 3);
    if (!boss) label(ctx, current ? 'YOUR WAKE' : name, at.x, at.y + radius * .78 + 18, 14, node.visited ? gold : '#d5e4dd');
    else { label(ctx, 'GUARDIAN OF THE', 1175, 454, 17, '#e8f4f8', 'center', 'Georgia,serif'); label(ctx, 'DROWNED MOON', 1175, 477, 17, '#e8f4f8', 'center', 'Georgia,serif'); }
    if (possible.has(node.id) && !node.visited) {
      const left = Math.min(at.x, node.x) - radius - 9; const top = Math.min(at.y, node.y) - radius - 9;
      regions.push({ x: left, y: top, w: radius * 2 + 18 + Math.abs(at.x - node.x), h: radius * 2 + 18 + Math.abs(at.y - node.y), kind: 'node', value: node.id });
    }
  }
  panel(ctx, 42, 623, 1196, 73, 'rgba(3,26,40,.95)');
  label(ctx, 'CHART KEY', 62, 644, 13, '#a9cdd1', 'left');
  const legend = [['battle', 'Battle'], ['elite', 'Elite'], ['rest', 'Harbor'], ['shop', 'Market'], ['event', 'Omen'], ['treasure', 'Treasure'], ['boss', 'Guardian']];
  legend.forEach(([type, name], i) => {
    const x = 290 + i * 137; chartIcon(ctx, type, x, 660, type === 'elite' ? 23 : 26, '#d5e4dd');
    label(ctx, name, x + 24, 661, 14, pale, 'left');
  });
  label(ctx, 'Gold routes remember', 62, 665, 13, '#a9cdd1', 'left');
  label(ctx, 'your wake.', 62, 683, 13, '#a9cdd1', 'left');
  ctx.restore();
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
  ctx.save();
  ctx.fillStyle = 'rgba(2,24,32,.79)'; ctx.fillRect(0, 65, 1280, 655);
  const moonlight = ctx.createRadialGradient(640, 363, 10, 640, 363, 370);
  moonlight.addColorStop(0, 'rgba(169,214,229,.17)'); moonlight.addColorStop(1, 'rgba(169,214,229,0)'); ctx.fillStyle = moonlight; ctx.fillRect(245, 65, 790, 650);
  const relicChoice = run.reward?.step === 'relic';
  ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  label(ctx, relicChoice ? 'A TIDEBREAKER WASHES ASHORE' : 'BIND A NEW TIDE', 640, 106, relicChoice ? 38 : 52, '#f3e6c8', 'center', 'Georgia,serif');
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(473, 140); ctx.lineTo(807, 140); ctx.stroke();
  const rewardRelic = run.reward?.relicIds?.[0];
  const relicName = rewardRelic ? RELIC_BY_ID[rewardRelic]?.name || rewardRelic : 'Choose one current to keep';
  panel(ctx, 414, 153, 138, 40, 'rgba(27,65,72,.95)'); drawIcon(ctx, 'coin', 438, 173, 24, '#ffc94d');
  label(ctx, `+${run.reward?.gold ?? 0}`, 460, 174, 23, '#fff3ce', 'left');
  panel(ctx, 568, 153, 298, 40, 'rgba(16,49,62,.96)');
  drawIcon(ctx, rewardRelic ? 'lantern' : 'wave', 591, 173, 23, '#7fd6d0');
  label(ctx, relicName, 615, 174, 16, '#dfe8ef', 'left');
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
    regions.push(button(ctx, 'SAIL WITHOUT A RELIC', 438, 586, 404, 56, 'reward', -1, '#8fbec0'));
    ctx.restore();
    return regions;
  }
  const cards = run.reward?.cards || [];
  ctx.save(); ctx.translate(640, 390);
  for (let index = 0; index < 12; index++) {
    ctx.save(); ctx.rotate(index * Math.PI / 6 + .12); ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-24, -232); ctx.lineTo(24, -232); ctx.lineTo(12, 0); ctx.closePath();
    const ray = ctx.createLinearGradient(0, 0, 0, -232); ray.addColorStop(0, 'rgba(255,201,77,.2)'); ray.addColorStop(1, 'rgba(255,201,77,0)'); ctx.fillStyle = ray; ctx.fill(); ctx.restore();
  }
  ctx.restore();
  const centers = [340, 640, 940];
  cards.slice(0, 3).forEach((card, index) => {
    const width = index === 1 ? 276 : 260; const height = width * 1.4; const top = index === 1 ? 207 : 218; const left = centers[index] - width / 2;
    drawCard(ctx, card, left, top, width, height, { selected: index === 1, time: 0 });
    regions.push({ x: left, y: top, w: width, h: height, kind: 'reward', value: index });
  });
  ctx.globalAlpha = .8; ctx.strokeStyle = '#8fbec0'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(460, 634); ctx.lineTo(514, 634); ctx.moveTo(766, 634); ctx.lineTo(820, 634); ctx.stroke();
  label(ctx, 'SKIP  ·  KEEP YOUR COURSE', 640, 634, 18, '#dfe8ef');
  regions.push({ x: 438, y: 608, w: 404, h: 54, kind: 'reward', value: -1 });
  ctx.globalAlpha = 1; label(ctx, 'A bound tide becomes part of your deck.', 640, 681, 15, '#8caeb7');
  ctx.restore();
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
