import {apparatusSound} from './apparatus-audio.js';
import {mountPhysicsShell} from './physics-shell.js';
import {mountApparatus} from './apparatus-installation.js';
import {apparatusMotion} from './apparatus-motion.js';
import {instrumentMaterial} from './instrument-materials.js';
import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {instrumentKit,finish} from './biology-visual-kit.js';
import {createOpticsRun,radians} from './world-optics-model.js';
export function opticsApparatus(run){
 const group=new THREE.Group(),parts=new Map();const kit=instrumentKit(group,parts),passive=[];
 const add=(geo,color,x,y,z,a,extra={})=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:.56,...extra}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);if(a)parts.set(m,a);return m;};
 const box=(w,h,d,c,x,y,z,a,e)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z,a,e);
 passive.push(kit.box(.64,.034,.52,0x766b5b,0,.017,0,undefined,finish.ceramic));
 passive.push(kit.box(.62,.018,.49,0xf1ead9,0,.071,0,undefined,finish.ceramic));
 const glass=kit.box(.30,.065,.16,0xc1e0e4,0,.121,-.015,'glass',{...finish.glass,opacity:.38});glass.renderOrder=1;
 const holder=box(.15,.022,.12,0x718690,.25,.10,.18,'glass');
 const laser=kit.box(.085,.055,.075,0x35454a,0,.13,.22,'angle',finish.plastic);
 const normalMaterial=new THREE.LineDashedMaterial({color:0x4e7982,dashSize:.012,gapSize:.008});
 const normal=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,.112,.24),new THREE.Vector3(0,.112,-.24)]),normalMaterial);normal.computeLineDistances();group.add(normal);
 const rays=Array.from({length:3},()=>{const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xff4939,depthTest:false}));l.renderOrder=4;group.add(l);return l;});
 const marks=[];for(let a=-80;a<=80;a+=10){const rad=radians(a);marks.push(new THREE.Vector3(.11*Math.sin(rad),.1,.065+.11*Math.cos(rad)),new THREE.Vector3(.125*Math.sin(rad),.1,.065+.125*Math.cos(rad)));}
 group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(marks),new THREE.LineBasicMaterial({color:0x506971})));
 const c=document.createElement('canvas');c.width=512;c.height=384;const ctx=c.getContext('2d'),tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const display=new THREE.Mesh(new THREE.PlaneGeometry(.39,.293),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));display.position.set(.0,.285,-.205);display.rotation.x=-.55;group.add(display);parts.set(display,'record');const backing=kit.box(.41,.31,.018,0x6b7777,0,.28,-.22,undefined,finish.plastic);backing.rotation.x=-.55;passive.push(kit.box(.15,.12,.10,0x65777b,0,.13,-.23,undefined,finish.steel));
 const segment=(line,a,b)=>{const p=line.geometry.attributes.position;p.setXYZ(0,...a);p.setXYZ(1,...b);p.needsUpdate=true;line.geometry.computeBoundingSphere();};
 let last='';
 function refresh(){const s=run.state(),key=JSON.stringify(s);if(key===last)return;last=key;
  const i=radians(s.ray.incident),r=radians(s.ray.refracted),entry=[0,.139,.065],inLength=.18,exit=[s.ray.exitX,.139,-.095],start=[-Math.sin(i)*inLength,.139,.065+Math.cos(i)*inLength];
  const end=[exit[0]+Math.sin(i)*.14,.139,exit[2]-Math.cos(i)*.14];
  laser.position.set(start[0],.13,start[2]);laser.rotation.y=-i;
  glass.position.set(s.inserted?0:.23,.121,s.inserted?-.015:.18);
  // Clip the schematic path to the board at extreme angles rather than drawing outside it.
  const clamp=p=>[Math.max(-.325,Math.min(.325,p[0])),p[1],Math.max(-.25,Math.min(.25,p[2]))];
  segment(rays[0],clamp(start),entry);segment(rays[1],entry,clamp(exit));segment(rays[2],clamp(exit),clamp(end));
  ctx.fillStyle='#f0ebdc';ctx.fillRect(0,0,512,384);ctx.fillStyle='#32434b';ctx.textAlign='center';ctx.font='bold 23px sans-serif';ctx.fillText('RAY BOX · AIR / GLASS',256,28);
  const x0=210,y0=130,y1=240;
  ctx.fillStyle=s.inserted?'#c4dce1':'#e2e2d7';ctx.fillRect(22,y0,468,y1-y0);
  ctx.strokeStyle='#84a5b1';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(22,y0);ctx.lineTo(490,y0);ctx.moveTo(22,y1);ctx.lineTo(490,y1);ctx.stroke();
  ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(x0,54);ctx.lineTo(x0,270);ctx.stroke();ctx.setLineDash([]);
  const dx=(y1-y0)*Math.tan(r),x1=x0+dx;
  // Fixed-scale drawing with clipping preserves the calculated angles.
  ctx.save();ctx.beginPath();ctx.rect(22,48,468,245);ctx.clip();
  ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(x1,y0+40);ctx.lineTo(x1,290);ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle='#ff7566';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x0-82*Math.sin(i),y0-82*Math.cos(i));ctx.lineTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineTo(x1+76*Math.sin(i),y1+76*Math.cos(i));ctx.stroke();ctx.restore();
  ctx.fillStyle='#34484e';ctx.font='17px sans-serif';ctx.textAlign='left';ctx.fillText('AIR',30,110);ctx.fillText(s.inserted?'GLASS n = 1.50':'AIR (block removed)',30,153);ctx.fillText('AIR',30,261);
  ctx.textAlign='center';ctx.font='bold 21px monospace';ctx.fillStyle='#34484e';ctx.fillText('i '+s.angle+'°   r '+s.ray.refracted.toFixed(1)+'°',256,324);ctx.font='18px sans-serif';ctx.fillText(s.inserted?'Emergent angle '+s.ray.emergent+'°':'Straight ray · no glass',256,355);tex.needsUpdate=true;
 }
 refresh();const shell=mountPhysicsShell(group,'refraction-ray-board',passive);return {group,parts,refresh,dispose(){shell.close();group.removeFromParent();disposeAsset(group);}};
}
export function startWorldOptics(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit,reducedMotion=false,onSound=()=>{}}){
 const run=createOpticsRun(q);if(!run)return null;const view=apparatusMotion(opticsApparatus(run),{reduced:reducedMotion});mountApparatus(view.group,station,player,scene);
 for(const [mesh,action] of view.parts)register(mesh,action);
 const hud=document.createElement('section');hud.id='world-optics';hud.className='world-experiment';hud.setAttribute('aria-label','Optics experiment controls');
 hud.innerHTML='<strong>REFRACTION · LIVE APPARATUS</strong><p id="wo-step"></p><p id="wo-readings"></p><p id="wo-meter"></p><div id="wo-angle-group"><label for="wo-angle">Incident angle to normal (°)</label><input id="wo-angle" type="range" min="0" max="85" value="0"><output id="wo-angle-value">0°</output></div><div id="wo-glass-group" class="wm-exits"><button id="wo-insert">Insert glass block</button><button id="wo-remove">Remove glass block</button></div><button id="wo-record">Record reading</button><button id="wo-reset">Reset investigation</button><button id="wo-analyse" class="primary">Analyse evidence</button><p id="wo-feedback" role="status"></p><div class="wm-exits"><button id="wo-guided">Guided alternative</button><button id="wo-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#wo-'+id);let closed=false;
 function refresh(){const s=run.state();view.refresh();el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total+(s.complete?' · complete':'');el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';el('meter').textContent='Incident: '+s.angle+'° · '+(s.inserted?'Refracted: '+s.ray.refracted.toFixed(1)+'° · Emergent: '+s.ray.emergent+'°':'Glass block removed');el('angle-group').hidden=s.step!==0;el('angle').value=s.angle;el('angle-value').textContent=s.angle+'°';el('glass-group').hidden=s.step!==1;el('insert').setAttribute('aria-pressed',String(s.inserted));el('remove').setAttribute('aria-pressed',String(!s.inserted));el('record').hidden=s.complete;el('record').textContent=s.step===0?'Record incident angle':'Record refraction observation';el('analyse').hidden=!s.complete;}
 function act(action,value){if(closed)return;const before=run.state();el('feedback').textContent=run.act(action,value);refresh();onSound(apparatusSound(q,action,before,run.state()));}
 function close(){if(closed)return;closed=true;onSound({cue:null,loop:null});for(const mesh of view.parts.keys())unregister(mesh);view.dispose();hud.remove();onExit();}
 for(const id of ['insert','remove','record','reset'])el(id).onclick=()=>act(id);
 el('angle').oninput=()=>act('angle',Number(el('angle').value));el('analyse').onclick=()=>{if(!run.state().complete)return;const evidence=run.evidence();close();onComplete(evidence);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,group:view.group,parts:view.parts,close,tick:view.tick,act(action){const s=run.state();if(action==='angle')act('angle',s.angle>=85?0:s.angle+5);else if(action==='glass')act(s.inserted?'remove':'insert');else act(action);}};
}
