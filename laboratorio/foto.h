
/* foto y vuelta atras de todo lo que afecta el futuro */
static struct { u32 r[4]; int t,nid,off,al,nor; int a[7][N]; double en[N]; double S[N][NP][NS],L[N][NS][NA],V[N][NP][NA]; int tg[N][NS],dp[N][NS]; double P[NPAR]; } F[2];
static void foto(int k){ memcpy(F[k].r,rng,sizeof rng); F[k].t=tick;F[k].nid=nextId;F[k].off=off;F[k].al=alive_n;F[k].nor=nOrig;
  int*s[6]={occ,id,par,born,life,gen}; for(int i=0;i<6;i++) memcpy(F[k].a[i],s[i],sizeof occ); memcpy(F[k].en,en,sizeof en);
  memcpy(F[k].S,S,sizeof S);memcpy(F[k].L,L,sizeof L);memcpy(F[k].V,V,sizeof V);memcpy(F[k].tg,tag,sizeof tag);memcpy(F[k].dp,dep,sizeof dep);memcpy(F[k].P,P,sizeof P); }
static void vuelta(int k){ memcpy(rng,F[k].r,sizeof rng); tick=F[k].t;nextId=F[k].nid;off=F[k].off;alive_n=F[k].al;nOrig=F[k].nor;
  int*s[6]={occ,id,par,born,life,gen}; for(int i=0;i<6;i++) memcpy(s[i],F[k].a[i],sizeof occ); memcpy(en,F[k].en,sizeof en);
  memcpy(S,F[k].S,sizeof S);memcpy(L,F[k].L,sizeof L);memcpy(V,F[k].V,sizeof V);memcpy(tag,F[k].tg,sizeof tag);memcpy(dep,F[k].dp,sizeof dep);memcpy(P,F[k].P,sizeof P); }

