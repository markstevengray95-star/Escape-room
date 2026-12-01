import {aqaQuestions} from './aqa-missions.js';
import {apparatusDesigns} from './apparatus-designs.js';
const profiles={
 clinical:[1.10,.84,1.05],wet:[1.20,.88,1.04],split:[1.32,.88,1.04],vertical:[.94,.88,1.03],
 track:[1.48,.86,.96],board:[1.19,.86,1.06],industrial:[1.24,.90,.94],cabinet:[.94,.89,1.02],
 field:[1.12,.87,.98],console:[1.02,.85,1.08]
};
const physicalStyles={
 'aqa-lab-0':'clinical','aqa-lab-1':'wet','aqa-lab-3':'split','aqa-space-0':'vertical','aqa-space-2':'industrial','aqa-space-6':'track',
 'aqa-bio-0':'clinical','aqa-bio-2':'wet','aqa-bio-3':'split','aqa-chem-1':'wet','aqa-chem-6':'vertical','aqa-chem-7':'vertical',
 'aqa-blackout-0':'vertical','aqa-blackout-4':'board','aqa-blackout-5':'industrial','aqa-tomb-0':'track','aqa-tomb-2':'track','aqa-tomb-3':'field',
 'aqa-ocean-1':'wet','aqa-ocean-2':'split','aqa-ocean-5':'industrial','aqa-climate-1':'cabinet','aqa-climate-2':'split','aqa-climate-5':'cabinet'
};
const defaults={microscope:'clinical',indicator:'wet',moments:'track',density:'split',equation:'board',graph:'console',osmosis:'wet',separation:'vertical',energy:'industrial',variables:'field',spectrum:'cabinet'};
export const stationFootprint=p=>({x:p.x,z:p.z,w:p.width??.65,d:p.depth??.65});
const overlap=(a,b,clearance=.08)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+clearance&&Math.abs(a.z-b.z)<(a.d+b.d)/2+clearance;
// Preserve existing station centres, gates and identifiers. Grow only into free space.
export function furnishLayout(layout){
 const original=layout.stations,baseBoxes=layout.collisionBoxes({door:true,archiveGate:true});
 const isOldStation=b=>original.some(p=>b.x===p.x&&b.z===p.z&&b.w===.65&&b.d===.65);
 const fixed=baseBoxes.filter(b=>!isOldStation(b)),placed=[];
 const physical=new Map(aqaQuestions(layout.id).filter(q=>apparatusDesigns[q.id]).map(q=>[q.station,q.id]));
 const stations=original.map(p=>{
  const question=physical.get(p.id),style=physicalStyles[question]||defaults[p.id]||'console';
  const [wantW,wantD,surface]=profiles[style];
  const other=original.filter(q=>q.id!==p.id&&!placed.some(v=>v.id===q.id)).map(stationFootprint);
  let width=.65,depth=.65;
  for(const [w,d] of [[wantW,wantD],[Math.min(wantW,1.05),wantD],[.88,.82],[.75,.75],[.65,.65]]){
   const b={x:p.x,z:p.z,w,d};if([...fixed,...other,...placed.map(stationFootprint)].every(q=>!overlap(b,q))){width=w;depth=d;break;}
  }
  const result={...p,style,width,depth,surface,designId:question||null};placed.push(result);return result;
 });
 return {...layout,stations,collisionBoxes:state=>[...layout.collisionBoxes(state).filter(b=>!isOldStation(b)),...stations.map(stationFootprint)]};
}
