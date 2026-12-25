// Arma museo.html: un solo archivo, sin red, con las tipografías adentro.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const F = 'node_modules/@fontsource';
const b64 = ruta => readFileSync(ruta).toString('base64');
const cara = (fam, datos, extra) => `@font-face{font-family:"${fam}";src:url(data:font/woff2;base64,${datos}) format("woff2");${extra}}`;
const fuentes = [
  cara('Archivo', b64('node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2'), 'font-weight:100 900;font-stretch:62% 125%'),
  cara('Alegreya', b64(`${F}/alegreya/files/alegreya-latin-400-normal.woff2`), 'font-weight:400'),
  cara('Alegreya', b64(`${F}/alegreya/files/alegreya-latin-400-italic.woff2`), 'font-weight:400;font-style:italic'),
  cara('Alegreya', b64(`${F}/alegreya/files/alegreya-latin-700-normal.woff2`), 'font-weight:700'),
  cara('Gochi Hand', b64(`${F}/gochi-hand/files/gochi-hand-latin-400-normal.woff2`), ''),
  cara('Nothing You Could Do', b64(`${F}/nothing-you-could-do/files/nothing-you-could-do-latin-400-normal.woff2`), ''),
  cara('Reenie Beanie', b64(`${F}/reenie-beanie/files/reenie-beanie-latin-400-normal.woff2`), ''),
].join('\n');

const js = await build({ entryPoints: ['src/museo.mjs'], bundle: true, format: 'iife', write: false, charset: 'utf8', legalComments: 'inline', target: 'es2022' });
const codigo = js.outputFiles[0].text.replaceAll('</script', '<\\/script');
writeFileSync('museo.html', `<!DOCTYPE html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>El último museo</title>
<style>
${readFileSync('src/estilo.css', 'utf8')}
${fuentes}
</style>
</head>
<body>
<script>
${codigo}
</script>
</body>
</html>
`);
console.log('museo.html', (readFileSync('museo.html').length / 1024).toFixed(0), 'KB');
