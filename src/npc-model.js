import {npcContext} from './npc-context.js';
import {gearRequirement} from './gear-model.js';
import {branchingEnabled,gateRequirements} from './branch-model.js';
import {mysteryEnabled} from './mystery-model.js';
import {required} from './curriculum.js';
import {repairEnabled,repairSystems} from './repairs.js';
import {collides} from './rules.js';
// Optional local characters never grant evidence, change the clock or solve a station.
const person=(name,role,coat,skin,hair,story,science)=>({name,role,coat,skin,hair,story,science});
export const cast={
 ocean:[person('Dr. Marina Costa','Marine biologist',0x7daab6,0xc99a75,0x342923,'Our tank oxygen readings have dropped. Compare independent observations before drawing a conclusion.','Dissolved oxygen is required for aerobic respiration.'),person('Lee Foster','Dive engineer',0x397887,0xa47757,0x211a16,'The pump records may explain the alarm. Check the dive stores and emergency supply.','Use energy transferred equals power multiplied by time.')],
 climate:[person('Dr. Nina Frost','Climate researcher',0xb4c8d6,0xe0b397,0x6e4530,'The shelter is cooling unexpectedly. Compare the field observations with the heating records.','Long-term trends are not the same as short-term weather changes.'),person('Owen Brooks','Field engineer',0x687d91,0x946446,0x30241e,'The heating supply needs a diagnostic check. Recover the field log first.','Insulation reduces thermal energy transfer.')],
 lab:[person('Dr. Ellis','Lead scientist',0xe1e5e1,0xc58e69,0x3b2a22,"I was reviewing the research records when containment failed. The safety system needs verified scientific evidence before it can release the exit.","Check the units before substituting into an equation. Convert values to consistent units."),person('Sam Patel','Laboratory technician',0x507b83,0xa77552,0x292321,"I was checking the equipment when the power went down. The emergency supply is still available, but the circuit needs testing.","A fair test changes one independent variable and controls other relevant variables.")],
 space:[person('Commander Morgan','Flight engineer',0x98a8b5,0xd3a37e,0x5b4936,"The navigation and life-support checks are out of sequence. The flight log should help us reconstruct what happened.","Think about resultant forces: a change in velocity means acceleration."),person('Dr. Okafor','Life-support specialist',0x6d919d,0x805139,0x211a16,"The plant module and life-support systems need checking before we can leave.","Remember that photosynthesis and respiration are different processes, with different energy transfers.")],
 bio:[person('Dr. Chen','Cell biologist',0xdde5dc,0xc99a75,0x272426,"The specimen readings triggered the fictional containment alarm. We need evidence, not guesses.","Think about how cell structures are adapted to their functions."),person('Alex Reed','Research technician',0x68947e,0xd2ad91,0x805a39,"Some of our research checks are incomplete. The records will tell us which ones.","When comparing concentrations, consider the direction of net movement across a membrane.")],
 chem:[person('Dr. Shah','Analytical chemist',0xe5dfd2,0x946446,0x28221d,"The simulated safety monitor flagged an unexpected result. We need to identify the materials and verify the analyses.","Use particle ideas to explain observations rather than simply describing what happened."),person('Jamie Brooks','Safety technician',0x9c8557,0xe0b397,0x6e4530,"The safety release needs verified results. The emergency circuit is a separate check.","When considering chemical reactions, remember that atoms are rearranged, not destroyed.")],
 blackout:[person('Engineer Hughes','Grid engineer',0xa89b69,0xc68b65,0x463b30,"The simulated city grid has gone offline. We're checking the supply and the network before restarting it.","Distinguish power, energy, current and potential difference. They have different units."),person('Riley Ahmed','Electrical technician',0x557d91,0xb3825d,0x2b2520,"I have checked the reserve supply. The remaining diagnostics are up to you.","Sketch the circuit if you are unsure how components are connected.")],
 tomb:[person('Dr. Rivera','Survey scientist',0xa99979,0xa97656,0x35251e,"The chamber mechanisms are locked. Scientific measurements should help us understand the clues left in the survey record.","For density measurements, identify which quantity is mass and which is volume."),person('Charlie Evans','Field engineer',0x7a8977,0xd9a98b,0x735139,"The exit mechanism needs evidence from the artefacts and the dating chamber.","Look for a relationship between the measurements before deciding which equation to use.")]
};
export function missionHint(state={},variant={},layout){
 const theme=layout.theme,ids=required(variant),solved=new Set(state.solved||[]);
 if(!state.note)return 'Search the storage area for the '+theme.note.toLowerCase()+'. Open the drawer and inspect what is inside.';
 if(!state.power&&gearRequirement(state,variant,'power'))return gearRequirement(state,variant,'power');
 if(!state.power)return 'Check the emergency electrical supply. Use the circuit equipment and work out the current.';
 if(!state.door&&branchingEnabled(variant)&&!state.route)return 'Choose your recovery strategy at the security keypad before unlocking it.';
 if(!state.door)return 'Use the evidence notebook to work out the security keypad code. The note and circuit reading belong together.';
 if(!state.archiveGate&&gearRequirement(state,variant,ids[0]))return gearRequirement(state,variant,ids[0]);
 if(!state.archiveGate){const left=gateRequirements(state,variant).filter(id=>!solved.has(id));return left.length?'Finish these entry investigations: '+left.map(id=>layout.stations.find(s=>s.id===id)?.name||id).join(', ')+'.':'The analysis entrance is ready to unlock. Look for the '+theme.gate.toLowerCase()+'.';}
 if(!state.archive&&gearRequirement(state,variant,'archive'))return gearRequirement(state,variant,'archive');
 if(!state.archive){const left=['graph','variables'].filter(id=>ids.includes(id)&&!solved.has(id));return left.length?'Check the analysis stations: '+left.map(id=>layout.stations.find(s=>s.id===id)?.name||id).join(', ')+'.':'Recover the '+theme.archive.toLowerCase()+' and check your notebook.';}
 const remaining=ids.filter(id=>!solved.has(id));if(remaining.length)return 'Still to investigate: '+remaining.map(id=>layout.stations.find(s=>s.id===id)?.name||id).join(', ')+'.';
 if(repairEnabled(variant)&&repairSystems(state,variant).some(g=>!g.online))return 'Go to the final console and activate each system whose investigations are complete.';
 if(branchingEnabled(variant)&&!state.routeVerified)return 'Verify the scientific principle behind your recovery strategy at the final console.';
 if(mysteryEnabled(variant)&&!state.diagnosis)return 'Review the incident evidence in your notebook, then verify your scientific explanation at the final console.';
 return 'All your evidence is ready. Use the notebook at the '+theme.exit.toLowerCase()+'.';
}
export const npcStatusLines=['Excellent work. You completed the mission!','We are getting close to the deadline. Stay focused and finish the remaining checks.','All the assigned investigations are complete. Good work. Check the remaining evidence and the exit.','Good work restoring the power. Keep checking the evidence and equipment.','I am here if you need a pointer. Explore the facility and check your evidence notebook.'];
export function npcDialogue(person,topic,{state,variant,layout,crisis,personIndex=0}){
 const context=npcContext({state,variant,layout,crisis,personIndex});
 if(!context.guidance&&['science','next'].includes(topic))topic='status';
 if(topic==='evidence'||topic==='recovery'||topic==='status')return context[topic];
 if(topic==='story')return person.story;
 if(topic==='science')return person.science;
 if(topic==='next')return missionHint(state,variant,layout);
 if(state.escaped)return npcStatusLines[0];
 if(crisis?.stage>=3)return npcStatusLines[1];
 if((state.solved||[]).length>=required(variant).length)return npcStatusLines[2];
 if(state.power)return npcStatusLines[3];
 return npcStatusLines[4];
}
// Reachable patrol sites computed against closed-gate geometry. Characters stay nonblocking.
export function patrolSites(layout){
 const boxes=layout.collisionBoxes({}),step=.4,origin=layout.spawn,queue=[[0,0]],seen=new Set(['0,0']),candidates=[];
 const point=([i,j])=>({x:origin.x+i*step,z:origin.z+j*step});
 const safe=p=>Math.abs(p.x)<layout.width/2-.55&&Math.abs(p.z)<layout.depth/2-.55&&!collides(p.x,p.z,boxes,.48);
 const clear=p=>Object.values(layout.objects).every(([x,z])=>Math.hypot(p.x-x,p.z-z)>1.3)&&layout.stations.every(s=>Math.hypot(p.x-s.x,p.z-s.z)>1.3);
 for(let k=0;k<queue.length;k++){const cell=queue[k],p=point(cell),distance=Math.hypot(p.x-origin.x,p.z-origin.z);if(distance>=2&&safe(p)&&clear(p))candidates.push(p);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const next=[cell[0]+dx,cell[1]+dz],key=next.join(','),q=point(next);if(seen.has(key)||Math.hypot(q.x-origin.x,q.z-origin.z)>10||!safe(q))continue;seen.add(key);queue.push(next);}}
 const sites=[];
 for(const target of [3,7]){const sorted=[...candidates].sort((a,b)=>Math.abs(Math.hypot(a.x-origin.x,a.z-origin.z)-target)-Math.abs(Math.hypot(b.x-origin.x,b.z-origin.z)-target));const p=sorted.find(p=>sites.every(s=>Math.hypot(p.x-s[0].x,p.z-s[0].z)>3));if(!p)continue;const q=candidates.find(q=>Math.hypot(q.x-p.x,q.z-p.z)>=.8&&Math.hypot(q.x-p.x,q.z-p.z)<=1.3&&[.25,.5,.75].every(t=>safe({x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t})));sites.push([p,q||p]);}
 return sites;
}
