export function retryDelay(failures){return Math.min(8000,350*2**Math.min(5,Math.max(0,failures)));}
export function network(){
 let session=null,generation=0;try{const s=JSON.parse(sessionStorage.getItem('escape-session')||'null');if(s&&/^[a-f0-9]{64}$/.test(s.token)&&['host','student'].includes(s.role))session=s;}catch{}
 async function call(route,data={}){
  const started=generation;let response;try{response=await fetch('/api/escape/'+route,{signal:AbortSignal.timeout(8000),method:'POST',headers:{'Content-Type':'application/json',...(session?{Authorization:'Bearer '+session.token}:{})},body:JSON.stringify(data)});}catch{throw Object.assign(Error('Connection interrupted. Reconnecting automatically.'),{transient:true});}
  let result;try{result=await response.json();}catch{throw Object.assign(Error('Multiplayer server is unavailable. Solo practice still works.'),{status:response.status,transient:true});}
  if(started!==generation)throw Object.assign(Error('Session changed.'),{stale:true});
  if(!response.ok)throw Object.assign(Error(result.error||'Connection failed.'),{status:response.status,transient:response.status>=500||response.status===429});
  if(route==='create'||route==='join'){session=result;generation++;try{sessionStorage.setItem('escape-session',JSON.stringify(result));}catch{}}
  return result;
 }
 return {call,get session(){return session;},clear(){generation++;session=null;try{sessionStorage.removeItem('escape-session');}catch{}}};
}
