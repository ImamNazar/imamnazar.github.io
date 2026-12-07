"""Original Portfolio Store architectural asset source. Run using Blender in background.
Coordinates are authored in Three.js world units; export converts Blender Z-up to glTF Y-up.
No external models, textures or fonts.
"""
import bpy, math, os, sys
from mathutils import Vector
from math import sin, cos, pi
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
def mat(name, color, rough=.65, metal=0, emission=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    p.inputs['Emission Color'].default_value=(*color,1)
    p.inputs['Emission Strength'].default_value=emission
    return m
forest=mat('Painted forest enamel',(.075,.19,.135),.38)
green=mat('Woven sage canvas',(.20,.36,.24),.93)
linen=mat('Warm ivory canvas',(.78,.65,.44),.95)
brass=mat('Patinated brass',(.50,.32,.13),.31,.65)
cream=mat('Porcelain lettering',(.92,.72,.43),.42,0,.16)
amber=mat('Warm filament glass',(1,.48,.14),.25,0,2.1)
black=mat('Projector dark enamel',(.035,.048,.043),.38,.35)
steel=mat('Anodised projector metal',(.22,.24,.22),.32,.75)
rubber=mat('Black rubber',(.025,.022,.018),.92)
glass=mat('Projector lens',(.12,.36,.32),.18,.32,.12)
def loc(x,y,z): return (x,-z,y)
def finish(o,name,m):
    o.name=name;o.data.materials.append(m);return o
def bevel(o, amount=.025, segments=3):
    b=o.modifiers.new('Soft machined edges','BEVEL');b.width=amount;b.segments=segments
    if hasattr(o.data,'use_auto_smooth'):o.data.use_auto_smooth=True
    n=o.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL')
    return o
def box(name,x,y,z,w,h,d,m,b=.025):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc(x,y,z))
    o=bpy.context.object;o.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    finish(o,name,m)
    if b:bevel(o,min(b,w*.2,h*.2,d*.2))
    return o
def cylinder(name,x,y,z,r,depth,m,axis='y',r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=r,radius2=r if r2 is None else r2,depth=depth,location=loc(x,y,z))
    o=bpy.context.object
    if axis=='z':o.rotation_euler[0]=pi/2
    if axis=='x':o.rotation_euler[1]=pi/2
    finish(o,name,m);bevel(o,min(.012,depth*.15),2)
    for p in o.data.polygons:p.use_smooth=True
    return o
def mesh(name,verts,faces,m,thick=0):
    data=bpy.data.meshes.new(name);data.from_pydata([loc(*v) for v in verts],[],faces);data.update()
    o=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(o);finish(o,name,m)
    if thick:
        mod=o.modifiers.new('Fabric thickness','SOLIDIFY');mod.thickness=thick
    return o
def tube(name,points,r,m):
    data=bpy.data.curves.new(name,'CURVE');data.dimensions='3D';data.resolution_u=12;data.bevel_depth=r;data.bevel_resolution=3
    s=data.splines.new('POLY');s.points.add(len(points)-1)
    for p,v in zip(s.points,points):p.co=(*loc(*v),1)
    o=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(o);finish(o,name,m);return o
def lettering(name,body,x,y,z,width,height,m):
    data=bpy.data.curves.new(name,'FONT');data.body=body;data.align_x='CENTER';data.align_y='CENTER';data.size=1;data.extrude=.012;data.bevel_depth=.005;data.bevel_resolution=2
    o=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(o);finish(o,name,m)
    o.location=loc(x,y,z);o.rotation_euler=(pi/2,0,0)
    bpy.context.view_layer.update()
    scale=min(width/max(o.dimensions.x,.001),height/max(o.dimensions.z,.001));o.scale=(scale,scale,scale);return o
# Rounded marquee, raised brass rim, individual porcelain letters and globe bulbs.
box('Marquee enamel cabinet',0,3.85,2.46,6.6,.78,.18,forest,.085)
box('Recessed marquee face',0,3.85,2.565,6.36,.61,.032,black,.055)
for y in (3.51,4.19):box('Brass marquee rail',0,y,2.59,6.35,.035,.04,brass,.012)
for x in (-3.15,3.15):box('Vertical brass rail',x,3.85,2.59,.035,.65,.04,brass,.012)
lettering('Raised shop title','PORTFOLIO STORE',0,3.93,2.602,5.65,.31,cream)
lettering('Subtitle','I N D E P E N D E N T   V I D E O   C L U B',0,3.65,2.60,4.6,.10,cream)
for i in range(19):
    x=-3.03+i*.337
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.033,location=loc(x,3.51,2.635));finish(bpy.context.object,'Marquee warm bulb',amber)
# Curved striped fabric awning with actual sewn folds, lip and scalloped valance.
def canopy_y(t):return 3.39-.26*t+.115*sin(pi*t)
for i in range(16):
    x0=-4.18+i*.5225;x1=x0+.5225
    verts=[];faces=[]
    for j in range(17):
        t=j/16
        for k in range(5):
            u=k/4;verts.append((x0+(x1-x0)*u,canopy_y(t)+.018*sin(pi*u)*sin(pi*t),2.10+1.02*t))
    for j in range(16):
        for k in range(4):
            a=j*5+k;faces.append((a,a+1,a+6,a+5))
    m=linen if i%2==0 else green
    o=mesh('Curved canvas stripe %02d'%i,verts,faces,m,.012)
    for p in o.data.polygons:p.use_smooth=True
    verts=[];faces=[]
    for j in range(9):
        u=j/8;x=x0+(x1-x0)*u
        verts.extend([(x,3.13,3.125),(x,2.97-.085*sin(pi*u),3.13)])
        if j:faces.append((2*j-2,2*j,2*j+1,2*j-1))
    mesh('Scalloped canvas valance %02d'%i,verts,faces,m,.014)
    tube('Raised awning seam',[(x0,canopy_y(j/16)+.008,2.10+1.02*j/16) for j in range(17)],.008,linen if i%2 else green)
tube('Awning front piping',[(-4.18,3.13,3.14),(4.18,3.13,3.14)],.018,brass)
for x in (-4.05,4.05):
    tube('Awning support',[(x,3.38,2.1),(x,3.03,3.11),(x,2.73,2.18)],.027,brass)
# Rooftop projector: rounded cast housing, reel hubs, film holes, vents and lens rings.
px,py,pz=-2.55,4.17,-3.32
box('Projector footplate',px,py+.035,pz,.90,.07,.56,rubber,.025)
box('Projector cast housing',px,py+.24,pz,.74,.43,.41,black,.075)
box('Projector silver side plate',px,py+.24,pz+.217,.62,.34,.04,steel,.045)
for i in range(7):box('Vent slot',px-.25+i*.077,py+.31,pz+.242,.035,.09,.012,rubber,.004)
for xx in (-.24,.24):
    x=px+xx;y=py+.58;z=pz+.025
    cylinder('Reel back flange',x,y,z,.245,.035,brass,'z')
    cylinder('Wound film spool',x,y,z+.035,.202,.065,rubber,'z')
    cylinder('Reel front flange',x,y,z+.077,.245,.026,steel,'z')
    for k in range(5):
        a=k*2*pi/5
        cylinder('Reel dark aperture',x+.143*cos(a),y+.143*sin(a),z+.094,.055,.008,rubber,'z')
    cylinder('Reel central hub',x,y,z+.107,.055,.035,brass,'z')
cylinder('Lens barrel',px+.43,py+.24,pz,.136,.24,black,'x')
for i in range(3):cylinder('Lens brass ring',px+.40+i*.065,py+.24,pz,.145,.027,brass,'x')
cylinder('Lens glass',px+.57,py+.24,pz,.112,.012,glass,'x')
# A pair of articulated feet and an embossed serial plaque.
for x in (-.25,.25):box('Rubber mounting foot',px+x,py+.06,pz,.19,.08,.44,rubber,.025)
box('Serial plaque',px,py+.16,pz+.247,.31,.065,.012,brass,.005)
# Analogue CRT: rounded cabinet, thick screen bezel, convex tube, control panel.
ivory=mat('Warm CRT ABS plastic',(.53,.43,.29),.58)
screen=mat('Phosphor glass',(.11,.27,.19),.18,.12,.28)
bezel=mat('Smoked graphite bezel',(.045,.067,.051),.46)
cab=box('CRT main cabinet',.04,1.63,-1.95,1.28,.82,.67,ivory,.12)
box('CRT inset bezel',-.10,1.65,-1.585,.92,.63,.09,bezel,.085)
# A superellipse gives the cathode-ray tube its rounded rectangular shape.
verts=[(-.10,1.65,-1.482)];faces=[];rings=7;segments=48
for r in range(1,rings+1):
    k=r/rings
    for i in range(segments):
        a=2*pi*i/segments;ca=cos(a);sa=sin(a)
        q=(abs(ca)**4+abs(sa)**4)**(-.25)
        verts.append((-.10+.415*ca*q*k,1.65+.255*sa*q*k,-1.548+.066*(1-k*k)))
for i in range(segments):faces.append((0,1+i,1+(i+1)%segments))
for r in range(1,rings):
    a=1+(r-1)*segments;b=1+r*segments
    for i in range(segments):j=(i+1)%segments;faces.append((a+i,b+i,b+j,a+j))
o=mesh('Convex CRT glass',verts,faces,screen)
for p in o.data.polygons:p.use_smooth=True
box('CRT control panel',.49,1.65,-1.595,.23,.63,.045,ivory,.035)
for y in (1.82,1.64):
    cylinder('Tuning knob surround',.49,y,-1.556,.075,.045,bezel,'z')
    cylinder('Tuning knob',.49,y,-1.523,.052,.035,brass,'z')
    box('Tuning marker',.49,y+.022,-1.503,.012,.025,.008,cream,.002)
for i in range(5):box('Speaker grille',.49,1.45+i*.019,-1.562,.14,.008,.01,bezel,.002)
for i in range(9):box('Rear cabinet vent',-.48+i*.12,1.94,-2.07,.045,.014,.23,bezel,.004)
box('CRT pedestal foot',.04,1.21,-1.95,1.01,.06,.50,bezel,.025)
box('VCR enclosure',.04,1.18,-1.42,1.19,.13,.50,black,.025)
box('Cassette slot',-.12,1.188,-1.158,.66,.049,.014,rubber,.009)
box('VCR display',.43,1.194,-1.157,.20,.043,.012,screen,.004)
for i in range(4):box('Deck key',-.39+i*.16,1.149,-1.15,.10,.015,.018,steel,.003)
# Convert text and curves into meshes for predictable glTF export.
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.convert(target='MESH')
for o in bpy.context.selected_objects:
    if o.type=='MESH':
        bpy.context.view_layer.objects.active=o
        for m in list(o.modifiers):
            try:bpy.ops.object.modifier_apply(modifier=m.name)
            except RuntimeError:pass
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
out=os.path.abspath(args[0] if args else 'public/models/storefront.glb')
os.makedirs(os.path.dirname(out),exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(out),'storefront-source.blend'))
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_apply=True)
print('PORTFOLIO STORE ASSET EXPORTED:',out,os.path.getsize(out))
