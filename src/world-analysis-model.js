import {physicalTask} from './physical-model.js';
import {instrumentControl,instrumentAccept} from './instruments.js';
const kinds={'aqa-chem-6':'rate','aqa-chem-7':'chromatography','aqa-climate-1':'gas'};
export const supportsWorldAnalysis=q=>q?.physical===true&&Object.hasOwn(kinds,q.id);
export function createAnalysisRun(q){
 if(!supportsWorldAnalysis(q))return null;
 const task=physicalTask(q),kind=kinds[q.id],actions=[],readings=[],settings={};
 let temperature=20,ran=false,baseline=null,spot=null,level=0,developed=false,port=null,scanned=false;
 const state=()=>({kind,step:actions.length,total:task.steps.length,complete:actions.length===task.steps.length,temperature,ran,endpoint:ran?Math.round(60*Math.pow(25/60,(temperature-20)/20)):null,baseline,spot,level,developed,port,scanned,readings:[...readings]});
 function record(value){const i=actions.length,s=task.steps[i];if(!s)return false;const c=instrumentControl(q,i);if(c&&!instrumentAccept(c,value))return false;if(c)settings[i]=value;actions.push(s.correct);readings.push(s.reading);return true;}
 function reset(){actions.length=readings.length=0;for(const k of Object.keys(settings))delete settings[k];temperature=20;ran=false;baseline=spot=port=null;level=0;developed=scanned=false;}
 function act(a,v){const i=actions.length;if(a==='reset'){reset();return 'Fresh apparatus ready.';}if(state().complete)return 'Readings complete. Analyse evidence.';
  if(kind==='rate'){
   if(a==='fix'&&i===0){record();return 'Quantities and concentrations matched. Set 20 °C.';}
   if(a==='change'){reset();return 'Changing concentration invalidates the comparison. Match quantities again.';}
   if(a==='temperature'&&i>0&&Number.isFinite(v)){temperature=Math.max(0,Math.min(100,Math.round(v)));ran=false;return 'Temperature set to '+temperature+' °C.';}
   if(a==='run'&&i>0){ran=true;return 'Simulated time to endpoint: '+state().endpoint+' s.';}
   if(a==='record'&&i>0){if(!ran)return 'Run a fresh reaction first.';if(!record(temperature))return 'Set the required temperature to '+(i===1?20:40)+' °C.';ran=false;return i===1?'First reading recorded. Use fresh matched reactants at 40 °C.':'Compare the times to the same endpoint.';}
  }else if(kind==='chromatography'){
   if(a==='baseline'&&i===0){baseline=v;if(v!=='pencil')return 'Ink would dissolve and interfere with the chromatogram. Use pencil.';record();return 'Pencil baseline drawn 10 mm above the bottom.';}
   if(a==='spot'&&i===1){spot=v;if(!record(v))return 'Apply the ink to the pencil baseline, not the solvent.';return 'Ink spotted on the baseline.';}
   if(a==='level'&&i===2&&Number.isFinite(v)){level=Math.max(0,Math.min(30,Math.round(v)));developed=false;return level>=10?'Solvent covers the ink spot. Lower it below the baseline.':'Solvent level '+level+' mm.';}
   if(a==='run'&&i===2){if(level!==5)return 'Set the solvent to the 5 mm mark, below the baseline.';developed=true;return 'Simulated solvent front developed; three dye spots separated.';}
   if(a==='record'&&i===2){if(!developed||!record(level))return 'Develop a valid chromatogram before recording.';return 'Separated dye spots recorded.';}
  }else{
   if(a==='prepare'&&i===0){record();return 'Clean sensor prepared. Attach to sample port.';}
   if(a==='port'&&i===1){port=v;scanned=false;return v==='Sample port'?'Sensor connected to sample.':'Sensor on storage tray.';}
   if(a==='run'&&i===1){if(port!=='Sample port')return 'Connect the sensor to the sample port.';scanned=true;return 'Simulated infrared absorption identifies carbon dioxide.';}
   if(a==='record'&&i===1){if(!scanned||!record(port))return 'Scan the gas sample before recording.';return 'Gas identification recorded.';}
  }
  return 'Complete the current apparatus step first.';
 }
 return {task,state,act,evidence:()=>({actions:[...actions],readings:[...readings],settings:{...settings}})};
}
