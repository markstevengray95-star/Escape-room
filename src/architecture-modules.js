import * as THREE from 'three';
import {architectureModuleSites,spec} from './architecture-modules-model.js';
import {loadBlenderAsset,disposeAsset} from './blender-assets.js';
import {finishInstrument} from './instrument-materials.js';
export function buildArchitectureModules(layout,scene,{active=()=>true,onLoaded=()=>{}}={}){
 const root=new THREE.Group();root.name='architectural-modules';scene.add(root);
 for(const site of architectureModuleSites(layout)){
  const group=new THREE.Group();group.position.set(site.x,site.y,site.z);group.rotation.y=site.rotation;root.add(group);
  const fallback=new THREE.Group();fallback.name='module-fallback';group.add(fallback);
  const rows=spec.shells[site.id],dummy=new THREE.Object3D();
  for(const shape of ['box','cylinder'])for(const [key,[color,metalness,roughness]] of Object.entries(spec.palette)){
   const parts=rows.filter(p=>p.shape===shape&&p.mat===key);if(!parts.length)continue;
   const geo=shape==='box'?new THREE.BoxGeometry(1,1,1):new THREE.CylinderGeometry(1,1,1,16);
   const m=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color,metalness,roughness}),parts.length);
   for(const [i,p] of parts.entries()){dummy.position.set(...p.at);dummy.rotation.set(0,0,0);if(shape==='box')dummy.scale.set(...p.size);else{dummy.scale.set(p.radius,p.height,p.radius);if(p.axis==='x')dummy.rotation.z=Math.PI/2;if(p.axis==='z')dummy.rotation.x=Math.PI/2;}dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);}
   m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.receiveShadow=true;fallback.add(m);
  }
  loadBlenderAsset(site.id,1.45,.60,.40,'architecture-modules',true).then(model=>{
   if(!model)return;if(!active()||!root.parent){disposeAsset(model);return;}
   model.name=site.id+'-blender';model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;for(const mat of Array.isArray(o.material)?o.material:[o.material])finishInstrument(mat);}});
   group.add(model);fallback.removeFromParent();disposeAsset(fallback);group.userData.blenderModule=site.id;onLoaded();
  });
 }
 return root;
}
