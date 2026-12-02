import {apparatusSound} from './apparatus-audio.js';
import {mountPhysicsShell} from './physics-shell.js';
import {mountApparatus} from './apparatus-installation.js';
import {apparatusMotion} from './apparatus-motion.js';
import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {mountEngineeringShell} from './engineering-shell.js';
import {instrumentKit,finish} from './biology-visual-kit.js';
import {createMechanicsRun} from './world-mechanics-model.js';
function workTrackApparatus(run){
 const passive=[];
 const group=new THREE.Group(),parts=new Map(),{mesh,box,cyl,screen,label}=instrumentKit(group,parts);
 passive.push(box(.63,.036,.42,0x87735b,0,.018,0,undefined,{roughness:.96}));
 passive.push(box(.59,.025,.17,0x998e78,0,.052,.035,undefined,{roughness:.87}));
 for(const z of [-.055,.125]){passive.push(box(.60,.018,.018,0x758389,0,.075,z,undefined,finish.steel));for(let i=0;i<6;i++)passive.push(box(.012,.006,.024,0x4f5755,-.25+i*.10,.087,z));}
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
 }refresh();const shell=mountPhysicsShell(group,'work-force-track',passive);return {group,parts,refresh,dispose(){shell.close();group.removeFromParent();disposeAsset(group);}};
}
export function mechanicsApparatus(run){
 if(!run.state().thrust)return workTrackApparatus(run);
 const group=new THREE.Group(),parts=new Map(),{mesh,box,cyl,screen,label}=instrumentKit(group,parts);
 const shell=mountEngineeringShell(group,'thruster-test-frame');
 box(.20,.021,.20,0xb3c7ca,-.12,.164,.045,'attach',finish.steel);
 const cargo=box(.17,.145,.16,0x9ba8ae,.21,.143,.12,'attach',finish.steel);
 for(const x of [-.063,.063]){const band=box(.012,.15,.167,0x55656c,x,0,0);cargo.add(band);}
 const nozzle=mesh(new THREE.LatheGeometry([[.028,0],[.028,.035],[.058,.084],[.068,.11],[.060,.11],[.05,.083],[.02,.035],[.02,0]].map(([x,y])=>new THREE.Vector2(x,y)),32),0x9eacb0,.105,.405,-.045,'fire',finish.steel);nozzle.rotation.z=-Math.PI/2;
 const flame=mesh(new THREE.ConeGeometry(.047,.12,24),0xe6b45a,.265,.405,-.045,undefined,{emissive:0xe89338,emissiveIntensity:1.1,transparent:true,opacity:.68});flame.rotation.z=-Math.PI/2;
 box(.085,.032,.06,0x78baa4,-.23,.088,.19,'fire',finish.plastic);box(.06,.025,.055,0x879ca4,-.115,.09,.19,'zero',finish.plastic);box(.07,.025,.055,0xbda578,.24,.09,.19,'detach',finish.plastic);
 const m=screen(.17,.052,-.12,.107,.161,'mass'),f=screen(.21,.075,.06,.573,-.082,'record');
 label('LOAD CELL',.15,.023,-.12,.139,.161);label('RESULTANT FORCE',.21,.026,.06,.62,-.083);
 let last='',phase=0;function refresh(){const s=run.state(),key=JSON.stringify(s);if(key===last)return;last=key;cargo.position.set(s.attached?-.12:.21,s.attached?.247:.143,s.attached?.045:.12);flame.visible=s.fired;
  for(const [view,value] of [[m,s.massReading===null?'— kg':s.massReading+' kg'],[f,s.forceReading===null?'— N':s.forceReading+' N']]){const c=view.ctx;c.fillStyle='#20313d';c.fillRect(0,0,512,256);c.fillStyle='#b4e3de';c.font='bold 92px monospace';c.textAlign='center';c.fillText(value,256,160);view.texture.needsUpdate=true;}
 }refresh();return {group,parts,refresh,animate(dt,reduced){if(!flame.visible||reduced){flame.scale.set(1,1,1);return;}phase+=Math.max(0,dt)*22;flame.scale.set(1+.07*Math.sin(phase),1+.09*Math.sin(phase*1.7),1+.05*Math.cos(phase));},dispose(){shell.close();group.removeFromParent();disposeAsset(group);}};
}
export function startWorldMechanics(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit,reducedMotion=false,onSound=()=>{}}){
 const run=createMechanicsRun(q);if(!run)return null;const view=apparatusMotion(mechanicsApparatus(run),{reduced:reducedMotion});mountApparatus(view.group,station,player,scene);
 for(const [mesh,action] of view.parts)register(mesh,action);
 const hud=document.createElement('section');hud.id='world-mechanics';hud.className='world-experiment';hud.setAttribute('aria-label','Mechanics experiment controls');
 hud.innerHTML='<strong id="wk-title"></strong><p id="wk-step"></p><p id="wk-readings"></p><p id="wk-meter"></p><button id="wk-zero">Zero empty sensor</button><div id="wk-attachment" class="wm-exits"><button id="wk-attach">Attach cargo</button><button id="wk-detach">Detach cargo</button></div><button id="wk-mass">Record mass</button><button id="wk-fire">Run thruster test</button><div id="wk-pull" class="wm-exits"><button id="wk-along">Pull along track</button><button id="wk-sideways">Pull sideways</button><button id="wk-release">Release load</button></div><button id="wk-force">Record force</button><div id="wk-distance-group"><label for="wk-distance">Distance along track (m)</label><input id="wk-distance" type="range" min="0" max="6" step="0.1" value="0"><output id="wk-distance-value">0.0 m</output></div><button id="wk-record">Record reading</button><button id="wk-reset">Reset investigation</button><button id="wk-analyse" class="primary">Analyse evidence</button><p id="wk-feedback" role="status"></p><div class="wm-exits"><button id="wk-guided">Guided alternative</button><button id="wk-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#wk-'+id);let closed=false;
 function refresh(){const s=run.state();view.refresh();el('title').textContent=s.thrust?'THRUSTER · LIVE APPARATUS':'WORK DONE · LIVE APPARATUS';el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total+(s.complete?' · complete':'');el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';el('meter').textContent=s.thrust?'Mass: '+(s.massReading??'—')+' kg · Force: '+(s.forceReading??'—')+' N':'Force: '+(s.forceReading??'—')+' N · Distance: '+s.distance.toFixed(1)+' m';
  el('zero').hidden=s.step!==0;el('attachment').hidden=!s.thrust||s.step>1;el('mass').hidden=!s.thrust||s.step!==1;el('fire').hidden=!s.thrust||s.step!==2;el('pull').hidden=s.thrust||s.step>1;el('force').hidden=s.thrust||s.step!==1;el('distance-group').hidden=s.thrust||s.step!==2;el('distance').value=s.distance;el('distance-value').textContent=s.distance.toFixed(1)+' m';el('record').hidden=s.step!==2;el('record').textContent=s.thrust?'Record resultant force':'Record distance';el('analyse').hidden=!s.complete;
 }
 function act(action,value){if(closed)return;const before=run.state();el('feedback').textContent=run.act(action,value);refresh();onSound(apparatusSound(q,action,before,run.state()));}
 function close(){if(closed)return;closed=true;onSound({cue:null,loop:null});for(const mesh of view.parts.keys())unregister(mesh);view.dispose();hud.remove();onExit();}
 const actions={zero:['zero'],attach:['attach'],detach:['detach'],mass:['mass'],fire:['fire'],along:['pull','along'],sideways:['pull','sideways'],release:['pull','none'],force:['force'],record:['record'],reset:['reset']};
 for(const [id,args] of Object.entries(actions))el(id).onclick=()=>act(...args);
 el('distance').oninput=()=>act('distance',Number(el('distance').value));el('analyse').onclick=()=>{if(!run.state().complete)return;const evidence=run.evidence();close();onComplete(evidence);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,group:view.group,parts:view.parts,close,tick:view.tick,act(action){const s=run.state();if(action==='read')act(s.step===0?'zero':s.step===1?(s.thrust?'mass':'force'):'record');else if(action==='pullAlong')act('pull','along');else if(action==='distance')act('distance',Math.min(6,s.distance+.5));else if(action==='attach'&&s.attached)act('detach');else if(actions[action])act(...actions[action]);}};
}
