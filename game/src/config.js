// TIDEBINDER tuning and visual constants.
export const W=1280, H=720;
export const PALETTE={navy:'#06283d',teal:'#0b4f5c',deep:'#041b2b',silver:'#e8f4f8',cream:'#fdf6e3',coral:'#ff7a59',gold:'#ffc94d',green:'#3ecf8e',violet:'#9b7bff',ink:'#123044',foam:'#86d9d4'};
export const TUNE={startHp:72,maxHand:10,draw:5,energy:3,starterGold:90, mapCols:5};
export const CARD_TYPES=['attack','skill','power'];
export const NODE_TYPES=['battle','elite','event','rest','shop','treasure','boss'];
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
