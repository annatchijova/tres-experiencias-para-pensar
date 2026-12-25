import json,glob,statistics as st
from collections import defaultdict
g=defaultdict(list)
for f in sorted(glob.glob('datos/amnesia/*.json')): d=json.load(open(f)); g[(d['mente'],d['q'],d['po'])].append(d)
out=[]
for k,v in sorted(g.items()):
    a={'mente':'PR'[k[0]],'q':k[1],'po':k[2],'n':len(v),'cadena':[round(st.median(d['serie'][z][0] for d in v),4) for z in range(4)],'evita':[round(st.median(d['serie'][z][1]/d['serie'][z][2]-1 for d in v),3) for z in range(4)],'menos':[sum(d['serie'][z][1]<d['serie'][z][2] for d in v) for z in range(4)],'viv':[st.median(d['serie'][z][3] for d in v) for z in range(4)]}; out.append(a); print(a)
json.dump(out,open('datos/amnesia.json','w'))
