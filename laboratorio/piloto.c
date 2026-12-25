/* piloto: una linea por muestra */
#include <stdio.h>
#include <stdlib.h>
#include "../motor/mundo.c"
int main(int ac,char**av){
  int seed=atoi(av[1]), T=atoi(av[2]), every=atoi(av[3]);
  w_defaults(); P[P_SEED]=seed; for(int k=4;k+1<ac;k+=2) P[atoi(av[k])]=atof(av[k+1]);
  w_init();
  printf("   t  viv  gen | habla  actua exito  | neto/enc malent | U1    U8    U18 | cadena  trazos-dominantes-por-condicion\n");
  for(int t=0;t<T;t+=every){ w_reset_counters(); w_step(every); o_tables(); o_modal(0);
    printf("%5d %4d %4.1f | %.3f %.3f %.3f | %+.3f %.3f | %.3f %.3f %.3f | %.3f ",w_tick(),w_alive(),o_mean_gen(),
      cnt[5]/cnt[4],cnt[6]/cnt[4],cnt[7]/cnt[4],cnt[15]/cnt[14],cnt[8]/(cnt[6]+1e-9),o_under(1,1,400),o_under(7,8,400),o_under(12,13,400),o_omen_chain(400));
    for(int th=0;th<NP;th++){ int b=0; for(int m=1;m<NS;m++) if(PRO[th][m]>PRO[th][b]) b=m; if(th==OMEN)printf(" ");
      if(PRO[th][b]<0.0) printf("?"); else printf("%c",".abcdefghijklm"[b]); }
    printf("\n"); }
}
