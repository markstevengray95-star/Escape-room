import {apparatusSound} from './apparatus-audio.js';
import {mountApparatus} from './apparatus-installation.js';
import {apparatusMotion} from './apparatus-motion.js';
import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {mountEngineeringShell} from './engineering-shell.js';
import {instrumentKit,finish} from './biology-visual-kit.js';
import {chemistryApparatus} from './chemistry-apparatus.js';
import {createAnalysisRun} from './world-analysis-model.js';
export function analysisApparatus(run){
 if(run.state().kind!=='gas')return chemistryApparatus(run);
 const group=new THREE.Group(),parts=new Map(),{box,cyl,screen,label}=instrumentKit(group,parts);
 const shell=mountEngineeringShell(group,'infrared-analyser-rack');
 const sensor=box(.13,.063,.085,0x819ba5,.22,.103,.16,'sensor',finish.plastic);
 const port=cyl(.039,.025,0x8cc6b8,.205,.286,.075,'port',finish.steel);
 box(.065,.026,.045,0x8ec4b0,-.215,.15,.142,'run',finish.plastic);
 box(.065,.026,.045,0xb4b7aa,-.125,.15,.142,'prepare',finish.plastic);
 box(.13,.012,.11,0x8b9fa4,.22,.074,.16,'tray',finish.steel);
 label('SCAN',.06,.026,-.215,.185,.141);label('PREP',.06,.026,-.125,.185,.141);
 const graph=screen(.38,.24,-.065,.384,.132,'record');
 const tag=screen(.29,.043,-.065,.246,.131,'record');
 let last='';
 function refresh(){const s=run.state(),key=JSON.stringify(s);if(key===last)return;last=key;
  sensor.position.set(s.port==='Sample port'?.205:.22,s.port==='Sample port'?.328:.103,s.port==='Sample port'?.075:.16);
  const c=graph.ctx;c.fillStyle='#edf0e5';c.fillRect(0,0,512,256);c.fillStyle='#314447';c.textAlign='center';c.font='bold 24px sans-serif';c.fillText('INFRARED TRANSMITTANCE',256,28);
  c.strokeStyle='#bbc7c2';for(let i=0;i<5;i++){const y=44+i*38;c.beginPath();c.moveTo(50,y);c.lineTo(482,y);c.stroke();}c.strokeStyle='#344c52';c.beginPath();c.moveTo(50,44);c.lineTo(50,196);c.lineTo(482,196);c.stroke();c.font='18px sans-serif';c.fillText('Wavelength →',267,235);
  if(s.scanned){c.strokeStyle='#2f817b';c.lineWidth=3;c.beginPath();c.moveTo(50,68);c.lineTo(187,68);c.bezierCurveTo(208,68,209,170,230,170);c.bezierCurveTo(251,170,251,68,273,68);c.lineTo(482,68);c.stroke();c.fillStyle='#395858';c.fillText('CO₂ band',230,185);}
  graph.texture.needsUpdate=true;const t=tag.ctx;t.fillStyle='#283e48';t.fillRect(0,0,512,256);t.fillStyle='#b1e2cd';t.font='bold 36px sans-serif';t.textAlign='center';t.fillText(s.scanned?'CO₂ DETECTED':s.port==='Sample port'?'SENSOR CONNECTED':'ATTACH CLEAN SENSOR',256,145);tag.texture.needsUpdate=true;
 }refresh();return {group,parts,refresh,dispose(){shell.close();group.removeFromParent();disposeAsset(group);}};
}
export function startWorldAnalysis(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit,reducedMotion=false,onSound=()=>{}}){
 const run=createAnalysisRun(q);if(!run)return null;const view=apparatusMotion(analysisApparatus(run),{reduced:reducedMotion});mountApparatus(view.group,station,player,scene);for(const [m,a] of view.parts)register(m,a);
 const hud=document.createElement('section');hud.id='world-analysis';hud.className='world-experiment';hud.setAttribute('aria-label','Scientific analysis controls');
 hud.innerHTML='<strong id="wa-title"></strong><p id="wa-step"></p><p id="wa-readings"></p><div id="wa-controls"></div><p id="wa-feedback" role="status"></p><button id="wa-reset">Reset investigation</button><button id="wa-analyse" class="primary">Analyse evidence</button><div class="wm-exits"><button id="wa-guided">Guided alternative</button><button id="wa-close">Leave apparatus</button></div>';
 document.body.append(hud);const el=id=>hud.querySelector('#wa-'+id);let closed=false,controlKey='';
 const actionMap={fix:['fix'],change:['change'],pencil:['baseline','pencil'],ink:['baseline','ink'],spot:['spot','Pencil baseline'],solvent:['spot','Solvent reservoir'],prepare:['prepare'],port:['port','Sample port'],tray:['port','Storage tray'],run:['run'],record:['record']};
 function refresh(){const s=run.state();view.refresh();el('title').textContent=run.task.title.toUpperCase()+' · LIVE APPARATUS';el('step').textContent='Step '+Math.min(s.step+1,s.total)+' / '+s.total;el('readings').textContent=s.readings.join(' · ')||'No readings collected yet.';el('analyse').hidden=!s.complete;
 const key=s.kind+':'+s.step;if(key!==controlKey){controlKey=key;const b=(id,label)=>'<button id="wa-'+id+'">'+label+'</button>',range=(id,label,max)=>'<label for="wa-'+id+'">'+label+'</label><input id="wa-'+id+'" type="range" min="0" max="'+max+'" step="1"><output id="wa-value"></output>';
 el('controls').innerHTML=s.complete?'':s.kind==='rate'?(s.step===0?b('fix','Match quantities and concentration'):range('temperature','Water bath temperature (°C)',100)+b('run','Run fresh reaction')+b('record','Record endpoint')+b('change','Change concentration')):s.kind==='chromatography'?(s.step===0?b('pencil','Draw pencil baseline')+b('ink','Draw ink baseline'):s.step===1?b('spot','Spot ink on pencil line')+b('solvent','Put ink into solvent'):range('level','Solvent depth (mm)',30)+b('run','Develop chromatogram')+b('record','Record separated spots')):(s.step===0?b('prepare','Prepare clean gas sensor'):b('port','Connect to sample port')+b('tray','Move sensor to tray')+b('run','Run infrared scan')+b('record','Record gas identification'));
 for(const [id,args] of Object.entries(actionMap)){const btn=el(id);if(btn)btn.onclick=()=>act(...args);}
 for(const id of ['temperature','level']){const input=el(id);if(input)input.oninput=()=>act(id,Number(input.value));}}
 for(const id of ['temperature','level'])if(el(id)){el(id).value=s[id];el('value').textContent=s[id]+(id==='temperature'?' °C':' mm');}}
 function act(a,v){if(closed)return;const before=run.state();el('feedback').textContent=run.act(a,v);refresh();onSound(apparatusSound(q,a,before,run.state()));}
 function close(){if(closed)return;closed=true;onSound({cue:null,loop:null});for(const m of view.parts.keys())unregister(m);view.dispose();hud.remove();onExit();}
 el('reset').onclick=()=>act('reset');el('analyse').onclick=()=>{if(!run.state().complete)return;const e=run.evidence();close();onComplete(e);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,group:view.group,parts:view.parts,close,tick:view.tick,act(a){const s=run.state();if(a==='temperature')act(a,s.temperature>=100?0:s.temperature+5);else if(a==='level')act(a,s.level>=30?0:s.level+5);else if(a==='sensor')act('port',s.port==='Sample port'?'Storage tray':'Sample port');else if(actionMap[a])act(...actionMap[a]);}};
}
