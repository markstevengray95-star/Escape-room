import {expectedInstruments,validateInstruments} from './instruments.js';
// Original simulated AQA apparatus procedures; shared validation in solo and multiplayer.
export const physicalTasks={
  "aqa-lab-0": {
    "title": "Microscope",
    "setup": "Prepare and measure a cell image.",
    "steps": [
      {
        "correct": "Secure slide",
        "choices": [
          "Secure slide",
          "Remove slide"
        ],
        "reading": "Slide secured"
      },
      {
        "correct": "Focus illuminated specimen",
        "choices": [
          "Focus illuminated specimen",
          "Switch lamp off"
        ],
        "reading": "Sharp image at ×300"
      },
      {
        "correct": "Read calibrated image scale",
        "choices": [
          "Read calibrated image scale",
          "Measure slide edge"
        ],
        "reading": "Image width: 12 mm"
      }
    ],
    "prompt": "Calculate actual cell width.",
    "unit": "µm",
    "numeric": true
  },
  "aqa-lab-1": {
    "title": "Indicator test",
    "setup": "Identify the unknown solution.",
    "steps": [
      {
        "correct": "Use clean test tube",
        "choices": [
          "Use clean test tube",
          "Mix unknown samples"
        ],
        "reading": "Sample ready"
      },
      {
        "correct": "Add universal indicator",
        "choices": [
          "Add universal indicator",
          "Add water only"
        ],
        "reading": "Orange-red colour; pH 3"
      }
    ],
    "prompt": "Classify the solution.",
    "unit": "",
    "numeric": false
  },
  "aqa-lab-3": {
    "title": "Density",
    "setup": "Measure mass and water displacement.",
    "steps": [
      {
        "correct": "Zero empty balance",
        "choices": [
          "Zero empty balance",
          "Zero with sample on balance"
        ],
        "reading": "0 g"
      },
      {
        "correct": "Place sample on balance",
        "choices": [
          "Place sample on balance",
          "Remove sample"
        ],
        "reading": "Mass: 72 g"
      },
      {
        "correct": "Read initial meniscus",
        "choices": [
          "Read initial meniscus",
          "Read top of meniscus"
        ],
        "reading": "Initial volume: 40 cm³"
      },
      {
        "correct": "Fully immerse sample",
        "choices": [
          "Fully immerse sample",
          "Partially immerse sample"
        ],
        "reading": "Final volume: 64 cm³"
      }
    ],
    "prompt": "Calculate density.",
    "unit": "g/cm³",
    "numeric": true
  },
  "aqa-space-0": {
    "title": "Thruster test",
    "setup": "Measure mass and resultant force.",
    "steps": [
      {
        "correct": "Zero mass sensor",
        "choices": [
          "Zero mass sensor",
          "Apply thrust first"
        ],
        "reading": "0 kg"
      },
      {
        "correct": "Attach module",
        "choices": [
          "Attach module",
          "Detach module"
        ],
        "reading": "Mass: 50 kg"
      },
      {
        "correct": "Run thrust test",
        "choices": [
          "Run thrust test",
          "Switch off supply"
        ],
        "reading": "Resultant force: 150 N"
      }
    ],
    "prompt": "Calculate acceleration.",
    "unit": "m/s²",
    "numeric": true
  },
  "aqa-space-2": {
    "title": "Solar energy",
    "setup": "Measure power and running time.",
    "steps": [
      {
        "correct": "Reset energy meter",
        "choices": [
          "Reset energy meter",
          "Disconnect meter"
        ],
        "reading": "Meter reset"
      },
      {
        "correct": "Switch supply on",
        "choices": [
          "Switch supply on",
          "Leave supply off"
        ],
        "reading": "Power: 250 W"
      },
      {
        "correct": "Record elapsed time",
        "choices": [
          "Record elapsed time",
          "Stop immediately"
        ],
        "reading": "Time: 40 s"
      }
    ],
    "prompt": "Calculate transferred energy.",
    "unit": "J",
    "numeric": true
  },
  "aqa-space-6": {
    "title": "Velocity trace",
    "setup": "Measure velocity at two times.",
    "steps": [
      {
        "correct": "Reset time",
        "choices": [
          "Reset time",
          "Disconnect recorder"
        ],
        "reading": "Recorder ready"
      },
      {
        "correct": "Start recording",
        "choices": [
          "Start recording",
          "Stop recording"
        ],
        "reading": "At 0 s: 4 m/s"
      },
      {
        "correct": "Read after 4 s",
        "choices": [
          "Read after 4 s",
          "Read position instead"
        ],
        "reading": "At 4 s: 12 m/s"
      }
    ],
    "prompt": "Calculate acceleration.",
    "unit": "m/s²",
    "numeric": true
  },
  "aqa-bio-0": {
    "title": "Cell microscopy",
    "setup": "Inspect the prepared specimen.",
    "steps": [
      {
        "correct": "Place slide",
        "choices": [
          "Place slide",
          "Remove slide"
        ],
        "reading": "Slide secured"
      },
      {
        "correct": "Focus and illuminate",
        "choices": [
          "Focus and illuminate",
          "Switch lamp off"
        ],
        "reading": "Nucleus, cytoplasm, membrane and rigid outer wall visible"
      }
    ],
    "prompt": "Which structure distinguishes the specimen from an animal cell?",
    "unit": "",
    "numeric": false
  },
  "aqa-bio-2": {
    "title": "Enzyme temperature",
    "setup": "Compare enzyme activity with a fair test.",
    "steps": [
      {
        "correct": "Keep enzyme, substrate and pH constant",
        "choices": [
          "Keep enzyme, substrate and pH constant",
          "Change enzyme concentration"
        ],
        "reading": "Control variables matched"
      },
      {
        "correct": "Test at 37 °C",
        "choices": [
          "Test at 37 °C",
          "Remove substrate"
        ],
        "reading": "Reaction observed"
      },
      {
        "correct": "Test at 80 °C",
        "choices": [
          "Test at 80 °C",
          "Add extra enzyme"
        ],
        "reading": "Little or no reaction"
      }
    ],
    "prompt": "Why does the enzyme lose activity at very high temperature?",
    "unit": "",
    "numeric": false
  },
  "aqa-bio-3": {
    "title": "Osmosis",
    "setup": "Measure mass before and after exposure to pure water.",
    "steps": [
      {
        "correct": "Weigh specimen",
        "choices": [
          "Weigh specimen",
          "Skip initial measurement"
        ],
        "reading": "Initial mass: 2.0 g"
      },
      {
        "correct": "Place in pure water",
        "choices": [
          "Place in pure water",
          "Place in concentrated salt solution"
        ],
        "reading": "Specimen immersed"
      },
      {
        "correct": "Blot and reweigh",
        "choices": [
          "Blot and reweigh",
          "Weigh with pooled water"
        ],
        "reading": "Final mass: 2.3 g"
      }
    ],
    "prompt": "Which direction did net water movement occur?",
    "unit": "",
    "numeric": false
  },
  "aqa-chem-1": {
    "title": "Indicator test",
    "setup": "Identify the unknown solution.",
    "steps": [
      {
        "correct": "Use clean test tube",
        "choices": [
          "Use clean test tube",
          "Mix unknown samples"
        ],
        "reading": "Sample ready"
      },
      {
        "correct": "Add universal indicator",
        "choices": [
          "Add universal indicator",
          "Add water only"
        ],
        "reading": "Blue-purple colour; pH 11"
      }
    ],
    "prompt": "Classify the solution.",
    "unit": "",
    "numeric": false
  },
  "aqa-chem-6": {
    "title": "Reaction rate",
    "setup": "Compare reactions at two temperatures.",
    "steps": [
      {
        "correct": "Keep quantities and concentration constant",
        "choices": [
          "Keep quantities and concentration constant",
          "Change concentration too"
        ],
        "reading": "Fair test prepared"
      },
      {
        "correct": "Run at 20 °C",
        "choices": [
          "Run at 20 °C",
          "Remove reactant"
        ],
        "reading": "Time to endpoint: 60 s"
      },
      {
        "correct": "Run at 40 °C",
        "choices": [
          "Run at 40 °C",
          "Double concentration"
        ],
        "reading": "Time to same endpoint: 25 s"
      }
    ],
    "prompt": "Why is the warmer reaction faster?",
    "unit": "",
    "numeric": false
  },
  "aqa-chem-7": {
    "title": "Chromatography",
    "setup": "Separate the components of an ink sample.",
    "steps": [
      {
        "correct": "Draw pencil baseline",
        "choices": [
          "Draw pencil baseline",
          "Draw ink baseline"
        ],
        "reading": "Baseline prepared"
      },
      {
        "correct": "Spot ink on line",
        "choices": [
          "Spot ink on line",
          "Immerse whole paper"
        ],
        "reading": "Sample applied"
      },
      {
        "correct": "Keep solvent below baseline",
        "choices": [
          "Keep solvent below baseline",
          "Submerge ink spot"
        ],
        "reading": "Three separated dye spots"
      }
    ],
    "prompt": "Name the technique.",
    "unit": "",
    "numeric": false
  },
  "aqa-blackout-0": {
    "title": "Electromagnet",
    "setup": "Compare the effect of current.",
    "steps": [
      {
        "correct": "Keep coil and core unchanged",
        "choices": [
          "Keep coil and core unchanged",
          "Change core each time"
        ],
        "reading": "Coil and core fixed"
      },
      {
        "correct": "Set current to 1 A",
        "choices": [
          "Set current to 1 A",
          "Open switch"
        ],
        "reading": "3 paperclips lifted"
      },
      {
        "correct": "Set current to 2 A",
        "choices": [
          "Set current to 2 A",
          "Remove coil turns"
        ],
        "reading": "7 paperclips lifted"
      }
    ],
    "prompt": "Which change strengthened the electromagnet?",
    "unit": "",
    "numeric": false
  },
  "aqa-blackout-4": {
    "title": "Series circuit",
    "setup": "Connect and measure two resistors.",
    "steps": [
      {
        "correct": "Open supply switch",
        "choices": [
          "Open supply switch",
          "Short circuit supply"
        ],
        "reading": "Supply isolated"
      },
      {
        "correct": "Connect resistors end to end",
        "choices": [
          "Connect resistors end to end",
          "Connect in parallel"
        ],
        "reading": "Series circuit assembled"
      },
      {
        "correct": "Read both resistance labels",
        "choices": [
          "Read both resistance labels",
          "Ignore second resistor"
        ],
        "reading": "R₁ = 5 Ω; R₂ = 5 Ω"
      }
    ],
    "prompt": "Calculate total resistance.",
    "unit": "Ω",
    "numeric": true
  },
  "aqa-blackout-5": {
    "title": "Motor energy",
    "setup": "Collect power and time readings.",
    "steps": [
      {
        "correct": "Reset energy meter",
        "choices": [
          "Reset energy meter",
          "Disconnect meter"
        ],
        "reading": "Meter reset"
      },
      {
        "correct": "Run motor",
        "choices": [
          "Run motor",
          "Leave motor off"
        ],
        "reading": "Power: 400 W"
      },
      {
        "correct": "Record running time",
        "choices": [
          "Record running time",
          "Stop immediately"
        ],
        "reading": "Time: 30 s"
      }
    ],
    "prompt": "Calculate energy transferred.",
    "unit": "J",
    "numeric": true
  },
  "aqa-tomb-0": {
    "title": "Refraction",
    "setup": "Observe a ray through a glass block.",
    "steps": [
      {
        "correct": "Aim at an angle to normal",
        "choices": [
          "Aim at an angle to normal",
          "Aim parallel to surface"
        ],
        "reading": "Incident angle: 45°"
      },
      {
        "correct": "Insert glass block",
        "choices": [
          "Insert glass block",
          "Remove glass block"
        ],
        "reading": "Ray bends towards normal at entry"
      }
    ],
    "prompt": "Name the change in direction.",
    "unit": "",
    "numeric": false
  },
  "aqa-tomb-2": {
    "title": "Work done",
    "setup": "Measure force and distance in the same direction.",
    "steps": [
      {
        "correct": "Zero force meter",
        "choices": [
          "Zero force meter",
          "Load before zeroing"
        ],
        "reading": "Meter reset"
      },
      {
        "correct": "Pull stone along track",
        "choices": [
          "Pull stone along track",
          "Pull sideways without movement"
        ],
        "reading": "Force: 40 N"
      },
      {
        "correct": "Measure distance along track",
        "choices": [
          "Measure distance along track",
          "Measure stone width"
        ],
        "reading": "Distance: 3 m"
      }
    ],
    "prompt": "Calculate work done.",
    "unit": "J",
    "numeric": true
  },
  "aqa-tomb-3": {
    "title": "Density",
    "setup": "Measure mass and water displacement.",
    "steps": [
      {
        "correct": "Zero empty balance",
        "choices": [
          "Zero empty balance",
          "Zero with sample on balance"
        ],
        "reading": "0 g"
      },
      {
        "correct": "Place artefact on balance",
        "choices": [
          "Place artefact on balance",
          "Remove artefact"
        ],
        "reading": "Mass: 240 g"
      },
      {
        "correct": "Read initial meniscus",
        "choices": [
          "Read initial meniscus",
          "Read above eye level"
        ],
        "reading": "Initial volume: 100 cm³"
      },
      {
        "correct": "Fully immerse artefact",
        "choices": [
          "Fully immerse artefact",
          "Partially immerse artefact"
        ],
        "reading": "Final volume: 180 cm³"
      }
    ],
    "prompt": "Calculate density.",
    "unit": "g/cm³",
    "numeric": true
  }
};
Object.assign(physicalTasks,{"aqa-ocean-2":{"title":"Density","setup":"Record the mass and volume of the sample.","steps":[{"correct":"Zero empty balance","choices":["Zero empty balance","Zero loaded balance"],"reading":"0 g"},{"correct":"Place sample on balance","choices":["Place sample on balance","Remove sample"],"reading":"Mass: 90 g"},{"correct":"Record calibrated volume","choices":["Record calibrated volume","Read mass again"],"reading":"Volume: 30 cm³"}],"prompt":"Calculate density.","unit":"g/cm³","numeric":true},"aqa-ocean-5":{"title":"Energy transfer","setup":"Measure the simulated device power and time.","steps":[{"correct":"Reset meter","choices":["Reset meter","Disconnect meter"],"reading":"Meter reset"},{"correct":"Operate device","choices":["Operate device","Leave device off"],"reading":"Power: 200 W"},{"correct":"Read elapsed time","choices":["Read elapsed time","Stop immediately"],"reading":"Time: 20 s"}],"prompt":"Calculate energy transferred.","unit":"J","numeric":true},"aqa-climate-2":{"title":"Density","setup":"Record the mass and volume of the sample.","steps":[{"correct":"Zero empty balance","choices":["Zero empty balance","Zero loaded balance"],"reading":"0 g"},{"correct":"Place sample on balance","choices":["Place sample on balance","Remove sample"],"reading":"Mass: 180 g"},{"correct":"Record calibrated volume","choices":["Record calibrated volume","Read mass again"],"reading":"Volume: 200 cm³"}],"prompt":"Calculate density.","unit":"g/cm³","numeric":true},"aqa-climate-5":{"title":"Energy transfer","setup":"Measure the simulated device power and time.","steps":[{"correct":"Reset meter","choices":["Reset meter","Disconnect meter"],"reading":"Meter reset"},{"correct":"Operate device","choices":["Operate device","Leave device off"],"reading":"Power: 500 W"},{"correct":"Read elapsed time","choices":["Read elapsed time","Stop immediately"],"reading":"Time: 30 s"}],"prompt":"Calculate energy transferred.","unit":"J","numeric":true},"aqa-ocean-1":{"title":"Indicator test","setup":"Test the simulated water sample.","steps":[{"correct":"Prepare clean sample tube","choices":["Prepare clean sample tube","Mix unknowns"],"reading":"Sample ready"},{"correct":"Add universal indicator","choices":["Add universal indicator","Add sand"],"reading":"pH 8: blue-green"}],"prompt":"Classify the solution.","unit":"","numeric":false},"aqa-climate-1":{"title":"Atmosphere sample","setup":"Analyse the simulated gas sample.","steps":[{"correct":"Prepare clean gas sensor","choices":["Prepare clean gas sensor","Disconnect sensor"],"reading":"Sensor ready"},{"correct":"Run infrared absorption scan","choices":["Run infrared absorption scan","Switch off sensor"],"reading":"Carbon dioxide identified in sample"}],"prompt":"Which identified gas contributes to the greenhouse effect?","unit":"","numeric":false}});
// Scale a single measured quantity, preserving the procedure and dimensional consistency.
const scaledReading={
 'aqa-lab-0':[2,'Image width: ',12,' mm'],
 'aqa-lab-3':[1,'Mass: ',72,' g'],
 'aqa-space-0':[2,'Resultant force: ',150,' N'],
 'aqa-space-2':[1,'Power: ',250,' W'],
 'aqa-blackout-5':[1,'Power: ',400,' W'],
 'aqa-tomb-2':[1,'Force: ',40,' N'],
 'aqa-tomb-3':[1,'Mass: ',240,' g'],
 'aqa-ocean-2':[1,'Mass: ',90,' g'],
 'aqa-ocean-5':[1,'Power: ',200,' W'],
 'aqa-climate-2':[1,'Mass: ',180,' g'],
 'aqa-climate-5':[1,'Power: ',500,' W']
};
export function physicalTask(q){const t=physicalTasks[q?.id];if(!t)return null;const a=scaledReading[q.id],factor=q.sampleFactor;if(!a||!Number.isInteger(factor)||factor<1||factor>4)return t;const [index,prefix,n,suffix]=a;return {...t,steps:t.steps.map((s,i)=>i===index?{...s,reading:prefix+(n*factor)+suffix}:s)};}
export function randomisePhysical(q,randomInt){if(!Object.hasOwn(scaledReading,q.id))return q;const t=physicalTasks[q.id],factor=randomInt(1,5),n=Number((Number(q.correct.replace(/,/g,'').match(/^[\d.]+/)[0])*factor).toFixed(8)),correct=n+' '+t.unit;return {...q,sampleFactor:factor,prompt:t.prompt,correct,choices:[correct,(n*2)+' '+t.unit,(n/2)+' '+t.unit,(n*3)+' '+t.unit],explanation:'Using the measured values for this run, the calculated result is '+correct+'. '+(q.id==='aqa-lab-0'?'Convert the image width to micrometres and divide by magnification.':t.unit==='g/cm³'?(['aqa-ocean-2','aqa-climate-2'].includes(q.id)?'Density = mass ÷ measured volume.':'Density = mass ÷ displaced volume.'):q.id==='aqa-space-0'?'Acceleration = resultant force ÷ mass.':q.id==='aqa-tomb-2'?'Work done = force × distance.':'Energy transferred = power × time.')};}

export function physicalAnswer(q){const t=physicalTask(q);return t?{experiment:t.steps.map(s=>s.correct),settings:expectedInstruments(q),...(t.numeric?{answer:q.correct.replace(/,/g,'').match(/^[\d.]+/)[0]}:{choice:q.correct})}:{choice:q.correct};}
export function validatePhysical(q,value){const t=physicalTask(q);if(!t)return null;const v=value?.experiment;if(!Array.isArray(v)||v.length!==t.steps.length||!v.every((a,i)=>a===t.steps[i].correct))return {ok:false,message:'Complete the apparatus steps and collect the readings first.'};if(!validateInstruments(q,value.settings))return {ok:false,message:'Record the correct instrument settings and component placements first.'};if(t.numeric){const raw=typeof value.answer==='string'?value.answer.trim():'';if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw))return {ok:false,message:'Enter a numerical answer without units.'};const expected=Number(q.correct.replace(/,/g,'').match(/^[\d.]+/)?.[0]),n=Number(raw);return Number.isFinite(n)&&Number.isFinite(expected)&&Math.abs(n-expected)<=Math.max(1e-6,Math.abs(expected)*1e-4)?{ok:true,message:q.explanation}:{ok:false,message:'Check your readings, equation and units. Try again.'};}return value.choice===q.correct?{ok:true,message:q.explanation}:{ok:false,message:'Reconsider the observations and try again.'};}
