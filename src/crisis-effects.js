import {environmentFxProfiles,environmentalBudget,particlePose,emissionCount,condensationPlan} from './environment-fx-model.js';
import {faultSites,faultEffectPlan} from './local-emergency-model.js';
import * as THREE from 'three';
import {effectState,effectsProfiles} from './crisis-effects-model.js';
// One point-cloud draw call, one instanced decorative damage mesh, no extra physics.
const MAX=144,MARKS=36,SECONDARY=40,STREAKS=24,BEADS=32;
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function softTexture(){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.38,'rgba(255,255,255,.65)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return new THREE.CanvasTexture(c);}
export function createCrisisEffects(scene){
 let root=null,points=null,marks=null,texture=null,positions=null,anchors=[],profile=effectsProfiles.lab,markBase=[],clock=0,sites=[],sitePanels=null,siteLeds=null,roomCount=0,sceneId='lab',secondary=null,secondaryPositions=null,streaks=null,streakPositions=null,beads=null;
 const dummy=new THREE.Object3D(),target={particles:0,lightStress:0,intensity:0,paused:false};
 function clear(){if(root){scene.remove(root);root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});texture?.dispose();}root=points=marks=texture=null;positions=null;anchors=[];markBase=[];sites=[];sitePanels=siteLeds=null;roomCount=0;clock=0;secondary=streaks=beads=null;secondaryPositions=streakPositions=null;Object.assign(target,{particles:0,lightStress:0,intensity:0,paused:false});}
 function begin(layout){
  clear();sceneId=layout.id;profile=effectsProfiles[layout.id]||effectsProfiles.lab;const r=random(731+layout.id.length*99);root=new THREE.Group();root.name='Decorative crisis effects';scene.add(root);
  sites=faultSites(layout);roomCount=layout.rooms.length;
  // Two instanced meshes for fixed status panels and coloured indicators.
  sitePanels=new THREE.InstancedMesh(new THREE.BoxGeometry(.22,.19,.46),new THREE.MeshStandardMaterial({color:layout.id==='tomb'?0x67523b:0x30454c,roughness:.8}),sites.length);
  siteLeds=new THREE.InstancedMesh(new THREE.BoxGeometry(.045,.095,.29),new THREE.MeshBasicMaterial({color:0xffffff}),sites.length);
  for(const [i,s] of sites.entries()){dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.position.set(s.x,s.y,s.z);dummy.updateMatrix();sitePanels.setMatrixAt(i,dummy.matrix);dummy.position.x+=s.side*.125;dummy.updateMatrix();siteLeds.setMatrixAt(i,dummy.matrix);siteLeds.setColorAt(i,new THREE.Color(0xc56d45));}
  for(const m of [sitePanels,siteLeds]){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.castShadow=false;m.visible=false;root.add(m);}
  if(siteLeds.instanceColor)siteLeds.instanceColor.needsUpdate=true;
  positions=new Float32Array(MAX*3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));g.setDrawRange(0,0);
  texture=softTexture();const fx=environmentFxProfiles[sceneId]||environmentFxProfiles.lab;const sparks=profile.particle==='sparks';const mat=new THREE.PointsMaterial({color:fx.color,size:fx.size,map:texture,transparent:true,opacity:sparks?.72:.23,depthWrite:false,blending:sparks?THREE.AdditiveBlending:THREE.NormalBlending,sizeAttenuation:true});
  points=new THREE.Points(g,mat);points.frustumCulled=false;root.add(points);
  secondaryPositions=new Float32Array(SECONDARY*3);const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(secondaryPositions,3).setUsage(THREE.DynamicDrawUsage));sg.setDrawRange(0,0);
  secondary=new THREE.Points(sg,new THREE.PointsMaterial({color:fx.secondary,size:fx.size*(sparks?.55:1.65),map:texture,transparent:true,opacity:sparks?.65:.12,depthWrite:false,blending:sparks?THREE.AdditiveBlending:THREE.NormalBlending,sizeAttenuation:true}));secondary.frustumCulled=false;secondary.visible=false;root.add(secondary);
  streakPositions=new Float32Array(STREAKS*6);const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(streakPositions,3).setUsage(THREE.DynamicDrawUsage));lg.setDrawRange(0,0);streaks=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:fx.secondary,transparent:true,opacity:.48,depthWrite:false,blending:THREE.AdditiveBlending}));streaks.frustumCulled=false;streaks.visible=false;root.add(streaks);
  beads=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),new THREE.MeshStandardMaterial({color:sceneId==='climate'?0xd9edf4:0xa2bec5,roughness:.18,metalness:.12,transparent:true,opacity:.60,depthWrite:false}),BEADS);beads.count=0;beads.frustumCulled=false;root.add(beads);
  // Emit near existing decorative furniture or chamber interiors, not in the player's face.
  const sources=layout.furniture.filter(b=>b.asset!=='pillar');const locations=sources.length?sources:layout.rooms;
  for(let i=0;i<MAX;i++){const a=locations[i%locations.length],spread=Math.min(1.2,(a.w||2)*.35);anchors.push({x:a.x+(r()-.5)*spread,z:a.z+(r()-.5)*spread,phase:r(),drift:r()*2-1,offset:r()*Math.PI*2});}
  const mg=new THREE.BoxGeometry(.23,.024,.055),mm=new THREE.MeshStandardMaterial({color:layout.id==='tomb'?0x56452e:0x393c40,roughness:.96});
  marks=new THREE.InstancedMesh(mg,mm,MARKS);marks.count=0;marks.frustumCulled=false;root.add(marks);
  // Cosmetic scuffs/rubble stay at room edges, do not add collision or block clues.
  for(let i=0;i<MARKS;i++){const room=layout.rooms[i%layout.rooms.length],bounds=room.bounds;const edge=bounds?(room.z<0?bounds[2]+.42:bounds[3]-.42):room.z+(room.z<0?-3.1:3.1)*layout.sz;const width=room.w||7.5*layout.sx;markBase.push({x:room.x+(r()-.5)*width*.76,z:edge+(room.z<0?1:-1)*r()*.50,y:.031,angle:r()*Math.PI,scale:.5+r()*.9});}
  for(let i=0;i<MARKS;i++){const a=markBase[i];dummy.position.set(a.x,a.y,a.z);dummy.rotation.set(0,a.angle,0);dummy.scale.set(a.scale,1,a.scale);dummy.updateMatrix();marks.setMatrixAt(i,dummy.matrix);}marks.instanceMatrix.needsUpdate=true;
 }
 function update(crisis,prefs,dt){
  if(!root)return effectState('lab',null,prefs);
  const state=effectState(Object.keys(effectsProfiles).find(k=>effectsProfiles[k]===profile)||'lab',crisis,prefs);
  const budget=environmentalBudget(prefs.quality,prefs.reducedMotion,state.enabled,state.paused);
  const capacity=budget.primary;
  const local=Array.isArray(crisis?.faults)&&crisis.faults.length>0;
  const zones=faultEffectPlan(sites,crisis?.faults,{capacity,enabled:state.enabled,paused:state.paused,reduced:prefs.reducedMotion===true});
  const roomStress=Array(roomCount).fill(0);
  sitePanels.visible=siteLeds.visible=!!local&&state.enabled;
  const color=new THREE.Color();let count=0;
  if(local){for(const [i,z] of zones.entries()){roomStress[z.roomIndex]=Math.max(roomStress[z.roomIndex],z.stress);color.setHex(z.status==='restored'?0x79d5a3:z.status==='ready'?0xe8c366:0xe8875e);siteLeds.setColorAt(i,color);count+=z.particles;}if(siteLeds.instanceColor)siteLeds.instanceColor.needsUpdate=true;state.particles=Math.min(MAX,count);state.roomStress=roomStress;}
  Object.assign(target,state);if(!state.paused)clock+=Math.min(.1,Math.max(0,dt));
  points.visible=state.particles>0;points.geometry.setDrawRange(0,state.particles);
  if(state.particles){const sparks=profile.particle==='sparks',dust=profile.particle==='dust';let i=0;
   if(local){for(const zone of zones)for(let k=0;k<zone.particles&&i<MAX;k++,i++){const p=particlePose(sceneId,zone,anchors[i],clock);positions[i*3]=p.x;positions[i*3+1]=p.y;positions[i*3+2]=p.z;}}
   else for(;i<state.particles;i++){const a=anchors[i],t=(clock*profile.speed*.38+a.phase)%1,drift=Math.sin(t*4+a.offset)*a.drift;positions[i*3]=a.x+drift*(sparks?.45:.27);positions[i*3+1]=dust?2.95-t*2.6:sparks?1.85-t*1.35:.35+t*2.25;positions[i*3+2]=a.z+Math.cos(t*4+a.offset)*.23;}
   points.geometry.attributes.position.needsUpdate=true;
  }
  // Second soft layer gives plumes depth; brief curved streaks show spark travel
  // without strobing or changing the room lighting.
  let n=0,l=0;const sparkProfile=profile.particle==='sparks';
  if(local){for(const zone of zones){for(let k=0;k<emissionCount(budget.secondary,zone.stress,zones.length)&&n<SECONDARY;k++,n++){const p=particlePose(sceneId,zone,anchors[(n+61)%MAX],clock,true);secondaryPositions.set([p.x,p.y,p.z],n*3);}
    if(sparkProfile)for(let k=0;k<emissionCount(budget.streaks,zone.stress,zones.length)&&l<STREAKS;k++){const a=anchors[(l+97)%MAX],p=particlePose(sceneId,zone,a,clock),q=particlePose(sceneId,zone,a,clock-.035);if(q.life>p.life)continue;streakPositions.set([p.x,p.y,p.z,q.x,q.y,q.z],l*6);l++;}
  }}
  secondary.visible=n>0;secondary.geometry.setDrawRange(0,n);if(n)secondary.geometry.attributes.position.needsUpdate=true;
  streaks.visible=l>0;streaks.geometry.setDrawRange(0,l*2);if(l)streaks.geometry.attributes.position.needsUpdate=true;
  const wet=local?condensationPlan(sceneId,sites,zones,budget.beads):[];beads.count=Math.min(BEADS,wet.length);for(let i=0;i<beads.count;i++){const p=wet[i];dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(0,0,0);dummy.scale.set(p.scale*.52,p.scale*1.6,p.scale);dummy.updateMatrix();beads.setMatrixAt(i,dummy.matrix);}if(beads.count)beads.instanceMatrix.needsUpdate=true;
  marks.count=prefs.quality==='low'||prefs.crisisEffects===false?0:Math.round(MARKS*(local?zones.reduce((sum,z)=>sum+z.stress,0)/Math.max(1,zones.length):state.intensity));
  return state;
 }
 return {begin,clear,update};
}
