// Local lighting is purely visual. A single optional shadow caster follows
// the occupied compartment; the emergency state never changes navigation.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number(n)||0));
export const lightingFinish={
 lab:{reflect:.56,beam:.92,fill:1.00},space:{reflect:.82,beam:1.02,fill:.91},
 bio:{reflect:.50,beam:.89,fill:1.00},chem:{reflect:.53,beam:.90,fill:.98},
 blackout:{reflect:.66,beam:1.03,fill:.92},tomb:{reflect:.30,beam:.79,fill:.96},
 ocean:{reflect:.78,beam:.98,fill:.94},climate:{reflect:.57,beam:.89,fill:1.00}
};
export function lightingBudget(quality='standard'){
 return quality==='high'?{casters:1,mapSize:1024,pointGain:.82,hemiGain:.92,keyGain:.85}: {casters:0,mapSize:0,pointGain:1,hemiGain:1,keyGain:1};
}
export function nearestLightRoom(rooms,position){
 if(!position||!rooms.length)return -1;
 const x=Number(position.x),z=Number(position.z);if(!Number.isFinite(x)||!Number.isFinite(z))return -1;
 let best=-1,score=Infinity;
 for(const [i,r] of rooms.entries()){
  const [a,b,c,d]=r.bounds||[r.x-(r.w||8)/2,r.x+(r.w||8)/2,r.z-(r.d||8)/2,r.z+(r.d||8)/2];
  const dx=Math.max(a-x,0,x-b),dz=Math.max(c-z,0,z-d),distance=dx*dx+dz*dz;
  const rank=distance*1000+(x-r.x)**2*.001+(z-r.z)**2*.001;
  if(rank<score){score=rank;best=i;}
 }
 return best;
}
export function lightFinish(id,quality='standard',powered=false,stress=0){
 const p=lightingFinish[id]||lightingFinish.lab,b=lightingBudget(quality),s=clamp(stress,0,1);
 return {reflection:quality==='low'?0:p.reflect*(quality==='high'?1:.72),fixture:(powered?.92:.48)*(1-.36*s),spotGain:b.casters?(powered?.61:.45)*p.beam*(1-.32*s):0,pointGain:b.pointGain,hemiGain:b.hemiGain*p.fill,keyGain:b.keyGain};
}
export function ceilingShadowPlan(room){
 if(!room)return null;
 return {position:[room.x,2.96,room.z],target:[room.x,.16,room.z],angle:Math.atan2(Math.min(5.6,Math.max(3.1,Math.hypot(room.w||8,room.d||8)*.39)),2.8),distance:9,near:.10,far:9};
}
