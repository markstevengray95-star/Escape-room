import {apparatusSound} from './apparatus-audio.js';
import {mountPhysicsShell} from './physics-shell.js';
import {mountApparatus} from './apparatus-installation.js';
import {apparatusMotion} from './apparatus-motion.js';
import {instrumentMaterial} from './instrument-materials.js';
import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {instrumentKit,finish} from './biology-visual-kit.js';
import {createDensityRun} from './world-density-model.js';
export function densityApparatus(run,theme='lab'){
 const group=new THREE.Group(),parts=new Map();const kit=instrumentKit(group,parts);const passive=[];const stone=theme==='tomb',ice=theme==='climate',marine=theme==='ocean';
 const add=(geo,c,x,y,z,action,extra={})=>{const m=new THREE.Mesh(geo,instrumentMaterial(c,extra));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);if(action)parts.set(m,action);return m;};
 const box=(w,h,d,c,x,y,z,a,e)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z,a,e);
 const cyl=(r,h,c,x,y,z,a,e)=>add(new THREE.CylinderGeometry(r,r,h,28),c,x,y,z,a,e);
 passive.push(kit.box(.63,.038,.48,stone?0x948268:ice?0xc2d2d6:marine?0x6f919a:0xb7c5c4,0,.019,0,undefined,finish.ceramic));
 kit.box(.24,.09,.24,stone?0x9b9989:0xd3d9d4,-.19,.09,.045,'tare',finish.ceramic);
 kit.box(.21,.022,.20,0xaabcc3,-.19,.15,.045,'balance',finish.steel);
 box(.06,.022,.05,0x86d8b8,-.27,.15,.165,'tare');
 box(.16,.025,.13,0x7c9399,0,.06,.18,'tray');
 const block=kit.box(.065,.080,.065,ice?0xb6e0eb:stone?0xb59b76:marine?0x9d9078:0x859297,0,.12,.18,'sample',ice?{...finish.glass,opacity:.76}:stone||marine?{roughness:.92}:finish.steel);
 const displace=run.state().displacement;
 let water,meniscus;
 if(displace){
  box(.23,.04,.23,0x657c86,.20,.07,-.035,'initial');
  const profile=[[0,0],[.081,0],[.085,.005],[.085,.43],[.081,.43],[.081,.006],[0,.006]].map(([x,y])=>new THREE.Vector2(x,y));const glass=add(new THREE.LatheGeometry(profile,36),0xc0e0e6,.20,.085,-.035,'initial',finish.glass);glass.renderOrder=3;
  water=cyl(.076,1,0x4d9abb,.20,.11,-.035,undefined,{transparent:true,opacity:.58,depthWrite:false});water.renderOrder=2;
  meniscus=kit.ring(.075,.0015,0x80bfd4,.20,.11,-.035,undefined,{transparent:true,opacity:.7,depthWrite:false,roughness:.15});meniscus.renderOrder=3;
  const rim=add(new THREE.TorusGeometry(.085,.004,8,28),0xc0e0e6,.20,.515,-.035);rim.rotation.x=Math.PI/2;
  for(let i=0;i<=10;i++)box(i%2===0?.052:.027,.002,.003,0x50636a,.232,.105+i*.038,.049);const scale=kit.screen(.065,.38,.30,.295,.05,'initial');const sc=scale.ctx;sc.fillStyle='#dedfd1';sc.fillRect(0,0,512,256);sc.fillStyle='#35494b';sc.font='24px sans-serif';sc.textAlign='center';for(let i=0;i<=10;i++)sc.fillText(String(run.state().capacity*i/10),256,245-i*23);scale.texture.needsUpdate=true;
 }else{
  box(.24,.04,.22,0x58757e,.20,.07,-.035,'sensor');
  box(.02,.29,.20,0x597682,.29,.23,-.035,'sensor');
  box(.22,.025,.20,0x668793,.19,.38,-.035,'volume');
  box(.18,.008,.17,0x5cdbc0,.19,.105,-.035,'sensor',{emissive:0x367d72,emissiveIntensity:.5});
 }
 kit.box(.20,.046,.034,0x384e54,-.19,.105,.177,'read',finish.plastic);const mass=kit.screen(.174,.039,-.19,.106,.195,'read');const volume=kit.screen(.23,.075,.15,.068,.185,'read',{tilt:-Math.PI/2});
 let last='';
 const fmt=n=>Number(n.toFixed(2)).toString();
 function refresh(){const s=run.state(),key=JSON.stringify(s);if(key===last)return;last=key;
  const ySurface=.105+.38*s.waterReading/s.capacity;
  if(water){water.scale.y=Math.max(.001,ySurface-.105);water.position.y=(ySurface+.105)/2;if(meniscus)meniscus.position.y=ySurface;}
  if(s.location==='balance')block.position.set(-.19,.20,.045);
  else if(s.location==='cylinder')block.position.set(.20,.56-(.56-Math.max(.15,ySurface-.055))*s.depth/100,-.035);
  else if(s.location==='sensor')block.position.set(.19,.15,-.035);
  else block.position.set(0,.12,.18);
  const ctx=mass.ctx;ctx.fillStyle='#b7c7aa';ctx.fillRect(0,0,512,256);ctx.fillStyle='#25372d';ctx.font='bold 100px monospace';ctx.textAlign='center';ctx.fillText(s.massReading===null?'— g':fmt(s.massReading)+' g',256,164);mass.texture.needsUpdate=true;
  const c=volume.ctx;c.fillStyle='#e7e5d7';c.fillRect(0,0,512,256);c.fillStyle='#32494c';c.textAlign='center';c.font='bold 37px sans-serif';c.fillText(displace?'MENISCUS READING':'CALIBRATED VOLUME',256,61);c.font='bold 58px monospace';c.fillText(displace?(s.eye==='above'&&s.step===2?'PARALLAX':fmt(s.waterReading)+' cm³'):(s.calibratedReading===null?'— cm³':fmt(s.calibratedReading)+' cm³'),256,149);c.font='30px sans-serif';c.fillText(displace?'Read at eye level':'Place sample in scanner',256,220);volume.texture.needsUpdate=true;
 }
 refresh();const shell=mountPhysicsShell(group,stone?'density-stone-base':ice?'density-polar-base':marine?'density-marine-base':'density-lab-base',passive);return {group,parts,refresh,dispose(){shell.close();group.removeFromParent();disposeAsset(group);}};
}
export function startWorldDensity(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit,reducedMotion=false,onSound=()=>{}}){
 const run=createDensityRun(q);if(!run)return null;const view=apparatusMotion(densityApparatus(run,q.id.split('-')[1]),{reduced:reducedMotion});mountApparatus(view.group,station,player,scene);
 for(const [mesh,action] of view.parts)register(mesh,action);
 const hud=document.createElement('section');hud.id='world-density';hud.className='world-experiment';hud.setAttribute('aria-label','Density experiment controls');
 hud.innerHTML='<strong>DENSITY · LIVE APPARATUS</strong><p id="wd-step"></p><p id="wd-readings"></p><p id="wd-meter"></p><div id="wd-places" class="wm-exits"><button id="wd-balance">Place on balance</button><button id="wd-tray">Move to tray</button></div><button id="wd-tare">Zero empty balance</button><button id="wd-mass">Record mass</button><div id="wd-eye" class="wm-exits"><button id="wd-level">Eye level</button><button id="wd-above">Above meniscus</button></div><button id="wd-initial">Read initial volume</button><div id="wd-depth-group"><label for="wd-depth">Immersion depth</label><input id="wd-depth" type="range" min="0" max="100" step="5" value="0"><output id="wd-depth-value">0%</output></div><button id="wd-final">Record final volume</button><button id="wd-sensor">Place at volume sensor</button><button id="wd-volume">Record calibrated volume</button><button id="wd-reset">Reset investigation</button><button id="wd-analyse" class="primary">Analyse evidence</button><p id="wd-feedback" role="status"></p><div class="wm-exits"><button id="wd-guided">Guided alternative</button><button id="wd-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#wd-'+id);let closed=false;
 function refresh(){const s=run.state();view.refresh();el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total+(s.complete?' · complete':'');el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';const fmt=n=>Number(n.toFixed(2));el('meter').textContent='Balance: '+(s.massReading===null?'—':s.massReading+' g')+' · Volume: '+(s.displacement?(s.eye==='above'&&s.step===2?'parallax error':fmt(s.waterReading)+' cm³'):s.calibratedReading===null?'—':s.calibratedReading+' cm³');
  el('places').hidden=s.step>1;el('tare').hidden=s.step!==0;el('mass').hidden=s.step!==1;el('eye').hidden=!s.displacement||s.step!==2;el('initial').hidden=!s.displacement||s.step!==2;el('depth-group').hidden=!s.displacement||s.step!==3||s.complete;el('final').hidden=!s.displacement||s.step!==3||s.complete;el('sensor').hidden=s.displacement||s.step!==2;el('volume').hidden=s.displacement||s.step!==2;el('depth').value=s.depth;el('depth-value').textContent=s.depth+'%';el('analyse').hidden=!s.complete;el('level').setAttribute('aria-pressed',String(s.eye==='level'));el('above').setAttribute('aria-pressed',String(s.eye==='above'));
 }
 function act(action,value){if(closed)return;const before=run.state();el('feedback').textContent=run.act(action,value);refresh();onSound(apparatusSound(q,action,before,run.state()));}
 function close(){if(closed)return;closed=true;onSound({cue:null,loop:null});for(const mesh of view.parts.keys())unregister(mesh);view.dispose();hud.remove();onExit();}
 const actions={balance:['move','balance'],tray:['move','tray'],tare:['tare'],mass:['mass'],level:['eye','level'],above:['eye','above'],initial:['initial'],final:['final'],sensor:['move','sensor'],volume:['volume'],reset:['reset']};
 for(const [id,args] of Object.entries(actions))el(id).onclick=()=>act(...args);
 el('depth').oninput=()=>act('depth',Number(el('depth').value));
 el('analyse').onclick=()=>{if(!run.state().complete)return;const evidence=run.evidence();close();onComplete(evidence);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,group:view.group,parts:view.parts,close,tick:view.tick,act(action){const s=run.state();if(action==='read')act(s.step===0?'tare':s.step===1?'mass':s.step===2?(s.displacement?'initial':'volume'):'final');else if(action==='sample'){if(s.step===3)act('depth',Math.min(100,s.depth+25));else if(s.step<=1)act('move',s.location==='balance'?'tray':'balance');else if(!s.displacement)act('move','sensor');}else if(action==='initial'&&s.step===3)act('depth',Math.min(100,s.depth+25));else if(actions[action])act(...actions[action]);}};
}
