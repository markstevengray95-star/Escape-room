// Shared navigation geometry for the three previously scaled-grid environments.
import {rooms as oldRooms,walls as oldWalls,gates as oldGates,furniture as oldFurniture,objects as oldObjects,spawn as oldSpawn,stationBox} from './layout.js';
const rect=(x,z,w,d)=>({x,z,w,d});
function finish(id,theme,rooms,walls,gates,furniture,objects,stations,spawn,width,depth,passage,passageName){
 const fixed=[...walls,...furniture,rect(objects.drawer[0],objects.drawer[1]+.45,1.15,.75),...stations.map(stationBox)];
 return {id,theme,rooms,walls,gates,furniture,objects,stations,spawn,width,depth,sx:width/24,sz:depth/20,passage,
 collisionBoxes:state=>[...fixed,...gates.filter(g=>!state[g.id])],
 roomAt:(x,z)=>rooms.find(r=>{const [a,b,c,d]=r.bounds;return x>a&&x<b&&z>c&&z<d;})?.name||(z>passage[0]&&z<passage[1]?passageName:'Facility')};
}
export function laboratoryLayout(theme,baseStations){
 // Keep legacy classic puzzle, equipment cache and keypad coordinates unchanged.
 // Add a preparation island in the north wing and short internal screen partitions.
 const rooms=oldRooms.map((r,i)=>({...r,w:8,d:8,bounds:[r.x-4,r.x+4,r.z-4,r.z+4]}));
 const walls=[...oldWalls,rect(-11.08,-4.10,1.34,.18),rect(3.15,-4.0,1.2,.18),rect(-11.08,3.8,1.34,.18)];
 const furniture=[...oldFurniture,{...rect(-8,-3.45,1.65,.78),asset:'preparation-island'},{...rect(0,5.10,1.50,.78),asset:'storage-island'}];
 return finish('lab',theme,rooms,walls,oldGates,furniture,oldObjects,baseStations,oldSpawn,24,20,[-2,2],'Central corridor');
}
function modules(id,theme,baseStations,{width,depth,north,south,splitN,splitS,entries,colors,positions,objects,spawn,furniture,partitions,passageName}){
 const hw=width/2,hd=depth/2,rooms=[];
 for(const [row,edges,z0,z1] of [[0,[-hw,...splitN,hw],-hd,north],[1,[-hw,...splitS,hw],south,hd]]){
  for(let i=0;i<3;i++){const a=edges[i],b=edges[i+1],index=row*3+i;rooms.push({name:theme.names[index],x:(a+b)/2,z:(z0+z1)/2,w:b-a,d:z1-z0,bounds:[a,b,z0,z1],color:colors[index]});}
 }
 const walls=[rect(0,-hd,width,.24),rect(0,hd,width,.24),rect(-hw,0,.24,depth),rect(hw,0,.24,depth)];
 for(let i=0;i<6;i++){const [a,b,c,d]=rooms[i].bounds,z=i<3?d:c,entry=entries[i],half=1.4;walls.push(rect((a+entry-half)/2,z,entry-half-a,.24),rect((entry+half+b)/2,z,b-entry-half,.24));}
 for(const x of splitN)walls.push(rect(x,(-hd+north)/2,.24,hd+north));
 for(const x of splitS)walls.push(rect(x,(south+hd)/2,.24,hd-south));
 walls.push(...partitions.map(v=>rect(...v)));
 const gates=[{id:'door',x:entries[2],z:north,w:2.78,d:.24,name:theme.door},{id:'archiveGate',x:entries[5],z:south,w:2.78,d:.24,name:theme.gate}];
 const stations=baseStations.map((p,i)=>({...p,x:positions[p.id][0],z:positions[p.id][1],name:theme.stationNames[i]||p.name}));
 return finish(id,theme,rooms,walls,gates,furniture.map(([x,z,w,d,asset])=>({...rect(x,z,w,d),asset})),objects,stations,spawn,width,depth,[north,south],passageName);
}
export function oceanLayout(theme,baseStations){
 return modules('ocean',theme,baseStations,{
 width:32,depth:24,north:-3.2,south:2.2,splitN:[-7,5],splitS:[-4,4],entries:[-11.3,-1.8,10.5,-10.1,.1,10.2],
 colors:[0x365a65,0x395969,0x35546b,0x42666c,0x405963,0x375b70],
 positions:{microscope:[-12,-6.6],indicator:[-11,5.8],moments:[-3.8,-7.2],density:[-7,7.5],equation:[-9,-7.4],graph:[7.2,6.4],osmosis:[-13,8.6],separation:[-1.8,5.8],energy:[1.8,-7.8],variables:[12.8,7.7],spectrum:[12.8,-7.3]},
 objects:{drawer:[.2,8.2],note:[.2,8.2],power:[-1.2,-9.4],door:[10.5,-3.2],archiveGate:[10.2,2.2],archive:[10.4,10.3],exit:[10.3,-10.3]},
 spawn:{x:-14,z:-.45,yaw:-Math.PI/2},
 furniture:[[-14,-10.3,2.3,1.2,'sample-rack'],[-8.6,-10.3,1.8,1.2,'sample-rack'],[-4.8,-10.3,2.6,1.4,'pump-module'],[3,-10.4,2.7,1.4,'pump-module'],[7.1,-10.3,2.1,1.15,'research-console'],[14,-10.3,2.1,1.15,'research-console'],[-13.5,10.4,2.1,1.2,'sample-rack'],[-6.1,10.4,1.7,1.2,'sample-rack'],[-2.6,10.3,1.5,1.1,'sample-rack'],[2.6,10.3,1.5,1.1,'sample-rack'],[6.1,10.3,1.7,1.1,'research-console'],[14,10.3,2.1,1.1,'research-console']],
 partitions:[[-13.9,-1.65,2.3,.22],[-5.8,.8,2.1,.22],[6.2,-1.6,2.2,.22],[14,.8,2.1,.22]],passageName:'Pressure transfer passage'
 });
}
export function climateLayout(theme,baseStations){
 return modules('climate',theme,baseStations,{
 width:30,depth:28,north:-2.0,south:4.0,splitN:[-6,3],splitS:[-8,5],entries:[-10.7,-1.6,8.6,-11.1,-1.3,10.0],
 colors:[0x526a73,0x526b78,0x495f73,0x62737d,0x536a73,0x576979],
 positions:{microscope:[-10.9,-6.8],indicator:[-9.0,7.9],moments:[-3.9,-6.4],density:[-2.6,9.6],equation:[-8,-9.3],graph:[8.2,8.0],osmosis:[-12.4,10.2],separation:[.6,6.6],energy:[.5,-8.5],variables:[12.7,10.3],spectrum:[11.9,-7.5]},
 objects:{drawer:[1.7,10.3],note:[1.7,10.3],power:[-1.2,-11.0],door:[8.6,-2],archiveGate:[10,4],archive:[10.1,12.3],exit:[8.7,-12.3]},
 spawn:{x:-13,z:1.0,yaw:-Math.PI/2},
 furniture:[[-13,-12.2,1.9,1.1,'sample-rack'],[-7.5,-12.2,1.7,1.1,'sample-rack'],[-4.6,-12.2,1.8,1.3,'heater-module'],[1.5,-12.2,1.6,1.3,'heater-module'],[5.5,-12.2,1.8,1.1,'research-console'],[13,-12.2,1.8,1.1,'research-console'],[-13.2,12.2,1.6,1.1,'sample-rack'],[-9.7,12.2,1.5,1.1,'sample-rack'],[-6.0,12.2,1.8,1.2,'sample-rack'],[3.1,12.2,1.8,1.2,'sample-rack'],[6.8,12.2,1.8,1.1,'research-console'],[13.2,12.2,1.7,1.1,'research-console']],
 partitions:[[-10.0,1.4,3.1,.22],[-5.2,-.6,.22,2.0],[3.6,2.4,.22,2.3],[10.0,.2,3.3,.22]],passageName:'Insulated utility corridor'
 });
}
