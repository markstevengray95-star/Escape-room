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

import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
test('actual committed Blender GLB parses and rebinds to animated runtime bones',async()=>{
 const bytes=await readFile(new URL('../public/models/human-rig/human-body.glb',import.meta.url));
 const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const root=new THREE.Group(),rig=buildHumanRig(root),rest=captureRigRest(root);gltf.scene.updateMatrixWorld(true);
 const garments=[];gltf.scene.traverse(o=>{if(o.isSkinnedMesh&&o.name.startsWith('GARMENT_'))garments.push(rebindGarment(o,rest));});
 assert.ok(garments.length>=5,'expected authored garment meshes');
 for(const mesh of garments){root.add(mesh);assert.ok(mesh.skeleton.bones.every(b=>rest.get(b.name)?.bone===b));}
 rig.arms[0].elbow.rotation.x=-.55;root.position.set(3,0,4);root.updateMatrixWorld(true);
 for(const mesh of garments){const p=mesh.getVertexPosition(0,new THREE.Vector3()).applyMatrix4(mesh.matrixWorld);assert.ok([p.x,p.y,p.z].every(Number.isFinite));assert.ok(Math.abs(p.x-3)<1.2&&Math.abs(p.z-4)<1.2&&p.y>-.2&&p.y<2);}
});
