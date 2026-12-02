// Visual-only infrastructure in the upper side-wall band. No floor props,
// new lights, navigation changes or gameplay targets.
export const sceneryProfiles={
 lab:{kind:'ventilation',metal:0xaabbbd,dark:0x425b63,accent:0x89c6ba,roughness:.45},
 bio:{kind:'filtration',metal:0xc4d8c9,dark:0x52766a,accent:0xb1e7cb,roughness:.45},
 chem:{kind:'extraction',metal:0xb9b2a1,dark:0x675b49,accent:0xe9bd6d,roughness:.48},
 space:{kind:'conduit',metal:0x8ba5ba,dark:0x344c62,accent:0x81bfff,roughness:.38},
 blackout:{kind:'busbar',metal:0xa29b8a,dark:0x40444a,accent:0xdab05d,roughness:.48},
 tomb:{kind:'carving',metal:0xb69a72,dark:0x796044,accent:0xd0b68d,roughness:.94},
 ocean:{kind:'pressure',metal:0x8eb6bc,dark:0x365767,accent:0x7fdddd,roughness:.38},
 climate:{kind:'insulation',metal:0xb0c2cb,dark:0x4e6877,accent:0xcce8f5,roughness:.52}
};
export function sceneryPlan(layout){
 const p=sceneryProfiles[layout.id],items=[];
 if(!p)return items;
 for(const [index,r] of layout.rooms.entries()){
  const [a,b,c,d]=r.bounds??[r.x-(r.w??8*layout.sx)/2,r.x+(r.w??8*layout.sx)/2,r.z-(r.d??8*layout.sz)/2,r.z+(r.d??8*layout.sz)/2];
  // Alternating side walls leave window/terminal back walls clear.
  const side=index%3===2?-1:1,x=side>0?a+.29:b-.29,z=(c+d)/2,span=Math.min(3.9,(d-c)-1.6);
  const box=(material,offset,y,along,w,h,depth)=>items.push({shape:'box',material,x:x+side*offset,y,z:z+along,w,h,d:depth});
  const pipe=(material,offset,y,along,radius,length)=>items.push({shape:'pipe',material,x:x+side*offset,y,z:z+along,w:radius*2,h:radius*2,d:length});
  const clips=(height,offset=0)=>{for(const k of [-.39,0,.39])box('dark',offset,height,k*span,.17,.22,.075);};
  const grille=(height,along=0)=>{box('dark',.035,height,along,.12,.35,.95);for(let i=-4;i<=4;i++)box('metal',.107,height,along+i*.091,.025,.245,.024);};
  switch(p.kind){
   case 'ventilation':
    box('metal',0,2.87,0,.28,.25,span);clips(2.87);grille(2.51);break;
   case 'filtration':
    box('metal',0,2.75,0,.29,.43,1.26);box('dark',.155,2.75,0,.025,.31,1.08);
    for(let i=-4;i<=4;i++)box('metal',.179,2.75,i*.102,.021,.26,.033);
    pipe('metal',0,2.95,-span*.30,.085,span*.40);pipe('metal',0,2.95,span*.30,.085,span*.40);
    box('accent',.17,2.91,.40,.035,.045,.095);break;
   case 'extraction':
    pipe('metal',0,2.85,0,.145,span);for(const k of [-.37,.37])pipe('dark',0,2.85,k*span,.17,.11);
    box('dark',.02,2.49,0,.23,.30,.72);grille(2.49);break;
   case 'conduit':
    box('dark',0,2.78,0,.21,.43,span);
    for(const y of [2.65,2.78,2.91])pipe(y===2.78?'accent':'metal',.11,y,0,.036,span*.95);
    for(const k of [-.35,0,.35])box('metal',.10,2.78,k*span,.105,.40,.065);
    box('metal',.13,2.48,-span*.30,.10,.22,.35);break;
   case 'busbar':
    box('dark',0,2.82,0,.27,.28,span);
    for(const k of [-.32,0,.32]){box('metal',.17,2.82,k*span,.13,.20,.55);box('accent',.248,2.82,k*span,.022,.065,.37);}
    for(let i=-4;i<=4;i++)box('dark',.05,2.96,i*.38,.23,.06,.04);break;
   case 'carving':
    box('dark',0,2.79,0,.12,.32,span);
    for(let i=-5;i<=5;i++){box('metal',.075,2.79,i*span/12,.09,.25,.20);box('dark',.131,2.79,i*span/12,.026,.13,.065);}
    box('accent',.10,2.60,0,.09,.055,span);break;
   case 'pressure':
    for(const y of [2.62,2.95]){pipe('metal',0,y,0,.105,span);for(const k of [-.38,0,.38])pipe('dark',0,y,k*span,.135,.085);}
    box('dark',.04,2.79,span*.23,.22,.13,.33);box('accent',.165,2.79,span*.23,.035,.065,.19);break;
   case 'insulation':
    pipe('metal',0,2.82,0,.14,span);for(const k of [-.40,-.2,0,.2,.4])pipe('dark',0,2.82,k*span,.151,.058);
    box('dark',.02,2.49,-span*.28,.22,.29,.55);for(let i=-2;i<=2;i++)box('metal',.145,2.49,-span*.28+i*.085,.026,.20,.025);
    box('accent',.145,2.57,-span*.28,.026,.035,.28);break;
  }
 }
 return items;
}
