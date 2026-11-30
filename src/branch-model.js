import {newRooms} from './new-rooms.js';
import {required} from './curriculum.js';
// Both routes preserve every assigned science investigation. The decision changes the entry sequence and final verification.
const rows={
  "lab": {
    "diagnostics": [
      "Sample-first investigation",
      "density",
      "Verify the physical sample readings before opening analysis.",
      "Which check tests whether a measured density is repeatable?",
      "Repeat the mass and volume measurements",
      "Change the sample and the method",
      "Use only the first reading",
      "Repeat measurements under the same conditions to assess repeatability.",
      "Sample evidence secured"
    ],
    "engineering": [
      "Energy-first recovery",
      "energy",
      "Check the energy transfer before opening analysis.",
      "Which quantity is conserved during energy transfers?",
      "Total energy",
      "Useful energy only",
      "Temperature",
      "Energy is conserved even when some is dissipated.",
      "Energy supply verified"
    ]
  },
  "space": {
    "diagnostics": [
      "Cargo-first investigation",
      "density",
      "Verify the cargo records before opening analysis.",
      "Why compare cargo mass with the original manifest?",
      "To test whether mass has changed",
      "To measure the temperature",
      "To determine the colour",
      "Comparing with a baseline tests the mass-change hypothesis.",
      "Cargo evidence secured"
    ],
    "engineering": [
      "Thruster-first recovery",
      "moments",
      "Verify the thrust diagnostic before opening analysis.",
      "What must be true for a spacecraft to accelerate?",
      "There is a non-zero resultant force",
      "All forces are balanced",
      "Its mass becomes zero",
      "Acceleration requires a resultant force.",
      "Flight control verified"
    ]
  },
  "bio": {
    "diagnostics": [
      "Specimen-first investigation",
      "osmosis",
      "Check water movement before opening analysis.",
      "Why keep temperature and water supply constant when testing light intensity?",
      "To isolate the effect of light",
      "To make all variables independent",
      "To avoid recording results",
      "Controlling other variables helps establish the effect of the independent variable.",
      "Specimen evidence secured"
    ],
    "engineering": [
      "Metabolism-first recovery",
      "energy",
      "Check the energy requirements of the culture first.",
      "What process uses light energy to make glucose in plants?",
      "Photosynthesis",
      "Diffusion",
      "Digestion",
      "Photosynthesis transfers light energy into chemical stores.",
      "Culture recovery verified"
    ]
  },
  "chem": {
    "diagnostics": [
      "Sample-first investigation",
      "separation",
      "Complete the separation check before opening analysis.",
      "Why use a pencil line in paper chromatography?",
      "Graphite does not dissolve in the usual solvent",
      "Pencil ink travels faster",
      "It changes the solvent temperature",
      "Pencil graphite does not interfere with the chromatogram.",
      "Sample evidence secured"
    ],
    "engineering": [
      "Reaction-first recovery",
      "energy",
      "Check the reaction energy before opening analysis.",
      "What is needed to compare two reaction temperatures fairly?",
      "Keep other relevant variables constant",
      "Use different reactants",
      "Change concentration as well",
      "Controlling other variables isolates temperature.",
      "Reaction recovery verified"
    ]
  },
  "blackout": {
    "diagnostics": [
      "Measurement-first investigation",
      "density",
      "Verify the meter readings before opening analysis.",
      "Why compare readings from two independent ammeters?",
      "To check whether a single meter is faulty",
      "To double the current",
      "To remove resistance",
      "Independent measurements help identify instrument errors.",
      "Meter evidence secured"
    ],
    "engineering": [
      "Supply-first recovery",
      "energy",
      "Verify energy transfer before opening analysis.",
      "What is required for current to flow in a simple circuit?",
      "A complete conducting path and potential difference",
      "An open switch",
      "A broken wire",
      "A complete path and potential difference allow current to flow.",
      "Grid recovery verified"
    ]
  },
  "tomb": {
    "diagnostics": [
      "Artefact-first investigation",
      "density",
      "Verify the artefact measurements before opening analysis.",
      "Which measurement is needed alongside mass to calculate density?",
      "Volume",
      "Temperature",
      "Time",
      "Density equals mass divided by volume.",
      "Artefact evidence secured"
    ],
    "engineering": [
      "Mechanism-first recovery",
      "moments",
      "Check the moving mechanism before opening analysis.",
      "What force opposes motion between two surfaces?",
      "Friction",
      "Magnetism in every case",
      "Upthrust in every case",
      "Friction opposes relative motion between surfaces.",
      "Mechanism recovery verified"
    ]
  }
};
for(const [id,r] of Object.entries(newRooms))rows[id]=r.branch;
export const branchingEnabled=v=>v?.branching===true&&Object.hasOwn(rows,v.scenario);
export function routeOptions(v){if(!branchingEnabled(v))return [];return Object.entries(rows[v.scenario]).map(([id,[title,station,description,prompt,correct,a,b,explanation,ending]])=>({id,title,station,description,prompt,correct,choices:[correct,a,b],explanation,ending})).filter(r=>required(v).includes(r.station));}
export function currentRoute(s,v){return routeOptions(v).find(r=>r.id===s?.route)||null;}
export function gateRequirements(s,v){const base=v.gateRequires??['microscope','indicator','equation'].filter(id=>required(v).includes(id));const route=currentRoute(s,v);return [...new Set([...base,...(route?[route.station]:[])])];}
export function branchTransition(s,v,action,value){const fail=message=>({state:s,ok:false,message});if(!branchingEnabled(v))return fail('Story decisions are disabled.');if(action==='choose-route'){if(s.route)return fail('Your team has already committed to a route.');if(!s.note||!s.power||s.door)return fail('Recover the note and power, then choose at the security keypad before unlocking it.');const route=routeOptions(v).find(r=>r.id===value);if(!route)return fail('Choose a valid recovery strategy.');return {state:{...s,route:route.id},ok:true,message:route.title+' selected. '+route.description};}const route=currentRoute(s,v);if(!route||!s.door||!s.archiveGate||!s.archive||!required(v).every(id=>s.solved.includes(id)))return fail('Complete the assigned investigations and recover the archive first.');if(s.routeVerified)return fail('Recovery strategy already verified.');if(value!==route.correct)return fail('Reconsider the scientific principle behind your recovery strategy.');return {state:{...s,routeVerified:true},ok:true,message:route.explanation};}
