import * as THREE from 'three';
import {machineSites,machineProfiles,machineStatus,machineMotion} from './environment-machinery-model.js';
const colors={offline:0x8c6260,standby:0xd39b67,ready:0xf0c779,online:0x82d6a6};
export function buildEnvironmentMachinery(layout,scene){
 const profile=machineProfiles[layout.id],sites=machineSites(layout),root=new THREE.Group();root.name='environment-machinery';scene.add(root);
 const motion=sites.map(()=>({angle:0,speed:0})),statuses=sites.map(s=>({id:s.id,status:'offline',online:false}));
 const dummy=new THREE.Object3D(),color=new THREE.Color();let lastState=null,lastVariant=null;
 const stone=layout.id==='tomb';
 const material=(value,metalness,roughness)=>new THREE.MeshStandardMaterial({color:value,metalness:stone?0:metalness,roughness:stone?.91:roughness});
 function batch(name,geometry,mat,count){
  const mesh=new THREE.InstancedMesh(geometry,mat,count);mesh.name=name;mesh.castShadow=false;mesh.receiveShadow=true;root.add(mesh);return mesh;
 }
 const body=batch('machine-recess',new THREE.BoxGeometry(.61,.53,.10),material(profile.dark,.18,.78),sites.length);
 const ring=batch('machine-guard',new THREE.TorusGeometry(.205,.023,8,32),material(profile.metal,.64,.43),sites.length);
 const hub=batch('machine-hub',new THREE.CylinderGeometry(.048,.048,.047,16),material(profile.metal,.54,.40),sites.length);
 const rotor=batch('moving-blades',new THREE.BoxGeometry(.043,.154,.026),material(profile.accent,.32,.52),sites.length*profile.blades);
 const bolt=batch('mounting-fasteners',new THREE.BoxGeometry(.035,.035,.022),material(profile.metal,.64,.44),sites.length*4);
 const led=batch('machine-status',new THREE.BoxGeometry(.10,.038,.025),new THREE.MeshBasicMaterial({color:0xffffff}),sites.length);
 function place(mesh,index,s,x,y,z,roll=0,pitch=0){
  const c=Math.cos(s.rotation),sn=Math.sin(s.rotation);
  dummy.position.set(s.x+c*x+sn*z,s.y+y,s.z-sn*x+c*z);
  dummy.rotation.set(pitch,s.rotation,roll,'YXZ');dummy.scale.set(1,1,1);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);
 }
 for(const [i,s] of sites.entries()){
  place(body,i,s,0,0,0);
  place(ring,i,s,0,0,.095);
  place(hub,i,s,0,0,.09,0,Math.PI/2);
  for(let k=0;k<4;k++)place(bolt,i*4+k,s,k%2?.265:-.265,k<2?.215:-.215,.066);
  place(led,i,s,0,-.232,.065);led.setColorAt(i,color.setHex(colors.offline));
 }
 for(const mesh of [body,ring,hub,bolt,led]){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();}
 led.instanceColor.needsUpdate=true;rotor.frustumCulled=false;
 function drawRotors(){for(const [i,s] of sites.entries())for(let k=0;k<profile.blades;k++){
  const a=motion[i].angle+k*Math.PI*2/profile.blades;
  place(rotor,i*profile.blades+k,s,Math.cos(a)*.112,Math.sin(a)*.112,.092,a-Math.PI/2+.18);
 }rotor.instanceMatrix.needsUpdate=true;}
 drawRotors();
 function update(state,variant,prefs,dt,options={}){
  if(state!==lastState||variant!==lastVariant){
   const current=machineStatus(state,variant);
   for(const [i,s] of sites.entries()){statuses[i]=current.find(x=>x.id===s.id)||statuses[i];led.setColorAt(i,color.setHex(colors[statuses[i].status]));}
   led.instanceColor.needsUpdate=true;lastState=state;lastVariant=variant;
  }
  let dirty=false;
  for(let i=0;i<motion.length;i++){
   const next=machineMotion(motion[i],statuses[i],profile,dt,{...options,reduced:prefs.reducedMotion,quality:prefs.quality});
   dirty=dirty||next.angle!==motion[i].angle;motion[i]=next;
  }
  if(dirty)drawRotors();
 }
 function snapshot(){return sites.map((s,i)=>({...statuses[i],...motion[i]}));}
 return {root,update,snapshot};
}
