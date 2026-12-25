#!/bin/bash
# compila el laboratorio (nativo) y el motor del observatorio (WebAssembly)
set -e; cd "$(dirname "$0")"; mkdir -p salida
gcc -O3 -march=native -ffp-contract=off -w -o salida/lab laboratorio/lab.c -lm
gcc -O3 -march=native -ffp-contract=off -w -o salida/pruebas pruebas/pruebas.c -lm
gcc -O3 -march=native -ffp-contract=off -w -o salida/extra laboratorio/extra.c -lm
gcc -O3 -march=native -ffp-contract=off -w -o salida/amnesia laboratorio/amnesia.c -lm
python3 -m ziglang cc -target wasm32-freestanding -O3 -ffp-contract=off -mno-relaxed-simd -w -nostdlib -Wl,--no-entry -Wl,--export-dynamic -fvisibility=hidden -o salida/mundo.wasm motor/mundo.c
ls -la salida
