/* calibracion: SOLO mundos con el canal cortado */
#include <stdio.h>
#include <stdlib.h>
#include "../motor/mundo.c"
int main(int ac,char**av){
  for(int s=1;s<=3;s++){ w_defaults(); P[P_SEED]=900+s; P[P_CHANNEL]=1;
    for(int k=1;k+1<ac;k+=2) P[atoi(av[k])]=atof(av[k+1]);
    w_init(); printf("semilla %d:",900+s);
    for(int t=0;t<12;t++){ w_step(250); printf(" %d",w_alive()); } printf("  gen %.1f  nac %.0f vejez %.0f hambre %.0f temporada %.0f\n",o_mean_gen(),cnt[0],cnt[1],cnt[2],cnt[3]); }
}
