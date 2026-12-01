// Pure, deterministic animation targets. Angles are radians; time is seconds.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function characterSeed(id){let h=2166136261;for(const c of String(id))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296;}
export function gaitPose(phase,blend){
 const b=clamp(blend,0,1),s=Math.sin(phase)*b;
 return {bob:(1-Math.cos(2*phase))*.013*b,roll:Math.sin(phase)*.025*b,twist:Math.sin(phase)*.045*b,limbs:[1,-1].map(dir=>{const stride=s*dir;return {shoulder:-stride*.38,elbow:-.15-Math.max(0,-stride)*.36,hip:stride*.50,knee:Math.max(0,-stride)*.74};})};
}
export function socialPose({time=0,seed=0,opening=0,speaking=false,near=false,reduced=false,emotion='neutral'}={}){
 const t=time+seed*13, attentive=near||speaking;
 if(reduced)return {blink:1,mouth:1,brow:0,headX:0,headY:0,headZ:0,gesture:0,breath:0,smile:0};
 const cycle=4.1+seed*1.7,blinkTime=(t%cycle+cycle)%cycle;
 const blink=blinkTime<.17?1-.9*Math.sin(Math.PI*blinkTime/.17):1;
 const gesture=speaking?Math.pow(Math.max(0,Math.sin(t*2.2)),2):0;
 const concerned=emotion==='concerned',positive=emotion==='positive';
 return {blink,mouth:1+(speaking?clamp(Number.isFinite(opening)?opening:0,0,1)*2.3:0),brow:concerned?.085:positive?.025:0,headX:attentive?Math.sin(t*2.1)*(.02+gesture*.025):0,headY:attentive?Math.sin(t*1.1)*.025:Math.sin(t*.55)*.07,headZ:attentive?Math.sin(t*.8)*.025:0,gesture,breath:Math.sin(t*2.4)*.004,smile:positive?1:0};
}
