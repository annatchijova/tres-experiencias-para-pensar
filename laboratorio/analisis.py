"""Lee datos/crudo/*.json, contrasta las predicciones selladas y escribe datos/resumen.json y datos/veredictos.md.
Unidad de analisis: el mundo. Se informan conteos, medianas y rangos; no hay p-valores porque las diferencias
que se afirman son de casi todos los mundos o no se afirman."""
import json,glob,math,itertools,statistics as st,sys
from collections import defaultdict,Counter
D=defaultdict(list)
for f in sorted(glob.glob('datos/crudo/*.json')):
    d=json.loads(open(f).read().replace('-nan','0').replace('nan','0')); D[d['exp']].append(d)   # nan: mundo extinguido, sin encuentros que promediar
print({k:len(v) for k,v in D.items()},file=sys.stderr)
med=lambda x:st.median(x) if x else None
rng=lambda x:[min(x),max(x)] if x else None
r=lambda x,n=4:None if x is None else round(x,n)
MN='PR'; out={}; V=[]
def ver(k,ok,txt): V.append((k,ok,txt)); print(k,'SE CUMPLE' if ok else 'NO SE CUMPLE',txt)
# comunica: al cambiar los trazos por otros al azar el exito cae a la mitad o menos (y habia algun exito que perder)
com=lambda d:d['do_n']>0.05 and d['do_r']<=d['do_n']/2
def corr(I,n,f=24,c=12): return max(0,I-(f-1)*(c-1)/(2*max(n,1)*math.log(2)))   # sesgo de muestra chica, Miller-Madow

# ---------- A
if D['A']:
    b=[d for d in D['A'] if d['cs']==.05 and d['ca']==.25]
    g=defaultdict(list)
    for d in b: g[(d['mente'],d['canal'],d['q'])].append(d)
    est=lambda d:'extinto' if d['viv']==0 else 'com' if com(d) else ('balb' if d['habla']>.5 else ('calla' if d['habla']<.1 else 'medio'))
    out['A']=[{'mente':MN[k[0]],'canal':k[1],'q':k[2],'n':len(v),'est':dict(Counter(est(d) for d in v)),'viv':med([d['viv'] for d in v]),'exito':r(med([d['exito'] for d in v])),'habla':r(med([d['habla'] for d in v])),'neto':r(med([d['neto'] for d in v])),'do_r':r(med([d['do_r'] for d in v]))} for k,v in sorted(g.items())]
    for a in out['A']: print(a,file=sys.stderr)
    q1=[sum(com(d) for d in g[(m,0,.1)]) for m in (0,1)]; ver('A1',min(q1)>=11,f'comunican P {q1[0]}/12, R {q1[1]}/12')
    c0=[sum(com(d) for d in g[(m,c,.1)]) for m in (0,1) for c in (1,2)]; ver('A2',sum(c0)==0,f'comunican {sum(c0)}/48')
    u=[g[(m,0,1)] for m in (0,1)]; ver('A3',sum(com(d) for v in u for d in v)==0 and all(d['habla']>.5 for d in u[0]) and all(d['habla']<.1 for d in u[1]),f"comunican {sum(com(d) for v in u for d in v)}/24; habla P {r(med([d['habla'] for d in u[0]]),2)}, R {r(med([d['habla'] for d in u[1]]),3)}")
    m5={q:sum(com(d) for d in g[(1,0,q)]) for q in (.2,.3)}; ver('A5',any(0<x<12 for x in m5.values()),f'R comunica con q=0,2: {m5[.2]}/12; q=0,3: {m5[.3]}/12')
    c=defaultdict(list)
    for d in D['A']:
        if d['canal']==0 and d['q']==.1 and d['seed']<=1006: c[(d['mente'],d['cs'],d['ca'])].append(d)
    out['costos']=[{'mente':MN[k[0]],'cs':k[1],'ca':k[2],'n':len(v),'com':sum(com(d) for d in v),'extintos':sum(d['viv']==0 for d in v),'habla':r(med([d['habla'] for d in v]),2),'viv':med([d['viv'] for d in v])} for k,v in sorted(c.items())]
    for a in out['costos']: print(a,file=sys.stderr)
    f=lambda cs,ca:sum(com(d) for m in (0,1) for d in c[(m,cs,ca)]); ver('A4',any(a['com']==0 for a in out['costos']) and f(.05,.5)<f(.4,.25),f'nacen {f(.05,.5)}/12 con actuar a 0,5 y {f(.4,.25)}/12 con hablar a 0,4')
# ---------- B
if D['B']:
    out['B']={}
    for m in (0,1):
        v=[d for d in D['B'] if d['mente']==m]; fin=[d['serie'][-1] for d in v]
        co=[sum(a==b for a,b in zip(x['mapa'],y['mapa']))/24 for x,y in itertools.combinations(fin,2)]
        brecha=lambda d,t:next((s['U'][0]-s['U'][4])/s['U'][0] for s in d['serie'] if s['t']==t)
        pal=lambda s:sum(1 for u in s['uso'] if u/sum(s['uso'])>=.03)
        out['B'][MN[m]]={'n':len(v),'coinc':r(st.mean(co)),'b4':[r(brecha(d,4000)) for d in v],'b12':[r(brecha(d,12000)) for d in v],'palabras4':[pal(d['serie'][1]) for d in v],'palabras12':[pal(s) for s in fin],'malent':r(med([s['malent'] for s in fin])),
          'U':[[r(med([d['serie'][k]['U'][z] for d in v])) for z in range(5)] for k in range(6)],'t':[s['t'] for s in v[0]['serie']],'exito':[r(med([d['serie'][k]['exito'] for d in v])) for k in range(6)],
          'antes':[r(s['lin_antes_de_vivos']) for s in fin],'edad':[r(s['lin_edad']/145,1) for s in fin],'prof':[s['lin_prof'] for s in fin],'distintos':[s['lin_distintos'] for s in fin],'gen':r(med([s['gen'] for s in fin]),1)}
        print(MN[m],out['B'][MN[m]],file=sys.stderr)
    B=out['B']; ver('B1',max(B[k]['coinc'] for k in 'PR')<=.15,f"coincidencia media P {B['P']['coinc']}, R {B['R']['coinc']} (azar 0,083)")
    n=[sum(x>0 for x in B[k]['b4']) for k in 'PR']; a=[sum(y<x for x,y in zip(B[k]['b4'],B[k]['b12'])) for k in 'PR']; ver('B2',min(n)>=11 and min(a)>=7,f"brecha positiva P {n[0]}/12, R {n[1]}/12; se achica en P {a[0]}/12, R {a[1]}/12; mediana P {med(B['P']['b4'])} a {med(B['P']['b12'])}, R {med(B['R']['b4'])} a {med(B['R']['b12'])}")
    ver('B3',min(min(B[k]['antes']) for k in 'PR')>.95,f"minimo P {min(B['P']['antes'])}, R {min(B['R']['antes'])}")
# ---------- C
if D['C']:
    g=defaultdict(dict)
    for d in D['C']: g[(d['mente'],d['q'],d['po'])][(d['seed'],d['era'])]=d
    out['C']=[]
    for k,v in sorted(g.items()):
        S=sorted({s for s,e in v if (s,0) in v and (s,1) in v}); e=[v[(s,1)] for s in S]; t=[v[(s,0)] for s in S]
        out['C'].append({'mente':MN[k[0]],'q':k[1],'po':k[2],'n':len(S),'U':r(med([d['U_antes'] for d in e])),'fin':r(med([d['cad_fin'] for d in e])),'viv_fin':med([d['viv_fin'] for d in e]),
          'era':[r(med([d['serie'][z][0] for d in e]),6) for z in range(7)],'gem':[r(med([d['serie'][z][0] for d in t]),6) for z in range(7)],'era_min':[r(min(d['serie'][z][0] for d in e),6) for z in range(7)],'era_max':[r(max(d['serie'][z][0] for d in e),6) for z in range(7)],
          'x10':[sum(a['serie'][z][0]>=10*b['serie'][z][0] for a,b in zip(e,t)) for z in range(7)],
          'm_era':[r(med([d['serie'][z][1] for d in e])) for z in range(7)],'m_gem':[r(med([d['serie'][z][1] for d in t])) for z in range(7)],'m_menos':[sum(a['serie'][z][1]<b['serie'][z][1] for a,b in zip(e,t)) for z in range(7)],'m_rel':[r(med([a['serie'][z][1]/b['serie'][z][1]-1 for a,b in zip(e,t)])) for z in range(7)],'m_fin':r(med([d['m_fin'] for d in e])),'tl':med([d['tl'] for d in e])})
        print(out['C'][-1],file=sys.stderr)
    C={(c['mente'],c['q'],c['po']):c for c in out['C']}
    mx=max(c['era_max'][1] for c in out['C'] if c['q']==.1); ver('C1',mx<.01,f'maxima cadena a una generacion con q=0,1: {mx}')
    a=[C[('R',1,p)] for p in (.04,.16)]; ver('C2',all(c['x10'][1]>=10 for c in a) and all(c['x10'][4]<10 for c in a),f"R q=1, 10 veces o mas: +1 gen {[c['x10'][1] for c in a]}, +4 gen {[c['x10'][4] for c in a]} de 12")
    x=C[('R',1,.16)]; y=C[('R',.1,.16)]; ver('C3',x['m_rel'][0]<=-.1 and y['m_rel'][0]>-.1,f"muertes frente al gemelo: q=1 {x['m_rel'][0]:+.3f}, q=0,1 {y['m_rel'][0]:+.3f}")
    dos=[c for c in out['C'] if c['U']>=.2 and c['x10'][1]>=6]; ver('C4',not dos,f"condiciones con ambas cosas: {[(c['mente'],c['q'],c['po'],c['x10'][1],c['era'][1]) for c in dos]}")
# ---------- D
if D['D']:
    out['D']={}
    for m in (0,1):
        for qi in (0,1):
            v=[d for d in D['D'] if d['mente']==m and d['quita']==qi]; W=[]; vuelta=[]
            for d in v:
                s0=d['serie'][0]; off=d['off']; ut=sum(s0['uso'])
                for w in range(1,13):
                    en=sum(s0['PRO'][t][w] for t in range(8)); to=sum(s0['PRO'][t][w] for t in range(24))
                    if s0['uso'][w-1]/ut>=.03 and en/to>=.6:
                        W.append({'seed':d['seed'],'w':w,'uso':[s['uso'][w-1]/sum(s['uso']) for s in d['serie']],'ent':[sum(s['COM'][w-1][1+(t+off)%24] for t in range(8)) for s in d['serie']],'dir':[sum(s['PRO'][t][w] for t in range(8))/8 for s in d['serie']]})
                mod=lambda s,t:max(range(1,13),key=lambda w:s['PRO'][t][w])
                vuelta.append(sum(mod(d['serie'][11],t)==mod(s0,t) for t in range(8))/8)
            G=[s['g'] for s in v[0]['serie']]
            out['D'][MN[m]+str(qi)]={'mundos':len(v),'palabras':len(W),'g':G,'uso':[r(med([w['uso'][z]/w['uso'][0] for w in W])) for z in range(13)],'ent':[r(med([w['ent'][z]/w['ent'][0] for w in W])) for z in range(13)],'entabs':[r(med([w['ent'][z] for w in W])) for z in range(13)],'dir':[r(med([w['dir'][z]/w['dir'][0] for w in W])) for z in range(13)],
               'caidas3':sum(w['uso'][3]/w['uso'][0]<.1 for w in W),'viven12':sum(w['uso'][8]>=.01 for w in W),'vuelta':[r(x,3) for x in vuelta],'vueltaMed':r(st.mean(vuelta),3)}
            print(MN[m],qi,out['D'][MN[m]+str(qi)],file=sys.stderr)
    X=out['D']; k=[X[a]['caidas3'] for a in ('P1','R1')]; n=[X[a]['palabras'] for a in ('P1','R1')]; ver('D1',sum(k)/sum(n)>.8,f'P {k[0]}/{n[0]}, R {k[1]}/{n[1]}')
    d2=[X[a]['ent'][2]-X[a]['uso'][2] for a in ('P1','R1')]; ver('D2',max(d2)<=.05,f"a 2 generaciones, resto de uso P {X['P1']['uso'][2]} R {X['R1']['uso'][2]}; resto de comprension P {X['P1']['ent'][2]} R {X['R1']['ent'][2]}")
    ver('D3',X['R1']['vueltaMed']<.5,f"sector que recupera su palabra 8 generaciones despues de volver: R {X['R1']['vueltaMed']} (sin quitar nada: {X['R0']['vueltaMed']}); P {X['P1']['vueltaMed']} (sin quitar nada: {X['P0']['vueltaMed']})")
# ---------- E
if D['E']:
    g=defaultdict(list)
    for d in D['E']: d['orden']=d['habla']*corr(d['Icm'],d['habla']*d['viv']*300); d['accion']=d['habla']*corr(d['Ima'],d['habla']*d['viv']*300,12,26); g[(d['mente'],d['mundo'])].append(d)
    out['E']=[{'mente':MN[k[0]],'mundo':k[1],'n':len(v),**{x:r(med([d[x] for d in v])) for x in ('habla','exito','orden','accion','do_n','do_r','viv')},'ordenmax':r(max(d['orden'] for d in v))} for k,v in sorted(g.items())]
    for a in out['E']: print(a,file=sys.stderr)
    x=max(a['ordenmax'] for a in out['E'] if a['mundo']==1); ver('E1',x<.05,f'maximo {x} bits por encuentro')
# ---------- F
if D['F']:
    g=defaultdict(list)
    for d in D['F']:
        for s in d['serie']: n=s['habla']*s['viv']*145; s['orden']=s['habla']*corr(s['Icm'],n); s['accion']=s['habla']*corr(s['Ima'],n,12,26); s['pal']=len(set(s['mapa']))
        g[(d['mente'],d['modo'])].append(d)
    out['F']=[]
    for k,v in sorted(g.items()):
        L=len(v[0]['serie']); a={'mente':MN[k[0]],'modo':k[1],'n':len(v),'g':[s['g'] for s in v[0]['serie']]}
        for x in ('habla','orden','accion','exito','viv','pal','do_n','do_r'): a[x]=[r(med([d['serie'][z][x] for d in v])) for z in range(L)]
        a['mundos']=[[r(s['orden'],3) for s in d['serie']] for d in v]; a['hablamin']=[r(min(d['serie'][z]['habla'] for d in v)) for z in range(L)]
        a['testigos']=[max(d['serie'][z]['testigos'] for d in v) for z in range(L)]
        # cuanto del reparto de trazos original sigue igual
        a['igual']=[r(med([sum(x==y for x,y in zip(d['serie'][0]['mapa'],d['serie'][z]['mapa']))/24 for d in v]),3) for z in range(L)]
        out['F'].append(a); print({q:w for q,w in a.items() if q!='mundos'},file=sys.stderr)
    at=lambda d,gg:next(s for s in d['serie'] if s['g']==gg)
    R2=g[(1,2)]; P2=g[(0,2)]; a=sum(at(d,20)['habla']>.9 and at(d,20)['Icm']>.5 for d in R2); ver('F1',a>=10,f'{a}/{len(R2)}'); b=sum(at(d,20)['Icm']<.05 for d in P2); ver('F2',b>=10,f'{b}/{len(P2)}')
    c=sum(at(d,60)['habla']>.9 for d in R2); p=[len(set(at(d,z)['mapa'])) for d in R2 for z in (0,60)]; ver('F3',c>=8 and med(p[1::2])<med(p[0::2]),f'{c}/{len(R2)}; palabras {med(p[0::2])} a {med(p[1::2])}')
json.dump(out,open('datos/resumen.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump([{'k':k,'ok':ok,'txt':t} for k,ok,t in V],open('datos/veredictos.json','w'),ensure_ascii=False,indent=1)
