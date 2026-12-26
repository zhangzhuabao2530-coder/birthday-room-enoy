import * as T from 'three';

// Shared reactive uniforms for camera-tracked warm spotlight & full-room finale illumination.
// Defaults keep full brightness (uFullBright = 1) so standalone tests & non-story scenes stay unchanged.
export const ROOM_LIGHT_UNIFORMS = {
 uFocusPos: { value: new T.Vector3(0, 1.2, 0) },
 uFocusRadius: { value: 2.35 },
 uDimLevel: { value: 0.28 },
 uFullBright: { value: 1.0 },
};

// World-anchored painted illumination. Texture artwork comes from imagegen;
// no procedural dirt, screen-space grain or global sepia color grading.
export function createPaperMaterial({map,color=0xffffff,kind=0,lightResponse=1,opacity=1}={}){
 const mat=new T.MeshBasicMaterial({...(map?{map}:{}),color,side:T.DoubleSide,transparent:opacity<1,opacity});
 mat.userData={paper:true,kind,lightResponse};
 mat.onBeforeCompile=shader=>{
  shader.uniforms.uPaperKind={value:kind};shader.uniforms.uPaperResponse={value:lightResponse};
  shader.uniforms.uFocusPos=ROOM_LIGHT_UNIFORMS.uFocusPos;
  shader.uniforms.uFocusRadius=ROOM_LIGHT_UNIFORMS.uFocusRadius;
  shader.uniforms.uDimLevel=ROOM_LIGHT_UNIFORMS.uDimLevel;
  shader.uniforms.uFullBright=ROOM_LIGHT_UNIFORMS.uFullBright;
  shader.vertexShader='varying vec3 vPaperWorld;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvPaperWorld = (modelMatrix * vec4(transformed,1.0)).xyz;');
  shader.fragmentShader='varying vec3 vPaperWorld;\nuniform float uPaperKind;\nuniform float uPaperResponse;\nuniform vec3 uFocusPos;\nuniform float uFocusRadius;\nuniform float uDimLevel;\nuniform float uFullBright;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 p = vPaperWorld;
   float rimDistance=max(2.1-abs(p.x),2.38-abs(p.z));
   float corner=smoothstep(0.,.36,2.1-abs(p.x))*smoothstep(0.,.36,2.38-abs(p.z));
   float wallEnd=(.74+.26*smoothstep(0.,.25,p.y))*(1.-.32*smoothstep(2.10,2.7,p.y));
   vec3 artLight=vec3(.115);
   if(uPaperKind<.5){artLight*=wallEnd;artLight*=1.-.26*exp(-max(0.,rimDistance)/.19);}
   else if(uPaperKind<1.5){artLight*=.66+.27*corner;}
   else if(uPaperKind<2.5){artLight=vec3(.115)*(.72+.28*corner);}
   else{artLight=vec3(.115);}
   outgoingLight*=mix(vec3(1.),artLight,uPaperResponse);
   float focusDist=distance(p,uFocusPos);
   float spot=1.-smoothstep(uFocusRadius*.16,uFocusRadius,focusDist);
   float core=pow(spot,1.45);
   vec3 warmSpotTint=mix(vec3(.78,.76,.90),vec3(1.16,1.01,.80),spot);
   float focusMult=mix(uDimLevel,1.12,spot)+core*.08;
   vec3 dynamicLight=mix(warmSpotTint*focusMult,vec3(1.0),uFullBright);
   outgoingLight*=dynamicLight;
   #include <opaque_fragment>
  `);
 };
 mat.customProgramCacheKey=()=>`paper-v7-${kind}-${lightResponse}`;return mat;
}
export function createCollageMaterial(map,options={}){
 const {lighting='paper',color=0xffffff,lightResponse=1,opacity=1}=options;
 if(lighting==='physical')return new T.MeshStandardMaterial({map,color,transparent:true,alphaTest:.035,side:T.DoubleSide,roughness:1,metalness:0,opacity});
 if(lighting==='unlit')return new T.MeshBasicMaterial({map,color,transparent:true,alphaTest:.035,side:T.DoubleSide,opacity});
 const mat=createPaperMaterial({map,color,lightResponse,opacity});mat.transparent=true;mat.alphaTest=.035;return mat;
}
// Enforce warm matte non-plastic PBR values across 3D furniture meshes.
export function softenFurnitureMaterials(root){
 root.traverse(o=>{
  if(!o.isMesh||!o.material)return;
  const list=Array.isArray(o.material)?o.material:[o.material];
  for(const m of list){
   if(!m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial)continue;
   if(m.metalness>=.35){
    m.roughness=Math.max(m.roughness,.42);
    m.metalness=Math.min(m.metalness,.65);
   }else{
    m.roughness=Math.max(m.roughness,.78);
    m.metalness=Math.min(m.metalness,.06);
   }
  }
 });
 return root;
}
