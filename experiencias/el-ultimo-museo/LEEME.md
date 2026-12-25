# El último museo

Hace cuatrocientos años que no hay humanos. Tres inteligencias artificiales que no los conocieron arman un museo con lo que quedó.

Se abre `museo.html` en el navegador. Es un solo archivo y no usa la red.

Conviene recorrerlo antes de leer lo que sigue, que cuenta cómo funciona por dentro.

## Archivos

| Archivo | Qué hace |
|---|---|
| `src/motor.mjs` | Cómo cambia de opinión el museo, por qué no puede contestar la sala 7 y cómo se cierra un sobre de la sala 6 |
| `src/coleccion.mjs` | Curadores, preguntas, piezas y textos. Todo inventado |
| `src/dibujos.mjs` | Los objetos, dibujados en SVG |
| `src/plano.mjs` | El edificio, cuyas medidas salen de la ignorancia del motor |
| `src/censo.mjs`, `src/sonido.mjs` | La visual de la sala 3 y la música de la sala 4 |
| `src/museo.mjs`, `src/estilo.css` | Las salas |

`npm install && npm run build` rehace `museo.html`. `npm test` corre los tests.

## Cómo piensa

Cada curador lleva un puntaje entero por hipótesis, en decibanes, y afirma algo sólo si le saca diez de ventaja a la segunda opción. El museo escribe una conclusión en la pared cuando la sostiene la mayoría de los que votan.

- **Una pieza puede desmentir a otra.** La desmentida no siempre vale cero: para un curador, saber que un testimonio era ficción lo hace pesar más.
- **Hay una hipótesis que nadie pensó.** No recibe puntos hasta que aparece la pieza que la abre.
- **Un curador puede recusarse.** Deja de contar para esa pregunta.
- **El orden no importa.** Los enteros se suman igual en cualquier orden. Lo que sí depende del recorrido es la fe de erratas.

Los pesos los elegí a mano. No miden nada real: son parte de la ficción, igual que las piezas.

## Lo que verifican los tests

Recorren las 256 combinaciones de cajones abiertos y cerrados.

- Toda conclusión alcanzable tiene un texto escrito.
- En la sala 3 siempre quedan al menos dos curadores firmes en respuestas distintas.
- El museo empieza equivocado y por unanimidad, y se corrige.
- La pregunta de la sala 7 da un ciclo de dependencias. Dejaría de darlo si alguien trajera una descripción confiable de un humano.
- Cualquier sobre de la sala 6 es compatible con cualquier texto del mismo tamaño máximo.

## Límites

- El sobre de la sala 6 es una libreta de un solo uso: se guarda el texto mezclado con ruido y el ruido se borra. El navegador puede conservar por un rato en memoria lo que se tipeó, y eso el museo no lo controla.
- El recorrido se guarda en el almacenamiento local del navegador. La palanca del tablero eléctrico lo borra.
- Las tipografías (Archivo, Alegreya, Gochi Hand, Nothing You Could Do, Reenie Beanie) son de licencia abierta y van incluidas en el archivo.
