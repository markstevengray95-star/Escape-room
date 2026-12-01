// Approximate visemes from written English. Recorded lines use duration-scaled
// timing; browser speech uses actual word boundary events where available.
// This is not forced phoneme alignment.
const shapes={rest:[0,0],closed:[.03,.05],wide:[.65,.05],round:[.58,.9],open:[.95,.12],teeth:[.22,.08],soft:[.35,.18]};
export function articulationTrack(text=''){
 const units=String(text).toLowerCase().match(/ch|sh|th|ph|oo|ou|ow|ee|ea|ai|ay|[a-z]|[.,!?;:]|\s+/g)||[];
 let total=0;const steps=[];
 for(const unit of units){
  let kind='soft',weight=1;
  if(/^\s+$/.test(unit)){kind='rest';weight=.45;}
  else if(/^[.,!?;:]$/.test(unit)){kind='rest';weight=2;}
  else if(/^[bmp]$/.test(unit)){kind='closed';weight=.65;}
  else if(/^(f|v|ph|th)$/.test(unit)){kind='teeth';weight=.8;}
  else if(/^(o|u|w|oo|ou|ow)$/.test(unit)){kind='round';weight=1.4;}
  else if(/^(a|ai|ay)$/.test(unit)){kind='open';weight=1.45;}
  else if(/^(e|i|y|ee|ea)$/.test(unit)){kind='wide';weight=1.3;}
  steps.push({start:total,end:total+weight,kind});total+=weight;
 }
 return {steps,total};
}
export function articulationAt(track,seconds,duration){
 if(!track?.total||!Number.isFinite(seconds)||!Number.isFinite(duration)||duration<=0||seconds<0||seconds>=duration)return null;
 const t=seconds/duration*track.total;
 const i=track.steps.findIndex(s=>t<s.end);if(i<0)return null;
 const step=track.steps[i],a=shapes[step.kind],next=shapes[track.steps[i+1]?.kind||'rest'];
 const progress=(t-step.start)/(step.end-step.start),blend=Math.max(0,(progress-.72)/.28);
 return {jaw:a[0]+(next[0]-a[0])*blend,round:a[1]+(next[1]-a[1])*blend,kind:step.kind};
}
