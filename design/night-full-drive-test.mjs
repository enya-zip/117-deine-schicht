import assert from 'node:assert/strict';
import {setup,applyAction} from '../app/src/logic.js';
let s=applyAction(setup(['p']),'p',{type:'start',mode:'shift',mission:0});
let n=0;
function tick(heading,throttle,brake){s=applyAction(s,'p',{type:'tick',dt:1000/60,steer:0,throttle,brake,heading});n++;}
function drive(x,y){
 let steps=0;while(Math.hypot(s.car.x-x,s.car.y-y)>28&&steps++<1800&&s.status==='playing'){
  const d=Math.hypot(s.car.x-x,s.car.y-y),heading=Math.atan2(y-s.car.y,x-s.car.x),diff=Math.atan2(Math.sin(heading-s.car.a),Math.cos(heading-s.car.a));
  tick(heading,d>130?1:.35,(d<130&&s.car.speed>60)||(Math.abs(diff)>.5&&s.car.speed>65));
 }
 assert(steps<1800&&s.status!=='lost','route reachable at '+x+','+y);
}
for(const [x,y]of [[560,2184],[900,2184],[984,2184],[984,1760]])drive(x,y);
assert.equal(s.mission,1);
s=applyAction(s,'p',{type:'siren'});
for(let i=0;i<3600&&s.mission===1&&s.status==='playing';i++){
 const d=Math.hypot(s.car.x-s.suspect.x,s.car.y-s.suspect.y),heading=Math.atan2(s.suspect.y-s.car.y,s.suspect.x-s.car.x);
 tick(heading,d>140?.7:d>65?.37:.2,false);
}
assert.equal(s.mission,2,'pursuit reachable');
for(const [x,y]of [[984,1384],[1360,1384],[1784,1384],[1784,960]])drive(x,y);
for(let i=0;i<180&&s.checkpoint===0;i++)tick(null,0,true);
assert.equal(s.checkpoint,1,'pickup reachable by driving');
for(const [x,y]of [[1784,584],[2160,584],[2184,760]])drive(x,y);
for(let i=0;i<180&&s.status==='playing';i++)tick(null,0,true);
assert.equal(s.status,'won','full shift reachable by driving');
console.log(JSON.stringify({passed:true,noTeleport:true,seconds:n/60,health:s.car.health,solved:s.solved,score:s.score,distance:s.distance}));

