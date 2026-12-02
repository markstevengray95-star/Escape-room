import {apparatusSound} from './apparatus-audio.js';
import {mountPhysicsShell} from './physics-shell.js';
import {mountApparatus} from './apparatus-installation.js';
import {apparatusMotion} from './apparatus-motion.js';
import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {instrumentKit,finish} from './biology-visual-kit.js';
import {createElectricalRun} from './world-electrical-model.js';
export function electricalApparatus(run){
 const group=new THREE.Group(),parts=new Map(),{mesh:add,box,cyl:cylinder,ring,screen,label}=instrumentKit(group,parts);
 const wire=(coords,color=0xb94c43,r=.006,action)=>{const curve=new THREE.CatmullRomCurve3(coords.map(p=>new THREE.Vector3(...p)));return add(new THREE.TubeGeometry(curve,32,r,8,false),color,0,0,0,action,finish.rubber);};
 const magnet=run.state().magnet,passive=[];
 let clips=[],seriesWires=[],parallelWires=[],knob,lever,led,readout,counter;
 if(magnet){
  // Exposed lifting gantry: steel uprights, wound copper, suspended load and bench PSU.
  passive.push(box(.61,.036,.49,0x64737b,0,.018,0,undefined,finish.steel));
  for(const x of [-.27,.09]){passive.push(box(.11,.025,.17,0x43545d,x,.048,-.075,undefined,finish.steel));passive.push(box(.029,.46,.038,0x9eafb5,x,.29,-.075,undefined,finish.steel));for(const z of [-.13,-.02])passive.push(cylinder(.009,.009,0x40515a,x,.065,z,undefined,finish.steel));}
  passive.push(box(.40,.038,.07,0x768d96,-.09,.525,-.075,undefined,finish.steel));
  const core=cylinder(.031,.34,0x7d8588,-.09,.407,-.04,'fix',finish.steel);core.rotation.z=Math.PI/2;
  for(const x of [-.22,.04]){const f=cylinder(.057,.018,0x454b49,x,.407,-.04,'fix',finish.plastic);f.rotation.z=Math.PI/2;}
  const turns=22,pts=[];for(let i=0;i<=turns*12;i++){const a=i/12*Math.PI*2;pts.push(new THREE.Vector3(-.216+.252*i/(turns*12),.407+.042*Math.cos(a),-.04+.042*Math.sin(a)));}
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),turns*12,.004,6,false),0xb87546,0,0,0,'fix',{metalness:.83,roughness:.31});
  passive.push(box(.35,.019,.22,0x91a1a3,-.095,.052,.05,undefined,finish.steel));
  // Each clip is a single bent wire, not a solid torus.
  const outline=[[-.013,-.020],[-.013,.015],[-.010,.022],[.008,.022],[.013,.014],[.013,-.015],[.009,-.022],[-.005,-.022],[-.008,-.015],[-.008,.011],[.005,.011],[.005,-.013]];
  for(let i=0;i<10;i++){const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outline.map(([x,y])=>new THREE.Vector3(x,y,0))),32,.0017,6,false);clips.push(add(g,0xc3d0d1,0,0,0,undefined,finish.steel));}
  box(.19,.19,.20,0xd0d5d1,.205,.138,-.085,'fix',finish.ceramic);
  passive.push(box(.17,.15,.009,0x38474b,.205,.145,.019,undefined,finish.plastic));
  readout=screen(.145,.072,.205,.183,.026,'record');label('CURRENT / A',.14,.023,.205,.235,.026);
  knob=cylinder(.029,.025,0x2c373a,.225,.093,.035,'current',finish.rubber);knob.rotation.x=Math.PI/2;
  led=cylinder(.008,.013,0x68ad7b,.155,.085,.034,undefined,{emissive:0x65b86e,emissiveIntensity:0});led.rotation.x=Math.PI/2;
  wire([[-.23,.407,-.04],[-.29,.37,-.16],[-.28,.10,-.20],[.14,.07,-.15]],0x2d373a);
  wire([[.06,.407,-.04],[.13,.36,-.15],[.26,.27,-.15],[.26,.09,.02]],0xa84139);
  counter=screen(.28,.073,-.092,.063,.213,'record',{tilt:-Math.PI/2});
 }else{
  // Low circuit board with binding posts, wire leads, printed values and knife switch.
  passive.push(box(.63,.045,.49,0xb6a781,0,.025,0,undefined,finish.ceramic));
  passive.push(box(.58,.024,.33,0x36584c,0,.060,-.06,undefined,finish.plastic));
  box(.14,.028,.11,0x2e3d41,-.23,.08,.16,'isolate',finish.plastic);
  lever=box(.083,.012,.021,0xc2a364,-.23,.12,.16,'isolate',finish.steel);
  for(const x of [-.275,-.185])cylinder(.014,.036,0xc9b077,x,.104,.16,'isolate',finish.steel);
  led=cylinder(.009,.012,0x738f7a,-.23,.112,.098,undefined,{emissive:0x65b86e,emissiveIntensity:0});
  for(let i=0;i<2;i++){const x=i===0?-.13:.13,z=-.06,a='label'+(i+1);const r=cylinder(.025,.12,0xd9c5a4,x,.119,z,a,finish.ceramic);r.rotation.z=Math.PI/2;
   for(const [dx,col] of [[-.038,0x367c50],[-.013,0x303438],[.013,0x303438],[.039,0xc3a249]]){const t=ring(.025,.003,col,x+dx,.119,z,a);t.rotation.set(0,Math.PI/2,0);}
   for(const side of [-1,1]){const t=cylinder(.0035,.048,0xb3bec0,x+side*.083,.119,z,a,finish.steel);t.rotation.z=Math.PI/2;cylinder(.017,.027,side===1?0xb54c43:0x2c373b,x+side*.105,.094,z,'series',finish.plastic);ring(.009,.002,0xc6cbd0,x+side*.105,.11,z,'series',finish.steel);}
   label('R'+(i+1)+'  ·  5 Ω',.16,.045,x,.075,.04,-Math.PI/2);
  }
  seriesWires=[wire([[-.235,.11,-.06],[-.30,.14,.025],[-.275,.125,.16]],0x2c373b),wire([[-.025,.12,-.06],[0,.16,-.10],[.025,.12,-.06]],0xb54b43),wire([[.235,.12,-.06],[.29,.15,.12],[.10,.13,.20],[-.185,.125,.16]],0xb54b43)];
  parallelWires=[wire([[-.235,.12,-.06],[-.235,.14,-.17],[.025,.14,-.17],[.025,.12,-.06]],0x2c373b),wire([[-.025,.12,-.06],[-.025,.15,.06],[.235,.15,.06],[.235,.12,-.06]],0xb54b43)];
  box(.105,.024,.07,0x6c9c93,.23,.077,.17,'series',finish.plastic);box(.105,.024,.07,0xb78666,.095,.077,.17,'parallel',finish.plastic);
  label('SERIES',.09,.039,.23,.091,.17,-Math.PI/2);label('PARALLEL',.09,.039,.095,.091,.17,-Math.PI/2);
  readout=screen(.28,.085,0,.083,-.188,'record',{tilt:-Math.PI/2});
 }
 let last='';
 function refresh(){const s=run.state(),key=JSON.stringify(s);if(key===last)return;last=key;
  const ctx=readout.ctx;ctx.textAlign='center';
  if(magnet){
   knob.rotation.y=s.current/3*4.7;led.material.emissiveIntensity=s.current*.5;
   clips.forEach((p,i)=>{if(i<s.clips){p.position.set(-.224+i*.029,.353,-.04);p.rotation.set(0,0,.15);}else{p.position.set(-.23+(i%5)*.065,.07,.015+Math.floor(i/5)*.076);p.rotation.set(Math.PI/2,0,0);}});
   ctx.fillStyle='#1d3031';ctx.fillRect(0,0,512,256);ctx.fillStyle='#9fe5bd';ctx.font='bold 106px monospace';ctx.fillText(s.current.toFixed(1)+' A',256,164);
   const c=counter.ctx;c.fillStyle='#e4e4d8';c.fillRect(0,0,512,256);c.fillStyle='#293d3f';c.textAlign='center';c.font='bold 48px sans-serif';c.fillText(s.clips+' PAPERCLIPS LIFTED',256,100);c.font='30px sans-serif';c.fillText(s.fixed?'Coil and core fixed':'Set control variables',256,185);counter.texture.needsUpdate=true;
  }else{
   lever.rotation.x=s.isolated?-.55:0;seriesWires.forEach(w=>w.visible=s.topology==='series');parallelWires.forEach(w=>w.visible=s.topology==='parallel');
   ctx.fillStyle='#e6e2cd';ctx.fillRect(0,0,512,256);ctx.fillStyle='#344847';ctx.font='bold 38px sans-serif';ctx.fillText(s.isolated?'SUPPLY ISOLATED':'ISOLATE SUPPLY',256,61);ctx.font='34px sans-serif';ctx.fillText(s.topology==='series'?'SERIES LOOP':s.topology==='parallel'?'PARALLEL BRANCHES':'CONNECT COMPONENTS',256,132);ctx.fillText('R₁ '+(s.labels.includes(1)?'5 Ω':'—')+'     R₂ '+(s.labels.includes(2)?'5 Ω':'—'),256,207);
  }readout.texture.needsUpdate=true;
 }
 refresh();const shell=mountPhysicsShell(group,magnet?'electromagnet-gantry':'series-circuit-board',passive);return {group,parts,refresh,dispose(){shell.close();group.removeFromParent();disposeAsset(group);}};
}
export function startWorldElectrical(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit,reducedMotion=false,onSound=()=>{}}){
 const run=createElectricalRun(q);if(!run)return null;const view=apparatusMotion(electricalApparatus(run),{reduced:reducedMotion});mountApparatus(view.group,station,player,scene);
 for(const [mesh,action] of view.parts)register(mesh,action);
 const hud=document.createElement('section');hud.id='world-electrical';hud.className='world-experiment';hud.setAttribute('aria-label','Electrical experiment controls');
 hud.innerHTML='<strong id="we-title"></strong><p id="we-step"></p><p id="we-readings"></p><p id="we-meter"></p><button id="we-fix">Fix coil and iron core</button><button id="we-change">Change coil or core</button><div id="we-current-group"><label for="we-current">Current (A)</label><input id="we-current" type="range" min="0" max="3" step="0.1" value="0"><output id="we-current-value">0.0 A</output></div><button id="we-isolate">Open supply switch</button><div id="we-connections" class="wm-exits"><button id="we-series">Connect end to end</button><button id="we-parallel">Connect in parallel</button></div><div id="we-labels" class="wm-exits"><button id="we-label1">Inspect resistor 1</button><button id="we-label2">Inspect resistor 2</button></div><button id="we-record">Record reading</button><button id="we-reset">Reset investigation</button><button id="we-analyse" class="primary">Analyse evidence</button><p id="we-feedback" role="status"></p><div class="wm-exits"><button id="we-guided">Guided alternative</button><button id="we-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#we-'+id);let closed=false;
 function refresh(){const s=run.state();view.refresh();el('title').textContent=s.magnet?'ELECTROMAGNET · LIVE APPARATUS':'SERIES CIRCUIT · LIVE APPARATUS';el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total+(s.complete?' · complete':'');el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';el('meter').textContent=s.magnet?s.current.toFixed(1)+' A · '+s.clips+' paperclips':(s.isolated?'Supply open':'Isolate supply')+' · '+s.topology;el('fix').hidden=!s.magnet||s.step!==0;el('change').hidden=!s.magnet||s.step===0||s.complete;el('current-group').hidden=!s.magnet||s.step===0||s.complete;el('current').value=s.current;el('current-value').textContent=s.current.toFixed(1)+' A';el('isolate').hidden=s.magnet||s.step!==0;el('connections').hidden=s.magnet||s.step!==1;el('labels').hidden=s.magnet||s.step!==2;el('record').hidden=s.step===0||s.complete;el('record').textContent=s.magnet?'Record paperclip count':s.step===1?'Record circuit arrangement':'Record both resistance readings';el('analyse').hidden=!s.complete;el('series').setAttribute('aria-pressed',String(s.topology==='series'));el('parallel').setAttribute('aria-pressed',String(s.topology==='parallel'));for(const n of [1,2])el('label'+n).textContent=s.labels.includes(n)?'Resistor '+n+': 5 Ω':'Inspect resistor '+n;}
 function act(action,value){if(closed)return;const before=run.state();el('feedback').textContent=run.act(action,value);refresh();onSound(apparatusSound(q,action,before,run.state()));}
 function close(){if(closed)return;closed=true;onSound({cue:null,loop:null});for(const mesh of view.parts.keys())unregister(mesh);view.dispose();hud.remove();onExit();}
 const actions={fix:['fix'],change:['change'],isolate:['isolate'],series:['connect','series'],parallel:['connect','parallel'],label1:['label',1],label2:['label',2],record:['record'],reset:['reset']};
 for(const [id,args] of Object.entries(actions))el(id).onclick=()=>act(...args);
 el('current').oninput=()=>act('current',Number(el('current').value));el('analyse').onclick=()=>{if(!run.state().complete)return;const evidence=run.evidence();close();onComplete(evidence);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,group:view.group,parts:view.parts,close,tick:view.tick,act(action){const s=run.state();if(action==='current')act('current',s.current>=3?0:s.current+.5);else if(actions[action])act(...actions[action]);}};
}
