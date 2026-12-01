// Stable appearance choices and facial controls for fictional NPCs.
// The audio input is an amplitude envelope, not phoneme timing.
import {characterSeed} from './character-motion.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function appearanceFor(name){
 const s=characterSeed(name),t=characterSeed(name+'-appearance');
 return {width:.94+.12*s,height:.97+.07*t,depth:.96+.08*t,
  hairstyle:['cropped','side-part','swept','rounded'][Math.min(3,Math.floor(t*4))],
  glasses:characterSeed(name+'-glasses')>.73,iris:[0x40352d,0x625343,0x4b5d55,0x52636e][Math.floor(characterSeed(name+'-iris')*4)]};
}
export function faceControls({time=0,seed=0,opening=0,speaking=false,near=false,reduced=false,emotion='neutral',articulation=null}={}){
 if(reduced)return {jaw:0,round:0,smile:0,brow:0,gazeX:0,gazeY:0,gesture:0};
 const t=time+seed*9,amp=speaking?clamp(Number.isFinite(opening)?opening:0,0,1):0;
 // Multiple amplitude-driven shapes approximate articulation. No claimed phoneme recognition.
 const aligned=speaking&&articulation&&Number.isFinite(articulation.jaw)&&Number.isFinite(articulation.round);
 const jaw=aligned?amp*(.15+.85*clamp(articulation.jaw,0,1)):amp;
 const round=aligned?amp*clamp(articulation.round,0,1):amp*(.35+.25*Math.sin(t*11)),smile=emotion==='positive'?.8:0;
 const attention=near||speaking;
 return {jaw,round,smile,brow:emotion==='concerned'?.65:emotion==='positive'?.2:amp*.18,
 gazeX:(attention?.0015:.0035)*Math.sin(t*.7),gazeY:.0013*Math.sin(t*1.1),
 gesture:speaking?(.4+.6*amp)*Math.max(0,Math.sin(t*2.2))**2:0};
}
