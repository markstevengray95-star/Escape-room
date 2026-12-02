// Replay variation is independent of answer generation, timer and gate rules.
// Only bounded decorative / optional exploration choices use this seed.
export const replaySystems=['supply','diagnostics','control','release'];
export function normalReplaySeed(seed){return Number.isSafeInteger(seed)&&seed>0&&seed<=2147483647?seed:0;}
export function replayIndex(seed,salt,count){
 if(!Number.isSafeInteger(count)||count<=1)return 0;
 const n=normalReplaySeed(seed);if(!n)return 0;
 let h=(n^Math.imul(salt+1,0x9e3779b1))>>>0;
 h=Math.imul(h^(h>>>16),0x85ebca6b)>>>0;
 h=Math.imul(h^(h>>>13),0xc2b2ae35)>>>0;
 return ((h^(h>>>16))>>>0)%count;
}
export function replayFocus(seed){const n=normalReplaySeed(seed);return n?replaySystems[replayIndex(n,71,replaySystems.length)]:null;}
export function replayFaultScale(seed,system){const primary=replayFocus(seed);return !primary?1:system===primary?1.22:.90;}
export function replayCode(seed){const n=normalReplaySeed(seed);return n?'RUN-'+n.toString(36).toUpperCase().padStart(6,'0'):null;}
