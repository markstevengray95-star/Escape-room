// Device-specific canvas readouts. The numeric values come from the simulation state.
export function drawEnergyInstrument(ctx,s){
 const W=640,H=420;
 const format=v=>v===null?'—':String(Math.round(v*100)/100);
 const text=(t,x,y,size=28,color='#dcebe7',font='sans-serif')=>{ctx.fillStyle=color;ctx.font='bold '+size+'px '+font;ctx.textAlign='center';ctx.fillText(t,x,y);};
 const background=color=>{ctx.fillStyle=color;ctx.fillRect(0,0,W,H);};
 const meter=(label,value,x,y,w,h)=>{ctx.fillStyle='#101d23';ctx.fillRect(x,y,w,h);text(label,x+w/2,y+29,22,'#b1ccc7');text(value,x+w/2,y+h-17,40,'#aee6c8','monospace');};
 const status=s.complete?'READING SAVED':s.running?'RECORDING':s.resetDone?'READY':'RESET METER';
 if(s.device==='Solar supply'){
  background('#183045');text('SOLAR ARRAY / DC POWER',320,39,29);
  meter('INPUT POWER',format(s.power)+' W',26,65,286,125);meter('ELAPSED TIME',s.time+' s',328,65,286,125);
  text('ENERGY TRANSFERRED',320,244,25,'#aec9dc');text(format(s.value)+' J',320,314,61,'#b4e2d7','monospace');text(status,320,390,23);
 }else if(s.device==='Motor'){
  background('#29363c');text('MOTOR LOAD TEST',320,40,30);
  meter('ELECTRICAL POWER',format(s.power)+' W',35,64,570,116);
  text('RUN TIME',160,225,24);text(s.time+' s',160,280,44,'#c9e3cf','monospace');
  text('ENERGY',464,225,24);text(format(s.value)+' J',464,280,44,'#c9e3cf','monospace');
  ctx.fillStyle='#687e84';ctx.fillRect(55,323,530,20);ctx.fillStyle='#a4d9c0';ctx.fillRect(55,323,530*s.time/s.maxTime,20);text(status,320,392,22);
 }else if(s.device==='Pump'){
  background('#133f47');text('MARINE PUMP • ENERGY',320,43,30);
  text('SUPPLY',160,104,23);text(format(s.power)+' W',160,156,42,'#bee6df','monospace');
  text('RUN TIME',480,104,23);text(s.time+' s',480,156,42,'#bee6df','monospace');
  ctx.strokeStyle='#93b8b9';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(50,232);ctx.lineTo(230,232);ctx.stroke();ctx.beginPath();ctx.arc(320,232,50,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(370,232);ctx.lineTo(590,232);ctx.stroke();
  text('E = Pt',320,240,24);text(format(s.value)+' J',320,339,53,'#c4ece2','monospace');text(status,320,392,23);
 }else if(s.device==='Heater'){
  background('#e5e3d6');text('THERMAL ENERGY METER',320,38,29,'#3d4746');ctx.fillStyle='#bcc7ac';ctx.fillRect(42,61,556,140);
  text(format(s.value)+' J',320,154,66,'#29382c','monospace');
  text('POWER',160,247,24,'#4b5851');text(format(s.power)+' W',160,290,38,'#38463d','monospace');
  text('TIME',480,247,24,'#4b5851');text(s.time+' s',480,290,38,'#38463d','monospace');
  ctx.fillStyle=s.running?'#b77b47':'#9baca4';ctx.fillRect(42,328,556,46);text(status,320,359,23,'#263b36');
 }else return false;
 return true;
}
