// Authored scenic observation displays: no new openings, physics or targets.
export const exteriorProfiles={
 space:{kind:'window',label:'Orbital observation',frame:0x71879e,sky:['#071225','#152640'],terrain:['#244c76','#6097bd'],motion:'stars'},
 ocean:{kind:'window',label:'Subsea observation',frame:0x7097a2,sky:['#285f78','#123344'],terrain:['#274c54','#152a31'],motion:'fish'},
 climate:{kind:'window',label:'Polar observation',frame:0x96aab9,sky:['#7296b5','#d9e6ee'],terrain:['#a4bacb','#e5edf2'],motion:'snow'},
 lab:{kind:'monitor',label:'EXTERIOR CAMERA · RESEARCH CAMPUS',frame:0x50656d,sky:['#7394a4','#b9ccd0'],terrain:['#54766d','#364a49'],motion:'cloud'},
 bio:{kind:'monitor',label:'EXTERIOR CAMERA · RESEARCH GREENHOUSE',frame:0x517468,sky:['#6f9c9a','#c4d9c9'],terrain:['#54816c','#34594d'],motion:'cloud'},
 chem:{kind:'monitor',label:'EXTERIOR CAMERA · SERVICE YARD',frame:0x766b58,sky:['#8e9da5','#c7c9bf'],terrain:['#686d69','#3f4749'],motion:'cloud'},
 blackout:{kind:'monitor',label:'EXTERIOR CAMERA · GRID FACILITY',frame:0x5f636b,sky:['#192e49','#8c8077'],terrain:['#4c545f','#232d38'],motion:'cloud'},
 tomb:{kind:'monitor',label:'SURVEY CAMERA · EXCAVATION SITE',frame:0x8d7456,sky:['#c4aa86','#e5caa1'],terrain:['#b08a59','#775c40'],motion:'dust'}
};
export function exteriorSites(layout){
 const p=exteriorProfiles[layout.id];if(!p)return [];
 const indices=p.kind==='window'?[0,1,2,3,4,5]:[0,4];
 return indices.map((index,i)=>{
  const r=layout.rooms[index],[a,b,c,d]=r.bounds,north=r.z<0,side=north?1:-1;
  const width=p.kind==='window'?Math.min(3.0,(b-a)-2.9):1.55,height=p.kind==='window'?1.36:.78;
  const x=p.kind==='window'?r.x:Math.min(b-width/2-.30,Math.max(a+width/2+.30,r.x-1.85));
  return {id:layout.id+'-'+index,index,kind:p.kind,x,y:p.kind==='window'?2.04:2.36,z:north?c+.19:d-.19,rotation:north?0:Math.PI,width,height,seed:143+index*73+layout.id.length*31};
 });
}
export function exteriorMotionAllowed(prefs={},active=true,paused=false){return active&&!paused&&!prefs.reducedMotion&&prefs.quality!=='low';}
export function exteriorTimeStep(quality){return quality==='high'?.20:.40;}
export function scenicRandom(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
