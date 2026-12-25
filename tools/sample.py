# usage: sample.py key N "Cat A" "Cat B" ...   -> appends candidates to cands/<key>.json
import sys, json, re, os, html
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from wm import api
key=sys.argv[1]; N=int(sys.argv[2]); cats=sys.argv[3:]
BAD=re.compile(r'cockpit|cabin|interior|seat|engine|model|toy|lego|window|galley|lavator|crash|wreck|livery|diagram|drawing|panel|logo|detail|close|nacelle|winglet|sharklet|fan blade|landing gear|undercarriage|tail fin|stamp|cutaway|scrap|fire|aerial view|museum|airport overview|terminal|apron overview|thrust reverser|flight deck|instrument|economy|business class|crew|passenger',re.I)

out=[]; seen=set()
for c in cats:
    for rnd in range(3):
        r=api(action='query',generator='search',gsrsearch=f'deepcat:"{c}" filetype:bitmap',gsrnamespace=6,gsrlimit=50,gsrsort='random',prop='imageinfo',iiprop='url|size|extmetadata|mime',iiurlwidth=1100)
        for p in (r.get('query') or {}).get('pages',{}).values():
            t=p['title']
            if t in seen: continue
            seen.add(t)
            ii=p['imageinfo'][0]
            w,h=ii['width'],ii['height']
            if ii.get('mime')!='image/jpeg' or w<1000 or not (1.2<=w/h<=2.4) or BAD.search(t): continue
            m=ii.get('extmetadata',{})
            g=lambda k:re.sub('<[^>]+>','',html.unescape(m.get(k,{}).get('value',''))).strip()
            out.append(dict(title=t,thumb=ii['thumburl'],page=ii['descriptionurl'],artist=g('Artist')[:120],lic=g('LicenseShortName'),cat=c))
        if len(out)>=N: break
    if len(out)>=N: break
import random; random.seed(1); random.shuffle(out)
json.dump(out[:N],open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cands',key+'.json'),'w'),indent=0)
print(key,len(out),'kept',min(N,len(out)))
