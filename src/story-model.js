import {mysteryEnabled} from './mystery-model.js';
import {gearCaches,assemblyCollision} from './gear-model.js';
const rows={
  "lab": [
    [
      "Shift handover",
      "Cooling tests were scheduled during the morning session. The previous team left its independent thermometer in the laboratory. Follow the readings rather than assuming the warning display is correct."
    ],
    [
      "Cooling monitor",
      "09:00 — routine test started. 09:12 — temperature warning recorded. 09:13 — containment shutdown requested. The terminal could not establish the cause. Compare the independent diagnostic records."
    ],
    [
      "Containment review",
      "The previous team isolated the sample and archived a separate mass check. Compare that record with the temperature and fan readings before authorising recovery."
    ]
  ],
  "space": [
    [
      "Flight crew handover",
      "Cargo was secured before the planned manoeuvre. The crew left the navigation checks unfinished when the motion alarm activated."
    ],
    [
      "Navigation event recorder",
      "Flight sequence: manoeuvre requested; unexpected acceleration reported; automated recovery suspended. Compare both velocity sensors and opposing thrust readings."
    ],
    [
      "Flight investigation review",
      "The cargo manifest and independent sensor record were retained in the archive. Use them to evaluate competing explanations rather than treating the alarm as a diagnosis."
    ]
  ],
  "bio": [
    [
      "Culture room handover",
      "Two cultures were prepared for a controlled comparison. The technician recorded the same starting conditions and asked the next shift to check the growth measurements."
    ],
    [
      "Incubator incident terminal",
      "Culture trial initiated; growth comparison flagged; containment review requested. Establish which condition changed, then examine the controlled repeat."
    ],
    [
      "Culture trial review",
      "Water and temperature logs were archived separately from the growth data. Review the evidence for the limiting factor before releasing the research record."
    ]
  ],
  "chem": [
    [
      "Reaction lab handover",
      "The team repeated a reaction using the same apparatus and initial reactants. The second run took longer than expected."
    ],
    [
      "Reaction event recorder",
      "First run complete; second run flagged; independent timing requested. Compare conditions and the controlled repeat, not just the reaction time."
    ],
    [
      "Reaction review",
      "The investigation archive contains the independent timer comparison. Check whether the evidence supports a real rate change before approving the simulated safety release."
    ]
  ],
  "blackout": [
    [
      "Maintenance shift record",
      "A warning appeared during an ordinary simulated grid test. The previous shift left a branch investigation incomplete; the other circuits were monitored separately."
    ],
    [
      "Grid incident terminal",
      "Branch alarm recorded; network status sampled; restart suspended. Compare the branch continuity check with the supply and current records."
    ],
    [
      "Grid review",
      "The maintenance archive contains a second current reading. Compare independent instruments and the condition of the conducting path before releasing the grid."
    ]
  ],
  "tomb": [
    [
      "Survey field note",
      "The survey team marked the original position of a stone and recorded the applied pulling force. The later movement test did not behave as expected."
    ],
    [
      "Survey record station",
      "Initial survey completed; repeat movement flagged; preservation review requested. Inspect the track and compare controlled repeat results."
    ],
    [
      "Preservation review",
      "The independent distance and mass records were stored in the survey archive. Use these to evaluate the cause of the movement problem."
    ]
  ],
  "ocean": [
    [
      "Dive shift handover",
      "The marine tank was under routine observation before the water-quality alarm. The team retained independent samples and circulation records."
    ],
    [
      "Water quality event terminal",
      "Routine sampling started; dissolved oxygen warning received; rescue authorisation suspended. Compare the independent readings and controlled restart."
    ],
    [
      "Marine incident review",
      "The salinity record was archived separately. Compare the water-quality measurements and circulation trial before releasing the rescue capsule."
    ]
  ],
  "climate": [
    [
      "Polar field handover",
      "The field team was monitoring the shelter during a routine climate study. The indoor temperature warning interrupted their work."
    ],
    [
      "Shelter incident terminal",
      "Monitoring started; indoor warning recorded; shelter release suspended. Compare independent temperature measurements and the heating energy record."
    ],
    [
      "Field investigation review",
      "Outdoor measurements were archived separately from the shelter readings. Use the controlled recovery observations to verify the explanation."
    ]
  ]
};
const kinds=['handover','terminal','review'];
export const storyEnabled=v=>mysteryEnabled(v)&&Object.hasOwn(rows,v.scenario);
export function storyRecords(v){return storyEnabled(v)?rows[v.scenario].map(([title,text],i)=>({id:'story-'+kinds[i],kind:kinds[i],title,text,roomIndex:[0,1,5][i],prerequisite:[null,'power','archive'][i]})):[];}
const positions=new WeakMap();
export function storySites(layout){if(positions.has(layout))return positions.get(layout);const records=storyRecords({scenario:layout.id,mystery:true}),boxes=[...layout.collisionBoxes({door:true,archiveGate:true}),...gearCaches(layout).map(c=>({x:c.x,z:c.z,w:.72,d:.48}))],bench=assemblyCollision(layout);if(bench)boxes.push(bench);const clear=(x,z,r=.32)=>!boxes.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);const result=[];
 for(const record of records){const room=layout.rooms[record.roomIndex],w=room.w??8*layout.sx,inside=room.z<0?1:-1,z=(room.z<0?-1:1)*(layout.depth/2-.62);let site=null;
 for(const offset of [-.35,.35,-.25,.25,-.12,.12,0]){const x=room.x+w*offset;if(Math.abs(x)>.5*layout.width-.55||layout.roomAt(x,z)!==room.name)continue;const az=z+inside*1.15;if(!clear(x,az)||!clear(x,z+inside*.62,.22)||!clear(x,z,.08)||layout.roomAt(x,az)!==room.name)continue;if(layout.furniture.some(b=>Math.abs(x-b.x)<b.w/2+.48&&Math.abs(z-b.z)<b.d/2+.45))continue;site={...record,x,z,inside};break;}
 if(site)result.push(site);
 }
 positions.set(layout,result);return result;}
export function storyLocation(id,layout){if(!id.startsWith('story-'))return null;const p=storySites(layout).find(p=>p.id===id);return p?[p.x,p.z]:null;}
export function storyAction(s,v,id){if(!id.startsWith('story-'))return null;const record=storyRecords(v).find(r=>r.id===id),fail=message=>({ok:false,state:s,message});if(!record)return fail('No such incident record is assigned.');if(record.prerequisite&&!s[record.prerequisite])return fail(record.prerequisite==='power'?'Restore power to read this terminal.':'Recover the archive before opening the incident review.');if(s.storyRead?.includes(id))return {ok:true,state:s,message:'Record already saved in the notebook.'};return {ok:true,state:{...s,storyRead:[...(s.storyRead||[]),id]},message:'Incident record saved in the evidence notebook.'};}
