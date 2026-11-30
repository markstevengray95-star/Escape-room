"""Original expedition-room props. Run Blender in background: blender -b -t 2 --python blender/generate_expeditions.py."""
import bpy, math, json, hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]/"public"/"models"
def mat(name, color, metallic=0, rough=.48, emission=0):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
    b=m.node_tree.nodes.get("Principled BSDF");b.inputs["Base Color"].default_value=(*color,1);b.inputs["Metallic"].default_value=metallic;b.inputs["Roughness"].default_value=rough
    if emission:
        b.inputs["Emission Color"].default_value=(*color,1);b.inputs["Emission Strength"].default_value=emission
    return m
def finish(o,m,bevel=0):
    o.data.materials.append(m)
    if bevel:
        mod=o.modifiers.new("Machined edges","BEVEL");mod.width=bevel;mod.segments=2
        o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    return o
def box(name,loc,size,m,bevel=.025):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(o,m,bevel)
def cyl(name,loc,r,depth,m,axis="Z"):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=depth,location=loc);o=bpy.context.object;o.name=name
    if axis=="X":o.rotation_euler[1]=math.pi/2
    if axis=="Y":o.rotation_euler[0]=math.pi/2
    return finish(o,m,.012)
def clear():
    bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False)
def rack(sea):
    base=mat("Powder coated frame",(.12,.20,.25),.55);trim=mat("Safety trim",(.86,.51,.15),.3);panel=mat("Instrument housing",(.30,.46,.49) if sea else (.65,.75,.78),.25);screen=mat("Telemetry display",(.05,.40,.43),.1,emission=.8)
    box("Plinth",(0,0,.10),(1.65,.86,.20),base)
    for x in [-.73,.73]:
        for y in [-.36,.36]:box("Frame post",(x,y,.94),(.10,.10,1.72),base)
    for z in [.55,1.06,1.64]:box("Reinforced shelf",(0,0,z),(1.56,.79,.08),panel)
    for x in [-.48,0,.48]:
        cyl("Sample canister",(x,0,.81),.15,.40,panel)
        cyl("Screw cap",(x,0,1.02),.155,.065,trim)
    box("Telemetry panel",(0,-.22,1.43),(1.35,.35,.56),base)
    box("Readout",(0,-.41,1.48),(.88,.035,.24),screen)
    for x in [-.52,-.32,.32,.52]:cyl("Status control",(x,-.418,1.29),.045,.035,trim,"Y")
    box("Header",(0,0,1.82),(1.66,.84,.16),panel)
def machine(sea):
    base=mat("Machine frame",(.12,.18,.23),.65);shell=mat("Pump housing" if sea else "Insulated heater shell",(.22,.48,.52) if sea else (.66,.73,.76),.45);metal=mat("Brushed alloy",(.46,.50,.52),.75);warn=mat("Isolation marks",(.91,.49,.14),.25);display=mat("Status light",(.08,.64,.48),emission=.9)
    box("Skid",(0,0,.10),(1.72,.92,.20),base)
    box("Control cabinet",(.49,0,.90),(.62,.76,1.48),shell)
    box("Inset display",(.49,-.395,1.25),(.43,.04,.28),display)
    for z in [.62,.77,.92]:box("Vent",(.49,-.405,z),(.44,.03,.035),base)
    if sea:
        cyl("Pump body",(-.42,0,.68),.36,.72,shell,"X");cyl("Flange",(-.78,0,.68),.39,.10,metal,"X");cyl("Outlet",(-.42,0,1.13),.12,.50,metal);cyl("Outlet flange",(-.42,0,1.39),.20,.09,warn)
    else:
        box("Heat exchanger",(-.43,0,.90),(.78,.70,1.42),shell)
        for x in [-.70,-.56,-.42,-.28,-.14]:box("Convection fin",(x,-.39,.91),(.055,.13,1.15),metal)
    for x in [-.6,.6]:box("Warning strip",(x,-.46,.14),(.30,.03,.08),warn)
def viewport(sea):
    metal=mat("Viewport casing",(.12,.25,.30) if sea else (.32,.39,.45),.55)
    glass=mat("Ocean view" if sea else "Polar view",(.015,.16,.23) if sea else (.38,.58,.72),.05,.35,.35)
    light=mat("Frame accent",(.14,.75,.70) if sea else (.65,.84,.98),.2,emission=.55)
    box("Recessed backdrop",(0,0,.82),(3.15,.14,1.64),glass,.06)
    for x in [-1.55,1.55]:box("Vertical frame",(x,-.08,.82),(.16,.27,1.64),metal,.04)
    for z in [.08,1.56]:box("Horizontal frame",(0,-.08,z),(3.25,.27,.16),metal,.04)
    for x in [-.52,.52]:box("Mullion",(x,-.10,.82),(.07,.23,1.43),metal)
    box("Top light",(0,-.21,1.48),(2.7,.04,.045),light)
    for x in [-1.46,1.46]:
        for z in [.24,.72,1.20]:cyl("Fastener",(x,-.23,z),.035,.025,light,"Y")
def console(sea):
    body=mat("Console body",(.12,.25,.30) if sea else (.38,.47,.53),.4);trim=mat("Edge protection",(.09,.13,.17),.5);screen=mat("Screen",(.045,.42,.48) if sea else (.12,.40,.65),emission=.7);led=mat("Control indicator",(.55,.85,.40),emission=.6)
    box("Console base",(0,0,.13),(1.62,.80,.26),trim)
    box("Pedestal",(0,.15,.63),(1.20,.60,1.0),body)
    box("Control deck",(0,-.04,1.20),(1.65,.86,.22),body)
    box("Monitor frame",(0,.20,1.62),(1.4,.25,.66),trim)
    box("Monitor",(0,.06,1.62),(1.28,.03,.52),screen)
    for i in range(8):
        x=-.56+i*.16;box("Control key",(x,-.36,1.34),(.10,.10,.055),led if i%3==0 else trim)
def export(pack,name,fn,sea):
    clear();fn(sea)
    out=ROOT/pack;out.mkdir(parents=True,exist_ok=True);path=out/(name+".glb")
    bpy.ops.export_scene.gltf(filepath=str(path),export_format="GLB",export_apply=True)
    data=path.read_bytes()
    if not 1000<len(data)<=4_000_000:raise RuntimeError("Invalid asset size: "+name)
    return {"file":path.name,"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest()}
for pack,sea in [("ocean",True),("climate",False)]:
    assets={name:export(pack,name,fn,sea) for name,fn in [("sample-rack",rack),("pump-module" if sea else "heater-module",machine),("viewport",viewport),("research-console",console)]}
    (ROOT/pack/"manifest.json").write_text(json.dumps({"version":1,"assets":assets},indent=2)+"\n",encoding="utf-8")
    print(pack, len(assets), "models exported")
