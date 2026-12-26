import sys,ezdxf,collections
from ezdxf import recover
f=sys.argv[1]
try:
    d,_=recover.readfile(f); m=d.modelspace()
    c=collections.Counter(e.dxftype() for e in m)
    from ezdxf import bbox
    b=bbox.extents(m,fast=True)
    print(f, dict(c.most_common(7)), [round(x) for x in (*b.extmin[:2],*b.extmax[:2])], 'units',d.header.get('$INSUNITS'), 'layers',len(d.layers))
except Exception as e: print(f,'ERR',repr(e)[:150])
