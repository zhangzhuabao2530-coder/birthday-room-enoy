import * as T from 'three';

// Tabletop-scale solid geometry. Optical axis is +X; reel axles run along Z.
export async function createProjectorModel(){
 const root=new T.Group();root.name='compact-film-projector-3d';
 const texture=await new T.TextureLoader().loadAsync('./assets/furniture/projector-black-enamel.png');
 texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(7,7);
 const body=new T.MeshStandardMaterial({map:texture,color:0xc9beb0,roughness:.74,metalness:.24,emissive:0x3d3630,emissiveIntensity:.23});
 const black=new T.MeshStandardMaterial({color:0x45413e,roughness:.72,metalness:.22});
 const metal=new T.MeshStandardMaterial({color:0x68665f,roughness:.51,metalness:.52});
 const brass=new T.MeshStandardMaterial({color:0x8d7450,roughness:.5,metalness:.55});
 const rubber=new T.MeshStandardMaterial({color:0x211e1b,roughness:.88,metalness:0});
 const glass=new T.MeshPhysicalMaterial({color:0x182b38,roughness:.12,metalness:.35,clearcoat:1,emissive:0x112130,emissiveIntensity:.2});
 function mesh(name,geo,mat,pos){const m=new T.Mesh(geo,mat);m.name=name;m.position.set(...pos);root.add(m);return m;}
 function roundedBox(name,w,h,d,r,mat,pos){
  const s=new T.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);
  s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
  const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r*.6,bevelSegments:3,steps:1,curveSegments:4});g.translate(0,0,-(d-2*r)/2);
  return mesh(name,g,mat,pos);
 }
 function cylinder(name,radius,depth,mat,pos,axis='z',segments=32){
  const m=mesh(name,new T.CylinderGeometry(radius,radius,depth,segments),mat,pos);
  if(axis==='z')m.rotation.x=Math.PI/2;else if(axis==='x')m.rotation.z=-Math.PI/2;
  return m;
 }
 function rod(name,a,b,r,mat){const v=new T.Vector3(...a),end=new T.Vector3(...b),m=mesh(name,new T.CylinderGeometry(r,r,v.distanceTo(end),10),mat,v.clone().add(end).multiplyScalar(.5).toArray());m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(v).normalize());return m;}
 roundedBox('stable-base',.231,.010,.145,.003,black,[0,.012,0]);
 for(const x of [-.085,.085])for(const z of [-.052,.052])cylinder('rubber-foot',.010,.009,rubber,[x,.0045,z],'y',12);
 roundedBox('solid-black-body',.230,.118,.148,.011,body,[0,.076,0]);
 roundedBox('side-service-panel',.193,.091,.006,.005,black,[-.005,.076,.077]);
 roundedBox('back-service-panel',.193,.091,.006,.005,black,[-.005,.076,-.077]);
 // Side controls and fasteners exist on both sides, rather than on a printed face.
 for(const z of [-.083,.083]){
  cylinder('transport-dial',.026,.010,metal,[-.054,.076,z]);
  cylinder('transport-dial-inset',.019,.012,black,[-.054,.076,z]);
  cylinder('speed-knob',.014,.012,brass,[.058,.061,z]);
  cylinder('upper-guide',.010,.012,metal,[.055,.105,z]);
  for(const x of [-.087,.081])for(const y of [.043,.108])cylinder('panel-screw',.0032,.005,brass,[x,y,z], 'z',10);
 }
 for(let i=0;i<5;i++)roundedBox('rear-vent',.007,.047,.004,.001,black,[-.08+i*.017,.081,-.079]);
 // Thick spoked reels: outer ring, hub, spokes and wound film are all volumetric.
 for(const [index,x,y,r] of [[0,-.083,.225,.073],[1,.071,.216,.068]]){
  rod('reel-support',[x*.65,.131,0],[x,y,0],.008,black);
  cylinder('wound-film',r*.68,.019,rubber,[x,y,0]);
  for(const z of [-.014,.014]){
   const ring=mesh('reel-rim',new T.TorusGeometry(r,.004,8,48),metal,[x,y,z]);
   cylinder('reel-hub',.014,.008,metal,[x,y,z]);
   for(let j=0;j<6;j++){
    const a=j*Math.PI/3+index*.2;
    rod('reel-spoke',[x+Math.cos(a)*.012,y+Math.sin(a)*.012,z],[x+Math.cos(a)*(r-.004),y+Math.sin(a)*(r-.004),z],.004,metal);
   }
  }
  cylinder('reel-axle-cap',.007,.036,brass,[x,y,0]);
 }
 // Short film path with rollers, between reels and film gate.
 for(const p of [[-.07,.151,.033],[.025,.136,.033],[.073,.151,.033]])cylinder('film-guide',.008,.012,metal,p);
 rod('film-strip-a',[-.083,.174,.032],[-.07,.151,.032],.0028,rubber);
 rod('film-strip-b',[-.07,.151,.032],[.025,.136,.032],.0028,rubber);
 rod('film-strip-c',[.025,.136,.032],[.071,.169,.032],.0028,rubber);
 cylinder('lens-barrel',.033,.060,black,[.134,.088,0],'x');
 cylinder('focus-ring',.037,.016,metal,[.158,.088,0],'x');
 cylinder('lens-rim',.035,.012,black,[.172,.088,0],'x');
 cylinder('optical-glass',.0285,.002,glass,[.179,.088,0],'x');
 cylinder('inner-optics',.018,.002,black,[.1805,.088,0],'x');
 const highlight=new T.MeshBasicMaterial({color:0x8c9b9d});
 const glint=mesh('lens-glint',new T.SphereGeometry(.003,10,6),highlight,[.182,.100,-.009]);glint.scale.x=.15;
 for(let i=0;i<20;i++){
  const a=i*Math.PI/10;
  rod('focus-grip',[.154,.088+Math.cos(a)*.037,Math.sin(a)*.037],[.162,.088+Math.cos(a)*.037,Math.sin(a)*.037],.0011,black);
 }
 // Subtle local trim light harmonized with scene-level warm lighting in lighting.js.
 const hemi=new T.HemisphereLight(0xe9d9c6,0x4c3b34,.18);hemi.name='projector-soft-fill';root.add(hemi);
 const key=new T.PointLight(0xf1d9bf,.22,1.6,1.8);key.position.set(.35,.55,.45);root.add(key);
 const rim=new T.PointLight(0xd7d7dc,.12,1.4,1.8);rim.position.set(-.35,.40,-.45);root.add(rim);
 root.userData.projectorModel=true;
 // Batch static parts by shared material to keep the solid model inexpensive.
 const buckets=new Map(),parts=root.children.filter(o=>o.isMesh);
 root.userData.parts=parts.map(o=>o.name);
 for(const part of parts){
  part.updateMatrix();let g=part.geometry.clone().applyMatrix4(part.matrix);
  if(g.index){const flat=g.toNonIndexed();g.dispose();g=flat;}
  if(!buckets.has(part.material))buckets.set(part.material,[]);buckets.get(part.material).push(g);
  root.remove(part);part.geometry.dispose();
 }
 for(const [mat,geometries]of buckets){
  const merged=new T.BufferGeometry();
  for(const name of ['position','normal','uv']){
   const length=geometries.reduce((sum,g)=>sum+g.attributes[name].array.length,0),values=new Float32Array(length);let offset=0;
   for(const g of geometries){values.set(g.attributes[name].array,offset);offset+=g.attributes[name].array.length;}
   merged.setAttribute(name,new T.BufferAttribute(values,name==='uv'?2:3));
  }
  for(const g of geometries)g.dispose();merged.computeBoundingSphere();
  const batch=new T.Mesh(merged,mat);batch.name='projector-solid-part-batch';root.add(batch);
 }
 // Tabletop contact: broad warm occlusion with a compact, soft foot shadow.
 const contactMaterial=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{tint:{value:new T.Color(0x30221b)},strength:{value:.30}},
  vertexShader:'varying vec2 uvContact;void main(){uvContact=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 uvContact;uniform vec3 tint;uniform float strength;void main(){vec2 p=abs(uvContact-.5)*2.;float edge=1.-smoothstep(.42,1.,max(p.x,p.y));gl_FragColor=vec4(tint,pow(edge,1.6)*strength);\n#include <colorspace_fragment>\n}'
 });
 const contact=new T.Mesh(new T.PlaneGeometry(.264,.184),contactMaterial);
 contact.name='projector-tabletop-contact';contact.rotation.x=-Math.PI/2;contact.position.y=.0012;contact.renderOrder=1;contact.raycast=()=>{};root.add(contact);
 // A very narrow receiver on the existing paper tabletop bridges its baked perspective.
 const receiver=new T.Mesh(new T.PlaneGeometry(.205,.026),contactMaterial);
 receiver.name='projector-cabinet-occlusion';receiver.rotation.y=Math.PI/2;receiver.position.set(-.062,-.006,0);receiver.renderOrder=1;receiver.raycast=()=>{};root.add(receiver);
 root.userData.integration={body:[.230,.118,.148],base:[.231,.010,.145],reelRadii:[.073,.068]};
 return root;
}
