// TIDEBINDER boot, canvas loop, room choreography, and accessible input state.
import { createRun, enterNode, leaveRoom, resolveReward, restHeal, upgradeCard, buyItem, chooseEvent } from './run.js';
import { startCombat, playCard, endTurn } from './combat.js';
import { getCard, card } from './cards.js';
import { reachableNodes } from './map-gen.js';
import { W, H } from './config.js';
import { drawSea, drawBoat, drawCreature, drawIcon } from './render-scene.js';
import { drawTopBar, drawCombatHud, drawEnemyHud } from './render-hud.js';
import { drawCard, drawHand } from './render-cards.js';
import { createParticles, addBurst, updateParticles, drawParticles } from './particles.js';
import { AudioSea } from './audio.js';
import { attachInput, hitRegion } from './input.js';
import { drawMapScreen, drawTitleScreen, drawRewardScreen, drawRestScreen, drawUpgradeScreen, drawEventScreen, drawShopScreen, drawTreasureScreen, drawEndScreen, drawHelp, drawDeck, drawPause } from './screens.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d', { alpha: false });
const params = new URLSearchParams(location.search);
const requestedSeed = params.get('seed') || '2408';
const shot = params.get('shot');
const run = createRun(requestedSeed);
if (!shot) run.screen = 'title';
const ui = { started: false, paused: false, help: false, deck: false, upgrading: false, hover: -1, pointer: { x: -1000, y: -1000 }, regions: [], handRegions: [], enemyRegions: [], target: 0, best: null };
const particles = createParticles();
const sounds = new AudioSea();
const floaters = [];
const enemyVisuals = [];
const cardFlights = [];
const shots = shot ? new Set(['cover', 'map', 'reward', 'boss']) : null;
const keyNames = i => i === 9 ? '0' : String(i + 1);
let logicalTime = 0;
let frameTime = performance.now();
let pixelRatio = Math.max(1, Math.min(2, window.devicePixelRatio || 1));

function resizeCanvas() {
  pixelRatio = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  canvas.width = Math.round(W * pixelRatio); canvas.height = Math.round(H * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function readBest() {
  try { const raw = localStorage.getItem('tidebinder-best'); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
function saveBest() {
  if (!['victory', 'defeat'].includes(run.screen)) return;
  try {
    const candidate = { won: run.screen === 'victory', damage: run.stats.damageDealt, cards: run.stats.cardsPlayed, seed: run.seed };
    const previous = readBest();
    if (!previous || (candidate.won && !previous.won) || (candidate.won === previous.won && candidate.damage > previous.damage)) localStorage.setItem('tidebinder-best', JSON.stringify(candidate));
  } catch {}
}

function stageVoyage() {
  if (!shots?.has(shot)) return;
  ui.started = true;
  const known = run.map.find(node => node.id === 'n2-1');
  if (shot === 'map') {
    run.screen = 'map'; run.currentNode = known?.id || null;
    const traveled = new Set(['n0-1', 'n1-1', 'n2-1']);
    run.map.forEach(node => { node.visited = traveled.has(node.id); });
    run.hp = 57; run.gold = 128; run.relics = ['pearl-compass', 'red-hook', 'glass-eye', 'kelp-purse'];
    run.deck.push(card('undertow', true), card('storm-prick'));
  }
  if (shot === 'reward') {
    run.screen = 'reward'; run.currentNode = known?.id || null; run.hp = 49; run.gold = 126;
    run.relics = ['pearl-compass', 'red-hook', 'storm-coil', 'warm-kettle'];
    run.reward = { cards: [card('wavecrash'), card('lighthouse'), card('drowned-star')], gold: 21, relicIds: [], step: 'card' };
  }
  if (shot === 'cover' || shot === 'boss') {
    run.currentNode = shot === 'boss' ? 'boss' : known?.id || null;
    if (shot === 'boss') {
      run.map.find(node => node.id === 'boss').visited = true;
      run.screen = 'combat'; run.hp = 37; run.relics = ['pearl-compass', 'red-hook', 'glass-eye', 'storm-coil'];
      startCombat(run, ['moon-guardian']);
      const c = run.combat; const guardian = c.enemies[0]; guardian.hp = 74; guardian.phase = 2;
      guardian.intent = { type: 'attack', amount: 18, hits: 2, label: 'Eclipse twinfall' };
      c.block = 14; c.energy = 2; c.maxEnergy = 3; c.turn = 6;
      c.hand = ['moon-anchor', 'salt-spear', 'lighthouse', 'storm-prick', 'gale-command'].map(id => card(id));
      c.powers = ['energy', 'thorns', 'moon-anchor']; c.fx = [];
    } else {
      run.screen = 'combat'; run.hp = 54; run.gold = 121;
      run.relics = ['pearl-compass', 'red-hook', 'glass-eye', 'kelp-purse'];
      startCombat(run, ['eel', 'storm-herald']);
      const c = run.combat;
      c.enemies[0].hp = 16; c.enemies[0].status.soak = 1;
      c.enemies[0].intent = { type: 'attack', amount: 14, hits: 1, label: 'Moonlit lunge' };
      c.enemies[1].hp = 63; c.enemies[1].intent = { type: 'buff', amount: 3, hits: 1, label: 'Charge storm' };
      c.block = 7; c.energy = 2; c.maxEnergy = 3; c.turn = 4;
      c.hand = ['salt-spear', 'reef-guard', 'lantern-glow', 'moonlit-jab', 'brightwake'].map(id => card(id));
      c.fx = [];
      addBurst(particles, 762, 331, '#72e8ee', 20, 112);
      floaters.push({ x: 766, y: 302, text: '−9', color: '#fff0c9', born: 0, life: 999 });
    }
  }
}
stageVoyage();
ui.best = readBest();

function centersFor(count) {
  if (count <= 1) return [870];
  if (count === 2) return [765, 1030];
  if (count === 3) return [660, 900, 1130];
  return [590, 795, 1000, 1160].slice(0, count);
}

function consumeFeedback() {
  const combat = run.combat;
  if (!combat?.fx?.length) return;
  for (const event of combat.fx) {
    if (event.type === 'damage' || event.type === 'soak') {
      const index = Math.max(0, event.target || 0); const center = centersFor(combat.enemies.length)[index] || 870;
      addBurst(particles, center, 333, event.type === 'soak' ? '#72e8ee' : '#ff9a73', event.type === 'soak' ? 12 : 19, combat.turn * 17 + index);
      if (event.type === 'damage') {
        const enemy = combat.enemies[index];
        if (enemy) enemyVisuals[index] = { fromHp: Math.min(enemy.maxHp, enemy.hp + event.amount), hp: enemy.hp, born: logicalTime };
        floaters.push({ x: center + 18, y: 307, text: `−${event.amount}`, color: '#fff3dd', born: logicalTime, life: 1.08 });
      }
      sounds.play(event.type === 'soak' ? 'lightning' : 'hit');
    } else if (event.type === 'player-hit') {
      addBurst(particles, 218, 394, '#ff7a59', 15, combat.turn * 19); floaters.push({ x: 190, y: 345, text: `−${event.amount}`, color: '#ffab8e', born: logicalTime, life: 1.05 }); sounds.play('hit');
    } else if (event.type === 'block') { addBurst(particles, 226, 405, '#3ecf8e', 12, combat.turn * 31); sounds.play('block'); }
    else if (event.type === 'play') sounds.play('card');
    else if (event.type === 'draw' || event.type === 'cycle') sounds.play('draw');
    else if (event.type === 'victory') sounds.play('win');
    else if (event.type === 'kill') addBurst(particles, centersFor(combat.enemies.length)[Math.max(0, event.target || 0)] || 870, 350, '#ffc94d', 22, combat.turn);
  }
  combat.fx.length = 0;
}

function mutate(action) {
  const before = run.screen;
  action();
  consumeFeedback();
  if (run.screen === 'victory' || run.screen === 'defeat') saveBest();
  if (before !== run.screen) { ui.upgrading = false; ui.target = 0; }
}

function hoveredRegion(x, y) {
  for (let i = ui.handRegions.length - 1; i >= 0; i--) {
    const r = ui.handRegions[i]; if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { ...r, kind: 'card' };
  }
  for (let i = ui.enemyRegions.length - 1; i >= 0; i--) {
    const r = ui.enemyRegions[i]; if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
  }
  return hitRegion(ui.regions, x, y);
}

function playAt(index, target = 0) {
  const combat = run.combat; if (!combat || index < 0 || index >= combat.hand.length) return;
  const data = getCard(combat.hand[index]); if (data.cost > combat.energy) return;
  const valid = combat.enemies.filter(enemy => enemy.hp > 0);
  const chosenTarget = Math.max(0, valid.length ? Math.min(target, combat.enemies.length - 1) : 0);
  const origin = ui.handRegions[index];
  if (origin) {
    const center = centersFor(combat.enemies.length)[chosenTarget] || 870;
    cardFlights.push({ instance: { ...combat.hand[index] }, fromX: origin.x + origin.w / 2, fromY: origin.y + origin.h / 2, toX: data.type === 'attack' ? center : 206, toY: data.type === 'attack' ? 320 : 395, born: logicalTime, life: .24 });
  }
  mutate(() => playCard(run, index, chosenTarget));
  if (run.combat) run.combat.selected = -1;
  ui.target = 0;
}

function targeted(index) {
  const d = getCard(run.combat.hand[index]);
  return d.type === 'attack' && !d.all || d.target === 'enemy';
}

function handleClick(x, y, dragged = false, start = null) {
  sounds.unlock();
  const region = hoveredRegion(x, y);
  if (ui.help || ui.paused || ui.deck) { ui.help = false; ui.paused = false; ui.deck = false; return; }
  if (run.screen === 'title') { if (region?.kind === 'start' || y > 275) { ui.started = true; run.screen = 'map'; } return; }
  if (run.screen === 'combat') {
    if (region?.kind === 'endTurn') { mutate(() => endTurn(run)); return; }
    if (dragged && start) {
      const source = ui.handRegions.find(item => start.x >= item.x && start.x <= item.x + item.w && start.y >= item.y && start.y <= item.y + item.h);
      if (source && !targeted(source.index) && y < start.y - 34) { playAt(source.index); return; }
    }
    if (region?.kind === 'card') {
      const index = region.index; const combat = run.combat;
      if (combat.selected === index) {
        if (targeted(index)) { ui.target = (ui.target + 1) % Math.max(1, combat.enemies.filter(enemy => enemy.hp > 0).length); }
        else playAt(index);
      } else { combat.selected = index; if (targeted(index)) ui.target = 0; }
      return;
    }
    if (region?.kind === 'enemy') {
      const combat = run.combat; const selected = combat.selected;
      if (selected >= 0 && targeted(selected)) playAt(selected, region.value);
      else ui.target = region.value;
      return;
    }
    return;
  }
  if (run.screen === 'map' && region?.kind === 'node') { mutate(() => enterNode(run, region.value)); return; }
  if (run.screen === 'reward' && region?.kind === 'reward') {
    if (run.reward.step === 'relic') mutate(() => resolveReward(run, -1, region.value));
    else mutate(() => resolveReward(run, region.value)); return;
  }
  if (run.screen === 'reward') { if (region?.kind === 'reward') mutate(() => resolveReward(run, region.value)); return; }
  if (run.screen === 'rest') {
    if (region?.kind === 'restHeal') mutate(() => restHeal(run));
    else if (region?.kind === 'restUpgrade') ui.upgrading = true;
    else if (ui.upgrading && region?.kind === 'upgrade') mutate(() => upgradeCard(run, region.value));
    return;
  }
  if (run.screen === 'event' && region?.kind === 'event') { mutate(() => chooseEvent(run, region.value)); return; }
  if (run.screen === 'shop') {
    if (region?.kind === 'buy') mutate(() => buyItem(run, region.value.kind, region.value.index));
    else if (region?.kind === 'buyHeal') mutate(() => buyItem(run, 'heal', 0));
    else if (region?.kind === 'buyRemove') mutate(() => buyItem(run, 'remove', 0));
    else if (region?.kind === 'leave') mutate(() => leaveRoom(run));
    return;
  }
  if (run.screen === 'treasure') { if (region?.kind === 'claim') mutate(() => resolveReward(run, -1, 0)); return; }
  if (run.screen === 'victory' || run.screen === 'defeat') { if (region?.kind === 'restart') { location.href = `?seed=${Date.now().toString(36)}`; } }
}

function handleKey(key, event) {
  sounds.unlock();
  const k = key.toLowerCase();
  if (k === 'm') { sounds.toggleMute(); return; }
  if (k === 'h') { ui.help = !ui.help; ui.paused = false; return; }
  if (k === 'escape') { if (ui.help || ui.deck) { ui.help = false; ui.deck = false; } else ui.paused = !ui.paused; return; }
  if (k === 'd') { ui.deck = !ui.deck; ui.help = false; return; }
  if (ui.help || ui.deck || ui.paused) return;
  if (run.screen === 'title' && (k === 'enter' || k === ' ')) { ui.started = true; run.screen = 'map'; return; }
  if (run.screen === 'combat') {
    const c = run.combat;
    if (k === 'tab' || k === 'arrowright' || k === 'arrowdown') { ui.target = (ui.target + 1) % Math.max(1, c.enemies.filter(enemy => enemy.hp > 0).length); return; }
    if (k === 'arrowleft' || k === 'arrowup') { ui.target = (ui.target + Math.max(1, c.enemies.filter(enemy => enemy.hp > 0).length) - 1) % Math.max(1, c.enemies.filter(enemy => enemy.hp > 0).length); return; }
    if (k === 'enter' && c.selected >= 0 && targeted(c.selected)) { playAt(c.selected, ui.target); return; }
    const index = k === '0' ? 9 : Number(k) - 1;
    if (index >= 0 && index < c.hand.length) {
      if (targeted(index)) { c.selected = index; ui.target = Math.min(ui.target, Math.max(0, c.enemies.length - 1)); }
      else playAt(index);
      return;
    }
    if (k === 'enter' || k === ' ' || k === 'e') mutate(() => endTurn(run));
  }
}

attachInput(canvas, {
  pointer: event => {
    ui.pointer = { x: event.x, y: event.y };
    if (event.kind === 'click' || event.kind === 'drag') handleClick(event.x, event.y, event.kind === 'drag', event.start);
  },
  key: handleKey,
}, () => ({ hand: ui.handRegions, buttons: ui.regions }));

function drawCombat(time) {
  const combat = run.combat;
  drawTopBar(ctx, run, { subtitle: `ROOM ${run.stats.rooms}  ·  TURN ${combat.turn}` });
  const centers = centersFor(combat.enemies.length); ui.enemyRegions = [];
  combat.enemies.forEach((enemy, index) => {
    if (enemy.hp <= 0) return;
    const visual = enemyVisuals[index]; const age = visual ? Math.max(0, logicalTime - visual.born) : 99;
    const shake = Math.max(0, 1 - age / .28); const center = (centers[index] || 1120) + (shake ? Math.sin(age * 91) * 8 * shake : 0); const baseline = 422;
    const scale = enemy.kind === 'boss' ? 1.22 : enemy.kind === 'elite' ? 1.08 : (combat.enemies.length > 2 ? .78 : .92);
    if (shake) {
      ctx.save(); ctx.globalAlpha = shake * .25; ctx.fillStyle = '#ffc94d'; ctx.beginPath(); ctx.ellipse(center, baseline - 82, enemy.kind === 'boss' ? 150 : 110, 92, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    drawCreature(ctx, enemy, center, baseline, scale, time);
    const hpBlend = Math.max(0, 1 - age / .34); const shownEnemy = visual && hpBlend ? { ...enemy, hp: enemy.hp + (visual.fromHp - enemy.hp) * hpBlend } : enemy;
    drawEnemyHud(ctx, shownEnemy, center, baseline, time);
    ui.enemyRegions.push({ x: center - 107, y: 218, w: 214, h: 260, kind: 'enemy', value: index });
    if (combat.selected >= 0 && targeted(combat.selected) && ui.target === index) {
      ctx.strokeStyle = 'rgba(255,201,77,.86)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(center, baseline - 73, 116, 130, 0, 0, Math.PI * 2); ctx.stroke();
    }
  });
  drawBoat(ctx, time, { block: combat.block });
  const moonGuardian = combat.enemies.find(e => e.kind === 'boss');
  if (moonGuardian) {
    ctx.fillStyle = 'rgba(11,17,52,.84)'; ctx.strokeStyle = '#d5b7ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(430, 89, 420, 36, 12); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#f3e5ff'; ctx.font = '800 14px system-ui'; ctx.fillText(moonGuardian.phase >= 2 ? 'PHASE II  ·  THE ECLIPSE WAKES' : 'PHASE I  ·  THE MOON STIRS BELOW', 640, 113); ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = 'rgba(4,31,46,.66)'; ctx.beginPath(); ctx.roundRect(410, 91, 460, 29, 10); ctx.fill();
    const threat = combat.enemies.find(enemy => enemy.hp > 0)?.intent;
    ctx.fillStyle = '#e1f2ee'; ctx.font = '600 13px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(threat?.type === 'attack' ? `Read the wake  ·  brace for ${threat.amount}${threat.hits > 1 ? ` × ${threat.hits}` : ''}` : 'Their intent shifts. Your next card sets the current.', 640, 111); ctx.textAlign = 'left';
  }
  const hud = drawCombatHud(ctx, run, time);
  const liveHand = combat.hand;
  ui.handRegions = drawHand(ctx, run, time, ui.hover);
  ui.regions = [{ ...hud.endTurn, kind: 'endTurn' }];
  ui.hover = ui.handRegions.findIndex(r => ui.pointer.x >= r.x && ui.pointer.x <= r.x + r.w && ui.pointer.y >= r.y && ui.pointer.y <= r.y + r.h);
  if (liveHand.length && ui.hover >= 0 && ui.hover < liveHand.length) {
    // The hovered face is redrawn above its neighbors for an intentional, clean lift.
    const r = ui.handRegions[ui.hover];
    if (run.combat?.hand?.[ui.hover]) drawCard(ctx, run.combat.hand[ui.hover], r.x, r.y, r.w, r.h, { hover: true, selected: run.combat.selected === ui.hover, key: keyNames(ui.hover), time });
  }
  for (let i = cardFlights.length - 1; i >= 0; i--) {
    const flight = cardFlights[i]; const progress = Math.max(0, Math.min(1, (logicalTime - flight.born) / flight.life));
    if (progress >= 1) { cardFlights.splice(i, 1); continue; }
    const eased = progress * progress * (3 - 2 * progress); const x = flight.fromX + (flight.toX - flight.fromX) * eased - 39;
    const y = flight.fromY + (flight.toY - flight.fromY) * eased - 52 - Math.sin(progress * Math.PI) * 46;
    drawCard(ctx, flight.instance, x, y, 78, 104, { time, rotation: (flight.toX - flight.fromX) * .00045 * (1 - progress) });
  }
}

function drawPowers() {
  const powers = run.combat?.powers || []; if (!powers.length) return;
  ctx.fillStyle = 'rgba(4,31,46,.92)'; ctx.beginPath(); ctx.roundRect(432, 442, 390, 43, 11); ctx.fill();
  ctx.strokeStyle = 'rgba(212,195,255,.62)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = '#e8d8ff'; ctx.font = '800 9px system-ui'; ctx.fillText('BOUND POWERS', 444, 456);
  powers.slice(0, 3).forEach((power, i) => {
    const names = { energy: 'Storm Engine', thorns: 'Barnacle Heart', 'moon-anchor': 'Moon Anchor', draw: 'Tide Sense', 'first-attack': 'Coral Crown' };
    const x = 444 + i * 122;
    const icons = { energy: 'bolt', thorns: 'coral', 'moon-anchor': 'anchor', draw: 'moon', 'first-attack': 'coral' };
    drawIcon(ctx, icons[power] || 'wave', x + 7, 472, 13, '#c8b3ff');
    ctx.fillStyle = '#ffc94d'; ctx.font = '800 11px system-ui'; ctx.fillText(names[power] || power, x + 19, 476, 94);
  });
}

function render(time, dt) {
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  const guardian = run.combat?.enemies?.find(enemy => enemy.kind === 'boss');
  const boss = shot === 'boss' || Boolean(guardian);
  drawSea(ctx, time, { boss, phaseTwo: Boolean(guardian && guardian.phase >= 2), menu: run.screen === 'title' });
  ui.regions = []; ui.handRegions = []; ui.enemyRegions = [];
  if (run.screen === 'title') {
    drawBoat(ctx, time);
    ui.regions = drawTitleScreen(ctx, run, time);
  } else if (run.screen === 'combat') {
    drawCombat(time);
    drawPowers();
  } else {
    if (run.screen !== 'map') drawBoat(ctx, time, { block: 0 });
    drawTopBar(ctx, run, { subtitle: run.screen === 'map' ? 'THE ROAD AHEAD' : `ROOM ${run.stats.rooms}  ·  ${run.screen.toUpperCase()}` });
    if (run.screen === 'map') ui.regions = drawMapScreen(ctx, run, reachableNodes(run).map(node => node.id), time);
    else if (run.screen === 'reward') ui.regions = drawRewardScreen(ctx, run);
    else if (run.screen === 'rest') ui.regions = ui.upgrading ? drawUpgradeScreen(ctx, run) : drawRestScreen(ctx, run);
    else if (run.screen === 'event') ui.regions = drawEventScreen(ctx, run);
    else if (run.screen === 'shop') ui.regions = drawShopScreen(ctx, run);
    else if (run.screen === 'treasure') ui.regions = drawTreasureScreen(ctx, run);
    else if (run.screen === 'victory' || run.screen === 'defeat') ui.regions = drawEndScreen(ctx, run, time);
  }
  if (run.screen === 'combat' && run.combat?.fx?.length) consumeFeedback();
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i]; const age = logicalTime - f.born;
    if (f.life !== 999 && age > f.life) { floaters.splice(i, 1); continue; }
    const rise = f.life === 999 ? 0 : age * 33; const alpha = f.life === 999 ? 1 : Math.max(0, 1 - age / f.life);
    ctx.save(); ctx.globalAlpha = alpha; ctx.textAlign = 'center'; ctx.font = '900 42px Georgia,serif'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(5,25,37,.92)'; ctx.strokeText(f.text, f.x, f.y - rise); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y - rise); ctx.restore();
  }
  if (shot === 'cover') {
    ctx.save(); ctx.translate(762, 333); ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6; const inner = i % 2 ? 17 : 22; const outer = i % 2 ? 34 : 43;
      ctx.beginPath(); ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
      ctx.strokeStyle = i % 2 ? '#72e8ee' : '#ffc94d'; ctx.lineWidth = i % 3 ? 3 : 5; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,242,181,.95)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
  updateParticles(particles, shot ? 0 : dt); drawParticles(ctx, particles);
  if (ui.deck) drawDeck(ctx, run);
  if (ui.help) drawHelp(ctx);
  if (ui.paused) drawPause(ctx);
  if (run.screen === 'combat' && ui.hover >= 0) {
    const region = ui.handRegions[ui.hover];
    canvas.style.cursor = region ? 'pointer' : 'default';
  } else canvas.style.cursor = hitRegion(ui.regions, ui.pointer.x, ui.pointer.y) ? 'pointer' : 'default';
}

function tick(now) {
  const dt = Math.min(.05, (now - frameTime) / 1000); frameTime = now;
  if (!shot) logicalTime += dt;
  const time = shot ? 2400 : now;
  render(time, dt);
  requestAnimationFrame(tick);
}

Object.defineProperty(window, '__tidebinder', { configurable: false, value: {
  get ready() { return true; },
  snapshot() { return { screen: run.screen, hp: run.hp, maxHp: run.maxHp, gold: run.gold, seed: run.seed, currentNode: run.currentNode, map: run.map.map(node => ({ id: node.id, col: node.col, row: node.row, x: node.x, y: node.y, type: node.type, next: [...node.next], visited: node.visited })), reachable: reachableNodes(run).map(node => node.id), rooms: run.stats.rooms, energy: run.combat?.energy ?? null, hand: run.combat?.hand?.map(item => ({ ...item, type: getCard(item).type, cost: getCard(item).cost })) || [], selected: run.combat?.selected ?? -1, enemies: run.combat?.enemies?.map(enemy => ({ id: enemy.id, hp: enemy.hp, intent: { ...enemy.intent } })) || [], cardsPlayed: run.stats.cardsPlayed, turns: run.stats.turns }; },
} });
requestAnimationFrame(tick);
