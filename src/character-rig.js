import * as THREE from 'three';
// The NPC rig has one connected bone hierarchy, in metres, Y up, +Z forward.
function bone(parent,name,x,y,z){const b=new THREE.Bone();b.name=name;b.position.set(x,y,z);parent.add(b);return b;}
export function buildHumanRig(body){
 const pelvis=bone(body,'pelvis',0,.86,0),spine=bone(pelvis,'spine',0,.05,0),neck=bone(spine,'neck',0,.49,0),head=bone(neck,'head',0,.05,0);
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const suffix=side<0?'L':'R';
  const shoulder=bone(spine,'shoulder_'+suffix,side*.27,.42,0),elbow=bone(shoulder,'elbow_'+suffix,0,-.27,0),wrist=bone(elbow,'wrist_'+suffix,0,-.20,0);
  const hip=bone(pelvis,'hip_'+suffix,side*.105,0,0),knee=bone(hip,'knee_'+suffix,0,-.36,0),ankle=bone(knee,'ankle_'+suffix,0,-.405,0);
  arms.push({shoulder,elbow,wrist,side});legs.push({hip,knee,ankle});
 }
 return {pelvis,spine,neck,head,arms,legs};
}
export function upperBodyPose({phase=0,walk=0,gesture=0,attention=0,reduced=false,seed=0}={}){
 const bound=n=>Math.max(0,Math.min(1,Number.isFinite(n)?n:0));
 if(reduced)return {spineX:0,spineY:0,neckY:0,shoulderZ:0,wristX:0,wristY:0};
 const w=bound(walk),g=bound(gesture),a=bound(attention),s=Math.sin(phase),sign=seed>.5?-1:1;
 return {spineX:.025*w-.022*a-.025*g,spineY:.048*s*w+sign*.055*g,
 neckY:-.035*s*w-sign*.030*g,shoulderZ:.07+.055*g,wristX:-.12*g,wristY:sign*.16*g};
}
