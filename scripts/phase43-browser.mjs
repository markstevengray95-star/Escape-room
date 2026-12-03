import {chromium} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
// Test-only state fixture skips repeating every scientific question; production
// controls, state transitions, camera, notebook and modal logic remain unchanged.
const fixture=`
import {verifiedRecord} from './scientific-evidence.js';
globalThis.__phase43={
  status(){return {running,cinema:cinema.active,position:camera.position.toArray(),seed:variant.replaySeed,linked:!!state.linkedReview,repairs:state.repairs||[],searched:state.searched||[],machinery:environmentMachinery?.snapshot()||[],hands:firstPersonHands.snapshot()};},
  handGesture(){firstPersonHands.trigger('press');return firstPersonHands.snapshot().action;},
  storage(){const p=environmentSites(layout,variant.replaySeed)[0];camera.position.set(p.x+p.side*.86,1.65,p.z);return {id:p.id,recordId:p.recordId,title:p.title};},
  async openStorage(){const p=environmentSites(layout,variant.replaySeed)[0];await apply(p.id);return environmentModels.get(p.id).contents.visible;},
  readStorage(){return openEnvironmentRecord(environmentSites(layout,variant.replaySeed)[0]);},
  npc(){talkToNPC('npc-0','evidence');},
  prepareReview(){const review=linkedReview(state,variant);for(const x of review.sources){state={...state,solved:[...new Set([...state.solved,x.station])],scientificEvidence:{...state.scientificEvidence,[x.station]:verifiedRecord(variant.questions[x.station])}};}sync();const p=stations.find(x=>x.id===review.station);camera.position.set(p.x,1.65,p.z);openLinkedReview();return linkedReview(state,variant).sources.map(x=>x.record.conclusion);},
  prepareRepairs(){state={...state,door:true,power:true,note:true,archive:true,archiveGate:true,solved:[...required(variant)]};sync();openRepairConsole();}
};
`;
const vite=await createServer({server:{host:'127.0.0.1',port:4193,strictPort:true},plugins:[{name:'phase43-test-fixture',enforce:'pre',transform(code,id){if(id.split('?')[0].endsWith('/src/main.js'))return {code:code+'\n'+fixture,map:null};}}]});
let browser;
try{
 await vite.listen();browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'no-preference'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4193');await page.locator('#home-settings').click();await page.locator('#quality').selectOption('low');await page.locator('#settings-done').click();
 await page.locator('#solo-mode').click();await page.locator('[data-solo="lab"]').click();await page.locator('#solo-cinema').check();await page.locator('#start').click();
 const before=await page.evaluate(()=>{const s=__phase43.status();document.querySelector('#skip-intro')?.click();return s;});assert.ok(before.cinema||before.running);
 mkdirSync('test-artifacts/phase43',{recursive:true});// Introduction may finish naturally on a slow software renderer. Capture and skip in one browser task when still present.
 await page.evaluate(()=>document.querySelector('#skip-intro')?.click());await page.locator('#overlay').waitFor({state:'hidden'});const after=await page.evaluate(()=>__phase43.status());assert.equal(after.running,true);assert.equal(after.cinema,false);assert.deepEqual(after.position,before.position);assert.ok(after.seed>0);assert.equal(await page.evaluate(()=>__phase43.handGesture()),'press');
 const storage=await page.evaluate(()=>__phase43.storage());assert.equal(await page.evaluate(()=>__phase43.openStorage()),true);await page.evaluate(()=>__phase43.readStorage());await page.locator('#dialog-title').waitFor();assert.equal(await page.locator('#dialog-title').textContent(),storage.title);assert.ok((await page.evaluate(()=>__phase43.status())).searched.includes(storage.recordId));await page.screenshot({path:'test-artifacts/phase43/storage-record.png'});await page.locator('#close').click();
 const values=await page.evaluate(()=>__phase43.prepareReview());await page.locator('#linked-submit').waitFor();for(const [i,value] of values.entries())await page.locator('input[name="linked-'+i+'"]').filter({}).evaluateAll((els,v)=>{const e=els.find(x=>x.value===v);if(!e)throw Error('Missing review choice');e.click();},value);
 await page.locator('#linked-submit').click();assert.equal((await page.evaluate(()=>__phase43.status())).linked,true);await page.screenshot({path:'test-artifacts/phase43/linked-review.png'});await page.locator('#close').click();
 await page.evaluate(()=>__phase43.npc());await page.locator('[data-npc-topic="recovery"]').click();assert.match(await page.locator('.npc-conversation').textContent(),/systems are online/);// Audit desktop and mobile caption spacing, including a long subtitle.
 const captionLayout=async()=>page.evaluate(()=>{const c=document.querySelector('#director-caption'),p=document.querySelector('#panel');c.hidden=false;c.querySelector('strong').textContent='Mission control';c.querySelector('span').textContent='This simulated system is ready for activation. Complete the remaining assigned investigations and verify your evidence before returning to the control chamber.';const a=c.getBoundingClientRect(),b=p.getBoundingClientRect();return {captionBottom:a.bottom,panelTop:b.top,panelBottom:b.bottom,viewport:innerHeight};});
 for(const viewport of [{width:1280,height:800},{width:390,height:700},{width:800,height:360}]){
  await page.setViewportSize(viewport);const a=await captionLayout();assert.ok(a.captionBottom<=a.panelTop+1,JSON.stringify(a));assert.ok(a.panelBottom<=a.viewport+1,JSON.stringify(a));
 }
 await page.setViewportSize({width:1280,height:800});await captionLayout();await page.screenshot({path:'test-artifacts/phase43/personnel.png'});await page.locator('#close').click();
 await page.evaluate(()=>__phase43.prepareRepairs());await page.locator('[data-repair="supply"]').click();for(const step of ['fit','link','verify']){await page.locator('#repair-component').click();await page.locator('[data-socket="'+step+'"]').click();}assert.ok((await page.evaluate(()=>__phase43.status())).repairs.includes('supply'));await page.waitForFunction(()=>__phase43.status().machinery.find(m=>m.id==='supply')?.status==='online');await page.locator('#repair-controls').waitFor();await page.screenshot({path:'test-artifacts/phase43/repair-complete.png'});await page.locator('#close').click();
 await page.locator('#notebook').click();assert.match(await page.locator('#panel').textContent(),/MISSION VARIATION/);assert.match(await page.locator('#panel').textContent(),/Linked review complete/);assert.match(await page.locator('#panel').textContent(),/Recovered storage records · 1\/3/);assert.deepEqual(errors,[]);console.log('Phase 43 solo UI: cinematic skip, optional record, linked review, contextual NPC, physical repair and replay notebook passed');
}finally{await browser?.close();await vite.close();}
