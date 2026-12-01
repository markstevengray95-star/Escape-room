import {physicalTask} from './physical-model.js';
import {instrumentControl,instrumentAccept} from './instruments.js';
export const supportsWorldMechanics=q=>q?.physical===true&&['aqa-space-0','aqa-tomb-2'].includes(q.id);
export function createMechanicsRun(q){
 if(!supportsWorldMechanics(q))return null;
 const task=physicalTask(q),thrust=q.id==='aqa-space-0',actions=[],readings=[],settings={};
 const number=i=>Number(task.steps[i].reading.match(/:\s*([\d.]+)/)?.[1]);
 const mass=thrust?number(1):null,force=number(thrust?2:1),targetDistance=thrust?null:number(2);
 let zeroed=false,attached=false,direction='none',distance=0,fired=false;
 const state=()=>({thrust,step:actions.length,total:task.steps.length,complete:actions.length===task.steps.length,zeroed,attached,direction,distance,fired,massReading:zeroed?(attached?mass:0):null,forceReading:thrust?(fired?force:null):zeroed?(direction==='along'?force:0):null,readings:[...readings]});
 function record(value){const i=actions.length,s=task.steps[i];if(!s)return false;const c=instrumentControl(q,i);if(c&&!instrumentAccept(c,value))return false;if(c)settings[i]=value;actions.push(s.correct);readings.push(s.reading);return true;}
 function act(action,value){const i=actions.length;
  if(action==='reset'){actions.length=readings.length=0;for(const k of Object.keys(settings))delete settings[k];zeroed=attached=fired=false;direction='none';distance=0;return 'Apparatus reset.';}
  if(state().complete)return 'Readings complete. Analyse the evidence.';
  if(action==='zero'&&i===0){if(attached||direction!=='none')return 'Remove the load before zeroing the sensor.';zeroed=true;record();return thrust?'Mass sensor zeroed. Attach the cargo module.':'Force meter zeroed. Pull along the track.';}
  if(thrust){
   if(action==='attach'&&i<=1){attached=true;return zeroed?'Cargo attached. Record mass.':'Remove cargo before zeroing the sensor.';}
   if(action==='detach'&&i<=1){attached=false;return 'Cargo detached.';}
   if(action==='mass'&&i===1){if(!attached)return 'Attach the cargo module first.';record('Mass sensor');return 'Mass recorded. Run the thrust test.';}
   if(action==='fire'&&i===2){fired=true;return 'Resultant force: '+force+' N. Record the force reading.';}
   if(action==='record'&&i===2){if(!fired)return 'Run the thruster before recording force.';record();return 'Force recorded. Calculate acceleration.';}
  }else{
   if(action==='pull'&&i<=1&&['along','sideways','none'].includes(value)){direction=value;return value==='along'?'Pull along the track. Record force.':value==='sideways'?'Sideways pull does not move the stone along the track.':'Load released.';}
   if(action==='force'&&i===1){if(direction!=='along')return 'Pull in the direction of movement before recording force.';record();return 'Force recorded. Move the stone to the 3 m mark.';}
   if(action==='distance'&&i===2&&Number.isFinite(value)){distance=Math.max(0,Math.min(6,Math.round(value*10)/10));return 'Distance along track: '+distance.toFixed(1)+' m.';}
   if(action==='record'&&i===2){if(!record(distance))return 'Move the stone to the '+targetDistance+' m mark before recording.';return 'Distance recorded. Calculate work done.';}
  }
  return 'Complete the current apparatus step first.';
 }
 return {task,state,act,evidence:()=>({actions:[...actions],readings:[...readings],settings:{...settings}})};
}
