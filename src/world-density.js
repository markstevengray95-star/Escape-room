import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {createDensityRun} from './world-density-model.js';
export function densityApparatus(run){
 const group=new THREE.Group(),parts=new Map();
 const add=(geo,c,x,y,z,action,extra={})=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:c,roughness:.55,...extra}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);if(action)parts.set(m,action);return m;};
 const box=(w,h,d,c,x,y,z,a,e)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z,a,e);
 const cyl=(r,h,c,x,y,z,a,e)=>add(new THREE.CylinderGeometry(r,r,h,28),c,x,y,z,a,e);
 box(.70,.045,.46,0x415861,0,.023,0);
 box(.26,.09,.24,0x3e505b,-.19,.09,.045,'tare');
 box(.22,.022,.20,0xaabcc3,-.19,.15,.045,'balance');
 box(.06,.022,.05,0x86d8b8,-.27,.15,.165,'tare');
 box(.16,.025,.13,0x7c9399,0,.06,.18,'tray');
 const block=box(.065,.080,.065,0xb79b73,0,.12,.18,'sample');
 const displace=run.state().displacement;
 let water;
 if(displace){
  box(.23,.04,.23,0x657c86,.20,.07,-.035,'initial');
  const glass=cyl(.085,.43,0xc0e0e6,.20,.30,-.035,'initial',{transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide});glass.renderOrder=3;
  water=cyl(.076,1,0x4d9abb,.20,.11,-.035,undefined,{transparent:true,opacity:.58,depthWrite:false});water.renderOrder=2;
  const rim=add(new THREE.TorusGeometry(.085,.004,8,28),0xc0e0e6,.20,.515,-.035);rim.rotation.x=Math.PI/2;
  for(let i=0;i<=10;i++)box(i%2===0?.052:.027,.003,.003,0xcde2e3,.246,.105+i*.038,.043);
 }else{
  box(.24,.04,.22,0x58757e,.20,.07,-.035,'sensor');
  box(.02,.29,.20,0x597682,.29,.23,-.035,'sensor');
  box(.22,.025,.20,0x668793,.19,.38,-.035,'volume');
  box(.18,.008,.17,0x5cdbc0,.19,.105,-.035,'sensor',{emissive:0x367d72,emissiveIntensity:.5});
 }
 const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d'),tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const display=new THREE.Mesh(new THREE.PlaneGeometry(.57,.285),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));display.position.set(0,.68,-.17);group.add(display);parts.set(display,'read');
 box(.60,.31,.022,0x253d47,0,.68,-.185);
 let last='';
 const fmt=n=>Number(n.toFixed(2)).toString();
 function refresh(){const s=run.state(),key=JSON.stringify(s);if(key===last)return;last=key;
  const ySurface=.105+.38*s.waterReading/s.capacity;
  if(water){water.scale.y=Math.max(.001,ySurface-.105);water.position.y=(ySurface+.105)/2;}
  if(s.location==='balance')block.position.set(-.19,.20,.045);
  else if(s.location==='cylinder')block.position.set(.20,.56-(.56-Math.max(.15,ySurface-.055))*s.depth/100,-.035);
  else if(s.location==='sensor')block.position.set(.19,.15,-.035);
  else block.position.set(0,.12,.18);
  ctx.fillStyle='#122c36';ctx.fillRect(0,0,512,256);ctx.fillStyle='#d9ece8';ctx.font='bold 24px sans-serif';ctx.textAlign='center';ctx.fillText('MATERIAL ANALYSIS',256,35);
  ctx.font='18px sans-serif';ctx.fillText('BALANCE',128,77);ctx.fillText(displace?'CYLINDER':'VOLUME SENSOR',384,77);ctx.font='bold 34px monospace';ctx.fillStyle='#9be5cc';ctx.fillText(s.massReading===null?'— g':fmt(s.massReading)+' g',128,128);
  ctx.fillText(displace?(s.eye==='above'&&s.step===2?'PARALLAX':fmt(s.waterReading)):(s.calibratedReading===null?'—':fmt(s.calibratedReading)),384,128);ctx.font='20px sans-serif';ctx.fillText('cm³',384,157);ctx.fillStyle='#d9ece8';ctx.fillText(s.complete?'READINGS COMPLETE':displace?'Measure at eye level':'Calibrated volume',256,220);tex.needsUpdate=true;
 }
 refresh();return {group,parts,refresh,dispose(){group.removeFromParent();disposeAsset(group);}};
}
export function startWorldDensity(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit}){
 const run=createDensityRun(q);if(!run)return null;const view=densityApparatus(run);view.group.position.set(station.x,1.10,station.z);view.group.rotation.y=Math.atan2(player.x-station.x,player.z-station.z);scene.add(view.group);
 for(const [mesh,action] of view.parts)register(mesh,action);
 const hud=document.createElement('section');hud.id='world-density';hud.className='world-experiment';hud.setAttribute('aria-label','Density experiment controls');
 hud.innerHTML='<strong>DENSITY · LIVE APPARATUS</strong><p id="wd-step"></p><p id="wd-readings"></p><p id="wd-meter"></p><div id="wd-places" class="wm-exits"><button id="wd-balance">Place on balance</button><button id="wd-tray">Move to tray</button></div><button id="wd-tare">Zero empty balance</button><button id="wd-mass">Record mass</button><div id="wd-eye" class="wm-exits"><button id="wd-level">Eye level</button><button id="wd-above">Above meniscus</button></div><button id="wd-initial">Read initial volume</button><div id="wd-depth-group"><label for="wd-depth">Immersion depth</label><input id="wd-depth" type="range" min="0" max="100" step="5" value="0"><output id="wd-depth-value">0%</output></div><button id="wd-final">Record final volume</button><button id="wd-sensor">Place at volume sensor</button><button id="wd-volume">Record calibrated volume</button><button id="wd-reset">Reset investigation</button><button id="wd-analyse" class="primary">Analyse evidence</button><p id="wd-feedback" role="status"></p><div class="wm-exits"><button id="wd-guided">Guided alternative</button><button id="wd-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#wd-'+id);let closed=false;
 function refresh(){const s=run.state();view.refresh();el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total+(s.complete?' · complete':'');el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';const fmt=n=>Number(n.toFixed(2));el('meter').textContent='Balance: '+(s.massReading===null?'—':s.massReading+' g')+' · Volume: '+(s.displacement?(s.eye==='above'&&s.step===2?'parallax error':fmt(s.waterReading)+' cm³'):s.calibratedReading===null?'—':s.calibratedReading+' cm³');
  el('places').hidden=s.step>1;el('tare').hidden=s.step!==0;el('mass').hidden=s.step!==1;el('eye').hidden=!s.displacement||s.step!==2;el('initial').hidden=!s.displacement||s.step!==2;el('depth-group').hidden=!s.displacement||s.step!==3||s.complete;el('final').hidden=!s.displacement||s.step!==3||s.complete;el('sensor').hidden=s.displacement||s.step!==2;el('volume').hidden=s.displacement||s.step!==2;el('depth').value=s.depth;el('depth-value').textContent=s.depth+'%';el('analyse').hidden=!s.complete;el('level').setAttribute('aria-pressed',String(s.eye==='level'));el('above').setAttribute('aria-pressed',String(s.eye==='above'));
 }
 function act(action,value){if(closed)return;el('feedback').textContent=run.act(action,value);refresh();}
 function close(){if(closed)return;closed=true;for(const mesh of view.parts.keys())unregister(mesh);view.dispose();hud.remove();onExit();}
 const actions={balance:['move','balance'],tray:['move','tray'],tare:['tare'],mass:['mass'],level:['eye','level'],above:['eye','above'],initial:['initial'],final:['final'],sensor:['move','sensor'],volume:['volume'],reset:['reset']};
 for(const [id,args] of Object.entries(actions))el(id).onclick=()=>act(...args);
 el('depth').oninput=()=>act('depth',Number(el('depth').value));
 el('analyse').onclick=()=>{if(!run.state().complete)return;const evidence=run.evidence();close();onComplete(evidence);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,close,act(action){const s=run.state();if(action==='read')act(s.step===0?'tare':s.step===1?'mass':s.step===2?(s.displacement?'initial':'volume'):'final');else if(action==='sample'){if(s.step===3)act('depth',Math.min(100,s.depth+25));else if(s.step<=1)act('move',s.location==='balance'?'tray':'balance');else if(!s.displacement)act('move','sensor');}else if(action==='initial'&&s.step===3)act('depth',Math.min(100,s.depth+25));else if(actions[action])act(...actions[action]);}};
}
