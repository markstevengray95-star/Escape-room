import {articulationTrack,articulationAt} from './speech-articulation.js';
import {mouthOpening,fallbackMouth} from './npc-voice.js';
import {loadVoicePack,recordingPath,voiceURL} from './recorded-voice.js';
import {createDirectorModel,directorNames,dialogue} from './director-model.js';
import {selectVoice,englishVoices,speechSegments,speechDuration} from './voice-profile.js';
// One speech channel: bounded queue, human-sized phrases, no overlapping announcements.
export function createDirector(getPreferences,caption,{onSpeaking=()=>{}}={}){
 const model=createDirectorModel();let current=null,spoken=null,armed=false,expires=0,pending=null,generation=0,waiting=false,job=null,nextAt=0,previewing=false,previewStatus=null,busy=false,contextBlocked=false,recording=null,recordingLoading=false,recordingTimer=null,npcStart=0,wordBoundary=null;
 const synth=typeof window!=='undefined'?window.speechSynthesis:null;
 const available=()=>{try{return synth?.getVoices()||[];}catch{return [];}};
 let pack=null;const packReady=loadVoicePack().then(m=>{pack=m;return m;});
 const isBusy=()=>!!(spoken||job||waiting||recording||recordingLoading);
 function clearRecording(){clearTimeout(recordingTimer);recordingTimer=null;recordingLoading=false;if(recording){const a=recording;recording=null;a.onended=a.onerror=a.onplaying=null;a.pause();a.removeAttribute('src');a.load();}}
 function setBusy(value){if(busy!==value){busy=value;onSpeaking(value);}}
 function cancel(reason='cancelled'){generation++;clearRecording();waiting=false;job=null;nextAt=0;const had=!!spoken;spoken=null;try{if(had&&synth)synth.cancel();}catch{}setBusy(false);if(previewing){previewing=false;const cb=previewStatus;previewStatus=null;cb?.(reason);}}
 function hide(){caption.hidden=true;current=null;expires=0;}
 function reset(){cancel();hide();pending=null;contextBlocked=false;model.reset();}
 function complete(reason='finished'){const preview=previewing,cb=previewStatus;previewing=false;previewStatus=null;job=null;waiting=false;setBusy(false);expires=performance.now()+1800;if(preview){hide();cb?.(reason);}}
 function next(now=performance.now()){
  if(!job||spoken||now<nextAt)return;
  if(document.hidden){cancel();return;}
  const segment=job.parts[job.index];if(!segment){complete();return;}
  try{const u=new SpeechSynthesisUtterance(segment.text),token=++generation;u.voice=job.voice;u.lang=job.voice.lang;u.volume=job.volume;u.rate=segment.rate;u.pitch=segment.pitch;spoken=u;npcStart=performance.now();wordBoundary=null;setBusy(true);
   u.onboundary=e=>{if(token!==generation||!Number.isFinite(e.charIndex))return;const rest=segment.text.slice(e.charIndex),word=rest.match(/^\S+/)?.[0]||'';if(word)wordBoundary={track:articulationTrack(word),start:performance.now(),duration:Math.max(.12,speechDuration(word,segment.rate)/1000-0.15)};};
   u.onend=()=>{if(token!==generation)return;spoken=null;job.index++;if(job.index>=job.parts.length){complete();return;}nextAt=performance.now()+segment.pause;expires=Math.max(expires,nextAt+speechDuration(job.parts[job.index].text,job.parts[job.index].rate));};
   u.onerror=()=>{if(token!==generation)return;spoken=null;complete('unavailable');};synth.speak(u);
  }catch{spoken=null;complete('unavailable');}
 }
 function startBrowser(p=getPreferences()){
  if(!current||isBusy()&&!waiting||!armed||!p.directorVoice||p.directorVolume<=0||!synth||typeof SpeechSynthesisUtterance==='undefined'||document.hidden)return false;
  const voice=selectVoice(available(),p);if(!voice){waiting=true;return false;}waiting=false;
  const parts=speechSegments(current.text,current.kind,p.directorPace,p.directorStyle);if(!parts.length)return false;
  job={parts,index:0,voice,volume:p.directorVolume};nextAt=0;expires=performance.now()+Math.min(60000,parts.reduce((sum,v)=>sum+speechDuration(v.text,v.rate)+v.pause,0)+5000);next();return true;
 }
 function start(p=getPreferences()){
  if(!current||!armed||!p.directorVoice||p.directorVolume<=0||document.hidden)return false;
  if(p.directorEngine==='browser'||typeof Audio==='undefined')return startBrowser(p);
  if(recording||recordingLoading||job||spoken)return true;
  waiting=false;recordingLoading=true;const token=++generation,entry=current;
  const fallback=()=>{if(token!==generation)return;generation++;clearRecording();setBusy(false);if(!startBrowser(p)&&previewing){cancel('unavailable');hide();}};
  recordingTimer=setTimeout(fallback,3500);
  packReady.then(()=>{
   if(token!==generation||current!==entry)return;const file=recordingPath(pack,entry.scenario,entry.text);if(!file){fallback();return;}
   const a=new Audio(voiceURL(file));recording=a;recordingLoading=false;a.preload='auto';a.volume=p.directorVolume;a.playbackRate=Math.max(.85,Math.min(1.15,(p.directorPace||1)*(p.directorStyle==='calm'?.94:p.directorStyle==='cinematic'?.97:1)));
   a.onplaying=()=>{if(token!==generation)return;clearTimeout(recordingTimer);recordingTimer=null;npcStart=performance.now();setBusy(true);expires=performance.now()+Math.max(5000,Math.min(60000,(Number.isFinite(a.duration)?a.duration/a.playbackRate*1000:30000)+3000));};
   a.onended=()=>{if(token!==generation)return;clearRecording();complete();};a.onerror=fallback;
   a.play().catch(fallback);
  }).catch(fallback);
  return true;
 }
 function dispatch(scenario,event,now=performance.now()){
  if(!event)return;
  if(event.kind==='pause'||event.kind==='npc'){pending=null;cancel();}
  else if(event.priority<4&&(contextBlocked&&event.priority<=2||isBusy()&&current&&current.priority>=event.priority)){
   if(!pending||event.priority>=pending.event.priority)pending={scenario,event,at:now};return;
  }
  cancel();pending=null;current={...event,scenario,articulation:event.kind==='npc'?articulationTrack(event.text):null};expires=now+speechDuration(event.text,speechSegments(event.text,event.kind,getPreferences().directorPace,getPreferences().directorStyle)[0]?.rate||1);
  caption.querySelector('strong').textContent=event.speaker||directorNames[scenario]||directorNames.lab;caption.querySelector('span').textContent=event.text;caption.hidden=getPreferences().directorCaptions===false;start();
 }
 function arm(){armed=true;if(waiting&&current&&!previewing)startBrowser();}
 function refresh(){const p=getPreferences();if(!p.directorVoice||p.directorVolume<=0)cancel();caption.hidden=!current||p.directorCaptions===false;}
 function idle(now){if(current&&now>=expires){cancel('timeout');hide();}if(job&&!spoken)next(now);if(pending&&!isBusy()&&!previewing&&(!contextBlocked||pending.event.priority>=3)){const n=pending;pending=null;if(now-n.at<15000)dispatch(n.scenario,n.event,now);}}
 function tick(input){const now=input.now??performance.now();contextBlocked=!!input.quiet;idle(now);if(!input.crisis?.enabled){if(!previewing&&current?.kind!=='npc')reset();return;}const event=model.tick(input);if(event)dispatch(input.scenario,event,now);}
 function speakNPC(key,speaker,text){if(!key||!text)return;armed=true;contextBlocked=true;dispatch(key,{kind:'npc',text,speaker,priority:3});}
 function stopNPC(){if(current?.kind==='npc'){cancel();hide();}contextBlocked=false;}
 function npcSpeech(){if(current?.kind!=='npc')return null;const speaking=!!(busy&&(recording||spoken));const file=recordingPath(pack,current.scenario,current.text);const envelope=pack?.envelopes?.[file];const seconds=recording?recording.currentTime:Math.max(0,(performance.now()-npcStart)/1000);const segment=job?.parts[job.index];const articulation=speaking?(recording?articulationAt(current.articulation,seconds,recording.duration):wordBoundary?articulationAt(wordBoundary.track,(performance.now()-wordBoundary.start)/1000,wordBoundary.duration):segment?articulationAt(articulationTrack(segment.text),seconds,Math.max(.2,speechDuration(segment.text,segment.rate)/1000)):null):null;return {key:current.scenario,speaking,loading:recordingLoading||waiting,opening:speaking?(recording&&Array.isArray(envelope)?mouthOpening(envelope,seconds):fallbackMouth(seconds)):0,articulation};}
 function finish(scenario,crisis,win){contextBlocked=false;if(crisis?.enabled)dispatch(scenario,model.finish(scenario,crisis,win));}
 function voicePackStatus(){return packReady.then(m=>!!m);}
 function voices(p=getPreferences()){return englishVoices(available(),p.directorOnline===true).sort((a,b)=>a.name.localeCompare(b.name));}
 function preview(p,kind='briefing',status=()=>{}){
  cancel();pending=null;armed=true;previewing=true;previewStatus=status;
  const samples={briefing:"Flight control here. We've got a little problem with the navigation system. Take your time with the checks, and I'll keep you updated.",warning:"Quick update, team. We're running low on reserves. Focus on the last few checks.",repair:"Brilliant work! That's another system back online. You're nearly there."};
  const scenario='space',lines=dialogue[scenario];current={scenario,kind,priority:2,text:p.directorEngine==='browser'?(samples[kind]||samples.briefing):kind==='warning'?lines.warnings[2]:kind==='repair'?lines.win:lines.intro};expires=performance.now()+speechDuration(current.text,p.directorPace);
  const ok=start({...p,directorVoice:true});if(!ok){cancel('unavailable');hide();}else status('playing');return ok;
 }
 function stopPreview(){if(previewing){cancel();hide();}}
 const listeners=new Set();function subscribeVoices(fn){listeners.add(fn);return ()=>listeners.delete(fn);}
 synth?.addEventListener?.('voiceschanged',()=>{for(const fn of listeners)fn();if(waiting&&current&&!document.hidden&&performance.now()<expires&&!previewing)startBrowser();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();pending=null;}});
 return {arm,reset,refresh,tick,finish,idle,voices,preview,stopPreview,subscribeVoices,voicePackStatus,speakNPC,stopNPC,npcSpeech};
}
