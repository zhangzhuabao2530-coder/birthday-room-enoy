import * as T from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {createCollageMaterial,createPaperMaterial,softenFurnitureMaterials} from './materials.js';

function place(object,config){object.position.fromArray(config.position??[0,0,0]);object.rotation.set(...(config.rotation??[0,0,0]));object.scale.fromArray(config.scale??[1,1,1]);return object;}

export class FurnitureManager{
 constructor(scene,onChange=()=>{}){this.root=new T.Group();this.root.name='furniture';scene.add(this.root);this.items=new Map();this.pending=new Set();this.loader=new GLTFLoader();this.onChange=onChange;}
 async card(config,owned){
  const map=await new T.TextureLoader().loadAsync(config.image);owned.textures.add(map);map.colorSpace=T.SRGBColorSpace;
  const material=config.material??createCollageMaterial(map,config);if(!config.material)owned.materials.add(material);
  const geometry=new T.PlaneGeometry(...(config.size??[1,1]));owned.geometries.add(geometry);
  const rect=config.uvRect??[0,0,1,1];
  if(config.uvRect){const uv=geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,rect[0]+uv.getX(i)*rect[2],rect[1]+uv.getY(i)*rect[3]);}
  const group=new T.Group(),face=new T.Mesh(geometry,material);face.name='printed-face';group.add(face);
  if(config.uvRect)face.userData.uvRect=config.uvRect;
  // Pick the painted silhouette, not the invisible rectangle around a cutout.
  if(map.image&&typeof document!=='undefined'){
   const maskCanvas=document.createElement('canvas'),w=256,h=Math.max(1,Math.round(w*map.image.height*rect[3]/(map.image.width*rect[2])));maskCanvas.width=w;maskCanvas.height=h;
   const context=maskCanvas.getContext('2d',{willReadFrequently:true});context.drawImage(map.image,rect[0]*map.image.width,(1-rect[1]-rect[3])*map.image.height,rect[2]*map.image.width,rect[3]*map.image.height,0,0,w,h);const pixels=context.getImageData(0,0,w,h).data,alpha=new Uint8Array(w*h);for(let i=0;i<alpha.length;i++)alpha[i]=pixels[i*4+3];face.userData.pickMask={w,h,alpha};
  }
  if(config.thickness>0){
   const [w,h]=config.size??[1,1],shape=new T.Shape();const points=config.outline??[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];shape.moveTo(...points[0]);for(const p of points.slice(1))shape.lineTo(...p);shape.closePath();
   const bodyGeo=new T.ExtrudeGeometry(shape,{depth:config.thickness,bevelEnabled:false});bodyGeo.translate(0,0,-config.thickness-.001);owned.geometries.add(bodyGeo);
   const bodyMat=createPaperMaterial({color:config.edgeColor??0x8e8070});owned.materials.add(bodyMat);const body=new T.Mesh(bodyGeo,bodyMat);body.name='paper-thickness';group.add(body);
  }
  return group;
 }
 contactShadow(config,owned){
  const geo=new T.PlaneGeometry(...(config.size??[1,.6]));owned.geometries.add(geo);
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{opacity:{value:config.opacity??.22},tint:{value:new T.Color(config.color??0x28212b)}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform float opacity;uniform vec3 tint;void main(){float d=length((vUv-.5)*2.);float a=pow(1.-smoothstep(0.,1.,d),2.)*opacity;gl_FragColor=vec4(tint,a);\n#include <colorspace_fragment>\n}'});owned.materials.add(material);
  const shadow=new T.Mesh(geo,material);shadow.name='art-contact-shadow';shadow.rotation.set(...(config.rotation??[-Math.PI/2,0,0]));shadow.position.set(...(config.position??[0,.003,0]));shadow.renderOrder=1;shadow.raycast=()=>{};return shadow;
 }
 async add(config){
  if(!config.id)throw Error('Furniture requires id');if(this.items.has(config.id)||this.pending.has(config.id))throw Error('Duplicate furniture id: '+config.id);this.pending.add(config.id);
  const owned={geometries:new Set(),materials:new Set(),textures:new Set()};
  try{
   let object=config.object;
   if(!object&&config.factory){
    object=await config.factory();
    if(!config.preserveMaterials)softenFurnitureMaterials(object);
    object.traverse(o=>{
     if(o.geometry)owned.geometries.add(o.geometry);
     for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[]){owned.materials.add(m);Object.values(m).filter(v=>v?.isTexture).forEach(v=>owned.textures.add(v));}
    });
   }
   if(!object&&config.model){object=(await this.loader.loadAsync(config.model)).scene;if(!config.preserveMaterials)softenFurnitureMaterials(object);object.traverse(o=>{if(o.geometry)owned.geometries.add(o.geometry);for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[]){owned.materials.add(m);Object.values(m).filter(v=>v?.isTexture).forEach(v=>owned.textures.add(v));}});}
   if(!object&&config.image)object=await this.card(config,owned);
   if(!object&&config.layers){object=new T.Group();for(const [index,layer]of config.layers.entries()){const card=await this.card({...config,...layer,layers:undefined},owned);place(card,{...layer,position:layer.position??[0,0,index*.018]});card.name=layer.id??`paper-layer-${index}`;object.add(card);}}
   if(!object)throw Error('Furniture requires object, model, image or layers');
   place(object,config);object.userData.furnitureId=config.id;
   if(config.material)object.traverse(o=>{if(o.isMesh)o.material=config.material;});
   if(config.clickArea){config.clickArea.userData.furnitureId=config.id;if(!config.clickArea.parent)object.add(config.clickArea);}
   if(config.shadow)object.add(this.contactShadow(config.shadow,owned));
   this.root.add(object);this.items.set(config.id,{object,config,owned});this.onChange();return object;
  }catch(error){this.dispose(owned);throw error;}finally{this.pending.delete(config.id);}
 }
 dispose(owned){for(const g of owned.geometries)g.dispose();for(const m of owned.materials)m.dispose();for(const t of owned.textures)t.dispose();}
 isVisibleHit(hit){const mask=hit.object.userData.pickMask;if(!mask||!hit.uv)return true;const rect=hit.object.userData.uvRect??[0,0,1,1],u=(hit.uv.x-rect[0])/rect[2],v=(hit.uv.y-rect[1])/rect[3];const x=Math.min(mask.w-1,Math.max(0,Math.floor(u*mask.w))),y=Math.min(mask.h-1,Math.max(0,Math.floor((1-v)*mask.h)));return mask.alpha[y*mask.w+x]>16;}
 remove(id){const item=this.items.get(id);if(!item)return;this.root.remove(item.object);this.dispose(item.owned);this.items.delete(id);this.onChange();}
 update(dt){for(const {object,config}of this.items.values())config.animate?.(object,dt);}
}
