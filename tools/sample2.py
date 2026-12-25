# Airline-diverse sampler. usage:
#   sample2.py KEY N [--air "X by airline"]... [--deep "Category"]... [--excl REGEX]
# Appends up to N new candidates (one photo per airline where possible) to cands/KEY.json.
import sys, json, re, os, html, random, argparse
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
from wm import api
ap=argparse.ArgumentParser(); ap.add_argument('key'); ap.add_argument('n',type=int)
ap.add_argument('--air',action='append',default=[]); ap.add_argument('--deep',action='append',default=[]); ap.add_argument('--excl',default='')
a=ap.parse_args()
BAD=re.compile(r'cockpit|cabin|interior|seat|engine|model|toy|lego|window|galley|lavator|crash|wreck|livery|diagram|drawing|panel|logo|detail|close|nacelle|winglet|sharklet|fan blade|landing gear|undercarriage|tail fin|stamp|cutaway|scrap|fire|aerial view|museum|terminal|thrust reverser|flight deck|instrument|economy|business class|crew|passenger|maquette|render|simulator',re.I)
EX=re.compile(a.excl,re.I) if a.excl else None
fn=f'{D}/cands/{a.key}.json'
old=json.load(open(fn)) if os.path.exists(fn) else []
seen={x['title'] for x in old}; new=[]
def meta(p):
    ii=p['imageinfo'][0]; m=ii.get('extmetadata',{})
    g=lambda k:re.sub('<[^>]+>','',html.unescape(m.get(k,{}).get('value',''))).strip()
    return ii,g
def ok(p):
    t=p['title']
    if t in seen or BAD.search(t) or (EX and EX.search(t)): return False
    ii=p['imageinfo'][0]; w,h=ii['width'],ii['height']
    return ii.get('mime')=='image/jpeg' and w>=1000 and 1.2<=w/h<=2.4
def rec(p,cat,airline=''):
    ii,g=meta(p); seen.add(p['title'])
    new.append(dict(title=p['title'],thumb=ii['thumburl'],page=ii['descriptionurl'],artist=g('Artist')[:120],lic=g('LicenseShortName'),cat=cat,airline=airline))
def search(cat,lim):
    r=api(action='query',generator='search',gsrsearch=f'deepcat:"{cat}" filetype:bitmap',gsrnamespace=6,gsrlimit=lim,gsrsort='random',prop='imageinfo',iiprop='url|size|extmetadata|mime',iiurlwidth=1280)
    return list((r.get('query') or {}).get('pages',{}).values())
subs=[]
for c in a.air:
    cont={}
    while True:
        r=api(action='query',list='categorymembers',cmtitle='Category:'+c,cmtype='subcat',cmlimit=500,**cont)
        subs+= [x['title'][9:] for x in r['query']['categorymembers']]
        if 'continue' in r: cont={'cmcontinue':r['continue']['cmcontinue']}
        else: break
subs=[s for s in subs if ' of ' in s and not re.search(r'by |current fleet|former fleet',s) and not (EX and EX.search(s))]
random.seed(a.key); random.shuffle(subs)
have_air={x.get('airline') for x in old}
for s in subs:
    if len(new)>=a.n: break
    airline=s.split(' of ',1)[1]
    if airline in have_air: continue
    for p in search(s,8):
        if ok(p): rec(p,s,airline); have_air.add(airline); break
for c in a.deep:
    for _ in range(4):
        if len(new)>=a.n: break
        for p in search(c,50):
            if len(new)>=a.n: break
            if ok(p): rec(p,c)
json.dump(old+new,open(fn,'w'),indent=0)
print(a.key,'subcats',len(subs),'new',len(new),'total',len(old)+len(new),flush=True)
