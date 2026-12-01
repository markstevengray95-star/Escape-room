import * as THREE from 'three';
import {loadBlenderAsset,disposeAsset} from './blender-assets.js';
import {characterSeed,gaitPose,socialPose,groundedGait} from './character-motion.js';
import {skinnedLimb} from './character-skin.js';
import {applyCharacterSurface} from './character-materials.js';
import {appearanceFor,faceControls} from './character-face.js';
import {attachMouthMorphs,setMouthMorphs} from './character-morph.js';
import {buildHumanRig,upperBodyPose} from './character-rig.js';
import {captureRigRest,loadRiggedGarments} from './character-rig-assets.js';
const colors=[0x377e91,0x806baa,0x4f987c,0xb28048,0x657caa,0xa25d67];
export function teammateColor(id){let hash=0;for(const c of String(id))hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;return colors[hash%colors.length];}
const material=(color,metalness=.05)=>new THREE.MeshStandardMaterial({color,roughness:.68,metalness});
function mesh(parent,geometry,color,x,y,z){const o=new THREE.Mesh(geometry,material(color));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
const box=(p,w,h,d,x,y,z,c)=>mesh(p,new THREE.BoxGeometry(w,h,d),c,x,y,z);
const capsule=(p,r,l,x,y,z,c)=>mesh(p,new THREE.CapsuleGeometry(r,l,4,10),c,x,y,z);
const sphere=(p,r,x,y,z,c)=>mesh(p,new THREE.SphereGeometry(r,14,10),c,x,y,z);
function joint(parent,x,y,z,bone=false){const p=bone?new THREE.Bone():new THREE.Group();p.position.set(x,y,z);parent.add(p);return p;}
const suitFor=(scenario,id)=>scenario==='tomb'?0xa18a6b:scenario==='blackout'?0xb49b58:scenario==='space'?0x8eabb7:teammateColor(id);
function replace(parent,name,size,offset,valid,fallback){
 loadBlenderAsset(name,...size,'characters').then(root=>{if(!root)return;if(!valid()){disposeAsset(root);return;}for(const child of fallback)child.visible=false;root.position.add(new THREE.Vector3(...offset));parent.add(root);}).catch(()=>{});
}
// Dedicated low-poly interaction proxies stay stable across model upgrades.
function removeVisual(part){part.removeFromParent();disposeAsset(part);}
// Authored meshes share the existing joint origin.
function upgradeHuman(parent,name,bounds,valid,fallback,tints){
 return loadBlenderAsset(name,...bounds,'humans',true).then(root=>{
  if(!root)return;
  if(!valid()){disposeAsset(root);return;}
  root.traverse(o=>{if(!o.isMesh)return;let kind=null;for(const mat of Array.isArray(o.material)?o.material:[o.material]){
   for(const [key,value] of Object.entries(tints))if(mat.name.startsWith(key)){mat.color.setHex(value);kind=key==='NPC_SKIN'?'skin':'fabric';}
  }if(kind)applyCharacterSurface(o,kind);});
  for(const child of fallback)removeVisual(child);
  parent.add(root);return true;
 }).catch(()=>false);
}
export function createCharacter(id,scenario,valid,human=null){
 const group=new THREE.Group(),body=joint(group,0,0,0),suit=human?.coat??suitFor(scenario,id),dark=0x26343d,accent=teammateColor(id);
 const rig=human?buildHumanRig(body):null;
 const torso=rig?.spine??joint(body,0,.91,0);
 const torsoParts=[capsule(torso,.20,.31,0,.26,0,suit),box(torso,.40,.11,.28,0,.05,0,dark),box(torso,.17,.10,.035,0,.32,.204,accent),box(torso,.16,.14,.04,.12,.22,-.205,dark)];
 const head=rig?.head??joint(body,0,1.45,0);
 let face=null,coatParts=null,headReady=Promise.resolve(false);const runtimeGarments=[];const headParts=human?[]:[sphere(head,.16,0,.12,0,0xb5c2c5),sphere(head,.166,0,.15,0,0x71858a),box(head,.26,.105,.07,0,.12,.151,0x1b303c),box(head,.24,.025,.025,0,.16,.191,0x789da7)];
 if(human){
  const skin=human.skin,hair=human.hair,eyes=[],brows=[],corners=[],pupils=[],seed=characterSeed(human.name),look=appearanceFor(human.name);
  head.scale.set(look.width,look.height,look.depth);
  const oval=(p,r,x,y,z,col,scale)=>{const o=sphere(p,r,x,y,z,col);o.scale.set(...scale);if(col===skin)applyCharacterSurface(o,'skin');else if(col===hair)applyCharacterSurface(o,'hair');return o;};
  // Rounded cranial, jaw and cheek forms, with separate expressive features.
  const headSurface=[oval(head,.145,0,.145,-.009,skin,[.94,1.13,.89]),
   oval(head,.108,0,.066,.019,skin,[1,.71,.97]),
   oval(head,.065,0,.037,.048,skin,[1,.43,.85])];
  const hairHeight={cropped:.46,'side-part':.65,swept:.79,rounded:.76}[look.hairstyle];
  oval(head,.147,0,.218,-.027,hair,[1,hairHeight,.96]);
  oval(head,.115,0,.145,-.066,hair,[1.12,look.hairstyle==='cropped'?.73:.95,.63]);
  if(look.hairstyle==='side-part'||look.hairstyle==='swept'){
   const sweep=oval(head,.107,look.hairstyle==='swept'?.024:-.026,.238,.034,hair,[1,.42,.68]);sweep.rotation.z=look.hairstyle==='swept'?.25:-.22;
  }
  for(const side of [-1,1]){
   oval(head,.034,side*.133,.12,-.012,skin,[.55,1.15,.78]);
   oval(head,.016,side*.137,.12,.003,0x996e57,[.36,1,.63]);
   headSurface.push(oval(head,.057,side*.070,.095,.086,skin,[1,.66,.82]));
   const eye=joint(head,side*.052,.141,.112);
   oval(eye,.025,0,0,0,0x443c38,[1,.54,.52]);
   oval(eye,.022,0,0,.005,0xe9e4dc,[1,.48,.45]);
   const pupil=joint(eye,0,0,0);pupils.push(pupil);
   oval(pupil,.011,0,0,.015,look.iris,[.85,1,.44]);
   oval(pupil,.006,0,0,.020,0x222024,[1,1,.5]);
   oval(pupil,.0028,-.003,.003,.023,0xffffff,[1,1,.5]);
   eyes.push(eye);
   const brow=oval(head,.029,side*.052,.170,.120,hair,[1,.22,.29]);brows.push(brow);
   const lock=oval(head,.052,side*.103,.194,-.005,hair,[.60,look.hairstyle==='cropped'?.60:1.04,.85]);lock.rotation.z=side*.18;
   const corner=oval(head,.012,side*.028,.063,.120,0x704b42,[.66,.39,.45]);corners.push(corner);
  }
  oval(head,.028,0,.115,.124,skin,[.68,1.13,.85]);
  oval(head,.022,0,.100,.143,skin,[1,.70,.70]);
  const mouth=attachMouthMorphs(oval(head,.031,0,.063,.119,0x633f38,[1,.18,.26]));
  const lowerLip=oval(head,.033,0,.055,.117,skin,[1,.18,.32]);
  if(look.glasses){
   for(const side of [-1,1]){const rim=mesh(head,new THREE.TorusGeometry(.029,.003,6,24),0x37454b,side*.052,.141,.151);rim.scale.y=.77;const arm=box(head,.008,.007,.105,side*.083,.146,.095,0x37454b);arm.rotation.y=side*.12;}
   box(head,.045,.006,.008,0,.144,.151,0x37454b);
  }
  face={mouth,eyes,brows,corners,pupils,lowerLip,seed,mouthBase:mouth.scale.y,gestureBlend:0};
  headReady=upgradeHuman(head,'human-head',[.32,.34,.34],valid,headSurface,{NPC_SKIN:skin});
  applyCharacterSurface(capsule(rig.neck,.065,.065,0,.005,0,skin),'skin');
  coatParts=[...torsoParts,box(torso,.30,.39,.032,0,.27,.198,0x344f5a)];
  for(const side of [-1,1]){
   const lapel=box(torso,.083,.33,.035,side*.105,.33,.215,suit);lapel.rotation.z=side*.20;coatParts.push(lapel);
   coatParts.push(box(torso,.12,.095,.025,side*.113,.15,.210,suit));
  }
  coatParts.push(box(torso,.09,.055,.035,-.12,.38,.244,0xd9e8e8));
  for(let i=0;i<3;i++)coatParts.push(sphere(torso,.009,0,.19+i*.065,.224,0x74848a));
  for(const part of coatParts)if(part.material.color.getHex()===suit||part.material.color.getHex()===0x344f5a)applyCharacterSurface(part,'fabric');


 }

 // Fill the natural garment transitions that are visible between separately
 // skinned meshes. These small pieces follow the relevant skeletal joints.
 if(rig){
  const waist=sphere(rig.pelvis,.10,0,.025,0,dark);waist.name='NPC_waist';waist.scale.set(1.85,.85,1.05);applyCharacterSurface(waist,'fabric');
 }
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const index=side<0?0:1,arm=rig?.arms[index];
  const shoulder=arm?.shoulder??joint(body,side*.27,1.33,0),elbow=arm?.elbow??joint(shoulder,0,-.27,0);
  const upper=[capsule(shoulder,.079,.16,0,-.115,0,suit),box(shoulder,.15,.035,.15,0,-.235,0,accent)];
  const lower=[capsule(elbow,.068,.15,0,-.11,0,human?suit:dark),sphere(elbow,.066,0,-.245,.025,human?.skin??0x96aeb3)];
  if(human){
   const shoulderCap=sphere(shoulder,.087,-side*.018,.005,0,suit);shoulderCap.name='NPC_shoulder';shoulderCap.scale.set(1.05,1.05,.94);applyCharacterSurface(shoulderCap,'fabric');
   const yoke=sphere(torso,.095,side*.178,.401,0,suit);yoke.scale.set(1.02,.70,1.06);applyCharacterSurface(yoke,'fabric');
   const wrist=arm.wrist;wrist.add(lower[1]);lower[1].position.set(0,-.045,.025);
   lower[1].scale.set(.70,1,.55);applyCharacterSurface(lower[1],'skin');
   for(let f=0;f<4;f++)applyCharacterSurface(capsule(wrist,.013,.047,(f-1.5)*.024,-.09,.026,human.skin),'skin');
   const thumb=capsule(wrist,.018,.035,-side*.045,-.05,.038,human.skin);applyCharacterSurface(thumb,'skin');thumb.rotation.z=-side*.42;
   runtimeGarments.push(box(elbow,.135,.034,.13,0,-.19,0,0xced8d9));
  }
  arms.push({shoulder,elbow,wrist:arm?.wrist??null,side});
  const leg=rig?.legs[index];
  const hip=leg?.hip??joint(body,side*.105,.86,0),knee=leg?.knee??joint(hip,0,-.36,0);
  const thigh=[capsule(hip,.085,.20,0,-.15,0,dark)];
  const shin=[capsule(knee,.075,.18,0,-.15,0,dark),box(knee,.16,.12,.28,0,-.435,.055,0x313c40)];
  let ankle=null;
  if(human){
   // Rigid hands and shoes remain attached to the weighted sleeve/trouser rig.
   const sleeve=skinnedLimb(shoulder,elbow,[[.035,.038,.042],[0,.077,.077],[-.065,.080,.074],[-.15,.070,.068],[-.215,.067,.065],[-.25,.064,.063],[-.27,.065,.064],[-.30,.065,.063],[-.34,.066,.062],[-.42,.058,.055],[-.46,.054,.05]],.27,suit);
   const trouser=skinnedLimb(hip,knee,[[.035,.076,.078],[0,.088,.091],[-.10,.085,.083],[-.23,.072,.071],[-.31,.067,.067],[-.36,.065,.066],[-.41,.067,.067],[-.51,.071,.073],[-.65,.059,.061],[-.755,.052,.054]],.36,dark);
   runtimeGarments.push(sleeve,trouser);
   // The weighted meshes replace these rigid visual parts.
   for(const part of [...upper,lower[0],...thigh,shin[0]])removeVisual(part);
   ankle=leg.ankle;removeVisual(shin[1]);
   // Rounded heel, instep and toe; sole stays at ground level in rest pose.
   const shoe=sphere(ankle,.10,0,-.034,.057,0x303a3f);shoe.name='NPC_shoe';shoe.scale.set(.77,.51,1.34);applyCharacterSurface(shoe,'rubber');
   const sole=sphere(ankle,.10,0,-.078,.057,0x1c2529);sole.scale.set(.80,.17,1.40);applyCharacterSurface(sole,'rubber');
   const heel=sphere(ankle,.068,0,-.006,-.019,0x303a3f);heel.scale.set(1.02,.72,.85);applyCharacterSurface(heel,'rubber');
   const cuff=sphere(elbow,.060,0,-.188,0,suit);cuff.scale.set(1,.28,1);applyCharacterSurface(cuff,'fabric');
  }
  legs.push({hip,knee,ankle});
  // Separate model segments preserve elbow and knee pivots for animation.
  if(!human){replace(shoulder,'upper-arm',[.18,.29,.19],[0,-.29,0],valid,upper);
  replace(elbow,'forearm',[.17,.30,.19],[0,-.30,0],valid,lower);
  replace(hip,'thigh',[.19,.36,.22],[0,-.36,0],valid,thigh);
  replace(knee,'boot-leg',[.18,.50,.30],[0,-.50,.03],valid,shin);}
 }
 if(!human){replace(torso,'torso',[.46,.57,.34],[0,0,0],valid,torsoParts);
 replace(head,'helmet',[.34,.36,.36],[0,-.015,0],valid,headParts);}
 const interactionMeshes=[];
 let garmentReady=Promise.resolve('suit');
 if(rig){
  const proxy=(parent,w,h,d,x,y,z)=>{const m=box(parent,w,h,d,x,y,z,0xffffff);m.material.visible=false;m.castShadow=false;m.receiveShadow=false;interactionMeshes.push(m);return m;};
  proxy(body,.58,.80,.40,0,1.16,0);proxy(head,.32,.32,.30,0,.14,0);proxy(body,.36,.82,.32,0,.44,0);
  const rest=captureRigRest(group);
  garmentReady=loadRiggedGarments(group,rest,valid,suit,dark).then(async loaded=>{
   if(!valid())return 'stale';
   if(loaded){for(const part of [...coatParts,...runtimeGarments])removeVisual(part);return 'rigged';}
   return await upgradeHuman(torso,'human-coat',[.52,.62,.40],valid,coatParts,{NPC_COAT:suit,NPC_SHIRT:0x344f5a})?'coat':'procedural';
  });
 }
 // Retain the team identification even after imported suit geometry arrives.
 if(!human)box(torso,.09,.085,.04,-.14,.35,.188,accent);
 return {group,body,arms,legs,head,face,torso,rig,interactionMeshes,ready:Promise.all([headReady,garmentReady]).then(([headLoaded,garment])=>({headLoaded:!!headLoaded,garment})),phase:0,walkBlend:0,target:new THREE.Vector3(),targetYaw:0};
}
export function animateCharacter(a,dt,motion){
 const step=Math.max(0,Math.min(.1,dt)),distance=a.group.position.distanceTo(a.target);
 const speed=Math.min(3.5,a.face?distance/Math.max(step,.001):distance*12);
 const mix=1-Math.exp(-step*12),desired=motion?Math.min(1,speed/(a.face?.65:2)):0;
 a.walkBlend=motion?THREE.MathUtils.lerp(a.walkBlend,desired,mix):0;
 a.phase=(a.phase+step*(a.face?speed*6.8:speed*3.4))%(Math.PI*2);
 const pose=gaitPose(a.phase,a.walkBlend),ground=a.face?groundedGait(a.phase,a.walkBlend):null;
 for(let i=0;i<2;i++){const l=pose.limbs[i];a.arms[i].shoulder.rotation.x=l.shoulder;a.arms[i].elbow.rotation.x=l.elbow;a.legs[i].hip.rotation.x=ground?ground.legs[i].hip:l.hip;a.legs[i].knee.rotation.x=ground?ground.legs[i].knee:l.knee;if(a.legs[i].ankle)a.legs[i].ankle.rotation.x=ground.legs[i].ankle;}
 a.body.position.y=ground?ground.bodyY:pose.bob;a.body.rotation.z=ground?0:pose.roll;if(!a.rig)a.torso.rotation.y=pose.twist;
 const delta=Math.atan2(Math.sin(a.targetYaw-a.group.rotation.y),Math.cos(a.targetYaw-a.group.rotation.y));a.group.rotation.y+=delta*(motion?mix:1);
 // NPC targets are already small per-frame steps; network avatars retain interpolation.
 if(a.face||!motion)a.group.position.copy(a.target);else a.group.position.lerp(a.target,mix);
}
export function createHands(){
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(58,1,.035,8);
 scene.add(new THREE.HemisphereLight(0xe8f5ff,0x54616c,2.4));const light=new THREE.DirectionalLight(0xffffff,1.4);light.position.set(1,2,1);scene.add(light);
 const root=new THREE.Group();scene.add(root);const hands=[];
 for(const side of [-1,1]){
  const hand=joint(root,side*.37,-.39,-.78);hand.rotation.set(-.32,side*.12,side*.12);
  const glove=0x536f7c;const parts=[capsule(hand,.086,.24,0,-.13,0,0x374951),box(hand,.17,.065,.16,0,.015,0,0x23363e),capsule(hand,.075,.105,0,.10,0,glove)];
  for(let i=0;i<4;i++)parts.push(capsule(hand,.022,.066,(i-1.5)*.041,.195,.005,glove));
  parts.push(capsule(hand,.027,.055,-side*.081,.10,.035,glove));
  replace(hand,'glove',[.20,.40,.22],[0,-.18,0],()=>true,parts);
  hands.push(hand);
 }
 let phase=0,blend=0,pulse=0;
 return {trigger(){pulse=1;},render(renderer,dt,moving,visible,reduced,aspect){
  if(!visible)return;
  camera.aspect=aspect;camera.updateProjectionMatrix();
  blend=THREE.MathUtils.lerp(blend,moving&&!reduced?1:0,1-Math.exp(-dt*10));
  phase+=dt*8;const reach=reduced?0:Math.sin((1-pulse)*Math.PI)*Math.min(1,pulse*2);pulse=Math.max(0,pulse-dt*2.8);
  for(let i=0;i<2;i++){const side=i===0?-1:1,h=hands[i];h.position.set(side*.37,-.39+Math.sin(phase+i*Math.PI)*.027*blend+(i===1?reach*.07:0),-.78+(i===1?-reach*.26:0));h.rotation.x=-.32+(i===1?reach*.52:0);}
  const auto=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);renderer.autoClear=auto;
 }};
}

export function animateConversation(a,dt,now,opening,speaking,reduced=false,near=false,emotion='neutral',articulation=null){
 if(!a.face)return;
 const p=socialPose({time:now/1000,seed:a.face.seed,opening,speaking,near,reduced,emotion}),mix=reduced?1:1-Math.exp(-Math.max(0,dt)*14);
 const smooth=(obj,key,target)=>{obj[key]=THREE.MathUtils.lerp(obj[key],target,mix);};
 const f=faceControls({time:now/1000,seed:a.face.seed,opening,speaking,near,reduced,emotion,articulation});
 setMouthMorphs(a.face.mouth,f,mix);
 smooth(a.face.lowerLip.position,'y',.055-f.jaw*.009);
 for(const pupil of a.face.pupils){smooth(pupil.position,'x',f.gazeX);smooth(pupil.position,'y',f.gazeY);}
 for(const eye of a.face.eyes)eye.scale.y=p.blink;
 for(let i=0;i<2;i++){const dir=i===0?-1:1;smooth(a.face.brows[i].rotation,'z',dir*p.brow);smooth(a.face.brows[i].position,'y',.170+f.brow*.012);smooth(a.face.corners[i].position,'y',.063+p.smile*.006);}
 smooth(a.head.rotation,'x',p.headX);smooth(a.head.rotation,'y',p.headY);smooth(a.head.rotation,'z',p.headZ);
 // Keep the connected skeleton at unit scale so limb lengths and foot IK stay valid.
 const posture=upperBodyPose({phase:a.phase,walk:a.walkBlend,gesture:a.face.gestureBlend*f.gesture,attention:near||speaking?1:0,reduced,seed:a.face.seed});
 if(a.rig){smooth(a.rig.spine.rotation,'x',posture.spineX);smooth(a.rig.spine.rotation,'y',posture.spineY);smooth(a.rig.neck.rotation,'y',posture.neckY);for(const arm of a.arms){smooth(arm.shoulder.rotation,'z',arm.side*posture.shoulderZ);smooth(arm.wrist.rotation,'x',0);smooth(arm.wrist.rotation,'y',0);}}
 // Blend conversational gestures with the idle pose, never interrupt a walking cycle.
 smooth(a.face,'gestureBlend',reduced?0:speaking?1:0);
 const arm=a.arms[a.face.seed>.5?0:1];arm.shoulder.rotation.x-=a.face.gestureBlend*(.14+f.gesture*.29);arm.elbow.rotation.x-=a.face.gestureBlend*(.18+f.gesture*.46);if(arm.wrist){smooth(arm.wrist.rotation,'x',posture.wristX);smooth(arm.wrist.rotation,'y',posture.wristY);}
}
