// Control negativo de las pruebas: rompe el código a propósito, de a una cosa por vez,
// en una copia temporal, y exige que alguna prueba lo note. Si una rotura sobrevive, falla.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROTURAS = [
  ['El desempate ignora la especificidad', 'src/nucleo/motor.js', "A: ['jerarquia', 'especialidad', 'posterioridad']", "A: ['jerarquia', 'posterioridad', 'especialidad']"],
  ['La norma vencida ya no puede vencer', 'src/nucleo/motor.js', 'const caidas = new Set(derrotas.map((x) => x.vencida));', 'const todas = new Set(derrotas.map((x) => x.vencida)); const caidas = new Set(derrotas.filter((x) => !todas.has(x.vence)).map((x) => x.vencida));'],
  ['La analogía puede negar', 'src/nucleo/motor.js', "if (r.cuestion !== 'fondo' || r.sentido === 'DENIEGA') continue;", "if (r.cuestion !== 'fondo') continue;"],
  ['Se puede negar por imposible', 'src/nucleo/motor.js', 'if (RAZONES_PROHIBIDAS.test(r.razon))', 'if (false)'],
  ['El conflicto va a quien tiene más expedientes', 'src/nucleo/motor.js', 'a.carga - b.carga || a.i - b.i', 'b.carga - a.carga || a.i - b.i'],
  ['El auditor cuenta también los casos acreditados', 'src/nucleo/auditor.js', "if (a.cuestion === 'fondo') { dom = sinAcreditados(dom); }", ''],
  ['El auditor no ve los empates', 'src/nucleo/auditor.js', "if (!ga) add({ ...base, id: `ANT-", "if (false) add({ ...base, id: `ANT-"],
  ['Haber venido prueba que uno existe', 'src/nucleo/ontologia.js', "p.tipo === 'AUSENCIA' || p.tipo === 'COMPARECENCIA'", "p.tipo === 'AUSENCIA'"],
  ['Los días restituidos no prorrogan nada', 'src/nucleo/ministerio.js', 'regla.dias > 0 ? this.mitadesDe(normalizarRecuerdo(e.solicitud.solicitante.nombre)) : 0', '0'],
  ['El certificado no caduca', 'src/nucleo/ministerio.js', "if (s.pretension === 'CERTIFICAR') for", 'if (false) for'],
  ['Se resuelve en feriado', 'src/nucleo/ministerio.js', "return e.organo === 'OIP' && e.instancia === 1 ? true : esHabil(this.fecha);", 'return true;'],
  ['La Cámara no busca el fallo contrario', 'src/nucleo/ministerio.js', 'if (contrario) {', 'if (false) {'],
  ['El Libro no mira el acta anterior', 'src/nucleo/libro.js', "if (cuerpo.previo !== previo) return", 'if (false) return'],
  ['El Libro no recalcula el sello', 'src/nucleo/libro.js', 'if (sellar(cuerpo) !== sello) return', 'if (false) return'],
  ['Importar no compara el sello final', 'src/nucleo/ministerio.js', 'if (m.cabeza !== archivo.cabeza)', 'if (false)'],
  ['El 1 de enero es hábil', 'src/nucleo/calendario.js', "'1-1': 'Año Nuevo', ", ''],
];
let sobreviven = 0;
for (const [nombre, archivo, antes, despues] of ROTURAS) {
  const copia = fs.mkdtempSync(path.join(os.tmpdir(), 'mai-'));
  fs.cpSync(raiz, copia, { recursive: true, filter: (p) => !/node_modules|\.git$/.test(p) });
  const f = path.join(copia, archivo); const t = fs.readFileSync(f, 'utf8');
  if (t.split(antes).length !== 2) throw new Error(`No se pudo aplicar «${nombre}»: el texto buscado no aparece una sola vez`);
  fs.writeFileSync(f, t.replace(antes, () => despues));
  // La prueba del portal construido se excluye: notaría cualquier cambio, y así no se mide nada.
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', '--test-skip-pattern=/portal construido/', ...['fundamentos', 'motor', 'tramite'].map((x) => `pruebas/${x}.test.js`)], { cwd: copia, encoding: 'utf8' });
  const cayeron = [...r.stdout.matchAll(/^not ok \d+ - (.+)$/gm)].map((m) => m[1]);
  if (!cayeron.length) sobreviven++;
  console.log(`${cayeron.length ? 'detectada ' : 'SOBREVIVE '} ${nombre}${cayeron.length ? `\n            ${cayeron[0].slice(0, 96)}${cayeron.length > 1 ? ` (y ${cayeron.length - 1} más)` : ''}` : ''}`);
  fs.rmSync(copia, { recursive: true, force: true });
}
console.log(`\n${ROTURAS.length - sobreviven} de ${ROTURAS.length} roturas detectadas.`);
process.exitCode = sobreviven ? 1 : 0;
