import {setup,applyAction} from '../app/src/logic.js';
let s=applyAction(setup(['p']),'p',{type:'start',mode:'shift',mission:0});
let n=0;
for(const [x,y] of [[560,2184],[900,2184],[984,2184],[984,1760]]){
 let steps=0;while(Math.hypot(s.car.x-x,s.car.y-y)>28&&steps++<1800){
  const d=Math.hypot(s.car.x-x,s.car.y-y),heading=Math.atan2(y-s.car.y,x-s.car.x),diff=Math.atan2(Math.sin(heading-s.car.a),Math.cos(heading-s.car.a));
  s=applyAction(s,'p',{type:'tick',dt:1000/60,steer:0,throttle:d>130?1:.35,brake:(d<130&&s.car.speed>60)||(Math.abs(diff)>.5&&s.car.speed>65),heading});n++;
 }
 console.log(JSON.stringify({waypoint:[x,y],reached:steps<1800,health:s.car.health,car:{x:s.car.x,y:s.car.y},mission:s.mission,checkpoint:s.checkpoint}));
}
console.log(JSON.stringify({seconds:n/60,status:s.status,mission:s.mission}));

