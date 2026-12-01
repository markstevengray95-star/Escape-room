import * as THREE from 'three';
import {applyCharacterSurface} from './character-materials.js';
// Continuous two-bone limb sleeve. Bind in rest pose; preserve existing joint
// objects and their interaction proxies. The knee/elbow transition is weighted.
export function skinnedLimb(parent,lower,rings,hinge,color){
 const positions=[],uv=[],indices=[],skinIndices=[],skinWeights=[],segments=20;
 for(let j=0;j<rings.length;j++){
  const [y,rx,rz]=rings[j];
  const t=THREE.MathUtils.smoothstep(-y,hinge-.065,hinge+.065);
  for(let i=0;i<=segments;i++){
   const a=i/segments*Math.PI*2;
   positions.push(Math.sin(a)*rx,y,Math.cos(a)*rz);uv.push(i/segments,j/(rings.length-1));
   skinIndices.push(0,1,0,0);skinWeights.push(1-t,t,0,0);
   if(j<rings.length-1&&i<segments){
    const p=j*(segments+1)+i,q=p+segments+1;
    indices.push(p,q,p+1,p+1,q,q+1);
   }
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skinIndices,4));
 geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(skinWeights,4));
 geo.setIndex(indices);geo.computeVertexNormals();
 // Match the normals on the UV seam.
 const normals=geo.attributes.normal;
 for(let j=0;j<rings.length;j++){const a=j*(segments+1),b=a+segments;const n=new THREE.Vector3(normals.getX(a)+normals.getX(b),normals.getY(a)+normals.getY(b),normals.getZ(a)+normals.getZ(b)).normalize();normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);}
 const mat=new THREE.MeshStandardMaterial({color,roughness:.91,metalness:0});
 const mesh=new THREE.SkinnedMesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
 parent.add(mesh);parent.updateWorldMatrix(true,true);
 mesh.bind(new THREE.Skeleton([parent,lower]));
 mesh.normalizeSkinWeights();
 applyCharacterSurface(mesh,'fabric');
 return mesh;
}
