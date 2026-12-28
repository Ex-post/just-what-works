import bpy,math,sys,json,random,os
from mathutils import Vector,Quaternion
import numpy as np
SRC='/root/src/JustWhatWorks-frontend/3d-source'
C=dict(bio=dict(cap='#e2561c',cap2='#e2561c',bg='#4a1d0c',tb='#5a2410'),sleep=dict(cap='#2d747b',cap2='#2d747b',bg='#123d46',tb='#17474f'),zero=dict(cap='#3247a6',cap2='#3247a6',bg='#151f47',tb='#1a2755'),liver=dict(cap='#3b8259',cap2='#3b8259',bg='#123f2c',tb='#174a35'),mag=dict(cap='#7273b4',cap2='#7273b4',bg='#29254c',tb='#302b58'))
def rgb(h,m=1):
    h=h.lstrip('#');f=lambda c:((c+.055)/1.055)**2.4 if c>.04045 else c/12.92
    return tuple(f(int(h[i:i+2],16)/255)*m for i in(0,2,4))+(1,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def glass(name,ior=1.47,col=(1,1,1,1),r=0,shadow=.9):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');g=t.nodes.new('ShaderNodeBsdfGlass');g.inputs['IOR'].default_value=ior;g.inputs['Color'].default_value=col;g.inputs['Roughness'].default_value=r
    tr=t.nodes.new('ShaderNodeBsdfTransparent');tr.inputs['Color'].default_value=(shadow,)*3+(1,);lp=t.nodes.new('ShaderNodeLightPath');mx=t.nodes.new('ShaderNodeMixShader');mm=t.nodes.new('ShaderNodeMath');mm.operation='MAXIMUM'
    t.links.new(lp.outputs['Is Shadow Ray'],mm.inputs[0]);t.links.new(lp.outputs['Is Diffuse Ray'],mm.inputs[1]);t.links.new(mm.outputs[0],mx.inputs[0]);t.links.new(g.outputs[0],mx.inputs[1]);t.links.new(tr.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],o.inputs[0]);return m
def lathe(name,prof,m,parent=None,seg=128,closed=False):
    q=[prof[0]]
    for a,b in zip(prof,prof[1:]):
        d=math.dist(a,b)
        if d>.06:
            e=min(.012,d*.2)/d
            q+=[(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t) for t in (e,1-e)]
        q.append(b)
    prof=q
    v=[];f=[];n=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in prof: v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(seg):
        j=(i+1)%seg
        for k in range(n if closed else n-1):
            l=(k+1)%n;f.append((i*n+k,j*n+k,j*n+l,i*n+l))
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.validate();me.update()
    import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(m);o.parent=parent;return o
def spline(P,n):
    P=[Vector(p) for p in P];out=[]
    for i in range(n):
        t=i/(n-1)*(len(P)-1);k=min(int(t),len(P)-2);u=t-k;a=P[max(k-1,0)];b=P[k];c=P[k+1];d=P[min(k+2,len(P)-1)]
        out.append(tuple(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3)))
    return out
def capsule_mesh(name,r,hl,m1,m2,seg=40):
    def half(rr,s,z0): return [(rr,z0)]+[(rr*math.cos(a),s*(hl+rr*math.sin(a))) for a in [math.pi/2*i/10 for i in range(11)]]
    a=half(r,-1,.02);b=half(r*1.045,1,0);v=[];f=[];mi=[]
    for pr,mm in((a,0),(b,1)):
        n=len(pr);base=len(v)
        for i in range(seg):
            t=2*math.pi*i/seg
            for q,z in pr:v.append((q*math.cos(t),q*math.sin(t),z))
        for i in range(seg):
            j=(i+1)%seg
            for k in range(n-1):f.append((base+i*n+k,base+j*n+k,base+j*n+k+1,base+i*n+k+1));mi.append(mm)
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.materials.append(m1);me.materials.append(m2)
    import bmesh
    for p,q in zip(me.polygons,mi):p.material_index=q;p.use_smooth=True
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();return me
def pack(n=165):
    fn='/root/work/b/pack.npy'
    if os.path.exists(fn): return np.load(fn)
    R=np.random.default_rng(7);ra,hl,RB=.135,.14,.86;a=R.random(n)*6.28;q=np.sqrt(R.random(n))*.6
    P=np.stack([np.cos(a)*q,-1.5+np.arange(n)/n*2.9,np.sin(a)*q],1);D=np.stack([R.random(n)-.5,(R.random(n)-.5)*.6,R.random(n)-.5],1);D/=np.linalg.norm(D,axis=1)[:,None]
    iu=np.triu_indices(n,1)
    for it in range(420):
        P[:,1]-=.0035
        for s in(-1,0,1):
            for t in(-1,0,1):
                A,B=P+D*s*hl,P+D*t*hl;d=A[iu[0]]-B[iu[1]];l=np.linalg.norm(d,axis=1);k=(l<2*ra)&(l>1e-5);i,j=iu[0][k],iu[1][k];w=d[k]*((2*ra-l[k])/l[k]*.16)[:,None]
                np.add.at(P,i,w);np.add.at(P,j,-w);np.add.at(D,i,w*s*.9);np.add.at(D,j,-w*t*.9);D/=np.linalg.norm(D,axis=1)[:,None]
        for s in(-1,1):
            v=P+D*s*hl;qq=np.hypot(v[:,0],v[:,2]);m=np.where(v[:,1]>.75,np.maximum(.74,RB-(v[:,1]-.75)*.4),RB)-ra+.03;o=qq>m
            for c in(0,2):P[o,c]-=v[o,c]/qq[o]*(qq[o]-m[o])*.5
            lo=v[:,1]<-1.70+ra;P[lo,1]+=(-1.70+ra-v[lo,1])*.5
    out=np.concatenate([P,D],1);np.save(fn,out);return out
def capmats(c):
    k=dict(Roughness=.2,Coat_Weight=.6,Coat_Roughness=.06,Subsurface_Weight=.0,Transmission_Weight=.12,IOR=1.48)
    return mat('c1',Base_Color=rgb(c['cap']),**k),mat('c2',Base_Color=rgb(c['cap2']),**k)
S=35.0
def bottle(k,c):
    e=bpy.data.objects.new('bottle',None);bpy.context.collection.objects.link(e)
    bpy.ops.object.select_all(action='DESELECT');bpy.ops.import_scene.gltf(filepath=f'/root/new/jar_{k}.glb')
    cap=mat('cap_'+k,Base_Color=rgb(c['cap']),Roughness=.3,Coat_Weight=.4,Coat_Roughness=.12,Specular_IOR_Level=.45)
    met=mat('met',Base_Color=(.80,.81,.82,1),Metallic=1,Roughness=.24)
    for o in list(bpy.context.selected_objects):
        if o.type!='MESH':continue
        o.parent=e;n=o.data.materials[0].name
        if n.startswith('clear_glass'):o.data.materials[0]=glass('bg',1.45);globals()['_glass']=o
        elif n.startswith('brushed'):o.data.materials[0]=met
        elif 'capsule' in n:o.data.materials[0]=cap
        elif n.startswith('label'):
            me=o.data;vs=me.vertices;z=[v.co.z for v in vs];lo,hi=min(z),max(z)
            for u in list(me.uv_layers):me.uv_layers.remove(u)
            ul=me.uv_layers.new()
            for p in me.polygons:
                a=[math.atan2(vs[me.loops[l].vertex_index].co.x,-vs[me.loops[l].vertex_index].co.y)/(2*math.pi) for l in p.loop_indices]
                if max(a)-min(a)>.5:a=[t+1 if t<0 else t for t in a]
                for l,t in zip(p.loop_indices,a):ul.data[l].uv=(.498+t,(vs[me.loops[l].vertex_index].co.z-lo)/(hi-lo))
            m=mat('lab',Roughness=.5,Coat_Weight=.08,Coat_Roughness=.3);t=m.node_tree;im=t.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(f'/root/new/label_{k}.jpg');im.interpolation='Cubic';t.links.new(im.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color']);me.materials[0]=m
    e.scale=(S,S,S);return e
_cm={}
def capmesh(k,c):
    if k in _cm:return _cm[k]
    old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'/root/new/jar_{k}.glb');new=[o for o in bpy.data.objects if o not in old]
    me=[o for o in new if o.type=='MESH' and 'capsule' in o.data.materials[0].name][0].data.copy();me.materials[0]=mat('lc_'+k,Base_Color=rgb(c['cap']),Roughness=.3,Coat_Weight=.4,Coat_Roughness=.12)
    for o in new:bpy.data.objects.remove(o)
    _cm[k]=me;return me
def put(c,x,y,rot,k=None):
    k=k or [q for q in C if C[q] is c][0];me=capmesh(k,c);o=bpy.data.objects.new('loose',me);bpy.context.collection.objects.link(o);o.scale=(S,)*3;o.location=(x,y,.0039*S);o.rotation_euler=(math.pi/2,0,rot+math.pi/2) if CAPAX=='z' else (0,0,rot);return o
CAPAX='z'
def tumbler(x,y,h=3.5,R=1.35):
    e=bpy.data.objects.new('tum',None);bpy.context.collection.objects.link(e);e.location=(x,y,0);b=R*.93
    out=[(0,.03),(b*.7,.02)]+spline([(b*.88,0),(b*.97,.05),(b,.17)],8)+[(R,h-.05),(R-.02,h-.005),(R-.06,h),(R-.10,h-.03)];w=.12;iz=.42
    inn=[(b-w+.015,iz+.22)]+spline([(b-w,iz+.2),(b-w-.06,iz+.05),(b-w-.25,iz)],8)+[(0,iz-.03)]
    lathe('tg',out+inn,glass('tgm',1.5),e,160);lv=h*.66;rw=lambda z:(b-w)+(R-.10-(b-w))*(z-iz)/(h-iz)
    wp=[(0,iz-.02),(b-w-.25,iz+.008),(b-w-.055,iz+.058),(b-w+.004,iz+.2),(rw(lv)+.006,lv),(rw(lv)-.02,lv-.025),(rw(lv)-.07,lv-.04),(0,lv-.04)]
    lathe('wat',wp,glass('wm',1.333,(.97,1,1,1)),e,160);return e
def area(n,loc,tgt,sx,sy,pw,col='#ffffff'):
    l=bpy.data.lights.new(n,'AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=pw;l.color=rgb(col)[:3];o=bpy.data.objects.new(n,l);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def camera(loc,tgt,fovy,w,h,focus=None,f=2.8,shift=(0,0)):
    s=bpy.context.scene;cd=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',cd);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();cd.sensor_fit='VERTICAL';cd.angle_y=math.radians(fovy);cd.shift_x,cd.shift_y=shift
    if focus:cd.dof.use_dof=True;cd.dof.focus_distance=(Vector(focus)-Vector(loc)).length;cd.dof.aperture_fstop=f
    s.camera=o;s.render.resolution_x=w;s.render.resolution_y=h;return o
def setup(spp,world='#000000',ws=1,thr=.02):
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=thr;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=14;c.transmission_bounces=12;c.glossy_bounces=5;c.diffuse_bounces=3;c.transparent_max_bounces=16;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=6;c.blur_glossy=.6
    s.render.use_persistent_data=True
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=rgb(world);w.node_tree.nodes['Background'].inputs[1].default_value=ws
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';return s
def render(path,fmt='PNG'):
    s=bpy.context.scene;s.render.image_settings.file_format=fmt;s.render.image_settings.color_depth='16' if fmt=='PNG' else '32' if fmt=='OPEN_EXR' else '8';s.render.filepath=path;bpy.ops.render.render(write_still=True)
