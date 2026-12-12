// Ten sea relics; each effect is applied by the run or combat engine.
export const RELICS=[
{id:'pearl-compass',name:'Pearl Compass',icon:'✦',text:'Start every battle with 6 Hull.'},
{id:'moon-shell',name:'Moon Shell',icon:'◒',text:'+8 maximum Hull.'},
{id:'storm-coil',name:'Storm Coil',icon:'ϟ',text:'After an elite, gain 1 energy.'},
{id:'warm-kettle',name:'Warm Kettle',icon:'♨',text:'Harbor healing is 10 stronger.'},
{id:'red-hook',name:'Red Hook',icon:'⌁',text:'Your first attack each fight deals +3.'},
{id:'driftwood-dice',name:'Driftwood Dice',icon:'⚄',text:'Draw one extra card each turn.'},
{id:'glass-eye',name:'Glass Eye',icon:'◉',text:'Start each fight with 4 Hull.'},
{id:'kelp-purse',name:'Kelp Purse',icon:'◈',text:'Find 12 extra pearls after battle.'},
{id:'tide-bell',name:'Tide Bell',icon:'♢',text:'Your first Soak each battle adds +4 damage.'},
{id:'coral-crown-relic',name:'Coral Crown',icon:'♛',text:'After battle, restore 4 Hull.'}
];
export const RELIC_BY_ID=Object.fromEntries(RELICS.map(r=>[r.id,r]));
export function relicById(id){return RELIC_BY_ID[id]||RELICS[0]}
export function availableRelics(run){return RELICS.filter(r=>!run.relics.includes(r.id)).map(r=>r.id)}
export function grantRelic(run,id){if(run.relics.includes(id)||!RELIC_BY_ID[id])return false;run.relics.push(id);if(id==='moon-shell'){run.maxHp+=8;run.hp+=8}return true}
