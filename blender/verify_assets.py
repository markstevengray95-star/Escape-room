"""Verify exported files without requiring Blender."""
import sys
import json
import struct
import hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]/"public"/"models"/"lab"
EXPECTED={"microscope","indicator","osmosis","separation","moments","density","equation","graph","variables","energy","spectrum","bench"}

def main():
    global ROOT, EXPECTED
    if "--architecture" in sys.argv:
        ROOT=ROOT.parent/"lab-architecture"
        EXPECTED={"security-door","storage-cabinet","fume-hood","wall-panel","vent-duct","ceiling-light","noticeboard","keypad"}
    if "--space" in sys.argv:
        ROOT=ROOT.parent/"space"
        EXPECTED={"cockpit","navigation","cargo-rack","life-support","hydroponics","reactor","solar-rack","airlock","viewport"}
    if "--bio" in sys.argv:
        ROOT=ROOT.parent/"bio"
        EXPECTED={"culture-cabinet","grow-rack","incubator","centrifuge","diagnostic-bench","cold-storage","specimen-pod","biosafety-console","containment-door"}
    if "--chem" in sys.argv:
        ROOT=ROOT.parent/"chem"
        EXPECTED={"reagent-cabinet","electrolysis-bench","reaction-rig","calorimeter","gas-test-rig","chromatography-bench","material-analyser","safety-console","safety-interlock"}
    if "--blackout" in sys.argv:
        ROOT=ROOT.parent/"blackout"
        EXPECTED={"turbine","generator","transformer","switchgear","control-desk","parts-rack","maintenance-bench","pump-skid","industrial-gate"}
    if "--tomb" in sys.argv:
        ROOT=ROOT.parent/"tomb"
        EXPECTED={"artefact-plinth","urn-cluster","counterweight-rig","stone-scale","inscribed-stele","mineral-display","survey-chest","dating-table","pillar","stone-seal"}
    if "--characters" in sys.argv:
        ROOT=ROOT.parent/"characters"
        EXPECTED={"torso","helmet","upper-arm","forearm","thigh","boot-leg","glove"}
    if "--human-rig" in sys.argv:
        ROOT=ROOT.parent/"human-rig"
        EXPECTED={"human-body"}
    if "--humans" in sys.argv:
        ROOT=ROOT.parent/"humans"
        EXPECTED={"human-head","human-coat"}
    if "--ocean" in sys.argv:
        ROOT=ROOT.parent/"ocean"
        EXPECTED={"sample-rack","pump-module","viewport","research-console"}
    if "--climate" in sys.argv:
        ROOT=ROOT.parent/"climate"
        EXPECTED={"sample-rack","heater-module","viewport","research-console"}
    if "--hero-finish" in sys.argv:
        ROOT=ROOT.parent/"hero-finish"
        EXPECTED={"lab-imaging","lab-spectrometer","space-manifold","space-navigation","bio-reactor","bio-culture","chem-chromatography","chem-titration","blackout-transformer","blackout-turbine","tomb-artifact","tomb-survey","ocean-sonar","ocean-pressure","climate-cores","climate-weather"}
    if "--engineering-apparatus" in sys.argv:
        ROOT=ROOT.parent/"engineering-apparatus"
        EXPECTED=set(json.loads((ROOT.parents[2]/"src"/"engineering-shells.json").read_text())["shells"])
    if "--biology-apparatus" in sys.argv:
        ROOT=ROOT.parent/"biology-apparatus"
        EXPECTED=set(json.loads((ROOT.parents[2]/"src"/"biology-shells.json").read_text())["shells"])
    if "--chemistry-apparatus" in sys.argv:
        ROOT=ROOT.parent/"chemistry-apparatus"
        EXPECTED=set(json.loads((ROOT.parents[2]/"src"/"chemistry-shells.json").read_text())["shells"])
    if "--physics-apparatus" in sys.argv:
        ROOT=ROOT.parent/"physics-apparatus"
        EXPECTED=set(json.loads((ROOT.parents[2]/"src"/"physics-shells.json").read_text())["shells"])
    if "--architecture-modules" in sys.argv:
        ROOT=ROOT.parent/"architecture-modules"
        EXPECTED=set(json.loads((ROOT.parents[2]/"src"/"architecture-modules.json").read_text())["shells"])
    manifest=json.loads((ROOT/"manifest.json").read_text(encoding="utf-8"))
    assert manifest["version"]==1, "Unexpected manifest version"
    assert set(manifest["assets"])==EXPECTED, "Missing or unexpected models"
    for name,entry in manifest["assets"].items():
        assert entry["file"]==name+".glb", "Unexpected filename"
        data=(ROOT/entry["file"]).read_bytes()
        magic,version,length=struct.unpack_from("<4sII",data)
        assert magic==b"glTF" and version==2 and length==len(data), name+" invalid header"
        assert len(data)==entry["bytes"]<=4_000_000, name+" invalid size"
        assert hashlib.sha256(data).hexdigest()==entry["sha256"], name+" hash mismatch"
        n,kind=struct.unpack_from("<II",data,12)
        assert kind==0x4E4F534A and 20+n<=len(data), name+" invalid JSON chunk"
        doc=json.loads(data[20:20+n].decode("utf-8"))
        assert doc.get("meshes") and doc.get("scenes"), name+" no geometry"
        assert not any("uri" in b for b in doc.get("buffers",[])), name+" external buffers"
        assert not any("uri" in i for i in doc.get("images",[])), name+" external images"
        if "--human-rig" in sys.argv:
            assert doc.get("skins"), "Missing skeletal skin"
            names={doc["nodes"][j].get("name") for skin in doc["skins"] for j in skin["joints"]}
            expected={"pelvis","spine","neck","head"}|{part+"_"+side for side in ["L","R"] for part in ["shoulder","elbow","wrist","hip","knee","ankle"]}
            assert expected<=names, "Incomplete armature"
            weighted=[p for mesh in doc["meshes"] for p in mesh["primitives"] if "JOINTS_0" in p["attributes"] and "WEIGHTS_0" in p["attributes"]]
            assert len(weighted)>=5, "Missing weighted meshes"
        if "--hero-finish" in sys.argv:
            assert len(data)<=1_500_000, name+" exceeds detail budget"
            assert len(doc["meshes"])<=7, name+" exceeds material batch budget"
        if "--architecture-modules" in sys.argv:
            assert len(data)<=900_000, name+" exceeds architecture budget"
            assert len(doc["meshes"])<=6, name+" exceeds material budget"
        print(name, len(data), "bytes;",len(doc["meshes"]),"meshes")
    print("PASS: all",len(EXPECTED),"Blender models verified")
if __name__=="__main__": main()
