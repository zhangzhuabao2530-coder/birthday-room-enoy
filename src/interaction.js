import * as T from 'three';
import {PRESETS} from './camera.js';

export function createInteraction(canvas,camera,rig,navigation,furniture,onMove,extraClickables=[],options={}){
 const ray=new T.Raycaster(),pointers=new Map();
 ray.params.Points.threshold=0.05;
 const dragTargets=options.dragTargets??[];
 const onHover=options.onHover??null;
 const isOverlayOpen=options.isOverlayOpen??(()=>false);
 let start=null,gesture=false,previous=null,activeDrag=null,lastHoverCheck=0;

 function point(e){
  const r=canvas.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);
 }

 function findDragHit(e){
  point(e);
  let best=null;
  for(const target of dragTargets){
   if(!target?.objects?.length||(target.enabled&&!target.enabled()))continue;
   const hit=ray.intersectObjects(target.objects,true)[0];
   if(hit&&(!best||hit.distance<best.hit.distance))best={hit,target};
  }
  return best;
 }

 function findHoverHit(e){
  point(e);
  let best=null;
  for(const target of dragTargets){
   if(!target?.objects?.length||(target.enabled&&!target.enabled()))continue;
   const hit=ray.intersectObjects(target.objects,true)[0];
   if(hit&&(!best||hit.distance<best.distance)){
    const label=typeof target.hint==='function'?target.hint(hit):(target.hint??target.label);
    best={distance:hit.distance,label,cursor:target.cursor??'ew-resize'};
   }
  }
  for(const group of extraClickables){
   if(!group?.objects?.length||(group.enabled&&!group.enabled()))continue;
   const hit=ray.intersectObjects(group.objects,true)[0];
   if(hit&&(!best||hit.distance<=best.distance+0.015)){
    const label=typeof group.hint==='function'?group.hint(hit):(group.hint??group.label);
    best={distance:hit.distance,label,cursor:group.cursor??'pointer'};
   }
  }
  const furnitureHits=ray.intersectObjects([...furniture.items.values()].map(i=>i.config.clickArea??i.object),true).filter(hit=>furniture.isVisibleHit(hit));
  const fHit=furnitureHits[0]??null;
  if(fHit&&(!best||fHit.distance+0.015<best.distance)){
   let o=fHit.object;while(o&&!o.userData.furnitureId)o=o.parent;
   const item=furniture.items.get(o?.userData.furnitureId);
   if(item){
    const customLabel=options.furnitureHints?.[o.userData.furnitureId];
    best={distance:fHit.distance,label:customLabel??item.config.camera?.label??'',cursor:'pointer'};
   }
  }
  return best;
 }

 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===1){
   start={x:e.clientX,y:e.clientY,time:performance.now(),travel:0};
   gesture=false;
   const drag=findDragHit(e);
   if(drag){
    activeDrag={pointerId:e.pointerId,target:drag.target};
    drag.target.onStart?.(drag.hit,e);
    onHover?.(null);
    return;
   }
  }else{
   gesture=true;
   if(activeDrag){activeDrag.target.onEnd?.(null,false);activeDrag=null;}
  }
  previous=null;
 });

 canvas.addEventListener('pointermove',e=>{
  if(activeDrag&&activeDrag.pointerId===e.pointerId){
   const old=pointers.get(e.pointerId);
   const dx=old?e.clientX-old.x:0,dy=old?e.clientY-old.y:0;
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(start)start.travel+=Math.hypot(dx,dy);
   point(e);
   const hit=ray.intersectObjects(activeDrag.target.objects,true)[0]??null;
   activeDrag.target.onMove?.(hit,Math.hypot(dx,dy),e);
   return;
  }

  const old=pointers.get(e.pointerId);
  if(!old){
   if(onHover&&e.pointerType==='mouse'&&!pointers.size){
    if(isOverlayOpen()){onHover(null);return;}
    const now=performance.now();
    if(now-lastHoverCheck<55)return;
    lastHoverCheck=now;
    const h=findHoverHit(e);
    onHover(h&&h.label?{label:h.label,cursor:h.cursor,x:e.clientX,y:e.clientY}:null);
   }
   return;
  }

  const dx=e.clientX-old.x,dy=e.clientY-old.y;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(start)start.travel+=Math.hypot(dx,dy);
  if(pointers.size>1){
   const values=[...pointers.values()],center={x:(values[0].x+values[1].x)/2,y:(values[0].y+values[1].y)/2};
   if(previous){rig.pan((previous.x-center.x)*.0035,(center.y-previous.y)*.0035);onMove('自由探索');}
   previous=center;
  }else if(start?.travel>5){
   onHover?.(null);
   rig.look(dx,dy);
   onMove('环顾四周');
  }
 });

 canvas.addEventListener('pointerleave',()=>{onHover?.(null);});

 function release(e){
  if(!pointers.has(e.pointerId))return;
  pointers.delete(e.pointerId);
  previous=null;

  if(activeDrag&&activeDrag.pointerId===e.pointerId){
   const wasClick=e.type==='pointerup'&&start&&start.travel<9&&performance.now()-start.time<380;
   point(e);
   const hit=ray.intersectObjects(activeDrag.target.objects,true)[0]??null;
   activeDrag.target.onEnd?.(hit,wasClick);
   activeDrag=null;
   if(!pointers.size)start=null;
   return;
  }

  if(e.type==='pointerup'&&!gesture&&start&&start.travel<7&&performance.now()-start.time<450){
   point(e);
   const furnitureHits=ray.intersectObjects([...furniture.items.values()].map(i=>i.config.clickArea??i.object),true).filter(hit=>furniture.isVisibleHit(hit));
   let bestExtra=null;
   for(const group of extraClickables){
    if(!group?.objects?.length||(group.enabled&&!group.enabled()))continue;
    const hit=ray.intersectObjects(group.objects,true)[0];
    if(hit&&(!bestExtra||hit.distance<bestExtra.hit.distance))bestExtra={hit,group};
   }
   const fHit=furnitureHits[0]??null;
   if(bestExtra&&(!fHit||bestExtra.hit.distance<=fHit.distance+0.015)){
    bestExtra.group.onClick?.(bestExtra.hit);
    onMove(bestExtra.group.label??'互动');
    if(!pointers.size)start=null;
    return;
   }
   if(fHit){
    let o=fHit.object;while(o&&!o.userData.furnitureId)o=o.parent;
    const item=furniture.items.get(o?.userData.furnitureId);
    if(item){
     if(item.config.camera)rig.go(item.config.camera);
     item.config.onClick?.({object:item.object,content:item.config.content,point:fHit.point});
     onMove(item.config.camera?.label??'查看');
     if(!pointers.size)start=null;
     return;
    }
   }
   const floor=ray.intersectObject(navigation,true)[0];
   if(floor&&rig.moveToFloor(floor.point))onMove('自由探索');
  }
  if(!pointers.size)start=null;
 }

 canvas.addEventListener('pointerup',release);
 canvas.addEventListener('pointercancel',release);
 canvas.addEventListener('lostpointercapture',release);
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('keydown',e=>{
  if(document.body.dataset.desktopOpen==='true')return;
  if((e.target instanceof HTMLButtonElement||e.target instanceof HTMLSelectElement||e.target instanceof HTMLInputElement)&&e.key!=='Escape')return;
  const key=e.key.toLowerCase();
  if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(key)){e.preventDefault();rig.keys.add(key);onMove('自由探索');}
  if(key==='escape'){rig.go(PRESETS.home);onMove(PRESETS.home.label);}
 });
 window.addEventListener('keyup',e=>rig.keys.delete(e.key.toLowerCase()));
 window.addEventListener('blur',()=>{rig.keys.clear();pointers.clear();start=null;activeDrag=null;onHover?.(null);});
}
