import {repairSystems,repairEnabled} from './repairs.js';
// Fictional educational machinery, decorative only. Movement does not affect
// science validation, room collision, timer, or recovery prerequisites.
export const machineProfiles={
 lab:{kind:'ventilation',metal:0xa9b9bf,dark:0x3c5159,accent:0x9bd5c2,blades:7,speed:2.0},
 space:{kind:'flywheel',metal:0x8da8bc,dark:0x253d51,accent:0x8ec8ff,blades:9,speed:2.4},
 bio:{kind:'filter fan',metal:0xc8d7cb,dark:0x38584d,accent:0xa0dfb9,blades:6,speed:1.55},
 chem:{kind:'extraction rotor',metal:0xbdb7a8,dark:0x56493b,accent:0xe8bc78,blades:8,speed:1.9},
 blackout:{kind:'generator turbine',metal:0xa39b87,dark:0x343a42,accent:0xf0c078,blades:10,speed:2.65},
 tomb:{kind:'chamber wheel',metal:0xb49a70,dark:0x645139,accent:0xe0c69a,blades:6,speed:.64},
 ocean:{kind:'circulation impeller',metal:0x93bcc4,dark:0x244b5b,accent:0x8ae1df,blades:5,speed:1.8},
 climate:{kind:'heating fan',metal:0xb8c9d4,dark:0x415d74,accent:0xbbe4f6,blades:7,speed:1.45}
};
export const machineIds=['supply','diagnostics','control','release'];
export function machineSites(layout){
 if(!machineProfiles[layout.id])return [];
 return [0,1,3,5].map((index,i)=>{
  const r=layout.rooms[index],[a,b,c,d]=r.bounds,side=r.z<0?1:-1;
  // Rear wall, above eye height, offset from the centre to avoid labels and
  // observation windows. The side-wall modules remain separate.
  return {id:machineIds[i],index,x:Math.max(a+.75,Math.min(b-.75,r.x+(i%2?-1:1)*(['space','ocean','climate'].includes(layout.id)?2.12:1.15))),y:2.72,z:side>0?c+.24:d-.24,rotation:side>0?0:Math.PI};
 });
}
export function machineStatus(state={},variant={}){
 const protocol=repairEnabled(variant);
 return repairSystems(state,variant).map(s=>({
  id:s.id,status:(protocol?s.online:s.ready)?'online':s.ready?'ready':state.power?'standby':'offline',
  online:protocol?s.online:s.ready
 }));
}
export function machineMotion(current={angle:0,speed:0},status,profile,dt=0,{active=true,paused=false,reduced=false,quality='standard'}={}){
 const step=Math.max(0,Math.min(.1,Number(dt)||0)),angle=Number(current.angle)||0;
 if(!active||paused||reduced||quality==='low')return {angle,speed:0};
 const target=status?.online?profile.speed:0,previous=Number(current.speed)||0;
 const speed=previous+(target-previous)*(1-Math.exp(-step*4));
 return {speed,angle:(angle+speed*step)%(Math.PI*2)};
}
