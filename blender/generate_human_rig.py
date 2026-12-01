"""Original full-body armature and weighted character clothing in metres.
Blender Z-up/front -Y, exported glTF Y-up/front +Z.
"""
import sys,json,math
from pathlib import Path
import bpy
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).resolve().parent))
import generate_humans as human
import generate_lab as lib
lib.OUT=lib.ROOT/"public"/"models"/"human-rig"
lib.SOURCE=lib.ROOT/"blender"/"generated"/"human-rig"
lib.OUT.mkdir(parents=True,exist_ok=True)
lib.SOURCE.mkdir(parents=True,exist_ok=True)

def smooth(v):
    t=max(0,min(1,v))
    return t*t*(3-2*t)

def rig():
    data=bpy.data.armatures.new("EscapeLabSkeleton")
    obj=bpy.data.objects.new("EscapeLabSkeleton",data)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    def add(name,point,parent=None):
        b=data.edit_bones.new(name)
        b.head=point
        b.tail=Vector(point)+Vector((0,0,.08))
        if parent:b.parent=data.edit_bones[parent]
    add("pelvis",(0,0,.86))
    add("spine",(0,0,.91),"pelvis")
    add("neck",(0,0,1.40),"spine")
    add("head",(0,0,1.45),"neck")
    for sign,s in [(-1,"L"),(1,"R")]:
        add("shoulder_"+s,(sign*.27,0,1.33),"spine")
        add("elbow_"+s,(sign*.27,0,1.06),"shoulder_"+s)
        add("wrist_"+s,(sign*.27,0,.86),"elbow_"+s)
        add("hip_"+s,(sign*.105,0,.86),"pelvis")
        add("knee_"+s,(sign*.105,0,.50),"hip_"+s)
        add("ankle_"+s,(sign*.105,0,.095),"knee_"+s)
    bpy.ops.object.mode_set(mode="OBJECT")
    return obj

def weight(obj,arm,fn):
    groups={}
    for v in obj.data.vertices:
        co=obj.matrix_world @ v.co
        for name,w in fn(co):
            if w<=0:continue
            if name not in groups:groups[name]=obj.vertex_groups.new(name=name)
            groups[name].add([v.index],w,"REPLACE")
    mod=obj.modifiers.new("Weighted skeleton","ARMATURE")
    mod.object=arm
    obj.parent=arm

def pair(a,b,t):
    return [(a,1-t),(b,t)]

def build(m):
    arm=rig()
    before=set(bpy.data.objects)
    human.coat(m)
    for obj in set(bpy.data.objects)-before:
        if obj.type!="MESH":continue
        obj.location.z+=.91
        obj.name="GARMENT_"+obj.name
        bpy.context.view_layer.update()
        if "Tailored jacket" in obj.name:
            weight(obj,arm,lambda p:pair("pelvis","spine",smooth((p.z-.92)/.12)))
        else:weight(obj,arm,lambda p:[("spine",1)])
    fabric=lib.material("NPC_COAT",(.55,.58,.56),0,.9)
    trouser=lib.material("NPC_TROUSER",(.07,.09,.11),0,.9)
    skin=lib.material("NPC_SKIN",(.5,.32,.22),0,.72)
    for sign,s in [(-1,"L"),(1,"R")]:
        for name,x,top,rings,mat,first,second,hinge in [
          ("sleeve",sign*.27,1.33,[(.46,.054,.05),(.42,.058,.055),(.34,.066,.062),(.30,.065,.063),(.27,.065,.064),(.25,.064,.063),(.215,.067,.065),(.15,.070,.068),(.065,.080,.074),(0,.077,.077),(-.035,.038,.042)],fabric,"shoulder_","elbow_",1.06),
          ("trouser",sign*.105,.86,[(.755,.052,.054),(.65,.059,.061),(.51,.071,.073),(.41,.067,.067),(.36,.065,.066),(.31,.067,.067),(.23,.072,.071),(.10,.085,.083),(0,.088,.091),(-.035,.076,.078)],trouser,"hip_","knee_",.50)]:
            obj=human.surface("GARMENT_"+name+"_"+s,[(top-d,rx,rz,rz,0) for d,rx,rz in rings],mat,segments=32)
            obj.location.x=x
            bpy.context.view_layer.update()
            weight(obj,arm,lambda p,a=first+s,b=second+s,h=hinge:pair(a,b,smooth((h+.065-p.z)/.13)))
        # Reference hand and foot are editable in Blender; the runtime retains
        # the individual animated hands and shoes from the existing cast.
        hand=lib.box("REFERENCE_hand_"+s,(sign*.27,0,.81),(.09,.07,.12),skin,.02)
        weight(hand,arm,lambda p:[("wrist_"+s,1)])
        foot=lib.box("REFERENCE_foot_"+s,(sign*.105,-.055,.065),(.16,.28,.12),m["dark"],.025)
        weight(foot,arm,lambda p:[("ankle_"+s,1)])
    before=set(bpy.data.objects)
    human.head(m)
    for obj in set(bpy.data.objects)-before:
        if obj.type!="MESH":continue
        obj.name="REFERENCE_head"
        obj.location.z+=1.45
        bpy.context.view_layer.update()
        weight(obj,arm,lambda p:[("head",1)])
    neck=lib.cylinder("REFERENCE_neck",(0,0,1.405),.065,.12,skin)
    weight(neck,arm,lambda p:[("neck",1)])

def main():
    entry=lib.generate("human-body",build)
    (lib.OUT/"manifest.json").write_text(json.dumps({"version":1,"assets":{"human-body":entry}},indent=2),encoding="utf-8")
    print("SUCCESS: full-body rig exported")
if __name__=="__main__":main()
