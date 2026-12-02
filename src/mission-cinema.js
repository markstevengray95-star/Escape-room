import * as THREE from 'three';
import {cinematicProfile,cinematicPose,cinematicEvent,INTRO_DURATION} from './cinematic-model.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Reuse the normal renderer with a separate camera at the player's safe location.
// Only the view rotates; no cinematic camera can travel through a wall or a gate.
export function createMissionCinema({player,renderer,scene,overlay,panel}){
 const shot=new THREE.PerspectiveCamera(65,1,.06,50);shot.rotation.order='YXZ';
 let sequence=null,previous=null,noticeUntil=0,lastBeat=-1;
 const notice=document.createElement('aside');notice.id='mission-transmission';notice.hidden=true;notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');document.body.append(notice);
 function stop(){sequence=null;lastBeat=-1;document.body.classList.remove('mission-cinema');}
 function reset(){stop();previous=null;noticeUntil=0;notice.hidden=true;notice.replaceChildren();}
 function begin(scenario,kind,now,duration,onComplete){stop();const p=cinematicProfile(scenario);sequence={scenario,kind,now,duration,onComplete,position:player.position.clone(),yaw:player.rotation.y,pitch:player.rotation.x};document.body.classList.add('mission-cinema');return p;}
 function intro(scenario,now,show,onComplete){const p=cinematicProfile(scenario);show('<div class="cinema-card"><div class="eyebrow">MISSION TRANSMISSION</div><h1 id="dialog-title">'+esc(p.title)+'</h1><p id="cinema-beat" aria-live="polite">'+esc(p.beats[0])+'</p><progress id="cinema-progress" max="1" value="0" aria-label="Mission introduction"></progress><button id="skip-intro" class="primary">Skip introduction</button></div>');begin(scenario,'intro',now,INTRO_DURATION,onComplete);panel.querySelector('#skip-intro').onclick=complete;}
 function complete(){const fn=sequence?.onComplete;stop();fn?.();}
 function ending(scenario,now,duration){begin(scenario,'ending',now,duration,null);}
 function update(scenario,crisis,now,enabled){
  const event=cinematicEvent(scenario,previous,crisis);previous=crisis;
  if(!enabled||!crisis?.enabled||crisis.paused){notice.hidden=true;noticeUntil=0;return;}
  if(event){notice.dataset.kind=event.kind;notice.replaceChildren();const h=document.createElement('strong'),p=document.createElement('span');h.textContent=event.title;p.textContent=event.detail||'';notice.append(h,p);notice.hidden=false;noticeUntil=now+3600;}
  if(now>=noticeUntil)notice.hidden=true;
 }
 function render(now){
  if(!sequence)return false;
  const s=sequence;if(overlay.hidden){stop();return false;}
  const pose=cinematicPose(s.scenario,now-s.now,s.duration,s.kind==='ending');
  if(s.kind==='intro'){const heading=panel.querySelector('#cinema-beat'),bar=panel.querySelector('#cinema-progress');if(!heading||!bar){stop();return false;}if(lastBeat!==pose.beat){heading.textContent=cinematicProfile(s.scenario).beats[pose.beat];lastBeat=pose.beat;}bar.value=pose.progress;if(pose.progress>=1){complete();return false;}}
  if(s.kind==='ending'&&!panel.querySelector('.ending-sequence')){stop();return false;}
  shot.position.copy(s.position);shot.rotation.set(s.pitch+pose.pitchOffset,s.yaw+pose.yawOffset,0);shot.aspect=player.aspect;shot.fov=pose.fieldOfView;shot.updateProjectionMatrix();renderer.render(scene,shot);return true;
 }
 return {intro,ending,stop,reset,update,render,get active(){return !!sequence;}};
}
