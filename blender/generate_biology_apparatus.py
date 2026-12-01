"""Phase 41.2: original biology equipment reference GLBs.
Run with Blender 4.x:
blender -b -t 2 --python-exit-code 1 --python blender/generate_biology_apparatus.py
Reference assets only; runtime moving parts are currently authored in Three.js.
"""
import bpy, math, json, hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]/"public"/"models"/"biology-apparatus"
ROOT.mkdir(parents=True,exist_ok=True)
def material(name,rgb,metal=0,rough=.5,transmission=0):
    m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF");p.inputs["Base Color"].default_value=(*rgb,1);p.inputs["Metallic"].default_value=metal;p.inputs["Roughness"].default_value=rough;p.inputs["Transmission Weight"].default_value=transmission;p.inputs["IOR"].default_value=1.45
    return m
def finish(o,n,m,b=.004):
    o.name=n;o.data.materials.append(m)
    if b:
        v=o.modifiers.new("Machined edges","BEVEL");v.width=b;v.segments=3;o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    return o
def box(n,x,y,z,w,d,h,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.dimensions=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return finish(o,n,m)
def cyl(n,x,y,z,r,h,m,axis="Z"):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=h,location=(x,y,z));o=bpy.context.object
    if axis=="X":o.rotation_euler.y=math.pi/2
    return finish(o,n,m,.002)
def vessel(n,x,y,z,r,h,m):
    # Revolve a closed cross-section with a hollow interior.
    profile=[(0,0),(r-.003,0),(r,.004),(r,h),(r-.003,h),(r-.003,.006),(0,.006)]
    vs=[];fs=[]
    for i in range(48):
        a=i*math.tau/48
        for rr,zz in profile:vs.append((x+rr*math.cos(a),y+rr*math.sin(a),z+zz))
    k=len(profile)
    for i in range(48):
        j=(i+1)%48
        for p in range(k-1):fs.append((i*k+p,j*k+p,j*k+p+1,i*k+p+1))
    mesh=bpy.data.meshes.new(n);mesh.from_pydata(vs,[],fs);mesh.update()
    o=bpy.data.objects.new(n,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(m)
    return o
def microscope(clinical,m):
    x=.08 if clinical else -.09
    box("Worktop",0,0,.02,.61,.53,.04,m["white"]);box("Microscope base",x,0,.07,.33,.36,.07,m["white"]);box("Rear arm",x,.11,.29,.09,.10,.40,m["white"])
    box("Optical head",x,.02,.49,.16,.16,.10,m["white"]);box("Mechanical stage",x,-.06,.24,.27,.24,.028,m["dark"])
    for i in range(3):cyl("Objective "+str(i),x+(i-1)*.044,-.05,.35,.02,.08,m["steel"])
    for side in [-1,1]:cyl("Eyepiece",x+side*.043,0,.57,.032,.11,m["dark"]);cyl("Focus wheel",x+side*.08,.10,.29,.052,.022,m["dark"],"X")
    box("Slide",x,-.06,.26,.15,.052,.005,m["glass"])
    box("Slide tray",-x*2,-.16,.05,.16,.17,.018,m["white"])
    if clinical:vessel("Culture dish",-x*2,.13,.04,.054,.02,m["glass"])
def enzyme(m):
    box("Bath casing",-.045,.055,.11,.43,.32,.14,m["white"]);box("Recess",-.045,.055,.19,.36,.26,.018,m["steel"])
    for x in [-.21,.12]:box("Bath side",x,.055,.22,.025,.26,.085,m["steel"])
    for y in [-.065,.175]:box("Bath side",-.045,y,.22,.33,.022,.085,m["steel"])
    vessel("Reaction tube",-.045,.045,.20,.039,.26,m["glass"]);cyl("Thermometer",.095,-.04,.33,.010,.25,m["glass"])
    for y in [-.14,.02]:vessel("Reagent vial",.205,y,.046,.035,.12,m["glass"])
    box("Thermostat",-.065,-.145,.112,.30,.072,.098,m["dark"])
def osmosis(m):
    box("Worktop",0,0,.02,.62,.52,.04,m["white"]);box("Balance",- .17,-.065,.081,.25,.27,.08,m["white"]);box("Weighing pan",-.17,-.035,.132,.19,.17,.018,m["steel"])
    box("Wet tray",.15,.095,.058,.28,.30,.025,m["steel"])
    for x in [.08,.235]:vessel("Sample beaker",x,.135,.075,.067,.205,m["glass"])
    box("Blotting pad",.20,-.16,.055,.135,.13,.012,m["white"]);cyl("Specimen",.035,-.16,.095,.022,.068,m["sample"],"X")
manifest={}
for name,fn in [("compound-microscope",lambda m:microscope(False,m)),("cell-imaging-microscope",lambda m:microscope(True,m)),("enzyme-water-bath",enzyme),("osmosis-weighing",osmosis)]:
    bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False)
    m={"white":material("Enamel",(.76,.80,.77),0,.32),"steel":material("Brushed alloy",(.48,.56,.59),.75,.3),"dark":material("Instrument polymer",(.07,.11,.14),0,.6),"glass":material("Borosilicate",(.91,.98,.98),0,.08,1),"sample":material("Specimen",(.67,.54,.29),0,.9)}
    fn(m);path=ROOT/(name+".glb")
    bpy.ops.export_scene.gltf(filepath=str(path),export_format="GLB",export_apply=True)
    raw=path.read_bytes()
    if len(raw)>4000000:raise RuntimeError("Asset exceeds budget: "+name)
    manifest[name]={"file":path.name,"bytes":len(raw),"sha256":hashlib.sha256(raw).hexdigest()}
(ROOT/"manifest.json").write_text(json.dumps({"version":1,"assets":manifest},indent=2)+"\n")
print("Generated",len(manifest),"biology reference assets")
