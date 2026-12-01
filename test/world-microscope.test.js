import test from 'node:test';
import assert from 'node:assert/strict';
import {aqaQuestions} from '../src/aqa-missions.js';
import {randomisePhysical,validatePhysical} from '../src/physical-model.js';
import {createMicroscopeRun,supportsWorldMicroscope} from '../src/world-microscope-model.js';
const question=(scenario)=>({...aqaQuestions(scenario)[0],physical:true});
test('world microscope prevents skipping slide and focus steps',()=>{const r=createMicroscopeRun(question('lab'));r.act('record');r.act('measure');assert.equal(r.state().step,0);r.act('insert');r.act('record');assert.equal(r.state().step,1);r.act('focus',40);assert.equal(r.state().sharp,false);r.act('record');assert.equal(r.state().step,1);r.act('focus',70);assert.equal(r.state().sharp,true);r.act('record');r.act('measure');assert.equal(r.state().complete,true);});
test('world evidence matches shared validation for randomised magnification question',()=>{for(let factor=1;factor<=4;factor++){const q=randomisePhysical(question('lab'),()=>factor),r=createMicroscopeRun(q);r.act('insert');r.act('focus',68);r.act('record');r.act('measure');const e=r.evidence();assert.match(e.readings.at(-1),new RegExp(String(12*factor)+' mm'));assert.equal(validatePhysical(q,{experiment:e.actions,settings:e.settings,answer:String(40*factor)}).ok,true);}});
test('biology microscopy requires a sharp specimen and accepts original evidence format',()=>{const q=question('bio'),r=createMicroscopeRun(q);r.act('insert');r.act('focus',74);r.act('record');assert.equal(r.state().complete,true);const e=r.evidence();assert.equal(validatePhysical(q,{experiment:e.actions,settings:e.settings,choice:q.correct}).ok,true);assert.equal(supportsWorldMicroscope({...q,id:'unknown'}),false);});
