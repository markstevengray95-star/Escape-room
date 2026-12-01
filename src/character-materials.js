import * as THREE from 'three';
// Original, small tileable micro-detail maps. Cache CPU bytes, not disposable GPU objects.
const cache=new Map();
export const surfaceProfiles={
 skin:{roughness:.57,bump:.0013,repeat:[2,2],detail:9},
 hair:{roughness:.48,bump:.0016,repeat:[3,2],detail:22},
 fabric:{roughness:.91,bump:.0018,repeat:[5,5],detail:17},
 rubber:{roughness:.82,bump:.0012,repeat:[3,3],detail:12}
};
const clampByte=n=>Math.round(Math.max(0,Math.min(255,n)));
function noise(x,y){let n=Math.imul(x+1,374761393)^Math.imul(y+1,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
export function surfacePixels(kind,size=128){
 if(!surfaceProfiles[kind])throw Error('Unknown character surface');
 if(!Number.isInteger(size)||size<8||size>256)throw Error('Invalid texture size');
 const color=new Uint8Array(size*size*4),height=new Uint8Array(size*size*4);
 const tau=2*Math.PI;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,n=noise(x,y)-.5;
  let shade=0,h=0;
  if(kind==='skin'){
   const mottling=Math.sin(tau*(3*u+2*v))*Math.cos(tau*(2*u-3*v));
   const pore=Math.max(0,Math.cos(tau*23*u)*Math.cos(tau*19*v))**10;
   shade=4*mottling+5*n-4*pore;h=5*mottling+12*n-26*pore;
  }else if(kind==='hair'){
   const strand=Math.sin(tau*(37*u+.15*Math.sin(tau*2*v)));
   const bundle=Math.cos(tau*(7*u+.12*Math.sin(tau*v)));
   shade=11*strand+10*bundle+4*n;h=23*strand+12*bundle+4*n;
  }else if(kind==='fabric'){
   const a=Math.sin(tau*25*u),b=Math.sin(tau*25*v);
   const weave=(a+b)*.5+Math.cos(tau*25*u)*Math.cos(tau*25*v)*.4;
   shade=13*weave+5*n;h=30*weave+5*n;
  }else{
   shade=8*n+4*Math.cos(tau*16*u)*Math.cos(tau*16*v);h=25*n;
  }
  const i=(y*size+x)*4,level=clampByte(237+shade),depth=clampByte(128+h);
  color.set([level,clampByte(level-(kind==='skin'?2:0)),clampByte(level-(kind==='skin'?4:0)),255],i);
  height.set([depth,depth,depth,255],i);
 }
 return {color,height,size};
}
function texture(bytes,size,repeat,colorSpace){
 const t=new THREE.DataTexture(bytes,size,size,THREE.RGBAFormat);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat);
 t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;
 t.generateMipmaps=true;t.colorSpace=colorSpace;t.needsUpdate=true;return t;
}
// Blender's custom ring surfaces may not include UVs. Project locally along
// their vertical axis. Position in glTF coordinates is already Y-up.
export function ensureSurfaceUV(geometry){
 if(geometry.getAttribute('uv'))return;
 // Unindex so seam-crossing triangles can have independent UVs.
 const g=geometry.index?geometry.toNonIndexed():geometry;
 const p=g.getAttribute('position');if(!p)return;
 g.computeBoundingBox();const b=g.boundingBox,dy=Math.max(1e-6,b.max.y-b.min.y);
 const cx=(b.min.x+b.max.x)*.5,cz=(b.min.z+b.max.z)*.5;
 const uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){uv[i*2]=Math.atan2(p.getX(i)-cx,p.getZ(i)-cz)/(2*Math.PI)+.5;uv[i*2+1]=(p.getY(i)-b.min.y)/dy;}
 for(let i=0;i+2<p.count;i+=3){const us=[uv[2*i],uv[2*(i+1)],uv[2*(i+2)]];if(Math.max(...us)-Math.min(...us)>.5)for(let j=i;j<i+3;j++)if(uv[j*2]<.5)uv[j*2]+=1;}
 g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return g;
}
export function applyCharacterSurface(mesh,kind){
 const profile=surfaceProfiles[kind];if(!profile)return;
 const geometry=ensureSurfaceUV(mesh.geometry);
 if(geometry&&geometry!==mesh.geometry){mesh.geometry.dispose();mesh.geometry=geometry;}
 let pixels=cache.get(kind);if(!pixels){pixels=surfacePixels(kind);cache.set(kind,pixels);}
 for(const mat of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
  if(mat.userData.characterSurface)continue;
  // Each material owns its maps; normal scene disposal stays safe.
  if(!mat.map)mat.map=texture(pixels.color,pixels.size,profile.repeat,THREE.SRGBColorSpace);
  if(!mat.bumpMap)mat.bumpMap=texture(pixels.height,pixels.size,profile.repeat,THREE.NoColorSpace);
  mat.bumpScale=profile.bump;mat.roughness=profile.roughness;mat.metalness=0;
  mat.userData.characterSurface=kind;mat.needsUpdate=true;
 }
}
