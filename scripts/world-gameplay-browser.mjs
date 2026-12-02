import {chromium} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
// This camera fixture exists exclusively in the test server. The game still uses the
// actual scene, raycast, keyboard input, station dispatch, answer validation and notebook.
const cameraFixture=`
globalThis.__experimentFixture={
 aimStation(id){
  const station=stations.find(s=>s.id===id);if(!station)throw Error('Unknown station '+id);
  scene.updateMatrixWorld(true);
  for(const radius of [1.25,1.55,1.9,2.3])for(let i=0;i<16;i++){
   const a=i*Math.PI/8,x=station.x+radius*Math.sin(a),z=station.z+radius*Math.cos(a);
   if(boxes.some(b=>Math.abs(x-b.x)<b.w/2+.30&&Math.abs(z-b.z)<b.d/2+.30))continue;
   camera.position.set(x,1.65,z);
   for(const y of [1.38,1.7,.85,1.95]){
    const v=new THREE.Vector3(station.x-x,y-1.65,station.z-z).normalize();
    yaw=Math.atan2(-v.x,-v.z);pitch=Math.asin(v.y);camera.rotation.set(pitch,yaw,0);camera.updateMatrixWorld();
    if(lookTarget()?.id===id){canvas.focus();return true;}
   }
  }return false;
 },
 status(){return {position:camera.position.toArray(),inspection:apparatusInspection.active,inspectionState:apparatusInspection.state,active:worldExperiment?.station.id||null,worldTargets:[...targets.values()].filter(t=>t.id.startsWith('world-experiment:')).length,solved:[...state.solved]};},
 leaveRange(){const p=worldExperiment?.station;if(!p)return;camera.position.set(p.x+4,1.65,p.z);}
};
`;
const vite=await createServer({server:{host:'127.0.0.1',port:4188,strictPort:true},plugins:[{name:'phase40-gameplay-fixture',enforce:'pre',transform(code,id){if(id.split('?')[0].endsWith('/src/main.js'))return {code:code+'\n'+cameraFixture,map:null};}}]});
let browser;
try{
 await vite.listen();browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4188');await page.locator('#home-settings').click();await page.locator('#quality').selectOption('low');await page.locator('#settings-done').click();
 await page.locator('#solo-mode').click();await page.locator('[data-solo="lab"]').click();await page.locator('#solo-gear').uncheck();await page.locator('#solo-mystery').uncheck();await page.locator('#solo-branch').uncheck();await page.locator('#solo-adaptive').uncheck();await page.locator('#start').click();await page.locator('#overlay').waitFor({state:'hidden'});
 mkdirSync('test-artifacts/experiments',{recursive:true});
 const open=async(id,selector)=>{assert.equal(await page.evaluate(id=>__experimentFixture.aimStation(id),id),true,'Raycast to '+id);await page.keyboard.press('e');await page.locator(selector).waitFor({state:'visible'});assert.equal(await page.evaluate(()=>__experimentFixture.status().active),id);};
 await open('indicator','#world-indicator');const before=await page.evaluate(()=>__experimentFixture.status());await page.locator('#apparatus-inspect').click();await page.getByRole('button',{name:'Rotate right',exact:true}).click();await page.getByRole('button',{name:'Zoom in',exact:true}).click();const inspected=await page.evaluate(()=>__experimentFixture.status());assert.equal(inspected.inspection,true);assert.ok(inspected.inspectionState.zoom>1);assert.deepEqual(inspected.position,before.position);await page.screenshot({path:'test-artifacts/experiments/game-inspection.png'});await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>__experimentFixture.status().inspection),false);await page.keyboard.press('Escape');await page.locator('#world-indicator').waitFor({state:'detached'});assert.equal(await page.evaluate(()=>__experimentFixture.status().worldTargets),0);
 await open('indicator','#world-indicator');await page.evaluate(()=>__experimentFixture.leaveRange());await page.locator('#world-indicator').waitFor({state:'detached'});assert.equal(await page.evaluate(()=>__experimentFixture.status().worldTargets),0);
 await open('indicator','#world-indicator');
 for(const id of ['prepare','universal','sample','drop','record'])await page.locator('#wi-'+id).click();
 await page.screenshot({path:'test-artifacts/experiments/game-indicator.png'});await page.locator('#wi-analyse').click();await page.locator('#physical-close').waitFor();assert.match(await page.locator('.physical-readings').textContent(),/pH 3/);
 await page.getByRole('button',{name:'Alkaline',exact:true}).click();assert.match(await page.locator('#physical-feedback').textContent(),/Reconsider/);
 await page.getByRole('button',{name:'Acidic',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#physical-close')?.textContent.includes('Evidence collected'));await page.locator('#physical-close').click();
 assert.ok((await page.evaluate(()=>__experimentFixture.status().solved)).includes('indicator'));
 await open('microscope','#world-microscope');await page.locator('#wm-insert').click();await page.locator('#wm-focus').fill('70');await page.locator('#wm-record').click();await page.locator('#wm-measure').click();await page.screenshot({path:'test-artifacts/experiments/game-microscope.png'});await page.locator('#wm-analyse').click();
 const text=await page.locator('.physical-readings').textContent(),width=Number(text.match(/Image width:\s*(\d+) mm/)[1]);await page.locator('#physical-answer').fill(String(width*1000/300));await page.locator('#physical-submit').click();await page.waitForFunction(()=>document.querySelector('#physical-close')?.textContent.includes('Evidence collected'));await page.locator('#physical-close').click();
 await page.locator('#notebook').click();assert.equal(await page.locator('.experiment-record').count(),2);await page.locator('.experiment-record summary').first().click();assert.match(await page.locator('.experiment-record[open]').textContent(),/Verified conclusion/);await page.screenshot({path:'test-artifacts/experiments/game-notebook.png'});
 assert.deepEqual(errors,[]);console.log('Actual room raycast, escape/range cleanup, two science submissions and notebook verified');
}finally{await browser?.close();await vite.close();}
