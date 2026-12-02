// Cinematic presentation only: no puzzle, deadline or player-position changes.
export const cinematicProfiles={
 lab:{title:'Laboratory Lockdown',beats:['Research wing · restricted access','Containment alarm received','Recover the research log'],emergency:['Containment warning','Safety systems under pressure','Emergency isolation imminent','Final containment deadline'],accent:'#79c7b5',sweep:.19},
 space:{title:'Lost in Space',beats:['Orbital research vessel','Life support reserve declining','Recover the flight log'],emergency:['Life support warning','Reserve critically low','Emergency flight checks','Final launch deadline'],accent:'#83b9e8',sweep:.24},
 bio:{title:'The Secret Experiment',beats:['Research containment wing','Specimen alarm received','Recover the research records'],emergency:['Specimen monitoring warning','Containment control critical','Emergency release checks','Final containment deadline'],accent:'#8ccca3',sweep:.16},
 chem:{title:'Chemical Chaos',beats:['Chemical research facility','Safety monitor interrupted','Recover the safety record'],emergency:['Safety warning','Safety monitoring critical','Emergency interlock checks','Final safety deadline'],accent:'#e2bc81',sweep:.21},
 blackout:{title:'Total Blackout',beats:['Emergency grid facility','Simulated city supply interrupted','Recover the maintenance log'],emergency:['Reserve power warning','Reserve critically low','Emergency grid restart','Final restart deadline'],accent:'#e5aa68',sweep:.14},
 tomb:{title:'The Forgotten Tomb',beats:['Archaeological survey chamber','Chamber stability warning','Recover the survey record'],emergency:['Chamber warning','Stability critical','Exit passage at risk','Final seal deadline'],accent:'#cfad76',sweep:.27},
 ocean:{title:'Deep Sea SOS',beats:['Subsea research station','Water quality alarm received','Recover the dive log'],emergency:['Water quality warning','Circulation reserve critical','Rescue preparation','Final rescue deadline'],accent:'#65c6ce',sweep:.22},
 climate:{title:'Polar research station',beats:['Remote polar field shelter','Heating reserve declining','Recover the field log'],emergency:['Heating warning','Shelter reserve critical','Evacuation preparation','Final shelter deadline'],accent:'#a4d9e8',sweep:.18}
};
export const INTRO_DURATION=4200;
export const cinematicProfile=id=>cinematicProfiles[id]||cinematicProfiles.lab;
export function cinematicPose(id,elapsed,duration=INTRO_DURATION,ending=false){
 const t=Math.max(0,Math.min(1,elapsed/Math.max(1,duration))),ease=t*t*(3-2*t),p=cinematicProfile(id);
 return {beat:Math.min(2,Math.floor(t*3)),progress:t,yawOffset:(ending?-1:1)*p.sweep*(1-2*ease),pitchOffset:-.06+.12*ease,fieldOfView:ending?68-12*ease:58+12*ease};
}
export function cinematicEvent(scenario,previous,next){
 if(!previous||!next?.enabled||next.paused||next.outcome!=='active')return null;
 const p=cinematicProfile(scenario),before=new Set((previous.faults||[]).filter(f=>f.status==='restored').map(f=>f.id));
 const restored=(next.faults||[]).filter(f=>f.status==='restored'&&!before.has(f.id));
 if(restored.length)return {kind:'restored',title:restored.length===1?restored[0].name+' restored':restored.length+' systems recovered',detail:'Verified recovery evidence received.'};
 if(next.stage>previous.stage)return {kind:'warning',title:p.emergency[Math.max(0,Math.min(3,next.stage-1))],detail:next.message};
 return null;
}
