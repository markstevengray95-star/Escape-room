import {apparatusSound} from './apparatus-audio.js';
import {mountBiologyShell} from './biology-shell.js';
import {mountApparatus} from './apparatus-installation.js';
import {apparatusMotion} from './apparatus-motion.js';
import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {instrumentKit,finish} from './biology-visual-kit.js';
import {createMicroscopeRun} from './world-microscope-model.js';
// Actual apparatus in the room scene; the HUD is an accessible alternative to aiming at parts.
export function microscopeApparatus(run,clinical=false){
 const group=new THREE.Group(),parts=new Map(),{mesh,box,cyl,ring,screen,label}=instrumentKit(group,parts);
 const passive=[];
 const dx=clinical?.075:-.095,white=clinical?0xe1e9e4:0xe7e5dc,dark=0x26323a;
 passive.push(box(.61,.036,.53,clinical?0xc2d4ce:0x657d88,0,.018,0,undefined,finish.ceramic));
 passive.push(box(.33,.065,.36,white,dx,.071,0,undefined,finish.ceramic));
 passive.push(box(.31,.018,.34,dark,dx,.038,0,undefined,finish.rubber));
 // Curved cast arm constructed from a swept tube, with a rear support and optical head.
 const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(dx,.10,-.12),new THREE.Vector3(dx,.23,-.155),new THREE.Vector3(dx,.43,-.14),new THREE.Vector3(dx,.52,-.05),new THREE.Vector3(dx,.52,.035)]);
 passive.push(mesh(new THREE.TubeGeometry(curve,24,.047,12,false),white,0,0,0,undefined,finish.ceramic));
 const stage=box(.27,.028,.24,dark,dx,.242,.06,'insert',finish.plastic);
 const stageGlass=box(.19,.009,.07,0x9ed8d8,dx,.26,.06,'insert',{...finish.glass,opacity:.32});stageGlass.name='slide-stage-glass';
 const lamp=cyl(.043,.017,0xf5d892,dx,.155,.06,undefined,{emissive:0xecc56a,emissiveIntensity:0});
 passive.push(cyl(.05,.037,0x72838c,dx,.19,.06,undefined,finish.steel));
 cyl(.069,.037,dark,dx,.395,.055,undefined,finish.plastic);
 for(let i=0;i<3;i++){const a=i*2*Math.PI/3,x=dx+Math.sin(a)*.043,z=.055+Math.cos(a)*.043;const objective=cyl(.021,.081,0xc3cdd0,x,.343,z,undefined,finish.steel);objective.rotation.z=Math.sin(a)*.14;ring(.022,.003,[0xb24d42,0xc1ab55,0x5788a9][i],x,.326,z);}
 passive.push(box(.16,.10,.16,white,dx,.475,.035,undefined,finish.ceramic));
 for(const side of [-1,1]){const ep=cyl(.032,.11,dark,dx+side*.043,.559,.015,undefined,finish.rubber);ep.rotation.x=-.38;const lens=cyl(.023,.012,0x304d58,dx+side*.043,.61,-.005,undefined,{roughness:.08,metalness:.3});lens.rotation.x=-.38;}
 if(clinical)cyl(.023,.075,dark,dx,.555,-.082,undefined,finish.plastic);
 const knobs=[];for(const side of [-1,1]){const knob=cyl(.052,.022,dark,dx+side*.079,.292,-.105,'focus',finish.rubber);knob.rotation.z=Math.PI/2;knobs.push(knob);const fine=cyl(.031,.018,0x80969d,dx+side*.098,.292,-.105,'focus',finish.steel);fine.rotation.z=Math.PI/2;knobs.push(fine);for(let i=0;i<8;i++){const a=i*Math.PI/4;const notch=box(.004,.006,.019,0x75858b,dx+side*.091,.292+Math.sin(a)*.046,-.105+Math.cos(a)*.046,undefined,finish.rubber);notch.rotation.x=a;}}
 const slide=box(.15,.005,.052,0xb7e7e4,dx,.26,.06,'insert',{...finish.glass,opacity:.84});
 const specimen=cyl(.019,.004,0x7eae72,dx,.264,.06);
 const trayX=clinical?-.205:.195;box(.16,.017,.17,0xe4e5d8,trayX,.045,.17,undefined,finish.ceramic);
 for(let i=0;i<2;i++)box(.12,.004,.042,0xa9ccd1,trayX,.058,.13+i*.055,undefined,{...finish.glass,opacity:.65});
 if(clinical){cyl(.054,.012,0xe3e8df,trayX,.043,-.125,undefined,finish.ceramic);ring(.054,.003,0xc4dfda,trayX,.058,-.125,undefined,finish.glass);}
 const viewerX=clinical?-.205:.215;
 const housing=cyl(.126,.038,dark,viewerX,.43,-.165,'screen',finish.plastic);housing.rotation.x=Math.PI/2;
 const opticalRing=ring(.122,.008,0x91a1a6,viewerX,.43,-.14,'screen',finish.steel);opticalRing.rotation.x=0;
 box(.045,.34,.045,0x758b94,viewerX,.24,-.19,undefined,finish.steel);
 const {ctx,texture:tex}=screen(.225,.225,viewerX,.43,-.133,'screen',{round:true});
 label(clinical?'CELL IMAGING':'OPTICAL VIEW',.20,.043,viewerX,.287,-.129);
 let key='';
 function refresh(){const s=run.state(),next=[s.slide,s.focus,s.step].join(':');if(next===key)return;key=next;
  const lift=(s.focus-50)*.00035;stage.position.y=.242+lift;stageGlass.position.y=.26+lift;slide.position.set(s.slide?dx:trayX,s.slide?.26+lift:.069,s.slide?.06:.17);specimen.position.y=.264+lift;specimen.visible=s.slide;lamp.material.emissiveIntensity=s.slide?1.3:0;for(const knob of knobs)knob.rotation.y=s.focus/100*6.28;
  ctx.fillStyle=s.slide?'#cbdab2':'#223239';ctx.fillRect(0,0,512,512);
  if(s.slide){ctx.filter='blur('+Math.max(0,Math.abs(s.focus-70)/3-1)+'px)';for(let row=0;row<7;row++)for(let col=0;col<7;col++){const x=col*82-30+(row%2)*24,y=row*78-16;ctx.fillStyle=clinical?'#b8cc95':'#a4c38d';ctx.strokeStyle='#52734a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y+13);ctx.lineTo(x+62,y);ctx.lineTo(x+81,y+33);ctx.lineTo(x+66,y+77);ctx.lineTo(x+10,y+73);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#7c587f';ctx.beginPath();ctx.ellipse(x+40,y+36,9,7,.3,0,Math.PI*2);ctx.fill();}ctx.filter='none';ctx.strokeStyle='#344d42';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(160,390);ctx.lineTo(352,390);for(let i=0;i<=8;i++){ctx.moveTo(160+i*24,381);ctx.lineTo(160+i*24,399);}ctx.stroke();}
  ctx.fillStyle='#142a34cc';ctx.fillRect(90,426,332,36);ctx.font='bold 21px sans-serif';ctx.textAlign='center';ctx.fillStyle='#e0f0e9';ctx.fillText(!s.slide?'INSERT SLIDE':s.sharp?'SHARP IMAGE':'ADJUST FOCUS',256,451);tex.needsUpdate=true;
 }
 refresh();const shell=mountBiologyShell(group,clinical?'cell-imaging-microscope':'compound-microscope',passive);return {group,parts,refresh,dispose(){shell.close();group.removeFromParent();disposeAsset(group);}};
}
export function startWorldMicroscope(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit,reducedMotion=false,onSound=()=>{}}){
 const run=createMicroscopeRun(q);if(!run)return null;
 const view=apparatusMotion(microscopeApparatus(run,q.id==='aqa-bio-0'),{reduced:reducedMotion});mountApparatus(view.group,station,player,scene);
 for(const [mesh,action] of view.parts)register(mesh,action);
 const hud=document.createElement('section');hud.id='world-microscope';hud.setAttribute('aria-label','Microscope controls');hud.innerHTML='<strong>MICROSCOPE · LIVE APPARATUS</strong><p id="wm-step"></p><p id="wm-readings"></p><button id="wm-insert">Insert prepared slide</button><label for="wm-focus">Fine focus adjustment</label><input id="wm-focus" type="range" min="0" max="100" value="15"><output id="wm-value">15%</output><button id="wm-record">Record sharp image</button><button id="wm-measure">Read calibrated image scale</button><button id="wm-analyse" class="primary">Analyse evidence</button><p id="wm-feedback" role="status"></p><div class="wm-exits"><button id="wm-guided">Guided alternative</button><button id="wm-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#wm-'+id);let closed=false;
 function refresh(){const s=run.state();view.refresh();el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total+(s.complete?' · complete':'');el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';el('insert').hidden=s.step!==0;el('focus').disabled=s.step!==1;el('value').textContent=s.focus+'%';el('focus').value=s.focus;el('record').hidden=s.step!==1;el('measure').hidden=s.step!==2||s.complete;el('analyse').hidden=!s.complete;}
 function act(action,value){if(closed)return;const before=run.state();el('feedback').textContent=run.act(action,value);refresh();onSound(apparatusSound(q,action,before,run.state()));}
 function close(){if(closed)return;closed=true;onSound({cue:null,loop:null});for(const mesh of view.parts.keys())unregister(mesh);view.dispose();hud.remove();onExit();}
 el('insert').onclick=()=>act('insert');el('focus').oninput=()=>act('focus',Number(el('focus').value));el('record').onclick=()=>act('record');el('measure').onclick=()=>act('measure');el('analyse').onclick=()=>{if(!run.state().complete)return;const evidence=run.evidence();close();onComplete(evidence);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,group:view.group,parts:view.parts,close,tick:view.tick,act(action){const s=run.state();if(action==='focus')act('focus',s.focus>=100?0:s.focus+5);else if(action==='screen')act(s.step===1?'record':'measure');else act(action);}};
}
