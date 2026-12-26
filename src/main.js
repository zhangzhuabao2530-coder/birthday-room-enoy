import * as T from 'three';
import {createArchitecture,ROOM} from './architecture.js';
import {createLighting} from './lighting.js';
import {RoomCamera,PRESETS} from './camera.js';
import {FurnitureManager} from './furniture.js';
import {createInteraction} from './interaction.js';
import {loadFurnishings} from './furnishings.js';
import {createProjection} from './projection.js';
import {MEMORY_FILM} from './memory-photos.js';
import {createVinylPicker} from './vinyl-picker.js';
import {createBirthdayGifts} from './birthday-gifts.js';
import {createBirthdayBunting} from './birthday-bunting.js';
import {createPartyAtmosphere} from './party-atmosphere.js';
import {createWallBannerDecor} from './wall-banner-decor.js';
import {createPhotoWall} from './photo-wall.js';
import {createNightWindow} from './night-window.js';
import {createMusicCorner,createMediumFloorPlant,createNoguchiFloorLamp} from './music-corner-decor.js';
import {createDeskWallDecor} from './desk-wall-decor.js';
import {createCollageMaterial,ROOM_LIGHT_UNIFORMS} from './materials.js';
import {applyDesktopIdleScreen,createCakePlateController} from './cake-plate.js';
import {createPhotoLightbox} from './photo-lightbox.js';
import {createRoomSoundscape} from './soundscape.js';
import {createRoomEffects} from './room-effects.js';
import {createEntryDoor} from './entry-door.js';
import {createStoryDialogue} from './story-dialogue.js';
import {createCatsCorner} from './cats-corner.js';
const canvas=document.querySelector('#scene'),loading=document.querySelector('#loading');
async function boot(){
 const mobile=matchMedia('(pointer:coarse)').matches;
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'default'});renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:1.75));renderer.shadowMap.enabled=false;renderer.toneMapping=T.NoToneMapping;renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene();scene.background=new T.Color(0x332d31);
 const loader=new T.TextureLoader();
 async function texture(file){const map=await loader.loadAsync('./assets/'+file);map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return map;}
 const [paper,floor,wallpaper,giftWrapping,balloonPrint,,birthdayPrint,birthdaySwatches]=await Promise.all([
  texture('pastel-wall-v3.webp'),texture('painted-oak-v3.webp'),
  texture('warm-butter-wallpaper-textured.webp').catch(()=>null),
  texture('furniture/birthday-gift-wrapping.webp').catch(()=>null),
  texture('furniture/birthday-balloon-print.webp').catch(()=>null),
  Promise.resolve(null),
  new T.ImageLoader().loadAsync('./assets/birthday-kraft-print.webp').catch(()=>null),
  new T.ImageLoader().loadAsync('./assets/birthday-paper-swatches.webp').catch(()=>null),
 ]);
 if(wallpaper){
  wallpaper.wrapS=wallpaper.wrapT=T.MirroredRepeatWrapping;
  wallpaper.repeat.set(3,3);
 }
 const architecture=createArchitecture(scene,{paper,floor,wallpaper});const lights=createLighting(scene);
 let bannerDecor=null;
 texture('birthday-tulle-backdrop.png').then(patchworkMap=>{
  if(!patchworkMap)return;
  const width=2.12;
  const height=width*patchworkMap.image.height/patchworkMap.image.width;
  const material=createCollageMaterial(patchworkMap,{lightResponse:.56});
  // Warm the cool-white tulle cloth into creamy oat-linen while preserving vibrant patchwork letters.
  const baseCompile=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
   baseCompile(shader);
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float mx=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
    float mn=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
    float sat=mx>0.001?(mx-mn)/mx:0.0;
    float clothMask=smoothstep(0.28,0.08,sat)*smoothstep(0.16,0.38,mx);
    vec3 warmOat=diffuseColor.rgb*vec3(1.04,0.86,0.58)+vec3(0.02,0.008,-0.01);
    diffuseColor.rgb=mix(diffuseColor.rgb,warmOat,clothMask*0.95);
   `);
  };
  material.customProgramCacheKey=()=>'warm-oat-tapestry-v2';
  material.side=T.FrontSide;
  material.depthWrite=false;
  const hanging=new T.Mesh(new T.PlaneGeometry(width,height),material);
  hanging.name='left-wall-birthday-patchwork';
  hanging.position.set(1.06,2.52-height/2-ROOM.height/2,.023);
  const wall=architecture.group.getObjectByName('west-paper-wall');
  wall.add(hanging);
  bannerDecor=createWallBannerDecor(width,height);
  bannerDecor.position.copy(hanging.position);
  bannerDecor.userData.setLights(birthdayLights.getAttribute('aria-pressed')==='true');
  wall.add(bannerDecor);
 }).catch(()=>{});
 // Right-wall 3D Polaroid, postcard & wooden frame gallery shifted closer to desk (clear of projection z <= 0.07)
 const eastWall=architecture.group.getObjectByName('east-paper-wall');
 const photoWall=createPhotoWall();
 photoWall.position.set(.86,1.72-ROOM.height/2,.014);
 eastWall.add(photoWall);
 // Starry night sky casement window above the bed on the north wall
 const nightWindow=createNightWindow();
 nightWindow.position.set(-1.02,1.72,-ROOM.length/2+.015);
 scene.add(nightWindow);
 // Left-wall music corner (cream Stratocaster + mini amp) & right-wall plant + Noguchi floor lamp
 const musicCorner=createMusicCorner();
 musicCorner.position.set(-1.80,0,.56);
 musicCorner.rotation.y=Math.PI/2;
 const mediumPlant=createMediumFloorPlant();
 mediumPlant.position.set(1.80,0,.14);
 const noguchiLamp=createNoguchiFloorLamp();
 noguchiLamp.position.set(1.78,0,1.66);
 scene.add(musicCorner,mediumPlant,noguchiLamp);
 // Korean oak wall shelf (books, ceramic bear, ribbed candle, layered frames, alarm clock) + patchwork birthday calendar (12.20)
 const deskWallDecor=createDeskWallDecor();
 deskWallDecor.position.set(.94,1.50,-ROOM.length/2+.015);
 scene.add(deskWallDecor);
 const wallpaperSelect=document.querySelector('#wallpaper-choice');
 wallpaperSelect.querySelector('[value="yellow"]').disabled=!wallpaper;
 wallpaperSelect.value=wallpaper?'yellow':'original';
 architecture.setWallpaper(wallpaperSelect.value);
 wallpaperSelect.disabled=false;
 wallpaperSelect.addEventListener('change',()=>architecture.setWallpaper(wallpaperSelect.value));
 const gifts=createBirthdayGifts(giftWrapping,balloonPrint);
 const bunting=createBirthdayBunting(architecture.group.getObjectByName('ceiling'),birthdayPrint,birthdaySwatches);
 const partyAtmosphere=createPartyAtmosphere(balloonPrint);
 scene.add(gifts.group,bunting,partyAtmosphere.group);
 const birthdayLights=document.querySelector('#birthday-lights');
 function setRoomLights(enabled){
  bunting.userData.setLights(enabled);
  bannerDecor?.userData.setLights(enabled);
  mediumPlant.userData.setLights?.(enabled);
  birthdayLights.setAttribute('aria-pressed',String(enabled));
 }
 // Start with fairy lights OFF so the dynamic camera-tracked warm spotlight shines during exploration;
 // all lights bloom ON once every experience is completed!
 setRoomLights(false);
 birthdayLights.disabled=false;
 birthdayLights.addEventListener('click',()=>{
  const enabled=birthdayLights.getAttribute('aria-pressed')!=='true';
  setRoomLights(enabled);
 });
 const camera=new T.PerspectiveCamera(ROOM.fov,innerWidth/innerHeight,.06,20),rig=new RoomCamera(camera);
 rig.reducedMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const furniture=new FurnitureManager(scene,()=>{renderer.shadowMap.needsUpdate=true;});
 await loadFurnishings(furniture);

 // Customized two cats & round corrugated scratcher bowl (load in background so room opens immediately)
 let catsReady=null;
 const catsCorner={
  group:new T.Group(),
  catMeshes:[],
  bowlMeshes:[],
  petCat:h=>catsReady?.petCat(h)??null,
  strokeCat:(id,pt,vp)=>catsReady?.strokeCat(id,pt,vp)??null,
  interactCat:(id,act,vp)=>catsReady?.interactCat(id,act,vp)??null,
  setGazeTarget:pt=>catsReady?.setGazeTarget(pt),
  setLaserPoint:(x,z)=>catsReady?.setLaserPoint(x,z),
  clearLaser:()=>catsReady?.clearLaser(),
  spawnMoodBubble:(id,k,p)=>catsReady?.spawnMoodBubble(id,k,p),
  getCatEyeLevelView:(id,vp)=>catsReady?.getCatEyeLevelView(id,vp)??null,
  moveBowl:(x,z)=>catsReady?.moveBowl(x,z)??null,
  getBowlPos:()=>catsReady?.getBowlPos()??{x:-1.10,z:-0.58,rotY:0.42},
  interactBowl:()=>catsReady?.interactBowl()??{action:'stroll',catId:'blue',label:'蓝猫'},
  update:(now,dt,cp,opened,rm)=>catsReady?.update(now,dt,cp,opened,rm),
  getCatsState:()=>catsReady?.getCatsState()??[],
  forceStroll:id=>catsReady?.forceStroll(id)??[],
 };
 catsCorner.group.name='cats-corner-slot';
 scene.add(catsCorner.group);
 createCatsCorner().then(loaded=>{
  catsReady=loaded;
  catsCorner.group.add(loaded.group);
  catsCorner.catMeshes.push(...loaded.catMeshes);
  catsCorner.bowlMeshes.push(...loaded.bowlMeshes);
 }).catch(err=>console.warn('Cats corner failed to load:',err));

 // 3D vintage cream wooden entry door (mounted to scene, outside architecture.group)
 const entryDoor=createEntryDoor(scene);
 // Pure cinematic otome-style inner monologue dialogue bar
 const story=createStoryDialogue();
 // Ambient soundscape & 3D cinema projector beam + confetti
 const soundscape=createRoomSoundscape();
 const effects=createRoomEffects(scene);

 // Story progress & dynamic spotlight lighting state
 const visited=new Set();
 let doorOpened=false;
 let vinylSpinning=false;
 let candleWishDim=false;
 let finaleTriggered=false;
 let vinylPicker=null;
 let photoLightbox=null;
 let projection=null;
 const cakeControlsEl=document.querySelector('#cake-controls');

 // Initialize dynamic spotlight mode (wherever camera looks is warm & bright; rest stays cozy dim)
 ROOM_LIGHT_UNIFORMS.uFullBright.value=0.0;
 ROOM_LIGHT_UNIFORMS.uDimLevel.value=0.20;
 ROOM_LIGHT_UNIFORMS.uFocusRadius.value=1.78;
 let currentFullBright=0.0;
 let targetFullBright=0.0;
 let currentDimLevel=0.20;
 const smoothFocusPos=new T.Vector3(.85,1.2,2.38);
 const _lookDir=new T.Vector3();
 const _gazeTarget=new T.Vector3();

 function computeGazePoint(out){
  camera.getWorldDirection(_lookDir);
  const ox=camera.position.x,oy=camera.position.y,oz=camera.position.z;
  const dx=_lookDir.x,dy=_lookDir.y,dz=_lookDir.z;
  let tMax=3.6;
  const hx=ROOM.width/2,hz=ROOM.length/2;
  if(Math.abs(dx)>1e-4){const tx=(dx>0?hx:-hx)-ox;const k=tx/dx;if(k>0.2&&k<tMax)tMax=k;}
  if(Math.abs(dz)>1e-4){const tz=(dz>0?hz:-hz)-oz;const k=tz/dz;if(k>0.2&&k<tMax)tMax=k;}
  if(Math.abs(dy)>1e-4){const ty=(dy>0?ROOM.height:0)-oy;const k=ty/dy;if(k>0.2&&k<tMax)tMax=k;}
  return out.set(ox+dx*tMax,oy+dy*tMax,oz+dz*tMax);
 }

 function checkFinale(){
  if(finaleTriggered)return false;
  if(visited.has('vinyl')&&visited.has('photos')&&visited.has('computer')&&visited.has('projector')){
   finaleTriggered=true;
   targetFullBright=1.0;
   setRoomLights(true);
   soundscape.playCandleWish();
   effects.triggerCelebration(0,-0.4);
   rig.go(PRESETS.home);
   story.say([
    '房间里每一盏温暖的灯，都慢慢亮起来了。',
    '喜欢的旋律、墙上的照片、亲手做的蛋糕，还有刚刚放映的小电影——',
    '今晚，这间安静的小屋完全属于你。生日快乐。'
   ],{
    actions:[{label:'自由探索',primary:true}]
   });
   return true;
  }
  return false;
 }

 const ambientBtn=document.querySelector('#ambient-sound');
 if(ambientBtn){
  ambientBtn.addEventListener('click',()=>{
   const nextMuted=!soundscape.isAmbientMuted();
   soundscape.setAmbientMuted(nextMuted);
   ambientBtn.setAttribute('aria-pressed',String(!nextMuted));
   ambientBtn.textContent=nextMuted?'氛围音已关':'雨夜氛围音';
  });
 }

 function isNonCatOverlayOpen(){
  return document.body.dataset.desktopOpen==='true'
   ||Boolean(vinylPicker?.isOpen)
   ||Boolean(photoLightbox?.isOpen)
   ||Boolean(projection?.active)
   ||Boolean(cakeControlsEl&&!cakeControlsEl.hidden);
 }
 function isAnyOverlayOpen(){
  return isNonCatOverlayOpen()
   ||Boolean(document.querySelector('#cat-interact-bar:not([hidden])'));
 }
 function syncOverlayState(){
  story.setSuppressed(isAnyOverlayOpen());
  if(isNonCatOverlayOpen())hideCatInteractBar?.(false);
 }

 let lightsBeforeProjection=null;
 projection=createProjection(scene,rig,document,MEMORY_FILM,{
  onOpen:()=>{
   story.hide();
   visited.add('projector');
   vinylPicker?.pauseForProjection();
   soundscape.setAmbientDucked(true);
   soundscape.startProjectorHum();
   effects.setProjectionBeam(true);
   // Clear foreground balloons & overhead bunting from the mobile/desktop projection sightline
   gifts.group.visible=false;
   bunting.visible=false;
   partyAtmosphere.group.visible=false;
   lightsBeforeProjection=birthdayLights.getAttribute('aria-pressed')==='true';
   if(lightsBeforeProjection)setRoomLights(false);
   syncOverlayState();
  },
  onClose:()=>{
   effects.setProjectionBeam(false);
   gifts.group.visible=true;
   bunting.visible=true;
   partyAtmosphere.group.visible=true;
   soundscape.stopProjectorHum();
   soundscape.setAmbientDucked(false);
   if(lightsBeforeProjection){
    setRoomLights(true);
    lightsBeforeProjection=null;
   }
   vinylPicker?.resumeFromProjection();
   syncOverlayState();
   if(!checkFinale()){
    story.say('影片缓缓落幕……房间里还有几个温暖的小角落等着你去发现。',{
     actions:[{label:'回到房间中央',onClick:()=>rig.go(PRESETS.home)}]
    });
   }
  }
 });
 const projector=furniture.items.get('projector');
 projector.config={...projector.config,camera:null,onClick:()=>projection.open(true)};

 const shelf=furniture.items.get('shelf');
 const turntableRecord=shelf?.object?.getObjectByName('turntable-record')??null;
 vinylPicker=createVinylPicker({
  shelf:shelf.object,
  canvas,
  rig,
  onOpen:()=>{
   story.hide();
   syncOverlayState();
  },
  onEquip:()=>{
   vinylSpinning=true;
   visited.add('vinyl');
   soundscape.playNeedleDrop();
  },
  onClose:({equipped})=>{
   if(equipped)visited.add('vinyl');
   syncOverlayState();
   if(!checkFinale()&&!visited.has('photos')){
    story.say(
     equipped
      ?['唱针轻轻落下，温柔的旋律在房间里缓缓荡开。','抬头看看——唱片机上方的墙面挂满了照片。']
      :['唱片机上方的墙面挂满了回忆照片，走近一点看看吧。'],
     {
      actions:[{label:'查看照片墙',primary:true,onClick:()=>focusPhotoWallOverview()}]
     }
    );
   }
  }
 });
 function openVinyl(alreadyMoving=false){
  if(projection.active){
   projection.close();
   alreadyMoving=false;
  }
  if(!alreadyMoving)rig.go(PRESETS.shelf);
  vinylPicker.open();
 }
 shelf.config.onClick=({object,point})=>{
  if(object.userData.turntableBounds.containsPoint(object.worldToLocal(point.clone()))){
   openVinyl(true);
  }
 };
 canvas.addEventListener('keydown',event=>{
  if(event.key.toLowerCase()==='v'&&!event.repeat&&doorOpened){
   event.preventDefault();
   openVinyl();
  }
 });

 let photoOpenTimer=0;
 photoLightbox=createPhotoLightbox({
  canvas,
  rig,
  onOpen:()=>{
   story.hide();
   visited.add('photos');
   syncOverlayState();
  },
  onClose:()=>{
   syncOverlayState();
   if(!checkFinale()&&!visited.has('computer')){
    story.say([
     '每一张照片，都藏着一段珍贵的回忆。',
     '往前走几步，书桌上那台米白复古电脑已经亮着微光了……'
    ],{
     actions:[{label:'走向书桌',primary:true,onClick:()=>{
      rig.go(PRESETS.introDesk);
      setTimeout(()=>story.say('亮着微光的复古电脑旁放着一只空瓷盘……点击屏幕看看吧。'),900);
     }}]
    });
   }
  },
  onNextStop:()=>{
   rig.go(PRESETS.introDesk);
   setTimeout(()=>story.say('亮着微光的复古电脑旁放着一只空瓷盘……点击屏幕看看吧。'),900);
  }
 });
 function isAtPhotoWallOverview(){
  const portrait=camera.aspect<.8;
  const targetArr=portrait?(PRESETS.photoWall.portraitPosition??PRESETS.photoWall.position):PRESETS.photoWall.position;
  return Math.hypot(camera.position.x-targetArr[0],camera.position.z-targetArr[2])<0.45;
 }
 function focusPhotoWallOverview(){
  if(projection.active)projection.close();
  clearTimeout(photoOpenTimer);
  rig.go(PRESETS.photoWall);
  photoOpenTimer=setTimeout(()=>{
   if(!photoLightbox.isOpen&&!projection.active&&document.body.dataset.desktopOpen!=='true'){
    story.say('相框与拍立得轻轻挂在墙上……点击任意一张照片放大看看吧。');
   }
  },680);
 }
 function openPhotoWall(photoIndex=0,glideFirst=true){
  if(projection.active)projection.close();
  clearTimeout(photoOpenTimer);
  if(glideFirst&&!isAtPhotoWallOverview()){
   focusPhotoWallOverview();
  }else{
   photoLightbox.open(photoIndex);
  }
 }

 // Cake plate next to computer + blowing candles interaction
 const cakePlate=createCakePlateController({
  furniture,
  rig,
  onPromptCake:()=>story.say('一只干净的小瓷盘，正等着一份亲手做的生日蛋糕……点开旁边的复古电脑试试吧。'),
  onCandlesBlown:()=>{
   candleWishDim=false;
   soundscape.playCandleWish();
   effects.triggerCelebration(1.1,-1.7);
   setTimeout(()=>{
    if(!projection.active){
     cakePlate.hideControls();
     syncOverlayState();
     if(!checkFinale()){
      story.say([
       '一缕轻烟缓缓升起……像愿望悄悄落下了根。',
       '转身看看床头柜上的复古放映机——也可以随时再回电脑里玩一会儿。'
      ],{
       actions:[
        {label:'观看投影影片',primary:true,onClick:()=>projection.open(true)},
        {label:'返回电脑桌面',onClick:()=>{story.hide();openDesktopOS();}}
       ]
      });
     }
    }
   },950);
  }
 });
 await cakePlate.ready;

 if(cakeControlsEl){
  new MutationObserver(syncOverlayState).observe(cakeControlsEl,{attributes:true,attributeFilter:['hidden']});
 }

 const afterLightsBtn=document.querySelector('#cake-after-lights');
 const cakeBackPcBtn=document.querySelector('#cake-back-pc');
 if(cakeBackPcBtn){
  cakeBackPcBtn.addEventListener('click',()=>{
   soundscape.playClick();
   cakePlate.hideControls();
   openDesktopOS();
  });
 }
 if(afterLightsBtn){
  afterLightsBtn.addEventListener('click',()=>{
   candleWishDim=false;
   cakePlate.hideControls();
   syncOverlayState();
   projection.open(true);
  });
 }

 // Lazy-load Retro Desktop OS overlay (9 modules / ~330 KB) so initial boot stays super light
 let openTimer=0;
 let desktopOS=null;
 let desktopOSPromise=null;
 function ensureDesktopOS(){
  if(desktopOS)return Promise.resolve(desktopOS);
  if(!desktopOSPromise){
   desktopOSPromise=import('./desktop/desktop-os.js').then(({createDesktopOS})=>{
    desktopOS=createDesktopOS({
     onExit:({deliveredCake,boothPhotos=[]})=>{
      document.body.dataset.desktopOpen='false';
      vinylPicker.setDucking(false);
      soundscape.setAmbientDucked(false);

      // Mount newly captured Photo Booth / Cake Polaroids onto the 3D east photo wall & lightbox
      let addedWallPhotos=0;
      for(const photo of boothPhotos){
       if(!photo?.dataUrl)continue;
       const addedIdx=photoLightbox.addPhoto({
        id:photo.id,
        caption:photo.caption||(photo.isCakePolaroid?'手作生日蛋糕':'今晚的拍立得'),
        date:photo.date||'12月20日',
        tag:photo.isCakePolaroid?'生日蛋糕 · 今晚':'复古大头贴',
        note:photo.isCakePolaroid
         ?'在复古电脑里亲手裱好奶油的生日蛋糕，被贴在照片墙上留作纪念。'
         :'在复古大头贴机里定格的瞬间，悄悄挂在了唱片机上方的照片墙。',
        src:photo.dataUrl,
       });
       if(addedIdx>=0&&photoWall.userData.addUserPolaroid?.(photo,addedIdx)){
        addedWallPhotos++;
       }
      }

      if(deliveredCake){
       cakePlate.placeCake(deliveredCake);
       candleWishDim=true;
       setRoomLights(false);
       rig.go(PRESETS.cakePlate,false);
      }else{
       rig.go(PRESETS.introDesk,false);
       if(!checkFinale()){
        if(addedWallPhotos>0){
         story.say('新拍好的拍立得已经贴上照片墙啦。转身看看左边床头柜上的放映机，今晚还有最后一部小电影。',{
          actions:[{label:'观看投影影片',primary:true,onClick:()=>projection.open(true)}]
         });
        }else if(!visited.has('projector')){
         story.say('转身看看左边床头柜上的复古放映机——今晚还有一部小电影等着你。',{
          actions:[{label:'观看投影影片',primary:true,onClick:()=>projection.open(true)}]
         });
        }
       }
      }
      syncOverlayState();
     }
    });
    return desktopOS;
   });
  }
  return desktopOSPromise;
 }

 function openDesktopOS(delay=0){
  story.hide();
  cakePlate.hideControls();
  visited.add('computer');
  clearTimeout(openTimer);
  const run=()=>{
   document.body.dataset.desktopOpen='true';
   // Keep background music playing clearly while inside computer games
   vinylPicker.setDucking(false);
   vinylPicker.resumeAudio();
   soundscape.setAmbientDucked(false);
   syncOverlayState();
   rig.keys.clear();
   ensureDesktopOS().then(os=>os?.open()).catch(err=>console.warn('Desktop OS load failed:',err));
  };
  if(delay>0)openTimer=setTimeout(run,delay);
  else run();
 }
 setTimeout(()=>{ensureDesktopOS().catch(()=>{});},3500);

 const laptopItem=furniture.items.get('laptop');
 if(laptopItem){
  applyDesktopIdleScreen(laptopItem.object);
  laptopItem.config={
   ...laptopItem.config,
   onClick:()=>openDesktopOS(520)
  };
 }
 // Keep Web Audio BGM alive across mobile taps inside the computer overlay (e.g. after Photo Booth camera)
 const desktopOverlayEl=document.querySelector('#desktop-os');
 if(desktopOverlayEl){
  desktopOverlayEl.addEventListener('pointerdown',()=>{
   if(document.body.dataset.desktopOpen==='true'){
    vinylPicker.resumeAudio();
   }
  },{passive:true});
 }

 // Trigger 3D door opening animation and glide smoothly inside to the turntable
 function triggerOpenDoor(){
  if(doorOpened)return;
  doorOpened=true;
  story.hide();
  soundscape.playDoorOpen();
  soundscape.startAmbient();
  vinylSpinning=true;
  vinylPicker.startDefaultMusic();
  entryDoor.open(()=>{
   rig.enter(PRESETS.shelf);
   setTimeout(()=>{
    const anyOverlay=document.body.dataset.desktopOpen==='true'||vinylPicker.isOpen||photoLightbox.isOpen||projection.active;
    if(!anyOverlay&&!visited.has('vinyl')){
     story.say([
      '视线落下的地方都泛着温柔的微光……空气里有淡淡的奶油香气，床边还窝着两只小猫咪。',
      '先去右边看看复古黑胶唱片机，挑一张喜欢的唱片吧。'
     ],{
      actions:[{label:'挑选黑胶唱片',primary:true,onClick:()=>openVinyl(false)}]
     });
    }
   },4400);
  });
 }

 // Interactive lamps & feedback UI
 const deskLampObj=furniture.items.get('desk')?.object?.userData?.lamp??null;
 const nightstandLampObj=furniture.items.get('nightstand')?.object?.userData?.lamp??null;
 const propFeedbackEl=document.querySelector('#prop-feedback');
 let propFeedbackTimer=0;
 function showPropFeedback(text){
  if(!propFeedbackEl||!text)return;
  propFeedbackEl.textContent=text;
  propFeedbackEl.classList.add('is-visible');
  clearTimeout(propFeedbackTimer);
  propFeedbackTimer=setTimeout(()=>propFeedbackEl.classList.remove('is-visible'),1850);
 }
 function updateHoverCursor(info){
  canvas.style.cursor=info?(info.cursor??'pointer'):'';
 }

 // Eye-level cat interaction HUD, direct stroke-to-pet, laser pointer & draggable cat bowl helpers
 let focusedCatId=null;
 let catViewActive=false;
 let laserMode=false;
 let laserDragging=false;
 let lastStrokePurrAt=0;
 const bowlRay=new T.Raycaster();
 const bowlPlane=new T.Plane(new T.Vector3(0,1,0),0);
 const bowlHitPt=new T.Vector3();
 const gazeRay=new T.Raycaster();
 const gazeHitPt=new T.Vector3();
 const catBar=document.createElement('div');
 catBar.id='cat-interact-bar';
 catBar.hidden=true;
 catBar.setAttribute('role','toolbar');
 catBar.setAttribute('aria-label','猫咪互动');
 catBar.innerHTML=`
  <span class="cat-bar-name" id="cat-bar-name">蓝猫</span>
  <button type="button" class="cat-bar-btn" data-cat-act="pet">✋ 摸摸头</button>
  <button type="button" class="cat-bar-btn" data-cat-act="play">🧶 逗逗它</button>
  <button type="button" class="cat-bar-btn" data-cat-act="feed">🐟 喂小鱼干</button>
  <button type="button" class="cat-bar-btn" data-cat-act="laser" id="cat-laser-btn">🔴 激光笔</button>
  <button type="button" class="cat-bar-btn" data-cat-act="come">🐾 过来玩</button>
  <button type="button" class="cat-bar-btn" data-cat-act="sleep">🛏️ 回猫窝</button>
  <button type="button" class="cat-bar-btn" data-cat-act="switch">切换另一只</button>
  <button type="button" class="cat-bar-btn is-primary" data-cat-act="stand">起身</button>
 `;
 document.body.appendChild(catBar);
 const catBarName=catBar.querySelector('#cat-bar-name');
 const catLaserBtn=catBar.querySelector('#cat-laser-btn');

 function setLaserMode(on){
  laserMode=Boolean(on);
  catLaserBtn?.classList.toggle('is-active',laserMode);
  if(!laserMode){
   laserDragging=false;
   catsCorner.clearLaser();
   return;
  }
  catsCorner.setGazeTarget(null);
  rig.crouchTo([0.08,0.78,1.06],[-0.25,0.08,-0.35],!catViewActive);
  catViewActive=true;
  catBar.hidden=false;
  syncOverlayState();
  catsCorner.setLaserPoint(-0.25,-0.25);
  showPropFeedback('在地板上滑动，两只小猫会一起追小红点！');
 }

 function focusCatEyeLevel(catId,doPet=false){
  if(laserMode)setLaserMode(false);
  focusedCatId=catId;
  const view=catsCorner.getCatEyeLevelView(catId,camera.position);
  catBarName.textContent=view.label;
  catBar.hidden=false;
  rig.crouchTo(view.position,view.lookAt,!catViewActive);
  catViewActive=true;
  syncOverlayState();
  if(doPet){
   const res=catsCorner.interactCat(catId,'pet',camera.position);
   soundscape.playCatMeow(res.catId);
   soundscape.playCatPurr();
   effects.triggerMiniSparkle(res.worldPos.x,res.worldPos.y+0.24,res.worldPos.z);
   showPropFeedback(res.message);
  }
 }
 function hideCatInteractBar(standUp=false){
  if(laserMode)setLaserMode(false);
  catsCorner.setGazeTarget(null);
  const wasActive=catViewActive||!catBar.hidden;
  if(!catBar.hidden)catBar.hidden=true;
  if(standUp&&catViewActive){
   catViewActive=false;
   focusedCatId=null;
   rig.back();
  }else if(catViewActive){
   catViewActive=false;
   focusedCatId=null;
  }
  if(wasActive)syncOverlayState();
 }
 catBar.addEventListener('click',e=>{
  const btn=e.target.closest('[data-cat-act]');
  if(!btn)return;
  const act=btn.dataset.catAct;
  if(act==='stand'){
   hideCatInteractBar(true);
   return;
  }
  if(act==='laser'){
   setLaserMode(!laserMode);
   if(!laserMode)showPropFeedback('已收起激光笔');
   return;
  }
  if(act==='switch'){
   const nextId=focusedCatId==='blue'?'torbie':'blue';
   focusCatEyeLevel(nextId,false);
   showPropFeedback(`已切换到${nextId==='blue'?'蓝猫':'三花狸花'}`);
   return;
  }
  if(!focusedCatId)return;
  if(laserMode)setLaserMode(false);
  const res=catsCorner.interactCat(focusedCatId,act,camera.position);
  if(act==='pet'||act==='play'||act==='come')soundscape.playCatMeow(res.catId);
  if(act==='pet'||act==='feed'||act==='sleep')soundscape.playCatPurr();
  if(act==='feed')soundscape.playTreatCrunch?.();
  effects.triggerMiniSparkle(res.worldPos.x,res.worldPos.y+0.24,res.worldPos.z);
  showPropFeedback(res.message);
 });
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&catViewActive&&!isAnyOverlayOpen()){
   hideCatInteractBar(true);
  }
 });

 // Laser pointer floor dragging (canvas-only capture so HUD buttons stay clickable)
 function updateLaserFromEvent(e){
  const r=canvas.getBoundingClientRect();
  bowlRay.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);
  if(bowlRay.ray.intersectPlane(bowlPlane,bowlHitPt)){
   catsCorner.setLaserPoint(bowlHitPt.x,bowlHitPt.z);
  }
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!laserMode||!doorOpened)return;
  laserDragging=true;
  updateLaserFromEvent(e);
  e.stopImmediatePropagation();
  e.preventDefault();
 },{capture:true});
 canvas.addEventListener('pointermove',e=>{
  if(laserMode&&doorOpened){
   if(laserDragging||e.pointerType==='mouse'){
    updateLaserFromEvent(e);
   }
   if(laserDragging){
    e.stopImmediatePropagation();
    e.preventDefault();
   }
   return;
  }
  if(catViewActive&&doorOpened){
   const r=canvas.getBoundingClientRect();
   const ndc=new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
   gazeRay.setFromCamera(ndc,camera);
   gazeRay.ray.at(0.85,gazeHitPt);
   catsCorner.setGazeTarget(gazeHitPt);
  }
 },{capture:true});
 canvas.addEventListener('pointerup',()=>{laserDragging=false;},{capture:true});
 canvas.addEventListener('pointercancel',()=>{laserDragging=false;},{capture:true});

 // Electric guitar slide-strumming state
 let lastStrumString=-1;
 const lastPluckAt=[0,0,0,0,0,0];
 function hitToGuitarString(hit){
  const u=hit?.uv?.x??0.5;
  return Math.max(0,Math.min(5,Math.floor(u*6)));
 }
 function triggerGuitarPluck(stringIdx,velocity=0.85){
  const nowMs=performance.now();
  if(nowMs-lastPluckAt[stringIdx]<65)return;
  lastPluckAt[stringIdx]=nowMs;
  const tone=musicCorner.userData.getTone?.()?.id??'clean';
  soundscape.pluckGuitarString(stringIdx,velocity,tone);
  musicCorner.userData.pluckVisual?.(stringIdx,velocity);
 }
 function strumChord(indices=[0,2,3,5],stepMs=55){
  indices.forEach((s,i)=>{
   setTimeout(()=>triggerGuitarPluck(s,0.72),i*stepMs);
  });
 }

 const shelfProps=deskWallDecor.userData.interactive??{};
 const calendarNotes=[
  '12月20日 · 被珊瑚红笔圈起的一天',
  '挂布日历 · 轻轻晃了晃',
  '12月20日 · 冬日生日纪念',
 ];
 let calNoteIdx=0;

 // Lifecycle listeners are registered below after paused/last are initialized.
 // Room movement stays on the canvas.
 createInteraction(canvas,camera,rig,architecture.navigation,furniture,()=>{},[
  {
   label:'推开房门',
   objects:entryDoor.interactiveMeshes,
   enabled:()=>!entryDoor.isOpen,
   onClick:()=>{
    if(!entryDoor.isOpen)triggerOpenDoor();
   }
  },
  {
   label:'照片墙',
   objects:photoWall.userData.interactiveMeshes??[],
   enabled:()=>doorOpened,
   onClick:hit=>{
    const idx=Number.isInteger(hit?.object?.userData?.photoIndex)?hit.object.userData.photoIndex:0;
    openPhotoWall(idx,true);
   }
  },
  {
   label:'吉他音箱',
   objects:musicCorner.userData.ampMeshes??[],
   enabled:()=>doorOpened,
   onClick:()=>{
    const tone=musicCorner.userData.cycleTone?.();
    soundscape.playAmpSwitch();
    if(tone)showPropFeedback(`音箱音色 · ${tone.label}`);
   }
  },
  {
   label:'电吉他',
   objects:musicCorner.userData.guitarMeshes??[],
   enabled:()=>doorOpened,
   onClick:()=>{
    if(camera.position.distanceTo(musicCorner.position)>1.45){
     rig.go(PRESETS.guitar);
     showPropFeedback('电吉他 · 滑动拨动琴弦');
    }
    strumChord([0,2,3,4,5],48);
   }
  },
  {
   label:'落地灯',
   objects:noguchiLamp.userData.interactiveMeshes??[],
   enabled:()=>doorOpened,
   onClick:()=>{
    const on=noguchiLamp.userData.toggle?.();
    soundscape.playLampClick(on,'floor');
    showPropFeedback(on?'落地灯 · 已开启':'落地灯 · 已关闭');
   }
  },
  ...(deskLampObj?[{
   label:'书桌台灯',
   objects:[deskLampObj],
   enabled:()=>doorOpened,
   onClick:()=>{
    const on=deskLampObj.userData.toggle?.();
    soundscape.playLampClick(on,'table');
    showPropFeedback(on?'书桌台灯 · 已开启':'书桌台灯 · 已关闭');
   }
  }]:[]),
  ...(nightstandLampObj?[{
   label:'床头台灯',
   objects:[nightstandLampObj],
   enabled:()=>doorOpened,
   onClick:()=>{
    const on=nightstandLampObj.userData.toggle?.();
    soundscape.playLampClick(on,'table');
    showPropFeedback(on?'床头台灯 · 已开启':'床头台灯 · 已关闭');
   }
  }]:[]),
  ...(shelfProps.candle?[{
   label:'香薰蜡烛',
   objects:[shelfProps.candle],
   enabled:()=>doorOpened,
   onClick:()=>{
    const lit=deskWallDecor.userData.toggleCandle?.();
    if(lit)soundscape.playCandleLight();
    else soundscape.playCandleBlow();
    showPropFeedback(lit?'香薰蜡烛 · 已点燃':'香薰蜡烛 · 已吹灭');
   }
  }]:[]),
  ...(shelfProps.clock?[{
   label:'小闹钟',
   objects:[shelfProps.clock],
   enabled:()=>doorOpened,
   onClick:()=>{
    deskWallDecor.userData.triggerClockRing?.();
    soundscape.playAlarmClockRing();
    showPropFeedback('小闹钟 · 晚上 8:20');
   }
  }]:[]),
  ...(shelfProps.bear?[{
   label:'陶瓷小熊',
   objects:[shelfProps.bear],
   enabled:()=>doorOpened,
   onClick:()=>{
    deskWallDecor.userData.triggerBearTap?.();
    soundscape.playCeramicTap();
    showPropFeedback('陶瓷小熊 · 轻轻点了点头');
   }
  }]:[]),
  ...(shelfProps.calendar?[{
   label:'生日挂历',
   objects:[shelfProps.calendar],
   enabled:()=>doorOpened,
   onClick:()=>{
    deskWallDecor.userData.triggerCalendarSway?.();
    soundscape.playFabricRustle();
    showPropFeedback(calendarNotes[calNoteIdx++%calendarNotes.length]);
   }
  }]:[]),
  {
   label:'星空夜景窗',
   objects:nightWindow.userData.interactiveMeshes??[],
   enabled:()=>doorOpened,
   onClick:()=>{
    nightWindow.userData.triggerShootingStar?.();
    soundscape.playStarChime();
    showPropFeedback('流星划过 · 许个愿吧');
   }
  },
  {
   label:'生日小树',
   objects:mediumPlant.userData.interactiveMeshes??[],
   enabled:()=>doorOpened,
   onClick:()=>{
    mediumPlant.userData.triggerShake?.();
    soundscape.playTreeChime();
    showPropFeedback('生日小树 · 叮叮轻响');
   }
  },
  {
   label:'小猫咪',
   objects:catsCorner.catMeshes,
   enabled:()=>doorOpened,
   onClick:hit=>{
    const id=hit?.object?.userData?.catId??'blue';
    focusCatEyeLevel(id,true);
   }
  },
  {
   label:'气球',
   objects:gifts.balloonMeshes??[],
   enabled:()=>doorOpened,
   onClick:hit=>{
    const res=gifts.tapBalloon?.(hit?.object);
    if(res)soundscape.playBalloonTap(res.isFoil);
   }
  },
  {
   label:'礼物盒',
   objects:gifts.giftMeshes??[],
   enabled:()=>doorOpened,
   onClick:hit=>{
    const wp=gifts.shakeGift?.(hit?.object);
    soundscape.playGiftShake();
    if(wp)effects.triggerMiniSparkle(wp.x,wp.y+0.18,wp.z);
    showPropFeedback('礼物盒 · 里面轻轻晃动');
   }
  }
 ],{
  isOverlayOpen:isAnyOverlayOpen,
  onHover:updateHoverCursor,
  dragTargets:[
   {
    label:'滑动抚摸小猫',
    cursor:'grab',
    objects:catsCorner.catMeshes,
    enabled:()=>doorOpened&&catViewActive&&!laserMode,
    onMove:(hit)=>{
     if(!hit)return;
     const id=hit.object?.userData?.catId??focusedCatId??'blue';
     const res=catsCorner.strokeCat(id,hit.point,camera.position);
     const now=performance.now();
     if(res?.spawnedHeart&&now-lastStrokePurrAt>650){
      lastStrokePurrAt=now;
      soundscape.playCatPurr();
      effects.triggerMiniSparkle(hit.point.x,hit.point.y+0.06,hit.point.z);
     }
    },
    onEnd:(hit,wasClick)=>{
     if(wasClick){
      const id=hit?.object?.userData?.catId??focusedCatId??'blue';
      focusCatEyeLevel(id,true);
     }
    }
   },
   {
    label:'拖拽移动猫窝 · 点击唤猫',
    cursor:'grab',
    objects:catsCorner.bowlMeshes,
    enabled:()=>doorOpened,
    onMove:(hit,speed,e)=>{
     if(!e)return;
     const r=canvas.getBoundingClientRect();
     bowlRay.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);
     if(bowlRay.ray.intersectPlane(bowlPlane,bowlHitPt)){
      catsCorner.moveBowl(bowlHitPt.x,bowlHitPt.z);
     }
    },
    onEnd:(hit,wasClick)=>{
     if(wasClick){
      const res=catsCorner.interactBowl();
      soundscape.playCatPurr();
      if(res.action==='recall'){
       showPropFeedback('猫抓盆 · 小猫正跑回窝里打盹');
      }else{
       showPropFeedback(`猫抓盆 · ${res.label}伸了个懒腰出去散步啦`);
      }
     }else{
      showPropFeedback('猫窝已移动到新位置');
     }
    }
   },
   {
    label:'吉他琴弦',
    cursor:'ew-resize',
    objects:musicCorner.userData.strumZone?[musicCorner.userData.strumZone]:[],
    enabled:()=>doorOpened,
    onStart:hit=>{
     const s=hitToGuitarString(hit);
     lastStrumString=s;
     triggerGuitarPluck(s,0.88);
    },
    onMove:(hit,speed)=>{
     if(!hit)return;
     const s=hitToGuitarString(hit);
     if(s!==lastStrumString){
      const step=s>lastStrumString?1:-1;
      const vel=Math.min(1.0,0.62+speed*0.025);
      for(let i=lastStrumString+step;step>0?i<=s:i>=s;i+=step){
       triggerGuitarPluck(i,vel);
      }
      lastStrumString=s;
     }
    },
    onEnd:(hit,wasClick)=>{
     lastStrumString=-1;
     if(wasClick&&camera.position.distanceTo(musicCorner.position)>1.45){
      rig.go(PRESETS.guitar);
      showPropFeedback('电吉他 · 滑动拨动琴弦');
     }
    }
   }
  ]
 });
 function resize(){
  const {clientWidth:width,clientHeight:height}=canvas;
  if(!width||!height)return;
  renderer.setSize(width,height,false);
  camera.aspect=width/height;
  camera.updateProjectionMatrix();
 }
 new ResizeObserver(resize).observe(canvas);
 resize();

 // Start standing in front of the closed 3D vintage wooden door with birthday sign
 rig.camera.position.set(.85,ROOM.eye,ROOM.length/2+1.62);
 rig.target.copy(rig.camera.position);
 const doorAngles=rig.angles(rig.camera.position,[.85,1.22,ROOM.length/2]);
 rig.yaw=rig.targetYaw=doorAngles.yaw;
 rig.pitch=rig.targetPitch=doorAngles.pitch;
 rig.apply();

 setTimeout(()=>{
  if(!doorOpened){
   story.say([
    '门缝里透出温暖的光……木门上挂着一块手写生日木牌。',
    '有人在里面悄悄准备了小惊喜，轻轻推开门吧。'
   ],{
    actions:[{label:'推开房门',primary:true,onClick:triggerOpenDoor}]
   });
  }
 },650);
 let last=performance.now(),frames=0,samples=0,slow=0;let paused=false;
 const prevCamPos=camera.position.clone();
 let stepAccum=0,stepIndex=0;
 document.addEventListener('visibilitychange',()=>{paused=document.hidden;last=performance.now();rig.keys.clear();});
 addEventListener('pagehide',e=>{rig.keys.clear();if(e.persisted){paused=true;projection.pauseForHide();}else projection.dispose();});
 addEventListener('pageshow',e=>{if(!e.persisted)return;paused=document.hidden;last=performance.now();rig.keys.clear();projection.resumeAfterShow();});
 function frame(now){requestAnimationFrame(frame);if(paused)return;const raw=(now-last)/1000;last=now;const dt=Math.min(raw,.05);rig.update(dt);
  // Subtle warm oak floorboard footsteps synced to walking distance
  if(doorOpened&&!isAnyOverlayOpen()){
   const moved=Math.hypot(camera.position.x-prevCamPos.x,camera.position.z-prevCamPos.z);
   if(moved>0.0008&&moved<0.25){
    stepAccum+=moved;
    if(stepAccum>=0.48){
     stepAccum=0;
     soundscape.playFootstep(stepIndex++);
    }
   }
  }
  prevCamPos.copy(camera.position);
  // Update interactive lamps first so their smooth fade drives the 3D PointLights
  noguchiLamp.userData.update?.(dt);
  deskLampObj?.userData.update?.(dt);
  nightstandLampObj?.userData.update?.(dt);
  // Real-time camera-tracked warm spotlight during guided exploration;
  // once all exploration is complete (finaleTriggered), whole room stays uniformly bright with NO warm-light tracking.
  const freeExploreBright=finaleTriggered&&!projection.active&&!candleWishDim;
  if(!freeExploreBright){
   computeGazePoint(_gazeTarget);
   smoothFocusPos.lerp(_gazeTarget,Math.min(1,dt*5.5));
   ROOM_LIGHT_UNIFORMS.uFocusPos.value.copy(smoothFocusPos);
  }
  const desiredFull=projection.active||candleWishDim?0.0:targetFullBright;
  currentFullBright+=(desiredFull-currentFullBright)*Math.min(1,dt*2.4);
  if(Math.abs(desiredFull-currentFullBright)<0.004)currentFullBright=desiredFull;
  ROOM_LIGHT_UNIFORMS.uFullBright.value=currentFullBright;
  const desiredDim=projection.active?0.12:(candleWishDim?0.15:0.20);
  currentDimLevel+=(desiredDim-currentDimLevel)*Math.min(1,dt*2.4);
  ROOM_LIGHT_UNIFORMS.uDimLevel.value=currentDimLevel;
  // Sync 3D physical furniture lights: warm gaze-tracking before finale, steady full-room brightness after finale
  const cinemaMix=projection.active?1:0;
  const candleMix=candleWishDim?1:0;
  const deskDist=Math.hypot(smoothFocusPos.x-0.98,smoothFocusPos.z-(-1.98));
  const deskNear=freeExploreBright?0:(1-T.MathUtils.smoothstep(deskDist,0.55,1.45));
  const targetHemi=cinemaMix?0.34:(candleMix?0.46:T.MathUtils.lerp(0.46,1.62,currentFullBright));
  const targetKey=cinemaMix?0.12:(candleMix?0.18:T.MathUtils.lerp(0.16,0.76,currentFullBright));
  const spotBaseIntensity=T.MathUtils.lerp(1.35,0.58,deskNear);
  const targetFocusIntensity=freeExploreBright?0.0:(cinemaMix?0.08:(candleMix?0.32:T.MathUtils.lerp(spotBaseIntensity,0.0,currentFullBright)));
  const deskLampMult=deskLampObj?.userData.getIntensity?.()??1;
  const floorLampMult=noguchiLamp.userData.getIntensity?.()??1;
  const nightstandLampMult=nightstandLampObj?.userData.getIntensity?.()??1;
  const targetDeskLamp=(cinemaMix?0.10:(candleMix?0.16:(freeExploreBright?0.72:T.MathUtils.lerp(0.32,0.72,currentFullBright)*(1-deskNear*0.25))))*deskLampMult;
  const targetFloorLamp=(cinemaMix?0.10:0.62)*floorLampMult;
  const targetNightstandLamp=(cinemaMix?0.10:0.68)*nightstandLampMult;
  lights.quietFill.intensity+=(targetHemi-lights.quietFill.intensity)*Math.min(1,dt*3);
  lights.warm.intensity+=(targetKey-lights.warm.intensity)*Math.min(1,dt*3);
  lights.deskLamp.intensity+=(targetDeskLamp-lights.deskLamp.intensity)*Math.min(1,dt*5);
  lights.floorLamp.intensity+=(targetFloorLamp-lights.floorLamp.intensity)*Math.min(1,dt*5);
  lights.nightstandLamp.intensity+=(targetNightstandLamp-lights.nightstandLamp.intensity)*Math.min(1,dt*5);
  lights.focusLight.intensity+=(targetFocusIntensity-lights.focusLight.intensity)*Math.min(1,dt*4.5);
  if(freeExploreBright&&lights.focusLight.intensity<0.005)lights.focusLight.intensity=0;
  // Only track gaze with focusLight while in spotlight exploration mode
  if(!freeExploreBright){
   const focusLerp=T.MathUtils.lerp(0.66,0.48,deskNear);
   lights.focusLight.position.set(
    T.MathUtils.lerp(camera.position.x,smoothFocusPos.x,focusLerp),
    Math.max(1.52+deskNear*0.42,T.MathUtils.lerp(camera.position.y+0.30,smoothFocusPos.y+0.36,0.55)),
    T.MathUtils.lerp(camera.position.z,smoothFocusPos.z,focusLerp)
   );
  }
  entryDoor.update(dt,now);
  catsCorner.update(now,dt,camera.position,doorOpened,rig.reducedMotion);
  if(!rig.reducedMotion){furniture.update(dt);gifts.update(now,dt);bunting.userData.update(now);partyAtmosphere.update(now);bannerDecor?.userData.update(now);mediumPlant.userData.update?.(now,dt);musicCorner.userData.update?.(dt,now);deskWallDecor.userData.update?.(dt,now);nightWindow.userData.update(now,dt);cakePlate.update(dt,now);effects.update(dt,now);if(vinylSpinning&&!projection.active&&turntableRecord){turntableRecord.rotation.y-=dt*1.15;}}renderer.render(scene,camera);frames++;samples+=raw;if(raw>.033)slow++;if(samples>5){canvas.dataset.frameMs=(samples/frames*1000).toFixed(1);canvas.dataset.drawCalls=renderer.info.render.calls;canvas.dataset.triangles=renderer.info.render.triangles;canvas.dataset.furnitureCount=furniture.items.size;canvas.dataset.cameraPosition=camera.position.toArray().map(x=>x.toFixed(3)).join(',');if(slow/frames>.4&&renderer.getPixelRatio()>1){renderer.setPixelRatio(Math.max(1,renderer.getPixelRatio()-.25));resize();}frames=0;samples=0;slow=0;}}
 furniture.update(0);renderer.render(scene,camera);loading.classList.add('done');loading.setAttribute('aria-hidden','true');requestAnimationFrame(frame);
 // Furniture remains registered independently of the architectural enclosure.
 window.roomApp={scene,camera,rig,furniture,catsCorner,architecture,lights,renderer,presets:PRESETS,diagnostics:()=>({version:'pastel-night-v2',position:camera.position.toArray(),fov:camera.fov,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,pixelRatio:renderer.getPixelRatio(),furnitureCount:furniture.items.size,shadowMaps:renderer.shadowMap.enabled})};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();loading.classList.remove('done');loading.setAttribute('aria-label','画面连接已暂停，请刷新页面');});
}
boot().catch(error=>{console.error(error);loading.setAttribute('aria-label','暂时无法打开小屋，请刷新重试');});
