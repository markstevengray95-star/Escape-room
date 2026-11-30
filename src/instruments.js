// Interactive instrument settings for the existing guided investigations.
// Each control represents a particular procedure, with deterministic readings.
const range=(label,min,max,step,start,target,unit,kind,hint,tolerance=0)=>({type:'range',label,min,max,step,start,target,unit,kind,hint,tolerance});
const place=(item,target,other,kind)=>({type:'place',item,target,other,kind});
const focus=range('Focus adjustment',0,100,1,15,70,'%','focus','Adjust the focus until the specimen is sharp, then record the observation.',4);
const balance=place('Sample','Balance pan','Storage tray','balance');
const immersion=range('Immersion depth',0,100,5,0,100,'%','immersion','Lower the sample until it is completely submerged.');
const indicator=place('Indicator dropper','Sample tube','Waste tray','indicator');
const time=(target)=>range('Elapsed time',0,target*2,1,0,target,'s','time','Set the simulated recorder to the specified reading time.');
const temp=(target)=>range('Water bath temperature',0,100,1,20,target,'°C','temperature','Adjust the simulated water bath to the temperature required for this run.');
const current=(target)=>range('Current',0,3,.1,0,target,'A','current','Set the current for this comparison while the coil and core remain unchanged.',.001);
const controls={
 'aqa-lab-0':{0:place('Prepared slide','Microscope stage','Storage tray','slide'),1:focus},
 'aqa-lab-1':{1:indicator},
 'aqa-lab-3':{1:balance,3:immersion},
 'aqa-space-0':{1:place('Cargo module','Mass sensor','Storage tray','balance')},
 'aqa-space-2':{2:time(40)},
 'aqa-space-6':{2:time(4)},
 'aqa-bio-0':{0:place('Prepared slide','Microscope stage','Storage tray','slide'),1:focus},
 'aqa-bio-2':{1:temp(37),2:temp(80)},
 'aqa-bio-3':{1:place('Specimen','Pure water','Salt solution','osmosis')},
 'aqa-chem-1':{1:indicator},
 'aqa-chem-6':{1:temp(20),2:temp(40)},
 'aqa-chem-7':{1:place('Ink applicator','Pencil baseline','Solvent reservoir','chromatography'),2:range('Solvent level',0,30,1,20,5,'mm','solvent','The baseline is 10 mm above the bottom. Set the solvent below it to the 5 mm mark.')},
 'aqa-blackout-0':{1:current(1),2:current(2)},
 'aqa-blackout-4':{1:place('Second resistor','End of first resistor','Across the first resistor','circuit')},
 'aqa-blackout-5':{2:time(30)},
 'aqa-tomb-0':{0:range('Angle to the normal',0,90,1,0,45,'°','angle','Set the incident ray to 45° to the normal.'),1:place('Glass block','Ray path','Storage tray','optics')},
 'aqa-tomb-2':{2:range('Distance along track',0,6,.1,0,3,'m','distance','Move the simulated stone to the 3 m reading.',.001)},
 'aqa-tomb-3':{1:balance,3:immersion},
 'aqa-ocean-2':{1:balance},
 'aqa-ocean-5':{2:time(20)},
 'aqa-ocean-1':{1:indicator},
 'aqa-climate-2':{1:balance},
 'aqa-climate-5':{2:time(30)},
 'aqa-climate-1':{1:place('Gas sensor','Sample port','Storage tray','sensor')}
};
export const instrumentControl=(q,index)=>controls[q?.id]?.[index]||null;
export function instrumentAccept(control,value){if(!control)return false;if(control.type==='place')return value===control.target;return typeof value==='number'&&Number.isFinite(value)&&value>=control.min&&value<=control.max&&Math.abs(value-control.target)<=control.tolerance+1e-8;}
export function expectedInstruments(q){return Object.fromEntries(Object.entries(controls[q?.id]||{}).map(([i,c])=>[i,c.target]));}
export function validateInstruments(q,values){const expected=controls[q?.id]||{},entries=Object.entries(expected);if(!entries.length)return true;return !!values&&typeof values==='object'&&!Array.isArray(values)&&Object.keys(values).length===entries.length&&entries.every(([i,c])=>Object.hasOwn(values,i)&&instrumentAccept(c,values[i]));}
