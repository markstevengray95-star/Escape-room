import spec from './architecture-modules.json' with {type:'json'};
export const architecturalModules={lab:'lab-ventilation-panel',space:'space-avionics-bulkhead',bio:'bio-sterile-filter-bank',chem:'chem-extraction-manifold',blackout:'blackout-switchgear-panel',tomb:'tomb-carved-frieze',ocean:'ocean-pressure-bulkhead',climate:'climate-insulated-service-panel'};
export {spec};
export function architectureModuleSites(layout){
 const id=architecturalModules[layout.id];if(!id)return [];
 return [0,2,4].map(index=>{
  const r=layout.rooms[index],[a,b,c,d]=r.bounds,side=index%3===2?1:-1;
  return {id,index,x:side>0?a+.22:b-.22,y:2.38,z:(c+d)/2,rotation:side*Math.PI/2};
 });
}
