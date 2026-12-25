/* pregunta 4: lo que se ve desde afuera contra lo que pasa al intervenir */
#include <stdio.h>
#include <stdlib.h>
#include "../motor/mundo.c"
int main(int ac,char**av){ /* seed sharp mundo(0 oido,1 ojos y nadie oye,2 ambos,3 nada) T0 ventana revolver */
  int seed=atoi(av[1]), sh=atoi(av[2]), mu=atoi(av[3]), T0=atoi(av[4]), V_=atoi(av[5]), rev=atoi(av[6]);
  w_defaults(); P[P_SEED]=seed; P[P_SHARP]=sh; P[P_POMEN]=0; if(ac>7) P[P_QF]=atof(av[7]);
  P[P_SEE]=(mu==1||mu==2)?1:0; P[P_CHANNEL]=(mu==1||mu==3)?1:0;
  w_init(); w_step(T0); double u1=o_under(1,1,400);
  if(rev && P[P_CHANNEL]==0) P[P_CHANNEL]=2;          /* la intervencion: el trazo llega cambiado por otro al azar */
  w_reset_counters(); w_step(V_); o_tables();
  printf("{\"seed\":%d,\"sharp\":%d,\"mundo\":%d,\"rev\":%d,\"viv\":%d,\"U1\":%.4f,\"habla\":%.4f,\"actua\":%.4f,\"exito\":%.4f,\"neto\":%.4f,\"PRO\":[",seed,sh,mu,rev,w_alive(),u1,cnt[5]/cnt[4],cnt[6]/cnt[4],cnt[7]/cnt[4],cnt[15]/cnt[14]);
  for(int p=0;p<R;p++){ printf("%s[",p?",":""); for(int m=0;m<NS;m++) printf("%s%.4f",m?",":"",PRO[p][m]); printf("]"); }
  printf("],\"J\":["); int f=1; for(int p=0;p<R;p++)for(int m=0;m<NS;m++)for(int a=0;a<NA;a++) if(jPSA[p][m][a]>0){ printf("%s[%d,%d,%d,%.0f]",f?"":",",p,m,a,jPSA[p][m][a]); f=0; }
  printf("]}\n");
}
