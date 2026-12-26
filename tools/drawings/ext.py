import sys,pickle,json,numpy as np,cv2
sys.path.insert(0,'py'); from conf import *; from fix import FIX
from scipy.ndimage import gaussian_filter1d
K=60; O=60
def rdp(p,e):
    if len(p)<3: return p
    a,b=p[0],p[-1]; d=b-a; n=np.hypot(*d); q=p-a
    h=np.abs(d[0]*q[:,1]-d[1]*q[:,0])/n if n>1e-9 else np.hypot(*q.T); i=int(h.argmax())
    return np.vstack([a,b]) if h[i]<=e else np.vstack([rdp(p[:i+1],e)[:-1],rdp(p[i:],e)])
plen=lambda p: np.hypot(*np.diff(p,axis=0).T).sum()
def load(t):
    s=S[t]; Pn=PROF[t]; L=Pn['len']; allp=[o for o in pickle.load(open(f'work/pl/{s[0]}.pkl','rb')) if 'd' not in o[0] or not o[0].startswith('w')]; F=FIX.get(t,{})
    if s[1]=='all' and 'box' not in F: B=np.vstack([p for _,_,p in allp]); (x0,y0),(x1,y1)=B.min(0),B.max(0)
    elif 'box' in F or s[1]=='box': x0,y0,x1,y1=F.get('box') or s[2]
    else:
        m=pickle.load(open(f'work/views/{s[0]}.pkl','rb')); B=np.vstack([p for _,_,p in m[s[2] if s[1]=='tail' else s[1]][1]]); (x0,y0),(x1,y1)=B.min(0),B.max(0)
        if s[1]=='tail': x0=x1-L*s[3]; y0-=.6*s[3]; y1+=.6*s[3]
    if t in('a320neo','a321neo'): allp=[o for o in allp if o[0]!='w0.00']
    e=(x1-x0)*F.get('e',.003)
    v=[p for _,_,p in allp if (p[:,0]>=x0-e).all() and (p[:,0]<=x1+e).all() and (p[:,1]>=y0-e).all() and (p[:,1]<=y1+e).all()]
    if 'lay' in F: v=[p for l,_,p in allp if l in F['lay'] and (p[:,0]>=x0-e).all() and (p[:,0]<=x1+e).all() and (p[:,1]>=y0-e).all() and (p[:,1]<=y1+e).all()]
    k=L/(x1-x0)
    if 'box' in F:
        v=[p for l,_,p in allp if 'lay' not in F or l in F['lay']]; m=(x1-x0)*.004; Q=1e5
        bb=[(-Q,-Q,x0-m,Q),(x1+m,-Q,Q,Q),(-Q,-Q,Q,y0-m),(-Q,y1+m,Q,Q)]; F=dict(F,cut=F.get('cut',[])+[[(a,b),(c,b),(c,d),(a,d)] for a,b,c,d in bb])
    if 'hy' in F or 'vx' in F:
        n=[]
        for p in v:
            d=np.abs(p[-1]-p[0]); ln=np.hypot(*d)
            if ln*k>.5 and len(rdp(p,.12 if not F.get('noc') else 2.5))==2:
                if d[1]<.04*ln and any(abs(p[:,1].mean()-y)<=t for y,t in F.get('hy',[])): continue
                if d[0]<.04*ln and any(abs(p[:,0].mean()-x)<=t for x,t in F.get('vx',[])): continue
            n.append(p)
        v=n
    if 'cut' in F:
        from shapely.geometry import Polygon,LineString; from shapely.ops import unary_union
        U=unary_union([Polygon(q) for q in F['cut']]); n=[]
        for p in v:
            if len(p)<2: continue
            g=LineString(p).difference(U)
            for h in (getattr(g,'geoms',[g])):
                if not h.is_empty and h.geom_type=='LineString': n.append(np.array(h.coords))
        v=n
    if 'bcs' in F: F=dict(F,bc=tuple((b-y0)*k for b in F['bcs']))
    if 'wh' in F: F=dict(F,W=[((x-x0)*k,r) for x,r in F['wh']],GY=(F['gy']-y0)*k,PR=((F['prop'][0]-x0)*k,(F['prop'][1]-y0)*k,F['prop'][2]) if 'prop' in F else None)
    return [(p-[x0,y0])*k for p in v],L,Pn,F
def px(p): return np.asarray(p)*K+O
def ras(ls,W,H,th=2):
    im=np.zeros((H,W),np.uint8)
    for p in ls: cv2.polylines(im,[np.int32(np.round(px(p)*16))],False,255,th,cv2.LINE_8,4)
    return im
def circ(p):
    if len(p)<5: return None
    A=np.c_[2*p,np.ones(len(p))]; s,_,_,_=np.linalg.lstsq(A,(p**2).sum(1),rcond=None); c=s[:2]; r2=s[2]+c@c
    if r2<=0: return None
    r=np.sqrt(r2); d=np.hypot(*(p-c).T)
    if abs(d-r).max()>.06*r+.01 or not .16<r<.8: return None
    a=np.unique(np.int32((np.degrees(np.arctan2(*(p-c).T[::-1]))+180)//30)); return (c[0],c[1],r) if len(a)>=7 else None
def run(t,pas=0,tf=(0.,1.)):
    v,L,Pn,F=load(t); D=Pn['dia']; v=[(p-[tf[0],0])*tf[1] for p in v]; W=int(L*K)+2*O; H=int(max(p[:,1].max() for p in v)*K)+2*O
    straight=lambda p: len(rdp(p,.02))==2
    for (a,b,c_,d) in F.get('drop0',[]): v=[p for p in v if not((p[:,0]>=a).all() and (p[:,0]<=c_).all() and (p[:,1]>=b).all() and (p[:,1]<=d).all())]
    if isinstance(F.get('bc'),tuple): belly,crown=F['bc']
    else:
        im=ras(v,W,H); c=im[:,int(.18*L*K)+O:int(.32*L*K)+O]>0; r=c.mean(1); r=np.maximum.reduce([np.roll(r,i) for i in(-1,0,1)]); best=(0,0,0)
        for y in range(30,H-10):
            for d in range(int(.94*D*K),int(1.24*D*K)):
                if y+d<H and min(r[y],r[y+d])>best[0]: best=(min(r[y],r[y+d]),y,y+d)
        belly,crown=[(b-O)/K for b in best[1:]]
    def dim(p):
        n=np.hypot(*(p[-1]-p[0]))
        if n<.8 or len(rdp(p,.004))>2: return False
        hz=abs(p[-1][1]-p[0][1])<.012*n; vt=abs(p[-1][0]-p[0][0])<.004*n; m=p.mean(0); hi=max(p[0][1],p[-1][1]); lo=min(p[0][1],p[-1][1])
        return (hz and ((m[1]<belly-.5 and n>2.4) or m[1]<belly-1.7 or (m[1]>crown+.35 and m[0]<.72*L) or (n>4.5 and m[1]>crown+.35 and S[t][0].startswith('pdf')))) or (vt and (lo<belly-2.3 or (lo<belly-.1 and hi>crown+.1) or (hi>crown+.6 and (m[0]<.72*L or (n>1.8 and S[t][0].startswith('pdf'))))))
    if 'box' not in F: v=[p for p in v if not dim(p)]
    for (a,b,c_,d) in F.get('drop',[]): v=[p for p in v if not((p[:,0]>=a).all() and (p[:,0]<=c_).all() and (p[:,1]>=belly+b).all() and (p[:,1]<=belly+d).all())]
    v+=[np.array(q,float)+[0,belly] for q in F.get('add',[])]
    v=join([p for p in v if plen(p)>.01])
    # wheels -> clean circles
    wh=[]
    for p in v:
        c=circ(p)
        if c and c[1]<belly+.1 and c[0]<.7*L: wh.append(c)
    wh=sorted(wh,key=lambda c:-c[2]); W2=[]
    for c in wh:
        if not any(np.hypot(c[0]-d[0],c[1]-d[1])<.35*d[2]+.12 for d in W2): W2.append(c)
    nose=[c for c in W2 if c[0]<.25*L]; main=[c for c in W2 if c[0]>.3*L]
    if main: mr=np.median([c[2] for c in main]); main=[c for c in main if c[2]>.7*mr]
    if nose: nose=[max(nose,key=lambda c:c[2])]
    if 'nose' in F: nose=[(F['nose'][0],belly+F['nose'][1],F['nose'][2])]
    if 'main' in F: main=[(x,belly+F['main'][1],F['main'][2]) for x in F['main'][0]]
    gz=(min(c[1]-c[2] for c in main) if main else belly-1.5)
    if 'gb' in F: gz=belly-F['gb']
    if 'nx' in F: nose=[(F['nx'][0],gz+F['nx'][1],F['nx'][1])]
    if 'mx' in F: main=[(x,gz+F['mx'][1],F['mx'][1]) for x in F['mx'][0]]
    if 'W' in F:
        gz=F['GY']*tf[1]; w=[((x-tf[0])*tf[1],gz+r,r) for x,r in F['W']]; nose=w[:1]; main=w[1:]
    wheels=sorted(nose+main)
    def ingear(p):
        c=p.mean(0); return p[:,1].max()<belly+.12 and any(abs(c[0]-w[0])<w[2]+.45 for w in wheels) and p[:,1].min()<belly-.02 and plen(p)<9 and c[1]<belly-.05 and not (np.ptp(p[:,0])>1.6)
    def onwheel(p): return any((np.hypot(*(p-[w[0],w[1]]).T)<w[2]*1.12+.03).all() for w in wheels)
    v=[p for p in v if not onwheel(p) and not ingear(p) and not (p[:,1].max()<gz+.05)]
    im=ras(v,W,H)
    for k in F.get('close',(5,13,23,37)):
        cl=cv2.morphologyEx(im,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(k,k))); ff=cl.copy(); cv2.floodFill(ff,None,(0,0),128); sil=np.uint8(ff!=128)*255
        y0,y1=[int(px(q)) for q in(belly+.15,crown-.15)]; fr=(sil[y0:y1,int(.12*L*K)+O:int(.8*L*K)+O]>0).mean(0)
        if (fr>.97).mean()>.995: break
    a,b=F.get('band',(.2,.6)); sil[int(px(belly))+1:int(px(belly+.5*D)),int(a*L*K)+O:int(b*L*K)+O]=255
    sil=cv2.morphologyEx(sil,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(F.get('op',7),)*2))
    # shave gear struts: below-belly bits narrower than 0.9 m near the wheels
    hk=cv2.getStructuringElement(0,(int(1.1*K),1)); wide=cv2.morphologyEx(sil,cv2.MORPH_OPEN,hk)
    for w in wheels:
        a,b=int(px(w[0]-w[2]-1.1)),int(px(w[0]+w[2]+1.1)); yb=int(px(belly+.0)); sil[:yb,a:b]&=wide[:yb,a:b]
    N,lab,st,_=cv2.connectedComponentsWithStats(sil); b=1+int(st[1:,4].argmax()); body=np.uint8(lab==b)*255
    bx0,bx1=(st[b][0]-O)/K,(st[b][0]+st[b][2]-O)/K
    if pas<3 and (abs(bx0)>.03 or abs(bx1-L)>.03) and not F.get('noscale') and 'W' not in F and 'box' not in F: return run(t,pas+1,(tf[0]+bx0/tf[1],tf[1]*L/(bx1-bx0)))
    N,fl,st,ce=cv2.connectedComponentsWithStats(np.uint8((im==0)&(body>0)),connectivity=4)
    wins,doors,cargo,glass,eng=[],[],[],[],[]
    for i in range(1,N):
        x,y,w,h,a=st[i]; w_,h_=(w+2)/K,(h+2)/K; cx,cy=(ce[i]-O)/K; my=(y+h/2-O)/K; rect=a/(w*h); bot=(y-O)/K
        if a<12: continue
        if .13<w_<.5 and .2<h_<.62 and rect>.6 and cy>belly+.33*D and cx>(1.2 if t[:4]=='b747' else .075*L+.6) and cx<.9*L and cy<crown+2.6: wins.append((cx,my,w_,h_))
        elif .45<w_<1.4 and .75<h_<2.7 and w_/h_<.95 and cy>belly+.3*D and cx>2.2 and cx<.87*L and rect>.7: doors.append((cx,my,w_,h_))
        elif .5<w_<4.2 and .5<h_<3 and rect>.8 and cy<belly+.62*D and bot>belly+.04 and cx>.1*L and cx<.9*L: cargo.append((cx,my,w_,h_))
        elif cx<.13*L and cx>.8 and .035<a/K/K<1.1 and cy>belly+.45*D and cy<crown-.3 and w_<1.7 and h_<1.1: glass.append(i)
    ebox=F.get('eng'); em=np.zeros_like(body)
    for i in range(1,N):
        x,y,w,h,a=st[i]; x0,y0,x1,y1=(x-O)/K,(y-O)/K,(x+w-O)/K,(y+h-O)/K; A=a/K/K
        if ebox: ok=any(x0>=q[0]-.05 and x1<=q[2]+.05 and y0>=belly+q[1]-.05 and y1<=belly+q[3]+.05 for q in ebox)
        else: ok=Pn.get('eng','wing') in('wing','wing4','tri') and A>.7 and y0<belly+(1.1 if Pn.get('eng')=='wing4' else -.2) and 1.2<x1-x0<8 and .55*(Pn.get('engDia') or 2)<y1-y0<5.3 and .2*L<x0<.62*L and a/(w*h)>.8
        if ok: em[fl==i]=255
    want=2 if Pn.get('eng')=='wing4' else 1
    def nf(m): return cv2.connectedComponentsWithStats(m)[0]-1
    if Pn.get('eng') in('wing','wing4','tri') :
        def big(m):
            _,_,q,_=cv2.connectedComponentsWithStats(m); return sum(1 for z in q[1:] if z[2]>2*K and z[3]>.6*(Pn.get('engDia') or 2)*K)
        for kk in (7,11,17,25,33):
            if big(em)>=want: break
            c2=cv2.morphologyEx(im,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(kk,kk))); n3,f3,s3,_=cv2.connectedComponentsWithStats(np.uint8((c2==0)&(body>0)),connectivity=4); e3=np.zeros_like(em)
            for i in range(1,n3):
                x,y,w,h,a=s3[i]; x0,y0,x1,y1=(x-O)/K,(y-O)/K,(x+w-O)/K,(y+h-O)/K
                if a/K/K>.7 and y0<belly+(1.1 if want==2 else -.15) and 1.2<x1-x0<8 and .5*(Pn.get('engDia') or 2)<y1-y0<5.4 and .2*L<x0<.62*L and a/(w*h)>.76: e3[f3==i]=255
            if big(e3)>big(em): em=cv2.dilate(e3,np.ones((3,3),np.uint8))
    if not ebox and em.any():
        n2,l2,s2,_=cv2.connectedComponentsWithStats(em); 
        for j in range(1,n2):
            X,Y,w,h,_a=s2[j]
            for i in range(1,N):
                x,y,ww,hh,a=st[i]
                if x>=X+w-6 and x+ww<=X+w+2.6*K and y>=Y+.04*h and y+hh<=Y+h*.97 and x-X-w<1.0*K and a>30: em[fl==i]=255
    em=cv2.morphologyEx(em,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(7,7)))
    def cont(m,e=.012,sg=1.4,mina=.15):
        r=[]
        for c in cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0]:
            if cv2.contourArea(c)<mina*K*K: continue
            c=gaussian_filter1d(c[:,0].astype(float),sg,axis=0,mode='wrap'); o=(c-O)/K; j=int(o[:,0].argmin()); o=np.roll(o,-j,0); r.append(rdp(np.vstack([o,o[:1]]),e))
        return r
    out=max(cont(body,.011,1.6),key=len); eng=cont(cv2.dilate(em,np.ones((3,3),np.uint8))); gl=[]
    for i in glass: gl+=cont(cv2.dilate(np.uint8(fl==i)*255,np.ones((3,3),np.uint8)),.008,1.,.02)
    bx=[(c[0]-c[2]/2-.09,c[1]-c[3]/2-.09,c[0]+c[2]/2+.09,c[1]+c[3]/2+.09) for c in wins+doors+cargo]
    def inb(p): lo,hi=p.min(0),p.max(0); return any(lo[0]>=a and lo[1]>=b and hi[0]<=c and hi[1]<=d for a,b,c,d in bx)
    ebb=[(e.min(0)-.15,e.max(0)+.15) for e in eng]
    def clutter(p):
        lo,hi=p.min(0),p.max(0); w,h=hi-lo; c=p.mean(0)
        if any((lo>=a).all() and (hi<=b).all() for a,b in ebb): return False
        if hi[0]<.09*L and h>.45*D and w<.8: return True                                  # radome joint
        if straight(p) and lo[1]>belly+.05 and hi[1]<crown-.05 and .04*L<c[0]<.9*L and ((h<.012*w and w>.8) or (w<.012*h and h>.5)): return True   # floors, frames
        if c[1]<belly-.02 and hi[1]<belly+.02: return True
        return False
    ln=[p for p in v if not inb(p) and not clutter(p)]
    # fin: keep a single rudder hinge line
    fin=[p for p in ln if p[:,1].max()>crown+.55*D and p[:,0].mean()>.7*L]; ids=set(map(id,fin)); ln=[p for p in ln if id(p) not in ids]
    if fin and Pn.get('eng')!='tri' and not Pn.get('ttail'):
        fh=out[:,1].max()-crown; c=[p for p in fin if np.ptp(p[:,1])>.5*fh and straight(p)]
        if c: ln.append(min(c,key=lambda p:abs((out[:,0].max()-p[:,0].max())/fh-.18)))
    if Pn.get('ttail') or Pn.get('eng')=='tri': ln+=[p for p in fin if plen(p)>(.6)]
    er=cv2.erode(body,cv2.getStructuringElement(2,(9,9))); seen=np.zeros_like(body); keep=[]
    for p in sorted(ln,key=lambda p:-plen(p)):
        n=max(2,int(plen(p)*K)); d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; q=np.linspace(0,d[-1],n); sp=np.c_[np.interp(q,d,p[:,0]),np.interp(q,d,p[:,1])]
        ij=np.clip(np.int32(np.round(px(sp))),0,[W-1,H-1]); ok=(er[ij[:,1],ij[:,0]]>0)&(seen[ij[:,1],ij[:,0]]==0); i=0
        while i<n:
            if not ok[i]: i+=1; continue
            k=i
            while k<n and ok[k]: k+=1
            g=sp[i:k]
            if len(g)/K>(.12 if g[:,0].mean()<.1*L else .35): g=rdp(g,.009); keep.append(g); cv2.polylines(seen,[np.int32(np.round(px(g)))],False,255,7)
            i=k
    sh=np.array([0,-gz]); mv=lambda ps:[p+sh for p in ps]
    if F.get('PR'): R0=F['PR']
    R=dict(prop=(F['PR'][0],F['PR'][1]*tf[1]-gz,F['PR'][2]) if F.get('PR') else None,t=t,L=L,D=D,belly=belly-gz,crown=crown-gz,out=out+sh,lines=mv(keep),eng=mv(eng),glass=mv(gl),wins=[(a,b-gz,c,d) for a,b,c,d in wins],doors=[(a,b-gz,c,d) for a,b,c,d in doors],nose=[(c[0],c[2]) for c in nose],main=sorted((c[0],c[2]) for c in main))
    pickle.dump(R,open(f'work/ex/{t}.pkl','wb')); preview(R)
    pd=sorted(Pn.get('doors',[])+Pn.get('ow',[])); fd=sorted(set(round(float(d[0]),2) for d in doors))
    print(f"{t:10} e{Pn.get('est',0)} data {pd} draw {fd} | belly {R['belly']:.2f} wh {[round(float(c[0]),1) for c in nose]}{[round(float(c[0]),1) for c in main]} win {len(wins)} eng {len(eng)} gl {len(gl)} pts {len(out)}+{sum(map(len,keep))}")
def preview(R):
    L=R['L']; s=1500/(L+2); Hh=int((R['out'][:,1].max()+1)*s)+24; g=np.full((Hh,1500,3),(74,38,12),np.uint8); T=lambda p: np.int32(((np.asarray(p,float)+[1,.5])*s*[1,-1]+[0,Hh-4])*16)
    c4=lambda x,y:tuple(int(q)//16 for q in T([x,y]))
    for x in range(0,int(L)+2): cv2.line(g,c4(x,0),c4(x,22),(110,66,30) if x%5 else (150,95,50),1)
    for x in range(0,int(L)+2,5): cv2.putText(g,str(x),c4(x+.1,-.4),0,.4,(200,200,120),1)
    for y in range(0,int(R['out'][:,1].max())+1): cv2.line(g,c4(-1,y),c4(L+1,y),(110,66,30) if y%5 else (150,95,50),1)
    cv2.fillPoly(g,[T(R['out'])],(96,56,24),cv2.LINE_AA,4)
    for e in R['eng']: cv2.fillPoly(g,[T(e)],(30,80,190),cv2.LINE_AA,4)
    for e in R['glass']: cv2.fillPoly(g,[T(e)],(230,200,140),cv2.LINE_AA,4)
    for p in R['lines']: cv2.polylines(g,[T(p)],False,(235,190,120),1,cv2.LINE_AA,4)
    cv2.polylines(g,[T(R['out'])],True,(255,255,255),1,cv2.LINE_AA,4)
    for w in R['wins']: cv2.rectangle(g,c4(w[0]-w[2]/2,w[1]-w[3]/2),c4(w[0]+w[2]/2,w[1]+w[3]/2),(200,200,90),1)
    for w in R['doors']: cv2.rectangle(g,c4(w[0]-w[2]/2,w[1]-w[3]/2),c4(w[0]+w[2]/2,w[1]+w[3]/2),(40,120,255),1)
    for x,r in R['nose']+R['main']: cv2.circle(g,c4(x,r),int(r*s),(255,255,255),1,cv2.LINE_AA)
    cv2.putText(g,f"{R['t']} belly {R['belly']:.2f} crown {R['crown']:.2f}",(8,14),0,.45,(255,255,255),1,cv2.LINE_AA); cv2.imwrite(f"work/ex/{R['t']}.png",g)
def join(ls,tol=.012):
    from collections import defaultdict
    key=lambda q:(int(round(q[0]/tol)),int(round(q[1]/tol))); D=defaultdict(list)
    for i,p in enumerate(ls): D[key(p[0])].append(i); D[key(p[-1])].append(i)
    used=[0]*len(ls); out=[]
    def nxt(q,d):
        k=key(q); c=[]
        for a in(-1,0,1):
            for b in(-1,0,1):
                for i in D.get((k[0]+a,k[1]+b),[]):
                    if used[i]: continue
                    p=ls[i]
                    if np.hypot(*(p[0]-q))<=tol: r=p
                    elif np.hypot(*(p[-1]-q))<=tol: r=p[::-1]
                    else: continue
                    e=r[1]-r[0]; e=e/(np.hypot(*e)+1e-9); co=float(e@d)
                    if co>.5: c.append((co,i,r))
        return max(c,key=lambda z:z[0]) if c else None
    for i in sorted(range(len(ls)),key=lambda i:-len(ls[i])):
        if used[i]: continue
        used[i]=1; p=ls[i]
        for _ in range(2):
            while 1:
                d=p[-1]-p[-2]; d=d/(np.hypot(*d)+1e-9); r=nxt(p[-1],d)
                if not r: break
                used[r[1]]=1; p=np.vstack([p,r[2][1:]])
            p=p[::-1]
        out.append(p)
    return out
if __name__=='__main__':
    for t in sys.argv[1:]: run(t)
