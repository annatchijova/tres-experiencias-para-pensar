/* pregunta 2: un sector del anillo deja de ocurrir. que pasa con los trazos que lo nombraban */
#include <stdio.h>
#include <stdlib.h>
#include "../motor/mundo.c"
#define GEN 145
int main(int ac,char**av){  /* seed sharp q quita T0 vueltaEnGen */
  int seed=atoi(av[1]), sh=atoi(av[2]); double q=atof(av[3]); int quita=atoi(av[4]), T0=atoi(av[5]), back=atoi(av[6]);
  w_defaults(); P[P_SEED]=seed; P[P_SHARP]=sh; P[P_QF]=q;
  P[P_ARC_T]=T0; P[P_ARC_A]=0; P[P_ARC_N]=quita?8:0; P[P_ARC_END]=T0+back*GEN;
  w_init(); w_step(T0-1); 
  int g[]={0,1,2,3,4,6,8,10,12,16,20,24}; int prev=0;
  for(int z=0;z<12;z++){ w_step((g[z]-prev)*GEN - (z>0?GEN:0) + (z==0?0:0)); w_reset_counters(); if(z) w_step(GEN); else { }
    prev=g[z]; o_tables();
    printf("{\"seed\":%d,\"sharp\":%d,\"q\":%g,\"quita\":%d,\"g\":%d,\"t\":%d,\"viv\":%d,\"off\":%d,\"viejo\":%d,\"PRO\":[",seed,sh,q,quita,g[z],w_tick(),w_alive(),w_off(),w_oldest_birth()<=T0);
    for(int p=0;p<NP;p++){ printf("%s[",p?",":""); for(int m=0;m<NS;m++) printf("%s%.4f",m?",":"",PRO[p][m]); printf("]"); }
    printf("],\"COM\":["); for(int m=0;m<NS;m++){ printf("%s[",m?",":""); for(int a=0;a<NA;a++) printf("%s%.4f",a?",":"",COM[m][a]); printf("]"); }
    printf("],\"uso\":["); for(int m=0;m<NS;m++){ double s=0; for(int p=0;p<NP;p++) s+=jPS[p][m]; printf("%s%.0f",m?",":"",s); }
    printf("]}\n"); }
}
