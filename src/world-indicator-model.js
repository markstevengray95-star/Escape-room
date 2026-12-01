import {physicalTask} from './physical-model.js';
import {instrumentControl,instrumentAccept} from './instruments.js';
const samples={
 'aqa-lab-1':{ph:3,color:0xd96832,label:'Orange-red'},
 'aqa-chem-1':{ph:11,color:0x5942a7,label:'Blue-purple'},
 'aqa-ocean-1':{ph:8,color:0x389a89,label:'Blue-green'}
};
export const supportsWorldIndicator=q=>q?.physical===true&&Object.hasOwn(samples,q.id);
export function createIndicatorRun(q){
 if(!supportsWorldIndicator(q))return null;
 const task=physicalTask(q),sample=samples[q.id],actions=[],readings=[],settings={};let reagent=null,destination=null,drops=0,contaminated=false;
 const state=()=>({step:actions.length,total:task.steps.length,reagent,destination,drops,contaminated,complete:actions.length===task.steps.length,observed:!contaminated&&drops>0&&reagent==='universal',color:contaminated?0xbcc5b1:drops&&reagent==='universal'?sample.color:0xb9d4d7,ph:!contaminated&&drops>0&&reagent==='universal'?sample.ph:null,readings:[...readings]});
 function reset(){actions.length=readings.length=0;for(const k of Object.keys(settings))delete settings[k];reagent=destination=null;drops=0;contaminated=false;}
 function act(action,value){
  if(action==='reset'){reset();return 'Fresh sample ready for preparation.';}
  if(state().complete)return 'Observation recorded. Analyse the evidence.'; 
  if(action==='prepare'&&!actions.length){actions.push(task.steps[0].correct);readings.push(task.steps[0].reading);return 'Clean sample tube prepared. Select a reagent.';}
  if(actions.length!==1)return 'Prepare the clean sample tube first.';
  if(contaminated)return 'The sample is unsuitable for a valid test. Rinse and reset.';
  if(action==='select'&&['universal','water'].includes(value)){if(drops)return 'Rinse and reset before changing reagent.';reagent=value;destination=null;return value==='universal'?'Universal indicator selected. Position the dropper.':'Distilled water selected. Position the dropper.';}
  if(action==='place'&&['Sample tube','Waste tray'].includes(value)){if(!reagent)return 'Select a dropper first.';destination=value;return value==='Sample tube'?'Dropper positioned above the sample.':'Dropper positioned over the waste tray.';}
  if(action==='drop'){
   if(!reagent||!destination)return 'Select and position a dropper first.';
   if(destination!=='Sample tube')return 'Drops dispensed into waste, not the sample.';
   drops=Math.min(3,drops+1);
   if(reagent!=='universal'){contaminated=true;return 'No useful indicator colour. Rinse and reset before retesting.';}
   return sample.label+' colour observed. Compare with the pH reference scale.';
  }
  if(action==='record'){if(!state().observed||!instrumentAccept(instrumentControl(q,1),destination))return 'Add universal indicator to the sample before recording.';settings[1]=destination;actions.push(task.steps[1].correct);readings.push(task.steps[1].reading);return 'pH observation recorded. Analyse the evidence.';}
  return 'Complete the current apparatus step first.';
 }
 return {task,state,act,evidence:()=>({actions:[...actions],readings:[...readings],settings:{...settings}})};
}
