import test from 'node:test';
import assert from 'node:assert/strict';
import {characterSeed,gaitPose,socialPose,groundedGait,solveLeg} from '../src/character-motion.js';
test('character seeds are stable and distinct',()=>{assert.equal(characterSeed('Ellis'),characterSeed('Ellis'));assert.notEqual(characterSeed('Ellis'),characterSeed('Patel'));});
test('idle gait has no movement or knee bend',()=>{const p=gaitPose(2,0);assert.equal(p.bob,0);assert.ok(p.limbs.every(l=>l.hip===0&&l.knee===0));});
test('opposite limbs counterbalance and knees never hyperextend',()=>{for(let t=0;t<20;t+=.1){const p=gaitPose(t,1);assert.ok(Math.abs(p.limbs[0].hip+p.limbs[1].hip)<1e-10);assert.ok(p.limbs.every(l=>l.knee>=0&&l.knee<=.74));assert.ok(p.bob>=0&&p.bob<=.026);}});
test('reduced motion disables expression and gestures',()=>{const p=socialPose({speaking:true,opening:1,near:true,reduced:true,emotion:'concerned'});assert.equal(p.gesture,0);assert.equal(p.mouth,1);assert.equal(p.blink,1);assert.equal(p.headY,0);});
test('speech mouth is bounded and idle closes it',()=>{assert.equal(socialPose({speaking:true,opening:10}).mouth,3.3);assert.equal(socialPose({speaking:true,opening:NaN}).mouth,1);assert.equal(socialPose({opening:1}).mouth,1);});
test('expressions reflect mission mood without changing state',()=>{assert.ok(socialPose({emotion:'concerned'}).brow>socialPose().brow);assert.equal(socialPose({emotion:'positive'}).smile,1);});
test('blink and gesture are smooth and bounded',()=>{for(let t=0;t<30;t+=.025){const p=socialPose({time:t,seed:.3,speaking:true,opening:.5});assert.ok(p.blink>=.099&&p.blink<=1);assert.ok(p.gesture>=0&&p.gesture<=1);}});

test('leg IK reaches target without hyperextension',()=>{for(const [z,down] of [[0,.765],[.20,.72],[-.19,.70],[0,.64]]){const p=solveLeg(z,down);const actualZ=-.36*Math.sin(p.hip)-.405*Math.sin(p.hip+p.knee);const actualDown=.36*Math.cos(p.hip)+.405*Math.cos(p.hip+p.knee);assert.ok(Math.abs(actualZ-z)<1e-7);assert.ok(Math.abs(actualDown-down)<1e-7);assert.ok(p.knee>=0);assert.ok(Math.abs(p.hip+p.knee+p.ankle)<1e-10);}});
test('grounded gait holds stance height and lifts swing foot',()=>{for(let t=0;t<20;t+=.03){const p=groundedGait(t,1);for(const l of p.legs){assert.ok(l.lift>=0&&l.lift<=.085);if(l.stance)assert.equal(l.lift,0);assert.ok(Math.abs(l.z)<=.2);assert.ok(Number.isFinite(l.knee));assert.ok(Math.abs(l.hip+l.knee+l.ankle)<1e-10);}}});
test('idle IK returns a level standing posture',()=>{const p=groundedGait(3,0);assert.equal(Math.abs(p.bodyY),0);for(const l of p.legs){assert.ok(Math.abs(l.hip)<1e-7);assert.ok(l.knee<1e-7);assert.equal(Math.abs(l.lift),0);}});
