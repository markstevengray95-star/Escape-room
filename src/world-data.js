import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {instrumentKit,finish} from './biology-visual-kit.js';
import {createDataRun} from './world-data-model.js';
export function dataApparatus(run){
 const group=new THREE.Group(),parts=new Map();const kit=instrumentKit(group,parts);
 const add=(geo,color,x,y,z,a,extra={})=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:.56,...extra}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);if(a)parts.set(m,a);return m;};
 const box=(w,h,d,c,x,y,z,a,e)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z,a,e);
 const cyl=(r,h,c,x,y,z,a,e)=>add(new THREE.CylinderGeometry(r,r,h,24),c,x,y,z,a,e);
 const initial=run.state();if(initial.velocity)kit.box(.64,.036,.48,0x9eacb3,0,.018,0,undefined,finish.steel);else box(.70,.06,.52,0x465e67,0,.03,0);
 let moving=null;
 if(initial.velocity){
  kit.box(.59,.026,.18,0x667a83,0,.065,.07,undefined,finish.steel);for(const z of [0,.14]){kit.box(.59,.020,.018,0xb2c3ca,0,.09,z,undefined,finish.steel);for(let i=0;i<7;i++)kit.box(.012,.008,.026,0x455963,-.27+i*.09,.102,z);}
  moving=new THREE.Group();group.add(moving);moving.position.set(-.22,.14,.07);const cart=kit.box(.08,.055,.11,0x9cb7ba,0,0,0,'advance',finish.ceramic);moving.add(cart);for(const x of [-.027,.027])for(const z of [-.05,.05]){const wheel=kit.cyl(.018,.014,0x2b393f,x,-.029,z,'advance',finish.rubber);wheel.rotation.x=Math.PI/2;moving.add(wheel);}for(const x of [-.20,.20]){kit.box(.016,.12,.025,0x485a61,x,.147,-.017,undefined,finish.plastic);kit.box(.016,.12,.025,0x485a61,x,.147,.157,undefined,finish.plastic);kit.box(.016,.016,.19,0x485a61,x,.21,.07,undefined,finish.plastic);}const ruler=kit.screen(.57,.045,0,.056,.205,undefined,{tilt:-Math.PI/2});const rc=ruler.ctx;rc.fillStyle='#e4dfce';rc.fillRect(0,0,512,256);rc.strokeStyle='#42565b';for(let i=0;i<=20;i++){rc.beginPath();rc.moveTo(12+i*24,20);rc.lineTo(12+i*24,i%5===0?160:90);rc.stroke();}ruler.texture.needsUpdate=true;
 }else if(initial.device==='Solar supply'){
  const panel=box(.29,.025,.22,0x3e5a82,0,.17,.02,'start');panel.rotation.x=-.27;
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){const cell=box(.063,.009,.057,0x5376a8,-.105+i*.07,.191,.02+(j-1)*.061,'start');cell.rotation.x=-.27;cell.position.y+=Math.sin(.27)*(j-1)*.061;}
  box(.06,.10,.07,0x81939c,0,.10,.02);
 }else if(initial.device==='Heater'){
  box(.28,.12,.20,0x6b8288,0,.13,.02,'start');for(let i=0;i<7;i++){const ring=add(new THREE.TorusGeometry(.036,.008,8,20),0xbd7758,-.10+i*.033,.23,.02,'start',{emissive:0xa64220,emissiveIntensity:0});ring.rotation.y=Math.PI/2;}
 }else{
  const motor=cyl(.074,.20,0x6e858e,0,.19,.02,'start');motor.rotation.z=Math.PI/2;
  moving=add(new THREE.TorusGeometry(.055,.012,8,24),0xb6c5cc,.12,.19,.02,'advance');moving.rotation.y=Math.PI/2;
  box(.22,.06,.17,0x576b74,0,.09,.02);
 }
 box(.09,.035,.07,0x86bda9,-.24,.12,.19,'start');box(.09,.035,.07,0x9ba9ac,-.11,.12,.19,'zero');box(.09,.035,.07,0xc8ab75,.24,.12,.19,'advance');
 const c=document.createElement('canvas');c.width=640;c.height=420;const ctx=c.getContext('2d'),tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const display=new THREE.Mesh(new THREE.PlaneGeometry(.65,.426),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));if(initial.velocity){display.scale.setScalar(.68);display.position.set(.055,.285,-.17);display.rotation.x=-.5;const back=kit.box(.465,.31,.025,0x45575c,.055,.28,-.185,undefined,finish.plastic);back.rotation.x=-.5;kit.box(.15,.11,.10,0x6c8188,.055,.10,-.19,undefined,finish.steel);}else{display.position.set(0,.66,-.21);box(.68,.45,.022,0x253d47,0,.66,-.225);}group.add(display);parts.set(display,'record');
 let last='';
 function refresh(){const s=run.state(),key=JSON.stringify(s);if(key===last)return;last=key;
  if(moving){if(s.velocity)moving.position.x=-.22+.44*(s.time/s.maxTime)**2;else moving.rotation.x=s.time*.8;}
  if(initial.device==='Heater')group.traverse(o=>{if(o.isMesh&&o.material.emissive?.getHex()===0xa64220)o.material.emissiveIntensity=s.running?.8:0;});
  ctx.fillStyle='#142a34';ctx.fillRect(0,0,640,420);ctx.fillStyle='#d8ece7';ctx.textAlign='center';ctx.font='bold 25px sans-serif';ctx.fillText(s.device.toUpperCase()+' · DATA LOGGER',320,34);
  const x0=88,y0=320,w=510,h=218,yMax=s.velocity?4+2*s.maxTime:(s.power||1)*s.maxTime;
  ctx.strokeStyle='#4b6a75';ctx.lineWidth=1;ctx.font='16px sans-serif';
  for(let j=0;j<=4;j++){const y=y0-j*h/4;ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x0+w,y);ctx.stroke();ctx.fillStyle='#c9dce1';ctx.textAlign='right';ctx.fillText(String(Math.round(yMax*j/4)),x0-8,y+5);}
  for(let j=0;j<=4;j++){const x=x0+j*w/4;ctx.beginPath();ctx.moveTo(x,y0);ctx.lineTo(x,y0-h);ctx.stroke();ctx.textAlign='center';ctx.fillText(String(s.maxTime*j/4),x,y0+24);}
  ctx.strokeStyle='#d2e4e5';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x0,y0-h);ctx.lineTo(x0,y0);ctx.lineTo(x0+w,y0);ctx.stroke();
  ctx.textAlign='center';ctx.fillText(s.velocity?'Velocity (m/s)':'Energy (J)',320,76);ctx.fillText('Time (s)',340,374);
  if(s.points.length){ctx.strokeStyle='#9ce5cf';ctx.lineWidth=4;ctx.beginPath();s.points.forEach(([t,v],i)=>{const x=x0+t/s.maxTime*w,y=y0-v/yMax*h;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});ctx.stroke();for(const [t,v] of s.points){ctx.fillStyle='#9ce5cf';ctx.beginPath();ctx.arc(x0+t/s.maxTime*w,y0-v/yMax*h,2.8,0,Math.PI*2);ctx.fill();}}
  ctx.font='bold 22px monospace';ctx.fillStyle='#9ce5cf';ctx.fillText('t = '+s.time+' s    '+(s.velocity?(s.value===null?'—':s.value)+' m/s':(s.power===null?'—':s.power)+' W'),320,404);tex.needsUpdate=true;
 }
 refresh();return {group,parts,refresh,dispose(){group.removeFromParent();disposeAsset(group);}};
}
export function startWorldData(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit}){
 const run=createDataRun(q);if(!run)return null;const view=dataApparatus(run);view.group.position.set(station.x,1.10,station.z);view.group.rotation.y=Math.atan2(player.x-station.x,player.z-station.z);scene.add(view.group);
 for(const [mesh,action] of view.parts)register(mesh,action);
 const hud=document.createElement('section');hud.id='world-data';hud.className='world-experiment';hud.setAttribute('aria-label','Data logger controls');
 hud.innerHTML='<strong id="wl-title"></strong><p id="wl-step"></p><p id="wl-readings"></p><p id="wl-meter"></p><button id="wl-zero">Reset recorder</button><button id="wl-start">Start device / recording</button><div id="wl-time-group"><label for="wl-time">Simulated elapsed time (s)</label><input id="wl-time" type="range" min="0" value="0" step="1"><output id="wl-time-value">0 s</output><button id="wl-advance">Advance 1 second</button></div><button id="wl-record">Record final reading</button><button id="wl-reset">Clear investigation</button><button id="wl-analyse" class="primary">Analyse evidence</button><p id="wl-feedback" role="status"></p><div class="wm-exits"><button id="wl-guided">Guided alternative</button><button id="wl-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#wl-'+id);let closed=false;
 function refresh(){const s=run.state();view.refresh();el('title').textContent=s.device.toUpperCase()+' · LIVE DATA';el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total+(s.complete?' · complete':'');el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';el('meter').textContent='Time: '+s.time+' s · '+(s.velocity?'Velocity: '+(s.value===null?'—':s.value+' m/s'):'Power: '+(s.power===null?'—':s.power+' W'));el('zero').hidden=s.step!==0;el('start').hidden=s.step!==1;el('time-group').hidden=s.step!==2;el('time').max=s.maxTime;el('time').value=s.time;el('time-value').textContent=s.time+' s (record at '+s.target+' s)';el('record').hidden=s.step!==2;el('analyse').hidden=!s.complete;}
 function act(action,value){if(closed)return;el('feedback').textContent=run.act(action,value);refresh();}
 function close(){if(closed)return;closed=true;for(const mesh of view.parts.keys())unregister(mesh);view.dispose();hud.remove();onExit();}
 for(const id of ['zero','start','record','reset'])el(id).onclick=()=>act(id);
 el('advance').onclick=()=>act('time',run.state().time+1);el('time').oninput=()=>act('time',Number(el('time').value));
 el('analyse').onclick=()=>{if(!run.state().complete)return;const evidence=run.evidence();close();onComplete(evidence);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,close,act(action){if(action==='advance')act('time',run.state().time+1);else act(action);}};
}
