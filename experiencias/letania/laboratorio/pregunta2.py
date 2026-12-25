"""Descriptivo posterior a ver los datos: el destino de un trazo segun cuanto de su significado estaba fuera del sector perdido."""
import json,glob
from collections import defaultdict
B=defaultdict(list); fil=[]
for f in sorted(glob.glob('datos/crudo/D_*.json')):
    d=json.load(open(f)); off=d['off']; s=d['serie']; ut=sum(s[0]['uso'])
    for w in range(1,13):
        if s[0]['uso'][w-1]/ut<.03: continue
        en=sum(s[0]['PRO'][t][w] for t in range(8)); to=sum(s[0]['PRO'][t][w] for t in range(24)); c=en/to
        fuera=(to-en)/24
        dom=lambda z:sum(max(range(1,13),key=lambda q:s[z]['PRO'][t][q])==w for t in range(8))
        fil.append((d['mente'],d['quita'],c,dict(seed=d['seed'],w=w,u0=s[0]['uso'][w-1]/ut,u4=s[4]['uso'][w-1]/sum(s[4]['uso']),u12=s[8]['uso'][w-1]/sum(s[8]['uso']),u24=s[12]['uso'][w-1]/sum(s[12]['uso']),d0=dom(0),d12=dom(8),d20=dom(11),d24=dom(12),e2=sum(s[2]['COM'][w-1][1+(t+off)%24] for t in range(8)),e0=sum(s[0]['COM'][w-1][1+(t+off)%24] for t in range(8)),serie=[z['uso'][w-1]/sum(z['uso']) for z in s])))
res=[]
for m in (0,1):
    for q in (1,0):
        for lo,hi,n in ((.9,1.01,'dentro: 90% o mas'),(.6,.9,'a caballo: 60 a 90%'),(.2,.6,'borde: 20 a 60%')):
            v=[x for a,b,c,x in fil if a==m and b==q and lo<=c<hi]
            if not v: continue
            r=dict(mente='PR'[m],quita=q,grupo=n,n=len(v),vivos12=sum(x['u12']>=.01 for x in v),vivos24=sum(x['u24']>=.01 for x in v),recupera=sum(x['d20']>=max(1,x['d0']/2) for x in v),u0=round(sum(x['u0'] for x in v)/len(v),3),u12=round(sum(x['u12'] for x in v)/len(v),3),u24=round(sum(x['u24'] for x in v)/len(v),3),serie=[round(sum(x['serie'][z] for x in v)/sum(x['serie'][0] for x in v),4) for z in range(13)]); res.append(r); print(r)
json.dump(res,open('datos/pregunta2.json','w'),ensure_ascii=False)
