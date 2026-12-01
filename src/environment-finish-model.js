// Original scene trim, intentionally outside navigable space. All dimensions in metres.
export const finishProfiles={
 lab:{metal:0x9aaeb4,frame:0x40545e,accent:0x78cdbc,style:'clean',roughness:.42},
 space:{metal:0x71879c,frame:0x26384b,accent:0x80beff,style:'hull',roughness:.37},
 bio:{metal:0x91b3a4,frame:0x365349,accent:0xa3e6b4,style:'clean',roughness:.48},
 chem:{metal:0xa69b8a,frame:0x524438,accent:0xe4ba75,style:'industrial',roughness:.55},
 blackout:{metal:0x817c70,frame:0x393b40,accent:0xe6ac5a,style:'industrial',roughness:.52},
 tomb:{metal:0x897253,frame:0x67523a,accent:0xc3a06e,style:'stone',roughness:.92},
 ocean:{metal:0x719ca6,frame:0x274b5b,accent:0x70d9dc,style:'hull',roughness:.40},
 climate:{metal:0xa1b5c1,frame:0x435c70,accent:0xc0e5f4,style:'clean',roughness:.48}
};
export function finishPlan(layout){const p=finishProfiles[layout.id]||finishProfiles.lab,items=[];const add=(group,x,y,z,w,h,d)=>{if([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0)items.push({group,x,y,z,w,h,d});};
 for(const r of layout.rooms){const w=r.w??8*layout.sx,d=r.d??8*layout.sz;const end=(r.z<0?-1:1)*layout.depth/2,inside=r.z<0?1:-1,z=end+inside*.19;
 // Recessed wall architecture: only shallow wall-mounted details above head height.
 for(const sign of [-1,1]){const x=r.x+sign*w*.33;add('frame',x,2.66,z,.12,.55,.09);add('metal',x,2.65,z+inside*.06,.07,.44,.035);}
 add('frame',r.x,2.96,z,w*.78,.13,.12);
 if(p.style==='stone'){for(const sign of [-1,1]){add('metal',r.x+sign*w*.30,2.92,r.z,.25,.30,d*.84);add('frame',r.x,2.87,r.z+sign*d*.30,w*.83,.34,.25);}continue;}
 // Ceiling structure, diffuser and utility raceways; never below 2.72 m.
 for(const sign of [-1,1]){add('frame',r.x+sign*w*.28,3.04,r.z,.22,.18,d*.82);add('metal',r.x+sign*w*.28,2.925,r.z,.16,.055,d*.79);}
 for(const sign of [-1,1]){add('frame',r.x,3.05,r.z+sign*d*.25,w*.66,.15,.30);add('accent',r.x,2.959,r.z+sign*d*.25,w*.58,.028,.095);}
 if(p.style==='hull'||p.style==='industrial'){for(let k=-2;k<=2;k++)add('metal',r.x+k*.32,2.72,z+inside*.08,.23,.035,.06);}
 }
 return items;}
