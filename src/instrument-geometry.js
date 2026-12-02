import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {instrumentQuality} from './instrument-materials.js';
// Preserve bevel silhouettes on large instrument surfaces. Tiny details do not
// need the same tessellation as their enclosing instrument housing.
export function detailBox(w,h,d,radius=.009,quality=instrumentQuality()){
 const small=Math.min(w,h,d),r=Math.min(radius,w/4,h/4,d/4);
 if(small<=.006||(quality==='low'&&small<=.025))return new THREE.BoxGeometry(w,h,d);
 const segments=quality==='high'&&small>=.035?2:1;
 return new RoundedBoxGeometry(w,h,d,segments,r);
}
export function detailCylinder(r,h,quality=instrumentQuality()){return new THREE.CylinderGeometry(r,r,h,quality==='high'?32:quality==='low'?12:r<.025?16:24);}
export function detailRing(r,t,quality=instrumentQuality()){return new THREE.TorusGeometry(r,t,quality==='low'?5:6,quality==='high'?32:quality==='low'?16:24);}
export function triangleCount(g){return (g.index?.count??g.attributes.position.count)/3;}
// Batch only static furniture with identical material settings. Every output
// mesh is still a raycast target for the same station, so no interaction changes.
export function batchFurniture(group,parts){
 const batches=new Map(),out=[];
 for(const m of parts){
  const mat=m.material,k=[mat.color.getHex(),mat.metalness,mat.roughness,mat.userData.instrumentSurface,m.castShadow,m.receiveShadow].join(':');
  if(!batches.has(k))batches.set(k,[]);batches.get(k).push(m);
 }
 for(const rows of batches.values()){
  if(rows.length===1){out.push(rows[0]);continue;}
  const copies=rows.map(m=>{m.updateMatrix();const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();return g.applyMatrix4(m.matrix);});
  const geo=mergeGeometries(copies,false);for(const g of copies)g.dispose();
  if(!geo){out.push(...rows);continue;}
  const first=rows[0],merged=new THREE.Mesh(geo,first.material);merged.name='Station furniture batch';merged.castShadow=first.castShadow;merged.receiveShadow=first.receiveShadow;
  for(const m of rows){m.removeFromParent();m.geometry.dispose();if(m!==first)m.material.dispose();}
  group.add(merged);out.push(merged);
 }
 return out;
}
