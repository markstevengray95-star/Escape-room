// Original periodic procedural architectural material maps, authored in metres.
// No external texture downloads; deterministic, bounded memory and no geometry cost.
export const ARCHITECTURE_TEXTURE_SIZE=512;
export const architectureKinds=['tile','panel','deck','hull','resin','brick','concrete','stone'];
const properties={
 tile:{scale:1.2,roughness:.44,metalness:0,bump:.008,grain:3,variation:9,relief:7},
 panel:{scale:1.25,roughness:.57,metalness:.18,bump:.012,grain:5,variation:11,relief:9},
 deck:{scale:.85,roughness:.66,metalness:.48,bump:.018,grain:10,variation:16,relief:16},
 hull:{scale:1.65,roughness:.48,metalness:.52,bump:.012,grain:6,variation:14,relief:8},
 resin:{scale:1.4,roughness:.51,metalness:0,bump:.004,grain:6,variation:7,relief:6},
 brick:{scale:1.2,roughness:.92,metalness:0,bump:.034,grain:18,variation:25,relief:34},
 concrete:{scale:1.5,roughness:.92,metalness:0,bump:.027,grain:15,variation:23,relief:27},
 stone:{scale:1.6,roughness:.94,metalness:0,bump:.048,grain:21,variation:30,relief:40}
};
export function architectureMaterial(kind,type){
 const p=properties[kind]||properties.panel;
 // Paint and mineral coatings are dielectric even when used on a metal structure.
 return {...p,scale:type==='ceiling'?p.scale*1.15:p.scale,metalness:type==='ceiling'?p.metalness*.70:p.metalness};
}
const mod=(v,n)=>((v%n)+n)%n,clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
function hash(x,y,seed){let h=(Math.imul(x+seed,374761393)+Math.imul(y+seed*3,668265263))>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return ((h^(h>>>16))>>>0)/4294967295;}
function periodic(x,y,n,seed){const ax=x*n,ay=y*n,ix=Math.floor(ax),iy=Math.floor(ay),fx=ax-ix,fy=ay-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);const a=hash(mod(ix,n),mod(iy,n),seed),b=hash(mod(ix+1,n),mod(iy,n),seed),c=hash(mod(ix,n),mod(iy+1,n),seed),d=hash(mod(ix+1,n),mod(iy+1,n),seed);return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;}
export function architectureSample(kind,x,y){
 const p=properties[kind]||properties.panel,seed=123+Math.max(0,architectureKinds.indexOf(kind))*37;
 x=mod(x,1);y=mod(y,1);
 const broad=periodic(x,y,4,seed)-.5,mid=periodic(x,y,13,seed+1)-.5,fine=periodic(x,y,81,seed+2)-.5,grain=periodic(x,y,233,seed+3)-.5;
 const brushed=(kind==='hull'||kind==='deck')?periodic(x*.0,y,180,seed+4)-.5:0;
 const mineral=['brick','concrete','stone'].includes(kind),pore=mineral?Math.max(0,-fine-.19)*1.8:0;
 const patina=broad*.6+mid*.4,relief=mid*.55+fine*.35+grain*.1;
 return [clamp(222+p.variation*patina*2+p.grain*grain+brushed*7-pore*28),clamp(137+p.relief*relief*2+brushed*8-pore*42),clamp(231+mid*25+fine*10+(mineral?10:0)+brushed*9)];
}
export function architecturePixels(kind,channel,size=ARCHITECTURE_TEXTURE_SIZE){
 if(!architectureKinds.includes(kind)||!['color','height','roughness'].includes(channel)||!Number.isInteger(size)||size<16||size>ARCHITECTURE_TEXTURE_SIZE)throw Error('Invalid architectural map');
 const index=['color','height','roughness'].indexOf(channel),data=new Uint8ClampedArray(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const value=architectureSample(kind,x/size,y/size)[index],i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=value;data[i+3]=255;}
 return data;
}
