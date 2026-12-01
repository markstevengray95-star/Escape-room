import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {createBiologyRun} from './world-biology-model.js';
export function biologyApparatus(run){
 const group=new THREE.Group(),parts=new Map();
 const add=(geo,color,x,y,z,a,extra={})=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:.56,...extra}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);if(a)parts.set(m,a);return m;};
 const box=(w,h,d,c,x,y,z,a,e)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z,a,e);
 const cyl=(r,h,c,x,y,z,a,e)=>add(new THREE.CylinderGeometry(r,r,h,24),c,x,y,z,a,e);
 const enzyme=run.state().enzyme;
 box(.70,.06,.52,0x465e67,0,.03,0);let specimen,bathLiquid,thermometer,bubbles=[],tubeLiquid;
 function beaker(x,z,r,h,a,color){cyl(r,h,0xc8dfe4,x,.08+h/2,z,a,{transparent:true,opacity:.20,depthWrite:false,side:THREE.DoubleSide});const liquid=cyl(r*.88,h*.62,color,x,.083+h*.31,z,a,{transparent:true,opacity:.62,depthWrite:false});const rim=add(new THREE.TorusGeometry(r,.004,8,24),0xd1e5e8,x,.08+h,z,a);rim.rotation.x=Math.PI/2;return liquid;}
 if(enzyme){
  box(.35,.075,.29,0x516c77,0,.10,.03,'fix');bathLiquid=beaker(0,.03,.15,.26,'run',0x5b9db6);
  const tube=cyl(.041,.30,0xc3dce0,0,.33,.03,'run',{transparent:true,opacity:.3,depthWrite:false});tube.renderOrder=3;
  tubeLiquid=cyl(.032,.12,0x9ebf72,0,.26,.03,'run');
  thermometer=cyl(.009,1,0xe5a06b,.12,.26,.08,'temperature');cyl(.014,.27,0xc8dade,.12,.29,.08,'temperature',{transparent:true,opacity:.28});
  for(let i=0;i<12;i++){const b=add(new THREE.SphereGeometry(.008,8,6),0xcfe1b1,(i%3-1)*.013,.30+Math.floor(i/3)*.028,.03+(i%2?-.01:.01));bubbles.push(b);}
  box(.10,.035,.09,0x9bba8b,-.24,.105,.17,'fix');box(.10,.035,.09,0xb48a69,.24,.105,.17,'change');
 }else{
  box(.23,.075,.21,0x526b75,-.22,.105,.09,'initial');box(.20,.02,.19,0xc2d3d7,-.22,.15,.09,'balance');
  beaker(.02,-.08,.09,.24,'water',0x62b5c9);beaker(.23,-.08,.09,.24,'salt',0x8a9fbd);
  box(.18,.013,.13,0xe1dfcb,.20,.073,.18,'paper');box(.15,.02,.13,0x758b93,-.02,.078,.18,'tray');
  specimen=box(.054,.09,.054,0xe1c790,-.02,.135,.18,'specimen');
 }
 const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d'),tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const display=new THREE.Mesh(new THREE.PlaneGeometry(.57,.285),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));display.position.set(0,.67,-.21);group.add(display);parts.set(display,'read');box(.60,.31,.022,0x253d47,0,.67,-.225);
 let last='';
 function refresh(){const s=run.state(),key=JSON.stringify(s);if(key===last)return;last=key;
  if(enzyme){thermometer.scale.y=.03+s.temperature*.002;thermometer.position.y=.17+thermometer.scale.y/2;bathLiquid.material.color.setHex(s.temperature>60?0xbc9b85:0x5b9db6);tubeLiquid.material.color.setHex(s.ran&&s.activity>20?0xb7cc86:0x8da66e);bubbles.forEach((b,i)=>b.visible=s.ran&&i<Math.round(s.activity/100*bubbles.length));}
  else{const positions={tray:[-.02,.135,.18],balance:[-.22,.205,.09],water:[.02,.18,-.08],salt:[.23,.18,-.08],paper:[.20,.13,.18]};specimen.position.set(...positions[s.location]);specimen.scale.setScalar(s.immersed?1.048:1);}
  ctx.fillStyle='#142a34';ctx.fillRect(0,0,512,256);ctx.fillStyle='#d8ece7';ctx.textAlign='center';ctx.font='bold 24px sans-serif';ctx.fillText(enzyme?'ENZYME COMPARISON':'OSMOSIS INVESTIGATION',256,38);
  ctx.font='bold 32px monospace';ctx.fillStyle='#9ce5cf';ctx.fillText(enzyme?s.temperature+' °C':'Mass: '+(s.mass===null?'—':s.mass.toFixed(1))+' g',256,100);
  ctx.font='22px sans-serif';ctx.fillText(enzyme?(s.ran?(s.activity>20?'Reaction observed':'Little or no reaction'):'Fresh sample ready'):(s.location==='water'?'Pure water':s.location==='salt'?'Concentrated salt solution':s.blotted?'Surface water removed':'Specimen '+s.location),256,146);
  ctx.font='20px sans-serif';ctx.fillStyle='#d8ece7';ctx.fillText(s.complete?'READINGS COMPLETE':enzyme?(s.fixed?'Control variables matched':'Match control variables'):'Blot before reweighing',256,218);tex.needsUpdate=true;
 }
 refresh();return {group,parts,refresh,dispose(){group.removeFromParent();disposeAsset(group);}};
}
export function startWorldBiology(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit}){
 const run=createBiologyRun(q);if(!run)return null;const view=biologyApparatus(run);view.group.position.set(station.x,1.10,station.z);view.group.rotation.y=Math.atan2(player.x-station.x,player.z-station.z);scene.add(view.group);
 for(const [mesh,action] of view.parts)register(mesh,action);
 const hud=document.createElement('section');hud.id='world-biology';hud.className='world-experiment';hud.setAttribute('aria-label','Biology experiment controls');
 hud.innerHTML='<strong id="wb-title"></strong><p id="wb-step"></p><p id="wb-readings"></p><p id="wb-meter"></p><button id="wb-fix">Match enzyme, substrate and pH</button><button id="wb-change">Change control variables</button><div id="wb-temperature-group"><label for="wb-temperature">Water bath temperature (°C)</label><input id="wb-temperature" type="range" min="0" max="100" value="20"><output id="wb-temperature-value">20 °C</output></div><button id="wb-run">Test fresh enzyme sample</button><button id="wb-record">Record observation</button><div id="wb-places" class="wm-exits"><button id="wb-balance">Place on balance</button><button id="wb-water">Place in pure water</button><button id="wb-salt">Place in salt solution</button><button id="wb-paper">Move to absorbent paper</button><button id="wb-tray">Move to tray</button></div><button id="wb-initial">Record initial mass</button><button id="wb-wait">Allow simulated immersion time</button><button id="wb-blot">Blot surface water</button><button id="wb-final">Record final mass</button><button id="wb-reset">Reset investigation</button><button id="wb-analyse" class="primary">Analyse evidence</button><p id="wb-feedback" role="status"></p><div class="wm-exits"><button id="wb-guided">Guided alternative</button><button id="wb-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#wb-'+id);let closed=false;
 function refresh(){const s=run.state();view.refresh();el('title').textContent=s.enzyme?'ENZYME ACTIVITY · LIVE APPARATUS':'OSMOSIS · LIVE APPARATUS';el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total+(s.complete?' · complete':'');el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';el('meter').textContent=s.enzyme?s.temperature+' °C · '+(s.ran?(s.activity>20?'Reaction observed':'Little or no reaction'):'Not yet tested'):'Balance: '+(s.mass===null?'—':s.mass.toFixed(1)+' g');
  el('fix').hidden=!s.enzyme||s.step!==0;for(const id of ['change','temperature-group','run','record'])el(id).hidden=!s.enzyme||s.step===0||s.complete;el('temperature').value=s.temperature;el('temperature-value').textContent=s.temperature+' °C';
  el('places').hidden=s.enzyme||s.complete;el('balance').hidden=s.step===1;el('water').hidden=s.step!==1;el('salt').hidden=s.step!==1;el('paper').hidden=s.step!==2;el('initial').hidden=s.enzyme||s.step!==0;el('wait').hidden=s.enzyme||s.step!==1;el('blot').hidden=s.enzyme||s.step!==2;el('final').hidden=s.enzyme||s.step!==2;el('analyse').hidden=!s.complete;
 }
 function act(action,value){if(closed)return;el('feedback').textContent=run.act(action,value);refresh();}
 function close(){if(closed)return;closed=true;for(const mesh of view.parts.keys())unregister(mesh);view.dispose();hud.remove();onExit();}
 const actions={fix:['fix'],change:['change'],run:['run'],record:['record'],balance:['move','balance'],water:['move','water'],salt:['move','salt'],paper:['move','paper'],tray:['move','tray'],initial:['initial'],wait:['wait'],blot:['blot'],final:['final'],reset:['reset']};
 for(const [id,args] of Object.entries(actions))el(id).onclick=()=>act(...args);
 el('temperature').oninput=()=>act('temperature',Number(el('temperature').value));el('analyse').onclick=()=>{if(!run.state().complete)return;const evidence=run.evidence();close();onComplete(evidence);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,close,act(action){const s=run.state();if(action==='temperature')act('temperature',s.temperature>=100?0:s.temperature+1);else if(action==='read')act(s.enzyme?'record':s.step===0?'initial':s.step===1?'wait':'final');else if(action==='specimen')act('move',s.step===0?'balance':s.step===1?'water':'paper');else if(actions[action])act(...actions[action]);}};
}
