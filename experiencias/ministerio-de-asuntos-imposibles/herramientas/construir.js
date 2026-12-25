// Une todo en un solo archivo HTML que abre con doble clic y sin conexión.
// No es un empaquetador general: exige nombres de primer nivel únicos y falla si se repiten.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = (p) => fs.readFileSync(path.join(raiz, p), 'utf8');
const orden = []; const vistos = new Set();
(function visitar(p) {
  if (vistos.has(p)) return; vistos.add(p);
  for (const m of leer(p).matchAll(/^import .*? from '(.+?)';$/gm)) visitar(path.join(path.dirname(p), m[1]));
  orden.push(p);
})('src/portal/portal.js');

const duenio = new Map(); let programa = "'use strict';\n(() => {\n";
for (const p of orden) {
  const fuente = leer(p).replace(/^import .*? from '.+?';\n/gm, '').replace(/^export \{.*?\};?\n/gm, '').replace(/^export /gm, '');
  if (/^(import|export)\b/m.test(fuente)) throw new Error(`Quedó un import o export sin resolver en ${p}`);
  for (const m of fuente.matchAll(/^(?:async )?(?:const|let|class|function\*?)\s+([A-Za-z_$][\w$]*)/gm)) {
    if (duenio.has(m[1])) throw new Error(`«${m[1]}» está definido en ${duenio.get(m[1])} y en ${p}`);
    duenio.set(m[1], p);
  }
  programa += `// ${p}\n${fuente}\n`;
}
programa += '})();';
if (/<\/script/i.test(programa)) throw new Error('El programa contiene una etiqueta de cierre de script');

const fuente = (familia, archivo, peso, extra = '') => `@font-face{font-family:"${familia}";font-weight:${peso};${extra}font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(raiz, 'fuentes', archivo)).toString('base64')}) format("woff2")}`;
const fuentes = [
  fuente('Archivo', 'archivo.woff2', '100 900', 'font-stretch:62% 125%;'), fuente('Manuale', 'manuale.woff2', '300 800'),
  fuente('Manuale', 'manuale-italica.woff2', '300 800', 'font-style:italic;'), fuente('Chivo Mono', 'chivo-mono.woff2', '400'),
].join('\n');
const html = leer('src/portal/plantilla.html').replace('/*FUENTES*/', () => fuentes).replace('/*ESTILO*/', () => leer('src/portal/estilo.css')).replace('/*PROGRAMA*/', () => programa);
fs.mkdirSync(path.join(raiz, 'dist'), { recursive: true });
fs.writeFileSync(path.join(raiz, 'dist', 'ministerio.html'), html);
console.log(`dist/ministerio.html: ${Math.round(html.length / 1024)} KB, ${orden.length} módulos`);
