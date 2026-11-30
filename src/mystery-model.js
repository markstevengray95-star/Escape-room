import {newRooms} from './new-rooms.js';
import {required} from './curriculum.js';
// Fictional incident observations are separate from the assigned exam-style questions.
const rows={
  "lab": [
    "The containment alarm",
    "The cooling monitor triggered a shutdown. Identify the cause from the archived incident readings.",
    [
      "Cooling fan stopped",
      "Temperature sensor falsely reported overheating",
      "Loss of sample mass"
    ],
    "Cooling fan stopped",
    "A safety log records a temperature alarm during a routine test.",
    "An independent thermometer confirms the chamber warmed from 21°C to 39°C.",
    "The fan speed record falls to zero while its supply remains on.",
    "The sealed sample's mass is unchanged.",
    "Independent temperature and fan readings support failed cooling rather than a false reading or missing sample."
  ],
  "space": [
    "The drifting spacecraft",
    "Navigation recorded unexpected motion during a simulated manoeuvre.",
    [
      "Unbalanced thrust",
      "A change in cargo mass",
      "A faulty velocity display"
    ],
    "Unbalanced thrust",
    "The flight log records an unexpected change in velocity.",
    "Two independent velocity sensors agree that the spacecraft accelerated.",
    "The thrust log shows one thruster produced a larger force than the opposing thruster.",
    "The cargo manifest shows unchanged mass.",
    "An imbalance of forces causes acceleration; the independent sensor rules out a faulty display."
  ],
  "bio": [
    "The stalled culture",
    "A plant-cell culture stopped increasing its biomass. Examine the controlled investigation records.",
    [
      "Insufficient light",
      "Excessively high temperature",
      "Lack of water"
    ],
    "Insufficient light",
    "Two identical plant cultures were compared over the same interval.",
    "The affected culture received much less light than the control culture.",
    "Growth resumed when light was restored without changing other conditions.",
    "Water supply and temperature records match the healthy culture.",
    "Light is needed for photosynthesis. Restoring light while controlling other conditions supports the diagnosis."
  ],
  "chem": [
    "The slow reaction",
    "The safety laboratory reports an unusually slow simulated reaction.",
    [
      "Lower temperature",
      "Less concentrated reactants",
      "An inaccurate timer"
    ],
    "Lower temperature",
    "Two runs used the same reactants and apparatus.",
    "The temperature log shows the affected run was colder.",
    "A repeat at the original temperature restored the original reaction time; concentration was held constant.",
    "Two independent timers recorded matching times.",
    "At lower temperature particles have less kinetic energy and fewer collisions are successful. The controlled repeat supports the diagnosis."
  ],
  "blackout": [
    "The interrupted circuit",
    "One simulated branch of the electrical grid failed.",
    [
      "Open connection",
      "Complete supply failure",
      "Faulty current display"
    ],
    "Open connection",
    "The maintenance log identifies a branch with no current.",
    "Other branches still operate using the same power supply.",
    "The branch continuity check shows a break in the conducting path.",
    "A second ammeter also reads zero.",
    "An open connection prevents current through that branch even though the supply is operating."
  ],
  "tomb": [
    "The immovable stone",
    "A simulated lifting mechanism failed to move a stone along its track.",
    [
      "Increased friction",
      "A decrease in the stone's mass",
      "Faulty distance scale"
    ],
    "Increased friction",
    "The previous survey recorded the stone moving under the same pulling force.",
    "The track inspection shows rough debris on the sliding surface.",
    "A controlled repeat on a cleared track moves the same stone using the same force.",
    "Independent distance readings agree and the stone's mass is unchanged.",
    "The rough surface increases friction; restoring the original surface while controlling force and mass supports that explanation."
  ]
};
for(const [id,r] of Object.entries(newRooms))rows[id]=r.mystery;
export const mysteryEnabled=v=>v?.mystery===true&&Object.hasOwn(rows,v.scenario);
export function mysteryCase(v){if(!mysteryEnabled(v))return null;const [title,brief,hypotheses,correct,context,a,b,archive,explanation]=rows[v.scenario],ids=required(v);return {title,brief,hypotheses,correct,explanation,evidence:[{id:'log',title:'Incident log',source:'note',text:context},{id:'test-a',title:'Diagnostic reading',source:ids[0],text:a},{id:'test-b',title:'Independent comparison',source:ids[1],text:b},{id:'archive',title:'Archived check',source:'archive',text:archive}]};}
export function evidenceBoard(s,v){const c=mysteryCase(v);if(!c)return [];return c.evidence.map(e=>({...e,collected:e.source==='note'||e.source==='archive'?!!s[e.source]:(s.solved||[]).includes(e.source)}));}
export function mysteryReady(s,v){return mysteryEnabled(v)&&!!s.door&&!!s.archive&&required(v).every(id=>(s.solved||[]).includes(id))&&evidenceBoard(s,v).every(e=>e.collected);}
export function mysteryTransition(s,v,value){const fail=message=>({state:s,ok:false,message});const c=mysteryCase(v);if(!c)return fail('No scientific mystery is assigned.');if(s.diagnosis)return fail('The diagnosis is already verified.');if(!mysteryReady(s,v))return fail('Collect all the scientific evidence before submitting a diagnosis.');if(value?.hypothesis!==c.correct)return fail('That explanation does not account for the incident readings. Compare the evidence again.');const ids=value?.evidence;if(!Array.isArray(ids)||ids.length!==2||new Set(ids).size!==2||!ids.includes('test-a')||!ids.includes('test-b'))return fail('Choose the two diagnostic observations that directly support the explanation.');return {state:{...s,diagnosis:{hypothesis:c.correct,evidence:['test-a','test-b']}},ok:true,message:c.explanation};}
