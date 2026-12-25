/* mapa: cuanto dura la cadena presagio->resguardo cuando ya no queda nadie que haya vivido la era */
#include <stdio.h>
#include <stdlib.h>
#include "../motor/mundo.c"
int main(int ac,char**av){  /* seed q cq era T0 D */
  int seed=atoi(av[1]); double q=atof(av[2]), cq=atof(av[3]); int era=atoi(av[4]), T0=atoi(av[5]), D=atoi(av[6]);
  w_defaults(); P[P_SEED]=seed; P[P_QF]=q; P[P_CQ]=cq; P[P_S0T]=T0; P[P_S0D]=era?D:0; for(int k=7;k+1<ac;k+=2) P[atoi(av[k])]=atof(av[k+1]);
  w_init(); w_step(T0-1); double u0=o_under(1,1,400), c0=o_omen_chain(2000); w_step(D+1);
  double c1=o_omen_chain(2000), u1=o_under(1,1,400); int aliveE=w_alive(); int tl=-1; double c[6]={0};
  /* avanza hasta que muere el ultimo que vivio un tick de la era */
  while(w_oldest_birth()<=T0+D){ w_step(5); if(w_tick()>T0+D+400) break; } tl=w_tick()-(T0+D);
  c[0]=o_omen_chain(4000); for(int k=1;k<6;k++){ w_step(200); c[k]=o_omen_chain(4000); }
  printf("%d,%g,%g,%d,%.4f,%.5f,%.5f,%d,%.4f,%d",seed,q,cq,era,u0,c0,c1,aliveE,u1,tl); for(int k=0;k<6;k++) printf(",%.5f",c[k]); printf("\n");
}
