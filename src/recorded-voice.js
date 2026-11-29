// Same-origin prerecorded audio only. Never send gameplay text to an AI API.
export function recordingPath(manifest,scenario,text){
 const file=manifest?.version===1&&manifest.scenarios?.[scenario]?.[text];
 return typeof file==='string'&&/^[a-z0-9-]+\/[0-9]+\.mp3$/.test(file)?file:null;
}
let loaded=null;
export function loadVoicePack(){
 if(!loaded)loaded=fetch(import.meta.env.BASE_URL+'voice/manifest.json',{signal:AbortSignal.timeout(2200)}).then(r=>r.ok?r.json():null).then(m=>m?.version===1?m:null).catch(()=>null);
 return loaded;
}
export const voiceURL=file=>import.meta.env.BASE_URL+'voice/'+file;
