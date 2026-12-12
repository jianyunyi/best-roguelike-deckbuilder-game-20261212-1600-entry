import test from 'node:test';
import assert from 'node:assert/strict';
import {CARDS,getCard,card} from '../game/src/cards.js';
import {ENEMIES,makeEnemy} from '../game/src/enemies.js';
import {RELICS} from '../game/src/relics.js';
import {createRun,enterNode} from '../game/src/run.js';
import {generateMap,mapIsReachable,reachableNodes} from '../game/src/map-gen.js';
import {startCombat,playCard,endTurn} from '../game/src/combat.js';

test('seeded map reaches the boss and every node belongs to a route',()=>{
  const a=generateMap('reef-88'),b=generateMap('reef-88');
  assert.deepEqual(a,b);
  assert.equal(a.length,16);
  assert.equal(mapIsReachable(a),true);
  assert.equal(a.at(-1).id,'boss');
  assert.equal(a.filter(n=>n.col===0).length,3);
  const run=createRun('reef-88');
  assert.equal(reachableNodes(run).length,3);
  assert.equal(enterNode(run,'boss'),false);
});

test('combat uses block before hull and a turn costs no extra energy',()=>{
  const run=createRun('block-check');startCombat(run,['crab']);
  const c=run.combat,e=c.enemies[0];
  run.hp=40;c.block=10;e.intent={type:'attack',amount:6,hits:1};
  const energy=c.energy;
  assert.equal(endTurn(run),true);
  assert.equal(run.hp,40);
  assert.equal(c.block,0);
  assert.equal(c.energy,energy);
});

test('Soak adds four damage to one attack, then clears',()=>{
  const run=createRun('soak-check');run.relics=[];startCombat(run,['eel']);
  const c=run.combat,e=c.enemies[0];e.status.soak=1;
  c.hand=[card('storm-prick')];c.energy=3;
  const hp=e.hp;
  assert.equal(playCard(run,0,0),true);
  assert.equal(hp-e.hp,12);
  assert.equal(e.status.soak,0);
});

test('energy costs, card draw cycling, and exhaust piles resolve cleanly',()=>{
  const run=createRun('piles');startCombat(run,['crab']);const c=run.combat;
  c.hand=[card('tempest')];c.energy=2;
  assert.equal(playCard(run,0,0),false);
  assert.equal(c.energy,2);
  c.hand=[];c.energy=0;c.draw=[];c.discard=[card('moonlit-jab')];
  endTurn(run);
  assert.ok(c.hand.some(x=>x.id==='moonlit-jab'));
  c.done=false;run.screen='combat';c.enemies[0].hp=100;c.enemies[0].maxHp=100;
  c.hand=[{...card('moonlit-jab'),exhaust:true}];c.energy=3;
  assert.equal(playCard(run,0,0),true);
  assert.equal(c.exhaust.some(x=>x.id==='moonlit-jab'),true);
});

test('all content ids are unique and costs and combat values are sane',()=>{
  for(const list of [CARDS,ENEMIES,RELICS])assert.equal(new Set(list.map(x=>x.id)).size,list.length);
  for(const c of CARDS){assert.ok(c.cost>=0&&c.cost<=3);assert.ok(['attack','skill','power'].includes(c.type));assert.ok(c.name&&c.text&&c.motif)}
  for(const e of ENEMIES){assert.ok(e.hp>0);assert.ok(e.pattern.length>=2);assert.ok(e.pattern.every(m=>m.amount>0))}
  assert.equal(getCard({id:'foam-cut',upgraded:true}).name,'Foam Cut +');
  assert.equal(makeEnemy('moon-guardian').phase,1);
  assert.equal(RELICS.find(x=>x.id==='pearl-compass').text,'Start every battle with 6 Hull.');
  assert.equal(RELICS.find(x=>x.id==='tide-bell').text,'Your first Soak each battle adds +4 damage.');
});

test('upgraded card descriptions match their actual numerical effects',()=>{
  const expected={
    'foam-cut':'Deal 10 damage.','salt-spear':'Deal 13 damage.','undertow':'Deal 9 damage. Soak 1.','reef-guard':'Gain 12 Hull.','sail-shield':'Gain 9 Hull. Anchor.','riptide-draw':'Draw 3, then discard 1.','moonlit-jab':'Deal 7 damage.','gull-feint':'Gain 5 Hull. Draw 1.','current-lash':'Deal 21 damage.','brine-needle':'Deal 7 damage twice.','lantern-glow':'Gain 2 Surge (energy next turn).','kelp-bind':'Soak 3 and gain 6 Hull.','tide-turn':'Draw 1. If hand is small, gain 8 Hull.','wavecrash':'Deal 17 damage to all enemies.','storm-prick':'Deal 11 damage. Soaked foes take +4.','anchorfall':'Gain 20 Hull. Anchor.','swell':'Gain 10 Hull. Surge 1.','backwash':'Deal 9 damage. Return a card from discard to hand.','echoing-shell':'Gain 9 Hull. Next attack +7 damage.','reef-spark':'Deal 10 damage. Lightning: soaked +4.','tempest':'Deal 38 damage.','moon-anchor':'At turn start, gain 5 Hull.','storm-engine':'Gain +1 energy each turn.','barnacle-heart':'When hit, deal 5 recoil damage.','tide-sense':'Draw 2 extra each turn.','drowned-star':'Deal 26 damage and Soak 3.','lighthouse':'Gain 15 Hull and draw 2.','undertow-loop':'Deal 14. If last card, deal 11 more.','gale-command':'Surge 3. Draw 1.','coral-crown':'First attack each turn deals +8.','brightwake':'Deal 54 damage.'
  };
  assert.equal(Object.keys(expected).length,CARDS.length);
  for(const definition of CARDS){
    const upgraded=getCard({id:definition.id,upgraded:true});
    assert.equal(upgraded.text,expected[definition.id],definition.id);
    for(const [key,amount] of Object.entries(definition.upgrade||{})){
      const actual=typeof amount==='number'?(definition[key]||0)+amount:amount;
      assert.equal(upgraded[key],actual,`${definition.id}.${key}`);
    }
    const described=[...upgraded.text.matchAll(/\d+/g)].map(match=>Number(match[0]));
    const intended=[...expected[definition.id].matchAll(/\d+/g)].map(match=>Number(match[0]));
    assert.deepEqual(described,intended,definition.id);
  }
  const powers={
    'moon-anchor':['moon-anchor-plus',5],
    'storm-engine':['energy-plus',1],
    'barnacle-heart':['thorns-plus',5],
    'tide-sense':['draw-plus',2],
    'coral-crown':['first-attack-plus',8]
  };
  for(const [id,[power,value]] of Object.entries(powers)){
    const upgraded=getCard({id,upgraded:true});
    assert.equal(upgraded.power,power,id);
    assert.ok(upgraded.text.includes(String(value)),id);
  }
});

test('upgraded powers deliver the values printed on their cards',()=>{
  const prepare=(seed,id)=>{
    const run=createRun(seed);run.relics=[];startCombat(run,['crab']);
    const combat=run.combat;combat.hand=[card(id,true)];combat.energy=3;
    return {run,combat,enemy:combat.enemies[0]};
  };
  {
    const {run,combat}=prepare('anchor-plus','moon-anchor');
    assert.equal(playCard(run,0,0),true);endTurn(run);
    assert.equal(combat.block,5);
  }
  {
    const {run,combat}=prepare('engine-plus','storm-engine');
    assert.equal(playCard(run,0,0),true);endTurn(run);
    assert.equal(combat.energy,4);
  }
  {
    const {run,combat,enemy}=prepare('barnacle-plus','barnacle-heart');
    enemy.intent={type:'attack',amount:1,hits:1};const hp=enemy.hp;
    assert.equal(playCard(run,0,0),true);endTurn(run);
    assert.equal(hp-enemy.hp,5);
  }
  {
    const {run,combat}=prepare('sense-plus','tide-sense');
    combat.draw.push(...Array.from({length:5},()=>card('foam-cut')));
    assert.equal(playCard(run,0,0),true);endTurn(run);
    assert.equal(combat.hand.length,7);
  }
  {
    const {run,combat,enemy}=prepare('crown-plus','coral-crown');
    assert.equal(playCard(run,0,0),true);endTurn(run);
    combat.hand=[card('foam-cut')];combat.energy=3;const hp=enemy.hp;
    assert.equal(playCard(run,0,0),true);
    assert.equal(hp-enemy.hp,15);
  }
});

test('same seed produces the same map and opening combat shuffle',()=>{
  const a=createRun('same-sea'),b=createRun('same-sea');
  assert.deepEqual(a.map,b.map);
  startCombat(a,['eel']);startCombat(b,['eel']);
  assert.deepEqual(a.combat.draw,b.combat.draw);
  assert.deepEqual(a.combat.hand,b.combat.hand);
});
