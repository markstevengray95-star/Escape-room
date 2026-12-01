import {physicalTask} from './physical-model.js';
const formulas={
 'aqa-lab-0':'Actual size = image size ÷ magnification; convert mm to µm first.',
 'aqa-lab-3':'Density = mass ÷ (final volume − initial volume).',
 'aqa-tomb-3':'Density = mass ÷ (final volume − initial volume).',
 'aqa-ocean-2':'Density = mass ÷ measured volume.',
 'aqa-climate-2':'Density = mass ÷ measured volume.',
 'aqa-space-0':'Acceleration = resultant force ÷ mass.',
 'aqa-space-6':'Acceleration = change in velocity ÷ change in time.',
 'aqa-space-2':'Energy transferred = power × time.',
 'aqa-blackout-5':'Energy transferred = power × time.',
 'aqa-ocean-5':'Energy transferred = power × time.',
 'aqa-climate-5':'Energy transferred = power × time.',
 'aqa-blackout-4':'Total series resistance = R₁ + R₂.',
 'aqa-tomb-2':'Work done = force × distance moved in the direction of the force.'
};
export const calculationGuide=q=>formulas[q?.id]||'';
// Call only after authoritative station validation. Never trust client-provided readings.
export function verifiedRecord(q){
 const t=physicalTask(q);if(!q?.physical||!t||typeof q.correct!=='string')return null;
 return {questionId:q.id,title:t.title,method:t.steps.map(s=>({action:s.correct,reading:s.reading})),prompt:t.prompt,conclusion:q.correct,explanation:q.explanation||'',formula:calculationGuide(q)};
}
export function evidenceRecords(state){
 const solved=new Set(state?.solved||[]);return Object.entries(state?.scientificEvidence||{}).filter(([id,r])=>solved.has(id)&&r&&Array.isArray(r.method)).map(([station,r])=>({station,...r}));
}
