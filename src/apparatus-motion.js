// Visual-only transform interpolation. Scientific state is committed immediately
// by the existing run model. No timers, no extra render loop, no delayed actions.
const pose=o=>({p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()});
const apply=(o,v)=>{o.position.copy(v.p);o.quaternion.copy(v.q);o.scale.copy(v.s);};
const same=(a,b)=>a.p.distanceToSquared(b.p)<1e-12&&a.s.distanceToSquared(b.s)<1e-12&&Math.abs(a.q.dot(b.q))>1-1e-9;
export function apparatusMotion(view,{reduced=false,duration=.28}={}){
 const nodes=[];view.group.traverse(o=>{if(o===view.group)return;for(let p=o;p&&p!==view.group;p=p.parent)if(p.userData.staticApparatusShell)return;nodes.push(o);});
 let active=[],elapsed=0,closed=false,targets=new Map(nodes.map(o=>[o,pose(o)]));
 const refresh=view.refresh.bind(view),dispose=view.dispose.bind(view);
 function update(){
  if(closed)return;
  const before=new Map(nodes.map(o=>[o,pose(o)]));
  // Restore the last logical target before the next refresh. An unchanged
  // model may skip writes, so retain its previous target during retargeting.
  for(const o of nodes)apply(o,targets.get(o));
  refresh();
  const next=new Map(nodes.map(o=>[o,pose(o)]));
  active=[];elapsed=0;
  for(const o of nodes){const from=before.get(o),to=next.get(o);if(!reduced&&!same(from,to)){active.push({o,from,to});apply(o,from);}}
  targets=next;
 }
 function tick(dt,reduce=reduced){
  if(closed)return;
  reduced=!!reduce;
  if(active.length){elapsed=reduced?duration:Math.min(duration,elapsed+Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)));const f=duration>0?elapsed/duration:1,t=f*f*(3-2*f);
   for(const {o,from,to} of active){o.position.lerpVectors(from.p,to.p,t);o.quaternion.slerpQuaternions(from.q,to.q,t);o.scale.lerpVectors(from.s,to.s,t);}
   if(f>=1)active=[];
  }
  view.animate?.(dt,reduced);
 }
 return {...view,refresh:update,tick,dispose(){if(closed)return;closed=true;active=[];targets.clear();nodes.length=0;dispose();}};
}
