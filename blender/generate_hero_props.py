"""Generate sixteen original scientific scenery assets for Escape Lab.
Run: blender -b -t 2 --python-exit-code 1 --python blender/generate_hero_props.py
"""
import bpy, math, json, hashlib
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]/"public"/"models"/"hero-finish"
ROOT.mkdir(parents=True,exist_ok=True)
PALETTES={
 "lab":((.70,.77,.79),(.15,.24,.28),(.18,.63,.55)),
 "space":((.37,.48,.62),(.10,.16,.24),(.13,.47,.85)),
 "bio":((.50,.68,.60),(.10,.25,.19),(.20,.75,.43)),
 "chem":((.61,.55,.45),(.21,.20,.17),(.80,.51,.17)),
 "blackout":((.39,.42,.46),(.16,.17,.19),(.90,.49,.13)),
 "tomb":((.56,.42,.26),(.24,.18,.12),(.76,.57,.30)),
 "ocean":((.29,.49,.57),(.10,.22,.29),(.12,.69,.73)),
 "climate":((.69,.79,.86),(.18,.28,.36),(.29,.60,.83)),
}
def material(name,rgb,metal=0,rough=.48,glow=0):
    m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.use_nodes=True
    b=m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value=(*rgb,1);b.inputs["Metallic"].default_value=metal;b.inputs["Roughness"].default_value=rough
    if glow:
        b.inputs["Emission Color"].default_value=(*rgb,1);b.inputs["Emission Strength"].default_value=glow
    return m
def finish(o,m,bevel=.012):
    o.data.materials.append(m)
    if bevel:
        mod=o.modifiers.new("Rounded manufactured edges","BEVEL");mod.width=bevel;mod.segments=2
        o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    return o
def box(n,x,y,z,w,d,h,m,b=.012):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.name=n;o.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(o,m,b)
def cylinder(n,x,y,z,r,h,m,axis="Z",vertices=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=h,location=(x,y,z));o=bpy.context.object;o.name=n
    if axis=="X":o.rotation_euler[1]=math.pi/2
    elif axis=="Y":o.rotation_euler[0]=math.pi/2
    return finish(o,m,.008)
def tube(n,pts,r,m):
    for a,b in zip(pts,pts[1:]):
        a,b=Vector(a),Vector(b);v=b-a
        if v.length<.001:continue
        o=cylinder(n,*((a+b)/2),r,v.length+.01,m);o.rotation_euler=v.to_track_quat("Z","Y").to_euler()
def ring(n,x,y,z,r,thick,m,axis="Z"):
    bpy.ops.mesh.primitive_torus_add(major_segments=24,minor_segments=8,location=(x,y,z),major_radius=r,minor_radius=thick)
    o=bpy.context.object;o.name=n
    if axis=="X":o.rotation_euler[1]=math.pi/2
    if axis=="Y":o.rotation_euler[0]=math.pi/2
    finish(o,m,0)
def materials(room):
    a,b,c=PALETTES[room];stone=room=="tomb"
    return {"body":material("Housing",a,0 if stone else .38,.83 if stone else .48),
            "frame":material("Frame",b,0 if stone else .60,.90 if stone else .42),
            "accent":material("Identification",c,.15,.55),
            "steel":material("Machined alloy",(.48,.52,.55),.72,.29),
            "screen":material("Readout",c,.05,.36,.75),
            "dark":material("Controls",(.035,.055,.065),.18,.56),
            "sample":material("Specimen",(.62,.44,.25) if stone else (.24,.49,.57),.04,.48)}
def base(m,bench=False):
    box("Footing",0,0,.10,1.70,.89,.20,m["frame"])
    if bench:
        for x in (-.72,.72):
            for y in (-.34,.34):box("Leg",x,y,.51,.10,.10,.82,m["frame"])
        box("Working surface",0,0,.97,1.70,.88,.12,m["body"])
    else:box("Lower cabinet",0,0,.42,1.62,.80,.55,m["body"])
def display(m,x,y,z,w=.54,h=.30):
    box("Display bezel",x,y,z,w+.08,.07,h+.08,m["dark"])
    box("Active screen",x,y-.045,z,w,.018,h,m["screen"],.006)
    for i in range(4):box("Readout bar",x-w*.34+i*w*.22,y-.058,z-.075,.035,.015,.05+i*.025,m["frame"],0)
def controls(m,x,y,z):
    for i in range(5):
        cylinder("Control dial",x+(i-2)*.10,y,z,.035,.04,m["accent"] if i==0 else m["dark"],"Y",16)
def housing(m,x,y,z,w,d,h):
    box("Housing",x,y,z,w,d,h,m["body"])
    for j in range(4):box("Cooling slot",x,y-d/2-.008,z-h*.22+j*.07,w*.64,.016,.026,m["frame"],.002)
def lab_imaging(m):
    base(m,True);housing(m,.43,.08,1.32,.64,.55,.58);display(m,.43,-.22,1.49,.45,.21);controls(m,.43,-.22,1.22)
    box("Microscope base",-.48,0,1.07,.43,.47,.09,m["frame"]);box("Stand",-.48,.14,1.40,.12,.12,.63,m["steel"])
    cylinder("Optical head",-.48,-.035,1.68,.13,.19,m["body"]);cylinder("Objective",-.48,-.035,1.48,.065,.20,m["steel"])
    box("Sample stage",-.48,-.05,1.27,.32,.29,.05,m["frame"]);box("Slide",-.48,-.05,1.31,.17,.08,.018,m["sample"])
def lab_spectrometer(m):
    base(m,True);housing(m,-.24,.02,1.31,1.05,.60,.56);display(m,-.25,-.30,1.43,.62,.22);controls(m,-.25,-.31,1.18)
    for y in (-.17,.12):cylinder("Sample cell",.55,y,1.25,.105,.39,m["sample"]);cylinder("Cell cap",.55,y,1.46,.112,.06,m["steel"])
def space_manifold(m):
    base(m);housing(m,.51,0,1.23,.55,.75,1.06);display(m,.51,-.39,1.53,.40,.22);controls(m,.51,-.39,1.24)
    for x in (-.57,-.18):
        cylinder("Gas cylinder",x,0,1.21,.16,.91,m["steel"]);ring("Mounting band",x,0,1.04,.166,.025,m["frame"]);ring("Mounting band",x,0,1.43,.166,.025,m["accent"])
        tube("Manifold pipe",[(x,0,1.67),(x,0,1.86),(.51,0,1.86)],.045,m["steel"])
def space_navigation(m):
    base(m);box("Navigation chassis",0,.05,1.26,1.62,.72,1.10,m["body"])
    for x in (-.48,0,.48):display(m,x,-.33,1.55,.35,.34)
    for z in (.85,1.03,1.20):box("Data bay",0,-.33,z,1.40,.10,.12,m["frame"])
    controls(m,0,-.40,1.29)
def bio_reactor(m):
    base(m);cylinder("Culture vessel",-.35,0,1.26,.38,1.05,m["sample"]);cylinder("Lower flange",-.35,0,.77,.42,.13,m["steel"]);cylinder("Top flange",-.35,0,1.77,.42,.13,m["steel"])
    for a in range(0,360,60):
        x=-.35+math.cos(math.radians(a))*.40;y=math.sin(math.radians(a))*.40
        cylinder("Tie rod",x,y,1.28,.025,1.03,m["steel"],vertices=12)
    housing(m,.51,0,1.27,.48,.64,1.05);display(m,.51,-.34,1.49,.34,.23);controls(m,.51,-.34,1.21)
def bio_culture(m):
    base(m,True);box("Culture hood back",0,.32,1.45,1.62,.13,.90,m["body"]);box("Hood canopy",0,0,1.92,1.68,.83,.15,m["body"])
    for x in (-.77,.77):box("Hood post",x,0,1.48,.11,.75,.88,m["frame"])
    box("Working light",0,-.09,1.83,1.36,.08,.035,m["screen"])
    for x in (-.49,-.16,.17,.50):cylinder("Culture container",x,-.08,1.14,.105,.23,m["sample"]);cylinder("Culture cap",x,-.08,1.27,.11,.045,m["steel"])
def chem_chromatography(m):
    base(m,True);housing(m,-.39,0,1.32,.77,.63,.58);display(m,-.39,-.34,1.45,.50,.23);controls(m,-.39,-.34,1.19)
    for x in (.16,.43,.69):
        cylinder("Separation column",x,.02,1.48,.064,.78,m["sample"]);cylinder("Column connector",x,.02,1.89,.077,.07,m["steel"])
        tube("Transfer line",[(x,.02,1.91),(x,.15,1.97),(-.39,.15,1.97),(-.39,.15,1.62)],.018,m["steel"])
def chem_titration(m):
    base(m,True);box("Support platform",-.43,0,1.07,.57,.50,.08,m["frame"]);cylinder("Retort stand",-.64,.20,1.49,.033,.85,m["steel"])
    tube("Clamp",[(-.64,.20,1.76),(-.34,.20,1.76),(-.34,-.03,1.76)],.025,m["steel"])
    cylinder("Burette",-.34,-.03,1.53,.044,.69,m["sample"]);cylinder("Valve",-.34,-.03,1.19,.055,.06,m["accent"])
    cylinder("Receiving vessel",-.34,-.03,1.13,.14,.13,m["sample"]);housing(m,.46,0,1.28,.58,.61,.47);display(m,.46,-.33,1.37,.42,.18)
def grid_transformer(m):
    base(m);box("Transformer tank",0,0,1.10,1.47,.66,.81,m["body"])
    for x in (-.56,-.37,-.18,0,.18,.37,.56):box("Radiator fin",x,-.39,1.10,.08,.16,.72,m["steel"])
    for x in (-.5,0,.5):
        cylinder("Insulator core",x,0,1.66,.075,.36,m["sample"])
        for z in (1.53,1.62,1.71,1.80):ring("Insulator shed",x,0,z,.094,.026,m["accent"])
        cylinder("Terminal",x,0,1.87,.045,.08,m["steel"])
def grid_turbine(m):
    base(m);cylinder("Generator housing",-.19,0,1.20,.39,1.04,m["body"],"X");cylinder("Bearing cap",-.74,0,1.20,.29,.12,m["steel"],"X")
    cylinder("Output shaft",.47,0,1.20,.095,.40,m["steel"],"X")
    for i in range(10):
        a=math.tau*i/10;o=box("Radial cooling fin",-.19,math.cos(a)*.39,1.20+math.sin(a)*.39,.81,.06,.12,m["frame"]);o.rotation_euler.x=a
    ring("Flange",.29,0,1.20,.36,.035,m["accent"],"X")
def tomb_artifact(m):
    base(m,True);box("Display plinth",-.36,0,1.13,.70,.66,.20,m["frame"])
    for i,(r,h) in enumerate(((.12,.12),(.22,.16),(.28,.18),(.22,.14),(.12,.10))):
        cylinder("Ceramic vessel",-.36,0,1.27+sum(t[1] for t in ((.12,.12),(.22,.16),(.28,.18),(.22,.14),(.12,.10))[:i])+h/2,r,h,m["sample"])
    ring("Vessel rim",-.36,0,1.98,.11,.025,m["accent"])
    box("Specimen tray",.48,0,1.13,.53,.55,.16,m["frame"])
    for x in (.33,.60):box("Stone fragment",x,0,1.31,.21,.24,.18,m["body"],.035)
def tomb_survey(m):
    base(m,True);box("Survey platform",0,0,1.10,1.48,.63,.16,m["body"])
    for x in (-.56,.56):box("Stone support",x,0,1.40,.19,.27,.44,m["frame"])
    box("Balance beam",0,0,1.65,1.44,.15,.12,m["steel"])
    for x in (-.5,.5):
        tube("Pan suspension",[(x,0,1.64),(x,0,1.39)],.02,m["steel"]);cylinder("Weighing pan",x,0,1.37,.21,.06,m["accent"])
    box("Survey weight",-.50,0,1.46,.18,.18,.13,m["sample"])
def ocean_sonar(m):
    base(m);housing(m,0,0,1.31,1.58,.76,1.15);display(m,-.43,-.40,1.55,.62,.35);display(m,.39,-.40,1.55,.64,.35)
    for x in (-.50,0,.50):controls(m,x,-.41,1.21)
    for x in (-.58,.58):cylinder("Acoustic sensor",x,0,1.98,.09,.18,m["steel"])
def ocean_pressure(m):
    base(m);cylinder("Pressure chamber",0,0,1.22,.38,1.18,m["body"],"X")
    for x in (-.62,.62):
        cylinder("Pressure flange",x,0,1.22,.42,.12,m["steel"],"X");ring("Seal",x+( -.07 if x<0 else .07),0,1.22,.33,.035,m["accent"],"X")
    cylinder("Pressure gauge",0,-.05,1.79,.13,.22,m["steel"],"Y");cylinder("Gauge face",0,-.18,1.79,.107,.03,m["screen"],"Y")
    tube("Pressure line",[(0,0,1.60),(0,0,1.79),(0,-.05,1.79)],.035,m["steel"])
def climate_cores(m):
    base(m);for_dummy=0
    for x in (-.72,.72):box("Rack upright",x,0,1.26,.11,.74,1.24,m["frame"])
    for z in (.88,1.24,1.60,1.96):box("Insulated shelf",0,0,z,1.58,.78,.08,m["body"])
    for z in (1.03,1.39,1.75):
        for y in (-.20,.20):
            cylinder("Ice core tube",0,y,z,.087,1.34,m["sample"],"X")
            for x in (-.67,.67):cylinder("Core end cap",x,y,z,.10,.08,m["accent"],"X")
def climate_weather(m):
    base(m);housing(m,-.38,0,1.27,.76,.66,1.10);display(m,-.38,-.35,1.54,.57,.31);controls(m,-.38,-.35,1.23)
    cylinder("Weather sensor mast",.48,0,1.31,.045,1.20,m["steel"])
    for z in (1.12,1.28,1.44):cylinder("Radiation shield",.48,0,z,.19,.09,m["body"])
    for a in range(0,360,120):
        r=math.radians(a);x=.48+math.cos(r)*.22;y=math.sin(r)*.22
        tube("Anemometer arm",[(.48,0,1.93),(x,y,1.93)],.023,m["steel"]);cylinder("Cup",x,y,1.93,.072,.085,m["accent"])
MODELS={"lab-imaging":("lab",lab_imaging),"lab-spectrometer":("lab",lab_spectrometer),"space-manifold":("space",space_manifold),"space-navigation":("space",space_navigation),"bio-reactor":("bio",bio_reactor),"bio-culture":("bio",bio_culture),"chem-chromatography":("chem",chem_chromatography),"chem-titration":("chem",chem_titration),"blackout-transformer":("blackout",grid_transformer),"blackout-turbine":("blackout",grid_turbine),"tomb-artifact":("tomb",tomb_artifact),"tomb-survey":("tomb",tomb_survey),"ocean-sonar":("ocean",ocean_sonar),"ocean-pressure":("ocean",ocean_pressure),"climate-cores":("climate",climate_cores),"climate-weather":("climate",climate_weather)}
def merge_materials():
    # Apply the bevels before joining, then use one mesh per material to bound draw calls.
    objects=list(bpy.context.scene.objects)
    for o in objects:
        bpy.ops.object.select_all(action="DESELECT");o.select_set(True);bpy.context.view_layer.objects.active=o
        bpy.ops.object.convert(target="MESH")
    groups={}
    for o in bpy.context.scene.objects:
        groups.setdefault(o.data.materials[0].name,[]).append(o)
    for name,objs in groups.items():
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:o.select_set(True)
        bpy.context.view_layer.objects.active=objs[0]
        if len(objs)>1:bpy.ops.object.join()
        bpy.context.object.name=name
def generate():
    manifest={}
    for name,(room,fn) in MODELS.items():
        bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False)
        fn(materials(room));merge_materials()
        path=ROOT/(name+".glb")
        bpy.ops.export_scene.gltf(filepath=str(path),export_format="GLB",export_apply=True)
        data=path.read_bytes()
        if not 1000<len(data)<=1_500_000:raise RuntimeError("Model exceeds hero budget: "+name)
        manifest[name]={"file":path.name,"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest()}
    (ROOT/"manifest.json").write_text(json.dumps({"version":1,"assets":manifest},indent=2)+"\n",encoding="utf-8")
    print("PASS: generated",len(manifest),"hero props")
if __name__=="__main__":generate()
