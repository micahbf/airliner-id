# Download candidate thumbnails into cache/<key>/NN.jpg (960px JPEG). Skips anything already cached.
# Polite: one request at a time, a pause between requests, and full respect for Retry-After on HTTP 429.
import json, os, glob, io, sys, urllib.request, urllib.error, time
from PIL import Image
UA={'User-Agent':'AirlinerIDTrainer/0.2 (personal educational image curation; low-rate script)'}
base=os.path.dirname(os.path.abspath(__file__))
keys=sys.argv[1:]
jobs=[]
for f in sorted(glob.glob(f'{base}/cands/*.json')):
    key=os.path.basename(f)[:-5]
    if keys and key not in keys: continue
    os.makedirs(f'{base}/cache/{key}',exist_ok=True)
    for i,x in enumerate(json.load(open(f))):
        fn=f'{base}/cache/{key}/{i:02d}.jpg'
        if not os.path.exists(fn) and 'airline' in x:   # only candidates from the current sampling round
            jobs.append((x['thumb'].split('?')[0].replace('thumb.wikimedia.org','upload.wikimedia.org'),fn))
# Budget: only as many new candidates per pool as review is likely to need (about 60% are keepers),
# interleaved across pools so every type makes progress.
import math, collections
kept={}
for l in open(f'{base}/picks.txt'):
    l=l.strip()
    if '|' in l: p=l.split('|'); kept[p[0]]=len(p[1].split())
SHARED={'rj85':8,'rj100':8}   # two pools feed one type
per=collections.defaultdict(list)
for u,fn in jobs: per[fn.split('/')[-2]].append((u,fn))
for k in per if not os.environ.get('FETCH_ALL') else []:  # FETCH_ALL=1: fetch every new candidate (top-up rounds size the sample instead)
    need=SHARED.get(k, max(0,16-kept.get(k,0)))
    per[k]=per[k][:math.ceil(need*1.7)+1 if kept.get(k) else 24]
jobs=[j for row in __import__('itertools').zip_longest(*per.values()) for j in row if j]
print('todo',len(jobs),flush=True)
ok=0
for n,(u,fn) in enumerate(jobs):
    if n%50==0: print('at',n,'ok',ok,flush=True)
    time.sleep(5)
    for attempt in range(3):
        try:
            b=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
            im=Image.open(io.BytesIO(b)).convert('RGB')
            if im.width>960: im=im.resize((960,round(im.height*960/im.width)),Image.LANCZOS)
            im.save(fn,'JPEG',quality=82,optimize=True,progressive=True); ok+=1; break
        except urllib.error.HTTPError as e:
            if e.code==429:
                ra=int(e.headers.get('retry-after') or 60); print('429; waiting',ra,'s',flush=True); time.sleep(ra); continue
            print('HTTP',e.code,fn,flush=True); break
        except Exception as e: print('ERR',e,fn,flush=True); break
print('done ok',ok,'of',len(jobs),flush=True)
