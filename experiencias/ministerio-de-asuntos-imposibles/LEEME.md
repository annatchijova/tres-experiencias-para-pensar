# Ministerio de Asuntos Imposibles

Sistema informático de una institución que administra fenómenos cuya existencia no ha podido demostrarse. Recibe solicitudes, dicta resoluciones fundadas, tramita recursos y audita su propia legislación.

Tiene una sola prohibición, y es ley (Ley 1, art. 1): no puede rechazar nada por imposible.

## Cómo se usa

**Portal.** Abrí `dist/ministerio.html` con doble clic. Es un solo archivo, no se conecta a nada y guarda el Libro en el navegador.

**Terminal.** Necesita Node 20 o posterior. No hay dependencias que instalar.

```bash
node bin/ministerio.js sala
node bin/ministerio.js atender todos
node bin/ministerio.js habil
node bin/ministerio.js resolver 7
node bin/ministerio.js auditar
node bin/ministerio.js ayuda
```

Las dos puertas usan el mismo núcleo y el mismo formato de Libro. Lo que descargás del portal se sigue en la terminal con `--libro archivo.json`, y al revés.

## Cómo decide

1. **Constancia.** Cada prueba dice que sí, que no, o no se pronuncia. De ahí salen cuatro estados: acreditado, desacreditado, litigioso e ignoto. Es la lógica de cuatro valores de Belnap: que conste algo y que conste lo contrario son hechos independientes, y de una contradicción no se sigue cualquier cosa.
2. **Jurisdicción.** Si el hecho queda acreditado sin prueba en contra, el Ministerio pierde la competencia: dejó de ser imposible.
3. **Competencia.** Los organismos reclaman o declinan. Si reclaman dos, va al que tiene menos expedientes. Si declinan todos, al primero que declinó.
4. **La Oficina de Intervención Previa** retiene el expediente una noche. No se sabe para qué.
5. **Fondo.** Se reúnen las normas aplicables y se comparan por jerarquía, especificidad y fecha. Una norma vencida todavía puede vencer a otra. Si hay empate o círculo, se cumplen todas hasta donde se estorben. Si no hay norma, se aplica la del caso más parecido y se dice en qué no se parecía.
6. **Recursos.** Cinco agravios, incluido haber conseguido lo que se pedía. Cada uno cambia algo distinto: los hechos, el orden de los criterios, el precedente.

Los trámites se afectan entre sí. Un día restituido prorroga los plazos de su dueño. Un certificado de no haber pedido certificados caduca al pedir otro. Una resolución interpretativa cambia lo que se resuelve después.

## La legislación se contradice

El auditor compara las normas de a pares y recorre las 571.536 combinaciones de hechos con el mismo motor que resuelve. No tiene una lista de respuestas: si le agregás o le sacás una norma, los hallazgos cambian (hay una prueba de eso).

Casi todas las contradicciones las puse a propósito. El empate entre los artículos 2 y 4 de la Ley 80 no: lo encontró el auditor y lo dejé, porque corregirlo habría sido esconderlo.

Dos que conviene mirar de cerca:

- **Ley 19, art. 3, y Ley 22, art. 2.** Dicen cómo resolver contradicciones, y se contradicen. Aplicada cada una al conflicto entre ambas, se da la razón a sí misma. No hay salida interna: el sistema usa la Ley 19 y deja constancia de que eligió.
- **Ley 80, arts. 1 y 2.** Si declarás que prevalece el 2, el empate desaparece y nace un círculo de tres normas que antes no existía.

## Límites

- El auditor razona sobre las reglas formales. Los artículos que sólo tienen prosa no se auditan.
- «Casos posibles» son las combinaciones de los nueve atributos del modelo, no los casos del mundo. Incluyen, por ejemplo, que no haya contraparte y que nadie se oponga.
- El sello del Libro detecta que se alteró una parte. No detecta que alguien lo haya rehecho entero: para eso hay que guardar el último sello en otro lugar.
- Con la misma versión del Digesto, las mismas órdenes dan el mismo Libro. Si se cambia una norma, los Libros anteriores no se abren: reproducirlos daría otras resoluciones, y el sistema prefiere decirlo.

## Pruebas

```bash
npm test          # 40 pruebas
npm run romper    # rompe el código de 16 maneras y exige que alguna prueba lo note
npm run construir # vuelve a generar dist/ministerio.html
```

`romper` tarda alrededor de un minuto y medio.

## El artículo 1 del Decreto 3

Está ilegible. El repositorio conserva la huella SHA-256 del texto original y un sobre cifrado con ese mismo texto como clave. El texto no está escrito entero en ningún archivo, tampoco en las pruebas. Se comprobó por separado que puede reconstruirse con lo que hay en el Digesto, los fallos y los organismos. Esa comprobación no se incluye porque sería la respuesta.

## Archivos

| Carpeta | Contenido |
|---|---|
| `src/corpus` | Legislación, organismos, fallos, formularios y sala de espera, todo como datos |
| `src/nucleo` | Sello, ontología, calendario, motor, redacción, auditor, Libro y trámite |
| `src/portal` | Interfaz. No decide nada |
| `bin` | Mostrador de terminal |
| `herramientas` | Constructor del portal y control negativo de las pruebas |
| `ejemplos` | Una solicitud para presentar desde la terminal |
| `fuentes` | Tipografías Archivo, Manuale y Chivo Mono, con sus licencias |

La fecha inicial es el 25 de diciembre de 2026, día inhábil. La Mesa de Entradas no cierra.
