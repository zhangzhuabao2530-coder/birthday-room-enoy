import * as T from 'three';
import {createPaperMaterial} from './materials.js';

// Art-directed dimensions, not a scaled residential floor plan.
export const ROOM=Object.freeze({width:4.2,length:4.76,height:2.7,eye:1.22,margin:.38,fov:46});
export function createArchitecture(scene,textures={}){
 const group=new T.Group();group.name='architecture';scene.add(group);
 const paper=(color,kind=0)=>createPaperMaterial({map:textures.paper,color,kind,lightResponse:kind===2?.9:.95});
 const back=paper(0xfffaf8),left=paper(0xf6f1ed),right=paper(0xfff8f6),front=paper(0xf8f1ef),top=paper(0x9b968e,2);
 const edge=paper(0x6b594d),doorPaper=paper(0x9a9d85);
 function box(name,size,pos,material){const o=new T.Mesh(new T.BoxGeometry(...size),material);o.name=name;o.position.set(...pos);group.add(o);return o;}
 // Full-size UVs and a few millimetres of bow, within the safe collision envelope.
 function panel(name,w,h,pos,rotation,mat,warp=.009,uvRect=[0,0,1,1]){
  const geo=new T.PlaneGeometry(w,h,12,10),p=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<p.count;i++){const u=uv.getX(i),v=uv.getY(i);p.setZ(i,warp*Math.sin(u*Math.PI)*Math.sin(v*Math.PI*2));uv.setXY(i,uvRect[0]+u*uvRect[2],uvRect[1]+v*uvRect[3]);}
  geo.computeVertexNormals();const o=new T.Mesh(geo,mat);o.name=name;o.position.set(...pos);o.rotation.set(...rotation);group.add(o);return o;
 }
 const x=ROOM.width/2,z=ROOM.length/2,h=ROOM.height;
 const westWall=panel('west-paper-wall',ROOM.length+.02,h,[-x,h/2,0],[0,Math.PI/2,0],left);
 const eastWall=panel('east-paper-wall',ROOM.length+.02,h,[x,h/2,0],[0,-Math.PI/2,0],right);
 const northWall=panel('north-paper-wall',ROOM.width,h,[0,h/2,-z],[0,0,0],back,0);
 const doorX=.85,doorHalf=.52,doorHeight=2.12,hallLength=2.6;
 const southLeft=panel('south-left',x+doorX-doorHalf,h,[(-x+doorX-doorHalf)/2,h/2,z],[0,Math.PI,0],front,0);
 const southRight=panel('south-right',x-doorX-doorHalf,h,[(doorX+doorHalf+x)/2,h/2,z],[0,Math.PI,0],front,0);
 const lintel=panel('door-lintel',doorHalf*2,h-doorHeight,[doorX,(h+doorHeight)/2,z],[0,Math.PI,0],front,0);
 panel('hall-left',hallLength,2.3,[doorX-doorHalf,1.15,z+hallLength/2],[0,Math.PI/2,0],left,0);
 panel('hall-right',hallLength,2.3,[doorX+doorHalf,1.15,z+hallLength/2],[0,-Math.PI/2,0],right,0);
 panel('hall-end',doorHalf*2,2.3,[doorX,1.15,z+hallLength],[0,Math.PI,0],front,0);
 panel('hall-ceiling',doorHalf*2,hallLength,[doorX,2.3,z+hallLength/2],[Math.PI/2,0,0],top,0);
 panel('hall-floor',doorHalf*2,hallLength,[doorX,-.006,z+hallLength/2],[-Math.PI/2,0,0],createPaperMaterial({map:textures.floor,color:0xfffbf4,kind:1,lightResponse:.90}),0);

 panel('ceiling',ROOM.width+.04,ROOM.length+.04,[0,h,0],[Math.PI/2,0,0],top,.012);
 const floor=panel('floor',ROOM.width+.04,ROOM.length+.04,[0,-.006,0],[-Math.PI/2,0,0],createPaperMaterial({map:textures.floor,color:0xfffbf4,kind:1,lightResponse:.90}),0);floor.userData.surface='comic-painted-wood';
 // Continuous walls: no paper overlap, ink seams or vertical corner strips.
 box('back-paper-edge',[ROOM.width,.018,.023],[0,.013,-z+.008],edge);
 box('left-paper-edge',[.023,.018,ROOM.length],[-x+.009,.013,0],edge);
 box('right-paper-edge',[.023,.018,ROOM.length],[x-.009,.013,0],edge);
 // Open architectural portal, no closed door leaf obstructing the passage.
 for(const dx of [-.54,.54])box('door-jamb',[.045,2.14,.09],[doorX+dx,1.07,z],edge);
 box('door-header',[1.13,.045,.09],[doorX,2.14,z],edge);
 const navigation=new T.Mesh(new T.PlaneGeometry(ROOM.width,ROOM.length),new T.MeshBasicMaterial({visible:false}));navigation.rotation.x=-Math.PI/2;navigation.name='navigation-floor';group.add(navigation);
 const hallNav=new T.Mesh(new T.PlaneGeometry(1.04,2.6),navigation.material);hallNav.rotation.x=-Math.PI/2;hallNav.position.set(.85,0,z+1.3);navigation.attach(hallNav);
 const walls=[westWall,eastWall,northWall,southLeft,southRight,lintel];
 const originalWallMaterials=walls.map(wall=>wall.material);
 const yellowWallpaper=textures.wallpaper &&
  createPaperMaterial({map:textures.wallpaper,color:0xffffff,lightResponse:.73});
 if(yellowWallpaper){
  const compilePaper=yellowWallpaper.onBeforeCompile;
  yellowWallpaper.onBeforeCompile=shader=>{
   compilePaper(shader);
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', `
    #include <map_fragment>
    diffuseColor.rgb = min(diffuseColor.rgb * 0.83 + vec3(0.185, 0.225, 0.275), vec3(1.0));
   `);
  };
  yellowWallpaper.customProgramCacheKey=()=> 'warm-ivory-wallpaper';
 }
 function setWallpaper(style){
  if(style==='yellow'&&!yellowWallpaper)return false;
  for(const [index,wall] of walls.entries())wall.material=style==='yellow'?yellowWallpaper:originalWallMaterials[index];
  return true;
 }
 return {group,navigation,setWallpaper,materials:{back,left,right,front,top},bounds:ROOM};
}
