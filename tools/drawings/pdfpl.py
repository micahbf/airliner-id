# PDF page -> same polyline pickle format as CAD
import sys,fitz,pickle,numpy as np
n,pg=sys.argv[1].split(':'); d=fitz.open(f'src/pdf/{n}.pdf'); p=d[int(pg)]; out=[]
def bez(a,b,c,e,k=8):
    t=np.linspace(0,1,k+1)[:,None]; a,b,c,e=[np.array([q.x,-q.y]) for q in (a,b,c,e)]
    return (1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*e
for g in p.get_drawings():
    cur=[]
    L=f"w{(g.get('width') or 0):.2f}{'d' if (g.get('dashes') or '[] 0')!='[] 0' else ''}"
    for it in g['items']:
        if it[0]=='l': s=np.array([[it[1].x,-it[1].y],[it[2].x,-it[2].y]])
        elif it[0]=='c': s=bez(*it[1:5])
        elif it[0]=='re': r=it[1]; s=np.array([[r.x0,-r.y0],[r.x1,-r.y0],[r.x1,-r.y1],[r.x0,-r.y1],[r.x0,-r.y0]])
        elif it[0]=='qu': q=it[1]; s=np.array([[v.x,-v.y] for v in (q.ul,q.ur,q.lr,q.ll,q.ul)])
        else: continue
        if cur and np.allclose(cur[-1][-1],s[0],atol=1e-3): cur[-1]=np.vstack([cur[-1],s[1:]])
        else: cur.append(s)
    out+= [(L,'PDF',c) for c in cur]
pickle.dump(out,open(f'work/pl/pdf_{n}_{pg}.pkl','wb')); print(n,pg,len(out))
