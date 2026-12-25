# Letanía

Una civilización artificial que inventa señales sin que nadie se las enseñe, y un observatorio para mirarla sin hablarle.

Abrí `observatorio.html` en cualquier navegador. No necesita red ni instalación.

| Archivo | Qué es |
|---|---|
| `INFORME.md` | Resultados, sorpresas y límites. El mismo texto está en el observatorio, con figuras. |
| `EXPECTATIVAS.md` | Lo que esperaba, escrito antes de programar. |
| `PREDICCIONES.md` | 19 predicciones con umbrales, selladas antes de las corridas confirmatorias. |
| `BITACORA.md` | Cada ajuste, error y cambio de idea, en orden. |
| `motor/mundo.c` | El mundo y sus habitantes. Un solo archivo, sin bibliotecas. |
| `laboratorio/` | Experimentos y análisis. `lab.c` está sellado; `extra.c` y `amnesia.c` son exploratorios. |
| `pruebas/` | Pruebas del motor, y `mutaciones.sh`, que lo rompe a propósito para ver si lo notan. |
| `datos/` | Una salida por corrida, el resumen y los veredictos. |

## Repetirlo

Hace falta `gcc`, `node`, `python3` y `pip install ziglang` (para compilar a WebAssembly).

```
./construir.sh
./salida/pruebas && node pruebas/wasm.mjs salida/mundo.wasm salida/pruebas && ./pruebas/mutaciones.sh
sha256sum -c SELLO.sha256 EXPECTATIVAS.sha256
rm -r datos/crudo && ./laboratorio/correr.sh 2      # las 972 corridas; tardaron cerca de media hora con dos núcleos
python3 laboratorio/analisis.py && python3 laboratorio/pregunta2.py && python3 laboratorio/analisis_extra.py
python3 observatorio/armar.py
```

La misma semilla da siempre la misma historia. El historial de git muestra que las expectativas y las predicciones son
anteriores a los datos; la fecha es la del equipo donde se corrió, así que vale como orden interno y no como prueba ante terceros.
