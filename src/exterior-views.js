import * as THREE from 'three';
import {exteriorProfiles,exteriorSites,exteriorMotionAllowed,exteriorTimeStep,scenicRandom} from './exterior-model.js';
const W=768,H=384;
function canvas(){const c=document.createElement('canvas');c.width=W;c.height=H;return c;}
function gradient(ctx,x,y,x2,y2,stops){const g=ctx.createLinearGradient(x,y,x2,y2);stops.forEach(([t,c])=>g.addColorStop(t,c));return g;}
function poly(ctx,points,fill){ctx.fillStyle=fill;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
function hills(ctx,r,base,amplitude,fill){const points=[[0,H]];for(let x=0;x<=W;x+=32)points.push([x,base+Math.sin(x*.012)*amplitude*.35+(r()-.5)*amplitude]);points.push([W,H]);poly(ctx,points,fill);}
function fish(ctx,x,y,s,color,dir=1){
 ctx.save();ctx.translate(x,y);ctx.scale(s*dir,s);ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(0,0,17,5,0,0,Math.PI*2);ctx.fill();poly(ctx,[[-13,0],[-25,-9],[-23,8]],color);poly(ctx,[[-4,-4],[3,-10],[8,-3]],color);ctx.restore();
}
function background(id,site){
 const c=canvas(),ctx=c.getContext('2d'),p=exteriorProfiles[id],r=scenicRandom(site.seed);
 ctx.fillStyle=gradient(ctx,0,0,0,H,[[0,p.sky[0]],[1,p.sky[1]]]);ctx.fillRect(0,0,W,H);
 if(id==='space'){
  for(let i=0;i<310;i++){ctx.globalAlpha=.18+r()*.77;ctx.fillStyle=i%7===0?'#bbdfff':'#eef4ff';const x=r()*W,y=r()*H,size=.45+r()*1.55;ctx.fillRect(x,y,size,size);}ctx.globalAlpha=1;
  const x=site.index%2?565:235,y=H*.91,radius=205;
  ctx.save();ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.clip();
  const g=ctx.createRadialGradient(x-65,y-95,10,x,y,radius);g.addColorStop(0,'#9fcce0');g.addColorStop(.52,'#467ba5');g.addColorStop(1,'#163452');ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  for(let i=0;i<42;i++){const xx=x+(r()-.5)*radius*2,yy=y+(r()-.5)*radius*2;ctx.fillStyle=i%3?'rgba(204,227,227,.17)':'rgba(111,151,111,.45)';ctx.beginPath();ctx.ellipse(xx,yy,12+r()*65,4+r()*20,r()*.7,0,Math.PI*2);ctx.fill();}
  ctx.restore();ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.strokeStyle='#6ab8dc';ctx.lineWidth=2;ctx.stroke();
 }else if(id==='ocean'){
  // Distant rocky silhouettes, near sediment and a few natural-looking fronds.
  hills(ctx,r,255,72,'#234651');hills(ctx,r,304,48,'#203840');hills(ctx,r,352,32,'#172d32');
  for(let i=0;i<28;i++){const x=r()*W,y=H-6-r()*40;ctx.fillStyle=i%2?'#34494b':'#293c40';ctx.beginPath();ctx.ellipse(x,y,8+r()*20,3+r()*8,r()*.6,0,Math.PI*2);ctx.fill();}
  for(let i=0;i<13;i++){const x=r()*W,y=H-14-r()*24;ctx.strokeStyle=i%2?'#4a7770':'#315d58';ctx.lineWidth=1.5+r()*2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+16,y-35,x-7,y-65-r()*25);ctx.stroke();}
  for(let i=0;i<4;i++){const x=r()*W;ctx.fillStyle=gradient(ctx,x,0,x+110,260,[[0,'rgba(170,228,236,.13)'],[1,'rgba(170,228,236,0)']]);poly(ctx,[[x,0],[x+42,0],[x+185,260],[x+75,260]],ctx.fillStyle);}
 }else if(id==='climate'){
  hills(ctx,r,176,95,'#8399b0');hills(ctx,r,218,100,'#b8cad8');hills(ctx,r,258,50,'#e0e9ee');hills(ctx,r,331,23,'#eaf1f4');
  for(let i=0;i<26;i++){const x=r()*W,y=280+r()*H*.25;ctx.fillStyle='rgba(128,161,181,.12)';ctx.fillRect(x,y,8+r()*35,1+r()*2);}
  // Small distant field marker and shelter; restrained scale.
  const x=site.index%2?545:175;ctx.fillStyle='#687e91';ctx.fillRect(x,278,85,35);poly(ctx,[[x-8,278],[x+40,255],[x+92,278]],'#b6c9d5');ctx.fillStyle='#d0e5f1';ctx.fillRect(x+11,288,17,10);ctx.fillRect(x+51,288,17,10);
 }else{
  hills(ctx,r,213,53,p.terrain[0]);hills(ctx,r,294,32,p.terrain[1]);
  if(id==='tomb'){
   for(const [x,y,w] of [[80,240,170],[285,215,190],[520,249,140]]){poly(ctx,[[x,y],[x+w*.50,y-w*.48],[x+w,y]],'#a7865e');poly(ctx,[[x+w*.5,y-w*.48],[x+w,y],[x+w*.60,y]],'#876844');}
   ctx.fillStyle='#c6a77b';ctx.fillRect(0,310,W,74);
  }else{
   const building=id==='bio'?'#a9c6b7':id==='blackout'?'#5b6876':'#7e8b8c';
   for(let i=0;i<5;i++){const x=28+i*153,y=185+r()*44;ctx.fillStyle=building;ctx.fillRect(x,y,115,95);poly(ctx,[[x-5,y],[x+57,y-28],[x+120,y]],'#536a70');for(let k=0;k<3;k++){ctx.fillStyle=id==='blackout'?'#d2ad6d':'#b8d8dc';ctx.fillRect(x+12+k*31,y+16,21,23);}}
   if(id==='blackout'||id==='chem'){for(let i=0;i<3;i++){const x=100+i*265;ctx.fillStyle='#52606a';ctx.fillRect(x,104,16,132);ctx.fillStyle='#abb2ad';ctx.fillRect(x-4,108,24,7);}}
  }
 }
 // Mild vignette and glazing reflection, not a bright screen overlay.
 const vignette=ctx.createRadialGradient(W/2,H/2,H*.12,W/2,H/2,W*.64);vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,0,0,.27)');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);
 return c;
}
function drawView(view,id,t){
 const {ctx,base,site}=view,p=exteriorProfiles[id],r=scenicRandom(site.seed+928);
 ctx.drawImage(base,0,0);
 if(id==='ocean'){for(let i=0;i<11;i++){const dir=i%2?1:-1,s=.48+r()*.68,x=((r()*W+t*(8+i%3*3)*dir)%W+W)%W,y=80+r()*210+Math.sin(t*.5+i)*5;fish(ctx,x,y,s,i%3?'rgba(125,180,185,.62)':'rgba(168,202,193,.52)',dir);}for(let i=0;i<12;i++){const x=r()*W,y=((r()*H-t*12)%H+H)%H;ctx.strokeStyle='rgba(200,236,241,.27)';ctx.beginPath();ctx.arc(x,y,1+r()*3,0,Math.PI*2);ctx.stroke();}}
 else if(id==='climate'){for(let i=0;i<42;i++){const x=(r()*W+t*11)%W,y=(r()*H+t*4)%H;ctx.fillStyle='rgba(250,253,255,.40)';ctx.fillRect(x,y,1+r()*2,1);}}
 else if(id==='space'){for(let i=0;i<10;i++){const x=(r()*W+t*.85)%W,y=r()*H;ctx.fillStyle='rgba(210,230,255,.55)';ctx.fillRect(x,y,1.3,1.3);}}
 else if(id==='tomb'){for(let i=0;i<16;i++){ctx.fillStyle='rgba(233,205,159,.22)';ctx.fillRect((r()*W+t*7)%W,265+r()*95,2,1);}}
 else {for(let i=0;i<5;i++){const x=(r()*W+t*2)%W,y=25+r()*85;ctx.fillStyle='rgba(227,234,232,.16)';ctx.beginPath();ctx.ellipse(x,y,35+r()*30,7+r()*5,0,0,Math.PI*2);ctx.fill();}}
 if(p.kind==='monitor'){ctx.fillStyle='rgba(10,20,26,.85)';ctx.fillRect(0,H-39,W,39);ctx.font='bold 19px sans-serif';ctx.fillStyle='#d6ebea';ctx.fillText(p.label,15,H-13);}
 view.texture.needsUpdate=true;
}
export function buildExteriorViews(layout,scene){
 const root=new THREE.Group();root.name='exterior-views';scene.add(root);const views=[],p=exteriorProfiles[layout.id];
 for(const site of exteriorSites(layout)){
  const group=new THREE.Group();group.position.set(site.x,site.y,site.z);group.rotation.y=site.rotation;root.add(group);
  const display=canvas(),ctx=display.getContext('2d'),texture=new THREE.CanvasTexture(display);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  const backing=new THREE.Mesh(new THREE.BoxGeometry(site.width+.15,site.height+.15,.075),new THREE.MeshStandardMaterial({color:p.frame,roughness:.54,metalness:.30}));group.add(backing);
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(site.width,site.height),new THREE.MeshBasicMaterial({map:texture,fog:true,toneMapped:false}));screen.position.z=.041;group.add(screen);
  const view={site,ctx,texture,base:background(layout.id,site),time:0,elapsed:0};views.push(view);drawView(view,layout.id,0);
 }
 function update(camera,prefs,dt,{active=true,paused=false}={}){
  if(!exteriorMotionAllowed(prefs,active,paused))return;
  let closest=null,distance=Infinity;
  for(const v of views){const d=Math.hypot(camera.x-v.site.x,camera.z-v.site.z);if(d<distance){distance=d;closest=v;}}
  if(!closest||distance>8)return;
  closest.elapsed+=Math.max(0,Math.min(.1,dt||0));const interval=exteriorTimeStep(prefs.quality);
  if(closest.elapsed>=interval){closest.time+=closest.elapsed;closest.elapsed=0;drawView(closest,layout.id,closest.time);}
 }
 return {root,update,snapshot:()=>views.map(v=>({id:v.site.id,time:v.time,kind:v.site.kind}))};
}
