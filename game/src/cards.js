// The Tidebinder's original card library: clear effects, motifs, and upgrades.
const c=(id,name,cost,type,rarity,text,motif,effect,up={})=>({id,name,cost,type,rarity,text,motif,...effect,target:effect.soak?'enemy':effect.target,upgrade:up});
export const CARDS=[
c('foam-cut','Foam Cut',1,'attack','common','Deal 7 damage.','wave',{damage:7}, {damage:3}),
c('salt-spear','Salt Spear',1,'attack','common','Deal 9 damage.','spear',{damage:9},{damage:4}),
c('undertow','Undertow',1,'attack','common','Deal 6 damage. Soak 1.','spiral',{damage:6,soak:1},{damage:3}),
c('reef-guard','Reef Guard',1,'skill','common','Gain 8 Hull.','coral',{block:8},{block:4}),
c('sail-shield','Sail Shield',1,'skill','common','Gain 5 Hull. Anchor.','sail',{block:5,anchor:1},{block:4}),
c('riptide-draw','Riptide',1,'skill','common','Draw 2, then discard 1.','riptide',{draw:2,discard:1},{draw:1}),
c('moonlit-jab','Moonlit Jab',0,'attack','common','Deal 4 damage.','moon',{damage:4},{damage:3}),
c('gull-feint','Gull Feint',0,'skill','common','Gain 3 Hull. Draw 1.','gull',{block:3,draw:1},{block:2}),
c('current-lash','Current Lash',2,'attack','common','Deal 15 damage.','lash',{damage:15},{damage:6}),
c('brine-needle','Brine Needle',1,'attack','common','Deal 5 damage twice.','needle',{damage:5,hits:2},{damage:2}),
c('lantern-glow','Lantern Glow',1,'skill','common','Gain 1 Surge (energy next turn).','lantern',{surge:1},{surge:1}),
c('kelp-bind','Kelp Bind',1,'skill','common','Soak 2 and gain 4 Hull.','kelp',{soak:2,block:4},{soak:1,block:2}),
c('tide-turn','Tide Turn',1,'skill','common','Draw 1. If hand is small, gain 5 Hull.','turn',{draw:1,smallBlock:5},{smallBlock:3}),
c('wavecrash','Wavecrash',2,'attack','uncommon','Deal 12 damage to all enemies.','wave',{damage:12,all:1},{damage:5}),
c('storm-prick','Storm Prick',1,'attack','uncommon','Deal 8 damage. Soaked foes take +4.','storm',{damage:8,soakBonus:4},{damage:3}),
c('anchorfall','Anchorfall',2,'skill','uncommon','Gain 14 Hull. Anchor.','anchor',{block:14,anchor:1},{block:6}),
c('swell','Swell',1,'skill','uncommon','Gain 7 Hull. Surge 1.','swell',{block:7,surge:1},{block:3}),
c('backwash','Backwash',1,'attack','uncommon','Deal 6 damage. Return a card from discard to hand.','backwash',{damage:6,returnCard:1},{damage:3}),
c('echoing-shell','Echoing Shell',1,'skill','uncommon','Gain 6 Hull. Next attack +5 damage.','shell',{block:6,attackBonus:5},{block:3,attackBonus:2}),
c('reef-spark','Reef Spark',1,'attack','uncommon','Deal 7 damage. Lightning: soaked +4.','spark',{damage:7,soakBonus:4,lightning:1},{damage:3}),
c('tempest','Tempest',3,'attack','rare','Deal 28 damage.','tempest',{damage:28},{damage:10}),
c('moon-anchor','Moon Anchor',2,'power','rare','At turn start, gain 3 Hull.','anchor',{power:'moon-anchor'},{power:'moon-anchor-plus'}),
c('storm-engine','Storm Engine',2,'power','rare','Gain +1 energy each turn.','engine',{power:'energy'},{power:'energy-plus'}),
c('barnacle-heart','Barnacle Heart',2,'power','rare','When hit, deal 3 recoil damage.','barnacle',{power:'thorns'},{power:'thorns-plus'}),
c('tide-sense','Tide Sense',1,'power','rare','Draw 1 extra each turn.','eye',{power:'draw'},{power:'draw-plus'}),
c('drowned-star','Drowned Star',2,'attack','rare','Deal 18 damage and Soak 2.','star',{damage:18,soak:2},{damage:8,soak:1}),
c('lighthouse','Lighthouse',1,'skill','rare','Gain 10 Hull and draw 2.','light',{block:10,draw:2},{block:5}),
c('undertow-loop','Undertow Loop',1,'attack','rare','Deal 10. If last card, deal 8 more.','loop',{damage:10,lastBonus:8},{damage:4,lastBonus:3}),
c('gale-command','Gale Command',1,'skill','rare','Surge 2. Draw 1.','gale',{surge:2,draw:1},{surge:1}),
c('coral-crown','Coral Crown',2,'power','rare','First attack each turn deals +6.','crown',{power:'first-attack'},{power:'first-attack-plus'}),
c('brightwake','Brightwake',3,'attack','rare','Deal 40 damage.','wake',{damage:40},{damage:14})
];
export const CARD_BY_ID=Object.fromEntries(CARDS.map(x=>[x.id,x]));
const UPGRADE_TEXT={
'foam-cut':'Deal 10 damage.','salt-spear':'Deal 13 damage.','undertow':'Deal 9 damage. Soak 1.','reef-guard':'Gain 12 Hull.','sail-shield':'Gain 9 Hull. Anchor.','riptide-draw':'Draw 3, then discard 1.','moonlit-jab':'Deal 7 damage.','gull-feint':'Gain 5 Hull. Draw 1.','current-lash':'Deal 21 damage.','brine-needle':'Deal 7 damage twice.','lantern-glow':'Gain 2 Surge (energy next turn).','kelp-bind':'Soak 3 and gain 6 Hull.','tide-turn':'Draw 1. If hand is small, gain 8 Hull.','wavecrash':'Deal 17 damage to all enemies.','storm-prick':'Deal 11 damage. Soaked foes take +4.','anchorfall':'Gain 20 Hull. Anchor.','swell':'Gain 10 Hull. Surge 1.','backwash':'Deal 9 damage. Return a card from discard to hand.','echoing-shell':'Gain 9 Hull. Next attack +7 damage.','reef-spark':'Deal 10 damage. Lightning: soaked +4.','tempest':'Deal 38 damage.','moon-anchor':'At turn start, gain 5 Hull.','storm-engine':'Gain +1 energy each turn.','barnacle-heart':'When hit, deal 5 recoil damage.','tide-sense':'Draw 2 extra each turn.','drowned-star':'Deal 26 damage and Soak 3.','lighthouse':'Gain 15 Hull and draw 2.','undertow-loop':'Deal 14. If last card, deal 11 more.','gale-command':'Surge 3. Draw 1.','coral-crown':'First attack each turn deals +8.','brightwake':'Deal 54 damage.'};
export function getCard(instance){const base=CARD_BY_ID[typeof instance==='string'?instance:instance.id]||CARDS[0];const up=typeof instance==='object'&&instance.upgraded; if(!up)return {...base};const patch=base.upgrade||{};const out={...base,name:base.name+' +',text:UPGRADE_TEXT[base.id]||base.text};for(const [key,value] of Object.entries(patch))out[key]=typeof value==='number'?(base[key]||0)+value:value;delete out.upgrade;return out}
export function card(id,upgraded=false){return {id,upgraded}}
export const starterDeck=()=>['foam-cut','foam-cut','salt-spear','undertow','reef-guard','reef-guard','sail-shield','riptide-draw','moonlit-jab','gull-feint'].map(id=>card(id));
