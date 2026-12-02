import {apparatusSound} from './apparatus-audio.js';
import {mountChemistryShell} from './chemistry-shell.js';
import {mountApparatus} from './apparatus-installation.js';
import {apparatusMotion} from './apparatus-motion.js';
import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {instrumentKit,finish} from './biology-visual-kit.js';
import {createIndicatorRun} from './world-indicator-model.js';
const bands=[0xd33b37,0xe35030,0xe68b38,0xe6bb43,0xd0ce52,0x9fbd55,0x65aa65,0x389a89,0x3485ad,0x455db4,0x5942a7,0x7542a0,0x923c93,0xa83e8e];
export function indicatorApparatus(run,theme='lab'){
 const group=new THREE.Group(),parts=new Map(),{mesh,box,cyl,ring,vessel,screen,label}=instrumentKit(group,parts);
 // Wet bench, reagent shelf and marine sampling tray have deliberately different silhouettes.
 const passive=[];
 const marine=theme==='ocean',alkali=theme==='chem',sx=marine?.07:alkali?-.075:0,sz=marine?-.015:.06,wx=marine?-.215:.225,wz=marine?.10:.105;
 passive.push(box(.62,.035,.51,marine?0x829ba0:alkali?0xc1b9a5:0xd4d8cf,0,.018,0,undefined,marine?finish.steel:finish.ceramic));
 if(marine){for(const x of [-.30,.30])passive.push(box(.016,.055,.49,0x9fb2b4,x,.052,0,undefined,finish.steel));for(const z of [-.24,.24])passive.push(box(.59,.055,.015,0x9fb2b4,0,.052,z,undefined,finish.steel));}
 else if(alkali){passive.push(box(.56,.035,.16,0xb4a78d,0,.185,-.16,undefined,finish.ceramic));for(const x of [-.25,.25])passive.push(box(.035,.16,.16,0x757c76,x,.10,-.16,undefined,finish.steel));}
 else{passive.push(box(.29,.029,.16,0x6d8183,-.14,.05,-.155,undefined,finish.plastic));}
 const sampleBase=marine?.052:.038;
 box(.145,.045,.15,0x53676c,sx,sampleBase+.022,sz,'prepare',finish.plastic);
 // Open glass test tube, removable dropper and separate waste container.
 const r=.047,h=.245,y=sampleBase+.04;
 const prof=[[0,0],[.028,.002],[r-.004,.012],[r,.026],[r,h],[r-.004,h],[r-.004,.028],[.025,.007],[0,.006]];
 const tube=mesh(new THREE.LatheGeometry(prof.map(([x,y])=>new THREE.Vector2(x,y)),32),0xd9e9e8,sx,y,sz,'prepare',finish.glass);tube.renderOrder=4;
 const liquid=cyl(r-.006,.13,0xb9d4d7,sx,y+.081,sz,'sample',{transparent:true,opacity:.9,roughness:.18,depthWrite:false});liquid.renderOrder=2;
 ring(r,.003,0xc3d7da,sx,y+h,sz,'sample',{...finish.glass,opacity:.75}).renderOrder=5;
 for(let i=0;i<4;i++)box(.012,.0015,.002,0x617479,sx+.018,y+.05+i*.042,sz+r+.001);
 vessel(wx,wz,.066,.065,sampleBase,'waste',0xb1c3c2);
 const reagentY=alkali?.205:marine?.065:.068,reagentZ=alkali?-.16:-.15,ux=-.218,vx=marine?.24:.13;
 function bottle(x,color,action,title){const body=cyl(.043,.115,color,x,reagentY+.057,reagentZ,action,{roughness:.32});cyl(.024,.025,color,x,reagentY+.127,reagentZ,action,finish.plastic);cyl(.032,.026,0x2f4146,x,reagentY+.154,reagentZ,action,finish.rubber);for(let i=0;i<6;i++){const a=i*Math.PI/3;cyl(.003,.023,0x65767a,x+Math.sin(a)*.03,reagentY+.154,reagentZ+Math.cos(a)*.03,action,finish.plastic);}label(title,.077,.035,x,reagentY+.058,reagentZ+.044);}
 bottle(ux,marine?0x5c808c:0x95683e,'universal','INDICATOR');bottle(vx,0xb6d0d9,'water','WATER');
 if(marine){cyl(.057,.16,0x9bbbc5,.215,.14,.10,undefined,finish.plastic);cyl(.046,.025,0x405965,.215,.23,.10,undefined,finish.rubber);label('SAMPLE',.093,.042,.215,.14,.158);}
 const dropper=new THREE.Group();group.add(dropper);function dropPart(geo,c,y,extra){const m=mesh(geo,c,0,y,0,'drop',extra);dropper.add(m);return m;}
 const bulb=dropPart(new THREE.SphereGeometry(.023,16,12),0x725643,.10,finish.rubber);bulb.scale.y=1.35;
 dropPart(new THREE.CylinderGeometry(.008,.006,.10,20),0xd2e1df,.025,{...finish.glass,opacity:.74});
 const tip=dropPart(new THREE.ConeGeometry(.006,.032,16),0xc5dcdf,-.041,finish.glass);tip.rotation.z=Math.PI;
 const falling=mesh(new THREE.SphereGeometry(.0045,12,8),0x936b45,sx,y+h+.12,sz,undefined,{transparent:true,opacity:.85,roughness:.18,depthWrite:false});falling.visible=false;const droplets=[];for(let i=0;i<3;i++)droplets.push(mesh(new THREE.SphereGeometry(.004,8,6),0x976e42,sx,y+h-.005+i*.021,sz));
 // Printed comparison card at bench height rather than a generic rear monitor.
 const cardX=marine?.06:alkali?.08:-.045,cardZ=.22;
 box(.37,.009,.105,marine?0xcbd9d7:0xe9e3d3,cardX,.051,cardZ,undefined,finish.ceramic);
 const {ctx,texture:tex}=screen(.36,.10,cardX,.058,cardZ,'record',{tilt:-Math.PI/2});
 let key='',lastDrops=0,pulse=0;
 function refresh(){const s=run.state(),next=JSON.stringify(s);if(next===key)return;key=next;if(s.drops>lastDrops)pulse=.42;lastDrops=s.drops;liquid.material.color.setHex(s.color);liquid.visible=s.step>0;dropper.visible=!!s.reagent;
 const sample=s.destination==='Sample tube',waste=s.destination==='Waste tray';dropper.position.set(sample?sx:waste?wx:s.reagent==='water'?vx:ux,sample?y+h+.08:waste?sampleBase+.16:reagentY+.24,sample?sz:waste?wz:reagentZ);bulb.material.color.setHex(s.reagent==='water'?0x7495a3:0x725643);
 droplets.forEach((d,i)=>{d.visible=s.observed&&i<Math.min(s.drops,3)&&!s.complete;});
 ctx.fillStyle=marine?'#d8e6e5':'#f1eddf';ctx.fillRect(0,0,512,256);ctx.fillStyle='#2f4144';ctx.textAlign='center';ctx.font='bold 25px sans-serif';ctx.fillText(marine?'MARINE SAMPLE · pH REFERENCE':'UNIVERSAL INDICATOR · pH',256,35);
 for(let i=0;i<14;i++){ctx.fillStyle='#'+bands[i].toString(16).padStart(6,'0');ctx.fillRect(18+i*34,59,32,66);ctx.font='20px sans-serif';ctx.fillStyle='#293c40';ctx.fillText(String(i+1),34+i*34,151);}
 if(s.ph!==null){ctx.strokeStyle='#25393d';ctx.lineWidth=4;ctx.strokeRect(17+(s.ph-1)*34,55,34,74);}
 ctx.fillStyle='#293c40';ctx.font='bold 29px sans-serif';ctx.fillText(s.contaminated?'RESET SAMPLE':s.ph===null?'COMPARE SAMPLE COLOUR':'OBSERVED pH '+s.ph,256,215);tex.needsUpdate=true;}
 refresh();const shell=mountChemistryShell(group,marine?'marine-indicator-tray':alkali?'alkali-indicator-bench':'acid-indicator-rack',passive);return {group,parts,refresh,animate(dt,reduced){if(reduced||pulse<=0){falling.visible=false;bulb.scale.y=1.35;pulse=0;return;}pulse=Math.max(0,pulse-Math.max(0,dt));const t=1-pulse/.42;const s=run.state();const sample=s.destination==='Sample tube';falling.visible=pulse>0;falling.position.set(sample?sx:wx,(sample?y+h+.12:sampleBase+.17)-.10*t,sample?sz:wz);falling.material.color.setHex(s.reagent==='water'?0x99bcca:0x936b45);bulb.scale.y=1.35-.23*Math.sin(t*Math.PI);},dispose(){shell.close();group.removeFromParent();disposeAsset(group);}};
}
export function startWorldIndicator(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit,reducedMotion=false,onSound=()=>{}}){
 const run=createIndicatorRun(q);if(!run)return null;
 const view=apparatusMotion(indicatorApparatus(run,q.id.split('-')[1]),{reduced:reducedMotion});mountApparatus(view.group,station,player,scene);
 for(const [mesh,action] of view.parts)register(mesh,action);
 const hud=document.createElement('section');hud.id='world-indicator';hud.className='world-experiment';hud.setAttribute('aria-label','Indicator experiment controls');
 hud.innerHTML='<strong>INDICATOR TEST · LIVE APPARATUS</strong><p id="wi-step"></p><p id="wi-readings"></p><button id="wi-prepare">Prepare clean sample tube</button><div id="wi-reagents" class="wm-exits"><button id="wi-universal">Universal indicator</button><button id="wi-water">Distilled water</button></div><div id="wi-destinations" class="wm-exits"><button id="wi-sample">Move to sample tube</button><button id="wi-waste">Move to waste tray</button></div><button id="wi-drop">Add a drop</button><button id="wi-record">Record pH observation</button><button id="wi-reset">Rinse and reset sample</button><button id="wi-analyse" class="primary">Analyse evidence</button><p id="wi-feedback" role="status"></p><div class="wm-exits"><button id="wi-guided">Guided alternative</button><button id="wi-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#wi-'+id);let closed=false;
 function refresh(){const s=run.state();view.refresh();el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total+(s.complete?' · complete':'');el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';el('prepare').hidden=s.step!==0;for(const id of ['reagents','destinations','drop','record','reset'])el(id).hidden=s.step!==1;el('universal').setAttribute('aria-pressed',String(s.reagent==='universal'));el('water').setAttribute('aria-pressed',String(s.reagent==='water'));el('sample').setAttribute('aria-pressed',String(s.destination==='Sample tube'));el('waste').setAttribute('aria-pressed',String(s.destination==='Waste tray'));el('analyse').hidden=!s.complete;}
 function act(action,value){if(closed)return;const before=run.state();el('feedback').textContent=run.act(action,value);refresh();onSound(apparatusSound(q,action,before,run.state()));}
 function close(){if(closed)return;closed=true;onSound({cue:null,loop:null});for(const mesh of view.parts.keys())unregister(mesh);view.dispose();hud.remove();onExit();}
 const actions={prepare:['prepare'],universal:['select','universal'],water:['select','water'],sample:['place','Sample tube'],waste:['place','Waste tray'],drop:['drop'],record:['record'],reset:['reset']};
 for(const [id,args] of Object.entries(actions))el(id).onclick=()=>act(...args);
 el('analyse').onclick=()=>{if(!run.state().complete)return;const evidence=run.evidence();close();onComplete(evidence);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,group:view.group,parts:view.parts,close,tick:view.tick,act(action){if(actions[action])act(...actions[action]);}};
}
