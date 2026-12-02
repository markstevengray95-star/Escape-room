// Local, visual-only particle motion. Positions are in metres and are bounded
// to the source vicinity. No physics, collisions, damage or added failure rules.
export const environmentFxProfiles={
 lab:{kind:'steam',color:0xd7e7eb,secondary:0xe3eef1,size:.22,spread:.43,speed:.70,wet:true},
 space:{kind:'sparks',color:0xffbd72,secondary:0xffe5bc,size:.045,spread:.36,speed:1.7,wet:false},
 bio:{kind:'mist',color:0xc5e2d8,secondary:0xdceee4,size:.24,spread:.46,speed:.42,wet:true},
 chem:{kind:'vapour',color:0xd9d0b8,secondary:0xe9e3cf,size:.21,spread:.40,speed:.52,wet:false},
 blackout:{kind:'sparks',color:0xffb767,secondary:0xffe2ae,size:.052,spread:.44,speed:1.9,wet:false},
 tomb:{kind:'dust',color:0xc6ab85,secondary:0xe6d3ad,size:.075,spread:.56,speed:.44,wet:false},
 ocean:{kind:'mist',color:0x9cd3dc,secondary:0xd3edf0,size:.25,spread:.49,speed:.45,wet:true},
 climate:{kind:'frost',color:0xc8e2f0,secondary:0xf3f8fa,size:.10,spread:.40,speed:.38,wet:true}
};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const phase=n=>((n%1)+1)%1;
export function environmentalBudget(quality='standard',reduced=false,enabled=true,paused=false){
 if(!enabled||reduced||paused||quality==='low')return {primary:0,secondary:0,streaks:0,beads:0};
 return quality==='high'?{primary:104,secondary:40,streaks:24,beads:32}:{primary:54,secondary:18,streaks:10,beads:16};
}
export function particlePose(id,site,a,clock,secondary=false){
 const p=environmentFxProfiles[id]||environmentFxProfiles.lab,t=phase(clock*p.speed*(secondary?.69:1)+a.phase),j=clamp(a.drift,-1,1),wave=Math.sin(t*5+a.offset),swirl=Math.cos(t*4+a.offset);
 let x=.12,y=0,z=0;
 if(p.kind==='sparks'){x+=t*.46;y=.08*t-1.13*t*t;z=j*t*.42+swirl*.035;}
 else if(p.kind==='dust'||p.kind==='frost'){x+=.10+t*p.spread;y=-t*(p.kind==='dust'?.98:.49);z=j*.27+wave*t*.18;}
 else{x+=.06+t*p.spread;y=.06+.34*t+.08*wave;z=j*.10+swirl*(.05+.20*t);}
 if(secondary){x*=.82;z*=1.18;}
 return {x:site.x+site.side*x,y:site.y+y,z:site.z+z,life:t};
}
export function emissionCount(budget,stress,sites){return Math.floor(Math.max(0,budget)*clamp(Number(stress)||0,0,1)/Math.max(1,sites));}
export function condensationPlan(id,sites,zones,budget){
 const p=environmentFxProfiles[id];if(!p?.wet||!budget)return [];
 const result=[];
 for(const [i,s] of sites.entries()){const n=emissionCount(budget,zones[i]?.stress,sites.length);for(let k=0;k<n;k++){const u=((k*37+i*17)%97)/97,v=((k*61+i*13)%89)/89;result.push({x:s.x-s.side*.105,y:s.y-.13-v*.33,z:s.z+(u-.5)*.39,scale:.005+v*.009});}}
 return result;
}
