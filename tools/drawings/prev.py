import pickle,subprocess
S,F,G=pickle.load(open('work/sfg.pkl','rb')); h='<body style="margin:0;background:#0c2545;color:#fff;font:12px sans-serif"><style>path,circle{vector-effect:non-scaling-stroke}svg{border:1px solid #356;margin:4px}</style>'
for k,d in F.items():
    s=d['s']; g=f'<path d="{d["o"]}" fill="#17386a" /><path d="{d["l"]}" fill="none" stroke="#cfe4fb"/>'
    if 'e' in d: g+=f'<path d="{d["e"]}" fill="#ff5b1f55" stroke="#ff7a45"/><path d="{d["el"]}" fill="none" stroke="#ff7a45"/>'
    if 'p' in d: g+='<circle cx="%d" cy="%d" r="%d" fill="none" stroke="#ff7a45"/>'%tuple(d['p'])
    if 't' in d: g+=f'<path d="{d["to"]}" fill="#ff5b1f55"/><path d="{d["t"]}" fill="none" stroke="#ff7a45" stroke-width="1.5"/>'
    h+=f'<div style="display:inline-block">{k}<br><svg width="760" viewBox="{-s-50} {-d["h"]-50} {2*s+100} {d["h"]+80}"><g>{g}</g><g transform="scale(-1,1)">{g}</g></svg></div>'
d=G['raked']; h+=f'<svg width="760" viewBox="-50 -3100 7000 6200"><path d="{d["o"]}" fill="#17386a" stroke="#fff"/><path d="{d["t"]}" fill="#ff5b1f88" stroke="#ff7a45"/></svg>'

for k,d in G.items():
    if k=='raked': continue
    x=d['xc']; g=f'<path d="{d["o"]}" fill="#17386a" stroke="#fff"/>'+''.join(f'<rect x="{a-l/2}" y="{b-w/2}" width="{l}" height="{w}" rx="{w*.3}" fill="#ff5b1f"/>' for a,b,l,w in d['t'])
    h+=f'<div style="display:inline-block">{k}<br><svg width="480" viewBox="{x-950} {-d["h"]-50} 1900 {2*d["h"]+100}">{g}</svg>'
    if 'leg' in d: h+=f'<br><svg width="480" viewBox="{x-950} -600 1900 620"><path d="{S[k]["b"]}" fill="#17386a" stroke="#fff"/><path d="{S[k]["l"]}" fill="none" stroke="#7fb4e6"/><path d="{d["leg"]}" fill="none" stroke="#ff7a45"/></svg>'
    h+='</div>'
open('work/prev.html','w').write(h)
