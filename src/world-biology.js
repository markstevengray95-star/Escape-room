import {apparatusSound} from './apparatus-audio.js';
import {mountBiologyShell} from './biology-shell.js';
import {mountApparatus} from './apparatus-installation.js';
import {apparatusMotion} from './apparatus-motion.js';
import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {instrumentKit,finish} from './biology-visual-kit.js';
import {createBiologyRun} from './world-biology-model.js';
export function biologyApparatus(run){
 const group=new THREE.Group(),parts=new Map(),{mesh,box,cyl,ring,vessel,screen,label}=instrumentKit(group,parts),enzyme=run.state().enzyme;
 const passive=[];
 let specimen,thermometer,bubbles=[],tubeLiquid,readout,observation;
 if(enzyme){
  // Recessed water bath in a cream enamel casing, with an integral control fascia.
  passive.push(box(.60,.045,.49,0xd1dbd8,0,.023,0,undefined,finish.ceramic));
  box(.43,.14,.32,0xdcded5,-.045,.115,-.055,'fix',finish.ceramic);
  passive.push(box(.36,.018,.26,0x637f87,-.045,.192,-.055,undefined,finish.steel));
  for(const x of [-.21,.12])passive.push(box(.025,.085,.26,0x9baeb1,x,.22,-.055,undefined,finish.steel));
  for(const z of [-.175,.065])passive.push(box(.33,.085,.022,0x9baeb1,-.045,.22,z,undefined,finish.steel));
  box(.31,.035,.22,0x91c1c9,-.045,.202,-.055,undefined,{transparent:true,opacity:.56,roughness:.16,depthWrite:false});
  tubeLiquid=vessel(-.045,-.045,.039,.26,.20,'run',0xb8ca85);
  for(const x of [-.14,.05]){passive.push(box(.023,.14,.025,0x96a7aa,x,.25,-.045,undefined,finish.steel));}
  box(.23,.025,.075,0xb6c2c1,-.045,.322,-.045,'run',finish.steel);
  thermometer=cyl(.006,1,0xc96b43,.095,.25,.04,'temperature');cyl(.010,.25,0xc9e1df,.095,.33,.04,'temperature',finish.glass);
  for(let i=0;i<7;i++)box(.012,.002,.002,0x50676b,.108,.235+i*.029,.049);
  for(let i=0;i<8;i++)bubbles.push(mesh(new THREE.SphereGeometry(.0045,8,6),0xd2d9b5,-.045+(i%3-1)*.009,.244+Math.floor(i/3)*.025,-.045));
  // Separate reagent vials, not a repeated monitor stand.
  for(let i=0;i<2;i++){const x=.205,z=-.14+i*.13;vessel(x,z,.035,.12,.046,i?'change':'fix',i?0xd1c79c:0xc0d8a9);cyl(.039,.021,0x4d6d76,x,.174,z,i?'change':'fix',finish.plastic);label(i?'pH':'ENZYME',.076,.025,x,.11,z+.039);}
  box(.30,.098,.072,0x495d65,-.065,.112,.145,'read',finish.plastic);
  readout=screen(.19,.075,-.102,.116,.184,'read');
  const knob=cyl(.025,.022,0x6d7f86,.069,.115,.19,'temperature',finish.rubber);knob.rotation.x=Math.PI/2;
  observation=screen(.23,.068,-.085,.069,.235,'record',{tilt:-.9});
 }else{
  // Dry precision balance on the left, liquid handling in a recessed tray on the right.
  passive.push(box(.62,.04,.52,0xbccbc8,0,.02,0,undefined,finish.ceramic));
  box(.25,.08,.27,0xe1e4de,-.17,.081,.065,'initial',finish.ceramic);
  box(.19,.018,.17,0xb8c5c8,-.17,.132,.035,'balance',finish.steel);
  box(.21,.041,.045,0x354c55,-.17,.088,.199,'read',finish.plastic);
  readout=screen(.15,.036,-.17,.091,.224,'read');
  box(.03,.012,.023,0x648d82,-.265,.126,.165,'initial',finish.plastic);
  passive.push(box(.28,.025,.30,0x7b929a,.15,.058,-.095,undefined,finish.steel));
  for(const x of [.015,.285])passive.push(box(.012,.04,.30,0xc2cece,x,.083,-.095,undefined,finish.steel));
  vessel(.08,-.135,.067,.205,.075,'water',0xb1d6de);
  vessel(.235,-.135,.067,.205,.075,'salt',0xb5c4d4);
  label('WATER',.105,.029,.08,.115,-.065);label('SALT',.105,.029,.235,.115,-.065);
  box(.135,.012,.13,0xefeee1,.20,.055,.16,'paper',finish.ceramic);
  for(let i=0;i<3;i++)box(.12,.002,.003,0xd2d3c7,.20,.062,.12+i*.035,undefined,finish.ceramic);
  box(.13,.018,.13,0x728e96,.035,.052,.16,'tray',finish.plastic);
  // Potato cylinder with rounded ends and subtle skin flecks.
  specimen=cyl(.022,.068,0xd8c189,.035,.095,.16,'specimen',{roughness:.94});specimen.rotation.z=Math.PI/2;
  observation=screen(.24,.09,.09,.085,.235,'read',{tilt:-.8});
 }
 let last='';
 function refresh(){const s=run.state(),key=JSON.stringify(s);if(key===last)return;last=key;
  if(enzyme){thermometer.scale.y=.035+s.temperature*.0018;thermometer.position.y=.215+thermometer.scale.y/2;tubeLiquid.material.color.setHex(s.ran&&s.activity>20?0xbacb89:0xa4b77f);bubbles.forEach((b,i)=>b.visible=s.ran&&i<Math.round(s.activity/100*bubbles.length));}
  else{const positions={tray:[.035,.095,.16],balance:[-.17,.165,.035],water:[.08,.135,-.135],salt:[.235,.135,-.135],paper:[.20,.089,.16]};specimen.position.set(...positions[s.location]);specimen.scale.setScalar(s.immersed?1.048:1);}
  const c=readout.ctx;c.fillStyle=enzyme?'#223b38':'#b4c6a6';c.fillRect(0,0,512,256);c.fillStyle=enzyme?'#abe4ca':'#23382e';c.font='bold 100px monospace';c.textAlign='center';c.fillText(enzyme?s.temperature+'°C':(s.mass===null?'—':s.mass.toFixed(1)+' g'),256,155);c.font='bold 32px sans-serif';c.fillText(enzyme?'BATH TEMP':'MASS',256,222);readout.texture.needsUpdate=true;
  const o=observation.ctx;o.fillStyle='#e6e9df';o.fillRect(0,0,512,256);o.fillStyle='#273d40';o.font='bold 34px sans-serif';o.textAlign='center';o.fillText(enzyme?'REACTION RECORD':'SPECIMEN RECORD',256,48);o.font='30px sans-serif';o.fillText(enzyme?(s.ran?(s.activity>20?'Reaction observed':'Little or no reaction'):'Fresh sample ready'):(s.blotted?'Surface water removed':s.immersed?'Immersion complete':'Initial specimen'),256,122);o.font='27px sans-serif';o.fillText(enzyme?(s.fixed?'Controls matched':'Match controls'):(s.readings.find(r=>r.includes('Initial mass'))||'Weigh before immersion'),256,195);observation.texture.needsUpdate=true;
 }
 refresh();const shell=mountBiologyShell(group,enzyme?'enzyme-water-bath':'osmosis-weighing',passive);return {group,parts,refresh,dispose(){shell.close();group.removeFromParent();disposeAsset(group);}};
}
export function startWorldBiology(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit,reducedMotion=false,onSound=()=>{}}){
 const run=createBiologyRun(q);if(!run)return null;const view=apparatusMotion(biologyApparatus(run),{reduced:reducedMotion});mountApparatus(view.group,station,player,scene);
 for(const [mesh,action] of view.parts)register(mesh,action);
 const hud=document.createElement('section');hud.id='world-biology';hud.className='world-experiment';hud.setAttribute('aria-label','Biology experiment controls');
 hud.innerHTML='<strong id="wb-title"></strong><p id="wb-step"></p><p id="wb-readings"></p><p id="wb-meter"></p><button id="wb-fix">Match enzyme, substrate and pH</button><button id="wb-change">Change control variables</button><div id="wb-temperature-group"><label for="wb-temperature">Water bath temperature (°C)</label><input id="wb-temperature" type="range" min="0" max="100" value="20"><output id="wb-temperature-value">20 °C</output></div><button id="wb-run">Test fresh enzyme sample</button><button id="wb-record">Record observation</button><div id="wb-places" class="wm-exits"><button id="wb-balance">Place on balance</button><button id="wb-water">Place in pure water</button><button id="wb-salt">Place in salt solution</button><button id="wb-paper">Move to absorbent paper</button><button id="wb-tray">Move to tray</button></div><button id="wb-initial">Record initial mass</button><button id="wb-wait">Allow simulated immersion time</button><button id="wb-blot">Blot surface water</button><button id="wb-final">Record final mass</button><button id="wb-reset">Reset investigation</button><button id="wb-analyse" class="primary">Analyse evidence</button><p id="wb-feedback" role="status"></p><div class="wm-exits"><button id="wb-guided">Guided alternative</button><button id="wb-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#wb-'+id);let closed=false;
 function refresh(){const s=run.state();view.refresh();el('title').textContent=s.enzyme?'ENZYME ACTIVITY · LIVE APPARATUS':'OSMOSIS · LIVE APPARATUS';el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total+(s.complete?' · complete':'');el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';el('meter').textContent=s.enzyme?s.temperature+' °C · '+(s.ran?(s.activity>20?'Reaction observed':'Little or no reaction'):'Not yet tested'):'Balance: '+(s.mass===null?'—':s.mass.toFixed(1)+' g');
  el('fix').hidden=!s.enzyme||s.step!==0;for(const id of ['change','temperature-group','run','record'])el(id).hidden=!s.enzyme||s.step===0||s.complete;el('temperature').value=s.temperature;el('temperature-value').textContent=s.temperature+' °C';
  el('places').hidden=s.enzyme||s.complete;el('balance').hidden=s.step===1;el('water').hidden=s.step!==1;el('salt').hidden=s.step!==1;el('paper').hidden=s.step!==2;el('initial').hidden=s.enzyme||s.step!==0;el('wait').hidden=s.enzyme||s.step!==1;el('blot').hidden=s.enzyme||s.step!==2;el('final').hidden=s.enzyme||s.step!==2;el('analyse').hidden=!s.complete;
 }
 function act(action,value){if(closed)return;const before=run.state();el('feedback').textContent=run.act(action,value);refresh();onSound(apparatusSound(q,action,before,run.state()));}
 function close(){if(closed)return;closed=true;onSound({cue:null,loop:null});for(const mesh of view.parts.keys())unregister(mesh);view.dispose();hud.remove();onExit();}
 const actions={fix:['fix'],change:['change'],run:['run'],record:['record'],balance:['move','balance'],water:['move','water'],salt:['move','salt'],paper:['move','paper'],tray:['move','tray'],initial:['initial'],wait:['wait'],blot:['blot'],final:['final'],reset:['reset']};
 for(const [id,args] of Object.entries(actions))el(id).onclick=()=>act(...args);
 el('temperature').oninput=()=>act('temperature',Number(el('temperature').value));el('analyse').onclick=()=>{if(!run.state().complete)return;const evidence=run.evidence();close();onComplete(evidence);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,group:view.group,parts:view.parts,close,tick:view.tick,act(action){const s=run.state();if(action==='temperature')act('temperature',s.temperature>=100?0:s.temperature+1);else if(action==='read')act(s.enzyme?'record':s.step===0?'initial':s.step===1?'wait':'final');else if(action==='specimen')act('move',s.step===0?'balance':s.step===1?'water':'paper');else if(actions[action])act(...actions[action]);}};
}
