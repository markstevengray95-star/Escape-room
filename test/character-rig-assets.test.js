import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildHumanRig} from '../src/character-rig.js';
import {captureRigRest,rebindGarment} from '../src/character-rig-assets.js';
test('rebind resolves joints by name and retains captured rest matrices',()=>{
 const root=new THREE.Group(),rig=buildHumanRig(root),rest=captureRigRest(root);
 const srcBone=new THREE.Bone();srcBone.name='elbow_L';
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([-.27,1.06,0],3));
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute([0,0,0,0],4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute([1,0,0,0],4));
 const source=new THREE.SkinnedMesh(geo,new THREE.MeshStandardMaterial());source.bind(new THREE.Skeleton([srcBone]));source.updateMatrixWorld(true);
 rig.arms[0].shoulder.rotation.x=.4;root.updateMatrixWorld(true);
 const mesh=rebindGarment(source,rest);assert.equal(mesh.skeleton.bones[0],rig.arms[0].elbow);
 assert.ok(mesh.skeleton.boneInverses[0].equals(rest.get('elbow_L').inverse));
 assert.notEqual(mesh.geometry,source.geometry);
 assert.notEqual(mesh.material,source.material);
 srcBone.name='unknown';assert.throws(()=>rebindGarment(source,rest),/Unknown joint/);
});
