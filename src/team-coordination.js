import {required} from './curriculum.js';
// Advisory coordination, deliberately independent from scientific validation.
// No free-text messages, answer sharing, extra scores or investigation locks.
export function teamTasks(state={},variant={}){
 const solved=new Set(state.solved||[]);
 return [...(!state.power?['power']:[]),...required(variant).filter(id=>!solved.has(id)),...(variant.repairProtocol&&!(state.repairs||[]).length?['repair-console']:variant.repairProtocol&&(state.repairs||[]).length<4?['repair-console']:[])];
}
export function teamIntent(state,variant,current,value){
 const fail=message=>({ok:false,intent:current,message});
 if(!value||typeof value!=='object')return fail('Choose an investigation.');
 if(value.mode==='clear')return {ok:true,intent:null,message:'Your coordination status has been cleared.'};
 if(!['working','help'].includes(value.mode)||typeof value.task!=='string'||!teamTasks(state,variant).includes(value.task))return fail('Choose an unfinished assigned investigation.');
 return {ok:true,intent:{task:value.task,mode:value.mode},message:value.mode==='help'?'Help requested from your teammates.':'Your teammates can see your investigation plan.'};
}
export function publicIntent(state,variant,intent,online=true){
 if(!online||!intent||!teamTasks(state,variant).includes(intent.task))return null;
 return {task:intent.task,mode:intent.mode};
}
export function teamDiscovery(before,after,action,value,variant){
 if(before===after)return null;
 if(required(variant).includes(action)&&!(before.solved||[]).includes(action)&&(after.solved||[]).includes(action))return {kind:'investigation',task:action};
 if(action==='power'&&!before.power&&after.power)return {kind:'power',task:'power'};
 if((action==='stabilise'||action==='repair-step')&&(after.repairs||[]).length>(before.repairs||[]).length){const system=(after.repairs||[]).find(id=>!(before.repairs||[]).includes(id));return {kind:'repair',task:system};}
 if(action==='linked-review'&&!before.linkedReview&&after.linkedReview)return {kind:'review',task:'linked-review'};
 if(action.startsWith('env-record-')&&!(before.searched||[]).includes(action)&&(after.searched||[]).includes(action))return {kind:'record',task:action};
 if(action==='archive'&&!before.archive&&after.archive)return {kind:'archive',task:'archive'};
 return null;
}
export function appendDiscovery(feed,event,player,seq){
 if(!event)return feed||[];
 return [...(feed||[]),{...event,player:player.name,seq}].slice(-12);
}

// Reward new discoveries, not toggling cabinets or replaying records. A repair
// counts once when restored, rather than once per fitting step.
export function contributionEligible(action,discovery){
 if(action.startsWith('env-')||action==='repair-step'||action==='linked-review')return !!discovery;
 return action!=='drawer'&&!action.startsWith('case-')&&!action.startsWith('story-');
}
