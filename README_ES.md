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
| 2 | *en preparación* | — |
| 3 | *en preparación* | — |

Una cuarta página, el **[portal](https://tres-experiencias-para-pensar.vercel.app)**,
es la puerta a las tres.

## Qué quiere decir, en concreto, "deja la conclusión a quien entró"

En *El último museo* es mecánico, no retórico. Cada curador lleva un puntaje
entero por hipótesis y afirma algo sólo si le saca una ventaja fija a la segunda
opción. El museo escribe una conclusión en la pared sólo cuando la sostiene la
mayoría de los curadores que no se recusaron. Si se abre otro cajón, el texto de
la pared cambia — incluso a "no sabemos", e incluso a una hipótesis que nadie
había considerado hasta que una pieza la abrió.

Una de las siete salas hace una pregunta que el museo estructuralmente no puede
contestar: sus dependencias forman un ciclo. La sala lo dice en vez de adivinar.

## Probar una

```bash
cd experiencias/el-ultimo-museo
npm install && npm run build   # escribe museo.html
npm test                       # 11 tests sobre los 256 estados de cajones
```

Después se abre `museo.html`. Es un solo archivo autocontenido: las tipografías
van adentro y no se pide nada por la red.

## Repositorio

```
tres-experiencias-para-pensar/
├── portal/                      # la cuarta página: puerta a las tres
├── experiencias/
│   └── el-ultimo-museo/         # pieza 1 — fuente, build, tests
│       ├── src/                 # motor, colección, dibujos, plano
│       ├── test/                # tests de propiedades sobre todo el espacio de estados
│       └── LEEME.md             # cómo funciona esta pieza por dentro
└── docs/TECHNICAL.md            # arquitectura de despliegue, invariantes, límites
```

Cada pieza y el portal se despliegan como proyectos separados de Vercel, cada uno
desde su subdirectorio. Cómo está cableado eso, qué garantiza cada pieza y dónde
dejan de valer esas garantías está en el
**[Technical README](docs/TECHNICAL.md)**.

## Licencia

Apache 2.0 — ver [LICENSE](LICENSE). Las tipografías son de licencia abierta; ver
[NOTICE](NOTICE).
