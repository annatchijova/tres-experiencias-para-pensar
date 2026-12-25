/* pruebas del motor. Cada una existe para fallar por un motivo concreto; mutaciones.sh rompe el motor a proposito y
 * comprueba que la prueba correspondiente se ponga en rojo. */
#include <stdio.h>
#include <string.h>
#include <math.h>
#ifndef MOTOR
#define MOTOR "../motor/mundo.c"
#endif
#include MOTOR
#include "../laboratorio/foto.h"
static int malas=0;
static void ver(const char*n,int ok){ printf("%s %s\n",ok?"bien ":"FALLA",n); if(!ok) malas++; }
static void mundo(int s){ w_defaults(); P[P_SEED]=s; P[P_SHARP]=s&1; }
int main(void){
  u32 h1,h2,h3;
  mundo(1); w_init(); w_step(400); h1=w_hash(); mundo(1); w_init(); w_step(400); h2=w_hash(); mundo(3); w_init(); w_step(400); h3=w_hash();
  ver("T1 determinismo: misma semilla, misma historia; otra semilla, otra historia", h1==h2 && h1!=h3);

  mundo(1); w_init(); for(int k=0;k<40;k++){ w_step(10); o_tables(); o_under(1,1,50); o_under(5,9,50); o_omen_chain(50); o_modal(k%NP); o_mean_gen(); o_pair(0,1); w_oldest_birth(); w_reset_counters(); }
  ver("T2 mirar no altera: observada y sin observar terminan identicas", w_hash()==h1);

  mundo(2); w_init(); int inv=1; for(int k=0;k<20;k++){ w_step(25); int n=0; double e=P[P_EPS]-1e-15; static unsigned char vis[4000000]; memset(vis,0,sizeof vis);
    for(int c=0;c<N;c++) if(occ[c]){ n++; if(vis[id[c]]) inv=0; vis[id[c]]=1; if(tick-born[c]>life[c]||en[c]>P[P_EMAX]+3||en[c]!=en[c]) inv=0;
      for(int p=0;p<NP;p++)for(int m=0;m<NS;m++) if(!(S[c][p][m]>=e&&S[c][p][m]<1e6)) inv=0;
      for(int m=0;m<NS;m++)for(int a=0;a<NA;a++) if(!(L[c][m][a]>=e&&L[c][m][a]<1e6)) inv=0; }
    if(n!=alive_n) inv=0; }
  ver("T3 invariantes: conteo de vivos, identidades unicas, edades, pesos finitos y sobre el piso", inv);

  mundo(2); P[P_CHANNEL]=1; w_init(); w_step(300); int limpio=1; for(int c=0;c<N;c++) if(occ[c]) for(int m=0;m<NS;m++)for(int a=0;a<NA;a++) if(L[c][m][a]!=(a==REST?P[P_REST0]:P[P_W0])) limpio=0;
  ver("T4 canal cortado: nadie actua por un trazo y nadie aprende a escuchar", limpio && cnt[6]==0 && cnt[5]>0);

  mundo(2); w_init(); int f=need(5); double az=0; for(int a=1;a<=R;a++) az+=gain(5,a)/R;
  ver("T5 rendimiento: 1, 0.5 y 0 a distancias 0, 2 y 4; actuar al azar rinde 1/6 y cuesta 0.25",
     gain(5,1+f)==1.0 && gain(5,1+(f+2)%R)==0.5 && gain(5,1+(f+R-2)%R)==0.5 && gain(5,1+(f+4)%R)==0.0 && fabs(az-1.0/6)<1e-12 && az<P[P_CA]);

  mundo(1); w_init(); w_step(600); int vistos=0,ing=1; for(int k=0;k<40&&vistos<50;k++){ tick++; for(int q=0;q<N;q++){ int c=ri(N); if(occ[c]) encounter(c); } demography();
    for(int c=0;c<N;c++) if(occ[c]&&born[c]==tick){ vistos++; for(int p=0;p<NP;p++)for(int m=0;m<NS;m++) if(S[c][p][m]!=(m?P[P_W0]:P[P_SIL0])) ing=0;
      for(int m=0;m<NS;m++)for(int a=0;a<NA;a++) if(L[c][m][a]!=(a?P[P_W0]:P[P_REST0])) ing=0; } }
  ver("T6 nadie nace sabiendo: los recien nacidos son identicos e ingenuos aunque sus padres hablen", vistos>=20 && ing);

  mundo(1); w_init(); w_step(200); h1=w_hash(); foto(0); w_step(50); h2=w_hash(); vuelta(0); h3=w_hash(); w_step(50);
  ver("T7 volver atras y repetir da la misma historia", h1==h3 && h2==w_hash() && h1!=h2);

  /* T8: una era que dura 0 no puede dejar rastro */
  mundo(1); P[P_S0T]=100; P[P_S0D]=0; w_init(); w_step(400); h1=w_hash(); mundo(1); w_init(); w_step(400); h2=w_hash(); mundo(1); P[P_S0T]=100; P[P_S0D]=50; w_init(); w_step(400);
  ver("T8 gemelos: sin era son identicos; con era divergen", h1==h2 && w_hash()!=h1 );

  mundo(1); for(int s=1;s<=3;s++){ mundo(s); w_init(); w_step(600); printf("huella %d %u %d\n",s,w_hash(),w_alive()); }
  printf(malas?"HAY %d PRUEBAS EN ROJO\n":"todas bien\n",malas); return malas?1:0; }
