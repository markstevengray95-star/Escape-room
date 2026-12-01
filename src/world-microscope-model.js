import {physicalTask} from './physical-model.js';
import {instrumentControl,instrumentAccept} from './instruments.js';
export const supportsWorldMicroscope=q=>q?.physical===true&&['aqa-lab-0','aqa-bio-0'].includes(q.id);
export function createMicroscopeRun(q){
 if(!supportsWorldMicroscope(q))return null;
 const task=physicalTask(q),actions=[],readings=[],settings={};let focus=15,slide=false;
 const state=()=>({step:actions.length,total:task.steps.length,focus,slide,complete:actions.length===task.steps.length,sharp:slide&&instrumentAccept(instrumentControl(q,1),focus),readings:[...readings]});
 function record(value){const index=actions.length,step=task.steps[index];if(!step)return false;const c=instrumentControl(q,index);if(c&&!instrumentAccept(c,value))return false;if(c)settings[index]=value;actions.push(step.correct);readings.push(step.reading);return true;}
 function act(action,value){const index=actions.length;
  if(action==='insert'&&index===0){slide=true;record('Microscope stage');return 'Slide secured. Adjust the focus.';}
  if(action==='focus'&&index===1&&Number.isFinite(value)){focus=Math.max(0,Math.min(100,Math.round(value)));return state().sharp?'Specimen is sharp. Record the focus.':'Adjust the focus until the specimen is sharp.';}
  if(action==='record'&&index===1){return record(focus)?(state().complete?'Observation recorded. Analyse the evidence.':'Focus recorded. Read the calibrated image scale.'):'The image is not sharp enough. Adjust focus first.';}
  if(action==='measure'&&index===2){record();return 'Image width recorded. Analyse the evidence.';}
  return 'Complete the current apparatus step first.';
 }
 return {state,act,evidence:()=>({actions:[...actions],readings:[...readings],settings:{...settings}}),task};
}
