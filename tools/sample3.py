# Airline-diverse sampler: sample3.py KEY N "Category" ["Category" ...] [--excl REGEX] [--rounds R]
# Random deepcat search with categories, picks at most one new photo per airline. Appends to cands/KEY.json.
import sys, json, re, os, html, argparse
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
from wm import api
ap=argparse.ArgumentParser(); ap.add_argument('key'); ap.add_argument('n',type=int); ap.add_argument('cats',nargs='+')
ap.add_argument('--excl',default=''); ap.add_argument('--rounds',type=int,default=3); ap.add_argument('--peraline',type=int,default=1)
a=ap.parse_args()
BAD=re.compile(r'cockpit|cabin|interior|seat|engine|model|toy|lego|window|galley|lavator|crash|wreck|diagram|drawing|panel|logo|detail|close|nacelle|winglet|sharklet|fan blade|landing gear|undercarriage|tail fin|stamp|cutaway|scrap|fire|museum|thrust reverser|flight deck|instrument|economy|business class|crew|passenger|maquette|render|simulator|tail|nose|wing|door|underside|belly',re.I)
EX=re.compile(a.excl,re.I) if a.excl else None
fn=f'{D}/cands/{a.key}.json'
old=json.load(open(fn)) if os.path.exists(fn) else []
seen={x['title'] for x in old}
def airline_of(p):
    for c in p.get('categories',[]):
        m=re.match(r'Category:.*? (?:of|operated by) (.+?)(?: \(.*\))?$',c['title'])
        if m and not re.search(r'by |aircraft registered|built in|in \d{4}',c['title']): return m.group(1)
    return None
cnt={}
for x in old:
    if x.get('airline'): cnt[x['airline']]=cnt.get(x['airline'],0)+1
new=[]
for rnd in range(a.rounds):
    if len(new)>=a.n: break
    for cat in a.cats:
        r=api(action='query',generator='search',gsrsearch=f'deepcat:"{cat}" filetype:bitmap',gsrnamespace=6,gsrlimit=50,gsrsort='random',
              prop='imageinfo|categories',iiprop='url|size|extmetadata|mime',iiurlwidth=1280,cllimit='max',clshow='!hidden')
        for p in (r.get('query') or {}).get('pages',{}).values():
            if len(new)>=a.n: break
            t=p['title']
            if t in seen or BAD.search(t) or (EX and EX.search(t)) or 'imageinfo' not in p: continue
            ii=p['imageinfo'][0]; w,h=ii['width'],ii['height']
            if ii.get('mime')!='image/jpeg' or w<1000 or not 1.2<=w/h<=2.4: continue
            al=airline_of(p) or 'unknown:'+t
            if cnt.get(al,0)>=a.peraline: continue
            m=ii.get('extmetadata',{}); g=lambda k:re.sub('<[^>]+>','',html.unescape(m.get(k,{}).get('value',''))).strip()
            new.append(dict(title=t,thumb=ii['thumburl'],page=ii['descriptionurl'],artist=g('Artist')[:120],lic=g('LicenseShortName'),cat=cat,airline=al))
            seen.add(t); cnt[al]=cnt.get(al,0)+1
json.dump(old+new,open(fn,'w'),indent=0)
print(a.key,'new',len(new),'total',len(old)+len(new),'airlines',len([k for k in cnt if not k.startswith('unknown')]),flush=True)
