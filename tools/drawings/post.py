import sys,pickle,glob,json,numpy as np
sys.path.insert(0,'py'); from conf import PROF; from ext import rdp,preview,plen; from hand import F1
from shapely.geometry import Polygon,LineString,box; from shapely.ops import unary_union
from shapely import affinity
from scipy.interpolate import splprep,splev
R={}
for f in glob.glob('work/ex/*.pkl'):
    r=pickle.load(open(f,'rb')); R[r['t']]=r
def spl(p,n=14):
    p=np.array(p,float)
    if len(p)<3: return p
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T)**.5)]; from scipy.interpolate import CubicSpline
    t,_=splprep(p.T,u=d,s=0,k=min(3,len(p)-1)); return np.array(splev(np.linspace(0,d[-1],n*(len(p)-1)+1),t)).T
def path(run): return np.vstack([spl(s[1:]) if s[0]=='S' else np.array(s[1:],float) for s in run])
for t,h in F1.items():
    a=np.radians(-h['tilt']); c=np.array([h['x0'],h['out'][0][1][1]]); M=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])
    rot=lambda p:(np.asarray(p,float)-c)@M.T
    by=rot([(h['main'][0][0],h['belly'][0])])[0][1]; T=lambda p:(lambda q:np.c_[q[:,0]/h['px'],(by-q[:,1])/h['px']+h['belly'][1]])(rot(np.atleast_2d(p)))
    out=T(path(h['out'])); L=h['L']; y,runs,pit=h['win']
    W=[]
    for a0,a1 in runs: W+=[(*T([(x,y)])[0],.27,.38) for x in np.arange(a0,a1+1,(a1-a0)/round((a1-a0)/pit))]
    R[t]=dict(prop=None,t=t,L=L,D=PROF.get(t,{}).get('dia',3.3),belly=h['belly'][1],crown=0,out=out,lines=[T(path(l)) for l in h['lines']],eng=[T(path(l)) for l in h['eng']],glass=[T(path(l)) for l in h['glass']],wins=W,doors=[(T([(x,y)])[0][0],0,.9,1.8) for x in h['doors']+h['ow']],nose=[(T([(h['nose'][0],0)])[0][0],h['nose'][1])],main=[(T([(x,0)])[0][0],r) for x,r in h['main']])
    R[t]['crown']=float(np.interp(.3*L,*np.array(sorted(map(tuple,out[(out[:,1]>h['belly'][1]+2)]))).T))
    print(t,'doors',[round(float(d[0]),2) for d in R[t]['doors']],'data',PROF.get(t,{}).get('doors'),PROF.get(t,{}).get('ow'),'len',round(float(np.ptp(out[:,0])),2),L,'wh',[round(float(x[0]),2) for x in R[t]['nose']+R[t]['main']])
nose=lambda dy:[('t',[(0,1.85+dy),(.12,2.02+dy),(.4,2.25+dy),(1.3,2.79+dy)],1.),('b',[(0,1.8+dy),(.12,1.62+dy),(.5,1.4+dy),(1.0,1.28+dy),(2.4,1.22+dy)],1.)]
ED={ # outline touch-ups in metres: replace top/bottom edge
'crj900':nose(0)+[('t',[(3.3,3.72),(3.9,3.93),(4.6,4.02),(5.6,4.07)],.8)],'crj1000':nose(-.1)+[('b',[(28.2,2.1),(28.9,2.24),(30.9,2.63)],1.)],
'a220-100':[('t',[(3.05,5.0),(3.6,5.24),(4.4,5.42),(5.6,5.51)],.8)],
'dash8-300':[('b',[(0,1.12),(.3,.94),(.9,.82),(2.1,.74),(5.3,.7),(12,.7),(15.6,.7),(17.4,.84),(19.1,1.1),(21.3,1.7),(24,2.5)],1.),('t',[(0,1.2),(.28,1.5),(1.08,1.98),(1.7,2.4),(2.16,2.82),(2.7,3.1),(3.3,3.23),(4.5,3.25),(7.6,3.27)],1.)],
'dash8-100':[('b',[(0,1.09),(.28,.84),(1,.68),(2.4,.61),(5,.6),(12.6,.6),(14.5,.78),(17.5,1.34),(19.6,1.93),(20.75,2.43)],1.),('t',[(0,1.16),(.28,1.44),(1.34,2.08),(2.3,2.64),(2.8,2.92),(3.45,3.1),(4.85,3.17)],1.)],
'c919':[('t',[(36.95,5.55),(38,5.27),(38.75,5.1),(38.9,4.85)],1.),('b',[(37.9,4.15),(38.6,4.45),(38.9,4.75)],1.),],
'e195':[('b',[(17.8,1.5),(18.6,1.42),(19.7,1.45)],1.)],
'a380':[('b',[(31.5,2.15),(34,2.13),(38,2.25)],1.)],
'crj700':nose(-.2)+[('t',[(3.6,3.76),(4.4,3.86),(6,3.9),(8,3.94)],.8),('t',[(13.6,4.05),(15.6,4.12)],.5)],
'atr42':[('t',[(6.3,3.47),(6.9,3.5),(7.5,3.6)],.9)],'atr72':[('t',[(8.3,3.54),(8.9,3.56),(9.5,3.68)],.9)],'q400':[('t',[(10.6,3.4),(11.3,3.43),(12,3.55)],.9)],
}
from clean import CLEAN,ED2,ENG2
def smooth(p):
    from scipy.interpolate import PchipInterpolator as I
    p=np.array(p,float); x=np.unique(np.r_[np.linspace(p[0,0],p[-1,0],int((p[-1,0]-p[0,0])*5)+6),p[:,0]]); return np.c_[x,I(*p.T)(x)]
def edit(t,es):
    P=Polygon(R[t]['out']).buffer(0)
    for k,p,h in es:
        c=smooth(p); s=1 if k=='t' else -1; a,b=c[0],c[-1]; at0=a[0]<.01
        cut=[*c,(b[0],b[1]+s*h),(a[0]-(1 if at0 else 0),a[1]+s*h)]+([(-1,a[1])] if at0 else [])
        add=[*c,(b[0],a[1])] if at0 else [*c,(b[0],(R[t]['belly']+R[t]['crown'])/2)] if t=='c919' and a[0]>36 and k=='b' else [*c,*[(x,y-s*.35) for x,y in c[::-1]]]
        P=P.difference(Polygon(cut).buffer(0)).union(Polygon(add).buffer(0)).buffer(.004)
        if P.geom_type!='Polygon': P=max(P.geoms,key=lambda g:g.area)
    R[t]['out']=np.array(P.simplify(.006).exterior.coords)
for k in('dash8-100','dash8-300','crj700','crj900','crj1000','e190','crj200'): ED.pop(k,None)
ED.pop('atr42');ED.pop('atr72'); ED.pop('e195'); ED.pop('q400')
for t,es in ED.items(): edit(t,es)
for t,es in ED2.items():
    if t!='crj700': edit(t,es)
for t,c in CLEAN.items():
    r=R[t]; r.update({k:c[k] for k in('L','D','belly','crown','nose','main','prop')}); r['out']=path(c['out']); r['doors']=[]
    for k in('lines','eng','glass'): r[k]=[path(q) for q in c[k]]
for t,e in ENG2.items(): R[t]['eng']=[path(q) for q in e]
E2=lambda dx,dy:[[(16.75+dx,3.7),(18.0+dx,3.78),(20.1+dx,3.45),(20.1+dx,1.08),(18.6+dx,.8),(16.95+dx,.85),(16.6+dx,1.1),(16.5+dx,2.4)],[(20.1+dx,3.2),(22.45+dx,2.96),(22.45+dx,1.85),(20.1+dx,1.35)]]
sc=lambda s,x0,y0,ps:[((x-x0)*s,(y0-y)*s) for x,y in ps]
ENG={'b757-200':E2(0,0),'b757-300':E2(4.15,0),
'b747-400+':[[(23.8,4.5),(25.5,4.6),(26.7,4.35),(26.7,1.5),(25.5,1.33),(23.95,1.42),(23.7,1.8),(23.65,3.2)],[(26.7,3.9),(29.6,3.5),(29.6,2.0),(26.7,1.7)]],
'b767-400':[[(21.95,4.05),(23.5,4.2),(25.75,3.95),(25.75,1.6),(23.6,1.5),(22.1,1.62),(21.85,2.0),(21.8,3.2)],[(25.75,3.7),(28.4,3.3),(28.4,2.3),(25.75,1.85)]],
'crj900':[[(25.8,4.7),(26.5,4.9),(27.4,4.87),(27.85,4.7),(27.85,3.4),(26.8,3.34),(25.8,3.45),(25.68,4.1)],[(27.85,4.55),(29.0,4.35),(29.0,3.75),(27.85,3.5)]],
'atr72':[[tuple(q) for q in spl(sc(.04576,714,197,[(903,126),(915,118),(945,113),(985,113),(1010,120),(1048,137),(1035,144),(1000,147),(940,147),(910,139),(903,126)]),5)]]}
for k,v in ENG.items():
    t=k.rstrip('+')
    if k.endswith('+') or not R[t]['eng']: R[t]['eng']=R[t]['eng']+[np.array(p+[p[0]],float) for p in v] 
PR={'atr42':(6.87,3.5,1.97),'atr72':(8.92,3.5,1.97),'q400':(11.45,3.35,2.06),'dash8-100':(6.37,2.88,1.98),'dash8-300':(8.1,2.95,1.98)}
PR={k:PR[k] for k in('atr42','atr72')}
for t,p in PR.items(): R[t]['prop']=p
R['atr42']['eng']=[np.c_[(np.asarray(q)[:,0]-8.92)*.93+6.87,np.asarray(q)[:,1]-.05] for q in R['atr72']['eng']]
# A220-300 = A220-100 + Airbus plan-view plugs (1.98 m ahead of the wing, 1.73 m behind)
import copy; r=copy.deepcopy(R['a220-100']); r['t']='a220-300'; r['L']=38.71
mv=lambda x:x+1.98*(x>8)+1.73*(x>22.3)
for k in('out',): r[k]=np.c_[mv(r[k][:,0]),r[k][:,1]]
for k in('lines','eng','glass'): r[k]=[np.c_[mv(q[:,0]),q[:,1]] for q in r[k]]
r['doors']=[(mv(d[0]),*d[1:]) for d in r['doors']]; r['main']=[(mv(x),w) for x,w in r['main']]; R['a220-300']=r
# siblings built from one good sheet by moving the fuselage plugs: (from, new length, forward cut start/size, aft cut start/size); negative = shorter
def sib(new,old,L,a,da,b,db):
    r=copy.deepcopy(R[old]); r['t']=new; r['L']=L
    def pt(x):
        x=np.asarray(x,float); f=lambda x,c,d:np.where(x<c,x,np.maximum(x+d,c)) if d<0 else np.where(x<=c,x,x+d)
        return f(f(x,b,db),a,da)
    sh=lambda x:(da if x>a+max(0,-da)/2 else 0)+(db if x>b+max(0,-db)/2 else 0)
    r['out']=np.c_[pt(r['out'][:,0]),r['out'][:,1]]
    for k in('lines','eng','glass'): r[k]=[np.c_[(np.array([sh(x) for x in q[:,0]]) if np.ptp(q[:,0])>8 else sh(q[:,0].mean()))+q[:,0],q[:,1]] for q in map(np.asarray,r[k])]
    r['doors']=[(d[0]+sh(d[0]),*d[1:]) for d in r['doors']]; r['main']=[(x+sh(x),w) for x,w in r['main']]; r['wins']=[(w[0]+sh(w[0]),*w[1:]) for w in r['wins']]; R[new]=r
sib('e175','e170',31.67,8.3,.8,19.5,.97); sib('e190','e195',36.24,7.2,-.85,23.6,-1.57); sib('f70','f100',30.91,5.6,-2.47,20.9,-2.15)
def drop(t,d):
    r=R[t]; r['out']=r['out']-[0,d]
    for k in('lines','eng','glass'): r[k]=[np.asarray(q)-[0,d] for q in r[k]]
    r['wins']=[(w[0],w[1]-d,*w[2:]) for w in r['wins']]; r['doors']=[(w[0],w[1]-d,*w[2:]) for w in r['doors']]; r['belly']-=d; r['crown']-=d
sib('crj700','crj900',32.3,7.2,-2.4,24.0,-1.54); edit('crj700',ED2['crj700'])
sib('crj1000','crj900',39.1,8,1.5,24.0,1.36); sib('erj135','erj145',26.33,6,-2.03,19.4,-1.51); sib('dash8-300','dash8-100',25.7,5.2,1.73,12.9,1.72); R['dash8-300']['prop']=(8.13,2.88,1.98)
for q in('crj900','crj700','crj1000','crj200'): R[q]['glass']=[g for g in R[q]['glass'] if np.asarray(g)[:,1].max()<R[q]['crown']-.4]
drop('a350-900',.65)
# window rows: borrow or synthesise where the source has none
def row(t,x0,x1,y,p,w=.27,h=.38):
    P=PROF[t]; ex=P.get('doors',[])+P.get('plug',[])+P.get('cargo',[])
    n=round((x1-x0)/p); return [(x,y,w,h) for x in np.linspace(x0,x1,n+1) if not any(abs(x-d)<.72 for d in ex)]
def borrow(a,b): d=R[a]['belly']-R[b]['belly']; R[a]['wins']=[(x,y+d,w,h) for x,y,w,h in R[b]['wins']]
borrow('b737-800','b737max8'); borrow('b737-900','b737max9')
def nearw(x): return min(R['f100']['wins'],key=lambda w:abs(w[0]-x))
_a=max(w[0] for w in R['f100']['wins'] if w[0]<16.6); _b=min(w[0] for w in R['f100']['wins'] if w[0]>17.2); _n=round((_b-_a)/.483)
_ya,_yb=nearw(_a)[1],nearw(_b)[1]
R['f100']['wins']+=[(_a+(_b-_a)*i/_n,_ya+(_yb-_ya)*i/_n,*nearw(_a)[2:]) for i in range(1,_n)]   # windows the tracing missed over the wing
P=Polygon(R['a340-500']['out']).buffer(0).union(box(40.3,2.33,42.6,4.2)); R['a340-500']['out']=np.array(P.simplify(.006).exterior.coords)
P=Polygon(R['c919']['out']).buffer(0).difference(box(11.3,0,17.3,1.76)).union(box(11.3,1.71,17.6,3)).union(Polygon([(14.5,1.75),(15.6,1.6),(17.32,1.42),(17.6,1.42),(17.6,2),(14.5,2)])).union(Polygon(R['c919']['eng'][0]).buffer(0))
P=max(P.geoms,key=lambda g:g.area) if P.geom_type!='Polygon' else P; R['c919']['out']=np.array(P.simplify(.006).exterior.coords)
y7=np.median([w[1] for w in R['b737-800']['wins']])
R['b737-700']['wins']=row('b737-700',6.1,24.9,y7,.508)
yv=lambda t,f:R[t]['belly']+f*(R[t]['crown']-R[t]['belly'])
R['a220-100']['wins']=row('a220-100',6.7,25.1,yv('a220-100',.66),.81,.28,.42); R['a220-300']['wins']=row('a220-300',6.7,28.8,yv('a220-300',.66),.81,.28,.42)
R['c919']['wins']=row('c919',6.6,29.4,yv('c919',.68),.533)
R['dash8-100']['wins']=row('dash8-100',5.9,12.3,yv('dash8-100',.62),.79,.28,.36); R['dash8-300']['wins']=row('dash8-300',5.9,15.6,yv('dash8-300',.6),.79,.28,.36)
R['b777f']['wins']=[]
med=lambda t:float(np.median([w[1] for w in R[t]['wins']]))
for t,x0,x1,p in(('crj700',5.6,20.6,.8),('crj1000',5.6,27.6,.8),('erj135',6.0,17.3,.79),('e175',6.61,21.91,.805),('e190',6.45,26.9,.8),('f70',5.35,19.0,.49)):
    y=med(t); w=R[t]['wins'][3]; R[t]['wins']=row(t,x0,x1,y,p,w[2],w[3])
    if t[:3]=='crj': R[t]['wins']=[(a,b+.034*(a-(x0+x1)/2),*c) for a,b,*c in R[t]['wins']]
# window rows that lessons ask people to count: positions read off side-on photos (scaled on the front door and overwing exits)
def setw(t,xs): w=R[t]['wins'][3]; y=med(t); R[t]['wins']=[(x,y,w[2],w[3]) for x in xs]
setw('crj1000',[6.06+.81*i for i in range(15)]+[21.1,21.93,22.75,23.74,24.52,25.3,26.08,26.86,27.6]); R['crj1000']['wins']=[(a,b+.034*(a-16.6),*c) for a,b,*c in R['crj1000']['wins']]
setw('erj135',[x for x in (6.04+.79*i for i in range(8))]+[13.65,14.46,15.27,16.07])
setw('e190',[6.62+.805*i for i in range(11)]+[16.5+.805*i for i in range(14)])
setw('dash8-100',[5.62,6.02,6.86,8.0,8.86,10.2,10.62])
R['e170']['wins'].append((18.01,med('e170'),*R['e170']['wins'][3][2:]))
# engines: replace the traced ones with the clean redraws and rebuild the belly line under the old nacelles
from engines import ENG as EN,SIB,shapes,mv as emv
def big(t,i=0): q=sorted((np.asarray(e) for e in R[t]['eng'] if np.ptp(np.asarray(e)[:,0])>1.9),key=lambda e:e[:,0].min()); return q[i]
OFF={t:(big(t)[:,0].min()-big(b)[:,0].min(),big(t)[:,1].min()-big(b)[:,1].min()) for t,b in SIB.items()}
print({t:tuple(round(float(v),2) for v in o) for t,o in OFF.items()})
OLD={t:[np.asarray(e) for e in R[t]['eng']] for t in R}
for t in R:
    es=EN.get(t) or [emv(e,*OFF[t]) for e in EN[SIB[t]]] if t in EN or t in SIB else None
    if not es: continue
    R[t]['eng']=[p for e in es for p in shapes(e)]
    if PROF[t]['eng'] not in('wing','tri'): continue
    O=Polygon(R[t]['out']).buffer(0); by=R[t]['belly']
    def bot(x):
        g=O.intersection(LineString([(x,-1),(x,12)])); return g.bounds[1]
    iv=sorted((e[:,0].min()-.12,e[:,0].max()+.12) for e in OLD[t]+[np.vstack(shapes(q)) for q in es] if e[:,1].min()<by-.05); jo=[]
    for a,b in iv:
        if jo and a<jo[-1][1]+.3: jo[-1][1]=max(b,jo[-1][1])
        else: jo.append([a,b])
    for a,b in jo:
        ya,yb=bot(a),bot(b); O=O.difference(Polygon([(a,-1),(b,-1),(b,yb),(a,ya)])).union(Polygon([(a-.02,ya),(b+.02,yb),(b+.02,yb+2.2),(a-.02,ya+2.2)]))
        if O.geom_type!='Polygon': O=max(O.geoms,key=lambda g:g.area)
    R[t]['out']=np.array(O.simplify(.006).exterior.coords)
from wings import apply as wings,tidy; wings(R,PROF,OFF); tidy(R,PROF)
rep=[]
for t,r in R.items():
    if t not in PROF and t!="rj85": print('no profile',t); continue
    P=PROF.get(t) or PROF["rj"]; L=r["L"]; o=Polygon(r['out']).buffer(0)
    ds=P.get('doors',[])+P.get('ow',[])+P.get('plug',[])+P.get('cargo',[])
    wy=np.median([w[1] for w in r['wins']]) if r['wins'] else yv(t,.64)
    rects=[box(d[0]-d[2]/2-.12,d[1]-d[3]/2-.12,d[0]+d[2]/2+.12,d[1]+d[3]/2+.12) for d in r['doors'] if len(d)>3]+[box(d-.75,wy-1.6,d+.75,wy+.95) for d in ds]
    eb=unary_union([Polygon(e).buffer(.05) for e in r['eng'] if len(e)>3]) if r['eng'] else Polygon()
    keep=[]
    for l in r['lines']:
        l=np.asarray(l)
        if len(l)<2: continue
        g=LineString(l)
        if any(b.contains(g) for b in rects): continue
        if t=='c919' and 6<l[:,0].mean()<30 and 4<l[:,1].mean()<4.75: continue
        if r['prop'] and r['eng'] and np.ptp(l[:,0])<1.2 and abs(l[:,0].mean()-r['prop'][0])<.6: continue
        if t[:3]=='atr' and l[:,0].mean()>.68*L and l[:,1].max()>r['belly']+.4: continue
        if r['eng'] and not eb.is_empty and P['eng'] in('wing','tri'): g=g.difference(eb.buffer(.02))
        for h in getattr(g,'geoms',[g]):
            if h.is_empty or h.geom_type!='LineString': continue
            q=np.array(h.coords); mx=q[:,0].mean()
            if h.length<(.5 if mx<.09*L else .85): continue
            keep.append(q)
    r['lines']=keep; r['wy']=float(wy)
    r['wins']=[w for w in r['wins'] if o.contains(box(w[0]-.1,w[1]-.1,w[0]+.1,w[1]+.1)) and w[0]<.88*L]
miss=[t for t in PROF if t not in R]; print('MISSING',miss)
pickle.dump(R,open('work/all.pkl','wb'))
for r in R.values(): preview(r)
