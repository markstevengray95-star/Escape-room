// Room-specific fixture geometry and light balance; visual only.
export const lightingProfiles={
 lab:{fixture:'panel',key:[-5,9,5],colors:[0xf2fbff,0xf5f9ff,0xe5f5ff,0xfffaf0,0xe0ecf2,0xf3f9ff],gain:[1.12,1.08,1,.99,.86,1.03],task:0xfff8ec},
 bio:{fixture:'diffuser',key:[-4,8,3],colors:[0xf0fff6,0xf5fff1,0xdaf1e9,0xf4fffb,0xe0f0df,0xe0fff0],gain:[1.16,1.12,.98,1.04,.84,.92],task:0xfffaf3},
 chem:{fixture:'strip',key:[4,9,5],colors:[0xfff5de,0xfff2d8,0xfff4e0,0xfffaf1,0xffe7bc,0xf9fff6],gain:[1.03,1.16,.94,1.15,.84,1.08],task:0xfffaf0},
 space:{fixture:'rail',key:[-7,8,-4],colors:[0xd9f4ff,0xe8f3ff,0xc6e2ff,0xe8f0ff,0xffe5c4,0xd1eaff],gain:[1.02,1.13,.94,.98,.82,1.02],task:0xf1f7ff},
 blackout:{fixture:'industrial',key:[6,8,-4],colors:[0xffd7a7,0xffe0b4,0xe0efff,0xfff3df,0xffc587,0xffe4bf],gain:[.98,1.14,1.05,1.13,.82,.98],task:0xfff7e7},
 tomb:{fixture:'lantern',key:[-6,7,3],colors:[0xffd7a4,0xffc890,0xffdfb1,0xffe1b6,0xffc27f,0xffdca0],gain:[1.02,.94,1.04,1.09,.83,1.06],task:0xfff6df},
 ocean:{fixture:'bulkhead',key:[-5,8,-5],colors:[0xc0f2f0,0xd0f3ff,0xcef3ff,0xe2f9fb,0xb8dbde,0xc9f3f4],gain:[1.08,1.15,.93,1.10,.83,1.04],task:0xf5fdff},
 climate:{fixture:'sealed',key:[5,9,4],colors:[0xe8f5ff,0xf0f7ff,0xd8edff,0xeafaff,0xd3e3ec,0xf5fbff],gain:[1.07,1.11,.98,1.07,.85,1.05],task:0xf7fbff}
};
export function lightProfile(id){return lightingProfiles[id]||lightingProfiles.lab;}
export function fixturePlan(id){
 const p=lightProfile(id),housing=0x465960,white=0xeaf3f2;
 const b=(x,y,z,w,h,d,color,lit=false)=>({x,y,z,w,h,d,color,lit});
 switch(p.fixture){
 case 'panel':return [b(0,3.145,0,1.82,.09,.72,housing),b(0,3.087,0,1.68,.025,.58,white,true)];
 case 'diffuser':return [b(0,3.14,0,1.65,.11,.92,0xa7b5b3),b(0,3.06,0,1.48,.045,.76,white,true)];
 case 'strip':return [-.25,.25].flatMap(z=>[b(0,3.14,z,2.10,.09,.17,housing),b(0,3.08,z,1.98,.025,.11,white,true)]);
 case 'rail':return [b(0,3.15,0,2.4,.10,.28,housing),...[-.81,0,.81].map(x=>b(x,3.08,0,.66,.035,.20,white,true))];
 case 'industrial':return [b(0,3.14,0,1.92,.12,.46,0x3f4b50),b(0,3.055,0,1.70,.04,.31,0xffdfac,true),...[-.86,-.43,0,.43,.86].map(x=>b(x,3.02,0,.034,.035,.39,housing))];
 case 'lantern':return [b(0,3.16,0,.35,.10,.35,0x6c5137),b(0,2.98,0,.25,.26,.25,0xffd69b,true),b(0,2.82,0,.33,.055,.33,0x745638),...[-1,1].flatMap(x=>[-1,1].map(z=>b(x*.145,2.98,z*.145,.025,.27,.025,0x745638)))];
 case 'bulkhead':return [b(0,3.145,0,1.5,.12,.52,0x365866),b(0,3.058,0,1.32,.055,.35,0xc7f3f3,true),...[-.57,0,.57].map(x=>b(x,3.025,0,.04,.04,.42,housing))];
 case 'sealed':return [b(0,3.145,0,1.82,.09,.42,0x78939e),b(0,3.075,0,1.63,.045,.25,white,true),...[-.87,.87].map(x=>b(x,3.075,0,.12,.08,.43,0x5d7380))];
 default:return [];
 }
}
export function roomLightSettings(id,index,powered,stress=0){const p=lightProfile(id);return {color:p.colors[index]??p.colors[0],gain:(p.gain[index]??1)*(1-.36*Math.max(0,Math.min(1,stress))),powered:!!powered};}
