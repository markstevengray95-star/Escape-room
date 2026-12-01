import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {createMicroscopeRun} from './world-microscope-model.js';
// Actual apparatus in the room scene; the HUD is an accessible alternative to aiming at parts.
export function microscopeApparatus(run){
 const group=new THREE.Group(),parts=new Map();
 function mesh(geo,color,x,y,z,action,extra={}){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:.55,...extra}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);if(action)parts.set(m,action);return m;}
 const box=(w,h,d,c,x,y,z,a,e)=>mesh(new THREE.BoxGeometry(w,h,d),c,x,y,z,a,e);
 const cyl=(r,h,c,x,y,z,a,e)=>mesh(new THREE.CylinderGeometry(r,r,h,20),c,x,y,z,a,e);
 box(.54,.07,.47,0x3b515c,0,.035,0);
 box(.09,.39,.12,0xd3dfe0,-.15,.24,-.10);
 box(.32,.035,.29,0x34444d,0,.22,.045,'insert');
 const lamp=cyl(.058,.025,0xf5d892,0,.12,.045,undefined,{emissive:0xecc56a,emissiveIntensity:0});
 cyl(.058,.14,0xced8dc,0,.35,.035);
 cyl(.034,.09,0x263940,0,.245,.035);
 const eyepiece=cyl(.055,.15,0x273b43,0,.48,-.018);eyepiece.rotation.x=-.35;
 const knob=cyl(.072,.055,0xd1a269,.13,.30,-.095,'focus');knob.rotation.z=Math.PI/2;
 const slide=box(.19,.009,.07,0x9ed8d8,-.17,.265,.19,'insert',{transparent:true,opacity:.85});
 const specimen=cyl(.025,.012,0x6b9e59,0,.27,.045);specimen.visible=false;
 const c=document.createElement('canvas');c.width=384;c.height=384;const ctx=c.getContext('2d');
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const display=new THREE.Mesh(new THREE.PlaneGeometry(.39,.39),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));display.position.set(.30,.44,.02);group.add(display);parts.set(display,'screen');
 box(.42,.42,.025,0x253841,.30,.44,-.004);
 let key='';
 function refresh(){const s=run.state(),next=[s.slide,s.focus,s.step].join(':');if(next===key)return;key=next;
  slide.position.set(s.slide?0:-.17,.265,s.slide?.045:.19);specimen.visible=s.slide;lamp.material.emissiveIntensity=s.slide?1.4:0;knob.rotation.y=s.focus/100*6.28;
  ctx.fillStyle='#142a34';ctx.fillRect(0,0,384,384);ctx.save();ctx.beginPath();ctx.arc(192,174,150,0,Math.PI*2);ctx.clip();ctx.fillStyle=s.slide?'#c1d4ab':'#283b43';ctx.fillRect(0,0,384,350);
  if(s.slide){ctx.filter='blur('+Math.max(0,Math.abs(s.focus-70)/4-1)+'px)';for(let i=0;i<36;i++){const x=4+(i%6)*66,y=4+Math.floor(i/6)*66;ctx.fillStyle='#8eb481';ctx.fillRect(x,y,63,63);ctx.strokeStyle='#456849';ctx.lineWidth=3;ctx.strokeRect(x,y,63,63);ctx.fillStyle='#6b557a';ctx.beginPath();ctx.arc(x+38,y+25,9,0,Math.PI*2);ctx.fill();}ctx.filter='none';}ctx.restore();
  ctx.fillStyle='#d7ebe7';ctx.font='bold 20px sans-serif';ctx.textAlign='center';ctx.fillText(!s.slide?'INSERT SLIDE':s.sharp?'SHARP IMAGE':'ADJUST FOCUS',192,354);tex.needsUpdate=true;
 }
 refresh();return {group,parts,refresh,dispose(){group.removeFromParent();disposeAsset(group);}};
}
export function startWorldMicroscope(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit}){
 const run=createMicroscopeRun(q);if(!run)return null;
 const view=microscopeApparatus(run);view.group.position.set(station.x,1.10,station.z);view.group.rotation.y=Math.atan2(player.x-station.x,player.z-station.z);scene.add(view.group);
 for(const [mesh,action] of view.parts)register(mesh,action);
 const hud=document.createElement('section');hud.id='world-microscope';hud.setAttribute('aria-label','Microscope controls');hud.innerHTML='<strong>MICROSCOPE · LIVE APPARATUS</strong><p id="wm-step"></p><p id="wm-readings"></p><button id="wm-insert">Insert prepared slide</button><label for="wm-focus">Fine focus adjustment</label><input id="wm-focus" type="range" min="0" max="100" value="15"><output id="wm-value">15%</output><button id="wm-record">Record sharp image</button><button id="wm-measure">Read calibrated image scale</button><button id="wm-analyse" class="primary">Analyse evidence</button><p id="wm-feedback" role="status"></p><div class="wm-exits"><button id="wm-guided">Guided alternative</button><button id="wm-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#wm-'+id);let closed=false;
 function refresh(){const s=run.state();view.refresh();el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total+(s.complete?' · complete':'');el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';el('insert').hidden=s.step!==0;el('focus').disabled=s.step!==1;el('value').textContent=s.focus+'%';el('focus').value=s.focus;el('record').hidden=s.step!==1;el('measure').hidden=s.step!==2||s.complete;el('analyse').hidden=!s.complete;}
 function act(action,value){if(closed)return;el('feedback').textContent=run.act(action,value);refresh();}
 function close(){if(closed)return;closed=true;for(const mesh of view.parts.keys())unregister(mesh);view.dispose();hud.remove();onExit();}
 el('insert').onclick=()=>act('insert');el('focus').oninput=()=>act('focus',Number(el('focus').value));el('record').onclick=()=>act('record');el('measure').onclick=()=>act('measure');el('analyse').onclick=()=>{if(!run.state().complete)return;const evidence=run.evidence();close();onComplete(evidence);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,close,act(action){const s=run.state();if(action==='focus')act('focus',s.focus>=100?0:s.focus+5);else if(action==='screen')act(s.step===1?'record':'measure');else act(action);}};
}
