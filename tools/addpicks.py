# Append reviewed picks: addpicks.py KEY "1 2 3" [noquiz "4"] [hero N]  (creates the line if new)
import sys,os
base=os.path.dirname(os.path.abspath(__file__)); fn=f'{base}/picks.txt'
k=sys.argv[1]; add=sys.argv[2].split(); a=sys.argv[3:]
nq=a[a.index('noquiz')+1].split() if 'noquiz' in a else []
hero=a[a.index('hero')+1] if 'hero' in a else None
lines=[l.rstrip('\n') for l in open(fn)]
for n,l in enumerate(lines):
    p=l.split('|')
    if p[0]==k:
        idx=p[1].split(); rest=p[2:]; break
else:
    n=None; idx=[]; rest=[]
idx=sorted(set(idx+add+nq),key=int)
rest=[r for r in rest if not (hero and r.startswith('hero'))]
if hero: rest.append(f'hero {hero}')
if nq:
    old=[r for r in rest if r.startswith('noquiz')]; rest=[r for r in rest if not r.startswith('noquiz')]
    allnq=sorted(set((old[0].split()[1:] if old else [])+nq),key=int); rest.append('noquiz '+' '.join(allnq))
new='|'.join([k,' '.join(idx)]+rest)
if n is None: lines.append(new)
else: lines[n]=new
open(fn,'w').write('\n'.join(lines)+'\n'); print(new)
