import json, urllib.request, urllib.parse, urllib.error, time, os
UA={'User-Agent':'AirlinerIDTrainer/0.2 (personal educational image curation; low-rate script)'}
GAP=float(os.environ.get('WM_GAP','6')); _last=[0.0]
def api(**p):
    p.update(format='json', maxlag='5')
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p)
    for i in range(12):
        w=_last[0]+GAP-time.time()
        if w>0: time.sleep(w)
        _last[0]=time.time()
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60))
        except urllib.error.HTTPError as e:
            if e.code==429:
                ra=int(e.headers.get('retry-after') or 30); time.sleep(max(ra,30)*(i+1)); continue
            raise
    raise RuntimeError('rate limited')
def subcats(cat):
    r=api(action='query',list='categorymembers',cmtitle='Category:'+cat,cmtype='subcat',cmlimit=500)
    return [x['title'][9:] for x in r['query']['categorymembers']]
