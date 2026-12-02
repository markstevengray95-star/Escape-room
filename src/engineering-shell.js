import {instrumentMaterial,finishInstrument} from './instrument-materials.js';
import * as THREE from 'three';
import {detailBox,detailCylinder} from './instrument-geometry.js';
import spec from './engineering-shells.json';
import {disposeAsset,loadBlenderAsset} from './blender-assets.js';
// Authored chassis only. Live indicators, controls and moving parts remain separate.
export function mountEngineeringShell(group,id){
 const rows=spec.shells[id];if(!rows)throw Error('Unknown engineering shell '+id);
 const fallback=new THREE.Group();fallback.name=id+'-fallback';fallback.userData.staticApparatusShell=true;group.add(fallback);
 for(const p of rows){const [color,metalness,roughness]=spec.palette[p.mat];const geo=p.shape==='box'?detailBox(...p.size,.006):detailCylinder(p.radius,p.height);
  const mesh=new THREE.Mesh(geo,instrumentMaterial(color,{metalness,roughness}));mesh.name=p.name;mesh.position.set(...p.at);if(p.shape==='cylinder'){if(p.axis==='x')mesh.rotation.z=Math.PI/2;if(p.axis==='z')mesh.rotation.x=Math.PI/2;}mesh.castShadow=true;mesh.receiveShadow=true;fallback.add(mesh);
 }
 let closed=false,model=null;
 const ready=loadBlenderAsset(id,.72,.80,.65,'engineering-apparatus',true).then(root=>{if(!root)return false;if(closed){disposeAsset(root);return false;}model=root;model.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])finishInstrument(m);});model.name=id+'-blender';group.add(model);fallback.removeFromParent();disposeAsset(fallback);group.userData.blenderShell=id;return true;});
 return {ready,close(){closed=true;}};
}
