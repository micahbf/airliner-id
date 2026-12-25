import json, os, shutil, re
D=os.path.dirname(os.path.abspath(__file__))
SPLIT={'b737classic':{'Boeing 737-300':'b737-300','Boeing 737-400':'b737-400','Boeing 737-500':'b737-500'},
 'e175':{'Embraer 175':'e175','Embraer 170':'e170'},'e190':{'Embraer 190':'e190','Embraer 195':'e195'},
 'e2':{'Embraer 195-E2':'e195e2','Embraer 190-E2':'e190e2'},'crj900':{'CRJ900':'crj900','CRJ700':'crj700'},
 'erj145':{'Embraer ERJ 145':'erj145','Embraer ERJ 135':'erj135'}}
picks={}; order=[]
for line in open(f'{D}/picks.txt'):
    line=line.strip()
    if line: order.append(line)
rev=set(open(f'{D}/reviewed_round1.txt').read().split())
newlines=[]; newrev=set(rev)
for old,mp in SPLIT.items():
    c=json.load(open(f'{D}/cands/{old}.json'))
    pl=[l for l in order if l.startswith(old+'|')][0].split('|')
    keep=set(map(int,pl[1].split())); hero=None; nq=set()
    for p in pl[2:]:
        if p.startswith('hero'): hero=int(p.split()[1])
        if p.startswith('noquiz'): nq|=set(map(int,p.split()[1:]))
    nq|={int(x) for l in order if l.startswith('NOQUIZ '+old+' ') for x in l.split()[2:]}
    groups={}
    for i,x in enumerate(c): groups.setdefault(mp[x['cat']],[]).append((i,x))
    tmp=f'{D}/cache/_{old}'; os.rename(f'{D}/cache/{old}',tmp)
    for nk,items in groups.items():
        os.makedirs(f'{D}/cache/{nk}',exist_ok=True); lst=[]; kp=[]; h=None; q=[]
        for j,(i,x) in enumerate(items):
            lst.append(x); src=f'{tmp}/{i:02d}.jpg'
            if os.path.exists(src): shutil.move(src,f'{D}/cache/{nk}/{j:02d}.jpg')
            newrev.discard(f'{old}/{i:02d}.jpg')
            if f'{old}/{i:02d}.jpg' in rev: newrev.add(f'{nk}/{j:02d}.jpg')
            if i in keep: kp.append(j)
            if i==hero: h=j
            if i in nq: q.append(j)
        json.dump(lst,open(f'{D}/cands/{nk}.json','w'),indent=0)
        s=f"{nk}|{' '.join(map(str,kp))}"+(f'|hero {h}' if h is not None else '')+(f"|noquiz {' '.join(map(str,q))}" if q else '')
        newlines.append(s); print(old,'->',s, len(lst))
    shutil.rmtree(tmp)
    if old not in mp.values(): os.remove(f'{D}/cands/{old}.json')
    order=[l for l in order if not l.startswith(old+'|') and not l.startswith('NOQUIZ '+old+' ')]
open(f'{D}/picks.txt','w').write('\n'.join(order+newlines)+'\n')
open(f'{D}/reviewed_round1.txt','w').write('\n'.join(sorted(newrev))+'\n')
