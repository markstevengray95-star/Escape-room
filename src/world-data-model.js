import {physicalTask} from './physical-model.js';
import {instrumentControl,instrumentAccept} from './instruments.js';
const ids=['aqa-space-2','aqa-space-6','aqa-blackout-5','aqa-ocean-5','aqa-climate-5'];
export const supportsWorldData=q=>q?.physical===true&&ids.includes(q.id);
export function createDataRun(q){
 if(!supportsWorldData(q))return null;
 const task=physicalTask(q),velocity=q.id==='aqa-space-6',device=({'aqa-space-2':'Solar supply','aqa-blackout-5':'Motor','aqa-ocean-5':'Pump','aqa-climate-5':'Heater','aqa-space-6':'Motion sensor'})[q.id];
 const control=instrumentControl(q,2),target=control.target,power=velocity?null:Number(task.steps[1].reading.match(/:\s*([\d.]+)/)?.[1]);
 const actions=[],readings=[],settings={};let resetDone=false,running=false,time=0;
 // Constant power or uniform acceleration, matching the assigned question.
 const valueAt=t=>velocity?4+2*t:power*t;
 const state=()=>({velocity,device,step:actions.length,total:task.steps.length,complete:actions.length===task.steps.length,resetDone,running,time,target,maxTime:control.max,power:running||actions.length>1?power:null,value:resetDone&&actions.length>1?valueAt(time):null,points:actions.length>1?Array.from({length:time+1},(_,t)=>[t,valueAt(t)]):[],readings:[...readings]});
 function record(value){const i=actions.length,s=task.steps[i];if(!s)return false;const c=instrumentControl(q,i);if(c&&!instrumentAccept(c,value))return false;if(c)settings[i]=value;actions.push(s.correct);readings.push(s.reading);return true;}
 function act(action,value){
  const i=actions.length;
  if(action==='reset'){actions.length=readings.length=0;for(const k of Object.keys(settings))delete settings[k];resetDone=running=false;time=0;return 'Investigation cleared. Reset the instrument before starting.';}
  if(state().complete)return 'Readings complete. Analyse the evidence.';
  if(action==='zero'&&i===0){resetDone=true;time=0;record();return 'Recorder reset. Start the device or recording.';}
  if(action==='start'&&i===1){running=true;time=0;record();return velocity?'Recording started at 4 m/s. Advance simulated time.':'Supply operating. Power reading recorded; advance simulated time.';}
  if(action==='time'&&i===2&&running&&Number.isFinite(value)){time=Math.max(0,Math.min(control.max,Math.round(value)));return 'Simulated time: '+time+' s.';}
  if(action==='record'&&i===2){if(!record(time))return 'Set simulated elapsed time to '+target+' s before recording.';running=false;return 'Final reading recorded. Use the evidence to calculate '+(velocity?'acceleration.':'energy transferred.');}
  return 'Complete the current apparatus step first.';
 }
 return {task,state,act,evidence:()=>({actions:[...actions],readings:[...readings],settings:{...settings}})};
}
