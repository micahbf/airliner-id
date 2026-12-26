import re,os
# everything -> drawings.js. Units: centimetres, y down (SVG), y=0 on the ground (side/front) or on the centreline (plan)
import sys,json,pickle,numpy as np; sys.path.insert(0,'py')
from shapely.geometry import Polygon,LineString,box,MultiPolygon,Point
from shapely.ops import unary_union,linemerge
from ext import rdp
from fp import raw,front,SPAN,FR
from conf import PROF
A=pickle.load(open('work/all.pkl','rb'))
def seg(q,close=False):
    q=np.rint(np.c_[q[:,0]*100,-q[:,1]*100]).astype(int); k=np.r_[True,(np.diff(q,axis=0)!=0).any(1)]; q=q[k]
    if close and len(q)>1 and (q[0]==q[-1]).all(): q=q[:-1]
    if len(q)<2: return ''
    d=np.diff(q,axis=0); s='M%d %dl'%tuple(q[0])+' '.join('%d %d'%tuple(v) for v in d)
    return s.replace(' -','-')+('z' if close else '')
def smp(p,tol=.02): return rdp(np.asarray(p,float),tol)
def lines(ls,tol=.02,minl=.15): return ''.join(seg(smp(l,tol)) for l in ls if np.hypot(*np.diff(np.asarray(l),axis=0).T).sum()>minl)
def polys(g): return [h for h in (getattr(g,'geoms',None) or [g]) if h.geom_type=='Polygon' and not h.is_empty]
def fill(ls,b=.06,minA=.05):
    u=unary_union([LineString(l).buffer(b,cap_style=2) for l in ls if len(l)>1]).buffer(.01); o=unary_union([Polygon(p.exterior) for p in polys(u)]).buffer(-b-.01)
    return [np.array(p.exterior.coords) for p in polys(o) if p.area>minA]
def clip(ls,B):
    out=[]
    for l in ls:
        if len(l)<2: continue
        g=LineString(l).intersection(B)
        for h in getattr(g,'geoms',[g]):
            if h.geom_type=='LineString' and h.length>.02: out.append(np.array(h.coords))
    return out
def merge(ls):
    m=linemerge([LineString(np.round(l,3)) for l in ls if len(l)>1 and LineString(np.round(l,3)).length>0]); return [np.array(h.coords) for h in getattr(m,'geoms',[m])]
S={}
for t,r in A.items():
    k={'rj85':'rj'}.get(t,t)
    if k not in PROF: continue
    d=dict(L=round(r['L']*100),b=seg(smp(r['out'],.018),1),l=lines(r['lines'],.025,.5),e=[seg(smp(e,.008),1) for e in r['eng'] if len(e)>3],
      g=''.join(seg(smp(g,.015),1) for g in r['glass']),n=[[round(float(v)*100) for v in x[:2]] for x in r['nose']],m=[[round(float(v)*100) for v in x[:2]] for x in r['main']],
      y=[round(r['belly']*100),round(r['crown']*100),round(float(r['out'][:,1].max())*100)],wy=round(r['wy']*100))
    W=sorted(r['wins'],key=lambda w:(round(w[1]*2.5),w[0]))
    if W:
        h=float(np.median([w[3] for w in W])); wd=float(np.median([w[2] for w in W])); d['ws']=[round(min(wd,.3)*100),round(max(h-wd,.06)*100)]
        d['w']=';'.join('%d,%d'%(round(w[0]*100),round(-w[1]*100)) for w in W)
    P=PROF[k]; dr=[q for q in r['doors'] if len(q)>3 and q[1]>.5]; near=lambda xs,lo,hi:[q for q in dr if lo<q[3]<hi and any(abs(q[0]-x)<.4 for x in xs)]
    md=lambda qs,df:[round(float(np.median([q[i] for q in qs]))*100) for i in(1,2,3)] if qs else [round(v*100) for v in df]
    d['dd']=md(near(P.get('doors',[]),1.55,2.4),(r['wy']-.35,.85,1.83)); d['do']=md(near(P.get('ow',[]),.8,1.3),(r['wy']-.12,.52,1.02))
    if k=='arj21': d['dd'][1:]=[85,183]
    if k=='a340-600': d['do']=md(near(P['ow'],.8,2.),(r['wy'],.73,1.7))
    # exits whose drawn size differs from the main doors: {metres: [y, width, height]}
    dx={}
    for x in P.get('doors',[])+P.get('plug',[]):
        q=[q for q in dr if abs(q[0]-x)<.4 and 1.1<q[3]]
        if q and d['dd'][2]-q[0][3]*100>22: dx[str(x)]=[round(v*100) for v in q[0][1:4]]
    if k in('b737-900','b737max8'): dx[str((P['doors'][1:2] if k=='b737-900' else P['plug'])[0])]=[d['dd'][0]+8,65,127]   # as drawn on the MAX 9/10
    if k=='b767-400': d['dd']=[555,112,185]; dx['33.76']=[536,61,152]   # sizes from the 767-300 and 767-400ER sheets
    if dx: d['dx']=dx
    if P.get('up'): d['du']=md(near(P['up'],1.5,2.4),(r['wy']+2.5,1.2,2.05))
    if t[:3]=='crj' and t!='crj200': d['k']=3.4
    J=lambda q:''.join(seg(smp(e,.008),1) for e in q)
    if r.get('wing'): d['v']=J(r['wing']); d['y'].append(round(max(float(q[:,1].max()) for q in r['wing'])*100))
    if r.get('pyl'): d['vp']=J(r['pyl'])
    if r.get('can'): d['vc']=J(r['can'])
    if r.get('over'): d['vo']=lines(r['over'],.01)
    if r.get('stab') is not None: d['h']=J([r['stab']])
    if P['eng'] in('rear','tail') : d['r']=1
    if r['prop']: d['p']=[round(v*100) for v in r['prop']]
    S[k]=d
# ---------------- front views (right half; the page mirrors them)
F={}
def frontraw(n,v,H):
    P=raw(n,v); V=np.vstack(P); lo,hi=V.min(0),V.max(0); s=SPAN[n]/(hi[0]-lo[0]); c=(lo[0]+hi[0])/2
    Q=[np.asarray(p,float)[:,:2] for _,_,p in pickle.load(open(f'work/pl/{n}.pkl','rb'))]
    return [np.c_[(p[:,0]-c)*s,(p[:,1]-lo[1])*s] for p in Q]
TIP={'plain':(14.0,0),'fence':(16.75,0),'canted':(28.75,0),'blended':(16.75,0),'split':(16.55,0),'curved':(29.3,0),'folding':(31.95,0)}
EN={'a320':1,'quad':1,'tri':1,'rear':1,'prop':1,'widetwin':1}
FR['widetwin']=FR['canted']
for k in ['plain','fence','canted','blended','split','curved','folding','raked','a320','widetwin','quad','tri','rear','prop']:
    n,v=FR[k]; Ls=frontraw(n,v,0) if k in('tri','rear','prop') else front(k); hs=SPAN[n]/2; top=24
    gy=0
    if k=='folding': gy=4.55
    if k=='split': gy=2.65
    if k=='raked': gy=1.75
    Ls=[l-[0,gy] for l in Ls]; Ls=clip(Ls,box(0,.0,hs+.05,top))
    keep=[]
    for l in Ls:
        dx,dy=np.ptp(l[:,0]),np.ptp(l[:,1])
        straight=len(l)<=3 or dx<1e-3 or dy<1e-3
        if straight and dy<.02 and dx>1.1 and l[:,1].mean()<.9: continue         # ground marks
        if k in('tri','rear','prop','folding','raked') and straight and dy<.02 and dx>1 and l[0,0]>3 and not(k=='prop' and 3.4<l[:,1].mean()<4.1): continue
        if k in('split','tri','folding','raked') and straight and dx<.02 and dy>1.62 and l[:,0].mean()>2 and l[:,1].min()<.6: continue   # strut centre lines
        if k=='quad' and dy<.45 and dx<.9 and 5.5<l[:,1].mean()<6.4 and l[:,0].mean()<3.4: continue
        if k=='tri' and (l[:,0].max()<.05 or l[:,0].mean()>hs-.2 and l[:,1].max()>8 or straight and dx<.02 and dy>2 and l[:,0].mean()>1 or l[:,1].min()>17.9): continue
        if k in('rear','prop') and (straight and dx<.02 and dy>.8 and l[:,0].mean()>1.6 and not(k=='prop' and l[:,0].mean()<5) or l[:,1].min()>9): continue
        if k=='folding' and l[:,0].max()<.02: continue
        keep.append(l)
    if k=='split': a=np.radians(np.linspace(90,54,12)); keep.append(np.c_[1.88*np.cos(a),3.47+1.88*np.sin(a)])
    Ls=merge(keep); eng=[]
    if k in EN:
        cs=[]
        for l in Ls:
            w,h=np.ptp(l[:,0]),np.ptp(l[:,1]); c=(l.max(0)+l.min(0))/2
            if k=='prop':
                if 3<c[0]<6 and w<1.35 and h>1 and c[1]>2: cs.append((*l.min(0),*l.max(0)))
            elif c[0]<hs-4 and 1.2<w<4.8 and .75<h/w<1.35 and c[0]-w/2>1.2 and len(l)>8: cs.append((*l.min(0),*l.max(0)))
            elif k=='tri' and c[1]>8.4 and l[:,1].max()<12.6 and l[0,0]<.1 and h>1.5 and w<2: cs.append((-.1,*l.min(0)[1:],*l.max(0)))
        if k=='tri': cs.append((6.7,.95,9.85,4.1))
        if k=='prop': cs.append((3.78,2.15,4.98,4.4))
        B=[box(a-.06,b-.06,c+.06,d+.06) for a,b,c,d in cs]; U=unary_union(B); 
        eng=[l for l in Ls if U.contains(LineString(l))]; Ls=[l for l in Ls if not U.contains(LineString(l))]
        if k=='prop': # propeller disc
            disc=[l for l in Ls if np.ptp(l[:,0])>3.5 and np.ptp(l[:,1])>3.5]; Ls=[l for l in Ls if not any(l is q for q in disc)]
            c=(disc[0].max(0)+disc[0].min(0))/2; F.setdefault('_',{}); disc=[round(c[0]*100),round(-c[1]*100),round(np.ptp(disc[0][:,0])*50)]
    axis=[LineString([(0,LineString([(0,-1),(0,30)]).intersection(box(0,-1,1,30)).bounds[1]+(1.0 if k=='prop' else 1.5)),(0,max(l[:,1].max() for l in Ls if l[:,0].min()<.5)-.04)])]
    allp=fill(Ls+eng+[np.array(a.coords) for a in axis],.16 if k in('split','prop') else .05)
    d=dict(s=round(hs*100),o=''.join(seg(smp(p,.012 if k in TIP else .02),1) for p in allp if p[:,1].max()>1.3 and np.ptp(p[:,0])>.6),l=lines(Ls,.012 if k in TIP else .02,.12),h=round(max(l[:,1].max() for l in Ls)*100))
    if eng: d['e']=''.join(seg(smp(p,.015),1) for p in fill(eng,.04,.2)); d['el']=lines(eng,.015,.3)
    if k=='prop': d['p']=disc
    if k in TIP:
        x0=TIP[k][0]; B=box(x0,2,hs+1,20); T=clip(Ls,B)
        if k=='fence': pass
        d['x0']=round(x0*100); d['t']=lines(T,.008,.05); d['to']=''.join(seg(smp(p,.008),1) for q in allp for g in polys(Polygon(q).buffer(0).intersection(B)) for p in [np.array(g.exterior.coords)])
        if k=='folding':
            up=[l for l in T if l[:,0].max()<32.6 and l[:,1].max()>T[0][:,1].mean()+.9]; d['tf']=lines(up,.008,.05); d['tfo']=''.join(seg(p,1) for p in fill(up,.03,.02)); T=[l for l in T if not any(l is q for q in up)]; d['t']=lines(T,.008,.05); T=T+up
        yy=np.vstack(T); d['tb']=[round(v*100) for v in(yy[:,1].min(),yy[:,1].max())]
    F[k]=d
F.pop('_',None)
# ---------------- plans (nose left), used for the raked tip and for gear seen from below
LEN={'78710':68.30,'7773er':73.86,'Airbus_A320_WTF-May-2012':37.57,'7474':70.67,'md11':61.6,'Airbus_A380-800-May-2012':72.72,'Airbus_A340-300-May-2012':63.69}
def plan(n,v=0,full=False):
    P=raw(n,v); V=np.vstack(P)
    if n.startswith('Airbus'): P=[np.c_[p[:,1],p[:,0]] for p in P]
    if full:
        V=np.vstack(P); lo,hi=V.min(0),V.max(0)
        P=[np.asarray(p,float)[:,:2] for _,_,p in pickle.load(open(f'work/pl/{n}.pkl','rb'))]
    else: V=np.vstack(P); lo,hi=V.min(0),V.max(0)
    s=LEN[n]/(hi[0]-lo[0]); 
    if n=='78710': s=SPAN['7878']/(hi[1]-lo[1])
    c=(lo[1]+hi[1])/2; return [np.c_[(p[:,0]-lo[0])*s,(p[:,1]-c)*s] for p in P]
G={}
def slots(k,ymax):   # tyre (centre x, width) seen in a front view
    out=set()
    for l in merge(front(k)):
        w,h=np.ptp(l[:,0]),np.ptp(l[:,1])
        if .2<w<.62 and .7<h<1.55 and l[:,1].min()<.5 and l[:,0].mean()>.8: out.add((round(float((l[:,0].min()+l[:,0].max())/2),2),round(float(w),2)))
    return sorted(out)
print('tyres a320',slots('fence',2)); print('a340',slots('a340',2)); print('a380',slots('a380',2))
def tyres(n,P,x0,x1):
    T=[]
    for l in merge(P):
        w,h=np.ptp(l[:,0]),np.ptp(l[:,1]); c=(l.max(0)+l.min(0))/2
        if .9<w<1.6 and .3<h<.75 and x0<c[0]<x1 and len(l)>4: T.append((round(float(c[0]),2),round(float(c[1]),2),round(float(w),2),round(float(h),2)))
    return sorted(set(T))

def gearplan(key,n,x0,x1,ys,T,side=None,raw_=False,extra=0):
    P=[l for l in plan(n,full=raw_) if len(l)>1]; 
    if raw_: P=[l for l in P if not(len(l)<=3 and (np.ptp(l[:,0])<.01 or np.ptp(l[:,1])<.01) and np.ptp(l,axis=0).max()>4 and not 2.9<abs(l[:,1].mean())<3.4)]
    B=box(x0,-ys,x1,ys); Q=clip(P,B); edge=[np.array([(x0,-3.0),(x0,3.0)]),np.array([(x1,-3.),(x1,3.)])]
    return P,Q,B
def tyreset(xs,ys,L,W): return [(x,y*sg,L,W) for x in xs for y in ys for sg in(-1,1)]
s2=lambda k,lo,hi:[v[0] for v in slots(k,2) if lo<v[0]<hi]
TY={'a320':tyreset([17.7],[3.35,4.27],1.17,.42),'b787-10':[t for t in tyres('78710',plan('78710'),30,37)],'b777-300er':[t for t in tyres('7773er',plan('7773er'),34,40)],
'b747-400':[t for t in tyres('7474',plan('7474'),30.9,37)],'md11':tyreset([32.3,33.9],[4.6,5.97],1.35,.53)+tyreset([33.9],[.48],1.35,.53),
'a340-300':tyreset([31.1,33.1],[4.64,6.04],1.4,.53)+tyreset([32.1],[.48],1.27,.46),'a380':tyreset([32.7,34.4],[5.55,6.9],1.4,.53)+tyreset([35.2,36.9,38.6],[1.87,3.4],1.4,.53)}
for k,t in TY.items(): print(k,len(t))
PL={'a320':('Airbus_A320_WTF-May-2012',11.2),'b787-10':('78710',14),'b777-300er':('7773er',14),'a340-300':('Airbus_A340-300-May-2012',14),'md11':('md11',14),'b747-400':('7474',14),'a380':('Airbus_A380-800-May-2012',16)}
def planout(n,rawp):
    P=[l for l in plan(n) if len(l)>1]
    if rawp: # wings are cut off in the segmented view: take every stroke of the sheet that falls inside the aircraft's box
        V=np.vstack(raw(n,0)); lo,hi=V.min(0),V.max(0); s=LEN[n]/(hi[0]-lo[0]); c=(lo[1]+hi[1])/2
        P=[np.c_[(p[:,0]-lo[0])*s,(p[:,1]-c)*s] for p in [np.asarray(p,float)[:,:2] for _,_,p in pickle.load(open(f'work/pl/{n}.pkl','rb'))]]
        P=clip([l for l in P if not(len(l)<=3 and (np.ptp(l[:,0])<.01 or np.ptp(l[:,1])<.01) and np.ptp(l,axis=0).max()>3 and not 2.5<abs(l[:,1].mean())<3.5)],box(0,-31,LEN[n]+.5,31))
    return P
if __name__=='__main__':
    P=[l for l in plan('78710') if len(l)>1]
    o=fill(P,.08,3); d=dict(L=6830,s=3006,o=''.join(seg(smp(p,.02),1) for p in o)); T=unary_union([Polygon(p).buffer(0) for p in o]).intersection(box(30,25.6,60,31)); d['t']=''.join(seg(smp(np.array(p.exterior.coords),.01),1) for p in polys(T)); G['raked']=d
    for k,(n,h) in PL.items():
        P=planout(n,n in('7474','md11')); x=[t[0] for t in TY[k]]; xc=(min(x)+max(x))/2; B=box(xc-9.5,-h-1,xc+9.5,h+1)
        U=[Polygon(p).buffer(0) for p in fill(P,.12 if n in('7474','md11') else .08,1.5)]; 
        if k=='md11': U.append(box(18,-3.02,50,3.02))
        if k=='b747-400': U+=[Polygon([(20.9,3*q),(23.9,6.3*q),(29.55,12.6*q),(31.7,15*q),(40.1,15*q),(39.0,12.97*q),(36.0,3.2*q)]) for q in(-1,1)]
        g=unary_union(U).buffer(.02).intersection(B)
        G[k]=dict(xc=round(xc*100),h=round(h*100),o=''.join(seg(smp(np.array(p.exterior.coords),.02),1) for p in polys(g) if p.area>2),t=[[round(v*100) for v in t] for t in TY[k]])
    # real leg geometry, side view
    for k,n,v,sc,bx in(('a320','Airbus_A320_WTF-May-2012',1,.001,(16.3,0,19.2,1.8)),('b787-10','78710',1,.0254,(32.75,0,35.95,3.35)),('b777-300er','7773er',1,LEN['7773er']/np.ptp(np.vstack(raw('7773er',0))[:,0]),(34.4,0,40.2,2.95))):
        R=merge([p*sc for p in raw(n,v)]); C=[]
        for l in R:
            w,hh=np.ptp(l[:,0]),np.ptp(l[:,1])
            if .95<w<1.7 and abs(w/hh-1)<.06 and len(l)>8: C.append((l.max(0)+l.min(0))/2)
        lo=min(c[1] for c in C); C=sorted([c for c in C if c[1]<lo+.3],key=lambda c:c[0]); m=A[k]['main']; print(k,'circles',[tuple(np.round(c,2)) for c in C],m)
        C=C[-len(m):] if k!='a320' else [C[-1]]
        off=np.array([m[0][0],m[0][1]])-C[0]; Q=clip([l+off for l in R],box(*bx)); Q=[l for l in Q if not(len(l)<=4 and np.ptp(l[:,0])>1.9 and np.ptp(l[:,1])<.12) and not (len(l)<=2 and np.ptp(l[:,0])<.02 and l[:,1].min()<.03)]
        G[k]['leg']=lines(merge(Q),.01,.05); G[k]['bx']=[round(v*100) for v in bx]
    g=re.findall(r'M[^M]+',S['atr72']['g']); S['atr72']['g']=''.join(p for p in g if int(re.match(r'M-?\d+(-?\d+)',p.replace(' ','')) .group(1) if 0 else re.findall(r'-?\d+',p)[1])<-228)
    f=F['tri']; f['l']=''.join(p for p in re.findall('M[^M]+',f['l']) if not re.match(r'M53[235]-(157|220|345)l',p))+'M522-338V-66M544-336V-66'   # solid gear legs for the hidden-line dashes
    f=F['rear']; f['l']=f['l'].replace('M1225-198l23 0','')   # dimension tick beyond the wingtip
    S['b777f']['g']=S['b777-200']['g']   # same nose
    for t,d in S.items():   # stray dots picked up as windows
        if t in('a380','b747-400','b747-8') or t[:3]=='crj' or not d.get('w'): continue
        q=[tuple(map(int,p.split(','))) for p in d['w'].split(';')]; m=float(np.median([y for _,y in q])); n=[p for p in q if abs(p[1]-m)<40]
        if len(n)<len(q): print('strays',t,[p for p in q if p not in n]); d['w']=';'.join('%d,%d'%p for p in n)
    S['md80']['g']=S['md90']['g']   # same nose; the MD-80 sheet's glazing is unusable
    pickle.dump((S,F,G),open('work/sfg.pkl','wb')); js=json.dumps(dict(S=S,F=F,G=G),separators=(',',':')); print(len(js),{k:len(json.dumps(v)) for k,v in G.items()})
    open('work/drawings.json','w').write(js)
    head='''// Generated by tools/drawings: do not edit by hand. Aircraft geometry traced from manufacturers' published three-view drawings.
// Centimetres, y down, y = 0 on the ground (plan views: on the centreline). S: side views by type, F: front views (right half), G: plans and landing gear.
'''
    open(os.environ.get('OUT','work/drawings.js'),'w').write(head+'const DRAWINGS = {\n'+',\n'.join(k+':{\n'+',\n'.join(json.dumps(a)+':'+json.dumps(v,separators=(',',':')) for a,v in D.items())+'}' for k,D in(('S',S),('F',F),('G',G)))+'\n};\n')
