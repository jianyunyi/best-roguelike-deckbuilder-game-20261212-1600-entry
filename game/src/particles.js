/* Lightweight deterministic spray, sparks and impact rings for combat. */

export function createParticles(){return {items:[],serial:1};}

/** Add a short radial impact burst at the hit point. */
export function addBurst(system,x,y,color='#b9eef0',amount=16,seed=0){
  const serial=system.serial++;let state=(Math.floor(seed)||serial)*1664525+1013904223;const random=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;};
  for(let i=0;i<amount;i++){const a=random()*Math.PI*2,speed=35+random()*190,life=.35+random()*.6;system.items.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-28,life,max:life,size:2+random()*5,color,spin:random()*6.28});}
  system.items.push({x,y,vx:0,vy:0,life:.28,max:.28,size:12+amount,color,ring:true});
  if(system.items.length>240)system.items.splice(0,system.items.length-240);
}

/** Advance effects using elapsed seconds. */
export function updateParticles(system,dt){
  const step=Math.min(.06,Math.max(0,dt));for(let i=system.items.length-1;i>=0;i--){const p=system.items[i];p.life-=step;if(p.life<=0){system.items.splice(i,1);continue;}p.x+=p.vx*step;p.y+=p.vy*step;p.vy+=150*step;p.vx*=Math.pow(.22,step);p.spin+=step*5;}
}

/** Paint bright outlined droplets and soft impact rings. */
export function drawParticles(ctx,system){
  ctx.save();for(const p of system.items){const fade=Math.max(0,p.life/p.max);ctx.globalAlpha=fade;if(p.ring){ctx.beginPath();ctx.arc(p.x,p.y,p.size*(1-fade)+8,0,Math.PI*2);ctx.strokeStyle=p.color;ctx.lineWidth=2+fade*2;ctx.stroke();continue;}ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.spin);ctx.fillStyle=p.color;ctx.strokeStyle='rgba(4,28,42,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-p.size);ctx.lineTo(p.size*.7,0);ctx.lineTo(0,p.size);ctx.lineTo(-p.size*.7,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}ctx.restore();
}

