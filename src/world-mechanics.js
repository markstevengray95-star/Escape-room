import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {instrumentKit,finish} from './biology-visual-kit.js';
import {createMechanicsRun} from './world-mechanics-model.js';
function workTrackApparatus(run){
 const group=new THREE.Group(),parts=new Map(),{mesh,box,cyl,screen,label}=instrumentKit(group,parts);
 box(.63,.036,.42,0x87735b,0,.018,0,undefined,{roughness:.96});
 box(.59,.025,.17,0x998e78,0,.052,.035,undefined,{roughness:.87});
 for(const z of [-.055,.125]){box(.60,.018,.018,0x758389,0,.075,z,undefined,finish.steel);for(let i=0;i<6;i++)box(.012,.006,.024,0x4f5755,-.25+i*.10,.087,z);}
 const stone=box(.082,.078,.085,0xb39a72,-.245,.112,.035,'distance',{roughness:.94});
 const rope=mesh(new THREE.CylinderGeometry(.004,.004,1,10),0xc6ad7a,0,.113,.035,'pullAlong',{roughness:.86});rope.rotation.z=Math.PI/2;
 const gauge=box(.125,.064,.070,0x495d63,.227,.115,.035,'force',finish.plastic);
 const hook=mesh(new THREE.TorusGeometry(.012,.003,6,16,Math.PI*1.5),0xc5c8bd,.149,.112,.035,'pullAlong',finish.steel);
 const readout=screen(.105,.038,.227,.12,.071,'force');
 const track=screen(.58,.075,0,.067,.177,'distance',{tilt:-Math.PI/2});
 const ctx=track.ctx;ctx.fillStyle='#e6dfc9';ctx.fillRect(0,0,512,256);ctx.fillStyle='#3f4d49';ctx.strokeStyle='#3f4d49';ctx.font='34px sans-serif';ctx.textAlign='center';
 for(let i=0;i<=6;i++){const x=24+i*464/6;ctx.beginPath();ctx.moveTo(x,30);ctx.lineTo(x,112);ctx.stroke();ctx.fillText(i+' m',x,160);}
 ctx.font='26px sans-serif';ctx.fillText('DISTANCE ALONG TRACK · MODEL SCALE',256,224);track.texture.needsUpdate=true;
 const arrow=mesh(new THREE.ConeGeometry(.013,.06,12),0xd8b56c,0,.19,.035,'pullAlong');arrow.rotation.z=-Math.PI/2;
 const distance=screen(.18,.055,-.19,.057,-.15,'read',{tilt:-Math.PI/2});label('ZERO / LOAD CELL',.15,.039,.20,.056,-.14,-Math.PI/2);
 box(.035,.016,.039,0x9ec3a5,.20,.071,-.095,'zero',finish.plastic);
 let last='';function refresh(){const s=run.state(),key=JSON.stringify(s);if(key===last)return;last=key;
  stone.position.x=-.245+s.distance*.078;const left=stone.position.x+.043,right=.15;rope.visible=arrow.visible=s.direction==='along';rope.position.x=(left+right)/2;rope.scale.y=Math.max(.001,Math.abs(right-left));arrow.position.x=Math.min(.25,stone.position.x+.10);hook.visible=s.direction==='along';
  const c=readout.ctx;c.fillStyle='#bdcbb0';c.fillRect(0,0,512,256);c.textAlign='center';c.fillStyle='#253b31';c.font='bold 95px monospace';c.fillText(s.forceReading===null?'— N':s.forceReading+' N',256,159);readout.texture.needsUpdate=true;
  const d=distance.ctx;d.fillStyle='#e8e0ca';d.fillRect(0,0,512,256);d.fillStyle='#35484b';d.font='bold 54px monospace';d.textAlign='center';d.fillText(s.distance.toFixed(1)+' m',256,127);d.font='30px sans-serif';d.fillText('DISPLACEMENT',256,205);distance.texture.needsUpdate=true;
 }refresh();return {group,parts,refresh,dispose(){group.removeFromParent();disposeAsset(group);}};
}
export function mechanicsApparatus(run){
 if(!run.state().thrust)return workTrackApparatus(run);
 const group=new THREE.Group(),parts=new Map();
 const mesh=(geo,color,x,y,z,a,extra={})=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:.6,...extra}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);if(a)parts.set(m,a);return m;};
 const box=(w,h,d,c,x,y,z,a,e)=>mesh(new THREE.BoxGeometry(w,h,d),c,x,y,z,a,e);
 const cyl=(r,h,c,x,y,z,a,e)=>mesh(new THREE.CylinderGeometry(r,r,h,20),c,x,y,z,a,e);
 const thrust=run.state().thrust;
 box(.70,.06,.52,0x465e67,0,.03,0);let cargo,flame,stone,rope,arrow;
 if(thrust){
  box(.24,.09,.25,0x536c76,-.10,.11,.03,'zero');box(.22,.025,.22,0xb3c7ca,-.10,.17,.03,'attach');
  cargo=box(.19,.15,.18,0x939fa5,.24,.14,.13,'attach');
  box(.20,.07,.19,0x6f838d,.24,.07,.13,'detach');
  const motor=cyl(.055,.16,0x53616b,.12,.34,-.05,'fire');motor.rotation.z=Math.PI/2;
  flame=mesh(new THREE.ConeGeometry(.038,.17,16),0xe6b45a,.27,.34,-.05,undefined,{emissive:0xe89338,emissiveIntensity:1.1});flame.rotation.z=-Math.PI/2;
  box(.07,.035,.06,0x78baa4,-.24,.13,.18,'fire');
 }else{
  box(.62,.025,.22,0x687f89,0,.08,.05);
  for(const z of [-.04,.14])box(.63,.025,.018,0xb2c3c8,0,.106,z);
  for(let i=0;i<=6;i++)box(.004,.007,.045,0xd1dbda,-.30+i*.10,.10,.19,'distance');
  stone=box(.09,.095,.09,0xbba27d,-.28,.16,.05,'distance');
  rope=box(.10,.006,.006,0xd2c7a1,-.20,.16,.05,'pullAlong');
  arrow=mesh(new THREE.ConeGeometry(.015,.065,10),0xe8be6f,-.13,.16,.05,'pullAlong');arrow.rotation.z=-Math.PI/2;
  box(.10,.05,.09,0x405763,.22,.14,-.12,'zero');box(.08,.025,.06,0x87c6ae,.22,.18,-.12,'force');
 }
 const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d'),tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const display=new THREE.Mesh(new THREE.PlaneGeometry(.57,.285),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));display.position.set(0,.67,-.21);group.add(display);parts.set(display,'read');box(.60,.31,.022,0x253d47,0,.67,-.225);
 let last='';
 function refresh(){const s=run.state(),key=JSON.stringify(s);if(key===last)return;last=key;
  if(thrust){cargo.position.set(s.attached?-.10:.24,s.attached?.26:.14,s.attached?.03:.13);flame.visible=s.fired;}
  else{stone.position.x=-.28+s.distance*.085;rope.position.x=stone.position.x+.08;arrow.position.x=stone.position.x+.15;rope.visible=arrow.visible=s.direction==='along';}
  ctx.fillStyle='#142a34';ctx.fillRect(0,0,512,256);ctx.fillStyle='#d8ece7';ctx.textAlign='center';ctx.font='bold 24px sans-serif';ctx.fillText(thrust?'THRUSTER TEST':'FORCE & DISTANCE',256,38);
  ctx.font='bold 32px monospace';ctx.fillStyle='#9ce5cf';ctx.fillText(thrust?'Mass: '+(s.massReading===null?'—':s.massReading)+' kg':'Force: '+(s.forceReading===null?'—':s.forceReading)+' N',256,99);
  ctx.fillText(thrust?'Force: '+(s.forceReading===null?'—':s.forceReading)+' N':'Distance: '+s.distance.toFixed(1)+' m',256,153);
  ctx.font='20px sans-serif';ctx.fillStyle='#d8ece7';ctx.fillText(s.complete?'READINGS COMPLETE':s.zeroed?'SENSOR ZEROED':'ZERO SENSOR FIRST',256,218);tex.needsUpdate=true;
 }
 refresh();return {group,parts,refresh,dispose(){group.removeFromParent();disposeAsset(group);}};
}
export function startWorldMechanics(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit}){
 const run=createMechanicsRun(q);if(!run)return null;const view=mechanicsApparatus(run);view.group.position.set(station.x,1.10,station.z);view.group.rotation.y=Math.atan2(player.x-station.x,player.z-station.z);scene.add(view.group);
 for(const [mesh,action] of view.parts)register(mesh,action);
 const hud=document.createElement('section');hud.id='world-mechanics';hud.className='world-experiment';hud.setAttribute('aria-label','Mechanics experiment controls');
 hud.innerHTML='<strong id="wk-title"></strong><p id="wk-step"></p><p id="wk-readings"></p><p id="wk-meter"></p><button id="wk-zero">Zero empty sensor</button><div id="wk-attachment" class="wm-exits"><button id="wk-attach">Attach cargo</button><button id="wk-detach">Detach cargo</button></div><button id="wk-mass">Record mass</button><button id="wk-fire">Run thruster test</button><div id="wk-pull" class="wm-exits"><button id="wk-along">Pull along track</button><button id="wk-sideways">Pull sideways</button><button id="wk-release">Release load</button></div><button id="wk-force">Record force</button><div id="wk-distance-group"><label for="wk-distance">Distance along track (m)</label><input id="wk-distance" type="range" min="0" max="6" step="0.1" value="0"><output id="wk-distance-value">0.0 m</output></div><button id="wk-record">Record reading</button><button id="wk-reset">Reset investigation</button><button id="wk-analyse" class="primary">Analyse evidence</button><p id="wk-feedback" role="status"></p><div class="wm-exits"><button id="wk-guided">Guided alternative</button><button id="wk-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#wk-'+id);let closed=false;
 function refresh(){const s=run.state();view.refresh();el('title').textContent=s.thrust?'THRUSTER · LIVE APPARATUS':'WORK DONE · LIVE APPARATUS';el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total+(s.complete?' · complete':'');el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';el('meter').textContent=s.thrust?'Mass: '+(s.massReading??'—')+' kg · Force: '+(s.forceReading??'—')+' N':'Force: '+(s.forceReading??'—')+' N · Distance: '+s.distance.toFixed(1)+' m';
  el('zero').hidden=s.step!==0;el('attachment').hidden=!s.thrust||s.step>1;el('mass').hidden=!s.thrust||s.step!==1;el('fire').hidden=!s.thrust||s.step!==2;el('pull').hidden=s.thrust||s.step>1;el('force').hidden=s.thrust||s.step!==1;el('distance-group').hidden=s.thrust||s.step!==2;el('distance').value=s.distance;el('distance-value').textContent=s.distance.toFixed(1)+' m';el('record').hidden=s.step!==2;el('record').textContent=s.thrust?'Record resultant force':'Record distance';el('analyse').hidden=!s.complete;
 }
 function act(action,value){if(closed)return;el('feedback').textContent=run.act(action,value);refresh();}
 function close(){if(closed)return;closed=true;for(const mesh of view.parts.keys())unregister(mesh);view.dispose();hud.remove();onExit();}
 const actions={zero:['zero'],attach:['attach'],detach:['detach'],mass:['mass'],fire:['fire'],along:['pull','along'],sideways:['pull','sideways'],release:['pull','none'],force:['force'],record:['record'],reset:['reset']};
 for(const [id,args] of Object.entries(actions))el(id).onclick=()=>act(...args);
 el('distance').oninput=()=>act('distance',Number(el('distance').value));el('analyse').onclick=()=>{if(!run.state().complete)return;const evidence=run.evidence();close();onComplete(evidence);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,close,act(action){const s=run.state();if(action==='read')act(s.step===0?'zero':s.step===1?(s.thrust?'mass':'force'):'record');else if(action==='pullAlong')act('pull','along');else if(action==='distance')act('distance',Math.min(6,s.distance+.5));else if(action==='attach'&&s.attached)act('detach');else if(actions[action])act(...actions[action]);}};
}
