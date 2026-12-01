import {physicalTask} from './physical-model.js';
import {instrumentControl,instrumentAccept} from './instruments.js';
const ids=['aqa-lab-3','aqa-tomb-3','aqa-ocean-2','aqa-climate-2'];
export const supportsWorldDensity=q=>q?.physical===true&&ids.includes(q.id);
export function createDensityRun(q){
 if(!supportsWorldDensity(q))return null;
 const task=physicalTask(q),displacement=task.steps.length===4;
 const number=i=>Number(task.steps[i].reading.match(/:\s*([\d.]+)/)?.[1]);
 const mass=number(1),initial=displacement?number(2):0,volume=displacement?number(3)-initial:number(2);
 const capacity=displacement?(initial+volume<=100?100:250):250;
 const actions=[],readings=[],settings={};let location='tray',depth=0,zeroed=false,eye='level';
 const state=()=>({step:actions.length,total:task.steps.length,complete:actions.length===task.steps.length,location,depth,zeroed,eye,displacement,capacity,
 massReading:zeroed?(location==='balance'?mass:0):null,waterReading:initial+volume*depth/100,
 calibratedReading:!displacement&&location==='sensor'?volume:null,readings:[...readings]});
 function record(value){const i=actions.length,step=task.steps[i];if(!step)return false;const c=instrumentControl(q,i);if(c&&!instrumentAccept(c,value))return false;if(c)settings[i]=value;actions.push(step.correct);readings.push(step.reading);return true;}
 function act(action,value){
  const i=actions.length;
  if(action==='reset'){actions.length=readings.length=0;for(const k of Object.keys(settings))delete settings[k];location='tray';depth=0;zeroed=false;eye='level';return 'Reset: empty balance and fresh sample.';}
  if(state().complete)return 'Readings recorded. Analyse the evidence.';
  if(action==='move'&&['tray','balance','sensor'].includes(value)){
   if(value==='sensor'&&(displacement||i!==2))return 'Use the correct apparatus for this step.';
   if(i>1&&value==='balance')return 'Mass already recorded. Proceed to the volume measurement.';
   if(i===0&&value==='balance'){location=value;return 'Remove the sample before zeroing the balance.';}
   if(i===3)return 'Use the immersion control to lower the sample.';
   location=value;return value==='balance'?'Sample on balance pan. Record the mass.':value==='sensor'?'Sample at calibrated volume sensor. Record volume.':'Sample on storage tray.';
  }
  if(action==='tare'&&i===0){if(location!=='tray')return 'Zero the balance with an empty pan.';zeroed=true;record();return 'Balance zeroed. Place the sample on the pan.';}
  if(action==='mass'&&i===1){if(location!=='balance'||!zeroed)return 'Place the sample on the zeroed balance first.';record('Balance pan');location='tray';return 'Mass recorded. Measure the sample volume.';}
  if(action==='eye'&&displacement&&i===2&&['level','above'].includes(value)){eye=value;return eye==='level'?'Aligned with the bottom of the meniscus.':'Parallax error: move your eye to meniscus level.';}
  if(action==='initial'&&displacement&&i===2){if(eye!=='level')return 'Read the bottom of the meniscus at eye level.';record();return 'Initial volume recorded. Lower the sample into the water.';}
  if(action==='depth'&&displacement&&i===3&&Number.isFinite(value)){depth=Math.max(0,Math.min(100,Math.round(value/5)*5));location='cylinder';return depth===100?'Sample fully submerged. Record final volume.':'Lower the sample until it is fully submerged.';}
  if(action==='final'&&displacement&&i===3){if(!record(depth))return 'Fully immerse the sample before recording the final volume.';return 'Final volume recorded. Calculate displaced volume and density.';}
  if(action==='volume'&&!displacement&&i===2){if(location!=='sensor')return 'Place the sample at the calibrated volume sensor.';record();return 'Calibrated volume recorded. Calculate density.';}
  return 'Complete the current apparatus step first.';
 }
 return {task,state,act,evidence:()=>({actions:[...actions],readings:[...readings],settings:{...settings}})};
}
