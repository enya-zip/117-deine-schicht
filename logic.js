export const meta={game:"117: Night Shift",minPlayers:1,maxPlayers:1};
const SIZE=2720,STEP=400,ORIGIN=160,ROAD=65;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angle=n=>Math.atan2(Math.sin(n),Math.cos(n));
const nearRoad=n=>ORIGIN+Math.round((n-ORIGIN)/STEP)*STEP;
function world(){
 const buildings=[],parks=[];
 for(let ix=0;ix<6;ix++)for(let iy=0;iy<6;iy++){
  const x=ORIGIN+ix*STEP+79,y=ORIGIN+iy*STEP+79;
  if((ix===2&&iy===3)||(ix===4&&iy===1)||(ix===0&&iy===0)){parks.push({x,y,w:242,h:242,kind:ix===4?"hospital":"park"});continue;}
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){
   const seed=ix*91+iy*47+a*13+b*29;
   buildings.push({x:x+a*127,y:y+b*127,w:104+(seed%9),h:103+(seed%11),z:24+seed%44,tone:seed%5,seed,kind:ix===0&&iy===4&&a===0&&b===1?"station":seed%17===0?"cafe":"home"});
  }
 }
 return {size:SIZE,buildings,parks,roads:[160,560,960,1360,1760,2160,2560]};
}
function traffic(){
 return Array.from({length:20},(_,i)=>({x:160+(i%6)*400+((i%2)?24:-24),y:160+((i*271)%2300),axis:i%2,dir:i%4<2?1:-1,speed:48+(i*17)%36,color:i%6}));
}
function suspectPoint(t){
 const pts=[{x:960,y:1736},{x:960,y:1336},{x:1784,y:1336},{x:1784,y:2184},{x:936,y:2184},{x:936,y:1736}];
 let d=t*78/1000;const lengths=pts.map((p,i)=>dist(p,pts[(i+1)%pts.length]));const total=lengths.reduce((a,b)=>a+b,0);d%=total;
 for(let i=0;i<pts.length;i++){if(d<=lengths[i]){const p=pts[i],q=pts[(i+1)%pts.length],f=d/lengths[i];return{x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f,a:Math.atan2(q.y-p.y,q.x-p.x)};}d-=lengths[i];}
 return{x:960,y:1736,a:-Math.PI/2};
}
export function setup(players){
 return{player:players[0]||"driver",status:"ready",mode:"shift",world:world(),car:{x:184,y:2184,a:0,vx:0,vy:0,speed:0,health:100},traffic:traffic(),suspect:suspectPoint(0),siren:false,time:0,mission:0,checkpoint:0,hold:0,progress:0,score:0,solved:0,distance:0,cooldown:0,resetCooldown:0,notice:"welcome",noticeTime:0,event:0,chaseTime:0,carStyle:0};
}
export function validateAction(s,id,a){
 if(!s||id!==s.player||!a||typeof a!=="object")return{ok:false,error:"player"};
 if(a.type==="start")return s.status==="ready"&&["shift","free"].includes(a.mode)&&Number.isInteger(a.mission)&&a.mission>=0&&a.mission<=2?{ok:true}:{ok:false,error:"start"};
 if(s.status!=="playing")return{ok:false,error:"state"};
 if(a.type==="siren")return{ok:true};
 if(a.type==="reset")return s.resetCooldown<=0?{ok:true}:{ok:false,error:"cooldown"};
 if(a.type==="tick"&&Number.isFinite(a.dt)&&a.dt>0&&a.dt<=50&&Number.isFinite(a.steer)&&a.steer>=-1&&a.steer<=1&&Number.isFinite(a.throttle)&&a.throttle>=-1&&a.throttle<=1&&typeof a.brake==="boolean"&&(a.heading===null||(Number.isFinite(a.heading)&&a.heading>=-Math.PI&&a.heading<=Math.PI)))return{ok:true};
 return{ok:false,error:"input"};
}
function tell(s,key){s.notice=key;s.noticeTime=1500;s.event++;}
function advance(s){
 s.score+=500+Math.round(s.car.health*2);s.solved++;s.hold=0;s.progress=0;s.car.health=Math.min(100,s.car.health+18);
 if(s.mission===0){s.mission=1;s.chaseTime=0;tell(s,"chase");}
 else if(s.mission===1){s.mission=2;s.checkpoint=0;tell(s,"rescue");}
 else{s.status="won";s.score+=Math.max(0,Math.round((180000-s.time)/1000))*4;tell(s,"finished");}
}
export function applyAction(state,id,a){
 if(!validateAction(state,id,a).ok)return state;
 const s={...state,car:{...state.car}};
 if(a.type==="start"){
  s.status="playing";s.mode=a.mode;s.mission=a.mission;s.carStyle=a.carStyle===1?1:0;
  if(a.mission===1){s.car.x=984;s.car.y=1960;s.car.a=-Math.PI/2;}
  if(a.mission===2){s.car.x=1384;s.car.y=984;s.car.a=0;}
  return s;
 }
 if(a.type==="siren"){s.siren=!s.siren;return s;}
 if(a.type==="reset"){
  const c=s.car,rx=clamp(nearRoad(c.x),160,2560),ry=clamp(nearRoad(c.y),160,2560);
  if(Math.abs(c.x-rx)<Math.abs(c.y-ry)){c.x=rx+24;c.a=-Math.PI/2;}else{c.y=ry+24;c.a=0;}
  c.speed=0;c.vx=0;c.vy=0;s.score=Math.max(0,s.score-50);s.resetCooldown=3000;tell(s,"reset");return s;
 }
 const dt=a.dt/1000,c=s.car,old={x:c.x,y:c.y},oldSpeed=c.speed;
 s.time+=a.dt;s.noticeTime=Math.max(0,s.noticeTime-a.dt);s.cooldown=Math.max(0,s.cooldown-a.dt);s.resetCooldown=Math.max(0,s.resetCooldown-a.dt);
 const offRoad=Math.min(Math.abs(c.x-nearRoad(c.x)),Math.abs(c.y-nearRoad(c.y)))>ROAD;
 const maxSpeed=offRoad?100:235;
 // Directional arcade driving: no delayed lateral velocity or handbrake drift.
 // Slow down into a tight turn, then accelerate along the chosen screen direction.
 if(a.heading!==null){
  const diff=angle(a.heading-c.a);
  c.a=angle(c.a+clamp(diff,-7.5*dt,7.5*dt));
  const turn=clamp(Math.cos(diff),0,1);
  const target=a.brake?0:Math.max(0,a.throttle)*maxSpeed*(.16+.84*turn*turn);
  c.speed+=clamp(target-c.speed,-900*dt,420*dt);
 }else{
  c.a=angle(c.a+a.steer*3.2*dt*(c.speed<-2?-1:1));
  const target=a.brake?0:a.throttle*maxSpeed;
  c.speed+=clamp(target-c.speed,-900*dt,420*dt);
 }
 if(a.brake)c.speed+=clamp(-c.speed,-980*dt,980*dt);
 if(Math.abs(c.speed)<.5)c.speed=0;
 c.speed=clamp(c.speed,-70,maxSpeed);
 c.vx=Math.cos(c.a)*c.speed;c.vy=Math.sin(c.a)*c.speed;
 c.x+=c.vx*dt;c.y+=c.vy*dt;
 let hit=c.x<85||c.x>SIZE-85||c.y<85||c.y>SIZE-85;
 if(!hit)for(const b of s.world.buildings){if(c.x>b.x-15&&c.x<b.x+b.w+15&&c.y>b.y-15&&c.y<b.y+b.h+15){hit=true;break;}}
 if(hit){c.x=old.x;c.y=old.y;c.speed=-oldSpeed*.2;c.vx=-c.vx*.15;c.vy=-c.vy*.15;
  if(s.cooldown<=0&&Math.abs(oldSpeed)>25){c.health-=Math.min(13,Math.abs(oldSpeed)*.055);s.cooldown=1000;tell(s,"collision");}}
 s.distance+=Math.hypot(c.x-old.x,c.y-old.y);
 s.traffic=s.traffic.map(t=>{
  const n={...t};const yieldFactor=s.siren&&dist(c,n)<240?.32:1;
  if(n.axis===0){n.y+=n.dir*n.speed*dt*yieldFactor;n.a=n.dir>0?Math.PI/2:-Math.PI/2;if(n.y>2635)n.y=85;if(n.y<85)n.y=2635;}
  else {n.x+=n.dir*n.speed*dt*yieldFactor;n.y=ORIGIN+((Math.floor(t.speed)%6))*STEP+(n.dir>0?24:-24);n.a=n.dir>0?0:Math.PI;if(n.x>2635)n.x=85;if(n.x<85)n.x=2635;}
  if(dist(c,n)<30&&s.cooldown<=0){c.health-=Math.min(10,3+Math.abs(c.speed)*.035);c.speed*=.4;s.cooldown=1300;tell(s,"collision");}
  return n;
 });
 if(s.mode==="shift"){
  if(s.mission===0){
   const targets=[{x:560,y:2184},{x:984,y:2160},{x:984,y:1760}];
   if(dist(c,targets[s.checkpoint])<72){s.checkpoint++;s.score+=150;tell(s,"checkpoint");if(s.checkpoint===3)advance(s);}
  }else if(s.mission===1){
   s.chaseTime+=a.dt;s.suspect=suspectPoint(s.chaseTime);
   if(dist(c,s.suspect)<180&&s.siren)s.hold+=a.dt;else s.hold=Math.max(0,s.hold-a.dt*.3);
   s.progress=clamp(s.hold/6500,0,1);if(s.progress>=1)advance(s);
  }else{
   const target=s.checkpoint===0?{x:1784,y:960}:{x:2160,y:760};
   if(dist(c,target)<85&&Math.abs(c.speed)<35)s.hold+=a.dt;else s.hold=0;
   s.progress=clamp(s.hold/1600,0,1);
   if(s.progress>=1){if(s.checkpoint===0){s.checkpoint=1;s.hold=0;s.progress=0;s.score+=250;tell(s,"hospital");}else advance(s);}
  }
  if(s.time>=180000&&s.status==="playing"){s.status="lost";tell(s,"timeUp");}
 }
 if(c.health<=0){c.health=0;s.status="lost";tell(s,"wrecked");}
 return s;
}
export function isGameOver(s){return s.status==="won"||s.status==="lost"?{over:true,winner:s.status==="won"?s.player:null,score:s.score}:{over:false};}
export function viewFor(s,id){return id===s.player?s:null;}

