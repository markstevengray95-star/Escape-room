import {chromium} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
const vite=await createServer({server:{host:'127.0.0.1',port:4186,strictPort:true},plugins:[{name:'data-fixture',configureServer(server){server.middlewares.use('/data-test',(req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><body></body></html>');});}}]});
let browser;
try{
 await vite.listen();browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const index of [2,6]){
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4186/data-test');
 await page.evaluate(async index=>{const THREE=await import('/node_modules/three/build/three.module.js');const {startWorldData}=await import('/src/world-data.js');const {aqaQuestions}=await import('/src/aqa-missions.js');const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(45,1,.1,20);camera.position.set(0,1.8,2);camera.lookAt(0,1.4,0);const renderer=new THREE.WebGLRenderer();renderer.setSize(500,500);document.body.append(renderer.domElement);scene.add(new THREE.HemisphereLight(0xffffff,0x444444,2));window.registered=new Set();window.run=startWorldData({...aqaQuestions('space')[index],physical:true},{scene,station:{id:'data',x:0,z:0},player:camera.position,register:m=>registered.add(m),unregister:m=>registered.delete(m),onComplete:e=>window.evidence=e,onFallback:()=>{},onExit:()=>{}});window.draw=()=>renderer.render(scene,camera);draw();},index);
 await page.locator('#wl-zero').click();await page.locator('#wl-start').click();await page.evaluate(()=>run.act('advance'));await page.locator('#wl-record').click();assert.match(await page.locator('#wl-feedback').textContent(),/elapsed time/);
 await page.locator('#wl-time').fill(index===2?'40':'4');assert.match(await page.locator('#wl-meter').textContent(),index===2?/250 W/:/12 m\/s/);await page.evaluate(()=>draw());await page.locator('#wl-record').click();await page.locator('#wl-analyse').click();
 const result=await page.evaluate(()=>({evidence:window.evidence,registered:registered.size}));assert.equal(result.evidence.actions.length,3);assert.equal(result.evidence.settings[2],index===2?40:4);assert.equal(result.registered,0);assert.equal(await page.locator('#world-data').count(),0);assert.deepEqual(errors,[]);await page.close();
 }console.log('Data logging, velocity and energy readings and cleanup passed');
}finally{await browser?.close();await vite.close();}
