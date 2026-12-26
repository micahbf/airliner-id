import hashlib, json, os, re
from PIL import Image, ImageFilter, ImageDraw
base=os.path.dirname(os.path.abspath(__file__)); out=os.path.join(os.path.dirname(base),'site')
picks={}; noquiz={}; nobin={}; retag={}
ALIAS={'rj85':'rj','rj100':'rj','rj70':'rj','bae146':'rj'}  # several candidate pools feed one type
for line in open(f'{base}/picks.txt'):
    line=line.strip()
    if not line: continue
    if line.startswith('NOQUIZ'):
        _,k,*ix=line.split(); noquiz.setdefault(k,set()).update(map(int,ix)); continue
    if line.startswith('RETAG'):  # candidate turned out to be a different type: RETAG pool idx type
        _,k,i,t=line.split(); retag[(k,int(i))]=t; continue
    if line.startswith('NOBIN'):  # engine layout not visible: kept out of the engine-layout quiz only
        _,k,*ix=line.split(); nobin.setdefault(k,set()).update(map(int,ix)); continue
    parts=line.split('|'); k=parts[0]; idx=list(map(int,parts[1].split()))
    hero=None
    for p in parts[2:]:
        if p.startswith('hero'): hero=int(p.split()[1])
        if p.startswith('noquiz'): noquiz.setdefault(k,set()).update(map(int,p.split()[1:]))
    picks[k]=(idx,hero)
# blur.json: {photo id: [[x0,y0,x1,y1], ...]} normalised boxes of painted type/maker titles to hide
blur=json.load(open(f'{base}/blur.json')) if os.path.exists(f'{base}/blur.json') else {}
def hide(im, boxes):
    # smear each title box into the surrounding paint; the feathered edge lies outside the box, so the text itself gets full strength
    im=im.convert('RGB'); W,H=im.size
    for x0,y0,x1,y1 in boxes:
        bx0,by0,bx1,by1=x0*W,y0*H,x1*W,y1*H; m=max(4,min(bx1-bx0,by1-by0))
        f=max(1.5,m*.18); r=max(3,m*(.5 if m<14 else .9))
        a=(max(0,int(bx0-3*r)),max(0,int(by0-3*r)),min(W,int(bx1+3*r)),min(H,int(by1+3*r)))
        # a median wider than the letter strokes erases them (rather than smearing them into a word-shaped bar);
        # then a light blur hides the median's blockiness
        k=int(min(max(5,m*1.6),41))|1
        reg=im.crop(a)
        if reg.width>4*k: reg=reg.resize((reg.width//2,reg.height//2),Image.BILINEAR).filter(ImageFilter.MedianFilter(k//2|1)).resize(reg.size,Image.BILINEAR)
        else: reg=reg.filter(ImageFilter.MedianFilter(k))
        reg=reg.filter(ImageFilter.GaussianBlur(max(1.5,r*.35)))
        msk=Image.new('L',reg.size,0); d=ImageDraw.Draw(msk)
        d.rectangle((bx0-a[0]-f*.3,by0-a[1]-f*.3,bx1-a[0]+f*.3,by1-a[1]+f*.3),fill=255)
        im.paste(reg,a[:2],msk.filter(ImageFilter.GaussianBlur(f*.5)))
    return im
photos=[]; total=0; missing=[]
for k,(idx,hero) in picks.items():
    c=json.load(open(f'{base}/cands/{k}.json'))
    for i in idx:
        src=f'{base}/cache/{k}/{i:02d}.jpg'
        if not os.path.exists(src): missing.append((k,i)); continue
        fn=f'img/{k}-{i:02d}.jpg'
        im=Image.open(src)
        if im.width>960: im=im.resize((960,round(im.height*960/im.width)),Image.LANCZOS)
        if f'{k}-{i:02d}' in blur: im=hide(im, blur[f'{k}-{i:02d}'])  # lesson-only photos too: some are pinned in quick checks
        im.save(f'{out}/{fn}','JPEG',quality=80,optimize=True,progressive=True)
        total+=os.path.getsize(f'{out}/{fn}')
        x=c[i]
        rec=dict(id=f'{k}-{i:02d}',t=retag.get((k,i),ALIAS.get(k,k)),f=fn+'?'+hashlib.md5(open(f'{out}/{fn}','rb').read()).hexdigest()[:8],  # content hash busts browser caches
                 w=im.width,h=im.height,by=re.sub(r'\s+',' ',x['artist'] or 'Unknown')[:80],lic=x['lic'] or 'see source',src=x['page'])
        if i==hero: rec['hero']=1
        if i in noquiz.get(k,()): rec['nq']=1
        elif i in nobin.get(k,()): rec['nb']=1
        photos.append(rec)
keep={p['f'][4:].split('?')[0] for p in photos}
for fn in os.listdir(f'{out}/img'):
    if fn not in keep: os.remove(f'{out}/img/{fn}')
with open(f'{out}/photos.json','w') as f:
    f.write('[\n'+',\n'.join(json.dumps(p,ensure_ascii=False) for p in photos)+'\n]\n')
print(len(photos),'photos',round(total/1e6,1),'MB; missing',missing)
from collections import Counter; print(Counter(p['t'] for p in photos))
