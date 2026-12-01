import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {appearanceFor,faceControls} from '../src/character-face.js';
import {attachMouthMorphs,setMouthMorphs} from '../src/character-morph.js';
test('appearance is stable and varies across fictional cast',()=>{assert.deepEqual(appearanceFor('Dr. Ellis'),appearanceFor('Dr. Ellis'));assert.notDeepEqual(appearanceFor('Dr. Ellis'),appearanceFor('Sam Patel'));});
test('facial controls remain finite, bounded and reset for reduced motion',()=>{for(let time=0;time<10;time+=.1){const p=faceControls({time,speaking:true,opening:2,emotion:'positive'});for(const v of Object.values(p))assert.ok(Number.isFinite(v));assert.equal(p.jaw,1);assert.ok(p.round>=0&&p.round<=1);assert.ok(p.gesture>=0&&p.gesture<=1);}assert.ok(Object.values(faceControls({reduced:true,speaking:true,opening:1})).every(v=>v===0));});
test('silent characters close mouth and invalid amplitudes are safe',()=>{assert.equal(faceControls({speaking:false,opening:1}).jaw,0);assert.equal(faceControls({speaking:true,opening:NaN}).jaw,0);});
test('actual relative morph targets can blend and return to rest',()=>{const mesh=new THREE.Mesh(new THREE.SphereGeometry(.031,14,10),new THREE.MeshStandardMaterial());attachMouthMorphs(mesh);assert.equal(mesh.geometry.morphTargetsRelative,true);assert.equal(mesh.geometry.morphAttributes.position.length,3);setMouthMorphs(mesh,{jaw:1,round:.4,smile:.5});assert.deepEqual(mesh.morphTargetInfluences,[1,.4,.5]);setMouthMorphs(mesh,{jaw:0,round:0,smile:0});assert.deepEqual(mesh.morphTargetInfluences,[0,0,0]);mesh.geometry.dispose();mesh.material.dispose();});
