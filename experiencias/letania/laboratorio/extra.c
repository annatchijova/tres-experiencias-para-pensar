/* extra.c -- exploratorio, pensado DESPUES de ver el experimento F. No modifica lab.c, que esta sellado.
 * El pueblo tiene lenguaje, queda sordo en T0 y ve la condicion a partir de T0 + demora.
 * argumentos: semilla demora(generaciones) costo_de_hablar jovenes_miran(0/1) ojos(0/1) [generacion en que sube el costo] [generaciones] */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include "../motor/mundo.c"
#define GEN 145
int main(int ac,char**av){ int seed=atoi(av[1]),dem=atoi(av[2]); double cs=atof(av[3]); int im=atoi(av[4]),ojos=atoi(av[5]); int sube=ac>6?atoi(av[6]):0, LG=ac>7?atoi(av[7]):20; if(ac<6) return 2;
  w_defaults(); P[P_SEED]=seed; P[P_SHARP]=1; P[P_QF]=0.1; P[P_POMEN]=0; w_init(); w_step(4000);
  P[P_CHANNEL]=1; if(!sube) P[P_CS]=cs; P[P_IMIT]=im; printf("{\"exp\":\"G\",\"seed\":%d,\"demora\":%d,\"cs\":%g,\"imita\":%d,\"ojos\":%d,\"sube\":%d,\"serie\":[",seed,dem,cs,im,ojos,sube);
  for(int g=1;g<=LG;g++){ if(sube&&g==sube+1) P[P_CS]=cs; if(ojos&&g==dem+1) P[P_SEE]=1; w_reset_counters(); w_step(GEN); double CM=0,tot=0,fm[NS]={0},fp[R]={0}; int cel=0,fi=0,co=0;
    for(int p=0;p<R;p++)for(int m=1;m<NS;m++){ double v=jPS[p][m]; tot+=v; fm[m]+=v; fp[p]+=v; }
    if(tot>0){ for(int p=0;p<R;p++){ if(fp[p])fi++; for(int m=1;m<NS;m++){ double v=jPS[p][m]; if(v>0){ cel++; CM+=v/tot*log2(v*tot/(fm[m]*fp[p])); } } } for(int m=1;m<NS;m++) if(fm[m])co++; CM-=(cel-fi-co+1)/(2*tot*log(2)); } double ha=cnt[5]/cnt[4];
    printf("%s[%d,%.4f,%.4f,%.4f,%d]",g>1?",":"",g,ha,(CM>0?CM:0)*ha,cnt[7]/cnt[4],w_alive()); }
  printf("]}\n"); }
