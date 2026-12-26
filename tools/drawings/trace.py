# scanned line art -> centreline polylines (same pickle format). args: name image x0 y0 x1 y1 (fractions) [upscale]
import sys,cv2,numpy as np,pickle
from skimage.morphology import skeletonize
n,f=sys.argv[1:3]; a,b,c,d=map(float,sys.argv[3:7]); up=float(sys.argv[7]) if len(sys.argv)>7 else 1
im=cv2.imread(f,0); H,W=im.shape; im=im[int(b*H):int(d*H),int(a*W):int(c*W)]
if up!=1: im=cv2.GaussianBlur(cv2.resize(im,None,fx=up,fy=up,interpolation=cv2.INTER_CUBIC),(0,0),up*.35)
sk=skeletonize(im<150); ys,xs=np.nonzero(sk); S=set(zip(xs.tolist(),ys.tolist()))
nb=lambda p:[(p[0]+i,p[1]+j) for i in(-1,0,1) for j in(-1,0,1) if (i or j) and (p[0]+i,p[1]+j) in S]
deg={p:len(nb(p)) for p in S}; seen=set(); out=[]
def walk(p,q):
    L=[p,q]; seen.add(frozenset((p,q)))
    while deg[L[-1]]==2 or (deg[L[-1]]>2 and len(L)<3):
        c=[r for r in nb(L[-1]) if frozenset((L[-1],r)) not in seen and r!=L[-2]]
        if not c: break
        r=min(c,key=lambda r:abs((r[0]-L[-1][0])-(L[-1][0]-L[-2][0]))+abs((r[1]-L[-1][1])-(L[-1][1]-L[-2][1]))); seen.add(frozenset((L[-1],r))); L.append(r)
        if r==L[0]: break
    return L
for p in [p for p in S if deg[p]!=2]+list(S):
    for q in nb(p):
        if frozenset((p,q)) not in seen: out.append(walk(p,q))
from scipy.ndimage import gaussian_filter1d
res=[]
for L in out:
    if len(L)<3: continue
    q=np.array(L,float)*[1,-1]
    if len(q)>8:
        cl=np.hypot(*(q[0]-q[-1]))<2; s=gaussian_filter1d(q,2.2 if up==1 else up*1.1,axis=0,mode='wrap' if cl else 'nearest')
        if not cl: s[0],s[-1]=q[0],q[-1]
        q=s
    res.append(('','T',q))
pickle.dump(res,open(f'work/pl/{n}.pkl','wb')); A=np.vstack([r[2] for r in res]); print(n,len(res),A.min(0).round(),A.max(0).round(),im.shape)
im2=np.full((*im.shape,3),255,np.uint8)
for _,_,q in res: cv2.polylines(im2,[np.int32(q*[1,-1])],False,(120,40,0),1)
cv2.imwrite(f'work/tr_{n}.png',im2)
