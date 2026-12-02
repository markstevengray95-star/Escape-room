import * as THREE from 'three';
// Fit the visual rig, not the simulated measurement values or collision hull.
// Reserve an envelope for samples that travel after the initial frame.
export function installationFit({width,depth,surface},extent,heading){
 if(!Number.isFinite(width)||!Number.isFinite(depth)||width<=0||depth<=0)return {yaw:heading,scale:1};
 const x=Math.max(.36,extent.x),z=Math.max(.29,extent.z),y=Math.max(.68,extent.y);
 const cap=angle=>{
  const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
  return Math.min(1.48,(width-.045)/(2*(x*c+z*s)),(depth-.045)/(2*(z*c+x*s)),(2.10-(surface??1.10))/y);
 };
 const aligned=Math.round(heading/(Math.PI/2))*(Math.PI/2);
 // A square-on installation uses the bench efficiently. Keep the facing
 // direction within 45 degrees of the student and avoid a sideways rig.
 const free=cap(heading),fixed=cap(aligned),yaw=fixed>free*1.08?aligned:heading;
 return {yaw,scale:Math.max(.1,cap(yaw))};
}
export function mountApparatus(group,station,player,scene){
 const heading=Math.atan2(player.x-station.x,player.z-station.z);
 group.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(group);
 const extent={x:Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x)),y:Math.max(0,bounds.max.y),z:Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z))};
 const valid=Object.values(extent).every(Number.isFinite);
 const fit=installationFit(station,valid?extent:{x:.36,y:.68,z:.29},heading);
 group.position.set(station.x,station.surface??1.10,station.z);group.rotation.y=fit.yaw;group.scale.setScalar(fit.scale);group.userData.installationScale=fit.scale;
 scene.add(group);return fit;
}
