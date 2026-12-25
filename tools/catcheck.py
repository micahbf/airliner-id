import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from wm import api
names=sys.argv[1:]
for i in range(0,len(names),40):
    r=api(action='query',titles='|'.join('Category:'+n for n in names[i:i+40]),prop='categoryinfo')
    norm={x['to']:x['from'] for x in r['query'].get('normalized',[])}
    for pg in r['query']['pages'].values():
        ci=pg.get('categoryinfo',{})
        print(('MISSING ' if 'missing' in pg else 'ok      ')+pg['title'][9:], ci.get('files'), ci.get('subcats'))
