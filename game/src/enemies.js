// Original creatures and their deterministic intent rotations.
const enemy=(id,name,kind,hp,motif,pattern)=>({id,name,kind,hp,motif,pattern});
export const ENEMIES=[
enemy('crab','Glassback Crab','normal',28,'crab',[{type:'attack',amount:6,hits:1,label:'Pinch'},{type:'defend',amount:5,label:'Shell up'},{type:'attack',amount:8,hits:1,label:'Claw'}]),
enemy('eel','Needle Eel','normal',25,'eel',[{type:'attack',amount:5,hits:2,label:'Twin snap'},{type:'debuff',amount:1,label:'Salt sting'},{type:'attack',amount:8,hits:1,label:'Lunge'}]),
enemy('gull-pirate','Gull Pirate','normal',32,'gull',[{type:'attack',amount:7,hits:1,label:'Dive'},{type:'buff',amount:2,label:'Sharpen beak'},{type:'attack',amount:9,hits:1,label:'Plunder'}]),
enemy('jelly','Blueglass Jelly','normal',27,'jelly',[{type:'debuff',amount:1,label:'Numb tide'},{type:'attack',amount:6,hits:2,label:'Sting'},{type:'defend',amount:6,label:'Drift'}]),
enemy('brute','Barnacle Brute','normal',42,'brute',[{type:'defend',amount:7,label:'Hunker'},{type:'attack',amount:12,hits:1,label:'Rock fist'},{type:'attack',amount:8,hits:1,label:'Crush'}]),
enemy('wraith','Fog Wraith','normal',30,'wraith',[{type:'debuff',amount:2,label:'Fog veil'},{type:'attack',amount:9,hits:1,label:'Pale touch'},{type:'attack',amount:6,hits:2,label:'Rake'}]),
enemy('coral-knight','Coral Knight','normal',38,'knight',[{type:'attack',amount:9,hits:1,label:'Spear'},{type:'defend',amount:8,label:'Red guard'},{type:'attack',amount:6,hits:2,label:'Crosscut'}]),
enemy('lantern-fish','Lantern Fish','normal',29,'fish',[{type:'buff',amount:2,label:'Lure'},{type:'attack',amount:7,hits:2,label:'Flashbite'},{type:'attack',amount:11,hits:1,label:'Glow charge'}]),
enemy('kraken-spawn','Rift Kraken','elite',76,'kraken',[{type:'attack',amount:8,hits:2,label:'Tentacle crash'},{type:'summon',amount:10,label:'Call a minnow'},{type:'attack',amount:16,hits:1,label:'Deep crush'},{type:'buff',amount:3,label:'Rift swell'}]),
enemy('storm-herald','Storm Herald','elite',86,'herald',[{type:'buff',amount:3,label:'Charge storm'},{type:'attack',amount:11,hits:2,label:'Forked bolt'},{type:'debuff',amount:2,label:'Black squall'},{type:'attack',amount:18,hits:1,label:'Thunderhead'}]),
enemy('moon-guardian','Guardian of the Drowned Moon','boss',180,'guardian',[{type:'attack',amount:12,hits:1,label:'Tidal cleave'},{type:'defend',amount:12,label:'Moon shell'},{type:'attack',amount:8,hits:2,label:'Rising tide'},{type:'buff',amount:2,label:'Gravitic pull'}])
];
export const ENEMY_BY_ID=Object.fromEntries(ENEMIES.map(e=>[e.id,e]));
export function makeEnemy(id){const d=ENEMY_BY_ID[id]||ENEMY_BY_ID.crab;return {id:d.id,name:d.name,kind:d.kind,motif:d.motif,hp:d.hp,maxHp:d.hp,block:0,status:{soak:0,weak:0,attack:0},intent:{...d.pattern[0]},move:0,phase:1}}
export function nextIntent(enemy,turn=0){const d=ENEMY_BY_ID[enemy.id]||ENEMY_BY_ID.crab;let move=(enemy.move+1)%d.pattern.length;if(enemy.id==='moon-guardian'&&enemy.hp<=enemy.maxHp/2){const phaseMoves=[{type:'attack',amount:18,hits:2,label:'Eclipse twinfall'},{type:'summon',amount:14,label:'Moon shard'},{type:'attack',amount:13,hits:2,label:'Black tide'},{type:'buff',amount:4,label:'Eclipse rises'}];enemy.phase=2;enemy.move=move;return {...phaseMoves[(turn+move)%phaseMoves.length]}}enemy.move=move;return {...d.pattern[move]}}
