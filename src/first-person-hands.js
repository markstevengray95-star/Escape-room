import * as THREE from 'three';
import {handActions,handPose} from './first-person-model.js';
import {applyCharacterSurface} from './character-materials.js';
// One persistent camera-space rig, no additional scene collision meshes.
// The old static GLB glove is intentionally not overlaid on articulated digits.
export function createFirstPersonHands(){
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(58,1,.035,8);
 scene.add(new THREE.HemisphereLight(0xe8f5ff,0x54616c,2.4));
 const light=new THREE.DirectionalLight(0xffffff,1.4);light.position.set(1,2,1);scene.add(light);
 const root=new THREE.Group();scene.add(root);const hands=[];
 const mats={};
 function mesh(parent,geometry,x,y,z,key,color,kind){
  const shared=mats[key]||(mats[key]=new THREE.MeshStandardMaterial({color,roughness:.78,metalness:0}));
  const obj=new THREE.Mesh(geometry,shared);obj.position.set(x,y,z);parent.add(obj);
  if(kind&&!shared.userData.characterSurface)applyCharacterSurface(obj,kind);
  return obj;
 }
 function joint(parent,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;}
 const capsule=(parent,r,length,x,y,z,key,color,kind)=>mesh(parent,new THREE.CapsuleGeometry(r,length,3,10),x,y,z,key,color,kind);
 const oval=(parent,x,y,z,sx,sy,sz,key,color,kind)=>{const o=mesh(parent,new THREE.SphereGeometry(1,12,8),x,y,z,key,color,kind);o.scale.set(sx,sy,sz);return o;};
 for(const side of [-1,1]){
  const hand=joint(root,0,0,0),wrist=joint(hand,0,0,0),digits=[];
  capsule(hand,.069,.235,0,-.16,0,'sleeve',0x3f515b,'fabric');
  capsule(hand,.075,.025,0,-.027,0,'cuff',0x24373f,'rubber');
  oval(wrist,0,.072,0,.071,.094,.038,'glove',0x536f7c,'rubber');
  oval(wrist,0,.062,-.028,.055,.070,.013,'pad',0x364e59,'rubber');
  // Rounded palm and independently hinged phalanges; lengths differ by digit.
  for(let i=0;i<4;i++){
   const lengths=[[.047,.029,.022],[.054,.034,.024],[.051,.031,.022],[.040,.026,.019]][i],r=[.017,.018,.017,.015][i];
   const base=joint(wrist,side*(i-1.5)*.033,.139-(i===3?.012:0),.002),segments=[];
   for(let k=0;k<3;k++){
    const parent=k?joint(segments[k-1],0,lengths[k-1],0):base;
    capsule(parent,r*(1-k*.10),Math.max(.004,lengths[k]-r),0,lengths[k]/2,0,'glove',0x536f7c,'rubber');
    segments.push(parent);
   }
   oval(base,0,.007,.019,r*.85,.012,.007,'pad',0x364e59,'rubber');digits.push(segments);
  }
  const thumb=joint(wrist,-side*.064,.063,.004);thumb.rotation.z=side*.71;
  capsule(thumb,.022,.032,0,.025,0,'glove',0x536f7c,'rubber');
  const tip=joint(thumb,0,.049,0);capsule(tip,.018,.020,0,.018,0,'glove',0x536f7c,'rubber');
  hands.push({hand,digits,thumb,tip,side});
 }
 let phase=0,blend=0,elapsed=1,action='reach',carrying=false,last=[];
 function trigger(next='reach'){action=Object.hasOwn(handActions,next)?next:'reach';elapsed=0;}
 function reset(){elapsed=1;action='reach';blend=0;phase=0;carrying=false;}
 function update(dt,moving,reduced,carry){
  carrying=!!carry;const step=Math.max(0,Math.min(.1,dt||0));elapsed+=step;
  blend=reduced?0:THREE.MathUtils.lerp(blend,moving?1:0,1-Math.exp(-step*10));phase+=step*8;
  last=hands.map(({hand,digits,thumb,tip,side})=>{
   const p=handPose({side,phase,walk:blend,elapsed,action,carrying,reduced});
   hand.position.set(...p.position);hand.rotation.set(...p.rotation);
   digits.forEach((segments,i)=>segments.forEach((j,k)=>j.rotation.x=-p.curls[i]*[1.05,1.35,.87][k]));
   thumb.rotation.x=-p.thumb*.72;tip.rotation.x=-p.thumb*.92;
   return p;
  });
 }
 function render(renderer,dt,moving,visible,reduced,aspect,carry=false){
  update(dt,moving,reduced,carry);if(!visible)return;
  camera.aspect=aspect;camera.updateProjectionMatrix();const auto=renderer.autoClear;
  try{renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);}finally{renderer.autoClear=auto;}
 }
 return {trigger,reset,render,snapshot:()=>({action,elapsed,carrying,poses:last}),scene};
}
