/* TIDEBINDER sea, creatures, boat and icon illustrations. */

const TAU = Math.PI * 2;
const C = { navy:'#06283d', deep:'#07384a', teal:'#0b4f5c', foam:'#b9eef0', moon:'#e8f4f8', coral:'#ff7a59', gold:'#ffc94d', green:'#3ecf8e', violet:'#9b7bff', ink:'#102b3a', red:'#e45b58', blue:'#55c9e8' };

function path(ctx, points, close=true) {
  ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
  for (let i=1;i<points.length;i++) ctx.lineTo(points[i][0],points[i][1]);
  if (close) ctx.closePath();
}
function ellipse(ctx,x,y,rx,ry,fill,stroke=null,lw=1) {
  ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,TAU); if(fill){ctx.fillStyle=fill;ctx.fill();} if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke();}
}
function circle(ctx,x,y,r,fill,stroke=null,lw=1) { ellipse(ctx,x,y,r,r,fill,stroke,lw); }
function line(ctx,pts,stroke,lw=1) { path(ctx,pts,false); ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.lineCap='round';ctx.stroke(); }
function wave(ctx,x,y,w,amp,col,phase=0,lw=2) { ctx.beginPath();ctx.moveTo(x,y);for(let i=0;i<=w;i+=8)ctx.lineTo(x+i,y+Math.sin(i*.025+phase)*amp);ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.lineCap='round';ctx.stroke(); }

/** Draw the layered moonlit ocean backdrop. */
export function drawSea(ctx,time=0,{boss=false,phaseTwo=false,menu=false}={}) {
  const eclipse = boss && phaseTwo;
  const g=ctx.createLinearGradient(0,0,0,720);g.addColorStop(0,eclipse?'#150f38':'#06283d');g.addColorStop(.53,eclipse?'#24365b':'#0b4f5c');g.addColorStop(1,eclipse?'#311f4c':'#06283d');ctx.fillStyle=g;ctx.fillRect(0,0,1280,720);
  // stars, fixed pseudo-random coordinates for deterministic screenshots
  const stars=[[52,74,2],[117,128,1],[182,53,2],[253,116,1],[314,77,2],[397,44,1],[456,140,2],[523,72,1],[592,112,2],[647,48,1],[717,88,2],[781,41,1],[862,117,2],[940,62,1],[1031,101,2],[1114,49,1],[1182,131,2],[1234,78,1],[73,191,1],[337,188,1],[568,178,1],[1080,178,1]];
  for(const [x,y,r] of stars) {ctx.globalAlpha=.42+.32*Math.sin(time*.001+x);circle(ctx,x,y,r,C.moon);}
  ctx.globalAlpha=1;
  // huge low moon with halo
  const halo=ctx.createRadialGradient(850,205,42,850,205,235);halo.addColorStop(0,'rgba(232,244,248,.35)');halo.addColorStop(1,'rgba(232,244,248,0)');ctx.fillStyle=halo;ctx.fillRect(610,0,480,430);
  circle(ctx,850,205,104,C.moon); circle(ctx,821,177,17,'rgba(177,211,220,.35)');circle(ctx,882,225,12,'rgba(177,211,220,.27)');circle(ctx,907,164,8,'rgba(177,211,220,.23)');circle(ctx,805,245,10,'rgba(177,211,220,.25)');
  // moon reflection
  ctx.save();ctx.globalAlpha=.16;for(let i=0;i<14;i++){const yy=335+i*20;const ww=46+i*12;wave(ctx,850-ww/2,yy,ww,4,C.moon,i*.7,2+(i%3));}ctx.restore();
  // distant islands and fog bands
  ctx.fillStyle='#0a3548';path(ctx,[[0,330],[85,300],[157,317],[224,278],[294,321],[373,287],[438,310],[510,270],[590,309],[653,280],[732,311],[811,264],[885,308],[953,282],[1034,317],[1101,275],[1180,308],[1280,282],[1280,380],[0,380]]);ctx.fill();
  ctx.globalAlpha=.11;for(let i=0;i<4;i++){wave(ctx,-40,350+i*23,1360,12,'#b9eef0',i*.9,5);}ctx.globalAlpha=1;
  // foreground water and foam ribbons
  const sea=ctx.createLinearGradient(0,380,0,720);sea.addColorStop(0,'rgba(7,63,76,.45)');sea.addColorStop(1,'#05283d');ctx.fillStyle=sea;ctx.fillRect(0,380,1280,340);
  for(let i=0;i<8;i++){const yy=405+i*42+Math.sin(time*.0006+i)*5;wave(ctx,-20,yy,1320,7,C.teal,i*.75,2);}for(let i=0;i<6;i++){const yy=432+i*44+Math.sin(time*.0008+i)*4;wave(ctx,30,yy,410,3,'rgba(185,238,240,.34)',i,2);wave(ctx,770,yy+9,450,3,'rgba(185,238,240,.26)',i+.4,2);}
  // little drifting gulls
  ctx.save();ctx.strokeStyle='rgba(232,244,248,.6)';ctx.lineWidth=2;for(let i=0;i<3;i++){const x=(time*.02+i*420)%1380-50,y=118+i*58+Math.sin(time*.001+i)*8;line(ctx,[[x,y+4],[x+7,y],[x+14,y+4]],ctx.strokeStyle,2);}ctx.restore();
  if(menu){ctx.fillStyle='rgba(2,19,31,.18)';ctx.fillRect(0,0,1280,720);}
}

/** Draw Maris' small sailboat and lantern. */
export function drawBoat(ctx,time=0,{block=0}={}) {
  const bob=Math.sin(time*.002)*4,x=190,y=435+bob;
  ctx.save();ctx.translate(x,y);
  // hull and wake
  path(ctx,[[-91,4],[-58,27],[53,28],[91,4],[62,41],[-55,42]],'#8d423f');ctx.fill();path(ctx,[[-82,3],[-55,19],[52,20],[81,3],[56,29],[-54,30]],'#ff7a59');ctx.fill();line(ctx,[[-72,7],[67,7]],'#ffd39a',3);
  wave(ctx,-117,48,235,3,'rgba(185,238,240,.7)',.3,3);wave(ctx,-70,59,150,2,'rgba(185,238,240,.42)',1,2);
  // mast and sail
  line(ctx,[[2,5],[2,-155]],'#dceff0',5);path(ctx,[[5,-145],[68,-94],[7,-53]],'#fdf6e3');ctx.fill();path(ctx,[[0,-141],[-56,-102],[0,-60]],'#ff7a59');ctx.fill();line(ctx,[[2,-155],[68,-94],[7,-53]],'#6cbbc5',2);
  // Maris silhouette, coat and face
  ellipse(ctx,-21,-17,16,26,'#ff7a59');path(ctx,[[-42,-2],[-20,-23],[1,-3],[-7,19],[-38,18]],'#ff7a59');ctx.fill();circle(ctx,-20,-45,11,'#f0b27f');path(ctx,[[-31,-50],[-23,-60],[-10,-54],[-13,-45]],'#183548');ctx.fill();
  // lantern glow
  const gl=ctx.createRadialGradient(34,-52,2,34,-52,45);gl.addColorStop(0,'rgba(255,201,77,.75)');gl.addColorStop(1,'rgba(255,201,77,0)');ctx.fillStyle=gl;ctx.fillRect(-10,-95,90,90);circle(ctx,34,-52,8,C.gold,'#fff2ae',2);line(ctx,[[27,-66],[27,-40]],'#ffefba',2);line(ctx,[[41,-66],[41,-40]],'#ffefba',2);line(ctx,[[27,-66],[41,-66]],'#ffefba',2);
  if(block>0){ctx.globalAlpha=.3;circle(ctx,0,-22,76,'rgba(62,207,142,.18)',C.green,4);ctx.globalAlpha=1;circle(ctx,75,-9,15,C.green);ctx.fillStyle='#06283d';ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillText(block,75,-4);}
  ctx.restore();
}

function eye(ctx,x,y,r=5){circle(ctx,x,y,r,'#e8f4f8');circle(ctx,x+1,y,r*.48,'#16273b');circle(ctx,x+2,y-1,r*.18,'#fff');}
function limb(ctx,a,b,c,col,lw){line(ctx,[a,b,c],col,lw);}
function enemyTint(id){if(id.includes('guardian')||id.includes('herald'))return '#9b7bff';if(id.includes('kraken'))return '#c653bc';if(id.includes('jelly')||id.includes('eel')||id.includes('fish'))return '#55c9e8';if(id.includes('gull'))return '#d5e8e4';if(id.includes('wraith'))return '#7c8ce8';if(id.includes('knight'))return '#d47c57';return '#ff7a59';}

/** Draw an original vector enemy anchored on its wave crest. */
export function drawCreature(ctx,enemy,x,y,scale=1,time=0){
  const id=String(enemy?.id||enemy?.name||'crab').toLowerCase();const s=scale;const t=enemyTint(id);ctx.save();ctx.translate(x,y+Math.sin(time*.002+x)*3);ctx.scale(s,s);ctx.lineJoin='round';ctx.lineCap='round';
  if(id.includes('guardian')){
    ctx.globalAlpha=.22;circle(ctx,0,-115,145,'#9b7bff');ctx.globalAlpha=1;ellipse(ctx,0,-92,115,80,'#172849','#b2a6ff',5);path(ctx,[[-102,-92],[-73,-184],[-22,-143],[0,-212],[24,-143],[75,-184],[103,-91],[66,-29],[-64,-29]],'#24355d');ctx.fill();line(ctx,[[-70,-141],[0,-187],[70,-141]],'#9b7bff',8);circle(ctx,-36,-108,14,C.coral);circle(ctx,36,-108,14,C.coral);eye(ctx,-36,-108,7);eye(ctx,36,-108,7);path(ctx,[[-37,-76],[-8,-62],[0,-76],[13,-62],[39,-76],[22,-48],[-18,-48]],'#0e182e');ctx.fill();for(let i=-2;i<=2;i++)line(ctx,[[i*34,-48],[i*42,-6]],'#8b99cc',7);line(ctx,[[-92,-77],[-150,-22],[-114,2]],'#9b7bff',15);line(ctx,[[92,-77],[150,-22],[114,2]],'#9b7bff',15);line(ctx,[[0,-28],[0,4]],'#9b7bff',7);
  } else if(id.includes('kraken')){
    ellipse(ctx,0,-102,68,67,'#623b76','#d475c8',4);circle(ctx,-24,-119,14,'#f3a4dd');circle(ctx,24,-119,14,'#f3a4dd');eye(ctx,-24,-119,6);eye(ctx,24,-119,6);path(ctx,[[-54,-70],[-125,-15],[-88,0],[-150,25]],false);ctx.strokeStyle='#c653bc';ctx.lineWidth=18;ctx.stroke();path(ctx,[[55,-70],[124,-14],[88,4],[155,25]],false);ctx.strokeStyle='#c653bc';ctx.lineWidth=18;ctx.stroke();for(let i=-2;i<=2;i++){line(ctx,[[i*20,-65],[i*40,-6],[i*54,12]],'#c653bc',14);}path(ctx,[[-36,-90],[0,-73],[38,-90],[20,-57],[-20,-57]],'#321c4d');ctx.fill();
  } else if(id.includes('herald')){
    path(ctx,[[-63,-10],[-76,-103],[-37,-154],[0,-173],[37,-154],[76,-103],[63,-10]],'#334d91');ctx.fill();path(ctx,[[-48,-109],[0,-151],[48,-109],[32,-47],[-32,-47]],'#5968be');ctx.fill();circle(ctx,0,-113,18,C.gold);eye(ctx,0,-113,9);line(ctx,[[-58,-145],[-103,-200]],C.violet,9);line(ctx,[[58,-145],[103,-200]],C.violet,9);circle(ctx,-105,-202,9,C.gold);circle(ctx,105,-202,9,C.gold);for(let i=-2;i<=2;i++)line(ctx,[[i*21,-43],[i*30,-4]],'#b4b7de',8);
  } else if(id.includes('jelly')){
    ellipse(ctx,0,-97,65,49,'#2e7398','#86e9f2',4);path(ctx,[[-65,-95],[-49,-64],[-27,-84],[-8,-53],[13,-83],[34,-50],[52,-78],[65,-95],[55,-36],[-57,-35]],'#55c9e8');ctx.fill();for(let i=-3;i<=3;i++){line(ctx,[[i*18,-38],[i*25,18+Math.abs(i)*7],[i*20,35]],'#7ce7e1',7);}eye(ctx,-24,-105,7);eye(ctx,24,-105,7);
  } else if(id.includes('eel')){
    path(ctx,[[-107,-58],[-77,-109],[-25,-135],[25,-126],[87,-87],[105,-45],[72,-28],[20,-42],[-26,-25],[-72,-32]],'#207f93');ctx.fill();line(ctx,[[-105,-58],[-74,-111],[-25,-135],[27,-126],[87,-87]],'#78d9da',6);eye(ctx,67,-82,8);path(ctx,[[88,-64],[119,-54],[89,-41]],'#ff7a59');ctx.fill();for(let i=-1;i<3;i++)line(ctx,[[i*33,-34],[i*37,5]],'#2fbbc7',8);
  } else if(id.includes('gull')){
    path(ctx,[[-82,-74],[-26,-139],[0,-98],[28,-139],[86,-73],[31,-88],[0,-62],[-32,-88]],'#d5e8e4','#9ab8c2',2);ctx.fill();ellipse(ctx,0,-63,36,46,'#d5e8e4');circle(ctx,0,-106,25,'#d5e8e4');eye(ctx,-8,-111,5);path(ctx,[[21,-107],[50,-99],[21,-93]],'#ffc94d');ctx.fill();line(ctx,[[-25,-26],[-37,2]],'#d5e8e4',8);line(ctx,[[25,-26],[37,2]],'#d5e8e4',8);
  } else if(id.includes('wraith')){
    path(ctx,[[-76,12],[-69,-94],[-31,-155],[0,-174],[35,-151],[72,-94],[79,12],[33,-13],[0,20],[-34,-13]],'#3b4b8b','#8994ed',4);ctx.fill();path(ctx,[[-42,-105],[0,-141],[45,-105],[25,-75],[-25,-75]],'#111b42');ctx.fill();eye(ctx,-20,-104,9);eye(ctx,20,-104,9);line(ctx,[[-45,-31],[-77,13]],'#8994ed',13);line(ctx,[[45,-31],[77,13]],'#8994ed',13);
  } else if(id.includes('knight')){
    ellipse(ctx,0,-81,60,81,'#815644','#e4a477',4);path(ctx,[[-61,-111],[-45,-160],[0,-180],[45,-160],[62,-111],[38,-88],[-39,-88]],'#263f55');ctx.fill();line(ctx,[[-35,-132],[35,-132]],'#e4a477',5);eye(ctx,-22,-116,7);eye(ctx,22,-116,7);path(ctx,[[-26,-76],[0,-53],[28,-76]],'#b4544c');ctx.fill();line(ctx,[[-49,-53],[-98,-5]],'#d9b57d',10);line(ctx,[[49,-53],[98,-5]],'#d9b57d',10);line(ctx,[[94,-5],[108,-31]],'#e8f4f8',4);for(let i=-2;i<=2;i++)line(ctx,[[i*20,-18],[i*24,16]],'#9c694f',9);
  } else if(id.includes('brute')){
    ellipse(ctx,0,-70,93,78,'#6b6a55','#b5a87c',4);path(ctx,[[-72,-102],[-101,-155],[-69,-146],[-51,-177],[-28,-138],[27,-138],[50,-177],[68,-146],[100,-155],[71,-102]],'#525845');ctx.fill();eye(ctx,-33,-89,9);eye(ctx,33,-89,9);path(ctx,[[-38,-62],[-14,-45],[14,-45],[38,-62],[23,-30],[-25,-30]],'#272d29');ctx.fill();line(ctx,[[-70,-48],[-118,-7]],'#b5a87c',19);line(ctx,[[70,-48],[118,-7]],'#b5a87c',19);circle(ctx,-118,-7,15,'#d7bd89');circle(ctx,118,-7,15,'#d7bd89');
  } else if(id.includes('fish')){
    path(ctx,[[-74,-69],[-5,-129],[70,-80],[99,-118],[101,-40],[71,-76],[-5,-24]],'#2789a2','#8be0e3',4);ctx.fill();eye(ctx,42,-80,8);path(ctx,[[-8,-127],[-29,-170],[16,-142]],'#35adc0');ctx.fill();line(ctx,[[-7,-26],[-31,12]],'#8be0e3',9);
  } else { // crab
    ellipse(ctx,0,-73,77,57,'#b64f4e','#ff9a6f',4);path(ctx,[[-68,-97],[-91,-129],[-66,-121],[-51,-143],[-30,-105],[31,-105],[52,-143],[68,-121],[92,-129],[68,-97]],'#c15c4f');ctx.fill();eye(ctx,-29,-90,10);eye(ctx,29,-90,10);path(ctx,[[-36,-59],[-15,-47],[15,-47],[36,-59],[21,-36],[-21,-36]],'#632c38');ctx.fill();for(let i=-2;i<=2;i++){const xx=i*32;limb(ctx,[xx,-30],[xx*1.45,10],[xx*1.7,18],t,10);}line(ctx,[[-67,-57],[-113,-18],[-97,4]],t,13);line(ctx,[[67,-57],[113,-18],[97,4]],t,13);circle(ctx,-97,4,12,C.coral);circle(ctx,97,4,12,C.coral);
  }
  // tiny animated wave crest under each foe
  ctx.globalAlpha=.55;wave(ctx,-125,20,250,4,C.foam, x*.01,2);ctx.globalAlpha=1;ctx.restore();
}

/** Small line-art symbols used by map, cards and HUD. */
export function drawIcon(ctx,name,x,y,size=24,color=C.moon){
  const n=String(name||'').toLowerCase();const s=size/24;ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2.8;ctx.lineCap='round';ctx.lineJoin='round';
  if(n.includes('sword')||n.includes('attack')){line(ctx,[[-8,9],[8,-9]],color,4);line(ctx,[[3,-9],[9,-3]],color,3);line(ctx,[[-8,4],[0,12]],color,3);line(ctx,[[-11,8],[-5,14]],color,3);}
  else if(n.includes('shield')||n.includes('block')){path(ctx,[[-10,-10],[10,-10],[12,-4],[8,8],[0,14],[-8,8],[-12,-4]],color);ctx.stroke();}
  else if(n.includes('anchor')){circle(ctx,0,-9,4,null,color,3);line(ctx,[[0,-5],[0,11]],color,3);line(ctx,[[-9,4],[9,4]],color,3);path(ctx,[[-11,7],[-6,12],[0,14],[6,12],[11,7]],false);ctx.stroke();}
  else if(n.includes('moon')){ctx.beginPath();ctx.arc(0,0,12,-1.1,4.9);ctx.stroke();ctx.fillStyle=color;ctx.beginPath();ctx.arc(5,-4,10,0,TAU);ctx.fillStyle='#092e42';ctx.fill();}
  else if(n.includes('coin')||n.includes('pearl')){circle(ctx,0,0,10,null,color,3);circle(ctx,0,0,4,null,color,2);}
  else if(n.includes('chest')){ctx.strokeRect(-11,-7,22,16);line(ctx,[[-11,-2],[11,-2]],color,3);circle(ctx,0,-3,2,color);}
  else if(n.includes('question')||n.includes('event')){ctx.font='bold 24px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('?',0,1);}
  else if(n.includes('skull')||n.includes('elite')){circle(ctx,0,-2,10,null,color,2.5);circle(ctx,-4,-3,2,color);circle(ctx,4,-3,2,color);line(ctx,[[-5,7],[5,7]],color,3);line(ctx,[[-2,8],[-2,13]],color,2);line(ctx,[[3,8],[3,13]],color,2);}
  else if(n.includes('bolt')||n.includes('lightning')){path(ctx,[[-2,-13],[-10,1],[-2,1],[-6,14],[10,-4],[2,-4]],color);ctx.fill();}
  else if(n.includes('sail')){path(ctx,[[0,-13],[0,13],[11,8]],color);ctx.stroke();line(ctx,[[0,-13],[0,13]],color,2);}
  else if(n.includes('lantern')){ctx.strokeRect(-7,-8,14,17);line(ctx,[[-4,-12],[4,-12]],color,3);line(ctx,[[-4,-13],[-4,-9]],color,2);line(ctx,[[4,-13],[4,-9]],color,2);circle(ctx,0,0,4,color);}
  else if(n.includes('coral')){line(ctx,[[0,12],[0,-9]],color,3);line(ctx,[[0,2],[-7,-5]],color,3);line(ctx,[[0,-3],[8,-11]],color,3);line(ctx,[[-7,-5],[-10,-12]],color,3);}
  else if(n.includes('gull')){line(ctx,[[-12,1],[-3,-5],[0,1],[5,-5],[12,1]],color,3);}
  else if(n.includes('eel')||n.includes('wave')){wave(ctx,-12,0,24,6,color,0,3);}
  else {circle(ctx,0,0,9,null,color,2);}
  ctx.restore();
}

