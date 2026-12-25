/* piloto de temporadas: cadena presagio->trazo->resguardo, muertes, poblacion */
#include <stdio.h>
#include <stdlib.h>
#include "../motor/mundo.c"
int main(int ac,char**av){
  int seed=atoi(av[1]), T0=atoi(av[2]), D=atoi(av[3]); double q=atof(av[4]);
  w_defaults(); P[P_SEED]=seed; P[P_QF]=q; P[P_S0T]=T0; P[P_S0D]=D; for(int k=5;k+1<ac;k+=2) P[atoi(av[k])]=atof(av[k+1]);
  w_init(); w_step(T0-1); printf("q=%.2f D=%d base: viv %d U1 %.3f cadena %.4f\n",q,D,w_alive(),o_under(1,1,400),o_omen_chain(2000));
  int marks[]={20,40,60,80,100,150,200,260,300,400,500,600,800,1000,1400,2000,3000}; int prev=0;
  for(int z=0;z<17;z++){ w_reset_counters(); w_step(marks[z]-prev); prev=marks[z]; o_tables();
    int b=1; for(int m=1;m<NS;m++) if(PRO[OMEN][m]>PRO[OMEN][b]) b=m; int bq=1; for(int m=1;m<NS;m++) if(COM[m][SHEL]>COM[bq][SHEL]) bq=m;
    printf("  +%4d viv %4d muertos %4.0f | cadena %.4f | dice %c %.2f calla %.2f | mejor para resguardo %c %.3f | U1 %.3f | vivos que la vieron: %s\n",marks[z],w_alive(),cnt[3],o_omen_chain(2000),
      " abcdefghijkl"[b],PRO[OMEN][b],PRO[OMEN][0]," abcdefghijkl"[bq],COM[bq][SHEL],o_under(1,1,400), w_oldest_birth()<=T0+D?"si":"no"); }
}
