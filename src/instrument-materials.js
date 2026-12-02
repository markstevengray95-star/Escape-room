import * as THREE from 'three';
// Small deterministic, reusable data textures. No external images or per-mesh canvas allocation.
export const SURFACE_SIZE=128;
export const surfaceKinds=Object.freeze(['steel','ceramic','plastic','rubber','stone']);
const textureCache=new Map();
let quality='standard';
export const instrumentQuality=()=>quality;
export function surfacePixels(kind,channel='roughness'){
 const n=SURFACE_SIZE,data=new Uint8Array(n*n*4),index=surfaceKinds.indexOf(kind);
 if(index<0)throw Error('Unknown surface '+kind);
 let seed=17391+index*173;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const grain=Array.from({length:n},()=>rand());
 const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const r=rand(),q=rand(),wave=Math.sin(x*.21+y*.14)*Math.cos(y*.19-x*.08);
  let h=128,v=235;
  if(kind==='steel'){h+=20*(grain[y]-.5)+4*(r-.5);v=215+65*grain[y]+8*(r-.5);}
  else if(kind==='ceramic'){h+=5*(r-.5)+4*wave;v=212+30*q+10*wave;}
  else if(kind==='plastic'){h+=22*(r-.5)+5*wave;v=209+42*q;}
  else if(kind==='rubber'){h+=32*(r-.5)+6*wave;v=224+30*q;}
  else {h+=52*(r-.5)+33*wave+14*Math.sin(x*.48+y*.16);v=216+25*q+14*wave;}
  const i=(y*n+x)*4,c=clamp(channel==='height'?h:v);data[i]=data[i+1]=data[i+2]=c;data[i+3]=255;
 }return data;
}
function texture(kind,channel){
 const key=kind+':'+channel;if(textureCache.has(key))return textureCache.get(key);
 const t=new THREE.DataTexture(surfacePixels(kind,channel),SURFACE_SIZE,SURFACE_SIZE);t.name='shared-instrument-'+key;t.userData.sharedInstrumentTexture=true;t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;textureCache.set(key,t);return t;
}
export function inferSurface(options){
 if(options.transparent)return null;
 if((options.metalness??0)>.43)return 'steel';
 if((options.roughness??.55)>=.90)return 'stone';
 if((options.roughness??.55)>=.77)return 'rubber';
 if((options.roughness??.55)<.43)return 'ceramic';
 return 'plastic';
}
function configure(mat){
 const kind=mat.userData.instrumentSurface;if(!kind)return;
 mat.bumpMap=quality==='low'?null:texture(kind,'height');
 mat.roughnessMap=quality==='low'?null:texture(kind,'roughness');
 mat.bumpScale=({steel:.0007,ceramic:.00035,plastic:.0010,rubber:.0013,stone:.003})[kind];
 mat.needsUpdate=true;
}
export function finishInstrument(mat,kind=inferSurface(mat)){
 if(!mat?.isMeshStandardMaterial||!kind||mat.map||mat.normalMap||mat.bumpMap||mat.roughnessMap)return mat;
 mat.userData.instrumentSurface=kind;configure(mat);return mat;
}
export function materialQuality(next,root){
 quality=next;
 root?.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])configure(m);});
}
export function instrumentMaterial(color,options={}){
 const {surface, ...rest}=options;
 // Thin transparent glass and liquid use dielectric highlights, but retain explicit
 // alpha ordering so nested vessels and coloured indicator readings remain visible.
 if(rest.transparent){
  const glass=(rest.roughness??.55)<=.13;
  return new THREE.MeshPhysicalMaterial({color,roughness:.18,metalness:0,ior:glass?1.46:1.333,clearcoat:glass?.8:.35,clearcoatRoughness:glass?.09:.18,specularIntensity:glass?1:.65,...rest});
 }
 const mat=new THREE.MeshStandardMaterial({color,roughness:.55,...rest});
 return finishInstrument(mat,surface??inferSurface(rest));
}
