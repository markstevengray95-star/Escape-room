import {physicalTask} from './physical-model.js';
import {instrumentControl,instrumentAccept} from './instruments.js';
export const supportsWorldOptics=q=>q?.physical===true&&q.id==='aqa-tomb-0';
export const radians=degrees=>degrees*Math.PI/180;
export function refractedAngle(incident,n1=1,n2=1.5){
 if(![incident,n1,n2].every(Number.isFinite)||incident<0||incident>90||n1<=0||n2<=0)return null;
 const sine=n1/n2*Math.sin(radians(incident));
 return sine>1+1e-10?null:Math.asin(Math.min(1,sine))*180/Math.PI;
}
// Parallel-sided slab, ray angles measured from the surface normal.
export function slabRay(incident,inserted,thickness=.16){
 const i=Math.max(0,Math.min(85,Number.isFinite(incident)?incident:0));
 const r=inserted?refractedAngle(i):i;
 const dx=thickness*Math.tan(radians(r));
 const offset=thickness*Math.sin(radians(i-r))/Math.cos(radians(r));
 return {incident:i,refracted:r,emergent:i,exitX:dx,lateralOffset:offset};
}
export function createOpticsRun(q){
 if(!supportsWorldOptics(q))return null;
 const task=physicalTask(q),actions=[],readings=[],settings={};
 let angle=0,inserted=false;
 const state=()=>({step:actions.length,total:task.steps.length,complete:actions.length===task.steps.length,angle,inserted,ray:slabRay(angle,inserted),readings:[...readings]});
 function record(value){const i=actions.length,s=task.steps[i],c=instrumentControl(q,i);if(!s||!instrumentAccept(c,value))return false;settings[i]=value;actions.push(s.correct);readings.push(s.reading);return true;}
 function act(action,value){
  const i=actions.length;
  if(action==='reset'){actions.length=readings.length=0;for(const k of Object.keys(settings))delete settings[k];angle=0;inserted=false;return 'Ray box reset.';}
  if(state().complete)return 'Readings complete. Analyse the evidence.';
  if(action==='angle'&&i===0&&Number.isFinite(value)){angle=Math.max(0,Math.min(85,Math.round(value)));return 'Incident angle '+angle+'° to the normal.';}
  if(action==='record'&&i===0){if(!record(angle))return 'Set the incident angle to 45° before recording.';return 'Incident angle recorded. Insert the glass block.';}
  if(action==='insert'&&i===1){inserted=true;return 'Observe the ray bending towards the normal at entry and away at exit.';}
  if(action==='remove'&&i===1){inserted=false;return 'Without the block, the ray travels straight.';}
  if(action==='record'&&i===1){if(!inserted||!record('Ray path'))return 'Insert the glass block in the ray path before recording.';return 'Refraction observation recorded. Analyse the evidence.';}
  return 'Complete the current apparatus step first.';
 }
 return {task,state,act,evidence:()=>({actions:[...actions],readings:[...readings],settings:{...settings}})};
}
