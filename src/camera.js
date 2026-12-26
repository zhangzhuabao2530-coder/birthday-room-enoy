import * as T from 'three';
import {ROOM} from './architecture.js';
export const PRESETS={
 home:{position:[0,ROOM.eye,1.60],lookAt:[0,.86,-1.75],portraitPosition:[1.15,ROOM.eye,1.65],portraitLookAt:[-.45,.80,-1.75],label:'房间中央'},
 bed:{position:[.35,ROOM.eye,.55],portraitPosition:[1.22,ROOM.eye,.85],lookAt:[-1.12,.54,-1.66],label:'温馨床畔'},
 bedFoot:{position:[-1.10,ROOM.eye,.95],portraitPosition:[-1.25,ROOM.eye,1.55],lookAt:[-1.32,.54,-1.38],label:'床尾视角'},
 desk:{position:[.85,ROOM.eye,.05],portraitPosition:[.85,ROOM.eye,.85],lookAt:[.98,.78,-1.98],label:'暖木书桌'},
 introDesk:{position:[1.06,ROOM.eye,-.68],portraitPosition:[.98,ROOM.eye,-.24],lookAt:[1.12,.92,-1.96],portraitLookAt:[.98,.98,-1.90],label:'书桌与蛋糕'},
 laptop:{position:[.98,ROOM.eye,-1.06],portraitPosition:[.98,ROOM.eye,-.78],lookAt:[.98,1.04,-1.95],label:'复古电脑'},
 cakePlate:{position:[1.30,ROOM.eye,-1.18],portraitPosition:[1.28,ROOM.eye,-.92],lookAt:[1.42,.86,-1.85],portraitLookAt:[1.42,.86,-1.85],label:'生日蛋糕'},
 nightstand:{position:[-.35,ROOM.eye,.35],portraitPosition:[-.05,ROOM.eye,.65],lookAt:[-1.86,.55,-.45],label:'床头柜'},
 projector:{position:[-.82,ROOM.eye,-.25],portraitPosition:[-.58,ROOM.eye,-.15],lookAt:[-1.855,.78,-.47],label:'复古放映机'},
 projection:{position:[-1.08,ROOM.eye,.52],portraitPosition:[-1.71,ROOM.eye,1.99],lookAt:[2.075,1.72,-.95],label:'墙面影院'},
 shelf:{position:[-.35,ROOM.eye,.92],portraitPosition:[-.92,ROOM.eye,.92],lookAt:[1.86,1.14,.88],label:'唱片与照片墙'},
 photoWall:{position:[.42,ROOM.eye,.86],portraitPosition:[-.18,ROOM.eye,.86],lookAt:[2.35,1.68,.86],portraitLookAt:[2.35,1.66,.86],label:'照片墙'},
 window:{position:[-.88,ROOM.eye,-.45],portraitPosition:[-.88,ROOM.eye,.35],lookAt:[-1.02,1.70,-2.365],label:'星空夜景窗'},
 guitar:{position:[-.72,ROOM.eye,.66],portraitPosition:[-.48,ROOM.eye,.82],lookAt:[-1.72,.64,.56],label:'音乐吉他角'},
 cats:{position:[-.18,ROOM.eye,.46],portraitPosition:[-.18,ROOM.eye,.78],lookAt:[-1.10,.20,-.58],portraitLookAt:[-1.10,.20,-.58],label:'猫咪角落'},
 door:{position:[-.30,ROOM.eye,.02],lookAt:[.85,1.05,2.38],label:'推门入口'}
};
const zones=[[-ROOM.width/2+ROOM.margin,ROOM.width/2-ROOM.margin,-ROOM.length/2+ROOM.margin,ROOM.length/2-ROOM.margin],[.51,1.19,ROOM.length/2-ROOM.margin-.05,ROOM.length/2+2.6-.22]];
export const isWalkable=p=>zones.some(([a,b,c,d])=>p.x>=a-1e-6&&p.x<=b+1e-6&&p.z>=c-1e-6&&p.z<=d+1e-6);
export const clampPosition=p=>{let best,dist=Infinity;for(const [a,b,c,d]of zones){const q=new T.Vector3(T.MathUtils.clamp(p.x,a,b),ROOM.eye,T.MathUtils.clamp(p.z,c,d));const n=q.distanceToSquared(p);if(n<dist){best=q;dist=n;}}return p.copy(best);};
function safeStep(from,to){let current=from.clone();const steps=Math.max(1,Math.ceil(from.distanceTo(to)/.03));for(let i=1;i<=steps;i++){const next=from.clone().lerp(to,i/steps);if(isWalkable(next))current.copy(next);else{const slideX=current.clone();slideX.x=next.x;if(isWalkable(slideX))current.copy(slideX);const slideZ=current.clone();slideZ.z=next.z;if(isWalkable(slideZ))current.copy(slideZ);}}return current;}
const shortest=a=>T.MathUtils.euclideanModulo(a+Math.PI,Math.PI*2)-Math.PI;
export class RoomCamera{
 constructor(camera){this.camera=camera;camera.rotation.order='YXZ';this.target=new T.Vector3();this.history=[];this.keys=new Set();this.yaw=0;this.pitch=0;this.targetYaw=0;this.targetPitch=0;this.motion=null;this.reducedMotion=false;this.reset();}
 // Begin inside the doorway; all points stay in the collision envelope.
 enter(customDestination=null){
  const start=clampPosition(new T.Vector3(.85,ROOM.eye,ROOM.length/2+1.85));
  const destination=customDestination??{position:[0,ROOM.eye,1.60],portraitPosition:[.60,ROOM.eye,2.00],lookAt:[-.10,.88,-ROOM.length/2],portraitLookAt:[.94,.90,-2.25]};
  this.camera.position.copy(start);this.target.copy(start);
  Object.assign(this,this.angles(start,this.camera.aspect<.8?(destination.portraitLookAt??destination.lookAt):destination.lookAt));
  this.targetYaw=this.yaw;this.targetPitch=this.pitch;this.apply();
  if(this.reducedMotion){if(customDestination){this.go(destination,false);this.motion.duration=.01;this.update(.02);}else this.reset();return;}
  this.go(destination,false);this.motion.duration=Math.max(customDestination?6.2:7,this.motion.duration);
 }
 angles(position,look){const d=new T.Vector3(...look).sub(position);return {yaw:Math.atan2(-d.x,-d.z),pitch:Math.atan2(d.y,Math.hypot(d.x,d.z))};}
 snapshot(){return {position:this.camera.position.toArray(),yaw:this.yaw,pitch:this.pitch};}
 remember(){this.history.push(this.snapshot());if(this.history.length>20)this.history.shift();}
 reset(){const p=PRESETS.home,portrait=this.camera.aspect<.8;this.camera.position.fromArray(portrait?(p.portraitPosition??p.position):p.position);clampPosition(this.camera.position);this.target.copy(this.camera.position);Object.assign(this,this.angles(this.target,portrait?(p.portraitLookAt??p.lookAt):p.lookAt));this.targetYaw=this.yaw;this.targetPitch=this.pitch;this.motion=null;this.apply();}
 apply(){this.camera.rotation.set(this.pitch,this.yaw,0);}
 cancel(){if(this.motion){this.motion=null;this.target.copy(this.camera.position);this.targetYaw=this.yaw;this.targetPitch=this.pitch;}}
 go(p,remember=true){if(remember)this.remember();const portrait=this.camera.aspect<.8,eyeY=typeof p.eyeY==='number'?p.eyeY:ROOM.eye,dest=clampPosition(new T.Vector3(...(portrait?(p.portraitPosition??p.position):p.position)));dest.y=eyeY;const look=portrait?(p.portraitLookAt??p.lookAt):p.lookAt;const a=look?this.angles(dest,look):{yaw:p.yaw??this.yaw,pitch:p.pitch??this.pitch};const dy=shortest(a.yaw-this.yaw),dp=T.MathUtils.clamp(a.pitch,-.64,.64)-this.pitch;
  const route=[this.camera.position.clone()];
  const boundary=ROOM.length/2-ROOM.margin;
  if((this.camera.position.z>boundary)!==(dest.z>boundary))route.push(new T.Vector3(.85,ROOM.eye,boundary-.08));
  route.push(dest);const lengths=route.slice(1).map((v,i)=>v.distanceTo(route[i])),total=lengths.reduce((a,b)=>a+b,0);
  this.motion={route,lengths,total,from:this.camera.position.clone(),to:dest,sy:this.yaw,sp:this.pitch,dy,dp,time:0,duration:Math.max(this.reducedMotion?.9:1.65,total/.55,Math.abs(dy)/.7)};this.target.copy(dest);this.targetYaw=this.yaw+dy;this.targetPitch=this.pitch+dp;
 }
 crouchTo(position,lookAt,remember=true){
  this.go({position:[position[0],ROOM.eye,position[2]],eyeY:position[1],lookAt},remember);
 }
 back(){const last=this.history.pop();if(last)this.go(last,false);}
 look(dx,dy){this.cancel();this.target.copy(this.camera.position);this.targetYaw-=dx*.0022;this.targetPitch=T.MathUtils.clamp(this.targetPitch-dy*.0018,-.64,.64);}
 pan(dx,dz){this.cancel();const right=new T.Vector3(Math.cos(this.yaw),0,-Math.sin(this.yaw)),forward=new T.Vector3(-Math.sin(this.yaw),0,-Math.cos(this.yaw));this.target.addScaledVector(right,dx).addScaledVector(forward,dz);clampPosition(this.target);}
 moveToFloor(point){const dest=new T.Vector3(point.x,ROOM.eye,point.z),delta=dest.sub(this.camera.position);if(delta.length()<.12)return false;delta.clampLength(0,.85);this.go({position:this.camera.position.clone().add(delta).toArray()});return true;}
 update(dt){
  const previousPosition=this.camera.position.clone();
  if(this.motion){const m=this.motion;m.time+=dt;const t=Math.min(m.time/m.duration,1),s=t*t*t*(t*(t*6-15)+10);let distance=m.total*s;for(let i=0;i<m.lengths.length;i++){if(distance<=m.lengths[i]||i===m.lengths.length-1){this.camera.position.lerpVectors(m.route[i],m.route[i+1],m.lengths[i]?distance/m.lengths[i]:1);break;}distance-=m.lengths[i];}this.yaw=m.sy+m.dy*s;this.pitch=m.sp+m.dp*s;if(t===1)this.motion=null;}
  else{let x=0,z=0;if(this.keys.has('a'))x--;if(this.keys.has('d'))x++;if(this.keys.has('w'))z++;if(this.keys.has('s'))z--;if(x||z){const n=Math.hypot(x,z);this.pan(x/n*dt*.48,z/n*dt*.48);}if(this.keys.has('arrowleft'))this.targetYaw+=dt*.44;if(this.keys.has('arrowright'))this.targetYaw-=dt*.44;if(this.keys.has('arrowup'))this.targetPitch+=dt*.35;if(this.keys.has('arrowdown'))this.targetPitch-=dt*.35;this.targetPitch=T.MathUtils.clamp(this.targetPitch,-.64,.64);const smooth=1-Math.exp(-dt*9);this.yaw+=(this.targetYaw-this.yaw)*smooth;this.pitch+=(this.targetPitch-this.pitch)*smooth;this.camera.position.lerp(this.target,1-Math.exp(-dt*6));}
  this.camera.position.copy(safeStep(previousPosition,this.camera.position));this.apply();
 }
}
