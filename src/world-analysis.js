import * as THREE from 'three';
import {disposeAsset} from './blender-assets.js';
import {chemistryApparatus} from './chemistry-apparatus.js';
import {createAnalysisRun} from './world-analysis-model.js';
export function analysisApparatus(run){
 if(run.state().kind!=='gas')return chemistryApparatus(run);
 const group=new THREE.Group(),parts=new Map(),kind=run.state().kind;
 const mesh=(geo,c,x,y,z,a,extra={})=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:c,roughness:.55,...extra}));m.position.set(x,y,z);group.add(m);if(a)parts.set(m,a);return m;};
 const box=(w,h,d,c,x,y,z,a,e)=>mesh(new THREE.BoxGeometry(w,h,d),c,x,y,z,a,e);
 const cyl=(r,h,c,x,y,z,a,e)=>mesh(new THREE.CylinderGeometry(r,r,h,32),c,x,y,z,a,e);
 box(.7,.06,.52,0x465e67,0,.03,0);
 const rim=(r,x,y,z)=>{const m=mesh(new THREE.TorusGeometry(r,.0045,10,32),0xb7d2d9,x,y,z,undefined,{roughness:.25,metalness:.12});m.rotation.x=Math.PI/2;return m;};
 box(.23,.025,.15,0x657e89,0,.083,-.20);box(.035,.40,.035,0x637983,0,.31,-.215);
 let sensor;
  box(.26,.19,.21,0x607982,-.12,.17,.04,'prepare');cyl(.055,.035,0x9dc9bf,.07,.22,.04,'port');
  sensor=box(.16,.075,.09,0x738995,.23,.13,.17,'sensor');for(let i=0;i<5;i++)box(.013,.006,.075,0x314953,-.19+i*.028,.268,.04);box(.13,.025,.11,0x8499a0,.23,.08,.17,'tray');
  box(.09,.025,.06,0x8bd6b9,-.14,.285,.04,'run');
 const c=document.createElement('canvas');c.width=512;c.height=320;const ctx=c.getContext('2d'),tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const screen=new THREE.Mesh(new THREE.PlaneGeometry(.60,.375),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));screen.position.set(0,.68,-.21);group.add(screen);parts.set(screen,'record');box(.63,.40,.024,0x253d47,0,.68,-.225);
 let last='';
 function refresh(){const s=run.state(),key=JSON.stringify(s);if(key===last)return;last=key;
 ctx.fillStyle='#142a34';ctx.fillRect(0,0,512,320);ctx.fillStyle='#d8ece7';ctx.textAlign='center';ctx.font='bold 24px sans-serif';ctx.fillText(kind==='rate'?'REACTION RATE':kind==='chromatography'?'CHROMATOGRAPHY':'INFRARED GAS ANALYSIS',256,34);
 ctx.font='22px sans-serif';ctx.fillStyle='#9ce5cf';
 sensor.position.set(s.port==='Sample port'?.08:.23,s.port==='Sample port'?.25:.13,s.port==='Sample port'?.04:.17);ctx.fillText(s.scanned?'CO₂ absorption detected':s.port==='Sample port'?'Sensor connected':'Attach clean sensor',256,92);if(s.scanned){ctx.strokeStyle='#9ce5cf';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(44,150);ctx.lineTo(180,150);ctx.quadraticCurveTo(220,270,260,150);ctx.lineTo(468,150);ctx.stroke();ctx.font='16px sans-serif';ctx.fillText('Illustrative infrared absorption band',256,240);ctx.fillText('Wavelength →',256,263);}
 ctx.fillStyle='#d8ece7';ctx.font='18px sans-serif';ctx.fillText(s.complete?'READINGS COMPLETE':'SIMULATED APPARATUS',256,292);tex.needsUpdate=true;}
 refresh();return {group,parts,refresh,dispose(){group.removeFromParent();disposeAsset(group);}};
}
export function startWorldAnalysis(q,{scene,station,player,register,unregister,onComplete,onFallback,onExit}){
 const run=createAnalysisRun(q);if(!run)return null;const view=analysisApparatus(run);view.group.position.set(station.x,1.10,station.z);view.group.rotation.y=Math.atan2(player.x-station.x,player.z-station.z);scene.add(view.group);for(const [m,a] of view.parts)register(m,a);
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
 function act(a,v){if(closed)return;el('feedback').textContent=run.act(a,v);refresh();}
 function close(){if(closed)return;closed=true;for(const m of view.parts.keys())unregister(m);view.dispose();hud.remove();onExit();}
 el('reset').onclick=()=>act('reset');el('analyse').onclick=()=>{if(!run.state().complete)return;const e=run.evidence();close();onComplete(e);};el('guided').onclick=()=>{close();onFallback();};el('close').onclick=close;
 refresh();return {hud,station,close,act(a){const s=run.state();if(a==='temperature')act(a,s.temperature>=100?0:s.temperature+5);else if(a==='level')act(a,s.level>=30?0:s.level+5);else if(a==='sensor')act('port',s.port==='Sample port'?'Storage tray':'Sample port');else if(actionMap[a])act(...actionMap[a]);}};
}
