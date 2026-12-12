/* Original engraved card faces and the Tidebinder's overlapping hand fan. */
import { getCard } from './cards.js';

const TAU = Math.PI * 2;
const INK = '#1b1410';
const TYPE = {
  attack: { frame: '#e8603f', ink: '#c2421f', dark: '#542e35', label: 'STRIKE' },
  skill: { frame: '#3fa66a', ink: '#226548', dark: '#143f43', label: 'CURRENT' },
  power: { frame: '#8a6cf0', ink: '#6045a4', dark: '#2e2656', label: 'RITUAL' }
};

function roundRect(ctx, x, y, w, h, r = 12) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function polygon(ctx, points, fill, stroke = INK, width = 2) {
  ctx.beginPath(); ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
function ellipse(ctx, x, y, rx, ry, fill, stroke = null, width = 2) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
function stroke(ctx, color, width, draw) {
  ctx.beginPath(); draw(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
function star(ctx, x, y, outer, inner, points, color) {
  polygon(ctx, Array.from({ length: points * 2 }, (_, i) => {
    const angle = i * Math.PI / points - Math.PI / 2; const radius = i % 2 ? inner : outer;
    return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
  }), color);
}

/** Each picture is an original, filled silhouette with a small surrounding sea scene. */
function drawArt(ctx, card, height, kind) {
  ctx.save(); roundRect(ctx, 16, 57, 168, height, 6); ctx.clip();
  const sky = ctx.createLinearGradient(0, 57, 0, 57 + height);
  sky.addColorStop(0, kind.dark); sky.addColorStop(.55, '#123d4a'); sky.addColorStop(1, '#061f32');
  ctx.fillStyle = sky; ctx.fillRect(16, 57, 168, height);
  ctx.translate(16, 57); ctx.scale(1, height / 104);
  ctx.globalAlpha = .26;
  for (let i = 0; i < 5; i++) polygon(ctx, [[84, 44], [10 + i * 37, -8], [29 + i * 37, -8]], kind.frame, null);
  ctx.globalAlpha = .6;
  for (let i = 0; i < 3; i++) stroke(ctx, '#83babf', 1.2, () => {
    ctx.moveTo(-8, 76 + i * 13); ctx.bezierCurveTo(34, 53 + i * 13, 74, 101 + i * 6, 180, 68 + i * 13);
  });
  ctx.globalAlpha = 1;
  const motif = card.motif || 'wave'; const pale = '#f3e6c8'; const accent = kind.frame;
  if (['spear', 'lash', 'needle'].includes(motif)) {
    stroke(ctx, INK, 11, () => { ctx.moveTo(36, 89); ctx.lineTo(118, 28); });
    stroke(ctx, '#c78a43', 6, () => { ctx.moveTo(36, 89); ctx.lineTo(118, 28); });
    polygon(ctx, motif === 'needle' ? [[83, 35], [146, 10], [111, 60], [108, 35]] : [[85, 35], [148, 9], [125, 64], [110, 42]], accent);
    stroke(ctx, pale, 3, () => { ctx.moveTo(111, 35); ctx.lineTo(141, 15); });
    stroke(ctx, pale, 4, () => { ctx.moveTo(51, 51); ctx.bezierCurveTo(43, 6, 112, 2, 145, 31); });
  } else if (['wave', 'spiral', 'riptide', 'turn', 'swell', 'backwash', 'loop', 'wake'].includes(motif)) {
    ctx.beginPath(); ctx.moveTo(7, 90); ctx.bezierCurveTo(24, 76, 29, 18, 83, 14);
    ctx.bezierCurveTo(136, 9, 151, 59, 110, 67); ctx.bezierCurveTo(128, 36, 83, 25, 78, 55);
    ctx.bezierCurveTo(70, 83, 113, 90, 163, 76); ctx.lineTo(167, 108); ctx.lineTo(7, 108); ctx.closePath();
    ctx.fillStyle = accent; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    stroke(ctx, pale, 5, () => { ctx.moveTo(20, 84); ctx.bezierCurveTo(42, 66, 43, 22, 84, 21); ctx.bezierCurveTo(115, 17, 138, 41, 119, 53); });
    stroke(ctx, '#a9d6e5', 2, () => { ctx.moveTo(91, 84); ctx.bezierCurveTo(108, 94, 140, 87, 157, 81); });
  } else if (motif === 'coral' || motif === 'shell') {
    ctx.beginPath(); ctx.moveTo(84, 94); ctx.bezierCurveTo(25, 74, 20, 22, 84, 9);
    ctx.bezierCurveTo(148, 22, 143, 74, 84, 94); ctx.closePath(); ctx.fillStyle = '#327d70'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    for (let i = -2; i <= 2; i++) stroke(ctx, i === 0 ? pale : '#96d5aa', i === 0 ? 5 : 3, () => {
      ctx.moveTo(84, 84); ctx.quadraticCurveTo(84 + i * 19, 49, 84 + i * 18, 24 + Math.abs(i) * 4);
    });
    polygon(ctx, [[77, 48], [84, 40], [91, 48], [84, 58]], '#ffc94d');
  } else if (motif === 'kelp') {
    for (let i = -1; i <= 1; i++) {
      stroke(ctx, INK, 15, () => { ctx.moveTo(82 + i * 27, 104); ctx.bezierCurveTo(122 + i * 20, 54, 34 + i * 20, 60, 88 + i * 27, 5); });
      stroke(ctx, i === 0 ? '#9bd5a3' : accent, 10, () => { ctx.moveTo(82 + i * 27, 104); ctx.bezierCurveTo(122 + i * 20, 54, 34 + i * 20, 60, 88 + i * 27, 5); });
    }
    ellipse(ctx, 84, 56, 23, 13, '#3fa66a', INK, 3); ellipse(ctx, 84, 56, 12, 6, '#103c43');
  } else if (motif === 'lantern' || motif === 'light') {
    const tower = motif === 'light';
    if (tower) {
      polygon(ctx, [[54, 96], [67, 37], [100, 37], [114, 96]], pale);
      polygon(ctx, [[60, 65], [106, 65], [109, 78], [57, 78]], accent);
      polygon(ctx, [[48, 96], [121, 96], [130, 105], [38, 105]], '#46756d');
    }
    polygon(ctx, [[63, tower ? 21 : 31], [105, tower ? 21 : 31], [111, tower ? 40 : 79], [57, tower ? 40 : 79]], '#ffc94d');
    polygon(ctx, [[56, tower ? 20 : 30], [84, tower ? 7 : 15], [112, tower ? 20 : 30]], '#db7251');
    stroke(ctx, '#fff4c3', 5, () => { ctx.moveTo(76, tower ? 27 : 40); ctx.lineTo(76, tower ? 34 : 69); });
    stroke(ctx, INK, 3, () => { ctx.moveTo(84, tower ? 22 : 32); ctx.lineTo(84, tower ? 39 : 78); });
    if (!tower) {
      stroke(ctx, '#dba43f', 5, () => { ctx.moveTo(57, 83); ctx.lineTo(111, 83); });
      stroke(ctx, '#dba43f', 4, () => { ctx.arc(84, 15, 11, Math.PI, TAU); });
    }
    polygon(ctx, [[60, 44], [2, 18], [2, 69]], 'rgba(255,216,124,.21)', null);
    polygon(ctx, [[109, 44], [167, 18], [167, 69]], 'rgba(255,216,124,.21)', null);
  } else if (motif === 'anchor') {
    stroke(ctx, INK, 14, () => { ctx.moveTo(84, 27); ctx.lineTo(84, 85); ctx.moveTo(52, 43); ctx.lineTo(116, 43); ctx.moveTo(39, 62); ctx.quadraticCurveTo(48, 88, 84, 91); ctx.quadraticCurveTo(121, 88, 130, 62); });
    stroke(ctx, card.type === 'power' ? '#c3b2ff' : '#a9d6e5', 8, () => { ctx.moveTo(84, 27); ctx.lineTo(84, 85); ctx.moveTo(52, 43); ctx.lineTo(116, 43); ctx.moveTo(39, 62); ctx.quadraticCurveTo(48, 88, 84, 91); ctx.quadraticCurveTo(121, 88, 130, 62); });
    ellipse(ctx, 84, 17, 12, 12, '#102f45', '#d7c9ff', 6);
    polygon(ctx, [[28, 69], [38, 49], [52, 69]], '#a9d6e5'); polygon(ctx, [[116, 69], [130, 49], [140, 69]], '#a9d6e5');
    stroke(ctx, '#ffc94d', 2, () => { ctx.moveTo(82, 32); ctx.lineTo(82, 78); });
  } else if (motif === 'gull' || motif === 'gale' || motif === 'sail') {
    if (motif === 'sail') {
      polygon(ctx, [[34, 85], [88, 8], [88, 85]], pale); polygon(ctx, [[95, 23], [140, 85], [95, 85]], accent);
      stroke(ctx, '#e8ba66', 4, () => { ctx.moveTo(90, 7); ctx.lineTo(90, 100); });
      stroke(ctx, '#1b5057', 2, () => { ctx.moveTo(80, 34); ctx.lineTo(48, 78); });
    } else {
      polygon(ctx, [[10, 32], [42, 38], [78, 61], [92, 55], [130, 22], [160, 17], [124, 61], [91, 79], [74, 76], [39, 54]], pale);
      polygon(ctx, [[85, 65], [111, 64], [96, 72]], '#ffc94d'); ellipse(ctx, 89, 63, 3, 3, INK);
      stroke(ctx, accent, 4, () => { ctx.moveTo(29, 84); ctx.bezierCurveTo(61, 106, 111, 99, 144, 75); });
    }
  } else if (motif === 'moon' || motif === 'eye') {
    if (motif === 'moon') {
      ctx.beginPath(); ctx.arc(83, 51, 40, -.9, 2.3); ctx.bezierCurveTo(109, 77, 120, 36, 108, 20); ctx.closePath(); ctx.fillStyle = pale; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      polygon(ctx, [[61, 91], [120, 23], [114, 64], [76, 85]], accent);
      stroke(ctx, pale, 2, () => { ctx.moveTo(78, 80); ctx.lineTo(112, 36); });
    } else {
      ctx.beginPath(); ctx.moveTo(18, 52); ctx.quadraticCurveTo(84, -15, 150, 52); ctx.quadraticCurveTo(84, 117, 18, 52); ctx.fillStyle = '#cab8f5'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      ellipse(ctx, 84, 52, 28, 29, accent, INK, 3); ellipse(ctx, 84, 52, 9, 23, '#10253b'); ellipse(ctx, 76, 40, 6, 6, pale);
    }
  } else if (['star', 'storm', 'spark', 'tempest', 'engine'].includes(motif)) {
    if (motif === 'engine') {
      star(ctx, 84, 52, 45, 33, 12, '#9583ba'); ellipse(ctx, 84, 52, 27, 27, '#1c3049', '#f3d58a', 4);
    } else star(ctx, 84, 52, 48, 19, motif === 'star' ? 8 : 6, motif === 'star' ? '#ffd486' : '#8a6cf0');
    polygon(ctx, [[92, 10], [62, 56], [83, 53], [72, 94], [111, 43], [89, 46]], '#fff0b8');
    if (motif === 'tempest') {
      stroke(ctx, pale, 3, () => { ctx.moveTo(20, 67); ctx.bezierCurveTo(10, 21, 53, 9, 64, 15); ctx.moveTo(108, 91); ctx.bezierCurveTo(153, 95, 163, 48, 146, 30); });
    }
  } else if (motif === 'crown' || motif === 'barnacle') {
    if (motif === 'crown') {
      polygon(ctx, [[30, 35], [62, 53], [84, 15], [109, 53], [142, 35], [125, 88], [44, 88]], '#c67772');
      polygon(ctx, [[44, 73], [125, 73], [125, 88], [44, 88]], '#e5b75e');
      ellipse(ctx, 84, 68, 9, 11, '#b9a4ff', INK, 2);
    } else {
      ctx.beginPath(); ctx.moveTo(84, 94); ctx.bezierCurveTo(6, 49, 47, -6, 84, 29); ctx.bezierCurveTo(126, -7, 163, 50, 84, 94); ctx.fillStyle = '#b46b79'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      for (const [x, y, r] of [[58, 44, 12], [105, 43, 14], [85, 69, 13]]) { ellipse(ctx, x, y, r, r, '#dbc1bd', INK, 2); ellipse(ctx, x, y, r * .43, r * .43, '#443d59'); }
    }
  }
  for (const [x, y, r] of [[23, 20, 2.5], [146, 83, 3.5], [138, 16, 2]]) ellipse(ctx, x, y, r, r, '#f3e6c8');
  stroke(ctx, 'rgba(243,230,200,.75)', 2, () => { ctx.moveTo(10, 96); ctx.quadraticCurveTo(25, 87, 39, 96); ctx.moveTo(123, 96); ctx.quadraticCurveTo(140, 87, 159, 96); });
  ctx.restore(); roundRect(ctx, 16, 57, 168, height, 6); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
}

function ruleLines(ctx, text, kind) {
  const words = String(text || 'Bind the tide.').split(/\s+/); const lines = [[]];
  const style = word => /^[-+]?\d/.test(word) ? { font: '800 17px system-ui,sans-serif', color: kind.ink } : /^(damage|Hull|Soak\w*|Surge|Anchor|Draw|draw|Lightning|energy|recoil|attack)/.test(word) ? { font: '800 15px system-ui,sans-serif', color: kind.ink } : { font: '500 15px system-ui,sans-serif', color: '#2a1e14' };
  let width = 0;
  for (const word of words) {
    const token = { text: word, ...style(word) }; ctx.font = token.font; token.width = ctx.measureText(word).width;
    if (width + token.width > 164 && lines[lines.length - 1].length) { lines.push([]); width = 0; }
    lines[lines.length - 1].push(token); width += token.width + 4;
  }
  return lines;
}
function rules(ctx, lines, top, bottom) {
  const lineHeight = Math.min(19, (bottom - top) / Math.max(1, lines.length - 1));
  const first = top + Math.max(0, (bottom - top - (lines.length - 1) * lineHeight) / 2);
  for (let i = 0; i < lines.length; i++) {
    const row = lines[i]; const total = row.reduce((sum, token) => sum + token.width, 0) + (row.length - 1) * 4; let x = 100 - total / 2;
    for (const token of row) { ctx.font = token.font; ctx.fillStyle = token.color; ctx.fillText(token.text, x, first + i * lineHeight); x += token.width + 4; }
  }
}

/** 200×280 master artwork scales consistently in the hand, shop, and rewards. */
export function drawCard(ctx, instance, x, y, w = 180, h = 252, options = {}) {
  const card = instance?.name ? instance : getCard(instance || { id: 'undertow' });
  const kind = TYPE[card.type] || TYPE.skill; const rare = card.rarity === 'rare';
  const rotation = options.rotation || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rotation); ctx.scale(w / 200, h / 280);
  ctx.shadowColor = options.hover || options.selected ? '#ffc94d' : '#000a'; ctx.shadowBlur = options.hover || options.selected ? 19 : 11; ctx.shadowOffsetY = 5;
  roundRect(ctx, 0, 0, 200, 280, 14); ctx.fillStyle = INK; ctx.fill(); ctx.shadowColor = 'transparent';
  roundRect(ctx, 3, 3, 194, 274, 12); ctx.fillStyle = rare ? '#ffc94d' : kind.frame; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  const paper = ctx.createRadialGradient(89, 119, 24, 102, 149, 167); paper.addColorStop(0, '#f3e6c8'); paper.addColorStop(1, '#e2cfa4');
  roundRect(ctx, 11, 11, 178, 258, 7); ctx.fillStyle = paper; ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = '#fff8e880'; ctx.stroke();
  for (const [cx, cy, angle] of [[13, 13, 0], [187, 13, Math.PI / 2], [187, 267, Math.PI], [13, 267, -Math.PI / 2]]) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
    stroke(ctx, kind.ink, 1.3, () => { ctx.moveTo(0, 16); ctx.bezierCurveTo(14, 16, 14, 1, 5, 1); ctx.bezierCurveTo(-1, 1, 0, 9, 5, 8); ctx.moveTo(15, 0); ctx.lineTo(15, 6); }); ctx.restore();
  }
  polygon(ctx, [[43, 13], [188, 13], [184, 31], [188, 48], [43, 48]], kind.frame);
  const title = card.name || 'Unknown Current'; let titleSize = 18;
  while (titleSize > 13) { ctx.font = `700 ${titleSize}px Georgia,Palatino,serif`; if (ctx.measureText(title).width <= 131) break; titleSize -= .5; }
  ctx.textAlign = 'center'; ctx.lineWidth = 2; ctx.strokeStyle = '#1b141099'; ctx.strokeText(title, 117, 36); ctx.fillStyle = '#fff8e8'; ctx.fillText(title, 117, 36); ctx.textAlign = 'left';
  const lines = ruleLines(ctx, card.text || card.description, kind); const artHeight = lines.length === 1 ? 142 : lines.length === 2 ? 123 : lines.length === 3 ? 104 : 94;
  drawArt(ctx, card, artHeight, kind);
  const pillY = 57 + artHeight + 9; roundRect(ctx, 60, pillY, 80, 18, 9); ctx.fillStyle = '#2a1e14'; ctx.fill();
  ctx.textAlign = 'center'; ctx.font = '800 11px system-ui,sans-serif'; ctx.fillStyle = '#fff8e8'; ctx.fillText(kind.label, 100, pillY + 13); ctx.textAlign = 'left';
  rules(ctx, lines, pillY + 38, 250);
  if (rare) {
    ctx.save(); roundRect(ctx, 12, 12, 176, 256, 7); ctx.clip();
    const sheen = ctx.createLinearGradient(30, 0, 118, 36); sheen.addColorStop(0, '#fff8e800'); sheen.addColorStop(.47, '#fff8e800'); sheen.addColorStop(.5, '#fff8e82a'); sheen.addColorStop(.72, '#fff8e80b'); sheen.addColorStop(1, '#fff8e800');
    ctx.fillStyle = sheen; ctx.fillRect(0, 0, 200, 280); ctx.restore();
    roundRect(ctx, 8, 8, 184, 264, 9); ctx.strokeStyle = '#fff0b866'; ctx.lineWidth = 2; ctx.stroke();
  }
  if (card.rarity !== 'common') {
    const radius = rare ? 8 : 6; polygon(ctx, [[100, 268 - radius], [100 + radius, 268], [100, 268 + radius], [100 - radius, 268]], rare ? '#ffc94d' : '#7fd6d0', INK, 1.5);
    stroke(ctx, '#fff8e8', 1, () => { ctx.moveTo(100, 268 - radius + 2); ctx.lineTo(100, 269); ctx.lineTo(100 + radius - 2, 268); });
  } else { stroke(ctx, '#8a7c65', 1, () => { ctx.moveTo(73, 268); ctx.lineTo(91, 268); ctx.moveTo(109, 268); ctx.lineTo(127, 268); }); }
  const cost = card.cost ?? 1; const orb = ctx.createRadialGradient(17, 15, 2, 24, 24, 27);
  orb.addColorStop(0, options.disabled ? '#a8aeb3' : cost === 0 ? '#f5fbff' : cost === 'X' ? '#ffb18c' : '#fff0b8');
  orb.addColorStop(.55, options.disabled ? '#78858f' : cost === 0 ? '#c5d8e3' : cost === 'X' ? '#ff7a59' : '#ffc94d');
  orb.addColorStop(1, options.disabled ? '#4e5b66' : cost === 0 ? '#698b9c' : cost === 'X' ? '#c2421f' : '#c78a12');
  ellipse(ctx, 23, 23, 26, 26, orb, INK, 3); ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.font = '900 32px system-ui,sans-serif'; ctx.fillText(String(cost), 23, 35); ctx.textAlign = 'left';
  if (options.key != null) {
    roundRect(ctx, 166, 43, 24, 23, 6); ctx.fillStyle = '#031a28'; ctx.fill(); ctx.strokeStyle = '#e2cfa4'; ctx.lineWidth = 1; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff8e8'; ctx.font = '800 15px system-ui,sans-serif'; ctx.fillText(String(options.key), 178, 60); ctx.textAlign = 'left';
  }
  if (options.disabled) { roundRect(ctx, 1, 1, 198, 278, 13); ctx.fillStyle = '#06283d33'; ctx.fill(); }
  if (options.dim) { roundRect(ctx, 1, 1, 198, 278, 13); ctx.fillStyle = '#031a282c'; ctx.fill(); }
  if (options.hover || options.selected) { roundRect(ctx, -2, -2, 204, 284, 15); ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.restore();
  const corners = [[0, 0], [w, 0], [w, h], [0, h]].map(([a, b]) => [x + a * Math.cos(rotation) - b * Math.sin(rotation), y + a * Math.sin(rotation) + b * Math.cos(rotation)]);
  const left = Math.min(...corners.map(point => point[0])); const top = Math.min(...corners.map(point => point[1]));
  return { x: left, y: top, w: Math.max(...corners.map(point => point[0])) - left, h: Math.max(...corners.map(point => point[1])) - top, centerX: x + w * Math.cos(rotation) / 2, cardTop: top };
}

/** Cards rotate around the same distant pivot; the active face is painted last. */
export function drawHand(ctx, run, time = 0, hoverIndex = -1) {
  const shown = (run?.combat?.hand || run?.hand || []).slice(0, 10); const count = shown.length;
  if (!count) return [];
  const active = hoverIndex >= 0 && hoverIndex < count ? hoverIndex : run.combat?.selected ?? -1;
  const width = count > 8 ? 136 : count > 6 ? 156 : 180; const height = width * 1.4;
  const spread = count > 6 ? .064 : .122; const regions = Array(count);
  const draw = i => {
    const delta = i - (count - 1) / 2; const angle = delta * spread;
    const isActive = i === active; const scale = isActive ? 1.12 : 1; const w = width * scale; const h = height * scale;
    const centerX = 640 + Math.sin(angle) * 1080 + (active >= 0 && !isActive ? Math.sign(delta) * 12 : 0);
    const centerY = isActive ? 541 : 1180 - Math.cos(angle) * 632;
    const rotation = isActive ? 0 : angle;
    const x = centerX - w * Math.cos(rotation) / 2 + h * Math.sin(rotation) / 2;
    const y = centerY - w * Math.sin(rotation) / 2 - h * Math.cos(rotation) / 2;
    const card = getCard(shown[i]);
    const region = drawCard(ctx, shown[i], x, y, w, h, { hover: isActive, selected: run.combat?.selected === i, rotation, key: i === 9 ? '0' : i + 1, time, dim: active >= 0 && !isActive, disabled: Boolean(run.combat && card.cost > run.combat.energy) });
    regions[i] = { ...region, index: i, active: isActive };
  };
  shown.forEach((_, i) => { if (i !== active) draw(i); });
  if (active >= 0 && active < count) draw(active);
  return regions;
}
