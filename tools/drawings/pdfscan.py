import sys,fitz,re
f=sys.argv[1]; d=fitz.open(f)
out=[]
for i,p in enumerate(d):
    t=p.get_text()
    if re.search(r'(three.?view|general (aircraft|airplane|arrangement|dimension)|Airplane Dimensions|Principal dim|ground clearance|door clearance|DOOR LOCATION)',t,re.I) and i>3 or len(d)<9:
        dr=len(p.get_drawings()) if i<120 else -1
        out.append((i,dr,len(p.get_images()),' '.join(t.split())[:70]))
print('==',f,len(d)); [print(' ',o) for o in out[:22]]
