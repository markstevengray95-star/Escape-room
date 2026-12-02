import {replayIndex} from './replay-model.js';
import {gearCaches,assemblyCollision} from './gear-model.js';
import {storySites} from './story-model.js';
// Optional environmental records offer reasoning prompts, never answer codes.
// Cabinet locations are deterministic and identical on server and client.
const records={
 lab:[['Calibration cupboard','Independent measurements','Compare readings from independent instruments. A warning display alone does not establish the cause of a failure.'],['Service hatch','Circuit maintenance note','Use the recorded potential difference and resistance to calculate current. Check the units before entering a result.'],['Archive cabinet','Evidence review checklist','Use observations and controlled comparisons, not assumptions, when deciding whether containment has recovered.']],
 space:[['Life support locker','Sensor cross-check','Compare independent readings taken under the same conditions before diagnosing a life support fault.'],['Engineering hatch','Motion record','A change in velocity over a measured time interval provides evidence of acceleration.'],['Flight records cabinet','Recovery review','Check the energy and motion evidence against the proposed explanation before authorising launch.']],
 bio:[['Specimen cupboard','Culture preparation note','Keep starting conditions the same when comparing cultures; identify the independent and dependent variables.'],['Incubator service hatch','Temperature record','Compare reaction or growth observations at different temperatures while controlling other conditions.'],['Research records cabinet','Specimen review','Account for possible measurement error before inferring a change in a biological specimen.']],
 chem:[['Reagent cupboard','Sample handling record','Use the assigned test and a clean sample. Contamination can make a colour observation unreliable.'],['Extraction service hatch','Rate comparison','When comparing reaction rates, keep quantities and other conditions constant.'],['Analysis records cabinet','Separation review','Compare the observed positions of separated substances against the reference and solvent front.']],
 blackout:[['Electrical spares cabinet','Circuit inspection','Distinguish a measured current from the resistance and potential difference used to calculate it.'],['Grid service hatch','Supply record','Compare energy transferred with the measured power and elapsed time.'],['Diagnostics records cabinet','Restart review','Use independent measurements to distinguish a supply fault from a fault in one branch.']],
 tomb:[['Survey equipment chest','Survey preparation','Use a consistent reference point when comparing positions and distances.'],['Mechanism access hatch','Force record','Use the component of force along the displacement when calculating work done.'],['Preservation cabinet','Material review','Compare mass and volume evidence when identifying materials; appearance alone is insufficient.']],
 ocean:[['Sampling locker','Water sample record','Use a clean sample and an appropriate reference when comparing water quality.'],['Pump service hatch','Circulation record','Compare power and elapsed time when estimating energy transferred by the model pump.'],['Dive records cabinet','Recovery review','Review water-quality observations and controlled circulation checks together.']],
 climate:[['Field equipment locker','Field measurement record','Compare measurements from the shelter with independent field observations.'],['Heating service hatch','Energy record','Relate power to energy transferred over the recorded elapsed time.'],['Field records cabinet','Shelter review','Use independent evidence to distinguish changes in outdoor conditions from a heating fault.']]
};
export const environmentEnabled=v=>v?.equipment===true||v?.mystery===true;
export function environmentRecords(v){if(!environmentEnabled(v)||!records[v.scenario])return [];return records[v.scenario].map(([name,title,text],i)=>({id:'env-cabinet-'+i,recordId:'env-record-'+i,name,title,text,roomIndex:[0,1,5][i],kind:i===1?'hatch':'cabinet'}));}
const cache=new WeakMap();
function environmentCandidates(layout){
 if(cache.has(layout))return cache.get(layout);
 const candidates=environmentRecords({scenario:layout.id,equipment:true}),result=[];
 const boxes=[...layout.collisionBoxes({door:true,archiveGate:true}),...gearCaches(layout).map(c=>({x:c.x,z:c.z,w:.72,d:.48})),...storySites(layout).map(c=>({x:c.x,z:c.z,w:.90,d:.55}))],bench=assemblyCollision(layout);if(bench)boxes.push(bench);
 const clear=(x,z,margin)=>!boxes.some(b=>Math.abs(x-b.x)<b.w/2+margin&&Math.abs(z-b.z)<b.d/2+margin);
 for(const record of candidates){const room=layout.rooms[record.roomIndex], [a,b,c,d]=room.bounds;const sites=[];
  for(const side of [1,-1]){for(const ratio of [.50,.32,.68,.20,.80]){const x=side>0?a+.29:b-.29,z=c+(d-c)*ratio;
   if(z<c+.6||z>d-.6||!clear(x+side*.86,z,.32)||!clear(x+side*.39,z,.17)||!clear(x,z,.09))continue;
   if(layout.roomAt(x+side*.86,z)!==room.name||Object.values(layout.objects).some(([ox,oz])=>Math.hypot(x-ox,z-oz)<1.1))continue;
   sites.push({...record,x,z,side});
  }}
  if(sites.length)result.push(sites);
 }
 cache.set(layout,result);return result;
}
export function environmentSites(layout,seed=0){return environmentCandidates(layout).map((sites,i)=>sites[replayIndex(seed,11+i,sites.length)]);}
export function environmentLocation(id,layout,seed=0){const p=environmentSites(layout,seed).find(p=>p.id===id||p.recordId===id);return p?[p.x,p.z]:null;}
export function environmentAction(s,v,id){
 if(!id.startsWith('env-'))return null;
 const p=environmentRecords(v).find(p=>p.id===id||p.recordId===id),fail=message=>({ok:false,state:s,message});
 if(!p)return fail('This environmental record is not available.');
 const opened=s.opened||[],searched=s.searched||[];
 if(id===p.id){const open=opened.includes(id);return {ok:true,state:{...s,opened:open?opened.filter(k=>k!==id):[...opened,id]},message:open?'Storage closed.':'Storage opened. Examine the record inside.'};}
 if(!opened.includes(p.id))return fail('Open the storage first.');
 if(searched.includes(id))return {ok:true,state:s,message:'Record already in the shared notebook.'};
 return {ok:true,state:{...s,searched:[...searched,id]},message:'Environmental record saved to the shared notebook.'};
}
