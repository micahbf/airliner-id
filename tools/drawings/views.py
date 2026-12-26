import sys,pickle,os,numpy as np,cv2
n=sys.argv[1]; out=pickle.load(open(f'work/pl/{n}.pkl','rb'))
A=np.vstack([p for _,_,p in out]); lo=np.percentile(A,.2,0); hi=np.percentile(A,99.8,0); ext=max(hi-lo)
# drop long straight strokes (dimension, ground, frame lines)
def longline(p):
    v=p[-1]-p[0]; L=np.hypot(*v); return len(p)<=2 and L>.09*ext
keep=[(l,t,p) for l,t,p in out if not longline(p) and (p>=lo-.1*ext).all() and (p<=hi+.1*ext).all()]
s=2400/ext; o=lo-.05*ext; sz=int(1.15*2400)+60
im=np.zeros((sz,sz),np.uint8)
for _,_,p in keep: cv2.polylines(im,[np.int32((p-o)*s)],False,255,1)
k=cv2.dilate(im,np.ones((9,9),np.uint8)); N,lab,st,_=cv2.connectedComponentsWithStats(k)
big=[i for i in range(1,N) if max(st[i][2],st[i][3])>350]
big=sorted(big,key=lambda i:-st[i][2]*st[i][3])[:4]; res=[]
for b in big:
    m=[(l,t,p) for l,t,p in keep if lab[tuple(np.clip(np.int32((p[len(p)//2]-o)*s)[::-1],0,sz-1))]==b or lab[tuple(np.clip(np.int32((p[0]-o)*s)[::-1],0,sz-1))]==b]
    if len(m)<8: continue
    B=np.vstack([p for _,_,p in m]); l,h=B.min(0),B.max(0); w=h-l
    res.append(m); i=len(res)-1; q=1100/max(w); g=np.full((int(w[1]*q)+20,int(w[0]*q)+20,3),255,np.uint8)
    for _,_,p in m: cv2.polylines(g,[np.int32(((p-l)*q*[1,-1]+[8,g.shape[0]-10])*16)],False,(60,30,0),1,cv2.LINE_AA,4)
    cv2.imwrite(f'work/views/{n}.{i}.png',g); print(n,i,len(m),'w/h %.2f'%(w[0]/w[1]),np.round(w,2),sorted({a for a,_,_ in m})[:8])
pickle.dump(res,open(f'work/views/{n}.pkl','wb'))
