import {chromium} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
const vite=await createServer({server:{host:'127.0.0.1',port:4174,strictPort:true},plugins:[{name:'instrument-test-fixture',configureServer(server){server.middlewares.use('/instrument-test',(req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><body><main id="panel"></main></body></html>');});}}]});
let browser;
try{
 await vite.listen();browser=await chromium.launch({headless:true});const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4174/instrument-test');
 await page.evaluate(async()=>{const {openPhysical}=await import('/src/physical-ui.js');const {aqaQuestions}=await import('/src/aqa-missions.js');const {validatePhysical}=await import('/src/physical-model.js');const panel=document.querySelector('#panel');const q=aqaQuestions('lab')[0];window.submissions=[];openPhysical(q.station,q,{panel,show:html=>panel.innerHTML=html,hide:()=>panel.innerHTML='',apply:async(id,value)=>{window.submissions.push(value);return validatePhysical(q,value);}});});
 await page.locator('#instrument-part').click();await page.getByRole('button',{name:'Storage tray'}).click();assert.match(await page.locator('#physical-feedback').textContent(),/not set up/);
 await page.locator('#instrument-part').dragTo(page.locator('[data-destination="Microscope stage"]'));await page.locator('#instrument-value').waitFor();await page.locator('#instrument-record').click();assert.match(await page.locator('#physical-feedback').textContent(),/not set up/);
 await page.locator('#instrument-value').fill('70');await page.locator('#instrument-record').click();await page.getByRole('button',{name:'Read calibrated image scale'}).click();await page.locator('#physical-answer').fill('40');await page.locator('#physical-submit').click();assert.match(await page.locator('#physical-close').textContent(),/Evidence collected/);
 const value=await page.evaluate(()=>window.submissions[0]);assert.deepEqual(value.settings,{'0':'Microscope stage','1':70});assert.deepEqual(errors,[]);
 console.log('Microscope drag, focus, error feedback and validated measurement browser test passed.');
}finally{await browser?.close();await vite.close();}
