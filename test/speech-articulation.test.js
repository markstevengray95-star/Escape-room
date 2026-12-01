import test from 'node:test';
import assert from 'node:assert/strict';
import {articulationTrack,articulationAt} from '../src/speech-articulation.js';
import {faceControls} from '../src/character-face.js';
test('letter groups give distinct mouth shapes',()=>{const m=articulationAt(articulationTrack('m'),.2,1),o=articulationAt(articulationTrack('oo'),.2,1),a=articulationAt(articulationTrack('a'),.2,1);assert.ok(m.jaw<.1&&o.round>.8&&a.jaw>.8);});
test('duration scaled articulation and punctuation are bounded',()=>{const track=articulationTrack('Check the power, please!');assert.deepEqual(articulationAt(track,.5,2),articulationAt(track,1,4));assert.equal(articulationAt(track,2,2),null);assert.equal(articulationAt(track,-1,2),null);assert.equal(articulationAt(track,0,NaN),null);for(let s=0;s<2;s+=.01){const v=articulationAt(track,s,2);assert.ok(v.jaw>=0&&v.jaw<=1&&v.round>=0&&v.round<=1);}});
test('amplitude and mouth shapes combine; reduced motion wins',()=>{const closed=faceControls({speaking:true,opening:1,articulation:{jaw:0,round:0}});assert.ok(closed.jaw<.2);assert.equal(faceControls({speaking:true,opening:0,articulation:{jaw:1,round:1}}).jaw,0);assert.equal(faceControls({speaking:true,opening:1,reduced:true,articulation:{jaw:1,round:1}}).round,0);});
