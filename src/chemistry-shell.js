import {finishInstrument} from './instrument-materials.js';
import {disposeAsset,loadBlenderAsset} from './blender-assets.js';
// Only passive pieces may be replaced: registered controls and live samples
// remain the original objects. The authored origin is shared with those controls.
export function mountChemistryShell(group,id,passive){
 for(const m of passive)m.userData.staticApparatusShell=true;
 let closed=false;
 const ready=loadBlenderAsset(id,.72,.80,.65,'chemistry-apparatus',true).then(root=>{
  if(!root)return false;
  if(closed){disposeAsset(root);return false;}
  root.name=id+'-blender';root.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])finishInstrument(m);});
  group.add(root);
  for(const m of passive){m.removeFromParent();disposeAsset(m);}
  group.userData.chemistryShell=id;return true;
 });
 return {ready,close(){closed=true;}};
}
