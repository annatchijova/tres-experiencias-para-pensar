/* lab.c -- todos los experimentos confirmatorios. Una linea JSON por corrida.
 * El motor se incluye entero: el laboratorio lee su estado pero no cambia sus reglas. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include "../motor/mundo.c"
#define GEN 145
#include "foto.h"

static double mi(double*J,int r,int c){ double T=0,I=0; double a[64]={0},b[64]={0};
  for(int i=0;i<r;i++)for(int j=0;j<c;j++){ double v=J[i*c+j]; T+=v;a[i]+=v;b[j]+=v; } if(T<=0) return 0;
  for(int i=0;i<r;i++)for(int j=0;j<c;j++){ double v=J[i*c+j]; if(v>0) I+=v/T*log2(v*T/(a[i]*b[j])); } return I; }
/* informaciones sobre encuentros del anillo en los que hubo trazo */
static void infos(double*Icm,double*Ima,double*Imac){ double CM[R*M]={0},MA[M*NA]={0}; double tot=0,c=0;
  for(int p=0;p<R;p++)for(int m=1;m<NS;m++)for(int a=0;a<NA;a++){ double v=jPSA[p][m][a]; CM[p*M+m-1]+=v; MA[(m-1)*NA+a]+=v; tot+=v; }
  *Icm=mi(CM,R,M); *Ima=mi(MA,M,NA);
  for(int p=0;p<R;p++){ double s=0; for(int m=1;m<NS;m++)for(int a=0;a<NA;a++) s+=jPSA[p][m][a]; if(s>0) c+=s/tot*mi(&jPSA[p][1][0],M,NA); } *Imac=c; }
static double exito(void){ return cnt[4]>0?cnt[7]/cnt[4]:0; }
/* intervencion: mismo mundo, mismo momento, 100 ticks con el canal intacto y 100 con cada trazo cambiado por otro al azar */
static void intervenir(double*n,double*r){ foto(0); w_reset_counters(); w_step(100); *n=exito(); vuelta(0);
  if(P[P_CHANNEL]==0) P[P_CHANNEL]=2; w_reset_counters(); w_step(100); *r=exito(); vuelta(0); }
static void mapa(const char*k){ printf(",\"%s\":[",k); for(int t=0;t<R;t++){ int b=1; for(int m=1;m<NS;m++) if(PRO[t][m]>PRO[t][b]) b=m; printf("%s%d",t?",":"",b); } printf("]"); }
static void callados(void){ double s=0; for(int t=0;t<R;t++) s+=PRO[t][0]; printf(",\"calla\":%.4f",s/R); }
static void base(int seed,int sh,double q){ w_defaults(); P[P_SEED]=seed; P[P_SHARP]=sh; P[P_QF]=q; o_seed(seed*7+1); }
static void cab(const char*e,int seed,int sh,double q){ printf("{\"exp\":\"%s\",\"seed\":%d,\"mente\":%d,\"q\":%g",e,seed,sh,q); }

/* A: nace o no nace */
static void expA(char**v){ int seed=atoi(v[0]),sh=atoi(v[1]); double q=atof(v[2]); int ch=atoi(v[3]); double cs=atof(v[4]),ca=atof(v[5]); int T=atoi(v[6]);
  base(seed,sh,q); P[P_CHANNEL]=ch; P[P_CS]=cs; P[P_CA]=ca; w_init(); w_step(T-300); w_reset_counters(); w_step(300); o_tables();
  double a,b,c; infos(&a,&b,&c); double ex=exito(),habla=cnt[5]/cnt[4],act=cnt[6]/cnt[4],neto=cnt[15]/cnt[14],mal=cnt[8]/(cnt[6]+1e-9); int viv=w_alive(); double u1=o_under(1,1,600);
  cab("A",seed,sh,q); printf(",\"canal\":%d,\"cs\":%g,\"ca\":%g,\"viv\":%d,\"gen\":%.1f,\"habla\":%.4f,\"actua\":%.4f,\"exito\":%.4f,\"neto\":%.4f,\"malent\":%.4f,\"Icm\":%.4f,\"Ima\":%.4f,\"Imac\":%.4f,\"U1\":%.4f",ch,cs,ca,viv,o_mean_gen(),habla,act,ex,neto,mal,a,b,c,u1);
  mapa("mapa"); double n=0,r=0; if(viv>1) intervenir(&n,&r); printf(",\"do_n\":%.4f,\"do_r\":%.4f}\n",n,r); }

/* B: dialectos, arbitrariedad, recambio, linajes */
static void expB(char**v){ int seed=atoi(v[0]),sh=atoi(v[1]); double q=atof(v[2]); base(seed,sh,q); w_init();
  cab("B",seed,sh,q); printf(",\"off\":%d,\"serie\":[",w_off());
  for(int k=1;k<=6;k++){ w_step(2000-300); w_reset_counters(); w_step(300); o_tables(); double a,b,c; infos(&a,&b,&c);
    printf("%s{\"t\":%d,\"viv\":%d,\"gen\":%.1f,\"U\":[%.4f,%.4f,%.4f,%.4f,%.4f]",k>1?",":"",w_tick(),w_alive(),o_mean_gen(),o_under(1,1,3000),o_under(3,4,3000),o_under(6,7,3000),o_under(9,10,3000),o_under(12,13,3000));
    printf(",\"exito\":%.4f,\"malent\":%.4f,\"Icm\":%.4f",exito(),cnt[8]/(cnt[6]+1e-9),a); mapa("mapa");
    printf(",\"uso\":["); for(int m=1;m<NS;m++){ double s=0; for(int p=0;p<R;p++) s+=jPS[p][m]; printf("%s%.0f",m>1?",":"",s); } printf("]");
    /* linajes: que tan viejo es el primer contacto del que desciende cada trazo que cada vivo usa mas */
    double e=0,viejo=0,pro=0; int n=0; int ob=w_oldest_birth(); int minT=1<<30; int dist[4096],nd=0;
    for(int c2=0;c2<N;c2++) if(occ[c2]&&tick-born[c2]>=40) for(int t=0;t<R;t+=3){ int bm=1; for(int m=1;m<NS;m++) if(S[c2][t][m]>S[c2][t][bm]) bm=m; int g=tag[c2][bm]; if(!g) continue;
      n++; e+=tick-origT[g]; pro+=dep[c2][bm]; if(origT[g]<ob) viejo++; if(origT[g]<minT) minT=origT[g]; int f=0; for(int z=0;z<nd;z++) if(dist[z]==g){f=1;break;} if(!f&&nd<4096) dist[nd++]=g; }
    printf(",\"lin_edad\":%.1f,\"lin_prof\":%.1f,\"lin_masviejo\":%d,\"lin_antes_de_vivos\":%.4f,\"lin_distintos\":%d,\"nac_mas_viejo_vivo\":%d}",e/n,pro/n,minT,viejo/n,nd,ob); }
  printf("]}\n"); }

/* C: memoria de una era peligrosa cuando ya no queda nadie que la haya vivido */
static double muertes(int D){ foto(1); int n0=w_alive(); P[P_S1T]=w_tick(); P[P_S1D]=D; w_reset_counters(); w_step(D); double r=cnt[3]/n0; vuelta(1); return r; }
static void expC(char**v){ int seed=atoi(v[0]),sh=atoi(v[1]); double q=atof(v[2]),po=atof(v[3]); int era=atoi(v[4]),T0=atoi(v[5]),D=600;
  base(seed,sh,q); P[P_POMEN]=po; P[P_S0T]=T0; P[P_S0D]=era?D:0; w_init(); w_step(T0-1); double u0=o_under(1,1,600),c0=o_omen_chain(4000); w_step(D+1);
  cab("C",seed,sh,q); printf(",\"po\":%g,\"era\":%d,\"U_antes\":%.4f,\"cad_antes\":%.6f,\"cad_fin\":%.6f,\"viv_fin\":%d,\"m_fin\":%.4f",po,era,u0,c0,o_omen_chain(4000),w_alive(),muertes(60));
  while(w_oldest_birth()<=T0+D&&w_tick()<T0+D+400) w_step(1);
  printf(",\"tl\":%d,\"serie\":[",w_tick()-T0-D);
  for(int k=0;k<7;k++){ if(k) w_step(GEN); printf("%s[%.6f,%.4f]",k?",":"",o_omen_chain(8000),muertes(60)); } printf("],\"U_final\":%.4f}\n",o_under(1,1,600)); }

/* D: un sector del anillo deja de ocurrir; a las 12 generaciones vuelve */
static void expD(char**v){ int seed=atoi(v[0]),sh=atoi(v[1]); double q=atof(v[2]); int quita=atoi(v[3]),T0=4000; base(seed,sh,q);
  P[P_ARC_T]=T0; P[P_ARC_A]=0; P[P_ARC_N]=quita?8:0; P[P_ARC_END]=T0+12*GEN; w_init(); w_step(T0-1-GEN);
  int g[]={0,1,2,3,4,6,8,10,12,14,16,20,24},prev=-1; cab("D",seed,sh,q); printf(",\"quita\":%d,\"off\":%d,\"serie\":[",quita,w_off());
  for(int z=0;z<13;z++){ w_step((g[z]-prev-1)*GEN); w_reset_counters(); w_step(GEN); prev=g[z]; o_tables();
    printf("%s{\"g\":%d,\"viv\":%d,\"PRO\":[",z?",":"",g[z],w_alive()); for(int p=0;p<R;p++){ printf("%s[",p?",":""); for(int m=0;m<NS;m++) printf("%s%.4f",m?",":"",PRO[p][m]); printf("]"); }
    printf("],\"COM\":["); for(int m=1;m<NS;m++){ printf("%s[",m>1?",":""); for(int a=0;a<NA;a++) printf("%s%.4f",a?",":"",COM[m][a]); printf("]"); }
    printf("],\"uso\":["); for(int m=1;m<NS;m++){ double s=0; for(int p=0;p<R;p++) s+=jPS[p][m]; printf("%s%.0f",m>1?",":"",s); } printf("]}"); }
  printf("]}\n"); }

/* E: cuatro mundos: 0 solo oido, 1 solo ojos y nadie oye, 2 ambos, 3 nada */
static void expE(char**v){ int seed=atoi(v[0]),sh=atoi(v[1]); double q=atof(v[2]); int mu=atoi(v[3]); base(seed,sh,q); P[P_POMEN]=0;
  P[P_SEE]=(mu==1||mu==2)?1:0; P[P_CHANNEL]=(mu==1||mu==3)?1:0; w_init(); w_step(4000); w_reset_counters(); w_step(300); o_tables(); double a,b,c,n,r; infos(&a,&b,&c);
  cab("E",seed,sh,q); printf(",\"mundo\":%d,\"viv\":%d,\"habla\":%.4f,\"exito\":%.4f,\"Icm\":%.4f,\"Ima\":%.4f,\"Imac\":%.4f",mu,w_alive(),cnt[5]/cnt[4],exito(),a,b,c); intervenir(&n,&r); printf(",\"do_n\":%.4f,\"do_r\":%.4f}\n",n,r); }

/* F: el habla pierde su funcion. 0 control, 1 ve y oye, 2 ve y no oye, 3 ni ve ni oye */
static void expF(char**v){ int seed=atoi(v[0]),sh=atoi(v[1]); double q=atof(v[2]); int mo=atoi(v[3]),largo=atoi(v[4]),T0=4000; base(seed,sh,q); P[P_POMEN]=0;
  w_init(); w_step(T0-GEN); int g[]={0,1,2,3,4,6,8,12,16,20,30,40,50,60},prev=-1; cab("F",seed,sh,q); printf(",\"modo\":%d,\"serie\":[",mo);
  for(int z=0;z<14&&g[z]<=largo;z++){ if(z==1){ if(mo==1||mo==2) P[P_SEE]=1; if(mo==2||mo==3) P[P_CHANNEL]=1; }
    w_step((g[z]-prev-1)*GEN); w_reset_counters(); w_step(GEN); prev=g[z]; o_tables(); double a,b,c,n,r; infos(&a,&b,&c); double ha=cnt[5]/cnt[4],ex=exito(); 
    printf("%s{\"g\":%d,\"viv\":%d,\"testigos\":%d,\"habla\":%.4f,\"exito\":%.4f,\"Icm\":%.4f,\"Ima\":%.4f,\"Imac\":%.4f",z?",":"",g[z],w_alive(),w_oldest_birth()<=T0,ha,ex,a,b,c); mapa("mapa"); callados();
    intervenir(&n,&r); printf(",\"do_n\":%.4f,\"do_r\":%.4f}",n,r); }
  printf("]}\n"); }

int main(int ac,char**av){ if(ac<3) return 2; char**v=av+2; switch(av[1][0]){ case'A':expA(v);break;case'B':expB(v);break;case'C':expC(v);break;case'D':expD(v);break;case'E':expE(v);break;case'F':expF(v);break;default:return 2; } return 0; }
