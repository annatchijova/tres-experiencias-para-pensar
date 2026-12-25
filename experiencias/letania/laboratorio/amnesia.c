/* amnesia.c -- exploratorio: cuantas muertes evita el recuerdo por si mismo.
 * En el mismo instante, el mismo mundo se corre dos veces con la era de vuelta: tal cual, y habiendo borrado en los vivos
 * lo aprendido sobre el presagio (que trazo decir) y sobre resguardarse (que hacer al oir un trazo). argumentos: semilla mente q presagios */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "../motor/mundo.c"
#include "foto.h"
#define GEN 145
static double muertes(int olvidar){ foto(0); if(olvidar) for(int c=0;c<N;c++) if(occ[c]){ for(int m=0;m<NS;m++){ S[c][OMEN][m]=m?P[P_W0]:P[P_SIL0]; L[c][m][SHEL]=P[P_W0]; } }
  int n0=alive_n; P[P_S1T]=tick; P[P_S1D]=60; w_reset_counters(); w_step(60); double r=cnt[3]/n0; vuelta(0); return r; }
int main(int ac,char**av){ int s=atoi(av[1]),me=atoi(av[2]); double q=atof(av[3]),po=atof(av[4]); int T0=3000,D=600;
  w_defaults(); P[P_SEED]=s; P[P_SHARP]=me; P[P_QF]=q; P[P_POMEN]=po; P[P_S0T]=T0; P[P_S0D]=D; o_seed(s*7+1); w_init(); w_step(T0+D); while(w_oldest_birth()<=T0+D&&w_tick()<T0+D+400) w_step(1);
  printf("{\"seed\":%d,\"mente\":%d,\"q\":%g,\"po\":%g,\"serie\":[",s,me,q,po); for(int k=0;k<4;k++){ if(k) w_step(GEN); printf("%s[%.6f,%.4f,%.4f,%d]",k?",":"",o_omen_chain(8000),muertes(0),muertes(1),alive_n); } printf("]}\n"); }
