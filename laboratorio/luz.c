/* el habla pierde su funcion: desde T0 el que responde ve la condicion. modo 0 control, 1 ve y oye, 2 ve y ya no oye, 3 no ve ni oye */
#include <stdio.h>
#include <stdlib.h>
#include "../motor/mundo.c"
#define GEN 145
static void out(int seed,int sh,int modo,int g){ o_tables();
  printf("{\"seed\":%d,\"sharp\":%d,\"modo\":%d,\"g\":%d,\"viv\":%d,\"testigos\":%d,\"U1\":%.4f,\"habla\":%.4f,\"exito\":%.4f,\"neto\":%.4f,\"PRO\":[",seed,sh,modo,g,w_alive(),w_oldest_birth()<=(int)P[P_ARC_T],o_under(1,1,400),cnt[5]/cnt[4],cnt[7]/cnt[4],cnt[15]/cnt[14]);
  for(int p=0;p<R;p++){ printf("%s[",p?",":""); for(int m=0;m<NS;m++) printf("%s%.4f",m?",":"",PRO[p][m]); printf("]"); }
  printf("],\"J\":["); int f=1; for(int p=0;p<R;p++)for(int m=0;m<NS;m++)for(int a=0;a<NA;a++) if(jPSA[p][m][a]>0){ printf("%s[%d,%d,%d,%.0f]",f?"":",",p,m,a,jPSA[p][m][a]); f=0; }
  printf("]}\n"); }
int main(int ac,char**av){
  int seed=atoi(av[1]), sh=atoi(av[2]), modo=atoi(av[3]), T0=atoi(av[4]);
  w_defaults(); P[P_SEED]=seed; P[P_SHARP]=sh; P[P_POMEN]=0; P[P_ARC_T]=T0; if(ac>5) P[P_QF]=atof(av[5]);
  w_init(); w_step(T0-GEN); w_reset_counters(); w_step(GEN); out(seed,sh,modo,0);
  if(modo==1||modo==2) P[P_SEE]=1; if(modo==2||modo==3) P[P_CHANNEL]=1;
  int g[]={1,2,3,4,6,8,12,16,20}, prev=0;
  for(int z=0;z<9;z++){ w_step((g[z]-prev-1)*GEN); w_reset_counters(); w_step(GEN); prev=g[z]; out(seed,sh,modo,g[z]); }
}
