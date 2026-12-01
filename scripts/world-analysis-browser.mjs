import {chromium} from 'playwright';import {createServer} from 'vite';import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const vite=await createServer({server:{host:'127.0.0.1',port:4187,strictPort:true},plugins:[{name:'analysis-fixture',configureServer(server){server.middlewares.use('/analysis-test',(req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><body></body></html>');});}}]});
let browser;
try{await vite.listen();browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});mkdirSync('test-artifacts/experiments',{recursive:true});
 for(const [scenario,index] of [['chem',6],['chem',7],['climate',1]]){
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4187/analysis-test');
 await page.evaluate(async([scenario,index])=>{const THREE=await import('/node_modules/three/build/three.module.js');const {startWorldAnalysis}=await import('/src/world-analysis.js');const {aqaQuestions}=await import('/src/aqa-missions.js');const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(45,1,.1,20);camera.position.set(0,1.8,2);camera.lookAt(0,1.4,0);const renderer=new THREE.WebGLRenderer();renderer.setSize(500,500);document.body.append(renderer.domElement);scene.add(new THREE.HemisphereLight(0xffffff,0x444444,2));window.registered=new Set();window.run=startWorldAnalysis({...aqaQuestions(scenario)[index],physical:true},{scene,station:{id:'analysis',x:0,z:0},player:camera.position,register:m=>registered.add(m),unregister:m=>registered.delete(m),onComplete:e=>window.evidence=e,onFallback:()=>{},onExit:()=>{}});window.draw=()=>renderer.render(scene,camera);draw();},[scenario,index]);
 const click=id=>page.locator('#wa-'+id).click();
 if(index===6){await click('fix');await click('run');await click('record');await page.locator('#wa-temperature').fill('40');await click('run');}
 else if(index===7){await click('ink');assert.match(await page.locator('#wa-feedback').textContent(),/pencil/);await click('pencil');await click('spot');await page.locator('#wa-level').fill('5');await click('run');}
 else{await click('prepare');await click('port');await click('run');}
 await page.evaluate(()=>draw());await page.screenshot({path:'test-artifacts/experiments/'+scenario+'-'+index+'.png'});await click('record');await click('analyse');
 assert.equal(await page.evaluate(()=>registered.size),0);assert.equal(await page.locator('#world-analysis').count(),0);assert.deepEqual(errors,[]);await page.close();
 }console.log('All three final apparatus fixtures passed');
}finally{await browser?.close();await vite.close();}
