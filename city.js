const TAU=Math.PI*2;
const policeArt=new Image();policeArt.src="./assets/night-valais-police.webp";
export const loadCarArt=()=>policeArt.decode().catch(()=>{});
const palette=["#626d81","#9b7678","#85877a","#526775","#746580"];
const roof=["#8b737b","#b47c70","#8c9391","#6f8d98","#8d7d97"];
function rounded(c,x,y,w,h,r=4){c.beginPath();c.roundRect(x,y,w,h,r);}
export class CityRenderer{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext("2d",{alpha:false});this.camera={x:184,y:2184};this.zoom=1;this.w=0;this.h=0;this.skids=[];this.lastSkid=0;this.ready=false;this.shake=0;}
 init(world){
  this.world=world;this.base=document.createElement("canvas");this.base.width=this.base.height=2720;
  const c=this.base.getContext("2d");c.fillStyle="#293442";c.fillRect(0,0,2720,2720);
  for(const x of world.roads){
   c.fillStyle="#66717e";c.fillRect(x-76,70,152,2580);c.fillRect(70,x-76,2580,152);
   c.fillStyle="#1b2637";c.fillRect(x-61,70,122,2580);c.fillRect(70,x-61,2580,122);
   c.strokeStyle="#9da2a3";c.lineWidth=1;c.setLineDash([]);
   for(const o of [-57,57]){c.beginPath();c.moveTo(x+o,70);c.lineTo(x+o,2650);c.moveTo(70,x+o);c.lineTo(2650,x+o);c.stroke();}
   c.strokeStyle="#b7a880";c.lineWidth=2;c.setLineDash([19,17]);c.beginPath();c.moveTo(x,70);c.lineTo(x,2650);c.moveTo(70,x);c.lineTo(2650,x);c.stroke();
  }
  c.setLineDash([]);
  for(const x of world.roads)for(const y of world.roads){
   c.fillStyle="#1b2637";c.fillRect(x-59,y-59,118,118);
   for(let i=-4;i<=4;i++){
    c.fillStyle="#b6babc";c.globalAlpha=.55;c.fillRect(x+i*10-3,y-87,6,19);c.fillRect(x+i*10-3,y+68,6,19);
    c.fillRect(x-87,y+i*10-3,19,6);c.fillRect(x+68,y+i*10-3,19,6);
   }c.globalAlpha=1;
   c.strokeStyle="#d2b983";c.lineWidth=2;for(const a of [-1,1]){c.beginPath();c.moveTo(x+a*47,y+a*42);c.lineTo(x+a*47,y+a*57);c.stroke();}
  }
  // Fixed seeded asphalt texture: visual only, never simulation randomness.
  let seed=7127;for(let i=0;i<85000;i++){seed=(seed*1664525+1013904223)>>>0;const x=seed%2720;seed=(seed*1664525+1013904223)>>>0;const y=seed%2720;c.fillStyle=i%2?"rgba(255,255,255,.035)":"rgba(0,0,0,.05)";c.fillRect(x,y,1+(i%3),1);}
  for(const p of world.parks){
   c.fillStyle=p.kind==="hospital"?"#79929d":"#345852";rounded(c,p.x,p.y,p.w,p.h,12);c.fill();
   c.fillStyle="#779084";c.fillRect(p.x+105,p.y,30,p.h);c.fillRect(p.x,p.y+105,p.w,30);
   if(p.kind==="hospital"){c.fillStyle="#dce6df";rounded(c,p.x+50,p.y+40,140,145,7);c.fill();c.fillStyle="#e65b66";c.fillRect(p.x+105,p.y+77,32,76);c.fillRect(p.x+83,p.y+99,76,32);}
   else{c.fillStyle="#647e83";c.beginPath();c.ellipse(p.x+120,p.y+120,47,36,0,0,TAU);c.fill();c.strokeStyle="#b1c3bb";c.lineWidth=5;c.stroke();c.fillStyle="#65abc0";c.beginPath();c.ellipse(p.x+120,p.y+120,34,25,0,0,TAU);c.fill();}
  }
  c.font="600 16px Arial";c.textAlign="center";c.fillStyle="rgba(225,219,212,.35)";
  c.fillText("AVENUE DU RHÔNE",1360,2170);c.fillText("RUE DES VIGNES",1360,1370);c.fillText("AVENUE DE LA GARE",1360,570);
  c.fillStyle="#153e52";c.fillRect(2660,0,60,2720);for(let i=0;i<90;i++){c.fillStyle=i%2?"#1b5366":"#276276";c.fillRect(2670+(i%4)*10,i*31,22,2);}
  this.trees=[];for(const p of world.parks)for(let i=0;i<10;i++){if(p.kind==="hospital")continue;this.trees.push({x:p.x+24+(i%5)*48,y:p.y+(i<5?28:214),r:14+i%3*2});}
  for(const b of world.buildings){if(b.seed%3===0)this.trees.push({x:b.x+b.w+12,y:b.y+b.h-8,r:9});}
  this.ready=true;
 }
 resize(){const r=this.canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(this.w===r.width&&this.h===r.height)return;this.w=r.width;this.h=r.height;this.canvas.width=Math.round(r.width*d);this.canvas.height=Math.round(r.height*d);this.dpr=d;}
 project(x,y){return{x:(x-this.camera.x)*this.zoom+this.w/2,y:(y-this.camera.y)*this.zoom*.8+this.h*.54};}
 render(s,t,reduced=false,preview=false){
  if(!this.ready)this.init(s.world);this.resize();const c=this.ctx,w=this.w,h=this.h;if(!w||!h)return;
  const targetX=s.car.x+Math.cos(s.car.a)*Math.abs(s.car.speed)*.30,targetY=s.car.y+Math.sin(s.car.a)*Math.abs(s.car.speed)*.30;
  const frame=Math.min(50,t-(this.lastFrame||t-16.67));this.lastFrame=t;const follow=1-Math.exp(-frame/130);this.camera.x+=(targetX-this.camera.x)*follow;this.camera.y+=(targetY-this.camera.y)*follow;
  this.zoom=w<600?1.04:1.12;
  c.setTransform(this.dpr,0,0,this.dpr,0,0);c.fillStyle="#0e1c2e";c.fillRect(0,0,w,h);
  c.save();c.translate(w/2,h*.54);c.scale(this.zoom,this.zoom*.8);c.translate(-this.camera.x,-this.camera.y);
  c.drawImage(this.base,0,0);
  if(Math.abs(s.car.speed)>65&&t-this.lastSkid>80&&Math.hypot(s.car.vx-Math.cos(s.car.a)*s.car.speed,s.car.vy-Math.sin(s.car.a)*s.car.speed)>23){
   this.skids.push({x:s.car.x,y:s.car.y,a:s.car.a});if(this.skids.length>180)this.skids.shift();this.lastSkid=t;
  }
  c.strokeStyle="rgba(6,10,18,.5)";c.lineWidth=3;for(const p of this.skids){c.save();c.translate(p.x,p.y);c.rotate(p.a);c.beginPath();c.moveTo(-20,-10);c.lineTo(-11,-10);c.moveTo(-20,10);c.lineTo(-11,10);c.stroke();c.restore();}
  const target=this.target(s);
  if(target&&!preview){
   this.route(c,s.car,target,t);
   const pulse=reduced?1:1+Math.sin(t/260)*.12;
   c.save();c.translate(target.x,target.y);c.scale(pulse,pulse);c.fillStyle=s.mission===1?"rgba(244,117,120,.14)":"rgba(244,192,112,.15)";c.strokeStyle=s.mission===1?"#f7757c":"#f5ca86";c.lineWidth=3;c.beginPath();c.arc(0,0,s.mission===1?43:60,0,TAU);c.fill();c.stroke();
   c.setLineDash([5,7]);c.beginPath();c.arc(0,0,68,0,TAU);c.stroke();c.setLineDash([]);c.restore();
  }
  for(const v of s.traffic)this.headlights(c,v.x,v.y,v.a||0,.16);
  this.headlights(c,s.car.x,s.car.y,s.car.a,.6);
  const entities=[];
  const left=this.camera.x-w/this.zoom/2-160,right=this.camera.x+w/this.zoom/2+160,top=this.camera.y-h/this.zoom*.8-180,bottom=this.camera.y+h/this.zoom*.8+180;
  for(const b of s.world.buildings)if(b.x+b.w>left&&b.x<right&&b.y+b.h>top&&b.y<bottom)entities.push({y:b.y+b.h,type:"building",data:b});
  for(const tree of this.trees)if(tree.x>left&&tree.x<right&&tree.y>top&&tree.y<bottom)entities.push({y:tree.y,type:"tree",data:tree});
  for(const car of s.traffic)if(car.x>left&&car.x<right&&car.y>top&&car.y<bottom)entities.push({y:car.y,type:"car",data:car});
  if(s.mission===1&&s.mode==="shift")entities.push({y:s.suspect.y,type:"suspect",data:s.suspect});
  if(s.mission===2&&s.checkpoint===0&&s.mode==="shift")entities.push({y:936,type:"crash",data:{x:1810,y:936,a:.65}});
  entities.push({y:s.car.y,type:"player",data:s.car});
  entities.sort((a,b)=>a.y-b.y);
  for(const e of entities){
   if(e.type==="building")this.building(c,e.data);
   else if(e.type==="tree")this.tree(c,e.data);
   else this.car(c,e.data,e.type,s.siren,t,reduced,s.carStyle);
  }
  // Pavement lamps: warm pools ground the night-time streets.
  for(const x of s.world.roads)for(const y of s.world.roads){
   if(x<left||x>right||y<top||y>bottom)continue;
   for(const o of [-1,1]){
    const lx=x+o*72,ly=y+o*72;c.fillStyle="rgba(255,195,108,.06)";c.beginPath();c.ellipse(lx,ly,28,18,0,0,TAU);c.fill();
    c.strokeStyle="#1b2634";c.lineWidth=3;c.beginPath();c.moveTo(lx,ly);c.lineTo(lx-3,ly-24);c.lineTo(lx+6,ly-24);c.stroke();c.fillStyle="#f6d599";c.fillRect(lx+3,ly-25,7,3);
   }
  }
  c.restore();
  const grad=c.createRadialGradient(w/2,h*.5,w*.1,w/2,h*.5,Math.max(w,h)*.75);grad.addColorStop(0,"rgba(11,18,32,0)");grad.addColorStop(1,"rgba(3,10,24,.42)");c.fillStyle=grad;c.fillRect(0,0,w,h);
  if(target&&!preview){const p=this.project(target.x,target.y),edge={x:Math.max(24,Math.min(w-24,p.x)),y:Math.max(24,Math.min(h-24,p.y))};
   if(Math.abs(p.x-edge.x)>10||Math.abs(p.y-edge.y)>10){const a=Math.atan2(p.y-edge.y,p.x-edge.x);c.save();c.translate(edge.x,edge.y);c.rotate(a);c.fillStyle="#f5c77e";c.beginPath();c.moveTo(12,0);c.lineTo(-8,-8);c.lineTo(-4,0);c.lineTo(-8,8);c.closePath();c.fill();c.restore();}
  }
 }
 target(s){if(s.practiceTarget)return s.practiceTarget;if(s.mode==="free")return null;if(s.mission===0)return[{x:560,y:2184},{x:984,y:2160},{x:984,y:1760}][s.checkpoint]||null;if(s.mission===1)return s.suspect;return s.checkpoint===0?{x:1784,y:960}:{x:2160,y:760};}
 route(c,car,target,t){
  let sx=160+Math.round((car.x-160)/400)*400,sy=160+Math.round((car.y-160)/400)*400;
  let tx=160+Math.round((target.x-160)/400)*400,ty=160+Math.round((target.y-160)/400)*400;
  const vertical=Math.abs(car.x-sx)<Math.abs(car.y-sy);
  const pts=vertical?[{x:car.x,y:car.y},{x:sx,y:car.y},{x:sx,y:ty},{x:tx,y:ty},{x:target.x,y:target.y}]:[{x:car.x,y:car.y},{x:car.x,y:sy},{x:tx,y:sy},{x:tx,y:ty},{x:target.x,y:target.y}];
  c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.strokeStyle="rgba(250,197,116,.15)";c.lineWidth=13;c.stroke();c.strokeStyle="#eac380";c.lineWidth=2;c.setLineDash([9,13]);c.lineDashOffset=-t/50;c.stroke();c.setLineDash([]);
 }
 building(c,b){
  const dx=-b.z*.25,dy=-b.z*.75,x=b.x,y=b.y,w=b.w,h=b.h;
  c.fillStyle="rgba(3,8,18,.3)";c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w+b.z*.6,y+h+b.z*.6);c.lineTo(x+b.z*.6,y+h+b.z*.6);c.closePath();c.fill();
  c.fillStyle=palette[b.tone];c.beginPath();c.moveTo(x,y+h);c.lineTo(x+w,y+h);c.lineTo(x+w+dx,y+h+dy);c.lineTo(x+dx,y+h+dy);c.closePath();c.fill();
  c.fillStyle="#394658";c.beginPath();c.moveTo(x+w,y);c.lineTo(x+w,y+h);c.lineTo(x+w+dx,y+h+dy);c.lineTo(x+w+dx,y+dy);c.closePath();c.fill();
  for(let row=0;row<Math.floor(b.z/14);row++)for(let col=0;col<7;col++){
   c.fillStyle=(row+col+b.seed)%4===0?"#e4c593":"#384658";c.fillRect(x+8+col*14+dx*.5,y+h-9-row*10,6,5);
  }
  c.fillStyle=roof[b.tone];c.strokeStyle="#a69ca0";c.lineWidth=1;rounded(c,x+dx,y+dy,w,h,2);c.fill();c.stroke();
  c.strokeStyle="rgba(31,40,53,.26)";c.lineWidth=2;for(let k=10;k<w;k+=12){c.beginPath();c.moveTo(x+dx+k,y+dy+3);c.lineTo(x+dx+k,y+dy+h-3);c.stroke();}
  c.fillStyle="rgba(227,205,197,.2)";c.fillRect(x+dx+3,y+dy+3,w-6,4);
  c.fillStyle="#495b6b";c.fillRect(x+dx+15,y+dy+19,22,15);c.fillStyle="#a4b4b6";c.fillRect(x+dx+14,y+dy+16,22,15);c.strokeStyle="#526474";c.strokeRect(x+dx+17,y+dy+19,16,9);
  if(b.seed%3===0){c.fillStyle="#34455f";c.fillRect(x+dx+48,y+dy+28,37,30);c.strokeStyle="#718ca6";for(let j=0;j<4;j++){c.beginPath();c.moveTo(x+dx+49+j*9,y+dy+28);c.lineTo(x+dx+49+j*9,y+dy+58);c.stroke();}c.beginPath();c.moveTo(x+dx+48,y+dy+43);c.lineTo(x+dx+85,y+dy+43);c.stroke();}
  if(b.kind==="station"){c.fillStyle="#214b79";c.fillRect(x+dx+10,y+dy+h-23,w-20,15);c.fillStyle="#f0f2e7";c.font="bold 9px Arial";c.textAlign="center";c.fillText("POLICE",x+dx+w/2,y+dy+h-12);}
  if(b.kind==="cafe"){c.fillStyle="#c58178";c.fillRect(x+5,y+h-4,w-10,8);c.fillStyle="#f2d5b8";for(let z=8;z<w-10;z+=12)c.fillRect(x+z,y+h-4,5,8);}
 }
 tree(c,p){c.fillStyle="rgba(1,10,21,.3)";c.beginPath();c.ellipse(p.x+7,p.y+5,p.r,p.r*.65,0,0,TAU);c.fill();c.fillStyle="#4c403c";c.fillRect(p.x-2,p.y-15,4,16);c.fillStyle="#315b50";c.beginPath();c.arc(p.x,p.y-16,p.r,0,TAU);c.fill();c.fillStyle="#517d68";c.beginPath();c.arc(p.x-4,p.y-20,p.r*.7,0,TAU);c.fill();}
 headlights(c,x,y,a,alpha){c.save();c.translate(x,y);c.rotate(a);const g=c.createLinearGradient(15,0,160,0);g.addColorStop(0,"rgba(205,227,236,"+alpha+")");g.addColorStop(1,"rgba(205,227,236,0)");c.fillStyle=g;c.beginPath();c.moveTo(18,-10);c.lineTo(160,-45);c.lineTo(160,45);c.lineTo(18,10);c.closePath();c.fill();c.restore();}
 car(c,v,type,siren,t,reduced,style=0){
  const police=type==="player",suspect=type==="suspect";
  c.save();c.translate(v.x,v.y);c.rotate(v.a||0);if(police)c.scale(1.22,1.22);
  c.fillStyle="rgba(0,5,14,.42)";rounded(c,-26,-10,52,27,7);c.fill();
  if(police&&policeArt.complete&&policeArt.naturalWidth){
   c.drawImage(policeArt,-29,-14.5,58,29);c.filter="none";
   if(siren){
    const on=reduced||Math.floor(t/180)%2===0;
    c.fillStyle=on?"#c7f7ff":"#369dff";c.fillRect(-2,-9,3,5);c.fillStyle=on?"#369dff":"#c7f7ff";c.fillRect(-2,4,3,5);
    const glow=c.createRadialGradient(0,0,2,0,0,60);glow.addColorStop(0,"rgba(58,157,255,.35)");glow.addColorStop(1,"rgba(58,157,255,0)");c.fillStyle=glow;c.fillRect(-60,-60,120,120);
   }
   c.restore();return;
  }
  c.fillStyle="#0b1320";for(const x of [-17,13])for(const y of [-14,10])rounded(c,x,y,10,5,2),c.fill();
  const color=police?"#dce4e4":suspect?"#bd494f":["#b6b8bc","#b48b6f","#687f9c","#995f69","#7b9290","#d3b896"][v.color||0];
  c.fillStyle=color;rounded(c,-24,-11,48,22,5);c.fill();c.strokeStyle="#0d1b2d";c.lineWidth=1.2;c.stroke();
  c.fillStyle=police?"#ff4c17":"rgba(255,255,255,.12)";rounded(c,8,-9,13,18,2);c.fill();
  c.fillStyle="#132c40";c.beginPath();c.moveTo(6,-9);c.lineTo(10,-7);c.lineTo(10,7);c.lineTo(6,9);c.closePath();c.fill();
  c.fillStyle="#20384f";rounded(c,-15,-8,8,16,2);c.fill();c.fillStyle=police?"#e7e9e7":color;rounded(c,-7,-8,13,16,2);c.fill();
  c.strokeStyle="rgba(229,244,248,.5)";c.lineWidth=1;c.beginPath();c.moveTo(-18,-10);c.lineTo(17,-10);c.stroke();
  c.fillStyle="#edf9fb";c.fillRect(20,-9,3,5);c.fillRect(20,4,3,5);c.fillStyle="#e76d73";c.fillRect(-24,-9,2,5);c.fillRect(-24,4,2,5);
  if(police){
   c.fillStyle="#ff4c17";c.fillRect(-5,-12,12,3);c.fillRect(-5,9,12,3);
   c.fillStyle="#152c43";c.fillRect(-3,-9,5,18);const flash=reduced?true:Math.floor(t/180)%2===0;
   c.fillStyle=siren?(flash?"#69d8ff":"#2a6eec"):"#366ba2";c.fillRect(-3,-9,5,7);c.fillStyle=siren?(!flash?"#69d8ff":"#2a6eec"):"#366ba2";c.fillRect(-3,2,5,7);
   if(siren){const g=c.createRadialGradient(0,0,1,0,0,48);g.addColorStop(0,"rgba(64,160,255,.34)");g.addColorStop(1,"rgba(64,160,255,0)");c.fillStyle=g;c.fillRect(-48,-48,96,96);}
  }c.restore();
  if(suspect){c.fillStyle="#ed8f92";c.beginPath();c.moveTo(v.x,v.y-32);c.lineTo(v.x-6,v.y-42);c.lineTo(v.x+6,v.y-42);c.closePath();c.fill();}
 }
 minimap(canvas,s,large=false){
  const c=canvas.getContext("2d"),size=large?560:240;canvas.width=canvas.height=size;const scale=size/2720;c.clearRect(0,0,size,size);c.fillStyle="#121e30";c.fillRect(0,0,size,size);
  c.save();c.scale(scale,scale);c.fillStyle="#2d3c50";for(const b of s.world.buildings)c.fillRect(b.x,b.y,b.w,b.h);
  c.strokeStyle="#7a8793";c.lineWidth=large?16:24;for(const x of s.world.roads){c.beginPath();c.moveTo(x,80);c.lineTo(x,2640);c.moveTo(80,x);c.lineTo(2640,x);c.stroke();}
  const target=this.target(s);if(target){c.fillStyle="#f1be74";c.beginPath();c.arc(target.x,target.y,large?42:75,0,TAU);c.fill();}
  c.translate(s.car.x,s.car.y);c.rotate(s.car.a);c.fillStyle="#a9eaff";c.strokeStyle="#0a172b";c.lineWidth=20;c.beginPath();c.moveTo(large?55:95,0);c.lineTo(-45,-40);c.lineTo(-25,0);c.lineTo(-45,40);c.closePath();c.stroke();c.fill();c.restore();
 }
}

