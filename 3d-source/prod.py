import sys,time,os;sys.path.insert(0,'/root/work/b');from scene import *
kind,k,scale,spp,out=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4]),sys.argv[5];fr=sys.argv[6] if len(sys.argv)>6 else ''
reset();c=C.get(k,C['sleep']);s=setup(spp,c['bg'],.35,.02);s.view_settings.exposure=.35
def backdrop(col,y=14,rough=.95):
    bpy.ops.mesh.primitive_plane_add(size=80,location=(0,y,0),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(mat('wall',Base_Color=rgb(col),Roughness=rough))
def fin(p): 
    t=time.time();render(p);print('TIME',k,kind,round(time.time()-t,1),flush=True)
if kind=='spin':
    b=bottle(k,c);backdrop(c['bg'])
    area('key',(-6,-7,6),(0,0,1.8),3.2,5,820,'#fff6ea');area('rim',(5.5,3,3.4),(0,0,1.9),1.1,6,420,'#ffffff');area('rl',(-5.2,3.4,2.6),(0,0,1.9),.8,6,220,'#ffffff')
    area('bg',(0,7,9),(0,14,2.4),8,3,1700,'#ffffff')
    camera((0,-19,3.6),(0,0,1.845),15.0,int(944*scale),int(660*scale));N=20
    b.rotation_mode='XYZ';r=range(N+1) if not fr else [int(x) for x in fr.split(',')]
    for i in r:
        p=f'{out}{i:03d}.png'
        if __import__("os").path.exists(p): continue
        u=(1-math.cos(math.pi*i/N))/2
        from mathutils import Euler,Matrix
        R=Euler((math.radians(-3-13*u),math.radians(27*u),0),'XYZ').to_matrix()@Matrix.Rotation(math.radians(-6+30*u),3,'Z')
        b.rotation_mode='QUATERNION';b.rotation_quaternion=R.to_quaternion();ctr=Vector((0,0,1.83));b.location=ctr-R@ctr+Vector((0,-1.4*u,.02))
        fin(p)
elif kind=='table':
    b=bottle(k,c);b.rotation_euler[2]=math.radians(-5);backdrop(c['bg'],20)
    t=lathe('table',[(0,0)]+[(8.94,0),(9,-.06),(9,-.5),(0,-.5)],mat('tb',Base_Color=rgb(c['tb'],1.25),Roughness=.3,Coat_Weight=.18,Coat_Roughness=.22),None,256);t.location=(-1.5,3.0,0)
    put(c,1.45,-1.25,.5);put(c,2.02,-.75,-.28)
    L=dict(key=area('key',(-7,-7,7),(0,0,1.8),4,5,1150,'#fff3e4'),side=area('rim',(6,4.4,4.4),(0,0,2.1),1.0,4.5,330,'#ffffff'),wall=area('wl',(-2,12,10),(-1,20,3.2),9,4,1300,'#ffffff'))
    camera((.6,-17.5,4.0),(.35,0,1.95),20.5,int(1100*scale),int(1100*scale),(0,-1,1.6),.16)
    if fr:
        for n,o in L.items(): o.hide_render=n!=fr
        if fr!='key':s.world.node_tree.nodes['Background'].inputs[1].default_value=0
    fin(out)
elif kind=='tile':
    b=bottle(k,c);b.rotation_euler[2]=math.radians(-8);m=mat('stone',Roughness=.8);n=m.node_tree;no=n.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.1;no.inputs['Detail'].default_value=9;no.inputs['Distortion'].default_value=1.6;rp=n.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].color=rgb(c['bg'],.8);rp.color_ramp.elements[0].position=.32;rp.color_ramp.elements[1].color=rgb(c['cap2'],.85);rp.color_ramp.elements[1].position=.72;co=n.nodes.new('ShaderNodeTexCoord');n.links.new(co.outputs['Object'],no.inputs['Vector']);n.links.new(no.outputs[0],rp.inputs[0]);n.links.new(rp.outputs[0],n.nodes['Principled BSDF'].inputs['Base Color']);bu=n.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.9;bu.inputs['Distance'].default_value=.35;n.links.new(no.outputs[0],bu.inputs['Height']);n.links.new(bu.outputs[0],n.nodes['Principled BSDF'].inputs['Normal'])
    bpy.ops.mesh.primitive_plane_add(size=40,location=(0,0,0));bpy.context.object.data.materials.append(m);bpy.ops.mesh.primitive_plane_add(size=40,location=(0,3.2,0),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(m)
    area('key',(-6,-5,9),(0,0,1.8),1.6,1.6,1500,'#fff0da');area('f',(6,-8,4),(0,0,1.8),5,5,260)
    camera((0,-18,5.0),(0,0,2.1),22,int(712*scale),int(1096*scale),(0,-1,1.6),.2);fin(out)
elif kind=='duo':
    s.world.node_tree.nodes['Background'].inputs[0].default_value=rgb('#eef2ee');s.world.node_tree.nodes['Background'].inputs[1].default_value=.55;s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.3
    b=bottle('sleep',C['sleep']);b.location=(-1.25,0,0);b.rotation_euler[2]=math.radians(4);d=bottle('bio',C['bio']);d.location=(1.25,.15,0);d.rotation_euler[2]=math.radians(-10)
    m=mat('sweep',Base_Color=rgb('#dfe8e3'),Roughness=.6);pr=[(-40,-12)]+[(-40+0,-12)]
    v=[];f=[];P=[(-20,0),(5,0)]+[(5+3*math.sin(a),3-3*math.cos(a)) for a in [math.pi/2*i/12 for i in range(1,13)]]+[(8,30)]
    for y,z in P: v+=[(-40,y,z),(40,y,z)]
    for i in range(len(P)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
    me=bpy.data.meshes.new('sw');me.from_pydata(v,[],f);[setattr(p,'use_smooth',True) for p in me.polygons];o=bpy.data.objects.new('sw',me);bpy.context.collection.objects.link(o);me.materials.append(m)
    area('key',(-7,-6,8),(0,0,1.6),4,4,900,'#fff8ee');area('r',(7,0,5),(0,0,1.8),2,6,260)
    camera((0,-19,3.4),(0,0,1.9),13.6,int(1328*scale),int(746*scale));fin(out)
elif kind=='macro':
    R=random.Random(5);one=k in C;dark=k=='dark' or one;s.world.node_tree.nodes['Background'].inputs[0].default_value=rgb('#8fb4b8' if not dark else c['bg'] if one else '#17474f');s.world.node_tree.nodes['Background'].inputs[1].default_value=.8 if not dark else .5
    ms=[q for q in (['sleep','sleep','sleep','liver','sleep','bio'] if not dark else [k if one else 'sleep'])];me=[capmesh(q,C[q]) for q in ms]
    if dark and not one:
        for m in bpy.data.materials:
            if m.name.startswith('lc_'): m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=rgb('#1d5560')
    pts=[]
    for i in range(900):
        p=Vector((R.uniform(-9,9),R.uniform(-2,9),R.uniform(-4.4,4.4)))
        # leave a soft opening in the middle so the frosted panel reads calm
        if not dark and math.hypot(p.x/6.2,p.z/2.5)<1 and p.y<4: continue
        if any((p-q).length<1.25 for q in pts): continue
        pts.append(p);o=bpy.data.objects.new('m',R.choice(me));bpy.context.collection.objects.link(o);o.scale=(108,)*3;o.location=p;o.rotation_euler=(R.uniform(0,6),R.uniform(0,6),R.uniform(0,6))
    area('k',(-6,-9,9),(0,2,0),5,5,1700 if not dark else 1600 if one else 900,'#fff4e2');area('b',(6,10,6),(0,2,0),6,6,900)
    camera((0,-15,0),(0,0,0),28,int(1920*scale),int(1010*scale),(0,0,0),.06);fin(out)

elif kind=='turn':
    s.render.film_transparent=True;s.cycles.film_transparent_glass=True;s.render.image_settings.color_mode='RGBA'
    s.world.node_tree.nodes['Background'].inputs[0].default_value=rgb('#dfe5e2');s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
    b=bottle(k,c);area('key',(-6,-7,6),(0,0,1.8),4,5,900,'#fff8ef');area('rim',(6,1,3.4),(0,0,1.9),1.2,6,380);area('rl',(-5.4,2.4,2.6),(0,0,1.9),.9,6,240);area('dk',(4,-9,4),(0,0,1.9),3,4,160)
    camera((0,-19,3.3),(0,0,1.845),12.6,int(480*scale),int(600*scale));N=15;b.rotation_mode='XYZ'
    for i in (range(2*N+1) if not fr else [int(x) for x in fr.split(',')]):
        q=f'{out}{i:03d}.png'
        if os.path.exists(q):continue
        b.rotation_euler=(0,0,math.radians(38*math.sin((i-N)*math.pi/(2*N))));fin(q)

elif kind=='turn360':
    s.render.film_transparent=True;s.cycles.film_transparent_glass=True;s.render.image_settings.color_mode='RGBA'
    s.world.node_tree.nodes['Background'].inputs[0].default_value=rgb('#dfe5e2');s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
    b=bottle(k,c);area('key',(-6,-7,6),(0,0,1.8),4,5,900,'#fff8ef');area('rim',(6,1,3.4),(0,0,1.9),1.2,6,380);area('rl',(-5.4,2.4,2.6),(0,0,1.9),.9,6,240);area('dk',(4,-9,4),(0,0,1.9),3,4,160)
    camera((0,-19,3.3),(0,0,1.845),12.6,int(480*scale),int(600*scale));N=72;b.rotation_mode='XYZ'
    for i in (range(N) if not fr else [int(x) for x in fr.split(',')]):
        q=f'{out}{i:03d}.png'
        if os.path.exists(q):continue
        b.rotation_euler=(0,0,-2*math.pi*i/N);fin(q)

elif kind=='float':
    s.render.film_transparent=True;s.cycles.film_transparent_glass=True;s.render.image_settings.color_mode='RGBA'
    s.world.node_tree.nodes['Background'].inputs[0].default_value=rgb('#eeeae4');s.world.node_tree.nodes['Background'].inputs[1].default_value=.6
    b=bottle(k,c);area('key',(-6,-7,6),(0,0,1.8),4,5,900,'#fff8ef');area('rim',(6,1,3.4),(0,0,1.9),1.2,6,380);area('rl',(-5.4,2.4,2.6),(0,0,1.9),.9,6,300,'#ffb489');area('dk',(4,-9,4),(0,0,1.9),3,4,160,'#cfe3e8')
    camera((0,-19,3.3),(0,0,1.845),13.4,int(1200*scale),int(1200*scale));b.rotation_mode='XYZ'
    e=bpy.data.objects.new('piv',None);bpy.context.collection.objects.link(e);e.location=(0,0,1.845);bpy.context.view_layer.update();b.parent=e;b.matrix_parent_inverse=e.matrix_world.inverted()
    b.rotation_euler=(0,0,math.radians(-4));e.rotation_euler=(math.radians(9),math.radians(15),0);fin(f'{out}.png')

elif kind=='stand':
    s.render.film_transparent=True;s.cycles.film_transparent_glass=True;s.render.image_settings.color_mode='RGBA'
    s.world.node_tree.nodes['Background'].inputs[0].default_value=rgb('#f3eee6');s.world.node_tree.nodes['Background'].inputs[1].default_value=.62
    b=bottle(k,c);area('key',(-6,-8,6),(0,0,1.8),4,5,860,'#fff8ef');area('rim',(6,1,3.4),(0,0,1.9),1.2,6,400);area('rl',(-5.4,2.4,2.6),(0,0,1.9),.9,6,300,'#ffc3a0');area('dk',(4,-9,4),(0,0,1.9),3,4,200,'#e3e6f5')
    camera((0,-19,2.6),(0,0,1.845),12.2,int(800*scale),int(1000*scale));b.rotation_mode='XYZ';b.rotation_euler=(0,0,math.radians(-3));fin(f'{out}.png')
