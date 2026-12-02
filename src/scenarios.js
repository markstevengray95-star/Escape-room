import {laboratoryLayout,oceanLayout,climateLayout} from './research-layouts.js';
import {furnishLayout} from './station-layouts.js';
import {newRooms} from './new-rooms.js';
import {tombLayout} from './tomb-layout.js';
import {powerLayout} from './power-layout.js';
import {chemLayout} from './chem-layout.js';
import {bioLayout} from './bio-layout.js';
import {spaceLayout} from './space-layout.js';
import {stations} from './puzzles.js';
export const scenarios={
 lab:{title:'Laboratory Lockdown',description:'Investigate the locked research facility, restore power and recover the archive code.',names:['Biology','Physics','Control','Chemistry','Stores','Analysis'],wall:0x667c86,floor:0x35464b,light:0xcdefff,accent:0x68b8ac,sx:1,sz:1,mirror:1,props:[],stationNames:[],note:'Laboratory note',archive:'Archive computer',exit:'Final exit terminal',door:'Control room keypad',gate:'Analysis security gate'},
 space:{title:'Lost in Space',description:'A damaged research spacecraft has lost navigation. Restore the ship systems, verify life support and recover the launch authorisation.',names:['Life support','Engineering','Flight deck','Sample bay','Cargo hold','Navigation'],wall:0x3b4c64,floor:0x263143,light:0xa4c7ff,accent:0x66b7ff,sx:1.12,sz:.9,mirror:1,props:[[-8,-3.8,1.1,.8],[0,3.8,1.2,.8],[8,3.8,1.2,.8]],stationNames:['Oxygen monitor','Water recycler','Thruster balance','Cargo density','Fuel chemistry','Navigation clock','Plant module','Waste recycler','Solar supply','Telemetry planner','Thermal scanner'],note:'Flight log',archive:'Navigation computer',exit:'Launch console',door:'Flight deck airlock',gate:'Navigation airlock'},
 bio:{title:'The Secret Experiment',description:'A fictional biological containment alarm has locked the facility. Identify the specimens and verify the safe release procedure.',names:['Cell culture','Incubator','Release control','Diagnostics','Records','Containment'],wall:0x45685b,floor:0x28473e,light:0xc9ffe4,accent:0x79d9a4,sx:.92,sz:1.12,mirror:-1,props:[[-8,-3.9,1.3,.7],[-8,3.7,1.1,.8],[0,-3.8,1.1,.8]],stationNames:['Cell culture','Diagnostic test','Incubator controls','Specimen balance','Metabolism console','Growth monitor','Membrane test','Purification station','Incubator energy','Experiment design','Temperature scanner'],note:'Research log',archive:'Containment record',exit:'Release console',door:'Release control door',gate:'Containment gate'},
 chem:{title:'Chemical Chaos',description:'A fictional laboratory safety system has shut down. Identify unknown materials, complete chemical analyses and restore the safety interlock.',names:['Materials','Reaction lab','Safety control','Wet chemistry','Reagent store','Analysis lab'],wall:0x6d6250,floor:0x494139,light:0xffe0ae,accent:0xf2b96a,sx:1.05,sz:1.1,mirror:1,props:[[-8,3.7,1.4,.7],[0,-3.8,1.1,.7],[8,-3.8,1.1,.7]],stationNames:['Material scanner','pH bench','Reaction apparatus','Material density','Equation terminal','Rate monitor','Solution tester','Chromatography','Reaction energy','Fair test planner','Spectral analyser'],note:'Safety record',archive:'Analysis record',exit:'Safety release',door:'Safety interlock',gate:'Analysis interlock'},
 blackout:{title:'Total Blackout',description:'The power station has shut down. Diagnose the simulated electrical network, calculate energy transfers and restore the control systems.',names:['Transformer bay','Turbine hall','Grid control','Electrical workshop','Spare parts','Diagnostics'],wall:0x4b515b,floor:0x30343a,light:0xffcc85,accent:0xe9a94e,sx:1.14,sz:1.02,mirror:-1,props:[[-8,-3.9,1.2,.8],[0,3.8,1.3,.8],[8,3.8,1.1,.7]],stationNames:['Transformer monitor','Conductor test','Turbine lever','Generator load','Circuit terminal','Grid monitor','Insulator test','Cable store','Energy meter','Diagnostics planner','Heat monitor'],note:'Maintenance log',archive:'Grid synchronisation record',exit:'Grid restart console',door:'Grid control gate',gate:'Diagnostics gate'},
 tomb:{title:'The Forgotten Tomb',description:'An archaeological survey team is trapped in a fictional ancient chamber. Use scientific reasoning to interpret artefacts and unlock the exit.',names:['Artefacts','Mechanisms','Exit chamber','Mineral gallery','Survey store','Dating chamber'],wall:0x8b7457,floor:0x514335,light:0xffd29c,accent:0xd6a76a,sx:.9,sz:1.06,mirror:-1,props:[[-8,3.7,1.1,.9],[0,-3.8,1.4,.9],[8,-3.8,1.2,.9]],stationNames:['Artefact lens','Mineral test','Counterweight','Stone density','Material reaction','Dating monitor','Preservation test','Sample separator','Lifting mechanism','Survey notebook','Light analyser'],note:'Survey scroll',archive:'Dating inscription',exit:'Exit mechanism',door:'Exit chamber seal',gate:'Dating chamber seal'}
};
for(const [id,r] of Object.entries(newRooms))scenarios[id]={...r,stationNames:r.stations,sx:id==='ocean'?1.18:1.1,sz:id==='ocean'?1.05:1.2,mirror:1,props:[]};
export const scenarioIds=Object.keys(scenarios);
export function scenarioLayout(id='lab'){return furnishLayout(rawScenarioLayout(id));}
function rawScenarioLayout(id='lab'){
 const theme=scenarios[id];if(!theme)throw Error('Unknown escape room.');
 if(id==='space')return spaceLayout(theme,stations);
 if(id==='bio')return bioLayout(theme,stations);
 if(id==='chem')return chemLayout(theme,stations);
 if(id==='blackout')return powerLayout(theme,stations);
 if(id==='tomb')return tombLayout(theme,stations);
 if(id==='lab')return laboratoryLayout(theme,stations);
 if(id==='ocean')return oceanLayout(theme,stations);
 if(id==='climate')return climateLayout(theme,stations);
 throw Error('Unknown escape room.');
}
