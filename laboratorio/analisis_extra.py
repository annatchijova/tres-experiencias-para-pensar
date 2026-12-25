"""Exploratorio G: por que sigue el habla que nadie oye. Agrega G y P2 a datos/resumen.json."""
import json,glob,statistics as st
from collections import defaultdict
g=defaultdict(list)
for f in sorted(glob.glob('datos/extra/G_*.json')):
    d=json.loads(open(f).read().replace('-nan','0').replace('nan','0')); g[(d['ojos'],d['imita'],d['demora'],d['cs'])].append(d)
out=[]
for k,v in sorted(g.items()):
    a={'ojos':k[0],'imita':k[1],'demora':k[2],'cs':k[3],'n':len(v),'sigue':sum(d['serie'][19][1]>.9 and d['serie'][19][2]>.5 for d in v),'habla':[round(st.median(d['serie'][z][1] for d in v),3) for z in range(20)],'orden':[round(st.median(d['serie'][z][2] for d in v),3) for z in range(20)],'viv':[st.median(d['serie'][z][4] for d in v) for z in range(20)],'vivmin':min(min(s[4] for s in d['serie']) for d in v)}
    out.append(a); print(k,'n',a['n'],'sigue',a['sigue'],'habla g1,2,3,5,10,20',[a['habla'][z] for z in (0,1,2,4,9,19)],'orden20',a['orden'][19],'viv',a['viv'][19],a['vivmin'])
h=defaultdict(list)
for f in sorted(glob.glob('datos/extra/H_*.json')):
    d=json.loads(open(f).read().replace('-nan','0').replace('nan','0')); h[d['cs']].append(d)
H=[{'cs':k,'n':len(v),'sigue':sum(d['serie'][39][1]>.9 and d['serie'][39][2]>.5 for d in v),'habla':[round(st.median(d['serie'][z][1] for d in v),3) for z in range(40)],'orden':[round(st.median(d['serie'][z][2] for d in v),3) for z in range(40)]} for k,v in sorted(h.items())]
for a in H: print('instalada, costo',a['cs'],'n',a['n'],'sigue',a['sigue'],'habla',[a['habla'][z] for z in (9,10,11,12,14,19,39)],'orden',[a['orden'][z] for z in (9,19,39)])
r=json.load(open('datos/resumen.json')); r['H']=H; r['G']=out; r['P2']=json.load(open('datos/pregunta2.json')); json.dump(r,open('datos/resumen.json','w'),ensure_ascii=False,separators=(',',':'))
