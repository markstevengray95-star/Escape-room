// Stable character keys shared by generation and playback.
export const characterVoices={ocean:['bf_emma','bm_george'],climate:['bf_isabella','bm_lewis'],lab:['bf_alice','bm_george'],space:['bm_lewis','bf_isabella'],bio:['bf_emma','bm_fable'],chem:['bf_isabella','bm_lewis'],blackout:['bm_george','bf_alice'],tomb:['bm_fable','bf_emma']};
export function characterVoiceKey(scenario,index){return Object.hasOwn(characterVoices,scenario)&&Number.isInteger(index)&&index>=0&&index<2?scenario+'-npc-'+index:null;}
// Envelope is sampled at 25 Hz from the original speech waveform.
export function mouthOpening(envelope,seconds){if(!Array.isArray(envelope)||!Number.isFinite(seconds)||seconds<0||seconds>=envelope.length/25)return 0;const i=seconds*25,j=Math.floor(i),a=Number(envelope[j])||0,b=Number(envelope[j+1])||0;return Math.max(0,Math.min(1,(a+(b-a)*(i-j))/100));}
export function fallbackMouth(seconds){return Math.max(0,Math.sin(seconds*19)*.45+Math.sin(seconds*11)*.22+.26);}
