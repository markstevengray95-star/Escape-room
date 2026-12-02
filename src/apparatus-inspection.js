import * as THREE from 'three';
export const inspectionDefaults=Object.freeze({azimuth:0,elevation:.30,zoom:1});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function inspectionPose(state,action,value=0){
 const s={...state};
 if(action==='reset')return {...inspectionDefaults};
 if(action==='orbit')s.azimuth+=Number(value)||0;
 if(action==='tilt')s.elevation=clamp(s.elevation+(Number(value)||0),.05,1.25);
 if(action==='zoom')s.zoom=clamp(s.zoom*(Number(value)>0?Number(value):1),.65,2.5);
 s.azimuth=((s.azimuth+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
 return s;
}
// No additional renderer or copy of the experiment. Borrow the real rig only
// for this synchronous draw, then restore its parent before any game actions.
export function createApparatusInspection({renderer,canvas,worldScene,playerCamera,onChange=()=>{},onAction=()=>{}}){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x253a44);
 const camera=new THREE.PerspectiveCamera(36,1,.02,100),ray=new THREE.Raycaster();
 scene.add(new THREE.HemisphereLight(0xf4fbff,0x8b9c9e,2.2));
 const key=new THREE.DirectionalLight(0xfff7e8,3.0),fill=new THREE.DirectionalLight(0xd3edff,1.2);scene.add(key,fill);
 let run=null,enabled=false,pose={...inspectionDefaults},drag=null,suppressClick=false,button=null,controls=null,status=null;
 const update=()=>{if(status)status.textContent='Zoom '+Math.round(pose.zoom*100)+'%';};
 function change(action,value){pose=inspectionPose(pose,action,value);update();}
 function toggle(next=!enabled){if(!run)return;enabled=!!next;drag=null;suppressClick=false;pose={...inspectionDefaults};if(enabled&&document.pointerLockElement===canvas)document.exitPointerLock();button.textContent=enabled?'Return to room view':'Inspect apparatus';button.setAttribute('aria-pressed',String(enabled));controls.hidden=!enabled;document.body.classList.toggle('apparatus-inspecting',enabled);onChange(enabled);update();}
 function attach(experiment){
  detach();run=experiment;
  const row=document.createElement('div');row.className='apparatus-inspection-toggle';
  button=document.createElement('button');button.type='button';button.id='apparatus-inspect';button.textContent='Inspect apparatus';button.setAttribute('aria-pressed','false');button.onclick=()=>toggle();row.append(button);
  controls=document.createElement('div');controls.id='apparatus-inspection-controls';controls.hidden=true;controls.setAttribute('role','group');controls.setAttribute('aria-label','Close-up camera controls');
  const instructions=document.createElement('p');instructions.textContent='Drag to rotate · scroll to zoom · click a control to operate it. The experiment and timer continue.';controls.append(instructions);
  const actions=[['Rotate left','orbit',-.28],['Rotate right','orbit',.28],['View higher','tilt',.17],['View lower','tilt',-.17],['Zoom in','zoom',1.2],['Zoom out','zoom',1/1.2],['Reset view','reset',0]];
  for(const [label,action,value] of actions){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>change(action,value);controls.append(b);}
  status=document.createElement('output');status.setAttribute('aria-live','polite');controls.append(status);row.append(controls);experiment.hud.prepend(row);update();
 }
 function detach(){if(run){if(enabled)toggle(false);button?.parentElement?.remove();}run=null;enabled=false;button=controls=status=null;drag=null;suppressClick=false;}
 function frameCamera(){
  const g=run.group;g.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(g);
  const centre=b.getCenter(new THREE.Vector3()),size=b.getSize(new THREE.Vector3());const radius=Math.max(.35,size.length()/2);
  const rect=canvas.getBoundingClientRect();camera.aspect=Math.max(.1,rect.width/Math.max(1,rect.height));camera.updateProjectionMatrix();
  const vfov=THREE.MathUtils.degToRad(camera.fov)/2,hfov=Math.atan(Math.tan(vfov)*camera.aspect);
  const distance=Math.max(radius*1.15,radius/Math.sin(Math.min(vfov,hfov))*.92/pose.zoom);
  const heading=g.rotation.y+pose.azimuth,cos=Math.cos(pose.elevation);
  camera.position.copy(centre).add(new THREE.Vector3(Math.sin(heading)*cos,Math.sin(pose.elevation),Math.cos(heading)*cos).multiplyScalar(distance));camera.lookAt(centre);camera.updateMatrixWorld(true);
  key.position.copy(centre).add(new THREE.Vector3(2,3,3));fill.position.copy(centre).add(new THREE.Vector3(-2,2,-2));key.target.position.copy(centre);fill.target.position.copy(centre);
 }
 function render(){if(!enabled||!run)return false;frameCamera();const group=run.group,parent=group.parent;if(!parent)return false;scene.environment=worldScene.environment;scene.environmentIntensity=worldScene.environmentIntensity;scene.add(group);try{renderer.render(scene,camera);}finally{parent.add(group);}return true;}
 function pick(e){if(!enabled||!run)return;frameCamera();const rect=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};const hits=ray.intersectObjects([...run.parts.keys()].filter(visible),false);if(hits.length){const action=run.parts.get(hits[0].object);if(action)onAction(action);}}
 canvas.addEventListener('pointerdown',e=>{if(!enabled)return;e.preventDefault();e.stopImmediatePropagation();drag={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0};canvas.setPointerCapture?.(e.pointerId);},true);
 canvas.addEventListener('pointermove',e=>{if(!enabled||drag?.id!==e.pointerId)return;e.preventDefault();e.stopImmediatePropagation();const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.distance+=Math.abs(dx)+Math.abs(dy);if(drag.distance>4){change('orbit',-dx*.009);change('tilt',dy*.007);}drag.x=e.clientX;drag.y=e.clientY;},true);
 canvas.addEventListener('pointerup',e=>{if(!enabled)return;e.preventDefault();e.stopImmediatePropagation();if(drag?.id===e.pointerId&&drag.distance<=4)pick(e);drag=null;suppressClick=true;},true);
 for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{drag=null;});
 canvas.addEventListener('click',e=>{if(enabled||suppressClick){suppressClick=false;e.preventDefault();e.stopImmediatePropagation();}},true);
 canvas.addEventListener('wheel',e=>{if(!enabled)return;e.preventDefault();change('zoom',Math.exp(-Math.max(-100,Math.min(100,e.deltaY))*.003));},{passive:false});
 return {attach,detach,toggle,render,get active(){return enabled;},get state(){return {...pose};}};
}
