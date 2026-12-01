import * as THREE from 'three';
// Relative morph targets on the existing lip-opening mesh. The rest mesh
// remains intact and the three bounded targets can blend simultaneously.
export function attachMouthMorphs(mesh){
 const geo=mesh.geometry,base=geo.getAttribute('position');
 geo.morphTargetsRelative=true;
 const targets=['jawOpen','lipRound','smile'].map(name=>{
  const delta=new Float32Array(base.count*3);
  for(let i=0;i<base.count;i++){
   const x=base.getX(i),y=base.getY(i),z=base.getZ(i),edge=Math.min(1,Math.abs(x)/.031);
   if(name==='jawOpen')delta[i*3+1]=y*1.85-.009;
   if(name==='lipRound'){delta[i*3]=-x*.38;delta[i*3+2]=z*.25;}
   if(name==='smile'){delta[i*3]=x*.13;delta[i*3+1]=edge*edge*.018;}
  }
  const attr=new THREE.BufferAttribute(delta,3);attr.name=name;return attr;
 });
 geo.morphAttributes.position=targets;mesh.updateMorphTargets();
 return mesh;
}
export function setMouthMorphs(mesh,controls,mix=1){
 for(const [name,value] of [['jawOpen',controls.jaw],['lipRound',controls.round],['smile',controls.smile]]){
  const index=mesh.morphTargetDictionary?.[name];if(index===undefined)continue;
  mesh.morphTargetInfluences[index]=THREE.MathUtils.lerp(mesh.morphTargetInfluences[index],value,mix);
 }
}
