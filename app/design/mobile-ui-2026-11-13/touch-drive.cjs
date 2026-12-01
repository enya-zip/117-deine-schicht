module.exports=async function drive(p,report){
 const cd=await p.context().newCDPSession(p),r=await p.locator('#joystick').boundingBox(),nav={initialMission:await p.evaluate(()=>window.__night.getState().mission)};let down=false,s;
 const release=async()=>{if(down){await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});down=false}};
 const targetFor=s=>{let target,stop=false;if(s.mission===0)target=[{x:560,y:2184},{x:984,y:2184},{x:984,y:1760}][s.checkpoint];else if(s.mission===1)target={x:s.suspect.x+Math.cos(s.suspect.a)*70,y:s.suspect.y+Math.sin(s.suspect.a)*70};else{if(nav.mission!==2){nav.path=nav.initialMission!==2&&s.car.x<1400?[{x:984,y:1360},{x:1784,y:1360},{x:1784,y:960}]:[{x:1784,y:984}];nav.mission=2}if(s.checkpoint===1&&!nav.hospital){nav.path=[{x:2160,y:984},{x:2160,y:760}];nav.hospital=true}while(nav.path.length>1&&Math.hypot(s.car.x-nav.path[0].x,s.car.y-nav.path[0].y)<45)nav.path.shift();target=nav.path[0];stop=nav.path.length===1}return{target,stop}};
 for(let i=0;i<1600;i++){
  s=await p.evaluate(()=>window.__night.getState());if(s.status!=='playing')break;
  const{target,stop}=targetFor(s),dx=target.x-s.car.x,dy=target.y-s.car.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),diff=Math.abs(Math.atan2(Math.sin(a-s.car.a),Math.cos(a-s.car.a)));
  if(stop&&d<52){await release();}else{
   const throttle=diff>1?.18:diff>.35?.42:stop&&d<120?.30:.82,mag=.08+.92*throttle**.8,x=Math.cos(a),y=.8*Math.sin(a),n=Math.hypot(x,y),point={id:1,x:r.x+r.width/2+x/n*mag*r.width*.34,y:r.y+r.height/2+y/n*mag*r.width*.34};
   await cd.send('Input.dispatchTouchEvent',{type:down?'touchMove':'touchStart',touchPoints:[point]});down=true;
  }
  if(i%160===0)console.log(JSON.stringify({drive:report,iteration:i,mission:s.mission,checkpoint:s.checkpoint,time:s.time,car:s.car,status:s.status}));
  await p.waitForTimeout(65);
 }
 await release();await cd.detach();s=await p.evaluate(()=>window.__night.getState());return s;
};
