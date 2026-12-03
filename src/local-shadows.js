import * as THREE from 'three';
import {ceilingShadowPlan,lightingBudget,nearestLightRoom,lightFinish} from './lighting-finish-model.js';
// Owns exactly one high-quality spotlight. Reuse it when changing rooms;
// release the shadow render target when switching quality or scenario.
export function createLocalShadows(scene){
 let light=null,selected=-1,profile='lab';
 function clear(){
  if(light){scene.remove(light,light.target);light.shadow.dispose();light.dispose?.();light=null;}
  selected=-1;
 }
 function configure(id,quality){
  profile=id;
  if(!lightingBudget(quality).casters){clear();return;}
  if(light)return;
  light=new THREE.SpotLight(0xffffff,0,9,1.0,.65,2);
  light.name='local-ceiling-shadow';light.castShadow=true;
  light.shadow.mapSize.set(1024,1024);light.shadow.bias=-.00025;light.shadow.normalBias=.024;
  light.shadow.camera.near=.10;light.shadow.camera.far=9;
  scene.add(light,light.target);
 }
 function update(entries,position,quality,powered,level,stress){
  if(!light)return;
  const rooms=entries.map(e=>e.room),index=nearestLightRoom(rooms,position);
  if(index<0){light.intensity=0;return;}
  const entry=entries[index],p=ceilingShadowPlan(entry.room),s=Array.isArray(stress)?stress[index]||0:Number(stress)||0;
  if(index!==selected){
   light.position.set(...p.position);light.target.position.set(...p.target);
   light.angle=p.angle;light.distance=p.distance;light.shadow.camera.near=p.near;light.shadow.camera.far=p.far;
   light.shadow.camera.updateProjectionMatrix();light.target.updateMatrixWorld();selected=index;
  }
  light.color.copy(entry.light.color);
  light.intensity=level*lightFinish(profile,quality,powered,s).spotGain;
 }
 return {configure,update,clear,snapshot:()=>({active:!!light,selected,mapSize:light?.shadow.mapSize.x||0,intensity:light?.intensity||0})};
}
