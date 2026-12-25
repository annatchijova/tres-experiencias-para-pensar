#!/bin/bash
# control negativo: se rompe una copia del motor de a una cosa por vez; alguna prueba tiene que notarlo
cd "$(dirname "$0")"; T=$(mktemp -d); mkdir -p $T/motor $T/laboratorio $T/pruebas; cp ../laboratorio/foto.h $T/laboratorio; cp pruebas.c $T/pruebas; fallo=0
probar(){ cp ../motor/mundo.c $T/motor/mundo.c; cp ../laboratorio/foto.h $T/laboratorio; sed -i "$3" $T/$2; if cmp -s $T/$2 ../$2; then echo "SIN EFECTO: $1"; fallo=1; return; fi
  gcc -O2 -ffp-contract=off -w -o $T/p $T/pruebas/pruebas.c -lm && r=$($T/p | grep FALLA | cut -c7-8 | tr '\n' ' '); if [ -z "$r" ]; then echo "NADIE LO NOTO: $1"; fallo=1; else echo "detectada por $r: $1"; fi; }
probar "el observador usa el azar del mundo" motor/mundo.c 's/rnext(orng)\*(u64)n/rnext(rng)*(u64)n/'
probar "los hijos nacen con ruido propio en vez de ingenuos" motor/mundo.c 's/S\[c\]\[p\]\[m\]=w0;/S[c][p][m]=w0*(1+(id[c]%3));/'
probar "el canal cortado deja pasar trazos" motor/mundo.c 's/if(ch==1) heard=0;/if(ch==1) heard=m;/'
probar "la pendiente del rendimiento cambia" motor/mundo.c 's/double g=1.0-d\/P\[P_D\]/double g=1.0-d\/(P[P_D]+1)/'
probar "morir no descuenta" motor/mundo.c 's/occ\[c\]=0; alive_n--;/occ[c]=0;/'
probar "no hay piso para los pesos" motor/mundo.c 's/if(w\[i\]<e) w\[i\]=e;/;/'
probar "volver atras no restaura el azar" laboratorio/foto.h 's/memcpy(rng,F\[k\].r,sizeof rng);//'
probar "la era de duracion cero igual ocurre" motor/mundo.c 's/if(d>0 \&\& t>=s \&\& t<s+d)/if(s>0 \&\& t>=s \&\& t<=s+d)/'
probar "las identidades se repiten" motor/mundo.c 's/id\[c\]=++nextId/id[c]=(++nextId)%700/'
rm -rf $T; exit $fallo
