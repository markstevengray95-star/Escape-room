import test from 'node:test';
import assert from 'node:assert/strict';
import {aqaQuestions} from '../src/aqa-missions.js';
import {validatePhysical} from '../src/physical-model.js';
import {createIndicatorRun,supportsWorldIndicator} from '../src/world-indicator-model.js';
const q=s=>({...aqaQuestions(s)[1],physical:true});
function setup(r){r.act('prepare');r.act('select','universal');r.act('place','Sample tube');}
test('all three indicator samples match the existing validated evidence',()=>{for(const [s,ph] of [['lab',3],['chem',11],['ocean',8]]){const question=q(s),r=createIndicatorRun(question);setup(r);r.act('drop');assert.equal(r.state().ph,ph);r.act('record');assert.equal(r.state().complete,true);const e=r.evidence();assert.equal(validatePhysical(question,{experiment:e.actions,settings:e.settings,choice:question.correct}).ok,true);assert.equal(validatePhysical(question,{experiment:e.actions,settings:e.settings,choice:'wrong'}).ok,false);}});
test('wrong reagent requires reset and waste does not produce sample readings',()=>{const r=createIndicatorRun(q('lab'));r.act('drop');assert.equal(r.state().step,0);r.act('prepare');r.act('select','water');r.act('place','Sample tube');r.act('drop');r.act('record');assert.equal(r.state().contaminated,true);assert.equal(r.state().complete,false);r.act('reset');setup(r);r.act('place','Waste tray');r.act('drop');assert.equal(r.state().ph,null);r.act('place','Sample tube');r.act('drop');r.act('record');assert.equal(r.state().complete,true);});
test('cannot record a pH before adding indicator, unsupported task stays guided',()=>{const r=createIndicatorRun(q('chem'));setup(r);r.act('record');assert.equal(r.state().complete,false);assert.equal(supportsWorldIndicator({id:'aqa-chem-1',physical:false}),false);assert.equal(createIndicatorRun({id:'unknown',physical:true}),null);});
