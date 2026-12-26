import * as T from 'three';
import {PRESETS} from './camera.js';

export const PROJECTION={position:[2.075,1.72,-.95],width:2.04,height:1.15};
export function fitVideo(width,height){
 const aspect=width/height;
 if(!Number.isFinite(aspect)||aspect<=0)return [PROJECTION.width,PROJECTION.height];
 return aspect>PROJECTION.width/PROJECTION.height?[PROJECTION.width,PROJECTION.width/aspect]:[PROJECTION.height*aspect,PROJECTION.height];
}

export function createProjection(scene,rig,doc=document,builtInFilm=null,hooks={}){
 const controls=doc.querySelector('#projection-controls'),status=doc.querySelector('#projection-status');
 const choose=doc.querySelector('#projection-choose'),play=doc.querySelector('#projection-play');
 const mute=doc.querySelector('#projection-mute'),close=doc.querySelector('#projection-close');
 const input=doc.querySelector('#projection-file'),canvas=doc.querySelector('#scene');
 const memoryButton=doc.querySelector('#projection-memory');
 const group=new T.Group();group.name='right-wall-projection';group.position.fromArray(PROJECTION.position);group.rotation.y=-Math.PI/2;group.visible=false;scene.add(group);
 const geometry=new T.PlaneGeometry(1,1);
 const backingMaterial=new T.MeshBasicMaterial({color:0xece2cf,side:T.DoubleSide});
 const backing=new T.Mesh(geometry,backingMaterial);backing.scale.set(PROJECTION.width,PROJECTION.height,1);group.add(backing);
 const video=doc.createElement('video');video.playsInline=true;video.preload='metadata';video.muted=true;video.loop=true;
 const texture=new T.VideoTexture(video);texture.colorSpace=T.SRGBColorSpace;
 const videoMaterial=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide});
 const picture=new T.Mesh(geometry,videoMaterial);picture.position.z=.003;picture.visible=false;group.add(picture);
 let url=null,source=null,active=false,ready=false,disposed=false;
 let pushedReturnEntry=null,returnView=null,pendingReturnView=null;
 function state(value,message){canvas.dataset.projection=value;if(message)status.textContent=message;}
 function sync(){play.disabled=!ready;play.textContent=video.paused?'播放':'暂停';mute.textContent=video.muted?'开启声音':'静音';mute.setAttribute('aria-pressed',String(!video.muted));}
 async function start(){
  if(!active||!ready||disposed)return;
  try{await video.play();if(active)state('playing','正在右侧墙面放映');else video.pause();}
  catch{if(active)state('paused','点击播放继续观看');}
  sync();
 }
 function open(move=true){
  if(disposed)return;
  if(active){
   if(move)rig.go(PRESETS.projection,false);
   return;
  }
  active=true;group.visible=true;controls.hidden=false;
  hooks.onOpen?.();
  if(move){
   if(pendingReturnView&&rig.motion){
    rig.history.push(pendingReturnView);
    if(rig.history.length>20)rig.history.shift();
    rig.go(PRESETS.projection,false);
   }else{
    rig.go(PRESETS.projection,true);
   }
   pushedReturnEntry=rig.history[rig.history.length-1]??null;
   returnView=pushedReturnEntry??rig.snapshot();
  }else{
   pushedReturnEntry=null;
   returnView=pendingReturnView&&rig.motion?pendingReturnView:rig.snapshot();
  }
  pendingReturnView=null;
  if(!source&&builtInFilm)loadSource(builtInFilm);
  else{
   state(ready?'paused':'standby',ready?'影片已就绪':'请选择要放映的视频');sync();
   if(ready)start();
  }
 }
 function shut(){
  if(!active)return;
  active=false;video.pause();group.visible=false;controls.hidden=true;state('off');sync();
  const topHistory=rig.history[rig.history.length-1];
  if(pushedReturnEntry&&topHistory===pushedReturnEntry){
   pendingReturnView=pushedReturnEntry;
   rig.back();
  }else if(returnView&&rig.history.length===0){
   pendingReturnView=returnView;
   rig.go(returnView,false);
  }else{
   pendingReturnView=null;
  }
  pushedReturnEntry=null;returnView=null;
  hooks.onClose?.();
  canvas.focus?.();
 }
 function pauseForHide(){
  if(active&&!video.paused){video.pause();state('paused','已暂停');sync();}
 }
 function resumeAfterShow(){
  if(disposed)return;
  group.visible=active;controls.hidden=!active;
  sync();
 }
 function loadSource(nextSource,objectUrl=null){
  video.pause();ready=false;picture.visible=false;
  if(url)URL.revokeObjectURL(url);
  url=objectUrl;source=nextSource;
  state('loading','正在加载影片…');sync();video.src=source;video.load();
 }
 choose.addEventListener('click',()=>input.click());
 if(builtInFilm)memoryButton?.addEventListener('click',()=>loadSource(builtInFilm));
 input.addEventListener('change',()=>{
  const file=input.files?.[0];if(!file)return;
  const movieUrl=URL.createObjectURL(file);
  loadSource(movieUrl,movieUrl);input.value='';
 });
 video.addEventListener('loadeddata',()=>{
  ready=true;picture.visible=true;const [w,h]=fitVideo(video.videoWidth,video.videoHeight);picture.scale.set(w,h,1);sync();start();
 });
 video.addEventListener('error',()=>{ready=false;picture.visible=false;state('error','无法播放该视频，请换一个试试');sync();});
 video.addEventListener('play',sync);video.addEventListener('pause',sync);
 function visibility(){if(doc.hidden)pauseForHide();}
 doc.addEventListener('visibilitychange',visibility);
 play.addEventListener('click',()=>{if(video.paused)start();else{video.pause();state('paused','已暂停');sync();}});
 mute.addEventListener('click',()=>{video.muted=!video.muted;sync();});
 close.addEventListener('click',shut);
 function keyboard(e){
  if(doc.querySelector('#vinyl-picker')?.open||doc.querySelector('#photo-lightbox')?.open)return;
  if(e.key==='Escape'&&active){e.preventDefault();e.stopImmediatePropagation();shut();}
  else if(e.key.toLowerCase()==='p'&&!/INPUT|TEXTAREA|BUTTON|SELECT/.test(e.target?.tagName??'')){e.preventDefault();active?shut():open(true);}
 }
 doc.defaultView.addEventListener('keydown',keyboard,{capture:true});
 state('off');sync();
 return {
  open,close:shut,pauseForHide,resumeAfterShow,group,video,
  get active(){return active;},
  get disposed(){return disposed;},
  dispose(){
   if(disposed)return;
   disposed=true;active=false;
   video.pause();video.removeAttribute('src');video.load();if(url){URL.revokeObjectURL(url);url=null;}
   texture.dispose();geometry.dispose();backingMaterial.dispose();videoMaterial.dispose();
   scene.remove(group);
   doc.defaultView.removeEventListener('keydown',keyboard,{capture:true});
   doc.removeEventListener('visibilitychange',visibility);
  }
 };
}
