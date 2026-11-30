import {cast,npcStatusLines,npcDialogue} from '../src/npc-model.js';
import {characterVoiceKey,characterVoices} from '../src/npc-voice.js';
import {scenarioLayout} from '../src/scenarios.js';
import {dialogue,createDirectorModel} from '../src/director-model.js';
const voices={ocean:'bm_fable',climate:'bf_alice',lab:'bf_emma',space:'bm_george',bio:'bf_isabella',chem:'bf_alice',blackout:'bm_lewis',tomb:'bm_fable'};
const rows=[];
for(const [scenario,voice] of Object.entries(voices)){
 const lines=new Set(),base={scenario,crisis:{enabled:true,stage:0,progress:0,restored:0,message:'',systems:[]},state:{},remaining:1800,now:0};
 const add=e=>{if(e?.text)lines.add(e.text);};
 const event=patch=>{const d=createDirectorModel();d.tick(base);add(d.tick({...base,now:30000,...patch,crisis:{...base.crisis,...patch.crisis}}));};
 const d=createDirectorModel();add(d.tick(base));for(const line of dialogue[scenario].warnings)lines.add(line);
 for(const stage of [1,2,3,4])event({crisis:{stage}});
 for(const remaining of [60,30,10])event({remaining});
 for(const restored of [1,2,3,4])event({crisis:{restored}});
 event({state:{power:true}});event({bonus:{id:'bonus'}});event({crisis:{systems:[{ready:true,online:false}]}});
 const prog=createDirectorModel();prog.tick(base);for(let i=1;i<=3;i++)add(prog.tick({...base,now:i*30000,crisis:{...base.crisis,progress:i*10}}));
 const pause=createDirectorModel();pause.tick(base);add(pause.tick({...base,now:1000,crisis:{...base.crisis,paused:true}}));add(pause.tick({...base,now:2000}));
 add(d.finish(scenario,{},true));add(d.finish(scenario,{},false));add(d.finish(scenario,{outcome:'stopped'},false));
 for(const [i,text] of [...lines].entries())rows.push({scenario,voice,text,file:scenario+'/'+String(i+1).padStart(2,'0')+'.mp3'});
}
for(const [scenario,people] of Object.entries(cast)){const layout=scenarioLayout(scenario);for(const [i,p] of people.entries()){const key=characterVoiceKey(scenario,i),lines=new Set([p.story,p.science,...npcStatusLines]);const variant={requiredIds:[],repairProtocol:false};for(const state of [{},{note:true},{note:true,power:true},{note:true,power:true,door:true},{note:true,power:true,door:true,archiveGate:true},{note:true,power:true,door:true,archiveGate:true,archive:true}])lines.add(npcDialogue(p,'next',{state,variant,layout}));for(const [j,text] of [...lines].entries())rows.push({scenario:key,voice:characterVoices[scenario][i],text,file:key+'/'+String(j+1).padStart(2,'0')+'.mp3'});}}
console.log(JSON.stringify(rows));
