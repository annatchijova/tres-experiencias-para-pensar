#!/bin/bash
# corre el plan entero; cada corrida en su archivo, y se saltea lo ya hecho
cd "$(dirname "$0")/.."; mkdir -p datos/crudo
sort -s -k1,1r datos/plan.txt | xargs -P"${1:-2}" -I{} bash -c 'n=$(echo "{}" | tr " " "_"); [ -s datos/crudo/$n.json ] || { ./salida/lab {} > datos/crudo/$n.tmp && mv datos/crudo/$n.tmp datos/crudo/$n.json; }'
date > datos/terminado
