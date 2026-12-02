import * as THREE from 'three';
import {sceneryPlan,sceneryProfiles} from './environment-scenery-model.js';
export function buildEnvironmentScenery(layout,scene){
 const profile=sceneryProfiles[layout.id],root=new THREE.Group();root.name='environment-scenery';
 if(!profile)return root;
 const plan=sceneryPlan(layout),dummy=new THREE.Object3D();
 for(const shape of ['box','pipe'])for(const material of ['metal','dark','accent']){
  const rows=plan.filter(p=>p.shape===shape&&p.material===material);if(!rows.length)continue;
  const geo=shape==='box'?new THREE.BoxGeometry(1,1,1):new THREE.CylinderGeometry(.5,.5,1,12);
  const color=profile[material],stone=layout.id==='tomb';
  const mat=new THREE.MeshStandardMaterial({color,roughness:profile.roughness,metalness:stone?0:material==='metal'?.65:.12,emissive:material==='accent'&&!stone?color:0,emissiveIntensity:.20});
  const mesh=new THREE.InstancedMesh(geo,mat,rows.length);mesh.name=profile.kind+'-'+shape+'-'+material;
  for(const [i,p] of rows.entries()){
   dummy.position.set(p.x,p.y,p.z);
   if(shape==='pipe'){dummy.rotation.set(Math.PI/2,0,0);dummy.scale.set(p.w,p.d,p.h);}else{dummy.rotation.set(0,0,0);dummy.scale.set(p.w,p.h,p.d);}
   dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=false;mesh.receiveShadow=true;root.add(mesh);
 }
 root.userData.detailCount=plan.length;scene.add(root);return root;
}
