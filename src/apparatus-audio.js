// Translate accepted physical changes into neutral operating sounds.
// Never signal a correct answer; the existing text and evidence are authoritative.
const devices={'aqa-blackout-5':'motor','aqa-ocean-5':'pump','aqa-climate-5':'heater'};
export function apparatusSound(q,action,before,after){
 const loop=after.running===true?(devices[q.id]||null):null;
 if(JSON.stringify(before)===JSON.stringify(after))return {cue:null,loop};
 let cue='mechanical';
 if(['record','measure','mass','volume','initial','final','force','wait','zero','tare'].includes(action))cue='meter';
 else if(['focus','temperature','current','angle','depth','level'].includes(action))cue='dial';
 else if(action==='drop')cue='droplet';
 else if(action==='isolate'||action==='series'||action==='parallel'||action==='start')cue='switch';
 else if(action==='move'||action==='place'||action==='port'||action==='insert'||action==='attach'||action==='detach'||action==='glass')cue=action==='move'&&['water','salt','cylinder'].includes(after.location)?'splash':'sample';
 else if(action==='run')cue=q.id==='aqa-bio-2'||q.id==='aqa-chem-6'?'bubbles':'mechanical';
 else if(action==='fire')cue='thrust';
 else if(action==='distance'||action==='time')cue='track';
 else if(action==='blot')cue='paper';
 return {cue,loop};
}
export const operatingLoops=Object.freeze({motor:{frequency:92,level:.027,modulation:11},pump:{frequency:54,level:.032,modulation:5},heater:{frequency:110,level:.012,modulation:2}});
