# front and plan views -> metres. front: x=0 centreline, y=0 ground. plan: x along the body from the nose, y=0 centreline
import pickle,numpy as np,cv2,sys
from shapely.geometry import LineString,box
from shapely.ops import unary_union
def raw(n,v): return [np.asarray(p,float)[:,:2] for a,b,p in pickle.load(open(f'work/views/{n}.pkl','rb'))[v][1]]
SPAN={'7373':28.88,'7378w':35.79,'737_max8':35.92,'Airbus_A320_WTF-May-2012':34.10,'A320_sharklet-001-Jul-2014_1':35.80,'Airbus_A330_300-May-2012':60.30,'Airbus_A350-900-May-2012':64.75,'7779':71.76,'7474':64.44,'md11':51.97,'pdf_crj900_30':24.85,'pdf_q400_27':28.42,'7878':60.12,'7773er':64.80,'Airbus_A340-300-May-2012':60.30,'Airbus_A380-800-May-2012':79.75,'dc1030':50.39}
FR={'plain':('7373',0),'fence':('Airbus_A320_WTF-May-2012',2),'canted':('Airbus_A330_300-May-2012',2),'blended':('7378w',2),'split':('737_max8',2),'curved':('Airbus_A350-900-May-2012',2),'folding':('7779',2),'raked':('7878',1),
'a320':('A320_sharklet-001-Jul-2014_1',1),'quad':('7474',2),'tri':('md11',2),'rear':('pdf_crj900_30',0),'prop':('pdf_q400_27',0),'a340':('Airbus_A340-300-May-2012',2),'a380':('Airbus_A380-800-May-2012',1),'b777':('7773er',2),'dc10':('dc1030',1)}
def front(k):
    n,v=FR[k]; P=raw(n,v); A=np.vstack(P)
    # drop ground / dimension strokes: straight horizontals longer than 6% of span
    W=np.ptp(A[:,0])
    P=[p for p in P if not (np.ptp(p[:,1])<1e-3*W and np.ptp(p[:,0])>.045*W and len(p)<=3)]
    A=np.vstack(P); lo,hi=A.min(0),A.max(0); s=SPAN[n]/(hi[0]-lo[0]); c=(lo[0]+hi[0])/2
    return [np.c_[(p[:,0]-c)*s,(p[:,1]-lo[1])*s] for p in P]
if __name__=='__main__':
    im=[]
    for k in FR:
        P=front(k); q=38; H=int(11*q*1.75); g=np.full((H,1330,3),255,np.uint8)
        for x in range(0,36): cv2.line(g,(x*q,0),(x*q,H),(240,225,210) if x%5 else (220,180,140),1); 
        for y in range(0,20): cv2.line(g,(0,H-20-y*q),(1330,H-20-y*q),(240,225,210) if y%5 else (220,180,140),1)
        for p in P: cv2.polylines(g,[np.int32(np.c_[p[:,0]*q,H-20-p[:,1]*q]*8)],False,(90,40,0),1,cv2.LINE_AA,3)
        cv2.putText(g,k,(1200,30),0,.9,(0,0,255),2); im.append(g)
    while len(im)%2: im.append(im[0]*0+255)
    cv2.imwrite('work/s6.png',np.vstack([np.hstack(im[i:i+2]) for i in range(0,len(im),2)]))
