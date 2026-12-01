import * as THREE from 'three';
import {loadBlenderAsset,disposeAsset} from './blender-assets.js';
import {applyCharacterSurface} from './character-materials.js';
// Capture the exact runtime bind pose before the NPC starts moving.
export function captureRigRest(group){
 group.updateMatrixWorld(true);const rest=new Map();
 group.traverse(o=>{if(o.isBone)rest.set(o.name,{bone:o,inverse:o.matrixWorld.clone().invert()});});
 return rest;
}
// Source geometry is authored in the same rest coordinates as our runtime rig.
// Rebind by joint name, never by exporter-dependent joint array ordering.
export function rebindGarment(source,rest){
 if(!source.isSkinnedMesh)throw Error('Garment must be skinned');
 const bones=[],inverses=[];
 for(const b of source.skeleton.bones){const r=rest.get(b.name);if(!r)throw Error('Unknown joint: '+b.name);bones.push(r.bone);inverses.push(r.inverse.clone());}
 const geo=source.geometry.clone();geo.applyMatrix4(source.matrixWorld);
 const materials=(Array.isArray(source.material)?source.material:[source.material]).map(m=>m.clone());
 const mesh=new THREE.SkinnedMesh(geo,Array.isArray(source.material)?materials:materials[0]);mesh.name=source.name;
 mesh.bind(new THREE.Skeleton(bones,inverses),new THREE.Matrix4());
 mesh.normalizeSkinWeights();mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
 return mesh;
}
export async function loadRiggedGarments(group,rest,valid,suit,dark){
 const root=await loadBlenderAsset('human-body',.85,1.85,.55,'human-rig',true);if(!root)return false;
 const garments=[];
 try{
  if(!valid())return false;
  root.updateMatrixWorld(true);
  root.traverse(o=>{
   if(!o.isSkinnedMesh||!o.name.startsWith('GARMENT_'))return;
   const mesh=rebindGarment(o,rest);garments.push(mesh);
   for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
    if(m.name.startsWith('NPC_COAT'))m.color.setHex(suit);
    if(m.name.startsWith('NPC_TROUSER'))m.color.setHex(dark);
    if(m.name.startsWith('NPC_SHIRT'))m.color.setHex(0x344f5a);
   }
   if((Array.isArray(mesh.material)?mesh.material:[mesh.material]).some(m=>/NPC_(COAT|TROUSER|SHIRT)/.test(m.name)))applyCharacterSurface(mesh,'fabric');
  });
  if(garments.length<5)throw Error('Incomplete garment rig');
  if(!valid())return false;
  for(const mesh of garments)group.add(mesh);
  return true;
 }catch(e){console.warn('Escape Lab rig fallback:',e.message);return false;}
 finally{disposeAsset(root);for(const mesh of garments)if(mesh.parent!==group)disposeAsset(mesh);}
}
