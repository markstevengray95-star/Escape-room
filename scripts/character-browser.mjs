import {chromium} from 'playwright';
import {createServer} from 'vite';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const vite=await createServer({server:{host:'127.0.0.1',port:4178,strictPort:true},plugins:[{name:'character-fixture',configureServer(server){server.middlewares.use('/character-test',(req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><body style="margin:0;background:#24323a"></body></html>');});}}]});
let browser;
try{
 await vite.listen();await mkdir('test-artifacts/characters',{recursive:true});
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const fallback of [false,true]){
  const page=await browser.newPage({viewport:{width:1000,height:700}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  if(fallback)await page.route('**/models/human-rig/**',route=>route.abort());
  await page.goto('http://127.0.0.1:4178/character-test');
  const stats=await page.evaluate(async()=>{
   const THREE=await import('/node_modules/three/build/three.module.js');
   const {createCharacter,animateCharacter,animateConversation}=await import('/src/characters.js');
   const {cast}=await import('/src/npc-model.js');
   const {disposeAsset}=await import('/src/blender-assets.js');
   const scene=new THREE.Scene();scene.background=new THREE.Color(0x263943);
   const camera=new THREE.PerspectiveCamera(36,1000/700,.05,30);camera.position.set(0,1.28,4.4);camera.lookAt(0,.95,0);
   const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(1000,700);document.body.appendChild(renderer.domElement);
   scene.add(new THREE.HemisphereLight(0xf0f6ff,0x657078,2.1));const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(2,4,3);scene.add(key);
   const floor=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshStandardMaterial({color:0x53636a}));floor.rotation.x=-Math.PI/2;scene.add(floor);
   const actors=cast.lab.map((person,i)=>{const a=createCharacter('test-'+i,'lab',()=>true,person);a.group.position.x=i===0?-.48:.48;a.target.copy(a.group.position);scene.add(a.group);return a;});
   const states=await Promise.all(actors.map(a=>a.ready));let finite=true,maxCalls=0,maxTriangles=0;
   function frame(n,reduced=false){for(let i=0;i<actors.length;i++){const a=actors[i];a.target.z=n<30?n*.012:.36;a.targetYaw=i===0?.16:-.16;animateCharacter(a,1/60,!reduced);animateConversation(a,1/60,n*1000/60,.7,!reduced,reduced,true,'positive',{jaw:.75,round:.4});}renderer.render(scene,camera);maxCalls=Math.max(maxCalls,renderer.info.render.calls);maxTriangles=Math.max(maxTriangles,renderer.info.render.triangles);}
   for(let n=0;n<60;n++)frame(n);
   scene.updateMatrixWorld(true);
   const interactions=actors.map(a=>{const center=a.interactionMeshes[0].getWorldPosition(new THREE.Vector3());const ray=new THREE.Raycaster(center.clone().add(new THREE.Vector3(0,0,2)),new THREE.Vector3(0,0,-1));return ray.intersectObjects(a.interactionMeshes,false).length>0;});
   for(const a of actors)a.group.traverse(o=>{if(o.isSkinnedMesh){const p=o.getVertexPosition(0,new THREE.Vector3()).applyMatrix4(o.matrixWorld);finite&&=[p.x,p.y,p.z].every(Number.isFinite)&&p.y>-.3&&p.y<2.1;}});
   frame(60,true);
   const neutral=actors.every(a=>a.face.mouth.morphTargetInfluences.every(w=>w===0)&&a.face.gestureBlend===0);
   const finishDetails=actors.every(a=>{const counts={};a.group.traverse(o=>{counts[o.name]=(counts[o.name]||0)+1;});return counts.NPC_waist===1&&counts.NPC_shoulder===2&&counts.NPC_shoe===2;});
   window.captureSpeaking=()=>{for(let n=61;n<90;n++)frame(n);camera.position.set(0,1.48,3.05);camera.lookAt(0,1.30,.35);renderer.render(scene,camera);};
   window.cleanupCharacters=()=>{for(const a of actors){scene.remove(a.group);disposeAsset(a.group);}renderer.render(scene,camera);const remaining=renderer.info.memory.geometries;disposeAsset(floor);renderer.dispose();return remaining;};
   return {states,finite,interactions,neutral,finishDetails,maxCalls,maxTriangles};
  });
  assert.ok(stats.states.every(s=>s.headLoaded&&s.garment===(fallback?'coat':'rigged')),JSON.stringify(stats));
  assert.ok(stats.finite&&stats.neutral&&stats.finishDetails&&stats.interactions.every(Boolean),JSON.stringify(stats));
  assert.ok(stats.maxCalls<250&&stats.maxTriangles<150000,JSON.stringify(stats));
  await page.screenshot({path:'test-artifacts/characters/'+(fallback?'fallback':'rigged')+'.png'});
  await page.evaluate(()=>window.captureSpeaking());await page.screenshot({path:'test-artifacts/characters/'+(fallback?'fallback':'rigged')+'-conversation.png'});
  const remaining=await page.evaluate(()=>window.cleanupCharacters());assert.ok(remaining<=2,'Character geometries retained: '+remaining);
  assert.deepEqual(errors,[]);console.log(fallback?'Fallback':'Rigged',JSON.stringify(stats));await page.close();
 }
}finally{await browser?.close();await vite.close();}
