import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {createElectricalRun} from './world-electrical-model.js';
export function electricalApparatus(run){
 const group=new THREE.Group(),parts=new Map();
 const add=(geo,c,x,y,z,a,extra={})=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:c,roughness:.56,...extra}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);if(a)parts.set(m,a);return m;};
 const box=(w,h,d,c,x,y,z,a,e)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z,a,e);
 const cylinder=(r,h,c,x,y,z,a,e)=>add(new THREE.CylinderGeometry(r,r,h,20),c,x,y,z,a,e);
 const wire=(coords,color=0xc8a15e)=>{const curve=new THREE.CatmullRomCurve3(coords.map(p=>new THREE.Vector3(...p)));return add(new THREE.TubeGeometry(curve,24,.009,6,false),color,0,0,0);};
 const magnet=run.state().magnet;
 box(.70,.06,.52,0x3d555e,0,.03,0);
 const switchBase=box(.14,.045,.10,0x48636d,-.24,.105,.17,magnet?'fix':'isolate');
 const lever=box(.095,.02,.026,0xc3ae79,-.24,.16,.17,magnet?'fix':'isolate');
 const led=cylinder(.019,.013,0x7f936e,-.24,.14,-.16,undefined,{emissive:0x5f906a,emissiveIntensity:0});
 let clips=[],seriesWires=[],parallelWires=[],coil=[],knob=null,resistors=[];
 if(magnet){
  const core=cylinder(.047,.40,0x88999e,0,.39,-.04,'fix');core.rotation.z=Math.PI/2;
  for(let i=0;i<11;i++){const t=add(new THREE.TorusGeometry(.065,.008,8,24),0xc08046,-.155+i*.031,.39,-.04,'fix');t.rotation.y=Math.PI/2;coil.push(t);}
  box(.39,.04,.22,0x677b82,0,.09,-.04);
  for(let i=0;i<10;i++){const clip=add(new THREE.TorusGeometry(.018,.003,6,14),0xc4d5d9,0,0,0);clip.scale.set(.65,1.35,1);clips.push(clip);}
  knob=cylinder(.052,.04,0xd0a56c,.25,.13,.16,'current');box(.009,.012,.038,0x253a42,.25,.157,.16);
  wire([[-.18,.39,-.04],[-.29,.33,-.09],[-.29,.11,-.10],[-.24,.11,-.16]]);
  wire([[.18,.39,-.04],[.29,.32,-.09],[.29,.10,.10],[.25,.12,.16]],0xa66c51);
 }else{
  for(let i=0;i<2;i++){const x=i===0?-.13:.13;
   const r=cylinder(.037,.16,0xd5bf88,x,.19,-.04,'label'+(i+1));r.rotation.z=Math.PI/2;resistors.push(r);
   for(const [dx,color] of [[-.045,0x367c50],[-.015,0x303438],[.015,0x303438],[.045,0xc3a249]]){const ring=add(new THREE.TorusGeometry(.037,.005,6,20),color,x+dx,.19,-.04,'label'+(i+1));ring.rotation.y=Math.PI/2;}
   for(const side of [-1,1])cylinder(.016,.027,0xd5bf81,x+side*.11,.15,-.04,'series');
  }
  seriesWires=[wire([[-.24,.16,-.04],[-.29,.13,.07],[-.24,.13,.17]]),wire([[-.02,.19,-.04],[.02,.19,-.04]]),wire([[.24,.19,-.04],[.29,.13,.17],[-.18,.13,.17]])];
  parallelWires=[wire([[-.24,.19,-.04],[-.24,.19,-.14],[.02,.19,-.14],[.02,.19,-.04]],0xb87152),wire([[-.02,.19,-.04],[-.02,.21,.08],[.24,.21,.08],[.24,.19,-.04]],0xb87152)];
  box(.11,.035,.08,0x6c9c93,.25,.105,.18,'series');box(.11,.035,.08,0xb78666,.09,.105,.18,'parallel');
 }
 const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d'),tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const display=new THREE.Mesh(new THREE.PlaneGeometry(.57,.285),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));display.position.set(0,.67,-.21);group.add(display);parts.set(display,'record');box(.60,.31,.022,0x253d47,0,.67,-.225);
 let last='';
 function refresh(){const s=run.state(),key=JSON.stringify(s);if(key===last)return;last=key;
  lever.rotation.x=s.isolated||magnet&&!s.fixed?-.5:0;led.material.emissiveIntensity=magnet?s.current*.5:0;
  if(magnet){knob.rotation.y=s.current/3*4.7;clips.forEach((p,i)=>{if(i<s.clips){p.position.set(-.15+i*.032,.29,-.04);p.rotation.set(0,0,.15);}else{p.position.set(-.15+(i%5)*.07,.13,.02+Math.floor(i/5)*.07);p.rotation.x=Math.PI/2;}});}
  else{seriesWires.forEach(w=>w.visible=s.topology==='series');parallelWires.forEach(w=>w.visible=s.topology==='parallel');}
  ctx.fillStyle='#142a34';ctx.fillRect(0,0,512,256);ctx.fillStyle='#d8ece7';ctx.font='bold 24px sans-serif';ctx.textAlign='center';ctx.fillText(magnet?'ELECTROMAGNET TEST':'RESISTOR TEST BOARD',256,36);
  ctx.font='bold 34px monospace';ctx.fillStyle='#9ce5cf';ctx.fillText(magnet?s.current.toFixed(1)+' A':s.isolated?'SUPPLY OFF':'ISOLATE SUPPLY',256,96);
  ctx.font='22px sans-serif';ctx.fillText(magnet?s.clips+' paperclips lifted':s.topology==='series'?'SERIES LOOP':s.topology==='parallel'?'PARALLEL BRANCHES':'NO CONNECTIONS',256,142);
  ctx.font='20px sans-serif';ctx.fillStyle='#d8ece7';ctx.fillText(magnet?s.fixed?'Coil and core fixed':'Control variables not set':'R1: '+(s.labels.includes(1)?'5 Ω':'—')+'     R2: '+(s.labels.includes(2)?'5 Ω':'—'),256,185);ctx.fillText(s.complete?'READINGS COMPLETE':'SIMULATED APPARATUS',256,224);tex.needsUpdate=true;
 }
 refresh();return {group,parts,refresh,dispose(){group.removeFromParent();disposeAsset(group);}};
}
export function startWorldElectrical(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit}){
 const run=createElectricalRun(q);if(!run)return null;const view=electricalApparatus(run);view.group.position.set(station.x,1.10,station.z);view.group.rotation.y=Math.atan2(player.x-station.x,player.z-station.z);scene.add(view.group);
 for(const [mesh,action] of view.parts)register(mesh,action);
 const hud=document.createElement('section');hud.id='world-electrical';hud.className='world-experiment';hud.setAttribute('aria-label','Electrical experiment controls');
 hud.innerHTML='<strong id="we-title"></strong><p id="we-step"></p><p id="we-readings"></p><p id="we-meter"></p><button id="we-fix">Fix coil and iron core</button><button id="we-change">Change coil or core</button><div id="we-current-group"><label for="we-current">Current (A)</label><input id="we-current" type="range" min="0" max="3" step="0.1" value="0"><output id="we-current-value">0.0 A</output></div><button id="we-isolate">Open supply switch</button><div id="we-connections" class="wm-exits"><button id="we-series">Connect end to end</button><button id="we-parallel">Connect in parallel</button></div><div id="we-labels" class="wm-exits"><button id="we-label1">Inspect resistor 1</button><button id="we-label2">Inspect resistor 2</button></div><button id="we-record">Record reading</button><button id="we-reset">Reset investigation</button><button id="we-analyse" class="primary">Analyse evidence</button><p id="we-feedback" role="status"></p><div class="wm-exits"><button id="we-guided">Guided alternative</button><button id="we-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#we-'+id);let closed=false;
 function refresh(){const s=run.state();view.refresh();el('title').textContent=s.magnet?'ELECTROMAGNET · LIVE APPARATUS':'SERIES CIRCUIT · LIVE APPARATUS';el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total+(s.complete?' · complete':'');el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';el('meter').textContent=s.magnet?s.current.toFixed(1)+' A · '+s.clips+' paperclips':(s.isolated?'Supply open':'Isolate supply')+' · '+s.topology;el('fix').hidden=!s.magnet||s.step!==0;el('change').hidden=!s.magnet||s.step===0||s.complete;el('current-group').hidden=!s.magnet||s.step===0||s.complete;el('current').value=s.current;el('current-value').textContent=s.current.toFixed(1)+' A';el('isolate').hidden=s.magnet||s.step!==0;el('connections').hidden=s.magnet||s.step!==1;el('labels').hidden=s.magnet||s.step!==2;el('record').hidden=s.step===0||s.complete;el('record').textContent=s.magnet?'Record paperclip count':s.step===1?'Record circuit arrangement':'Record both resistance readings';el('analyse').hidden=!s.complete;el('series').setAttribute('aria-pressed',String(s.topology==='series'));el('parallel').setAttribute('aria-pressed',String(s.topology==='parallel'));for(const n of [1,2])el('label'+n).textContent=s.labels.includes(n)?'Resistor '+n+': 5 Ω':'Inspect resistor '+n;}
 function act(action,value){if(closed)return;el('feedback').textContent=run.act(action,value);refresh();}
 function close(){if(closed)return;closed=true;for(const mesh of view.parts.keys())unregister(mesh);view.dispose();hud.remove();onExit();}
 const actions={fix:['fix'],change:['change'],isolate:['isolate'],series:['connect','series'],parallel:['connect','parallel'],label1:['label',1],label2:['label',2],record:['record'],reset:['reset']};
 for(const [id,args] of Object.entries(actions))el(id).onclick=()=>act(...args);
 el('current').oninput=()=>act('current',Number(el('current').value));el('analyse').onclick=()=>{if(!run.state().complete)return;const evidence=run.evidence();close();onComplete(evidence);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,close,act(action){const s=run.state();if(action==='current')act('current',s.current>=3?0:s.current+.5);else if(actions[action])act(...actions[action]);}};
}
