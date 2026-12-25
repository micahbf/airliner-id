import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
base=os.path.dirname(os.path.abspath(__file__))
font=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',28)
for arg in sys.argv[1:]:
    key,_,st=arg.partition(':'); st=int(st or 0)
    fs=[f for f in sorted(glob.glob(f'{base}/cache/{key}/*.jpg')) if int(os.path.basename(f)[:2])>=st]
    W,H=400,267; cols=4; rows=max(1,(len(fs)+cols-1)//cols)
    sheet=Image.new('RGB',(W*cols,H*rows),'white'); dr=ImageDraw.Draw(sheet)
    for k,fn in enumerate(fs):
        i=int(os.path.basename(fn)[:2]); im=Image.open(fn); im.thumbnail((W-4,H-4))
        x,y=(k%cols)*W,(k//cols)*H
        sheet.paste(im,(x+2,y+2)); dr.rectangle([x+2,y+2,x+44,y+34],fill='yellow'); dr.text((x+6,y+3),str(i),fill='black',font=font)
    os.makedirs(f'{base}/sheets',exist_ok=True); sheet.save(f'{base}/sheets/{key}.jpg',quality=85)
    print(key,len(fs))
