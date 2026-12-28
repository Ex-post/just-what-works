import sys,time;sys.path.insert(0,'/root/work/b');from scene import *
form,scale,spp,out=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4];only=sys.argv[5] if len(sys.argv)>5 else ''
reset();c=C['sleep'];s=setup(spp,'#2a5a60',.16,.015)
b=bottle('sleep',c);b.rotation_euler[2]=math.radians(-6)
table=lathe('table',[(0,0)]+[(8.94,0),(9,-.06),(9,-.5),(0,-.5)],mat('tb',Base_Color=rgb('#2c5557'),Roughness=.3,Coat_Weight=.18,Coat_Roughness=.22),None,256);table.location=(-2.0,3.0,0)
wall=mat('wall',Base_Color=rgb('#21474b'),Roughness=.95);bpy.ops.mesh.primitive_plane_add(size=90,location=(0,24,0),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(wall)
put(c,1.66,-1.2,.5);put(c,2.28,-.72,-.28)
if form=='d': tumbler(-2.25,1.9,3.75,1.3)
else: tumbler(-2.3,.9,3.7,1.28)
L=dict(key=area('key',(-7,-7,7),(0,0,1.8),4,5,1150,'#fff3e4'),
 rim=area('rim',(6.2,4.6,4.2),(0,0,2.1),1.0,4.5,260,'#e2f5f6'),
 back=area('back',(-3.5,7.6,2.9),(-1.9,1,1.6),.55,4.2,330,'#ffdcb4'),
 wall=area('wl',(-2,15,10),(-1.5,24,3.2),9,4,1500,'#c4e4e2'))
if only:
    for k,o in L.items(): o.hide_render=k!=only
    s.world.node_tree.nodes['Background'].inputs[1].default_value=.16 if only=='key' else 0
s.view_settings.exposure=.35
if form=='d': camera((-.55,-17.5,4.2),(-1.02,0,1.86),19.8,int(1920*scale),int(1136*scale),(0,-1,1.6),.13)
else: camera((0.1,-17.5,4.6),(-.28,0,3.8),30,int(900*scale),int(1810*scale),(0,-1,1.6),.10)
t=time.time();render(out,'OPEN_EXR' if out.endswith('exr') else 'PNG');print('TIME',time.time()-t)
