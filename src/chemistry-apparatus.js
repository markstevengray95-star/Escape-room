import {mountChemistryShell} from './chemistry-shell.js';
import * as THREE from 'three';
import {instrumentKit,finish} from './biology-visual-kit.js';
import {disposeAsset} from './blender-assets.js';
export function chemistryApparatus(run){
 const group=new THREE.Group(),parts=new Map(),{mesh,box,cyl,ring,vessel,screen,label}=instrumentKit(group,parts),rate=run.state().kind==='rate';
 const passive=[];
 let liquid,baseline,front,spots=[],bubbles=[],readout,secondary;
 if(rate){
  // Asymmetrical clamped conical flask, water bath and a separate timing instrument.
  passive.push(box(.63,.034,.51,0xb8bdb4,0,.017,0,undefined,finish.ceramic));
  box(.30,.08,.27,0xc3c9c4,-.035,.076,.015,'fix',finish.ceramic);
  vessel(-.035,.015,.123,.125,.117,'run',0xb2c9d3);
  const outer=[[0,0],[.071,0],[.077,.005],[.075,.025],[.028,.155],[.024,.19],[.024,.245],[.027,.247],[.027,.253],[.021,.253],[.019,.19],[.023,.154],[.069,.025],[.068,.009],[0,.009]];
  const flask=mesh(new THREE.LatheGeometry(outer.map(([x,y])=>new THREE.Vector2(x,y)),40),0xd1e6e6,-.035,.155,.015,'run',finish.glass);flask.renderOrder=4;
  liquid=mesh(new THREE.LatheGeometry([[0,0],[.066,0],[.069,.016],[.047,.079],[0,.079]].map(([x,y])=>new THREE.Vector2(x,y)),32),0xb5cbd0,-.035,.164,.015,'run',{transparent:true,opacity:.82,roughness:.2,depthWrite:false});liquid.renderOrder=3;
  for(let i=0;i<9;i++)bubbles.push(mesh(new THREE.SphereGeometry(.005,8,6),0xdce9db,-.035+(i%3-1)*.017,.185+Math.floor(i/3)*.02,.018+(i%2)*.012));
  passive.push(box(.16,.033,.20,0x566d74,-.23,.056,-.06,undefined,finish.steel));
  passive.push(cyl(.012,.56,0xa5afb1,-.23,.346,-.09,undefined,finish.steel));
  const arm=cyl(.009,.20,0xa5afb1,-.137,.375,-.09,undefined,finish.steel);arm.rotation.z=Math.PI/2;passive.push(arm);
  passive.push(box(.043,.047,.058,0x687d83,-.23,.375,-.09,undefined,finish.steel));
  const clamp=ring(.029,.006,0x788d92,-.035,.378,.015,'run',finish.steel);
  cyl(.006,.29,0xc5dedf,.055,.333,.055,'temperature',finish.glass);cyl(.002,.18,0xbd6545,.055,.307,.055,'temperature');
  for(let i=0;i<6;i++)box(.009,.0015,.002,0x536168,.061,.24+i*.031,.061);
  box(.16,.094,.135,0x39494e,.221,.085,.135,'record',finish.plastic);
  readout=screen(.135,.065,.221,.089,.204,'record');
  label('STOPWATCH',.13,.028,.221,.142,.20);
  box(.11,.056,.09,0x727e83,.215,.063,-.12,'temperature',finish.plastic);
  secondary=screen(.088,.038,.215,.065,-.073,'temperature');
  for(let i=0;i<2;i++){vessel(.225,-.17+i*.085,.024,.073,.10,i?'change':'fix',0xc3c8ad);}
 }else{
  // Tall developing chamber with suspension clip and no generic monitor.
  passive.push(box(.58,.032,.48,0xd1c9b5,0,.016,0,undefined,finish.ceramic));
  const x=.09,z=-.035,r=.142,h=.43,y=.055;
  const profile=[[0,0],[r-.004,0],[r,.005],[r,h],[r-.004,h],[r-.004,.007],[0,.007]];
  const glass=mesh(new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),40),0xd5e9e8,x,y,z,'level',finish.glass);glass.renderOrder=4;
  ring(r,.004,0xc9d9d7,x,y+h,z,'level',{...finish.glass,opacity:.8});
  passive.push(box(.33,.025,.32,0x798d91,x,.044,z,undefined,finish.steel));
  liquid=cyl(r-.007,1,0x93c4d3,x,y+.007,z,'level',{transparent:true,opacity:.52,depthWrite:false});liquid.renderOrder=2;
  // Physical ruler uses the same 5 mm/10 mm relation as the model.
  const scale=screen(.055,.125,x+r-.023,y+.064,z+.118,'level');const c=scale.ctx;c.fillStyle='#f0e9d7';c.fillRect(0,0,512,256);c.strokeStyle='#384b50';c.fillStyle='#384b50';c.lineWidth=5;c.font='36px sans-serif';for(let mm=0;mm<=30;mm+=5){const yy=235-mm*7;c.beginPath();c.moveTo(18,yy);c.lineTo(215,yy);c.stroke();c.fillText(String(mm),242,yy+9);}scale.texture.needsUpdate=true;
  box(.173,.355,.004,0xf0ead6,x,y+.192,z+.015,'pencil',finish.ceramic);
  baseline=box(.145,.003,.002,0x565b56,x,y+.046,z+.019,'pencil');
  front=box(.145,.002,.002,0x7ba7b1,x,y+.315,z+.019);
  for(let i=0;i<3;i++){const spot=mesh(new THREE.SphereGeometry(.012,14,8),[0x795694,0xc8874e,0x348695][i],x,y+.046,z+.019,'spot');spot.scale.set(1,.7,.12);spots.push(spot);}
  passive.push(box(.22,.018,.025,0x778b90,x,y+h-.013,z,undefined,finish.steel));passive.push(box(.036,.047,.022,0x56686c,x,y+h-.049,z+.015,undefined,finish.steel));
  cyl(r+.007,.018,0x929e9e,x,y+h+.009,z,'run',finish.steel);
  // Separate preparation area with pencil and small capped ink bottle.
  box(.17,.014,.24,0xf5f0e4,-.207,.047,.075,'pencil',finish.ceramic);
  const pencil=cyl(.005,.18,0xd1a359,-.21,.065,.08,'pencil');pencil.rotation.x=Math.PI/2;
  const point=mesh(new THREE.ConeGeometry(.005,.025,12),0x594b3a,-.21,.065,.18,'pencil');point.rotation.x=Math.PI/2;
  cyl(.031,.067,0x554270,-.215,.084,-.14,'spot',finish.plastic);cyl(.023,.024,0x354349,-.215,.128,-.14,'spot',finish.rubber);label('INK',.055,.026,-.215,.085,-.107);
  readout=screen(.19,.09,-.205,.094,.205,'record',{tilt:-.85});
 }
 let last='';
 function refresh(){const s=run.state(),key=JSON.stringify(s);if(last===key)return;last=key;const c=readout.ctx;
 if(rate){
  liquid.material.color.setHex(s.temperature>30?0xc1ae92:0xb5cbd0);bubbles.forEach((b,i)=>b.visible=s.ran&&i<(s.temperature>=40?9:4));
  c.fillStyle='#b9c8ad';c.fillRect(0,0,512,256);c.fillStyle='#25342b';c.font='bold 100px monospace';c.textAlign='center';c.fillText(s.ran?s.endpoint+' s':'— s',256,151);c.font='34px sans-serif';c.fillText('TIME TO ENDPOINT',256,221);
  const t=secondary.ctx;t.fillStyle='#223b38';t.fillRect(0,0,512,256);t.fillStyle='#aee3c6';t.font='bold 115px monospace';t.textAlign='center';t.fillText(s.temperature+'°C',256,160);secondary.texture.needsUpdate=true;
 }else{
  const y=.055,z=-.035;baseline.visible=!!s.baseline;baseline.material.color.setHex(s.baseline==='ink'?0x78548c:0x565b56);front.visible=s.developed;
  const depth=Math.max(.001,s.level*.0035);liquid.scale.y=depth;liquid.position.y=y+.007+depth/2;liquid.visible=s.level>0;
  spots.forEach((p,i)=>{p.visible=s.spot==='Pencil baseline'&&(s.developed||i===0);p.position.y=y+(s.developed?.11+i*.085:.046);});
  c.fillStyle='#f2ecdf';c.fillRect(0,0,512,256);c.fillStyle='#35494c';c.textAlign='center';c.font='bold 36px sans-serif';c.fillText('SAMPLE RECORD',256,51);c.font='32px sans-serif';c.fillText('Solvent: '+s.level+' mm',256,124);c.font='27px sans-serif';c.fillText(s.developed?'Three dye spots':s.level>=10?'Below baseline required':'Prepare paper',256,196);
 }
 readout.texture.needsUpdate=true;}
 refresh();const shell=mountChemistryShell(group,rate?'reaction-rate-stand':'chromatography-chamber',passive);return {group,parts,refresh,dispose(){shell.close();group.removeFromParent();disposeAsset(group);}};
}
