import {instrumentMaterial} from './instrument-materials.js';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const palette={lab:[0xd9ddd6,0x697a80],bio:[0xe0e6de,0x78958e],chem:[0xc1b59a,0x6c7775],space:[0x8799ac,0x46576a],blackout:[0x77838b,0x39454b],tomb:[0xae9572,0x6e5942],ocean:[0x80a1a5,0x3c6772],climate:[0xc6d6d9,0x597587]};
export function stationFurniture(p,room){
 const group=new THREE.Group(),parts=[];group.position.set(p.x,0,p.z);
 const [top,frame]=palette[room]||palette.lab,w=p.width,d=p.depth,h=p.surface-.045,style=p.style;
 const box=(name,a,b,c,x,y,z,color,metalness=0,roughness=.55)=>{const m=new THREE.Mesh(new RoundedBoxGeometry(a,b,c,1,Math.min(.012,a/4,b/4,c/4)),instrumentMaterial(color,{metalness,roughness,...(name==='Working surface'&&room==='tomb'?{surface:'stone'}:{})}));m.name=name;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);parts.push(m);return m;};
 const stone=room==='tomb';
 const foot=(x,z)=>{box('Foot',.10,.028,.10,x,.014,z,0x34434a,.18,.78);box('Leg',.058,h-.1,.058,x,(h-.1)/2+.028,z,frame,.45,.43);};
 const legs=()=>{for(const x of [-w/2+.075,w/2-.075])for(const z of [-d/2+.075,d/2-.075])foot(x,z);};
 box('Working surface',w,.065,d,0,h+.0125,0,top,stone?0:.12,stone?.88:.42);
 if(style==='clinical'||style==='wet'||style==='split'){
  legs();
  const side=style==='split'?1:-1;
  box('Storage cabinet',w*.38,h*.75,d*.79,side*w*.25,h*.40,-d*.035,top,.05,.58);
  for(let i=0;i<3;i++){const y=h*.22+i*h*.20;box('Drawer front',w*.34,h*.18,.022,side*w*.25,y,d*.38,frame,.16,.5);box('Pull handle',w*.20,.026,.025,side*w*.25,y+.028,d*.405,0xaab7b8,.65,.33);}
  if(style==='wet')box('Spill lip',w*.94,.035,.028,0,p.surface+.017,-d*.46,frame,.33,.48);
  if(style==='split')box('Lower equipment shelf',w*.48,.034,d*.68,-side*w*.22,h*.27,-.03,frame,.22,.48);
 }else if(style==='track'||style==='board'){
  legs();box('Long support rail',w*.91,.065,.048,0,h*.30,-d*.37,frame,.55,.4);box('Cross brace',.065,.052,d*.82,0,h*.30,0,frame,.55,.4);
  for(const x of [-w*.34,w*.34])box('Mounting strut',.048,.045,d*.86,x,h*.80,0,frame,.55,.4);
 }else if(style==='vertical'){
  legs();for(const x of [-w*.41,w*.41])box('Rear upright',.055,h*.91,.055,x,h*.55,-d*.42,frame,.6,.36);
  box('Frame cross member',w*.88,.06,.05,0,h*.82,-d*.42,frame,.6,.36);
 }else if(style==='industrial'||style==='cabinet'||style==='console'){
  box('Equipment housing',w*.87,h*.86,d*.87,0,h*.48,0,frame,.28,.49);
  box('Front service panel',w*.77,h*.67,.022,0,h*.50,d*.45,top,.16,.48);
  for(let i=0;i<5;i++)box('Ventilation slot',w*.52,.016,.012,0,h*.19+i*.047,d*.468,0x34454d,.2,.6);
  box('Service handle',w*.24,.035,.026,0,h*.75,d*.47,0xa8b4b7,.55,.32);
  if(style==='industrial')for(const x of [-w*.38,w*.38])box('Skid runner',.095,.07,d*.94,x,.035,0,0x47555c,.5,.48);
 }else{
  if(stone){box('Stone plinth',w*.87,h*.90,d*.86,0,h*.48,0,frame,0,.93);box('Stone lip',w*.95,.09,d*.94,0,.075,0,top,0,.92);}
  else {legs();box('Field equipment shelf',w*.86,.04,d*.72,0,h*.35,0,frame,.18,.6);}
 }
 return {group,parts};
}
