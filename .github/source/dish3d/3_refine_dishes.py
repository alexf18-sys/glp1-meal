# step 3: try again, with the table's slope removed, where step 2 was unsure
import os,pathlib
SITE=pathlib.Path(__file__).resolve().parents[3];W=SITE/'.github/source/build/dish3d';(W/'depth').mkdir(parents=True,exist_ok=True);os.chdir(W)
import cv2,numpy as np,pathlib,json,sys
from scipy import ndimage as nd
from multiprocessing import Pool
P=SITE/'photos'
def ell(e,shape,g=0):
    m=np.zeros(shape,np.uint8);(x,y),(a,b),t=e;cv2.ellipse(m,((x,y),(max(1,a+g),max(1,b+g)),t),1,-1);return m
def level(f,gx):
    # slope of the table: tilt so the bottom edge is as low as the top
    H,W=f.shape;yy=np.linspace(0,1,H)[:,None]
    g=f-gx*yy
    lo,hi=np.percentile(g,2),np.percentile(g,99.5);return np.clip((g-lo)/(hi-lo),0,1).astype(np.float32)
def work(k):
    a=json.load(open('dish1.json'))[k]
    if a and a[1]>.93 and a[2]>.86 and a[3]>.07 and max(a[6],a[7])/min(a[6],a[7])<1.75: return k,a
    d=cv2.imread(f'depth/{k}.png',0);d=cv2.resize(d,(600,400),interpolation=cv2.INTER_CUBIC)
    f=d.astype(np.float32)/255;best=a
    for gx in (.15,.3,.45,.6):
        r=one(level(f,gx))
        if r and (best is None or r[0]>best[0]): best=r
    return k,best
def one(f):
    H,W=f.shape
    best=None
    big=np.pad(f,60)
    for t in np.linspace(.1,.7,16):
        m=(big>t)
        lab,n=nd.label(m)
        c=lab[60+100:60+300,60+180:60+420];ids=np.bincount(c.ravel(),minlength=n+1);ids[0]=0
        if ids.max()<6000: continue
        r=nd.binary_fill_holes(lab==ids.argmax())
        r=nd.binary_opening(r,iterations=6)
        lab2,n2=nd.label(r)
        if not n2: continue
        s=np.bincount(lab2.ravel());s[0]=0;r=(lab2==s.argmax()).astype(np.uint8)
        A=r.sum()
        if A<22000: continue
        cs,_=cv2.findContours(r,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
        cnt=max(cs,key=len)[:,0,:]
        # keep only contour points that are not on the photo border
        inn=(cnt[:,0]>63)&(cnt[:,0]<60+W-4)&(cnt[:,1]>63)&(cnt[:,1]<60+H-4)
        fr=inn.mean();pts=cnt[inn]
        if fr<.6 or len(pts)<200: continue
        # robust fit
        e=cv2.fitEllipseDirect(pts.astype(np.float32));
        for _ in range(4):
            (x,y),(a,b),th=e
            if min(a,b)<80: break
            c0,s0=np.cos(np.radians(th)),np.sin(np.radians(th));dx,dy=pts[:,0]-x,pts[:,1]-y
            u=(dx*c0+dy*s0)/(a/2);v=(-dx*s0+dy*c0)/(b/2);rr=np.hypot(u,v)
            ok=np.abs(rr-1)<max(.035,np.quantile(np.abs(rr-1),.75))
            if ok.sum()<120: break
            e=cv2.fitEllipseDirect(pts[ok].astype(np.float32))
        (x,y),(a,b),th=e
        if not np.isfinite([x,y,a,b]).all() or min(a,b)<150 or max(a,b)>760: continue
        em=ell(e,r.shape);
        vis=np.zeros_like(em);vis[60:60+H,60:60+W]=1
        iou=((em&r)>0).sum()/max(1,(((em|r)>0)&(vis>0)).sum())
        inside=(em&vis).sum()/em.sum()
        # edge contrast in depth just inside/outside
        i1=ell(e,r.shape,-14);o1=ell(e,r.shape,18)
        ring_o=(o1-ell(e,r.shape,6))*vis;ring_i=(ell(e,r.shape,-4)-i1)*vis
        if ring_o.sum()<50: continue
        con=big[ring_i>0].mean()-big[ring_o>0].mean()
        sc=iou*1.6+min(con,.35)*1.2+inside*1.2
        if best is None or sc>best[0]: best=(sc,iou,inside,con,x-60,y-60,a,b,th,float(t))
    return None if best is None else [round(float(v),3) for v in best]
if __name__=='__main__':
    ks=sorted(f.stem for f in P.glob('*.jpg'))
    with Pool(4) as p: r=dict(p.map(work,ks,8))
    json.dump(r,open('dish.json','w'))
    g=[k for k,v in r.items() if v and v[1]>.89 and v[2]>.86 and v[3]>.07 and max(v[6],v[7])/min(v[6],v[7])<1.75]
    print(len(r),'good',len(g))
