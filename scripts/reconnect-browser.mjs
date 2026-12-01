import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:'4175'},stdio:'inherit'});
let browser;
const base='http://127.0.0.1:4175';
async function api(route,data={},token){const r=await fetch(base+'/api/escape/'+route,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data)});assert.ok(r.ok,route+' '+r.status);return r.json();}
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 const h=await api('create',{size:2,options:{scenario:'lab',mode:'aqa',course:'F',adaptive:true}});
 const a=await api('join',{pin:h.pin,name:'Student A'});await api('join',{pin:h.pin,name:'Student B'});await api('host',{action:'start'},h.token);
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:960,height:640}}),errors=[],phases=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',async r=>{if(r.ok()&&/\/api\/escape\/(view|position)$/.test(r.url())){try{const v=await r.json();phases.push(v.phase);}catch{}}});
 await page.addInitScript(s=>{sessionStorage.setItem('escape-session',JSON.stringify(s));localStorage.setItem('escape-prefs-v1',JSON.stringify({quality:'low',showHands:false}));},a);
 await page.goto(base);await page.locator('#resume-mode').click();await page.locator('#overlay').waitFor({state:'hidden',timeout:30000});
 await page.route('**/api/escape/**',route=>route.abort());
 await page.locator('#connection-notice').waitFor({state:'visible',timeout:15000});assert.match(await page.locator('#connection-notice').textContent(),/retrying/);
 await page.unroute('**/api/escape/**');await page.locator('#connection-notice').waitFor({state:'hidden',timeout:20000});
 assert.equal((await api('host',{action:'pause'},h.token)).phase,'paused');
 await page.getByRole('heading',{name:'Game paused'}).waitFor({timeout:15000});
 assert.equal((await api('host',{action:'resume'},h.token)).phase,'playing');
 const previous=phases.length;
 try{await page.locator('#overlay').waitFor({state:'hidden',timeout:15000});}
 catch(e){console.error('Resume diagnostics:',JSON.stringify({phases:phases.slice(-15),server:(await api('view',{},a.token)).phase,dialog:await page.locator('#dialog-title').textContent().catch(()=>null),errors}));throw e;}
 assert.ok(phases.slice(Math.max(0,previous-1)).includes('playing')||phases.at(-1)==='playing');
 assert.deepEqual(errors,[]);console.log('Browser reconnect, teacher pause and resume passed.');
}finally{await browser?.close();server.kill();}
