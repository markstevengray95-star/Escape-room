import {required} from './curriculum.js';
import {repairSystems,repairEnabled} from './repairs.js';
import {linkedReview} from './linked-evidence.js';
import {environmentRecords} from './environment-interaction-model.js';
import {storyRecords} from './story-model.js';
import {evidenceRecords} from './scientific-evidence.js';
// Read-only contextual dialogue. Never alter state, give answer keys,
// disclose unrecovered evidence or create an extra required task.
const language={
 lab:['containment','Check independent observations before deciding what caused the alarm.','Use consistent units and inspect the equipment before recording readings.'],
 space:['flight systems','Compare the force and motion evidence from their respective runs.','Keep a record of the supply and navigation checks.'],
 bio:['specimen containment','Distinguish observations about cell structure from evidence about cell processes.','Keep relevant conditions constant during a biological comparison.'],
 chem:['chemical safety','Describe the observed change before explaining it with particle ideas.','Check that samples and measuring instruments are prepared consistently.'],
 blackout:['grid recovery','Keep resistance, current, energy and power measurements distinct.','Check whether a measurement describes one component or an entire circuit.'],
 tomb:['chamber mechanisms','Distinguish observations about the measured artefact from the movement of the mechanism.','Record force and displacement in the same direction when appropriate.'],
 ocean:['marine recovery','Consider what each independent water measurement actually establishes.','Keep the pump readings separate from the sample analysis.'],
 climate:['shelter recovery','Distinguish a gas observation from a measurement of heating energy.','Check measurement units and compare controlled observations.']
};
export function npcContext({state={},variant={},layout,crisis,personIndex=0}={}){
 const scenario=layout?.id||variant.scenario||'lab',v={...variant,scenario},p=language[scenario]||language.lab,assigned=required(v),solved=new Set(state.solved||[]),completed=assigned.filter(id=>solved.has(id)).length;
 const systems=repairEnabled(v)?repairSystems(state,v):[],online=systems.filter(s=>s.online),ready=systems.filter(s=>s.ready&&!s.online);
 const review=linkedReview(state,v),practicals=evidenceRecords(state).filter(r=>assigned.includes(r.station)),storage=environmentRecords(v).filter(r=>state.searched?.includes(r.recordId)),story=storyRecords(v).filter(r=>state.storyRead?.includes(r.id));
 const name=id=>layout?.stations?.find(s=>s.id===id)?.name||id;
 const guidance=crisis?.guidance!=='off';
 const mood=state.escaped||online.length===systems.length&&systems.length>0?'positive':crisis?.enabled&&crisis.stage>=3&&!crisis.paused?'concerned':completed>0||state.power?'positive':'neutral';
 const status=state.escaped?'The mission is complete. Well done, team.':crisis?.paused?'The teacher has paused the simulation. Your team progress is preserved.':(personIndex===0?'We have verified ':'The team has finished ')+completed+' of '+assigned.length+' assigned investigations.'+(systems.length?' '+online.length+' of '+systems.length+' recovery systems are online.':'')+(crisis?.enabled&&crisis.stage>=3?' The simulated deadline is approaching.':'');
 let evidence=practicals.length?'The notebook contains '+practicals.length+' verified practical '+(practicals.length===1?'record':'records')+'. '+(guidance?p[1+Math.min(1,Math.max(0,personIndex))]:''):completed?'Your completed investigations are recorded in the shared notebook.':'There are no verified practical records yet.';
 if(review?.completed)evidence+=' Your linked evidence review is verified.';
 else if(review?.ready&&guidance)evidence+=' The linked review is unlocked at '+name(review.station)+'.';
 if(storage.length||story.length)evidence+=' You have recovered '+(storage.length+story.length)+' optional environmental or incident '+(storage.length+story.length===1?'record.':'records.');
 let recovery=systems.length?online.length+' of '+systems.length+' simulated '+p[0]+' systems are online.':'Your current mission does not require a separate system activation protocol.';
 if(guidance&&ready.length)recovery+=' '+ready.map(s=>s.name).join(' and ')+' '+(ready.length===1?'is':'are')+' ready for activation at the final console.';
 else if(guidance&&systems.length&&online.length<systems.length)recovery+=' Finish the remaining assigned checks before activation.';
 if(systems.length&&online.length===systems.length)recovery+=' System restoration is complete.';
 const topics=[{id:'story',label:'What happened here?'},...(guidance?[{id:'next',label:'What should I do next?'},{id:'science',label:'Any science advice?'}]:[]),{id:'evidence',label:'What have we discovered?'},{id:'recovery',label:'Which systems are online?'},{id:'status',label:'How are we doing?'}];
 return {mood,status,evidence,recovery,topics,completed,total:assigned.length,online:online.length,systemTotal:systems.length,guidance};
}
