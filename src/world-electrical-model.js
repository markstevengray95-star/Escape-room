import {physicalTask} from './physical-model.js';
import {instrumentControl,instrumentAccept} from './instruments.js';
export const supportsWorldElectrical=q=>q?.physical===true&&['aqa-blackout-0','aqa-blackout-4'].includes(q.id);
export function createElectricalRun(q){
 if(!supportsWorldElectrical(q))return null;
 const task=physicalTask(q),magnet=q.id==='aqa-blackout-0',actions=[],readings=[],settings={};
 let fixed=false,current=0,isolated=false,topology='none',labels=[];
 // Illustrative interpolation only: the two measured points are the original task data.
 const clips=()=>fixed?Math.max(0,Math.min(10,Math.floor(current*3.5))):0;
 const state=()=>({magnet,step:actions.length,total:task.steps.length,complete:actions.length===task.steps.length,fixed,current,clips:clips(),isolated,topology,labels:[...labels],readings:[...readings]});
 function record(value){const i=actions.length,step=task.steps[i];if(!step)return false;const c=instrumentControl(q,i);if(c&&!instrumentAccept(c,value))return false;if(c)settings[i]=value;actions.push(step.correct);readings.push(step.reading);return true;}
 function act(action,value){
  const i=actions.length;
  if(action==='reset'){actions.length=readings.length=labels.length=0;for(const k of Object.keys(settings))delete settings[k];fixed=false;current=0;isolated=false;topology='none';return 'Investigation reset.';}
  if(state().complete)return 'Readings complete. Analyse the evidence.';
  if(magnet){
   if(action==='fix'&&i===0){fixed=true;record();return 'Coil turns and iron core held constant. Set the current to 1 A.';}
   if(action==='change'){if(i>0){actions.length=readings.length=0;for(const k of Object.keys(settings))delete settings[k];}fixed=false;current=0;return 'Changing the coil or core makes this an unfair comparison. Reset the control variables.';}
   if(action==='current'&&i>0&&fixed&&Number.isFinite(value)){current=Math.max(0,Math.min(3,Math.round(value*10)/10));return 'Current '+current.toFixed(1)+' A: '+clips()+' simulated paperclips lifted.';}
   if(action==='record'&&fixed&&i>0){const target=i===1?1:2;if(!record(current))return 'Set the current to '+target+' A before recording.';return i===1?'First reading recorded. Increase current to 2 A.':'Second reading recorded. Compare the results.';}
  }else{
   if(action==='isolate'&&i===0){isolated=true;record();return 'Supply switch open. Assemble the resistors in series.';}
   if(action==='connect'&&['series','parallel'].includes(value)){
    if(!isolated)return 'Open the supply switch before changing connections.';
    if(i!==1)return 'Connections already recorded. Reset to change them.';
    topology=value;return value==='series'?'Resistors connected end to end. Record this arrangement.':'Both resistors share the same two nodes. This is parallel, not series.';
   }
   if(action==='record'&&i===1){if(!record(topology==='series'?'End of first resistor':'Across the first resistor'))return 'Connect the resistors end to end, not in parallel.';return 'Series arrangement recorded. Inspect both resistance labels.';}
   if(action==='label'&&i===2&&[1,2].includes(value)){if(!labels.includes(value))labels.push(value);return 'Resistor '+value+': 5 Ω.';}
   if(action==='record'&&i===2){if(labels.length!==2)return 'Read both resistor labels before recording.';record();return 'Both resistances recorded. Calculate total series resistance.';}
  }
  return 'Complete the current apparatus step first.';
 }
 return {task,state,act,evidence:()=>({actions:[...actions],readings:[...readings],settings:{...settings}})};
}
