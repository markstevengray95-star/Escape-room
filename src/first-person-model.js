// Camera-space poses for cosmetic first-person gloves. No delay is added
// to the authoritative action or its validation.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const handActions={
 reach:{duration:.48,extension:.21,lift:.065,grip:.36,wrist:.25},
 press:{duration:.30,extension:.25,lift:.07,grip:.79,wrist:.18},
 grasp:{duration:.46,extension:.21,lift:.09,grip:.94,wrist:.23},
 place:{duration:.52,extension:.25,lift:.06,grip:.72,wrist:.35},
 turn:{duration:.48,extension:.18,lift:.07,grip:.70,wrist:.32},
 release:{duration:.32,extension:.10,lift:.035,grip:.10,wrist:.16}
};
export function handActionFor(id=''){
 if(id==='assembly-bench'||id==='mount-gear'||/^(insert|attach|sample|balance|tray|specimen|glass|port|spot)$/.test(id))return 'place';
 if(id.startsWith('take-')||/^(prepare|water|salt|paper|universal|pencil)$/.test(id))return 'grasp';
 if(/^(focus|angle|current|temperature|distance|level|volume)$/.test(id))return 'turn';
 if(/^(record|read|screen|start|advance|fire|tare|zero|isolate|drop|run|series|parallel|fix)$/.test(id)||id==='power'||id==='exit')return 'press';
 return 'reach';
}
export function handPose({side=1,phase=0,walk=0,elapsed=1,action='reach',carrying=false,reduced=false}={}){
 const a=handActions[action]||handActions.reach,t=clamp(elapsed/a.duration,0,1),w=reduced?0:Math.sin(Math.PI*t)**2,b=reduced?0:clamp(walk,0,1),right=side>0;
 const active=right?w:0,carry=right&&carrying,grip=carry?.78:.24;
 const curl=clamp(grip+(a.grip-grip)*active,0,1);
 const index=action==='press'&&active>0?curl*(1-.85*active):curl;
 const shift=carry?.075:0;
 return {position:[side*(.37-shift)- (right?.045*active:0),-.39+(carry?.065:0)+Math.sin(phase+(right?Math.PI:0))*.021*b+a.lift*active,-.78+(carry?.035:0)-a.extension*active],
 rotation:[-.32+a.wrist*active,side*.12+(action==='turn'?active*.16:0),side*.12+(action==='turn'?active*.32:0)],
 curls:[index,curl,curl*.94,curl*.90],thumb:clamp(curl*.72+.15,0,1)};
}
