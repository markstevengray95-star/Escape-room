import * as THREE from 'three';
import {surfaceRepeat} from './render-budget.js';
export function applyMetricUV(geometry,scale){
 if(geometry.userData.metricUV)return;
 const uv=geometry.getAttribute('uv'),normal=geometry.getAttribute('normal');
 if(!uv||!normal)return;
 geometry.computeBoundingBox();const size=geometry.boundingBox.getSize(new THREE.Vector3()).toArray();
 for(let i=0;i<uv.count;i++){const [u,v]=surfaceRepeat([normal.getX(i),normal.getY(i),normal.getZ(i)],size,scale);uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);}
 uv.needsUpdate=true;geometry.userData.metricUV=true;
}
export function createArchitectureTexturePool(source,anisotropy=4){
 const maps=new Map();
 function get(kind,channel){
  const key=kind+':'+channel;if(maps.has(key))return maps.get(key);
  const t=new THREE.CanvasTexture(source(kind,channel));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=anisotropy;
  t.colorSpace=channel==='color'?THREE.SRGBColorSpace:THREE.NoColorSpace;t.userData.sharedArchitectureTexture=true;
  maps.set(key,t);return t;
 }
 function releaseDetails(){for(const [k,t] of maps)if(!k.endsWith(':color')){t.dispose();maps.delete(k);}}
 function clear(){for(const t of maps.values())t.dispose();maps.clear();}
 return {get,releaseDetails,clear,count:()=>maps.size};
}
