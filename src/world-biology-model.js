import {physicalTask} from './physical-model.js';
import {instrumentControl,instrumentAccept} from './instruments.js';
export const supportsWorldBiology=q=>q?.physical===true&&['aqa-bio-2','aqa-bio-3'].includes(q.id);
// Qualitative illustration of a particular model enzyme with an optimum at 37 C.
// Not a universal enzyme activity curve or experimentally fitted kinetic model.
export function enzymeActivity(t){if(!Number.isFinite(t))return 0;t=Math.max(0,Math.min(100,t));return Math.round(100*(t<=37?Math.exp(-(((37-t)/24)**2)):Math.exp(-(((t-37)/13)**2))));}
export function createBiologyRun(q){
 if(!supportsWorldBiology(q))return null;
 const task=physicalTask(q),enzyme=q.id==='aqa-bio-2',actions=[],readings=[],settings={};
 let fixed=false,temperature=20,ran=false,location='tray',immersed=false,blotted=false;
 const state=()=>({enzyme,step:actions.length,total:task.steps.length,complete:actions.length===task.steps.length,fixed,temperature,ran,activity:ran?enzymeActivity(temperature):null,location,immersed,blotted,mass:location==='balance'?(immersed?(blotted?2.3:2.6):2):null,readings:[...readings]});
 function record(value){const i=actions.length,s=task.steps[i];if(!s)return false;const c=instrumentControl(q,i);if(c&&!instrumentAccept(c,value))return false;if(c)settings[i]=value;actions.push(s.correct);readings.push(s.reading);return true;}
 function reset(){actions.length=readings.length=0;for(const k of Object.keys(settings))delete settings[k];fixed=false;temperature=20;ran=false;location='tray';immersed=blotted=false;}
 function act(action,value){const i=actions.length;
  if(action==='reset'){reset();return 'Fresh specimens and apparatus ready.';}
  if(state().complete)return 'Readings complete. Analyse the evidence.';
  if(enzyme){
   if(action==='fix'&&i===0){fixed=true;record();return 'Enzyme amount, substrate amount and pH are matched. Set the first bath to 37 °C.';}
   if(action==='change'){reset();return 'Changing the concentration or pH makes the comparison unfair. Match control variables again.';}
   if(action==='temperature'&&i>0&&Number.isFinite(value)){temperature=Math.max(0,Math.min(100,Math.round(value)));ran=false;return 'Bath set to '+temperature+' °C. Run a fresh enzyme sample.';}
   if(action==='run'&&i>0&&fixed){ran=true;return enzymeActivity(temperature)>20?'Reaction observed in the model sample.':'Little or no reaction in the model sample.';}
   if(action==='record'&&i>0&&fixed){if(!ran)return 'Run the enzyme test before recording the result.';const target=i===1?37:80;if(!record(temperature))return 'Set the bath to '+target+' °C and run the test.';ran=false;return i===1?'First observation recorded. Use a fresh matched sample at 80 °C.':'Second observation recorded. Compare enzyme activity.';}
  }else{
   if(action==='move'&&['tray','balance','water','salt','paper'].includes(value)){
    if(i===0&&!['tray','balance'].includes(value))return 'Weigh the specimen before immersing it.';
    if(i===1&&!['water','salt','tray'].includes(value))return 'Select the solution for this investigation.';
    if(i===2&&!['paper','balance','tray'].includes(value))return 'Remove the specimen and blot it before reweighing.';
    location=value;return ({tray:'Specimen on tray.',balance:'Specimen on balance.',water:'Specimen in pure water. Allow time for osmosis.',salt:'Specimen in concentrated salt solution. This is not the assigned pure-water test.',paper:'Specimen on absorbent paper.'})[value];
   }
   if(action==='initial'&&i===0){if(location!=='balance')return 'Place the specimen on the balance first.';record();location='tray';return 'Initial mass recorded. Select pure water.';}
   if(action==='wait'&&i===1){if(location!=='water')return 'This investigation requires pure water. Move the specimen to the correct solution.';immersed=true;record('Pure water');return 'Simulated immersion period complete. Remove and blot the specimen.';}
   if(action==='blot'&&i===2){if(location!=='paper')return 'Move the specimen onto absorbent paper first.';blotted=true;return 'Surface water removed. Reweigh the specimen.';}
   if(action==='final'&&i===2){if(location!=='balance')return 'Place the specimen on the balance.';if(!blotted)return 'Surface water would affect the mass. Blot the specimen first.';record();return 'Final mass recorded. Explain the net water movement.';}
  }
  return 'Complete the current apparatus step first.';
 }
 return {task,state,act,evidence:()=>({actions:[...actions],readings:[...readings],settings:{...settings}})};
}
