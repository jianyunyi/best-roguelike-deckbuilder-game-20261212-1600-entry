/* TIDEBINDER's original moonlit sea, painted silhouettes, and sailboat. */

const TAU = Math.PI * 2;
const C = { navy:'#06283d', deep:'#07384a', teal:'#0b4f5c', foam:'#b9eef0', moon:'#dfe8ef', coral:'#ff7a59', gold:'#ffc94d', green:'#3ecf8e', violet:'#9b7bff', ink:'#031a28', red:'#e5484d', blue:'#4fb3ff' };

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
function shape(ctx,points,fill,stroke=C.ink,lw=3) { path(ctx,points);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();} }
function finish(ctx,fill,stroke=C.ink,lw=3) { ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke(); }

function moon(ctx,x,y,r,broken=false) {
  const halo=ctx.createRadialGradient(x,y,r*.65,x,y,r+85);halo.addColorStop(0,'rgba(169,214,229,.18)');halo.addColorStop(1,'rgba(169,214,229,0)');ctx.fillStyle=halo;ctx.fillRect(x-r-85,y-r-85,(r+85)*2,(r+85)*2);
  const skin=ctx.createLinearGradient(x-r,y-r,x+r,y+r);skin.addColorStop(0,'#e2ebeb');skin.addColorStop(.6,'#b3cfd5');skin.addColorStop(1,'#749dab');
  ctx.save();circle(ctx,x,y,r,skin,'rgba(223,232,239,.6)',2);ctx.clip();
  for(let i=0;i<13;i++){const a=i*2.4;const d=r*(.22+(i%4)*.16);const cx=x+Math.cos(a)*d,cy=y+Math.sin(a)*d;const rr=12+(i*13)%30;ellipse(ctx,cx,cy,rr,rr*.57,'rgba(74,119,139,.15)','rgba(233,244,245,.16)',2);ellipse(ctx,cx+3,cy+4,rr*.72,rr*.36,'rgba(83,127,145,.09)');}
  if(broken){line(ctx,[[x-r*.6,y-r*.8],[x-r*.23,y-r*.18],[x-r*.35,y+r*.4]],'#1a1036',12);line(ctx,[[x-r*.23,y-r*.18],[x+r*.4,y-r*.5],[x+r*.78,y-r*.27]],'#1a1036',11);line(ctx,[[x-r*.23,y-r*.18],[x+r*.3,y+r*.45]],'#1a1036',10);line(ctx,[[x-r*.23+7,y-r*.18],[x+r*.4,y-r*.5+7]],'#c8b3ff',2);}
  ctx.restore();
}

/** Draw the layered moonlit ocean backdrop. */
export function drawSea(ctx,time=0,{boss=false,phaseTwo=false,menu=false}={}) {
  const eclipse=boss&&phaseTwo;const drift=time*.00012;
  const sky=ctx.createLinearGradient(0,0,0,380);sky.addColorStop(0,eclipse?'#1a1036':'#031a28');sky.addColorStop(1,eclipse?'#38234f':'#0b4f5c');ctx.fillStyle=sky;ctx.fillRect(0,0,1280,720);
  for(let i=0;i<42;i++){const x=27+(i*173)%1230,y=62+(i*79)%209;ctx.globalAlpha=.22+(i%4)*.12;circle(ctx,x,y,i%7===0?1.8:1,C.moon);if(i%13===0){line(ctx,[[x-4,y],[x+4,y]],C.moon,1);line(ctx,[[x,y-4],[x,y+4]],C.moon,1);}}ctx.globalAlpha=1;
  ctx.save();ctx.beginPath();ctx.rect(0,0,1280,313);ctx.clip();moon(ctx,eclipse?828:637,eclipse?310:322,eclipse?226:232,eclipse);ctx.restore();
  if(eclipse){
    shape(ctx,[[651,144],[671,112],[684,147],[669,166]],'#bcc4e0','#9b7bff',2);shape(ctx,[[1007,179],[1037,168],[1049,201],[1020,211]],'#a8b6d2','#9b7bff',2);shape(ctx,[[781,80],[802,55],[820,88],[800,103]],'#d6d9ea','#9b7bff',2);
    for(const pts of [[[570,84],[543,137],[565,135],[527,218]],[[1127,92],[1096,143],[1114,141],[1081,212]],[[957,77],[941,116],[959,113],[935,157]]]){line(ctx,pts,'rgba(155,123,255,.22)',10);line(ctx,pts,'#bcadf7',2);}
  }
  shape(ctx,[[0,317],[39,303],[78,303],[106,285],[129,310],[188,317],[238,291],[267,286],[285,314],[354,312],[379,297],[411,317],[489,318],[514,303],[539,317],[1280,317],[1280,350],[0,350]],'#0a2638',null);
  shape(ctx,[[995,317],[1013,300],[1038,306],[1061,278],[1084,306],[1126,314],[1160,292],[1191,303],[1239,274],[1280,290],[1280,350],[995,350]],'#102c40',null);
  const bands=[['#0b4f5c',313,8],['#08405a',366,12],['#06283d',459,14],['#041e30',582,18]];
  bands.forEach(([color,yy,amp],i)=>{ctx.beginPath();ctx.moveTo(-20,yy);for(let x=-20;x<=1300;x+=16)ctx.lineTo(x,yy+Math.sin(x*.013+i*1.4+drift)*amp+Math.sin(x*.032+i)*amp*.22);ctx.lineTo(1300,720);ctx.lineTo(-20,720);ctx.closePath();ctx.fillStyle=color;ctx.fill();wave(ctx,-20,yy+1,1320,amp,eclipse?'rgba(183,155,226,.28)':'rgba(194,226,233,.28)',i*1.4+drift,2);});
  for(let i=0;i<15;i++){const y=323+i*15,w=41+i*9;const x=638-w/2+Math.sin(i*4.2)*24;ctx.globalAlpha=.26-i*.009;line(ctx,[[x,y],[x+w*.36,y],[x+w*.44,y+1]],'#b7dfe5',2+i%3);line(ctx,[[x+w*.6,y+2],[x+w,y+2]],'#b7dfe5',2);}ctx.globalAlpha=1;
  for(let i=0;i<13;i++){const y=355+i*27;wave(ctx,15+(i*137)%280,y,120+(i%3)*35,3,'rgba(160,209,217,.22)',i+drift,1.5);wave(ctx,831+(i*61)%220,y+9,113,4,'rgba(160,209,217,.2)',i,1.5);}
  for(let i=0;i<30;i++){const x=21+(i*163)%1232,y=112+(i*97)%420;const dy=Math.sin(drift+i)*7;ctx.globalAlpha=.16+(i%3)*.08;circle(ctx,x,y+dy,i%5===0?2:1.2,'#c5e4e8');}ctx.globalAlpha=1;
  for(let i=0;i<20;i++){const x=35+(i*193)%1210,y=363+(i*53)%222;line(ctx,[[x,y],[x+5,y-2]],'rgba(185,238,240,.32)',1.4);if(i%3===0)circle(ctx,x+8,y-6,1.5,'rgba(185,238,240,.38)');}
  if(eclipse){ctx.save();ctx.strokeStyle='rgba(206,193,232,.2)';ctx.lineWidth=1;for(let i=0;i<67;i++){const x=(i*139+time*.03)%1360-30,y=82+(i*71)%580;line(ctx,[[x,y],[x-13,y+35]],'rgba(206,193,232,.2)',1);}ctx.restore();}
  if(menu){ctx.fillStyle='rgba(2,19,31,.18)';ctx.fillRect(0,0,1280,720);}
}

/** A seam-stitched triangular sail and Maris, standing at the binding prow. */
export function drawBoat(ctx,time=0,{block=0,hp=null,maxHp=72}={}) {
  const bob=Math.sin(time*.002)*3;ctx.save();ctx.translate(260,420+bob);ctx.lineJoin='round';ctx.lineCap='round';
  ellipse(ctx,0,43,160,13,'rgba(0,10,23,.42)');wave(ctx,-168,45,335,5,'rgba(185,238,240,.55)',.3,3);wave(ctx,-129,56,260,3,'rgba(185,238,240,.3)',1,2);
  line(ctx,[[-50,1],[-50,-198]],'#052234',9);line(ctx,[[-50,1],[-50,-198]],'#bdd7d7',4);
  shape(ctx,[[-43,-190],[-43,-42],[78,-42]],'#e6dfc9','#162e3a',3);shape(ctx,[[-57,-179],[-126,-51],[-57,-51]],'#b65b4b','#162e3a',3);
  line(ctx,[[-40,-153],[45,-48]],'rgba(71,101,107,.35)',1.5);line(ctx,[[-40,-106],[4,-48]],'rgba(71,101,107,.35)',1.5);line(ctx,[[-43,-44],[78,-44]],'#f7f0dd',2);line(ctx,[[-58,-178],[-126,-51]],'#dfb8a0',2);
  circle(ctx,-13,-88,19,'#546e76');circle(ctx,-5,-94,17,'#e6dfc9');circle(ctx,-17,-71,2,'#546e76');
  line(ctx,[[-50,-195],[112,1]],'rgba(170,200,203,.55)',1.5);line(ctx,[[-50,-192],[-139,1]],'rgba(170,200,203,.55)',1.5);
  shape(ctx,[[39,-107],[30,-60],[15,-21],[61,-15],[83,-39],[65,-100]],'#a8c2ca','#102938',3);shape(ctx,[[48,-103],[64,-102],[78,-34],[65,-3],[29,-4],[40,-55]],'#cf614b','#142a35',3);shape(ctx,[[49,-75],[40,-25],[58,-34],[66,-13],[70,-69]],'#e77d61',null);
  line(ctx,[[45,-7],[43,4]],'#182d39',7);line(ctx,[[65,-5],[69,4]],'#182d39',7);
  circle(ctx,53,-119,15,'#e8b997','#132d3b',2.5);shape(ctx,[[37,-117],[37,-129],[48,-141],[65,-137],[73,-122],[62,-126],[53,-133],[47,-121]],'#dce7e8','#18313d',2);shape(ctx,[[39,-124],[35,-109],[28,-99],[43,-104],[49,-118]],'#c0d6dd','#18313d',2);
  line(ctx,[[63,-88],[83,-78],[104,-94]],'#152c37',13);line(ctx,[[63,-88],[83,-78],[104,-94]],'#dd7458',8);circle(ctx,107,-96,7,'#f4b294','#17313b',2);
  const bind=ctx.createRadialGradient(107,-98,1,107,-98,28);bind.addColorStop(0,'rgba(255,122,89,.42)');bind.addColorStop(1,'rgba(255,122,89,0)');ctx.fillStyle=bind;ctx.fillRect(79,-126,56,56);line(ctx,[[104,-101],[109,-110],[117,-106]],'#ffd6b8',2);circle(ctx,107,-98,12,null,'rgba(255,154,112,.65)',1.5);
  shape(ctx,[[-145,-1],[145,-10],[113,35],[66,47],[-75,43],[-116,25]],'#743d39','#051d2c',4);shape(ctx,[[-135,0],[134,-7],[110,12],[-108,18]],'#ba6650','#142a35',2);line(ctx,[[-114,25],[105,21]],'#cf8965',2);line(ctx,[[-91,36],[84,34]],'#a86651',2);line(ctx,[[-136,-1],[144,-10]],'#edc695',4);
  for(let i=0;i<5;i++)line(ctx,[[-82+i*41,18],[-73+i*38,40]],'rgba(19,34,40,.65)',1.5);
  line(ctx,[[-108,-4],[-108,-35]],'#172c35',3);const lamp=ctx.createRadialGradient(-108,-21,2,-108,-21,37);lamp.addColorStop(0,'rgba(255,201,77,.4)');lamp.addColorStop(1,'rgba(255,201,77,0)');ctx.fillStyle=lamp;ctx.fillRect(-145,-58,74,74);shape(ctx,[[-116,-30],[-100,-30],[-99,-13],[-117,-13]],'#dfac45','#192b34',2);line(ctx,[[-114,-34],[-102,-34]],'#ead8a3',2);line(ctx,[[-108,-29],[-108,-15]],'#ffe8a0',3);
  if(block>0){circle(ctx,131,31,18,'#184d6e','#78bee3',2);drawIcon(ctx,'shield',131,31,25,'#9ed6f0');}
  ctx.restore();
  if(hp!==null){
    ctx.save();ctx.beginPath();ctx.roundRect(124,472,145,51,9);ctx.fillStyle='rgba(3,26,40,.94)';ctx.fill();ctx.strokeStyle='rgba(185,218,225,.46)';ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle='#1a1424';ctx.fillRect(133,478,127,4);ctx.fillStyle='#e5484d';ctx.fillRect(133,478,127*Math.max(0,Math.min(1,hp/Math.max(1,maxHp))),4);
    ctx.font='800 16px system-ui,sans-serif';ctx.textAlign='left';ctx.fillStyle='#f3e6c8';ctx.fillText(`MARIS ${hp}/${maxHp}`,133,498);
    drawIcon(ctx,'shield',141,511,18,'#8cc9ec');ctx.font='800 16px system-ui,sans-serif';ctx.fillStyle='#b8dff0';ctx.fillText(`HULL ${block}`,156,517);ctx.restore();
  }
}

function eye(ctx,x,y,r=9,color=C.gold){circle(ctx,x,y,r+3,'rgba(255,201,77,.09)');circle(ctx,x,y,r,color,C.ink,2);ellipse(ctx,x+2,y,2.4,r*.7,'#102b3a');circle(ctx,x-3,y-3,2.3,'#fff4d2');}
/** Draw an original vector enemy anchored on its wave crest. */
export function drawCreature(ctx,enemy,x,y,scale=1,time=0){
  const id=String(enemy?.id||enemy?.name||'crab').toLowerCase();ctx.save();ctx.translate(x,y+Math.sin(time*.002+x)*3);ctx.scale(scale,scale);ctx.lineJoin='round';ctx.lineCap='round';
  const skin=ctx.createLinearGradient(-90,-180,110,5);skin.addColorStop(0,'#376777');skin.addColorStop(1,'#1d3a48');
  const violet=ctx.createLinearGradient(-90,-190,95,15);violet.addColorStop(0,'#574a80');violet.addColorStop(1,'#292c51');
  ellipse(ctx,0,14,110,13,'rgba(0,15,29,.34)');
  if(id.includes('guardian')){
    circle(ctx,0,-118,151,null,'rgba(183,159,241,.22)',3);circle(ctx,0,-118,138,null,'rgba(183,159,241,.13)',1);
    for(const side of [-1,1]){line(ctx,[[side*87,-81],[side*148,-30],[side*120,3]],'#071e31',22);line(ctx,[[side*87,-81],[side*148,-30],[side*120,3]],'#6b659d',15);line(ctx,[[side*147,-32],[side*137,-26]],'#bec7d9',3);}
    ellipse(ctx,0,-92,116,82,violet,C.ink,4);shape(ctx,[[-103,-91],[-80,-181],[-30,-147],[0,-220],[30,-147],[80,-181],[103,-91],[70,-23],[-70,-23]],'#34405f',C.ink,4);
    line(ctx,[[-100,-93],[-78,-178],[-30,-145],[0,-217]],'#b8d2dd',3);line(ctx,[[-75,-133],[0,-182],[75,-133]],'#776cab',7);
    shape(ctx,[[-69,-109],[-47,-134],[-10,-127],[0,-139],[13,-126],[50,-135],[73,-108],[56,-70],[-54,-70]],'#1c2c43','#7273a0',2);
    eye(ctx,-36,-105,14,C.coral);eye(ctx,36,-105,14,C.coral);shape(ctx,[[-40,-68],[-17,-54],[0,-65],[18,-53],[40,-68],[24,-37],[-24,-37]],'#0c192b','#71809e',2);
    shape(ctx,[[-27,-63],[-17,-54],[-13,-65]],'#d9d9d3',null);shape(ctx,[[17,-63],[24,-60],[19,-51]],'#d9d9d3',null);
    for(let i=-2;i<=2;i++){line(ctx,[[i*29,-36],[i*38,-2]],'#091d30',12);line(ctx,[[i*29,-36],[i*38,-2]],'#7b82aa',6);}
    for(const [xx,yy] of [[-80,-117],[-55,-148],[77,-94]])circle(ctx,xx,yy,3,'#7fffd4');
    if(enemy.phase>=2){for(const pts of [[[-53,-169],[-44,-151],[-57,-137],[-45,-117]],[[38,-145],[27,-128],[36,-114]],[[63,-81],[48,-69],[56,-52]],[[0,-202],[-9,-177],[2,-159]]]){line(ctx,pts,'rgba(255,233,168,.18)',9);line(ctx,pts,'#ffe9a8',2.4);}}
  } else if(id.includes('eel')){
    shape(ctx,[[-26,-173],[-48,-206],[-4,-193],[17,-214],[36,-177]],'#477a80',C.ink,3);
    ctx.beginPath();ctx.moveTo(-105,-3);ctx.bezierCurveTo(-60,-2,-65,-54,-23,-69);ctx.bezierCurveTo(15,-82,54,-55,78,-83);ctx.bezierCurveTo(127,-142,73,-212,17,-201);ctx.bezierCurveTo(-34,-205,-56,-163,-29,-142);ctx.bezierCurveTo(-13,-132,3,-144,20,-138);ctx.bezierCurveTo(55,-128,43,-110,17,-105);ctx.bezierCurveTo(-33,-104,-76,-100,-89,-59);ctx.bezierCurveTo(-94,-38,-89,-16,-105,-3);ctx.closePath();finish(ctx,skin,C.ink,4);
    ctx.beginPath();ctx.moveTo(-103,-4);ctx.bezierCurveTo(-80,-26,-88,-76,-43,-93);ctx.bezierCurveTo(-10,-104,47,-87,68,-118);ctx.strokeStyle='#abcad4';ctx.lineWidth=3;ctx.stroke();
    shape(ctx,[[39,-185],[74,-191],[99,-167],[111,-136],[79,-127],[42,-143]],'#315c68',C.ink,3);line(ctx,[[44,-184],[74,-188],[97,-165]],'#bdd4d9',3);eye(ctx,72,-164,10,C.gold);
    shape(ctx,[[85,-140],[111,-137],[89,-125],[68,-133]],'#101f2b','#d0c8af',1.5);shape(ctx,[[91,-138],[97,-137],[93,-130]],'#f1ddbb',null);
    shape(ctx,[[-23,-88],[-53,-59],[-48,-97]],'#4d8590',C.ink,2);shape(ctx,[[-42,-66],[-23,-40],[-20,-80]],'#3b6a78',C.ink,2);
    for(let i=0;i<4;i++)circle(ctx,-50+i*25,-88-Math.sin(i)*9,2.5,'#7fffd4');
  } else if(id.includes('herald')){
    for(const side of [-1,1]){shape(ctx,[[side*39,-156],[side*68,-203],[side*73,-168],[side*99,-184],[side*77,-143]],'#655889',C.ink,3);line(ctx,[[side*41,-158],[side*67,-198]],'#b6c4da',2.5);}
    ctx.beginPath();ctx.moveTo(-60,4);ctx.bezierCurveTo(-92,-71,-79,-154,-35,-190);ctx.quadraticCurveTo(0,-217,35,-190);ctx.bezierCurveTo(79,-154,92,-71,60,4);ctx.lineTo(31,-17);ctx.lineTo(0,13);ctx.lineTo(-31,-17);ctx.closePath();finish(ctx,violet,C.ink,4);
    ctx.beginPath();ctx.moveTo(-61,-4);ctx.bezierCurveTo(-87,-87,-64,-165,-32,-188);ctx.strokeStyle='#b0cad8';ctx.lineWidth=3;ctx.stroke();
    shape(ctx,[[-49,-140],[0,-181],[49,-140],[28,-87],[-28,-87]],'#282c48','#7b6c9a',2);eye(ctx,0,-133,17,C.gold);line(ctx,[[-28,-58],[0,-70],[28,-58]],'#8e82b3',3);
    for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*22,-30);ctx.quadraticCurveTo(i*30+7,7,i*27,20);ctx.strokeStyle=C.ink;ctx.lineWidth=11;ctx.stroke();ctx.strokeStyle='#635c86';ctx.lineWidth=6;ctx.stroke();}
    circle(ctx,-31,-155,3,'#7fffd4');circle(ctx,29,-155,3,'#7fffd4');
  } else if(id.includes('kraken')||id.includes('jelly')){
    const kraken=id.includes('kraken'),fill=kraken?'#603d64':skin;
    for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(i*18,-58);ctx.bezierCurveTo(i*29,-15,i*35+20,5,i*39,18);ctx.strokeStyle=C.ink;ctx.lineWidth=15;ctx.stroke();ctx.strokeStyle=kraken?'#89537c':'#3a6b78';ctx.lineWidth=10;ctx.stroke();}
    ctx.beginPath();ctx.moveTo(-77,-66);ctx.bezierCurveTo(-90,-191,90,-191,77,-66);ctx.quadraticCurveTo(43,-39,0,-59);ctx.quadraticCurveTo(-44,-39,-77,-66);ctx.closePath();finish(ctx,fill,C.ink,4);line(ctx,[[-75,-72],[-69,-114],[-50,-144],[-24,-157]],'#b3d0db',3);eye(ctx,-27,-100,10);eye(ctx,27,-100,10);circle(ctx,0,-134,3,'#7fffd4');
  } else if(id.includes('gull')){
    shape(ctx,[[-111,-72],[-44,-177],[-5,-122],[39,-177],[110,-72],[42,-90],[0,-66],[-42,-90]],'#567986',C.ink,4);line(ctx,[[-108,-74],[-44,-174],[-6,-120]],'#c9dadd',3);ellipse(ctx,0,-77,35,58,'#52717f',C.ink,3);circle(ctx,0,-125,28,'#9eb8bb',C.ink,3);eye(ctx,-6,-130,9);shape(ctx,[[21,-128],[57,-116],[22,-108]],'#d7ad66',C.ink,3);line(ctx,[[-17,-22],[-25,0]],'#a0b6b8',7);line(ctx,[[17,-22],[26,0]],'#a0b6b8',7);
  } else if(id.includes('wraith')){
    shape(ctx,[[-79,10],[-68,-91],[-36,-171],[0,-208],[36,-171],[68,-91],[79,10],[35,-12],[0,17],[-35,-12]],violet,C.ink,4);line(ctx,[[-77,6],[-65,-90],[-34,-170],[0,-205]],'#b7cadc',3);shape(ctx,[[-44,-121],[0,-161],[44,-121],[28,-86],[-28,-86]],'#1d233f','#756a9a',2);eye(ctx,-20,-119,10,'#b7a0fb');eye(ctx,20,-119,10,'#b7a0fb');
  } else if(id.includes('fish')){
    shape(ctx,[[-103,-81],[-40,-148],[29,-157],[67,-126],[109,-170],[103,-61],[66,-88],[15,-34],[-45,-40]],skin,C.ink,4);line(ctx,[[-100,-82],[-40,-145],[29,-154]],'#b2d1d9',3);shape(ctx,[[-23,-144],[-43,-183],[15,-153]],'#477c83',C.ink,3);eye(ctx,-47,-101,11);shape(ctx,[[-100,-83],[-78,-83],[-91,-70]],'#ecb88e',C.ink,2);
  } else if(id.includes('knight')){
    ellipse(ctx,0,-81,65,82,'#695851',C.ink,4);shape(ctx,[[-66,-112],[-47,-175],[0,-201],[47,-175],[66,-112],[40,-85],[-40,-85]],'#385264',C.ink,4);line(ctx,[[-64,-112],[-45,-172],[0,-198]],'#c4cfd0',3);line(ctx,[[-38,-133],[38,-133]],'#ad9a7f',5);eye(ctx,-22,-117,9);eye(ctx,22,-117,9);for(const side of [-1,1]){line(ctx,[[side*50,-64],[side*94,-8]],C.ink,17);line(ctx,[[side*50,-64],[side*94,-8]],'#967762',10);}shape(ctx,[[-25,-73],[0,-51],[25,-73]],'#b36e58',C.ink,2);
  } else {
    const brute=id.includes('brute'),shell=brute?'#646553':'#80534e';
    for(const side of [-1,1]){for(let i=0;i<3;i++){line(ctx,[[side*(36+i*16),-45],[side*(66+i*24),-15+i*9],[side*(83+i*19),4+i*6]],C.ink,12);line(ctx,[[side*(36+i*16),-45],[side*(66+i*24),-15+i*9],[side*(83+i*19),4+i*6]],shell,7);}line(ctx,[[side*66,-80],[side*106,-99],[side*119,-68]],C.ink,17);line(ctx,[[side*66,-80],[side*106,-99],[side*119,-68]],shell,11);shape(ctx,[[side*112,-66],[side*139,-109],[side*138,-59],[side*116,-44],[side*99,-64],[side*101,-89]],shell,C.ink,3);}
    shape(ctx,[[-88,-60],[-76,-127],[-38,-166],[38,-166],[76,-127],[88,-60],[59,-25],[-59,-25]],shell,C.ink,4);line(ctx,[[-86,-61],[-74,-125],[-37,-163]],'#bccdd0',3);eye(ctx,-30,-111,11);eye(ctx,30,-111,11);shape(ctx,[[-31,-71],[0,-58],[31,-71],[19,-42],[-19,-42]],'#251f2b','#ad7463',2);circle(ctx,-60,-90,3,'#7fffd4');circle(ctx,61,-90,3,'#7fffd4');
  }
  ctx.globalAlpha=.4;wave(ctx,-115,18,230,3,C.foam,x*.01,2);ctx.globalAlpha=1;ctx.restore();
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

