# step 1: a depth map for each photo, from the Depth Anything V2 Small model (downloaded from Hugging Face)
import os,pathlib
SITE=pathlib.Path(__file__).resolve().parents[3];W=SITE/'.github/source/build/dish3d';(W/'depth').mkdir(parents=True,exist_ok=True);os.chdir(W)
import sys,time,pathlib,torch,numpy as np
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForDepthEstimation
out=pathlib.Path('depth');src=SITE/'photos'
n='depth-anything/Depth-Anything-V2-Small-hf'
p=AutoImageProcessor.from_pretrained(n);m=AutoModelForDepthEstimation.from_pretrained(n).eval()
torch.set_num_threads(4)
fs=sorted(src.glob('*.jpg'));t=time.time()
for i,f in enumerate(fs):
    o=out/(f.stem+'.png')
    if o.exists(): continue
    im=Image.open(f).convert('RGB')
    with torch.no_grad(): d=m(**p(images=im,return_tensors='pt')).predicted_depth[0].numpy()
    lo,hi=np.percentile(d,1),np.percentile(d,99.5)
    d=np.clip((d-lo)/(hi-lo+1e-6),0,1)
    Image.fromarray((d*255).astype('uint8')).resize((300,200),Image.LANCZOS).save(o)
    if i%50==0: print(i,round(time.time()-t),flush=True)
print('done',flush=True)
