// Rendering budgets are independent of movement, timers and network state.
export const pixelBudgets={low:1300000,standard:2500000,high:4600000};
export function displayPixelRatio(width,height,deviceRatio=1,quality='standard'){
 const pixels=Math.max(1,(Number(width)||1)*(Number(height)||1)),cap={low:1,standard:1.5,high:2}[quality]||1.5;
 return Math.min(cap,Math.max(.25,Number(deviceRatio)||1),Math.sqrt((pixelBudgets[quality]||pixelBudgets.standard)/pixels));
}
export const SOURCE_CACHE_LIMIT=12;
export function cacheSource(cache,key,create,limit=SOURCE_CACHE_LIMIT){
 if(cache.has(key)){const value=cache.get(key);cache.delete(key);cache.set(key,value);return value;}
 const value=create();cache.set(key,value);
 while(cache.size>limit)cache.delete(cache.keys().next().value);
 return value;
}
// BoxGeometry uses the same normalized UV coordinates for each face. Scale
// per face in metres to share a single repeating texture without stretching.
export function surfaceRepeat(normal,dimensions,scale){
 const [nx,ny,nz]=normal.map(Math.abs),[w,h,d]=dimensions;
 const [u,v]=nx>.5?[d,h]:ny>.5?[w,d]:[w,h];
 return [Math.max(1,u/scale),Math.max(1,v/scale)];
}
