import {required} from './curriculum.js';
// Cross-investigation reviews use canonical records, not client-supplied values.
// A review unlocks only after both assigned source investigations are verified.
const profiles={
 lab:{ids:['aqa-lab-0','aqa-lab-3'],title:'Sample identification dossier',brief:'Combine microscopic dimensions and density measurements. These are separate model samples: do not assume that they are the same material.'},
 space:{ids:['aqa-space-0','aqa-space-6'],title:'Independent acceleration review',brief:'Compare the force-and-mass estimate with the independently measured velocity trace. The tests are separate simulated runs; any difference must be investigated rather than ignored.'},
 bio:{ids:['aqa-bio-2','aqa-bio-3'],title:'Specimen recovery dossier',brief:'Combine evidence about temperature-dependent enzyme activity with the specimen mass change in pure water.'},
 chem:{ids:['aqa-chem-1','aqa-chem-7'],title:'Chemical sample analysis dossier',brief:'Combine the indicator observation and the separated dye spots. Acidity and mixture composition are different properties.'},
 blackout:{ids:['aqa-blackout-4','aqa-blackout-5'],title:'Electrical restart dossier',brief:'Report the circuit resistance and motor energy transfer from their respective tests. Do not assume the motor was connected to the two measured resistors.'},
 tomb:{ids:['aqa-tomb-2','aqa-tomb-3'],title:'Artefact handling dossier',brief:'Combine the work-done and density calculations. The model investigations do not establish that the moving stone and density sample are the same object.'},
 ocean:{ids:['aqa-ocean-1','aqa-ocean-5'],title:'Marine recovery dossier',brief:'Use the water indicator reading and the pump energy measurement. These checks provide different evidence about the simulated station.'},
 climate:{ids:['aqa-climate-1','aqa-climate-5'],title:'Shelter diagnostics dossier',brief:'Combine the identified gas with the measured heater energy transfer. The gas reading alone does not establish the cause of the shelter fault.'}
};
export function linkedReview(s={},v={}){
 const p=profiles[v.scenario];if(!p||!v.questions||!(v.mystery||v.branching||v.repairProtocol))return null;
 const assigned=required(v),rows=p.ids.map(id=>Object.entries(v.questions).find(([station,q])=>assigned.includes(station)&&q?.id===id&&q.physical));
 if(rows.some(r=>!r))return null;
 const sources=rows.map(([station,q])=>{const record=s.scientificEvidence?.[station];const collected=(s.solved||[]).includes(station)&&record?.questionId===q.id&&Array.isArray(record.method);
 return {station,questionId:q.id,prompt:collected?record.prompt:q.prompt,choices:Array.isArray(q.choices)?q.choices:[],record:collected?record:null,collected};});
 return {id:'linked-review',title:p.title,brief:p.brief,station:sources[1].station,sources,ready:sources.every(x=>x.collected),completed:s.linkedReview?.id===v.scenario};
}
export function linkedAction(s,v,action,value){
 if(action!=='linked-review')return null;
 const review=linkedReview(s,v),fail=message=>({ok:false,state:s,message});
 if(!review)return fail('No linked review is assigned.');
 if(review.completed)return fail('The linked review is already recorded.');
 if(!review.ready)return fail('Complete both source investigations before reviewing their evidence.');
 if(!Array.isArray(value)||value.length!==2||value.some((x,i)=>typeof x!=='string'||x!==review.sources[i].record.conclusion))return fail('Recheck the recorded observations from both investigations.');
 const sources=review.sources.map(x=>({station:x.station,questionId:x.questionId,conclusion:x.record.conclusion}));
 return {ok:true,state:{...s,linkedReview:{id:v.scenario,title:review.title,sources}},message:'Linked evidence review verified and saved to the shared notebook.'};
}
export function linkedLocation(v,layout){const review=linkedReview({},v),p=layout.stations.find(x=>x.id===review?.station);return p?[p.x,p.z]:null;}
