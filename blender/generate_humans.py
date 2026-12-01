"""Original anatomical NPC surface meshes; front is -Y, Z up.
Meshes keep the runtime rig's local origin and metre units. No external assets.
"""
import sys, math, json
from pathlib import Path
import bpy
sys.path.insert(0,str(Path(__file__).resolve().parent))
import generate_lab as lib
from generate_lab import material, box
lib.OUT=lib.ROOT/"public"/"models"/"humans"
lib.SOURCE=lib.ROOT/"blender"/"generated"/"humans"
lib.OUT.mkdir(parents=True,exist_ok=True)
lib.SOURCE.mkdir(parents=True,exist_ok=True)

def surface(name,rings,mat,shape=None,segments=48):
    # Each ring: height, half width, front depth, back depth, centre depth.
    verts=[]; faces=[]
    for z,rx,front,back,cy in rings:
        for i in range(segments):
            t=2*math.pi*i/segments
            x=rx*math.sin(t)
            cos=math.cos(t)
            y=cy-(front if cos>=0 else back)*cos
            if shape: y+=shape(x,z,cos)
            verts.append((x,y,z))
    for j in range(len(rings)-1):
        for i in range(segments):
            k=j*segments+i;n=j*segments+(i+1)%segments
            faces.append((k,n,n+segments,k+segments))
    faces.append(tuple(reversed(range(segments))))
    faces.append(tuple(range((len(rings)-1)*segments,len(rings)*segments)))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    for poly in mesh.polygons:poly.use_smooth=len(poly.vertices)==4
    return obj

def head(m):
    skin=material("NPC_SKIN",(.5,.32,.22),0,.72)
    rings=[(.007,.017,.034,.020,-.022),(.023,.065,.078,.048,-.005),(.045,.088,.100,.070,0),(.067,.106,.112,.091,0),(.089,.124,.111,.109,0),(.111,.132,.109,.124,0),(.135,.134,.104,.132,0),(.157,.135,.104,.132,0),(.181,.135,.115,.132,0),(.206,.131,.115,.127,0),(.230,.118,.107,.112,0),(.254,.092,.082,.090,0),(.272,.055,.047,.055,0),(.282,.012,.013,.015,0)]
    def facial_shape(x,z,cos):
        if cos<=0:return 0
        socket=math.exp(-((abs(x)-.052)/.032)**2-((z-.141)/.023)**2)
        cheek=math.exp(-((abs(x)-.078)/.034)**2-((z-.095)/.027)**2)
        jaw=math.exp(-(x/.057)**2-((z-.036)/.022)**2)
        return cos**2*(.012*socket-.009*cheek-.006*jaw)
    surface("Continuous craniofacial surface",rings,skin,facial_shape)

def coat(m):
    fabric=material("NPC_COAT",(.55,.58,.56),0,.9)
    shirt=material("NPC_SHIRT",(.08,.15,.18),0,.88)
    seam=material("NPC_SEAM",(.26,.28,.27),0,.9)
    rings=[(.012,.174,.12,.125,0),(.045,.194,.14,.145,0),(.12,.177,.143,.14,0),(.21,.18,.154,.137,0),(.30,.20,.163,.146,0),(.39,.217,.155,.14,0),(.44,.205,.143,.135,0),(.49,.143,.105,.1,0),(.52,.085,.075,.07,0)]
    def folds(x,z,cos):
        return -.004*math.sin(x*48+z*21)*math.sin(z*34)*abs(cos)**3
    surface("Tailored jacket",rings,fabric,folds)
    box("Inner shirt",(0,-.158,.305),(.15,.025,.36),shirt,.01)
    for side in [-1,1]:
        box("Lapel",(side*.096,-.179,.375),(.073,.022,.24),fabric,.008,(0,side*.27,0))
        box("Patch pocket",(side*.115,-.15,.16),(.12,.025,.105),fabric,.008)
        box("Pocket stitching",(side*.115,-.165,.213),(.11,.006,.005),seam,.001)
    box("Identity badge",(-.12,-.177,.395),(.084,.018,.046),m["white"],.006)
    for z in [.17,.235,.30]:
        lib.cylinder("Fastener",(0,-.18,z),.008,.008,m["steel"],rot=(math.pi/2,0,0))

def main():
    builders={"human-head":head,"human-coat":coat}
    manifest=lib.OUT/"manifest.json"
    # Publish the manifest only after both files have exported successfully.
    if manifest.exists():manifest.unlink()
    entries={name:lib.generate(name,fn) for name,fn in builders.items()}
    manifest.write_text(json.dumps({"version":1,"assets":entries},indent=2),encoding="utf-8")
    print("SUCCESS: human character assets exported",lib.OUT)
if __name__=="__main__":main()
