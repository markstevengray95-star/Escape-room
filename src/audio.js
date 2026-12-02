import {operatingLoops} from './apparatus-audio.js';
export function makeAudio(pref){let ctx,gain,hum,last=0,ducked=false,operating=null,lastApparatus=-Infinity,noiseBuffer=null;
function unlock(){if(!pref().sound)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!ctx){ctx=new C();gain=ctx.createGain();gain.gain.value=pref().volume;gain.connect(ctx.destination);}ctx.resume().catch(()=>{});}catch{}}
function tone(f,d,type='sine',level=.1,delay=0,end=f){if(!ctx||ctx.state!=='running'||!pref().sound)return;const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(gain);o.start(t);o.stop(t+d+.02);o.onended=()=>{o.disconnect();g.disconnect();};}
function play(k){if(k==='step'){if(performance.now()-last<360)return;last=performance.now();tone(95,.12,'triangle',.11,0,45);}else if(k==='unlock'){tone(160,.35,'triangle',.12,0,70);tone(660,.12,'sine',.07,.17);}else if(k==='success'){tone(440,.13);tone(660,.18,'sine',.1,.12);}else if(k==='error')tone(160,.18,'triangle',.08,0,95);else if(k==='crisis'){tone(330,.25,'sine',.065);tone(245,.28,'sine',.055,.32);}else if(k==='finish')[440,554,660,880].forEach((f,i)=>tone(f,.24,'sine',.1,i*.13));else tone(290,.09,'triangle',.08);}

// Short filtered noise bursts model friction, drops and mechanical impacts.
function noise(d,frequency,level,delay=0,endFrequency=frequency){
 if(!ctx||ctx.state!=='running'||!pref().sound||document.hidden)return;
 if(!noiseBuffer){const n=Math.ceil(ctx.sampleRate*1.1);noiseBuffer=ctx.createBuffer(1,n,ctx.sampleRate);const data=noiseBuffer.getChannelData(0);let seed=90421;for(let i=0;i<n;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1;}}
 const t=ctx.currentTime+delay,o=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.buffer=noiseBuffer;f.type='bandpass';f.Q.value=.85;f.frequency.setValueAtTime(frequency,t);f.frequency.exponentialRampToValueAtTime(endFrequency,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+Math.min(.008,d*.25));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(f);f.connect(g);g.connect(gain);o.start(t);o.stop(t+d+.01);o.onended=()=>{o.disconnect();f.disconnect();g.disconnect();};
}
function stopOperating(){
 if(!operating)return;
 const {o,mod,depth,g,filter}=operating;operating=null;
 const t=ctx.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(.0001,t,.03);o.stop(t+.13);mod.stop(t+.13);o.onended=()=>{o.disconnect();mod.disconnect();depth.disconnect();filter.disconnect();g.disconnect();};
}
function apparatusLoop(id){
 if(!ctx||ctx.state!=='running'||!pref().sound||document.hidden||!operatingLoops[id]){stopOperating();return;}
 if(operating?.id===id)return;stopOperating();
 const p=operatingLoops[id],o=ctx.createOscillator(),mod=ctx.createOscillator(),depth=ctx.createGain(),g=ctx.createGain(),filter=ctx.createBiquadFilter();
 o.type='triangle';o.frequency.value=p.frequency;mod.frequency.value=p.modulation;depth.gain.value=p.frequency*.035;mod.connect(depth);depth.connect(o.frequency);
 filter.type='lowpass';filter.frequency.value=id==='pump'?260:440;g.gain.value=.0001;g.gain.setTargetAtTime(p.level,ctx.currentTime,.06);o.connect(filter);filter.connect(g);g.connect(gain);o.start();mod.start();operating={id,o,mod,depth,g,filter};
}
function apparatus({cue,loop}={}){
 apparatusLoop(loop);if(!cue||!pref().sound||!ctx||ctx.state!=='running'||document.hidden)return;
 const now=performance.now();if(now-lastApparatus<65)return;lastApparatus=now;
 switch(cue){
 case 'dial':noise(.045,2200,.065);tone(250,.045,'triangle',.025,0,150);break;
 case 'droplet':tone(1250,.11,'sine',.055,0,510);noise(.06,2100,.025,.04,950);break;
 case 'splash':noise(.20,1600,.048,0,440);tone(390,.12,'sine',.025,.035,160);break;
 case 'switch':noise(.065,3400,.085);tone(170,.07,'triangle',.045,0,95);noise(.035,1900,.04,.065);break;
 case 'sample':noise(.075,1700,.055);tone(210,.09,'triangle',.036,0,105);break;
 case 'meter':tone(760,.07,'sine',.045);break;
 case 'bubbles':for(let i=0;i<4;i++)tone(350+i*85,.07,'sine',.025,i*.075,175+i*25);break;
 case 'thrust':noise(.45,450,.085,0,170);tone(76,.42,'triangle',.04,0,46);break;
 case 'track':noise(.12,850,.045,0,350);break;
 case 'paper':noise(.20,2500,.04,0,800);break;
 default:noise(.065,1400,.055);tone(155,.075,'triangle',.025,0,95);
 }
}

function update(active){if(!active||!pref().sound)stopOperating();if(!ctx||!gain)return;gain.gain.setTargetAtTime(pref().sound?pref().volume*(ducked?.24:1):0,ctx.currentTime,.07);if(active&&pref().sound&&ctx.state==='running'&&!hum){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=58;g.gain.value=.012;o.connect(g);g.connect(gain);o.start();hum={o,g};}else if((!active||!pref().sound)&&hum){hum.o.stop();hum.o.disconnect();hum.g.disconnect();hum=null;}}
function duck(active){ducked=!!active;if(ctx&&gain)gain.gain.setTargetAtTime(pref().sound?pref().volume*(ducked?.24:1):0,ctx.currentTime,.12);}
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden)stopOperating();});
return {unlock,play,update,duck,apparatus};}
