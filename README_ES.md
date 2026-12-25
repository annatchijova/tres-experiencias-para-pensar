# Tres experiencias para pensar

**[English](README.md) · Español · [Technical README](docs/TECHNICAL.md)**

Casi toda pieza interactiva que quiere hacerte pensar te entrega la conclusión al
final. Estas tres no. Cada una arma un problema, muestra la evidencia que tiene, y
deja la conclusión a quien entró.

Viven en un mismo repositorio porque comparten forma: un archivo HTML cada una,
sin red, sin cuenta, sin seguimiento, sin nada que instalar para visitarlas.

## Las tres

| | Pieza | Qué se hace adentro |
|---|---|---|
| 1 | **[El último museo](https://el-ultimo-museo.vercel.app)** | Se recorren siete salas de un museo sobre la humanidad, armado cuatrocientos años después del último humano por tres inteligencias artificiales que no conocieron ninguno. Las piezas se desmienten entre sí. Los curadores cambian de opinión adelante tuyo, o se recusan. |
| 2 | **[Ministerio de Asuntos Imposibles](https://ministerio-de-asuntos-imposibles.vercel.app)** | Se presenta una solicitud ante una institución que administra fenómenos cuya existencia no se pudo demostrar. Dicta una resolución fundada, cita las normas que aplicó, tramita el recurso y audita su propia legislación — incluidos los dos artículos que dicen cada uno cómo se resuelven las contradicciones, y se contradicen entre sí. |
| 3 | **[Letanía](https://letania.vercel.app)** | Se mira una civilización artificial que inventa señales sin que nadie se las enseñe: dialectos, palabras que mueren. Después les sacaron el oído y siguieron hablando sesenta generaciones sin que nadie los oyera. El observatorio deja correr mundos en vivo, y las predicciones quedaron selladas en git antes de correr ninguno. |

Una cuarta página, el **[portal](https://tres-experiencias-para-pensar.vercel.app)**,
es la puerta a las tres.

## Qué quiere decir, en concreto, "deja la conclusión a quien entró"

En las dos piezas es mecánico, no retórico.

En *El último museo*, cada curador lleva un puntaje entero por hipótesis y afirma
algo sólo si le saca una ventaja fija a la segunda opción. El museo escribe una
conclusión en la pared sólo cuando la sostiene la mayoría de los curadores que no
se recusaron. Si se abre otro cajón, el texto de la pared cambia — incluso a "no
sabemos", e incluso a una hipótesis que nadie había considerado hasta que una
pieza la abrió. Una de las siete salas hace una pregunta que el museo
estructuralmente no puede contestar: sus dependencias forman un ciclo, y la sala
lo dice en vez de adivinar.

En el *Ministerio*, la constancia tiene cuatro valores: un hecho puede constar,
constar como falso, constar de las dos maneras, o no constar, y de una
contradicción no se sigue cualquier cosa. La resolución que te llega cita qué
normas pesó y en qué orden. Si declarás que prevalece otro artículo, la auditoría
cambia con eso: un empate puede desaparecer y puede nacer un círculo de tres
normas que antes no existía.

*Letanía* va más lejos y no se perdona a sí misma. Ocho expectativas escritas
antes de que existiera una línea de código; diecinueve predicciones con umbrales
selladas después de los pilotos y antes de las corridas confirmatorias. Se
cumplieron doce y fallaron siete, y el informe dice cuáles — incluida una
pregunta entera donde fallaron las tres predicciones selladas y la división en
grupos se decidió después de ver los datos. El resultado principal, un sistema de
señales que sobrevive a su propia función, había entrado como condición de
control.

## Probar una

```bash
cd experiencias/el-ultimo-museo
npm install && npm run build   # escribe museo.html
npm test                       # 11 tests, 4 de ellos sobre los 256 estados de cajones
```

```bash
cd experiencias/ministerio-de-asuntos-imposibles
npm test                       # 40 pruebas, sin dependencias que instalar
npm run romper                 # rompe el código de 16 maneras; alguna prueba tiene que notarlo
npm run construir              # regenera dist/ministerio.html
node bin/ministerio.js sala    # el mismo núcleo, desde el mostrador de terminal
```

```bash
cd experiencias/letania
./construir.sh                 # necesita gcc, node, python3 y pip install ziglang
./salida/pruebas                                      # 8 pruebas del motor
node pruebas/wasm.mjs salida/mundo.wasm salida/pruebas # nativo y wasm, la misma historia
./pruebas/mutaciones.sh                               # 9 mutaciones, cada una tiene que ser notada
sha256sum -c SELLO.sha256 EXPECTATIVAS.sha256         # las predicciones estaban selladas
```

Después se abre el HTML construido. Cada uno es un solo documento autocontenido:
las tipografías van adentro y no se pide nada por la red. *Letanía* publica su
`observatorio.html` ya construido, porque rehacerlo pide un compilador de C y
media hora de simulación; las otras dos se reconstruyen desde la fuente en cada
deploy.

## Repositorio

```
tres-experiencias-para-pensar/
├── portal/                      # la cuarta página: puerta a las tres
├── experiencias/
│   ├── el-ultimo-museo/         # pieza 1 — fuente, build, tests
│   │   ├── src/                 # motor, colección, dibujos, plano
│   │   ├── test/                # tests de propiedades sobre todo el espacio de estados
│   │   └── LEEME.md             # cómo funciona esta pieza por dentro
│   ├── ministerio-de-asuntos-imposibles/   # pieza 2
│   │   ├── src/corpus/          # legislación, organismos, fallos — todo como datos
│   │   ├── src/nucleo/          # sello, ontología, calendario, motor, auditor
│   │   ├── bin/                 # mostrador de terminal sobre el mismo núcleo
│   │   ├── herramientas/        # constructor + control negativo de las pruebas
│   │   └── pruebas/             # 40 pruebas
│   └── letania/                 # pieza 3 — trae su propio historial de git
│       ├── motor/mundo.c        # el mundo; un solo archivo, sin bibliotecas
│       ├── laboratorio/         # experimentos y análisis
│       ├── observatorio/        # el visor; no decide nada
│       ├── datos/               # una salida por corrida, resúmenes y veredictos
│       ├── EXPECTATIVAS.md      # escritas antes de programar
│       ├── PREDICCIONES.md      # 19 predicciones con umbrales, selladas antes de correr
│       ├── BITACORA.md          # cada ajuste y cambio de idea, en orden
│       └── INFORME.md           # resultados, sorpresas y límites
└── docs/TECHNICAL.md            # arquitectura de despliegue, invariantes, límites
```

Cada pieza y el portal se despliegan como proyectos separados de Vercel, cada uno
desde su subdirectorio. Cómo está cableado eso, qué garantiza cada pieza y dónde
dejan de valer esas garantías está en el
**[Technical README](docs/TECHNICAL.md)**.

## Licencia

Apache 2.0 — ver [LICENSE](LICENSE). Las tipografías son de licencia abierta; ver
[NOTICE](NOTICE).
