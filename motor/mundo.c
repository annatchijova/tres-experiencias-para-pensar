/* mundo.c -- el mundo y sus habitantes.
 *
 * Un solo archivo, sin bibliotecas. Se compila dos veces: nativo para el laboratorio y
 * WebAssembly para el observatorio. Solo usa + - * / y comparaciones sobre double, asi que
 * las dos versiones producen la misma historia bit a bit (hay una prueba que lo verifica).
 *
 * Los habitantes no tienen acceso a ningun nombre. Para ellos un trazo es un indice, una
 * condicion es una posicion en un anillo y una accion es otra posicion. Los nombres en
 * castellano de este archivo son del que mira, no de ellos.
 */
typedef unsigned int  u32;
typedef unsigned long long u64;
#define EXPORT __attribute__((visibility("default")))

#define W  40
#define H  26
#define N  (W*H)
#define R  24             /* posiciones del anillo */
#define NP (R+1)          /* condiciones: anillo + presagio */
#define OMEN R
#define M  12             /* trazos disponibles */
#define NS (M+1)          /* 0 = callarse */
#define NA (R+2)          /* 0 = seguir en lo suyo, 1..R = anillo, R+1 = resguardarse */
#define REST 0
#define SHEL (R+1)
#define MAXSEAS 4
#define NLOG 512
#define MAXORIG 400000

/* ---------- parametros ---------- */
enum {
  P_SEED, P_CHANNEL,      /* 0 normal, 1 cortado, 2 revuelto */
  P_SEE,                  /* prob. de que el que responde tambien vea la condicion */
  P_IMIT, P_BETA,         /* 0 los jovenes no miran, 1 miran */
  P_G, P_CA, P_CS, P_CQ, P_D,
  P_PHI, P_W0, P_SIL0, P_REST0, P_EPS, P_NU,
  P_POMEN, P_POMEN_S, P_LETHAL,
  P_FOR0, P_FOR1, P_EREP, P_ECH, P_EMAX, P_LMIN, P_LMAX, P_YOUTH,
  P_ARC_T, P_ARC_A, P_ARC_N, P_ARC_END,
  P_FOUND,                /* densidad fundadora */
  P_S0T, P_S0D, P_S1T, P_S1D, P_S2T, P_S2D, P_S3T, P_S3D,
  P_QF,                   /* q: peso de lo que se vio fallar frente a lo que se vio funcionar */
  P_SHARP,                /* 0 elige en proporcion a lo vivido; 1 regulariza: en proporcion al cuadrado */
  P_OMEN_OFF,             /* desde este momento no hay mas presagios (0 = nunca) */
  NPAR
};
static double P[NPAR];

/* ---------- estado ---------- */
static u32 rng[4];
static int  tick, nextId, off, alive_n;
static int  occ[N], id[N], par[N], born[N], life[N], gen[N];
static double en[N];
static double S[N][NP][NS];      /* condicion -> trazo   */
static double L[N][NS][NA];      /* trazo     -> accion  */
static double V[N][NP][NA];      /* condicion vista -> accion (solo mundos con ojos) */

/* ---------- instrumentos: el mundo nunca los lee ---------- */
static int  tag[N][NS], dep[N][NS];         /* linaje de cada trazo en cada cabeza */
static int  origT[MAXORIG], nOrig;
static double cnt[32];
static double jSA[NS][NA], jPS[NP][NS], jPA[NP][NA], jPSA[NP][NS][NA];
static int  bita[NLOG][8]; static int logn;

static void zero(void *p, u64 n){ unsigned char *c = p; for(u64 i=0;i<n;i++) c[i]=0; }

static u32 rnext(u32 *s){                    /* sfc32 */
  u32 t = s[0]+s[1]+s[3]; s[3]++;
  s[0] = s[1]^(s[1]>>9); s[1] = s[2]+(s[2]<<3); s[2] = (s[2]<<21)|(s[2]>>11); s[2] += t; return t;
}
static double ru(void){ return (double)rnext(rng) * (1.0/4294967296.0); }
static int ri(int n){ return (int)(((u64)rnext(rng) * (u64)n) >> 32); }

static int nb(int c, int k){                 /* vecino k (0..7) sobre un toro */
  static const int dx[8]={-1,0,1,-1,1,-1,0,1}, dy[8]={-1,-1,-1,0,0,1,1,1};
  int x=c%W, y=c/W; x=(x+dx[k]+W)%W; y=(y+dy[k]+H)%H; return y*W+x;
}
static int cdist(int a,int b){ int d=a-b; if(d<0)d=-d; return d>R-d?R-d:d; }
static int need(int th){ return (th+off)%R; }   /* que accion pide cada condicion */
static double gain(int th,int a){               /* a en 1..R */
  double d=cdist(a-1,need(th)); double g=1.0-d/P[P_D]; return g>0?P[P_G]*g:0;
}
static int inseason(int t){
  for(int k=0;k<MAXSEAS;k++){ int s=(int)P[P_S0T+2*k], d=(int)P[P_S0D+2*k];
    if(d>0 && t>=s && t<s+d) return 1; }
  return 0;
}
static int arc_gone(int th,int t){
  int n=(int)P[P_ARC_N]; if(n<=0||t<(int)P[P_ARC_T]) return 0;
  if(P[P_ARC_END]>0 && t>=(int)P[P_ARC_END]) return 0;
  int d=(th-(int)P[P_ARC_A]+R)%R; return d<n;
}
static int choose(const double *w0,int n){
  double w[NA], s=0; int q=P[P_SHARP]>0; for(int i=0;i<n;i++){ w[i]=q?w0[i]*w0[i]:w0[i]; s+=w[i]; }
  double u=ru()*s; for(int i=0;i<n;i++){ u-=w[i]; if(u<0) return i; } return n-1;
}
static const double KER[3]={1.0,0.5,0.15};
static void floor_row(double*w,int n){ double e=P[P_EPS]; for(int i=0;i<n;i++) if(w[i]<e) w[i]=e; }
/* olvidar es volver al estado ingenuo con el que se nace; w[0] es callarse o seguir en lo suyo */
static void decay(double*w,int n,double phi,double inert){
  w[0]+=phi*(inert-w[0]); for(int i=1;i<n;i++) w[i]+=phi*(P[P_W0]-w[i]); }

/* refuerzo de una fila de acciones; las del anillo generalizan a sus vecinas */
static void learnA(double*w,int a,double r){
  decay(w,NA,P[P_PHI],P[P_REST0]);
  if(a>=1&&a<=R){ for(int k=-2;k<=2;k++) w[1+(a-1+k+R)%R]+=r*KER[k<0?-k:k]; }
  else w[a]+=r;
  floor_row(w,NA);
}
/* refuerzo del que habla; condiciones parecidas generalizan */
static void learnS(double (*s)[NS],int th,int m,double r){
  if(th==OMEN){ decay(s[th],NS,P[P_PHI],P[P_SIL0]); s[th][m]+=r; floor_row(s[th],NS); return; }
  for(int k=-2;k<=2;k++){ int q=(th+k+R)%R; double kk=KER[k<0?-k:k];
    decay(s[q],NS,P[P_PHI]*kk,P[P_SIL0]);
    s[q][m]+=r*kk; floor_row(s[q],NS); }
}

static void newborn(int c,int parent,int g,double e){
  occ[c]=1; id[c]=++nextId; par[c]=parent; born[c]=tick; gen[c]=g; en[c]=e;
  life[c]=(int)P[P_LMIN]+ri((int)(P[P_LMAX]-P[P_LMIN])+1);
  double w0=P[P_W0];
  for(int p=0;p<NP;p++){ for(int m=0;m<NS;m++) S[c][p][m]=w0; S[c][p][0]=P[P_SIL0];
                         for(int a=0;a<NA;a++) V[c][p][a]=w0; V[c][p][REST]=P[P_REST0]; }
  for(int m=0;m<NS;m++){ for(int a=0;a<NA;a++) L[c][m][a]=w0; L[c][m][REST]=P[P_REST0]; tag[c][m]=0; dep[c][m]=0; }
  alive_n++; cnt[0]++;
}
static void die(int c,int why){ occ[c]=0; alive_n--; cnt[1+why]++; }   /* 0 vejez 1 hambre 2 temporada */

static void lineage(int i,int j,int m){                 /* instrumento */
  if(!tag[i][m]&&!tag[j][m]){ if(nOrig<MAXORIG-1){ nOrig++; origT[nOrig]=tick; } tag[i][m]=tag[j][m]=nOrig; }
  else if(!tag[i][m]){ tag[i][m]=tag[j][m]; dep[i][m]=dep[j][m]+1; }
  else if(!tag[j][m]){ tag[j][m]=tag[i][m]; dep[j][m]=dep[i][m]+1; }
}

static void encounter(int i){
  int cand[8],nc=0; for(int k=0;k<8;k++){ int q=nb(i,k); if(occ[q]) cand[nc++]=q; }
  if(!nc) return;
  int j=cand[ri(nc)], th, seas=inseason(tick);
  double po=seas?P[P_POMEN_S]:P[P_POMEN];
  if(P[P_OMEN_OFF]>0 && tick>=(int)P[P_OMEN_OFF]) po=0;
  if(ru()<po) th=OMEN; else { th=ri(R); if(arc_gone(th,tick)) return; }

  int m=choose(S[i][th],NS), heard=m, ch=(int)P[P_CHANNEL];
  if(m){ if(ch==1) heard=0; else if(ch==2) heard=1+ri(M); else if(ru()<P[P_NU]) heard=1+ri(M); }
  int sees = P[P_SEE]>0 && ru()<P[P_SEE];
  int a=REST, engaged=(heard||sees);
  if(engaged){ double w[NA]; for(int q=0;q<NA;q++) w[q]=(heard?L[j][heard][q]:0)+(sees?V[j][th][q]:0); a=choose(w,NA); }

  double ri_=0, rj=0; int good=0, hit=0;
  double ei=0, ej=0;
  if(m) ei-=P[P_CS];
  if(th==OMEN){
    if(seas){
      if(a==SHEL){ rj=ri_=1.0; good=1; }
      else { rj=ri_=-1.0; hit=1; if(a!=REST) ej-=P[P_CA]; }
    } else { if(a==SHEL) ej-=P[P_CQ]; else if(a!=REST) ej-=P[P_CA]; }
  } else {
    if(a==SHEL) ej-=P[P_CQ];
    else if(a!=REST){ double g=gain(th,a); ej+=g-P[P_CA]; ei+=g; good=g>0; }
  }
  ri_+=ei; rj+=ej; en[i]+=ei; en[j]+=ej;

  /* consecuencias -> disposiciones */
  if(m || ri_<0) { if(ri_!=0) learnS(S[i],th,m,ri_); }
  if(engaged && rj!=0){ if(heard) learnA(L[j][heard],a,rj); if(sees) learnA(V[j][th],a,rj); }
  if(m && heard==m && good) lineage(i,j,m);

  /* los jovenes miran */
  int im=(int)P[P_IMIT]; int young=(int)P[P_YOUTH]; double be=P[P_BETA]*(good?1.0:P[P_QF]);
  if(im && be>0) for(int k=0;k<8;k++){ int b=nb(j,k);
    if(!occ[b]||b==i||tick-born[b]>=young) continue;
    learnS(S[b],th,m,be);                     /* tambien se ve que el testigo se callo (m=0) */
    if(m){ if(ch==0) learnA(L[b][m],a,be);
           if(!tag[b][m]&&tag[i][m]){ tag[b][m]=tag[i][m]; dep[b][m]=dep[i][m]+1; } }
    if(P[P_SEE]>0) learnA(V[b][th],a,be);
  }

  /* instrumentos */
  cnt[4]++; if(m) cnt[5]++; if(heard&&a!=REST) cnt[6]++; if(good) cnt[7]++;
  if(heard&&a!=REST&&!good) cnt[8]++;
  cnt[9]+=ei+ej;
  if(th==OMEN){ cnt[10]++; if(m) cnt[11]++; if(a==SHEL) cnt[12]++; if(hit) cnt[13]++; }
  else { cnt[14]++; cnt[15]+=ei+ej; if(a==SHEL) cnt[16]++; }
  jSA[m][a]++; jPS[th][m]++; jPA[th][a]++; jPSA[th][m][a]++;
  int *g=bita[logn%NLOG]; g[0]=i;g[1]=j;g[2]=th;g[3]=m;g[4]=heard;g[5]=a;g[6]=good;g[7]=hit; logn++;

  if(hit && ru()<P[P_LETHAL]) die(j,2);
}

static void demography(void){
  for(int c=0;c<N;c++){ if(!occ[c]||born[c]==tick) continue;
    int o=0; for(int k=0;k<8;k++) o+=occ[nb(c,k)];
    en[c]+=P[P_FOR1]*(1.0-o*0.125)-P[P_FOR0]; if(en[c]>P[P_EMAX]) en[c]=P[P_EMAX];
    if(tick-born[c]>=life[c]){ die(c,0); continue; }
    if(en[c]<=0){ die(c,1); continue; }
    if(en[c]>P[P_EREP]){ int e[8],ne=0; for(int k=0;k<8;k++){ int q=nb(c,k); if(!occ[q]) e[ne++]=q; }
      if(ne){ en[c]-=P[P_ECH]; newborn(e[ri(ne)],id[c],gen[c]+1,P[P_ECH]); } }
  }
}

/* ---------- interfaz ---------- */
EXPORT double* w_params(void){ return P; }
EXPORT int w_npar(void){ return NPAR; }
EXPORT void w_defaults(void){
  zero(P,sizeof P);
  P[P_SEED]=1; P[P_IMIT]=1; P[P_QF]=0.1; P[P_BETA]=1; P[P_G]=1; P[P_CA]=0.25; P[P_CS]=0.05; P[P_CQ]=0.25; P[P_D]=4;
  P[P_PHI]=0.02; P[P_W0]=0.05; P[P_SIL0]=0.5; P[P_REST0]=1.0; P[P_EPS]=0.01; P[P_NU]=0.01;
  P[P_POMEN]=0.04; P[P_POMEN_S]=0.25; P[P_LETHAL]=0.05;
  P[P_FOR0]=0.2; P[P_FOR1]=0.6; P[P_EREP]=20; P[P_ECH]=8; P[P_EMAX]=40; P[P_LMIN]=140; P[P_LMAX]=260; P[P_YOUTH]=40;
  P[P_FOUND]=0.4;
}
EXPORT void w_reset_counters(void){ zero(cnt,sizeof cnt); zero(jSA,sizeof jSA); zero(jPS,sizeof jPS); zero(jPA,sizeof jPA); zero(jPSA,sizeof jPSA); }
EXPORT void w_init(void){
  u32 s=(u32)P[P_SEED]; rng[0]=s*2654435761u; rng[1]=s^0x9e3779b9u; rng[2]=0x5f3759dfu; rng[3]=1;
  for(int i=0;i<64;i++) rnext(rng);
  zero(occ,sizeof occ); zero(id,sizeof id); zero(par,sizeof par); zero(born,sizeof born); zero(life,sizeof life);
  zero(gen,sizeof gen); zero(en,sizeof en); zero(S,sizeof S); zero(L,sizeof L); zero(V,sizeof V);
  zero(tag,sizeof tag); zero(dep,sizeof dep); zero(bita,sizeof bita); logn=0; nOrig=0; nextId=0; alive_n=0; tick=0;
  w_reset_counters(); off=ri(R);
  for(int c=0;c<N;c++) if(ru()<P[P_FOUND]){ newborn(c,0,0,10.0+ru()*10.0); }
  for(int c=0;c<N;c++) if(occ[c]) born[c]=-ri((int)P[P_LMIN]);     /* edades fundadoras mezcladas */
}
EXPORT void w_step(int n){ while(n-->0){ tick++; for(int k=0;k<N;k++){ int c=ri(N); if(occ[c]) encounter(c); } demography(); } }

EXPORT int w_tick(void){ return tick; }
EXPORT int w_alive(void){ return alive_n; }
EXPORT int w_off(void){ return off; }
EXPORT int w_inseason(void){ return inseason(tick); }
EXPORT double* w_cnt(void){ return cnt; }
EXPORT double* w_jSA(void){ return &jSA[0][0]; }
EXPORT double* w_jPS(void){ return &jPS[0][0]; }
EXPORT double* w_jPSA(void){ return &jPSA[0][0][0]; }
EXPORT double* w_jPA(void){ return &jPA[0][0]; }
EXPORT int* w_occ(void){ return occ; }
EXPORT int* w_id(void){ return id; }
EXPORT int* w_born(void){ return born; }
EXPORT int* w_gen(void){ return gen; }
EXPORT int* w_par(void){ return par; }
EXPORT int* w_tag(void){ return &tag[0][0]; }
EXPORT int* w_dep(void){ return &dep[0][0]; }
EXPORT int* w_origT(void){ return origT; }
EXPORT int* w_log(void){ return &bita[0][0]; }
EXPORT int w_logn(void){ return logn; }
EXPORT double* w_S(int c){ return &S[c][0][0]; }
EXPORT double* w_L(int c){ return &L[c][0][0]; }

EXPORT int w_oldest_birth(void){ int b=1<<30; for(int c=0;c<N;c++) if(occ[c]&&born[c]<b) b=born[c]; return b; }

static u32 hstep(u32 h,const void*p,u64 n){ const unsigned char*c=p; for(u64 i=0;i<n;i++){ h^=c[i]; h*=16777619u; } return h; }
EXPORT u32 w_hash(void){                       /* huella de todo lo que afecta el futuro */
  u32 h=2166136261u; h=hstep(h,rng,sizeof rng); h=hstep(h,&tick,4); h=hstep(h,occ,sizeof occ); h=hstep(h,id,sizeof id);
  h=hstep(h,born,sizeof born); h=hstep(h,life,sizeof life); h=hstep(h,en,sizeof en);
  h=hstep(h,S,sizeof S); h=hstep(h,L,sizeof L); h=hstep(h,V,sizeof V); return h;
}

/* ---------- observador: solo lee, tiene su propio azar ---------- */
static u32 orng[4]={11,22,33,44};
static int oi(int n){ return (int)(((u64)rnext(orng)*(u64)n)>>32); }
static double PRO[NP][NS], COM[NS][NA];
static void normrow(const double*w,int n,double*o){ double s=0; int q=P[P_SHARP]>0;
  for(int i=0;i<n;i++){ o[i]=q?w[i]*w[i]:w[i]; s+=o[i]; } for(int i=0;i<n;i++) o[i]/=s; }

EXPORT void o_tables(void){                   /* disposiciones medias de la poblacion viva */
  zero(PRO,sizeof PRO); zero(COM,sizeof COM); if(!alive_n) return; double t[32];
  for(int c=0;c<N;c++) if(occ[c]){
    for(int p=0;p<NP;p++){ normrow(S[c][p],NS,t); for(int m=0;m<NS;m++) PRO[p][m]+=t[m]; }
    for(int m=1;m<NS;m++){ normrow(L[c][m],NA,t); for(int a=0;a<NA;a++) COM[m][a]+=t[a]; } }
  for(int p=0;p<NP;p++) for(int m=0;m<NS;m++) PRO[p][m]/=alive_n;
  for(int m=0;m<NS;m++) for(int a=0;a<NA;a++) COM[m][a]/=alive_n;
}
EXPORT double* o_PRO(void){ return &PRO[0][0]; }
EXPORT double* o_COM(void){ return &COM[0][0]; }

/* beneficio esperado para el par si i le habla a j sobre una condicion del anillo al azar */
static double under(int i,int j){
  double lj[NS][NA], si[NS], u=0; for(int m=1;m<NS;m++) normrow(L[j][m],NA,lj[m]);
  for(int th=0;th<R;th++){ normrow(S[i][th],NS,si);
    for(int m=1;m<NS;m++){ double e=0; for(int a=1;a<=R;a++) e+=lj[m][a]*gain(th,a); u+=si[m]*e; } }
  return u/R;
}
/* comprension media entre pares a distancia [d0,d1]; -1 si no hay pares */
EXPORT double o_under(int d0,int d1,int n){
  double s=0; int k=0; if(alive_n<2) return -1;
  for(int z=0;z<n*40&&k<n;z++){ int i=oi(N); if(!occ[i]) continue;
    int dx=oi(2*d1+1)-d1, dy=oi(2*d1+1)-d1, ax=dx<0?-dx:dx, ay=dy<0?-dy:dy, d=ax>ay?ax:ay;
    if(d<d0||d>d1||ax>W/2||ay>H/2) continue;
    int j=((i/W+dy+H)%H)*W+(i%W+dx+W)%W; if(!occ[j]||j==i) continue; s+=under(i,j); k++; }
  return k?s/k:-1;
}
/* cadena presagio -> trazo -> resguardo entre vecinos */
EXPORT double o_omen_chain(int n){
  double s=0; int k=0; double si[NS],lj[NA]; if(alive_n<2) return 0;
  for(int z=0;z<n*20&&k<n;z++){ int i=oi(N); if(!occ[i]) continue; int j=nb(i,oi(8)); if(!occ[j]) continue;
    normrow(S[i][OMEN],NS,si); for(int m=1;m<NS;m++){ normrow(L[j][m],NA,lj); s+=si[m]*lj[SHEL]; } k++; }
  return k?s/k:0;
}
/* trazo preferido de cada habitante para una condicion (0 = se calla, -1 = celda vacia) */
static int modal[N];
EXPORT int* o_modal(int th){ for(int c=0;c<N;c++){ modal[c]=-1; if(!occ[c]) continue; int b=0; for(int m=1;m<NS;m++) if(S[c][th][m]>S[c][th][b]) b=m; modal[c]=b; } return modal; }
EXPORT double o_mean_gen(void){ double s=0; for(int c=0;c<N;c++) if(occ[c]) s+=gen[c]; return alive_n?s/alive_n:0; }
EXPORT u32 o_seed(u32 s){ orng[0]=s; orng[1]=22; orng[2]=33; orng[3]=44; for(int i=0;i<16;i++) rnext(orng); return s; }
EXPORT int w_dim(int k){ return k==0?W:k==1?H:k==2?R:k==3?M:NLOG; }
EXPORT int w_orig_time(int k){ return origT[k]; }
EXPORT int w_need(int th){ return need(th); }
EXPORT int w_arc_gone(int th){ return arc_gone(th,tick); }
EXPORT void w_set(int k,double v){ P[k]=v; }
EXPORT double w_get(int k){ return P[k]; }
EXPORT int w_norig(void){ return nOrig; }
EXPORT int* w_life(void){ return life; }
EXPORT double* w_en(void){ return en; }
EXPORT double o_pair(int i,int j){ return under(i,j); }
#ifdef __wasm__
void *memset(void *d,int v,unsigned long n){ unsigned char*c=d; while(n--) *c++=(unsigned char)v; return d; }
void *memcpy(void *d,const void*s,unsigned long n){ unsigned char*a=d; const unsigned char*b=s; while(n--) *a++=*b++; return d; }
#endif
