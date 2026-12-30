from PIL import Image
import numpy as np,glob,cv2
fs=[f for f in sorted(glob.glob('public/images/cards/Winter Soldier/*.webp')) if 'cover' not in f]
S=np.stack([np.array(Image.open(f).convert('RGB')) for f in fs]).astype(np.float32)
low=np.percentile(S,15,0).astype(np.float32)
h,w,_=low.shape
x0,x1,y0,y1=int(w*.18),int(w*.82),int(h*.64),int(h*.965)
g=cv2.cvtColor(low,cv2.COLOR_RGB2GRAY)[y0:y1,x0:x1]
g=cv2.medianBlur(g,5)
base=np.median(np.concatenate([g[:,:25].ravel(),g[:,-25:].ravel()]))
m=((g-base)>3.5).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(m)
big=1+np.argmax(st[1:,4]); m=(l==big).astype(np.uint8)
c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
cv2.drawContours(m,c,-1,1,-1)
full=np.zeros((h,w),np.float32); full[y0:y1,x0:x1]=m
alpha=cv2.GaussianBlur(full,(3,3),0.8)
inside=low[full>0]; outside=low[y0:y1,x0:x1][m==0]
delta=np.median(inside,0)-np.median(outside,0)
for f in glob.glob('public/images/cards-ua/Winter Soldier/*.webp'):
    u=np.array(Image.open(f).convert('RGB')).astype(np.float32)
    assert u.shape==low.shape,u.shape
    panel=np.median(u[int(h*.75):int(h*.9),int(w*.1):int(w*.9)].reshape(-1,3),0)
    flat=(np.abs(u-panel).max(2)<12).astype(np.float32)
    out=np.clip(u+delta*(alpha*flat)[...,None],0,255).astype(np.uint8)
    Image.fromarray(out).save(f,'WEBP',quality=92,method=6)
