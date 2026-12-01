import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {createIndicatorRun} from './world-indicator-model.js';
const bands=[0xd33b37,0xe35030,0xe68b38,0xe6bb43,0xd0ce52,0x9fbd55,0x65aa65,0x389a89,0x3485ad,0x455db4,0x5942a7,0x7542a0,0x923c93,0xa83e8e];
export function indicatorApparatus(run){
 const group=new THREE.Group(),parts=new Map();
 const add=(geo,c,x,y,z,action,extra={},parent=group)=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:c,roughness:.55,...extra}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);if(action)parts.set(m,action);return m;};
 const box=(w,h,d,c,x,y,z,a,e,p)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z,a,e,p);
 const cyl=(r,h,c,x,y,z,a,e,p)=>add(new THREE.CylinderGeometry(r,r,h,24),c,x,y,z,a,e,p);
 box(.66,.055,.46,0x38525b,0,.028,0);
 box(.22,.08,.21,0x526b74,0,.083,.045,'prepare');
 const tube=cyl(.066,.29,0xb8d8e0,0,.265,.045,'prepare',{transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});tube.renderOrder=2;
 const liquid=cyl(.054,.155,0xb9d4d7,0,.20,.045,'sample',{transparent:true,opacity:.88});
 const rim=add(new THREE.TorusGeometry(.063,.004,8,24),0xd1e6e8,0,.411,.045,'sample');rim.rotation.x=Math.PI/2;
 box(.19,.035,.17,0x75848b,-.224,.067,.045,'waste');
 function bottle(x,color,action){cyl(.043,.12,color,x,.13,-.13,action);cyl(.023,.035,0x233940,x,.207,-.13,action);}
 bottle(-.21,0x9a7045,'universal');bottle(.21,0x86b9d4,'water');
 const dropper=new THREE.Group();group.add(dropper);
 const bulb=add(new THREE.SphereGeometry(.032,14,10),0x926b4d,0,.12,0,'drop',{},dropper);bulb.scale.y=1.3;
 cyl(.012,.12,0xd5dce1,0,.035,0,'drop',{},dropper);
 const tip=add(new THREE.ConeGeometry(.012,.045,12),0xc6dbe0,0,-.044,0,'drop',{},dropper);tip.rotation.z=Math.PI;
 const droplets=[];for(let i=0;i<3;i++){const d=add(new THREE.SphereGeometry(.009,8,6),0x9c754d,0,.38+i*.025,.045);d.visible=false;droplets.push(d);}
 const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const display=new THREE.Mesh(new THREE.PlaneGeometry(.53,.265),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));display.position.set(0,.60,-.19);group.add(display);parts.set(display,'record');
 box(.56,.29,.025,0x243c46,0,.60,-.206);
 let key='';
 function refresh(){const s=run.state(),next=JSON.stringify(s);if(next===key)return;key=next;liquid.material.color.setHex(s.color);liquid.visible=s.step>0;dropper.visible=!!s.reagent;dropper.position.set(s.destination==='Sample tube'?0:s.destination==='Waste tray'?-.224:s.reagent==='water'?.21:-.21,s.destination ? .49:.33,s.destination==='Sample tube'||s.destination==='Waste tray'?.045:-.13);bulb.material.color.setHex(s.reagent==='water'?0x7aa7c0:0x926b4d);
  droplets.forEach((d,i)=>{d.visible=s.observed&&i<Math.min(s.drops,3)&&!s.complete;});
  ctx.fillStyle='#142a34';ctx.fillRect(0,0,512,256);ctx.fillStyle='#e4f0ed';ctx.font='bold 24px sans-serif';ctx.textAlign='center';ctx.fillText('UNIVERSAL INDICATOR',256,36);
  for(let i=0;i<14;i++){ctx.fillStyle='#'+bands[i].toString(16).padStart(6,'0');ctx.fillRect(18+i*34,65,32,44);ctx.font='16px sans-serif';ctx.fillStyle='#dcebea';ctx.fillText(String(i+1),34+i*34,131);}
  ctx.fillStyle='#d7ebe7';ctx.font='bold 25px sans-serif';ctx.fillText(s.ph===null?'OBSERVE THE SAMPLE':'OBSERVED pH '+s.ph,256,185);ctx.font='18px sans-serif';ctx.fillText(s.contaminated?'RESET SAMPLE':s.complete?'READING RECORDED':'SIMULATED SAMPLE',256,222);tex.needsUpdate=true;
 }
 refresh();return {group,parts,refresh,dispose(){group.removeFromParent();disposeAsset(group);}};
}
export function startWorldIndicator(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit}){
 const run=createIndicatorRun(q);if(!run)return null;
 const view=indicatorApparatus(run);view.group.position.set(station.x,1.10,station.z);view.group.rotation.y=Math.atan2(player.x-station.x,player.z-station.z);scene.add(view.group);
 for(const [mesh,action] of view.parts)register(mesh,action);
 const hud=document.createElement('section');hud.id='world-indicator';hud.className='world-experiment';hud.setAttribute('aria-label','Indicator experiment controls');
 hud.innerHTML='<strong>INDICATOR TEST · LIVE APPARATUS</strong><p id="wi-step"></p><p id="wi-readings"></p><button id="wi-prepare">Prepare clean sample tube</button><div id="wi-reagents" class="wm-exits"><button id="wi-universal">Universal indicator</button><button id="wi-water">Distilled water</button></div><div id="wi-destinations" class="wm-exits"><button id="wi-sample">Move to sample tube</button><button id="wi-waste">Move to waste tray</button></div><button id="wi-drop">Add a drop</button><button id="wi-record">Record pH observation</button><button id="wi-reset">Rinse and reset sample</button><button id="wi-analyse" class="primary">Analyse evidence</button><p id="wi-feedback" role="status"></p><div class="wm-exits"><button id="wi-guided">Guided alternative</button><button id="wi-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#wi-'+id);let closed=false;
 function refresh(){const s=run.state();view.refresh();el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total+(s.complete?' · complete':'');el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';el('prepare').hidden=s.step!==0;for(const id of ['reagents','destinations','drop','record','reset'])el(id).hidden=s.step!==1;el('universal').setAttribute('aria-pressed',String(s.reagent==='universal'));el('water').setAttribute('aria-pressed',String(s.reagent==='water'));el('sample').setAttribute('aria-pressed',String(s.destination==='Sample tube'));el('waste').setAttribute('aria-pressed',String(s.destination==='Waste tray'));el('analyse').hidden=!s.complete;}
 function act(action,value){if(closed)return;el('feedback').textContent=run.act(action,value);refresh();}
 function close(){if(closed)return;closed=true;for(const mesh of view.parts.keys())unregister(mesh);view.dispose();hud.remove();onExit();}
 const actions={prepare:['prepare'],universal:['select','universal'],water:['select','water'],sample:['place','Sample tube'],waste:['place','Waste tray'],drop:['drop'],record:['record'],reset:['reset']};
 for(const [id,args] of Object.entries(actions))el(id).onclick=()=>act(...args);
 el('analyse').onclick=()=>{if(!run.state().complete)return;const evidence=run.evidence();close();onComplete(evidence);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,close,act(action){if(actions[action])act(...actions[action]);}};
}
