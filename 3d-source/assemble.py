# renders + official clips -> ~/site/assets and clips/manifest.json. Missing renders fall back to test frames.
import os,sys,json,subprocess,glob,shutil,math
os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np,PyOpenColorIO as oc
from PIL import Image
O='/root/work/b/out/';C='/root/work/cap/';A='/root/site/assets/';L='/root/look/';K=['sleep','bio','zero','mag','liver']
NAME=dict(sleep='s',bio='b')
cfg=oc.Config.CreateFromFile(glob.glob('/usr/local/lib/python3*/dist-packages/bpy/*/datafiles/colormanagement/config.ocio')[0])
def view(exposure=.35):
    t=oc.GroupTransform([oc.MatrixTransform.Scale([2**exposure]*3+[1])]) if hasattr(oc.MatrixTransform,'Scale') else None
    v=oc.LegacyViewingPipeline();d=oc.DisplayViewTransform(src='Linear Rec.709',display='sRGB',view='AgX');v.setDisplayViewTransform(d);v.setLooksOverrideEnabled(True);v.setLooksOverride('AgX - Medium High Contrast')
    return v.getProcessor(cfg).getDefaultCPUProcessor(),2**exposure
CPU,EX=view()
def exr(p):
    import OpenEXR
    c=OpenEXR.File(p).channels()
    if 'RGB' in c or 'RGBA' in c:return np.asarray((c.get('RGB') or c.get('RGBA')).pixels)[...,:3].astype(np.float32)
    k=[n for n in c if n.split('.')[-1]=='R'][0][:-1];return np.stack([np.asarray(c[k+q].pixels) for q in 'RGB'],2).astype(np.float32)
_t=oc.DisplayViewTransform(src='Linear Rec.709',display='sRGB',view='AgX')
FWD=cfg.getProcessor(_t,oc.TRANSFORM_DIR_FORWARD).getDefaultCPUProcessor();INV=cfg.getProcessor(_t,oc.TRANSFORM_DIR_INVERSE).getDefaultCPUProcessor()
def png(p):
    m=cv2.cvtColor(cv2.imread(p,cv2.IMREAD_UNCHANGED)[...,:3],cv2.COLOR_BGR2RGB).astype(np.float32)/65535;m=np.ascontiguousarray(m).copy();INV.applyRGB(m);return np.maximum(m,0)
def tone2(x):
    x=np.ascontiguousarray(x,dtype=np.float32).copy();FWD.applyRGB(x);return (np.clip(x,0,1)*255+.5).astype(np.uint8)
def tone(x):
    x=np.ascontiguousarray(x*EX,dtype=np.float32).copy();CPU.applyRGB(x);return (np.clip(x,0,1)*255+.5).astype(np.uint8)
def enc(path,w,h,fps,crf,alpha=False):
    return subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r',str(fps),'-i','-','-c:v','libx264','-crf',str(crf),'-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',path],stdin=subprocess.PIPE)
def save(im,name,q=86,size=None):
    im=im if isinstance(im,Image.Image) else Image.fromarray(im)
    if size:im=im.resize(size,Image.LANCZOS)
    im.save(A+name,quality=q,method=6)
def rgbimg(p):return Image.open(p).convert('RGB')
def lights(tag,groups,out,wfun,fps=24,sec=8,crf=23,poster=None,ext='exr'):
    if not all(os.path.exists(f'{O}{tag}_{g}.{ext}') for g in groups):return False
    rd,tone=(exr,globals()['tone']) if ext=='exr' else (png,tone2)
    E=[rd(f'{O}{tag}_{g}.{ext}') for g in groups];h,w=E[0].shape[:2];h2,w2=h//2*2,w//2*2;E=[e[:h2,:w2] for e in E]
    p0=tone(sum(e*k for e,k in zip(E,wfun(0))));save(p0,poster,88);n=fps*sec;p=enc(out,w2,h2,fps,crf)
    # tone-map in a half-rate cadence, blend between: light moves slowly
    keys=[tone(sum(e*k for e,k in zip(E,wfun(i/n)))) for i in range(0,n,4)]
    for i in range(n):
        a=keys[i//4];b=keys[(i//4+1)%len(keys)];f=(i%4)/4;p.stdin.write((a if f==0 else cv2.addWeighted(a,1-f,b,f,0)).tobytes())
    p.stdin.close();p.wait();return True
S=lambda t,ph=0:.5-.5*math.cos(2*math.pi*(t+ph))
def interp(frames,sub):
    out=[];fl=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    for a,b in zip(frames,frames[1:]):
        out.append(a);ga,gb=[cv2.cvtColor(x[...,:3],cv2.COLOR_RGB2GRAY) for x in(a,b)];F=fl.calc(ga,gb,None);B=fl.calc(gb,ga,None);h,w=ga.shape;X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
        for i in range(1,sub):
            t=i/sub;wa=cv2.remap(a,X-F[...,0]*t,Y-F[...,1]*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);wb=cv2.remap(b,X-B[...,0]*(1-t),Y-B[...,1]*(1-t),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);out.append(cv2.addWeighted(wa,1-t,wb,t,0))
    out.append(frames[-1]);return out
def main(only=None):
    man={};log=[]
    want=lambda x:only is None or x in only
    fb=lambda p,alt:p if os.path.exists(p) else alt
    if want('hero'):
        ok=lights('hd',['key','rim','back','wall'],A+'home-hero-d.mp4',lambda t:(1.02-.16*S(t),.75+.7*S(t,.2),.55+.9*S(t),.85+.3*S(t,.35)),poster='home-hero-d.webp',crf=22)
        if not ok:save(rgbimg(L+'h1.png'),'home-hero-d.webp');log.append('hero d')
        ok=lights('hm',['key','rim','back','wall'],A+'home-hero-m.mp4',lambda t:(1.02-.16*S(t),.75+.7*S(t,.2),.55+.9*S(t),.85+.3*S(t,.35)),poster='home-hero-m.webp',crf=23)
        if not ok:save(rgbimg(L+'h1m.png'),'home-hero-m.webp');log.append('hero m')
    if want('stills'):
        save(rgbimg(fb(O+'duo.png',L+'q_duo.png')),'duo.webp',88);save(rgbimg(fb(O+'macro.png',L+'q_macro.png')),'macro.webp',84);save(rgbimg(fb(O+'dark.png',L+'q_dark.png')),'dark.webp',84)
        for k in K:
            save(rgbimg(fb(O+f'tile_{k}.png',L+'q_tile.png')),f'tile-{k}.webp',86);save(rgbimg(fb(O+f'macro-{k}.png',fb(O+'dark.png',L+'q_dark.png'))),f'macro-{k}.webp',84)
            save(rgbimg(fb(O+f'post_{k}_000.png',L+'q_spin_000.png')),f'{k}-poster.webp',88)
    if want('caps'):
        for k in K:
            shutil.copy(C+k+'-c.mp4',A+k+'-capsule.mp4');shutil.copy(C+k+'-3.mp4',A+k+'-360.mp4')
            op=Image.open(C+k+'-open.png');op.crop((40,40,760,760)).save(A+k+'-open.webp',quality=90)
            Image.open(C+k+'-ajar.png').crop((200,40,600,760)).save(A+k+'-ajar.webp',quality=92)
            U='/mnt/user-data/uploads/'+dict(sleep='9bdea7e6',bio='0c1c38d7',liver='ed38ed50',mag='7f41e3f6',zero='fc9aa934')[k]+'-image.webp'
            f=Image.open(U);f.seek(0);f=f.convert('RGBA');f.crop((40,40,760,760)).save(A+k+'-cap0.webp',quality=90);f.crop((325,222,475,578)).save(A+k+'-cap.webp',quality=92)
        # science figure: official open BioStack capsule, large, on a pale ground
        op=Image.open(C+'bio-open.png');bg=Image.new('RGB',(1200,1200),'#e6ebe9');yy,xx=np.mgrid[0:1200,0:1200];g=np.exp(-(((xx-600)/420.)**2+((yy-560)/420.)**2))[...,None];b=np.asarray(bg)*1.+g*14;bg=Image.fromarray(np.clip(b,0,255).astype(np.uint8));o=op.crop((190,40,640,760));s=1150/o.height;o=o.resize((int(o.width*s),1150),Image.LANCZOS);bg.paste(o,(600-int((400-190)*s),30),o);save(bg,'science-fig.webp',90)
    if want('table'):
        for k in K:
            if not lights('tab_'+k,['key','side','wall'],A+k+'-table.mp4',lambda t:(1.04-.24*S(t),.6+.9*S(t),.8+.4*S(t,.3)),sec=6,crf=25,poster=k+'-table.webp',ext='png'):save(rgbimg(L+'q_table.png'),k+'-table.webp');log.append('table '+k)
    if want('spin'):
        for k in K:
            fs=sorted(glob.glob(f'{O}spin_{k}_*.png'))
            if len(fs)<21:log.append('spin '+k);continue
            fr=[np.asarray(rgbimg(f)) for f in fs];h,w=[v//2*2 for v in fr[0].shape[:2]];fr=interp([np.ascontiguousarray(f[:h,:w]) for f in fr],4);seq=fr+fr[-2:0:-1];p=enc(A+k+'-spin.mp4',w,h,30,20)
            for f in seq:p.stdin.write(f.tobytes())
            p.stdin.close();p.wait()
    if want('turn'):
        for k in K:
            fs=sorted(glob.glob(f'{O}turn_{k}_*.png'))
            if len(fs)<31:
                p=L+'q_turn_000.png';im=Image.open(p).convert('RGBA');im.save(A+k+'-cut.webp',quality=90);b=im.getbbox();t=im.crop(b);t.thumbnail((200,220));t.save(A+k+'-thumb.webp',quality=90);log.append('turn '+k);continue
            fr=[np.asarray(Image.open(f).convert('RGBA')) for f in fs];pm=[]
            for f in fr:
                a=f[...,3:].astype(np.uint16);g=f.copy();g[...,:3]=(f[...,:3]*a//255).astype(np.uint8);pm.append(g[:g.shape[0]//2*2,:g.shape[1]//2*2].copy())
            im=Image.fromarray(fr[15]);im.save(A+k+'-cut.webp',quality=91);t=im.crop(im.getbbox());t.thumbnail((200,240));t.save(A+k+'-thumb.webp',quality=92)
            it=interp(pm,3);mid=(len(it)-1)//2;seq=it[mid:]+it[-2:0:-1]+it[:mid];h,w=it[0].shape[:2];p=enc(A+k+'-turn.mp4',w,h*2,30,25)
            for f in seq:p.stdin.write(np.concatenate([f[...,:3],np.repeat((f[...,3:]*.9+12.75*(f[...,3:]>0)).astype(np.uint8),3,2)],0).tobytes())
            p.stdin.close();p.wait()
    for f in sorted(os.listdir(A)):
        if f.endswith('.mp4'):man[f[:-4]]={'url':'assets/'+f,'type':'alpha' if f.split('-')[1][:4] in('caps','turn') else 'opaque','source':'client animation' if 'capsule' in f or '360' in f else '3D render of the client jar model'}
    os.makedirs('/root/site/clips',exist_ok=True);json.dump(man,open('/root/site/clips/manifest.json','w'),indent=1);print('fallbacks:',log,'clips',len(man))
main(sys.argv[1].split(',') if len(sys.argv)>1 else None)
