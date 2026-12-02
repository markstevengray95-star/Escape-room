"""Generate metric architectural panels from the shared static-shell specification."""
import bpy, math, json, hashlib
from pathlib import Path
REPO=Path(__file__).resolve().parents[1]
SPEC=json.loads((REPO/"src"/"architecture-modules.json").read_text())
ROOT=REPO/"public"/"models"/"architecture-modules"
ROOT.mkdir(parents=True,exist_ok=True)
def linear(c):
    c=c/255
    return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def material(name,values):
    color,metal,rough=values
    rgb=tuple(linear((color>>shift)&255) for shift in (16,8,0))
    m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*rgb,1);p.inputs["Metallic"].default_value=metal;p.inputs["Roughness"].default_value=rough
    return m
def create(p,materials):
    if p["shape"]=="curve":
        data=bpy.data.curves.new(p["name"],"CURVE");data.dimensions="3D";data.resolution_u=12;data.bevel_depth=p["radius"];data.bevel_resolution=3;data.use_fill_caps=True
        spline=data.splines.new("BEZIER");spline.bezier_points.add(len(p["points"])-1)
        for point,(x,y,z) in zip(spline.bezier_points,p["points"]):
            point.co=(x,-z,y);point.handle_left_type="AUTO";point.handle_right_type="AUTO"
        obj=bpy.data.objects.new(p["name"],data);bpy.context.collection.objects.link(obj);data.materials.append(materials[p["mat"]]);bpy.ops.object.select_all(action="DESELECT");obj.select_set(True);bpy.context.view_layer.objects.active=obj;bpy.ops.object.convert(target="MESH");return bpy.context.object
    x,y,z=p["at"]
    loc=(x,-z,y)
    if p["shape"]=="box":
        w,h,d=p["size"];bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
        o=bpy.context.object;o.dimensions=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        radius=min(.006,w/4,h/4,d/4)
    else:
        bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=p["radius"],depth=p["height"],location=loc)
        o=bpy.context.object
        if p["axis"]=="x":o.rotation_euler.y=math.pi/2
        if p["axis"]=="z":o.rotation_euler.x=math.pi/2
        radius=min(.003,p["radius"]/4,p["height"]/4)
    o.name=p["name"];o.data.materials.append(materials[p["mat"]])
    bevel=o.modifiers.new("Manufactured bevel","BEVEL");bevel.width=radius;bevel.segments=2
    if hasattr(o.data,"use_auto_smooth"):o.data.use_auto_smooth=True
    o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    bpy.ops.object.modifier_apply(modifier="Weighted normals")
    return o
manifest={}
for name,rows in SPEC["shells"].items():
    bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False)
    materials={k:material(k,v) for k,v in SPEC["palette"].items()}
    objects=[create(p,materials) for p in rows]
    # Batch static geometry by material to reduce draw calls, without changing origin.
    for mat in materials.values():
        bpy.ops.object.select_all(action="DESELECT")
        batch=[o for o in objects if o.name in bpy.data.objects and o.data.materials[0]==mat]
        if not batch:continue
        for o in batch:o.select_set(True)
        bpy.context.view_layer.objects.active=batch[0]
        if len(batch)>1:bpy.ops.object.join()
        bpy.context.object.name=name+"-"+mat.name
        objects=[o for o in bpy.context.scene.objects if o.type=="MESH"]
    path=ROOT/(name+".glb")
    bpy.ops.export_scene.gltf(filepath=str(path),export_format="GLB",export_apply=True)
    raw=path.read_bytes()
    if len(raw)>900000:raise RuntimeError("Asset exceeds budget: "+name)
    manifest[name]={"file":path.name,"bytes":len(raw),"sha256":hashlib.sha256(raw).hexdigest()}
(ROOT/"manifest.json").write_text(json.dumps({"version":1,"assets":manifest},indent=2)+"\n")
print("Generated",len(manifest),"architectural modules")
