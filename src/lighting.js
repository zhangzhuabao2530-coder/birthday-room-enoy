import * as T from 'three';

// Soft warm cozy lighting rig for 3D matte furniture.
// Architecture walls/floor remain MeshBasicMaterial so they never wash out or overexpose.
export function createLighting(scene){
 const group=new T.Group();group.name='lighting';scene.add(group);

 // Enveloping warm cream sky + gentle warm taupe ground bounce prevents crushed dark shadows.
 const quietFill=new T.HemisphereLight(0xfff4e4,0x9e8878,1.55);
 quietFill.name='room-soft-hemisphere';
 group.add(quietFill);

 // Soft directional modeling light from upper-front-center without harsh specular hotspots.
 const warm=new T.DirectionalLight(0xfff0d6,.72);
 warm.name='room-soft-key';
 warm.position.set(.8,2.5,1.8);
 group.add(warm);

 // Gentle low-intensity warm yellow accent at nightstand pleated lamp.
 const nightstandLamp=new T.PointLight(0xffcf88,.68,2.6,1.8);
 nightstandLamp.name='nightstand-lamp-glow';
 nightstandLamp.position.set(-1.93,.86,-.60);
 group.add(nightstandLamp);

 // Gentle low-intensity warm yellow accent at desk pleated lamp.
 const deskLamp=new T.PointLight(0xffd28e,.75,2.8,1.8);
 deskLamp.name='desk-lamp-glow';
 deskLamp.position.set(.48,1.00,-2.12);
 group.add(deskLamp);

 // Soft diffused warm glow from the right-wall Noguchi paper lantern floor lamp.
 const floorLamp=new T.PointLight(0xffd696,.62,2.8,1.8);
 floorLamp.name='noguchi-floor-lamp-glow';
 floorLamp.position.set(1.76,.88,1.64);
 group.add(floorLamp);

 // Dynamic warm focus light that tracks where the camera is looking during story exploration.
 const focusLight=new T.PointLight(0xffd088,0,4.2,1.45);
 focusLight.name='camera-focus-warm-light';
 focusLight.position.set(0,1.55,0);
 group.add(focusLight);

 return {group,warm,quietFill,nightstandLamp,deskLamp,floorLamp,focusLight,mode:'warm-cozy-3d'};
}
