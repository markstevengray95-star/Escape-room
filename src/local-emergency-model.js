import {replayFaultScale} from './replay-model.js';
import {repairSystems,repairEnabled} from './repairs.js';
// Each location represents a simulated mission system, not an additional puzzle.
// Labels describe fictional faults without suggesting real emergency procedures.
export const faultProfiles={
 lab:['Emergency power fault','Containment sensor fault','Safety controller fault','Exit interlock fault'],
 space:['Life support supply fault','Atmosphere sensor fault','Navigation fault','Launch interlock fault'],
 bio:['Incubator supply fault','Specimen monitor fault','Containment controller fault','Release interlock fault'],
 chem:['Extraction supply fault','Chemical monitoring fault','Safety controller fault','Release interlock fault'],
 blackout:['Emergency supply fault','Equipment monitor fault','Grid controller fault','Restart interlock fault'],
 tomb:['Lifting mechanism fault','Survey instrument fault','Chamber mechanism fault','Exit seal fault'],
 ocean:['Circulation supply fault','Water monitor fault','Pressure controller fault','Rescue interlock fault'],
 climate:['Heating supply fault','Field monitor fault','Shelter controller fault','Evacuation interlock fault']
};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function faultSnapshot(s={},v={},scenario='lab',{stage=0,intensity=1,enabled=true,outcome='active'}={}){
 if(!enabled)return [];
 const profile=faultProfiles[scenario]||faultProfiles.lab,protocol=repairEnabled(v);
 return repairSystems(s,{...v,scenario}).map((system,i)=>{
  const restored=outcome==='restored'||(protocol?system.online:system.ready);
  const progress=system.total?system.completed/system.total:1;
  // Initial visible fault; partial evidence reduces the affected system's
  // intensity. A verified restoration eliminates its local effects.
  const severity=restored||outcome==='stopped'?0:clamp((.27+.55*clamp(stage/4,0,1))*(1-.82*progress)*clamp(intensity,0,1)*replayFaultScale(v.replaySeed,system.id),0,1);
  return {id:system.id,label:profile[i],name:system.name,status:restored?'restored':system.ready?'ready':'fault',completed:system.completed,total:system.total,severity:Math.round(severity*1000)/1000};
 });
}
export function faultSites(layout){
 const stations=Object.fromEntries(layout.stations.map(p=>[p.id,p]));
 const pos=(id)=>{const v=layout.objects[id];return v?{x:v[0],z:v[1]}:null;};
 const points=[pos('power'),stations.indicator||stations.microscope,stations.graph||stations.equation,pos('exit')];
 const sites=[],ids=['supply','diagnostics','control','release'];
 for(const [i,p] of points.entries()){
  if(!p)continue;
  const roomIndex=layout.rooms.findIndex(r=>r.bounds&&p.x>=r.bounds[0]&&p.x<=r.bounds[1]&&p.z>=r.bounds[2]&&p.z<=r.bounds[3]);
  const j=roomIndex>=0?roomIndex:layout.rooms.reduce((best,r,n)=>Math.hypot(r.x-p.x,r.z-p.z)<Math.hypot(layout.rooms[best].x-p.x,layout.rooms[best].z-p.z)?n:best,0);
  const room=layout.rooms[j],bounds=room.bounds??[room.x-room.w/2,room.x+room.w/2,room.z-room.d/2,room.z+room.d/2];
  const [a,b,c,d]=bounds,side=p.x<room.x?1:-1,x=side===1?a+.46:b-.46;
  let z=clamp(p.z,c+.85,d-.85);
  // Multiple systems in one compartment still have separate fault locations.
  for(const site of sites)if(Math.abs(site.x-x)<.65&&Math.abs(site.z-z)<1.05)z=clamp(z+(z<room.z?1.15:-1.15),c+.85,d-.85);
  sites.push({id:ids[i],roomIndex:j,x,y:2.42,z,side});
 }
 return sites;
}
export function faultEffectPlan(sites,faults=[],{capacity=72,enabled=true,paused=false,reduced=false}={}){
 const lookup=new Map(faults.map(f=>[f.id,f]));
 return sites.map(site=>{
  const f=lookup.get(site.id),stress=enabled&&f?clamp(Number(f.severity)||0,0,1):0;
  return {...site,status:f?.status||'restored',stress,particles:enabled&&!paused&&!reduced?Math.floor(capacity/sites.length*stress):0};
 });
}
