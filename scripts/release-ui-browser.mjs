import {existsSync} from 'node:fs';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:'4176'},stdio:'inherit'});
let browser;
try{
 const base='http://127.0.0.1:4176';
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base);await page.locator('#home-guide').waitFor();
 assert.equal(await page.locator('#hud').evaluate(el=>el.inert),true);
 assert.equal(await page.evaluate(()=>document.activeElement.id),'dialog-title');
 await page.keyboard.press('Shift+Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'home-settings');await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'join-mode');
 await page.locator('#home-guide').click();assert.equal(await page.locator('#dialog-title').textContent(),'How to play');await page.locator('#guide-back').click();
 await page.locator('#host-mode').click();assert.equal(await page.locator('#mission-options').isVisible(),true);await page.locator('#mode').selectOption('custom');assert.equal(await page.locator('#mission-options').isVisible(),false);assert.equal(await page.locator('#custom-fields').isVisible(),true);await page.locator('#mode').selectOption('aqa');assert.equal(await page.locator('#mission-options').isVisible(),true);await page.locator('#back').click();
 await page.locator('#solo-mode').click();await page.locator('[data-solo="ocean"]').click();await page.locator('#start').click();await page.locator('#overlay').waitFor({state:'hidden'});
 if(existsSync('public/models/hero-finish/manifest.json'))await page.waitForFunction(()=>document.querySelector('#asset-status').dataset.heroLoaded==='2',null,{timeout:30000});
 assert.equal(await page.locator('#hud').evaluate(el=>el.inert),false);await page.locator('#game-help').click();assert.equal(await page.locator('#dialog-title').textContent(),'How to play');await page.locator('#guide-back').click();
 assert.equal(await page.locator('#hud').evaluate(el=>el.inert),false);
 const rects=await page.locator('.top button:visible').evaluateAll(elements=>elements.map(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};}));assert.ok(rects.every(r=>r.left>=0&&r.right<=390&&r.top>=0&&r.bottom<=844),'mobile HUD fits viewport');assert.deepEqual(errors,[]);
 console.log('Mobile menus, keyboard focus trap, setup controls and in-game help passed.');
}finally{await browser?.close();server.kill();}
