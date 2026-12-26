# step 4: cut out and flatten each dish, and pack them into 3d/thumbs.webp, 3d/relief.webp and 3d/dishes.json
import os,pathlib
SITE=pathlib.Path(__file__).resolve().parents[3];W=SITE/'.github/source/build/dish3d';(W/'depth').mkdir(parents=True,exist_ok=True);os.chdir(W)
import cv2,json,numpy as np,pathlib,colorsys
from multiprocessing import Pool
from PIL import Image
P=SITE/'photos';O=SITE/'3d';O.mkdir(exist_ok=True)
E=json.load(open('dish.json'));T=160;D=128
def ok(k,v): return bool(v) and v[1]>.89 and v[2]>.86 and v[3]>.07 and max(v[6],v[7])/min(v[6],v[7])<1.75 and not k.startswith(('smoothie','breakfast-muffin','breakfast-bites'))
def warp(im,x,y,M,n,s):
    g=(np.arange(n)+.5)/n*2-1;u,v=np.meshgrid(g*s,g*s)
    return cv2.remap(im,(x+M[0]*u+M[1]*v).astype(np.float32),(y+M[1]*u+M[2]*v).astype(np.float32),cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def work(k):
    v=E[k];im=cv2.imread(str(P/(k+'.jpg')));d=cv2.resize(cv2.imread(f'depth/{k}.png',0),(600,400),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
    cut=ok(k,v)
    if cut:
        x,y,a,b,t=v[4:9];a*=.985;b*=.985;t=np.radians(t);R=np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]]);m=R@np.diag([a/2,b/2])@R.T
    else: x,y,m=300.,200.,np.diag([178.,178.])
    M=[float(m[0,0]),float(m[0,1]),float(m[1,1])]
    sm=cv2.GaussianBlur(im,(0,0),.7*M[0]*2/T/2) if M[0]*2/T>1.2 else im
    th=warp(sm,x,y,M,T,1.0)
    h=warp(cv2.GaussianBlur(d,(0,0),1.2),x,y,M,D,1.0)
    g=(np.arange(D)+.5)/D*2-1;u,w=np.meshgrid(g,g);r=np.hypot(u,w)
    ring=((r>.86)&(r<.97)) if cut else (r<.97)
    A=np.c_[u[ring],w[ring],np.ones(ring.sum())];z=h[ring];co=np.linalg.lstsq(A,z,rcond=None)[0]
    if cut:
        for _ in range(3):
            q=np.abs(A@co-z);kk=q<max(.02,np.quantile(q,.7));co=np.linalg.lstsq(A[kk],z[kk],rcond=None)[0]
    h=h-(co[0]*u+co[1]*w+co[2])
    ins=r<.96
    if not cut: h=h-np.percentile(h[ins],8)
    amp=max(.08,np.percentile(np.abs(h[ins]),98));h=np.clip(h/amp,-1,1)
    deep=float(h[r<.5].mean())
    H=np.clip(128+h*127,0,255).astype(np.uint8)
    uu=(np.arange(T)+.5)/T*2-1;a1,b1=np.meshgrid(uu,uu);rt=np.hypot(a1,b1)
    rim=np.median(th[(rt>.93)&(rt<.985)],0)[::-1] if cut else np.array([244,242,238])
    px=th[rt<.72][:,::-1]/255.;hs=np.array([colorsys.rgb_to_hsv(*p) for p in px[::9]])
    wt=hs[:,1]**1.5*hs[:,2];bins=np.bincount((hs[:,0]*24).astype(int)%24,wt,24);bins=bins+.5*np.roll(bins,1)+.5*np.roll(bins,-1);bh=bins.argmax()
    near=np.minimum(abs(hs[:,0]*24-bh-.5),24-abs(hs[:,0]*24-bh-.5))<1.5
    hue=float(np.average(hs[near,0],weights=wt[near]+1e-6)) if near.any() else .1;sat=float(np.average(hs[:,1],weights=hs[:,2]+1e-6))
    return k,th,H,[round(x,1),round(y,1)]+[round(q,1) for q in M]+[int(cut),'%02x%02x%02x'%tuple(int(c) for c in rim),round(hue*360),round(sat,2),round(deep,2)]
if __name__=='__main__':
    ks=sorted(f.stem for f in P.glob('*.jpg'))
    with Pool(4) as p: rs=p.map(work,ks,8)
    N=25;tA=np.zeros((N*T,N*T,3),np.uint8);dA=np.full((N*D,N*D),128,np.uint8);J={}
    for i,(k,th,H,j) in enumerate(rs):
        r,c=divmod(i,N);tA[r*T:r*T+T,c*T:c*T+T]=th;dA[r*D:r*D+D,c*D:c*D+D]=H;J[k]=j
    Image.fromarray(tA[:,:,::-1]).save(O/'thumbs.webp',quality=74,method=4)
    Image.fromarray(dA).save(O/'relief.webp',quality=70,method=4)
    json.dump(J,open(O/'dishes.json','w'),separators=(',',':'))
    print(sum(j[5] for j in J.values()),len(J))
