import {PRESETS} from './camera.js';
import {createProjectorModel} from './projector-model.js';
import {
 createBedModel,
 createDeskModel,
 createVintageDesktopModel,
 createNightstandModel,
 createSideCabinetModel
} from './furniture-models.js';

export const BED_VARIANTS={
 horizontal:{
  factory:createBedModel,
  position:[-1.12,0,-1.66],
  rotation:[0,0,0],
  camera:PRESETS.bed,
  shadow:{size:[2.06,1.42],position:[0,.003,0],opacity:.22}
 },
 foot:{
  factory:createBedModel,
  position:[-1.32,0,-1.38],
  rotation:[0,-Math.PI/2,0],
  camera:PRESETS.bedFoot,
  shadow:{size:[2.06,1.42],position:[0,.003,0],opacity:.22}
 }
};

export const FURNISHINGS=[
 {id:'bed',...BED_VARIANTS.horizontal},
 {id:'desk',factory:createDeskModel,position:[.98,0,-1.98],rotation:[0,0,0],camera:PRESETS.desk,
  shadow:{size:[1.56,.76],position:[0,.003,0],opacity:.20}},
 {id:'laptop',factory:createVintageDesktopModel,position:[.98,.76,-2.02],rotation:[0,0,0],camera:PRESETS.laptop,
  shadow:{size:[.58,.48],position:[.03,.002,.08],opacity:.14}},
 {id:'nightstand',factory:createNightstandModel,position:[-1.86,0,-.40],rotation:[0,Math.PI/2,0],camera:PRESETS.nightstand,
  shadow:{size:[.76,.54],position:[0,.003,0],opacity:.19}},
 {id:'projector',factory:createProjectorModel,position:[-1.855,.646,-.47],camera:PRESETS.projector,preserveMaterials:true},
 {id:'shelf',factory:createSideCabinetModel,position:[1.86,0,.86],rotation:[0,-Math.PI/2,0],camera:PRESETS.shelf,
  shadow:{size:[1.12,.54],position:[0,.003,0],opacity:.19},
  animate:(obj,dt)=>{const p=obj.getObjectByName('turntable-platter');if(p)p.rotation.y-=dt*.55;}}
];

export async function loadFurnishings(manager){
 const variant=typeof location!=='undefined'&&new URLSearchParams(location.search).get('bed')==='foot'?'foot':'horizontal';
 return Promise.all(FURNISHINGS.map(async config=>{
  const resolved=config.id==='bed'?{...config,...BED_VARIANTS[variant]}:config;
  return manager.add(resolved);
 }));
}
