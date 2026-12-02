import test from 'node:test';import assert from 'node:assert/strict';
import {scenarioLayout} from '../src/scenarios.js';
import {collides} from '../src/rules.js';
import {objects as oldObjects} from '../src/layout.js';
import {stations as oldStations} from '../src/puzzles.js';
test('research rooms have independent asymmetric floor plans with closed security zones',()=>{
 const lab=scenarioLayout('lab'),ocean=scenarioLayout('ocean'),climate=scenarioLayout('climate');
 assert.deepEqual(lab.objects,oldObjects);assert.deepEqual(lab.stations.map(p=>[p.id,p.x,p.z]),oldStations.map(p=>[p.id,p.x,p.z]));
 assert.equal(lab.furniture.filter(f=>f.asset?.endsWith('island')).length,2);
 for(const l of [lab,ocean,climate]){
  assert.equal(l.rooms.length,6);
  for(const key of ['door','archiveGate']){const g=l.gates.find(x=>x.id===key);assert.ok(collides(g.x,g.z,l.collisionBoxes({})));assert.equal(collides(g.x,g.z,l.collisionBoxes({door:true,archiveGate:true})),false);}
  for(const key of ['exit','archive'])assert.equal(l.roomAt(...l.objects[key]),l.rooms[key==='exit'?2:5].name);
  for(const p of l.stations)assert.ok(l.rooms.some(r=>p.x>r.bounds[0]&&p.x<r.bounds[1]&&p.z>r.bounds[2]&&p.z<r.bounds[3]),l.id+':'+p.id);
 }
 assert.notEqual(ocean.passage[0],-ocean.passage[1]);assert.notEqual(climate.passage[0],-climate.passage[1]);assert.notDeepEqual(ocean.rooms.map(r=>r.bounds),climate.rooms.map(r=>r.bounds));
});
