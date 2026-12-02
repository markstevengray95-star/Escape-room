import {instrumentMaterial} from './instrument-materials.js';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// Small, independently disposable PBR meshes; dimensions in metres.
export const finish={ceramic:{roughness:.34,metalness:0},steel:{roughness:.32,metalness:.78},plastic:{roughness:.53,metalness:0},rubber:{roughness:.88,metalness:0},glass:{roughness:.12,metalness:0,transparent:true,opacity:.23,depthWrite:false,side:THREE.DoubleSide}};
export function instrumentKit(group,parts){
 function mesh(geo,color,x,y,z,action,extra={}){const m=new THREE.Mesh(geo,instrumentMaterial(color,extra));m.position.set(x,y,z);m.castShadow=!extra.transparent;m.receiveShadow=true;group.add(m);if(action)parts.set(m,action);return m;}
 const box=(w,h,d,c,x,y,z,a,e)=>mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(.009,w/4,h/4,d/4)),c,x,y,z,a,e);
 const cyl=(r,h,c,x,y,z,a,e)=>mesh(new THREE.CylinderGeometry(r,r,h,32),c,x,y,z,a,e);
 const ring=(r,t,c,x,y,z,a,e)=>{const m=mesh(new THREE.TorusGeometry(r,t,8,32),c,x,y,z,a,e);m.rotation.x=Math.PI/2;return m;};
 function vessel(x,z,r,h,y,a,color=0x9ec9da){
  // A closed lathe cross-section models the wall and bottom rather than a solid glass cylinder.
  const t=.003,points=[[0,0],[r-t,0],[r,.004],[r,h-.005],[r-.001,h],[r-t,h],[r-t,.006],[0,.006]].map(([x,y])=>new THREE.Vector2(x,y));
  const body=mesh(new THREE.LatheGeometry(points,32),0xd7eff1,x,y,z,a,finish.glass);body.renderOrder=3;
  const liquid=cyl(r-t-.001,h*.59,color,x,y+.007+h*.295,z,a,{transparent:true,opacity:.62,roughness:.16,depthWrite:false});liquid.renderOrder=2;
  ring(r-.001,.0025,0xc4dfe4,x,y+h,z,a,{...finish.glass,opacity:.65}).renderOrder=4;
  const meniscus=ring(r-t-.002,.0015,color,x,y+.007+h*.59,z,undefined,{transparent:true,opacity:.65,roughness:.16,depthWrite:false});meniscus.renderOrder=2;
  for(let i=1;i<=5;i++)box(i%2?.022:.035,.002,.002,0x4a696f,x+r*.13,y+.018+i*h*.125,z+r+.001);
  return liquid;
 }
 function screen(w,h,x,y,z,action,{round=false,tilt=0}={}){
  const c=document.createElement('canvas');c.width=512;c.height=round?512:256;const ctx=c.getContext('2d'),texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
  const geometry=round?new THREE.CircleGeometry(w/2,48):new THREE.PlaneGeometry(w,h);
  const m=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.x=tilt;group.add(m);if(action)parts.set(m,action);return {mesh:m,ctx,texture,width:c.width,height:c.height};
 }
 function label(text,w,h,x,y,z,tilt=0){const v=screen(w,h,x,y,z,undefined,{tilt});v.ctx.fillStyle='#e7e7df';v.ctx.fillRect(0,0,512,256);v.ctx.fillStyle='#253d43';v.ctx.font='bold 48px sans-serif';v.ctx.textAlign='center';v.ctx.fillText(text,256,145);v.texture.needsUpdate=true;return v.mesh;}
 return {mesh,box,cyl,ring,vessel,screen,label};
}
