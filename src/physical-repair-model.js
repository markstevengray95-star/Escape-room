import {repairSystems,repairEnabled,repairTransition} from './repairs.js';
// Fictional keyed module interactions, deliberately not real electrical or machinery instructions.
const labels={
 lab:['Supply cartridge','Sensor cartridge','Safety controller module','Exit access module'],
 space:['Reserve supply module','Atmosphere sensor module','Navigation processor','Launch access module'],
 bio:['Incubator supply module','Specimen sensor module','Containment processor','Release access module'],
 chem:['Extraction supply module','Analysis sensor module','Interlock processor','Safety access module'],
 blackout:['Reserve supply cartridge','Meter cartridge','Grid processor','Restart access module'],
 tomb:['Lifting drive block','Survey sensor module','Mechanism control block','Seal key module'],
 ocean:['Circulation supply module','Water sensor cartridge','Pressure controller','Rescue access module'],
 climate:['Heating supply module','Field sensor cartridge','Shelter controller','Evacuation access module']
};
const ids=['supply','diagnostics','control','release'];
export function physicalRepair(state={},variant={},id){
 if(!repairEnabled(variant)||!ids.includes(id))return null;
 const g=repairSystems(state,variant).find(x=>x.id===id),index=ids.indexOf(id),part=(labels[variant.scenario]||labels.lab)[index];
 const steps=[{id:'fit',label:'Fit '+part,slot:'Keyed module bay'},{id:'link',label:'Attach simulated data link',slot:'Data socket'},{id:'verify',label:'Seat verification token',slot:'Verification slot'}];
 const count=g.online?steps.length:Math.max(0,Math.min(steps.length-1,Number(state.repairSteps?.[id])||0));
 return {...g,part,steps,count,next:steps[count]||null};
}
export function repairStep(state,variant,value){
 const fail=message=>({state,ok:false,message});
 if(!value||typeof value.system!=='string'||typeof value.step!=='string')return fail('Choose a simulated repair component.');
 const p=physicalRepair(state,variant,value.system);
 if(!p||!state.door)return fail('Unlock the control chamber first.');
 if(p.online)return fail('This system is already online.');
 if(!p.ready)return fail('Finish the assigned investigations before fitting components.');
 if(p.next?.id!==value.step)return fail('Fit the next matching component first.');
 const next={...state,repairSteps:{...state.repairSteps,[p.id]:p.count+1}};
 if(p.count+1===p.steps.length)return repairTransition(next,variant,p.id);
 return {state:next,ok:true,message:p.next.label+' completed. Continue the simulated repair.'};
}
