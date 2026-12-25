import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { Ministerio, ErrorAdministrativo } from '../src/nucleo/ministerio.js';
import { SALA_DE_ESPERA } from '../src/corpus/formularios.js';
import { verificarLibro } from '../src/nucleo/libro.js';
import { sellar } from '../src/nucleo/sello.js';
import { esHabil, diaDe } from '../src/nucleo/calendario.js';

const caso = (t, cambios = {}) => ({ ...JSON.parse(JSON.stringify(SALA_DE_ESPERA[t - 1].solicitud)), ...cambios });
const presentar = (m, s) => m.expediente(m.ejecutar({ tipo: 'PRESENTAR', solicitud: s }).expediente);
const habil = (m) => { do m.ejecutar({ tipo: 'NOCHE' }); while (!esHabil(m.fecha)); };
const resolver = (m, e) => { habil(m); m.ejecutar({ tipo: 'RESOLVER', expediente: e.id }); return e; };
const apelar = (m, e, agravio, mas = {}) => { m.ejecutar({ tipo: 'APELAR', expediente: e.id, agravio, ...mas }); habil(m); m.ejecutar({ tipo: 'RESOLVER', expediente: e.id }); return e.fojas.at(-1); };
const falla = (f, re) => assert.throws(f, (e) => e instanceof ErrorAdministrativo && re.test(e.message));

test('Nada se resuelve sin haber pasado la noche, ni en día inhábil, y un error no deja rastro en el Libro', () => {
  const m = new Ministerio(); const e = presentar(m, caso(1)); const sello = m.cabeza;
  falla(() => m.ejecutar({ tipo: 'RESOLVER', expediente: e.id }), /no pasó la noche/);
  assert.equal(m.cabeza, sello);
  m.ejecutar({ tipo: 'NOCHE' });
  falla(() => m.ejecutar({ tipo: 'RESOLVER', expediente: e.id }), /inhábil \(sábado\)/);
});
test('El caso de la inteligencia artificial lo resuelve la Oficina, también en sábado', () => {
  const m = new Ministerio(); const e = presentar(m, caso(8)); m.ejecutar({ tipo: 'NOCHE' }); m.ejecutar({ tipo: 'RESOLVER', expediente: e.id });
  assert.equal(e.organo, 'OIP'); assert.equal(e.decision.sentido, 'CONDICIONA');
});
test('El miércoles restituido prorroga los plazos de su dueño y de nadie más', () => {
  const m = new Ministerio(); const a = resolver(m, presentar(m, caso(2))); const b = presentar(m, caso(1)); const c = presentar(m, caso(1, { solicitante: { nombre: 'RUBEN DALMASSO', naturaleza: 'HUMANA' } }));
  assert.equal(a.vence.dia, diaDe(2027, 1, 6)); habil(m); [b, c].forEach((e) => m.ejecutar({ tipo: 'RESOLVER', expediente: e.id }));
  assert.equal(b.vence.dia, diaDe(2027, 1, 6)); assert.equal(c.vence.dia, diaDe(2027, 1, 7));
});
test('Nadie junta una semana de días restituidos', () => {
  const m = new Ministerio(); const es = Array.from({ length: 8 }, () => presentar(m, caso(2))); habil(m); es.forEach((e) => m.ejecutar({ tipo: 'RESOLVER', expediente: e.id }));
  assert.equal(m.mitadesDe('ruben dalmasso'), 12); assert.ok(es[6].fojas.some((f) => f.resuelve?.some((r) => /reuniría una semana/.test(r))));
});
test('El certificado de no haber pedido certificados caduca cuando se pide otro', () => {
  const m = new Ministerio(); const e = resolver(m, presentar(m, caso(6))); const cert = () => m.registro.find((r) => r.cod === 'CERTIFICADO_OFICIO');
  assert.equal(e.noPresentada, true); assert.equal(cert().vigente, true);
  presentar(m, caso(1)); assert.equal(cert().vigente, true);
  presentar(m, caso(6)); assert.equal(cert().vigente, false);
});
test('Contra un hecho futuro se recurre antes de la resolución, o no se recurre', () => {
  const m = new Ministerio(); const tarde = resolver(m, presentar(m, caso(7))); assert.equal(tarde.estado, 'FIRME');
  falla(() => m.ejecutar({ tipo: 'APELAR', expediente: tarde.id, agravio: 'NORMA' }), /está firme/);
  const m2 = new Ministerio(); const e = presentar(m2, caso(7)); m2.ejecutar({ tipo: 'APELAR', expediente: e.id, agravio: 'PRECEDENTE', fallo: 'J7' });
  resolver(m2, e); assert.equal(e.estado, 'EN_OFICINA'); assert.equal(e.instancia, 2);
  habil(m2); m2.ejecutar({ tipo: 'RESOLVER', expediente: e.id }); assert.equal(e.fojas.at(-1).modo, 'REVOCA'); assert.equal(e.decision.sentido, 'CONDICIONA');
  falla(() => m2.ejecutar({ tipo: 'APELAR', expediente: e.id, agravio: 'NORMA' }), /no hay más recurso|No hay más recurso/);
});
test('Recursos: ley equivocada, prueba nueva, precedente, imposibilidad y exceso de éxito', () => {
  let m = new Ministerio(); let f = apelar(m, resolver(m, presentar(m, caso(4))), 'NORMA'); assert.deepEqual([f.modo, f.sentido], ['REVOCA', 'DENIEGA']);
  m = new Ministerio(); let e = resolver(m, presentar(m, caso(2))); f = apelar(m, e, 'PRUEBA', { prueba: { tipo: 'TESTIMONIO', sentido: 'AFIRMA', texto: 'Alguien trabajó ese día.' } });
  assert.deepEqual([f.modo, e.hechos.constancia, f.sentido, m.mitadesDe('ruben dalmasso')], ['REVOCA', 'LITIGIOSO', 'CONDICIONA', 1]);
  m = new Ministerio(); f = apelar(m, resolver(m, presentar(m, caso(1))), 'PRECEDENTE', { fallo: 'J1' }); assert.deepEqual([f.modo, f.sentido], ['REVOCA', 'CONDICIONA']);
  m = new Ministerio(); f = apelar(m, resolver(m, presentar(m, caso(1))), 'PRECEDENTE', { fallo: 'J5' }); assert.equal(f.modo, 'CONFIRMA'); assert.ok(f.considerandos.some((c) => /difiere en la materia, lo que se pide y la naturaleza de quien solicita/.test(c.texto)));
  m = new Ministerio(); f = apelar(m, resolver(m, presentar(m, caso(1))), 'IMPOSIBILIDAD'); assert.equal(f.modo, 'CONFIRMA');
  m = new Ministerio(); e = resolver(m, presentar(m, caso(1))); falla(() => m.ejecutar({ tipo: 'APELAR', expediente: e.id, agravio: 'FAVORABLE' }), /otra ocasión/);
  m = new Ministerio(); f = apelar(m, resolver(m, presentar(m, caso(5))), 'FAVORABLE'); assert.deepEqual([f.modo, f.sentido], ['MODIFICA', 'CONDICIONA']);
});
test('Quien invoca la Sucesión de un Martes recibe el fallo contrario, si es posterior y aplica', () => {
  const m = new Ministerio(); const s = caso(2, { perjuicio: 'NINGUNO', pruebas: [{ tipo: 'DOCUMENTO', sentido: 'AFIRMA', texto: 'a' }, { tipo: 'DOCUMENTO', sentido: 'NIEGA', texto: 'b' }] });
  const e = resolver(m, presentar(m, s)); const f = apelar(m, e, 'PRECEDENTE', { fallo: 'J2' }); assert.deepEqual(e.decision.ganadoras, ['J3']); assert.equal(f.sentido, 'DENIEGA');
});
test('Demostrar del todo un asunto le hace perder la competencia al Ministerio; una duda se la devuelve', () => {
  const m = new Ministerio(); const e = resolver(m, presentar(m, caso(5, { pruebas: [{ tipo: 'DOCUMENTO', sentido: 'AFIRMA', texto: 'La cucaracha.' }] }))); assert.equal(e.decision.sentido, 'DECLINA');
  const f = apelar(m, e, 'PRUEBA', { prueba: { tipo: 'TESTIMONIO', sentido: 'NIEGA', texto: 'El consorcio.' } }); assert.equal(f.sentido, 'CONCEDE');
});
test('Interpretar permite rectificar lo que no está firme', () => {
  const m = new Ministerio(); const e = resolver(m, presentar(m, caso(3))); assert.equal(e.decision.via, 'antinomia');
  falla(() => m.ejecutar({ tipo: 'RECTIFICAR', expediente: e.id }), /lo mismo/);
  m.ejecutar({ tipo: 'INTERPRETAR', prevalece: 'L14-7', cede: 'L14-6' }); m.ejecutar({ tipo: 'RECTIFICAR', expediente: e.id }); assert.equal(e.decision.sentido, 'DENIEGA');
  m.ejecutar({ tipo: 'INTERPRETAR', prevalece: 'L14-6', cede: 'L14-7' }); assert.equal(m.interpretaciones.length, 1); assert.equal(m.interpretaciones[0].cambio, true);
  falla(() => m.ejecutar({ tipo: 'INTERPRETAR', prevalece: 'L14-6', cede: 'L52-2' }), /no se contradicen/);
});
test('El silencio no significa nada, salvo que el Ministro diga que sí', () => {
  const pasar = (m, e) => { for (let i = 0; i < 25; i++) m.ejecutar({ tipo: 'NOCHE' }); return e; };
  let m = new Ministerio(); let e = pasar(m, presentar(m, caso(1))); assert.equal(e.estado, 'A_RESOLVER'); assert.ok(e.fojas.some((f) => /no significa nada/.test(f.texto || '')));
  m = new Ministerio(); m.ejecutar({ tipo: 'INTERPRETAR', prevalece: 'D30-3', cede: 'L1-6' }); e = pasar(m, presentar(m, caso(1))); assert.equal(e.decision.via, 'silencio'); assert.equal(e.decision.sentido, 'CONCEDE');
});
test('Suprimir la Oficina no ahorra un solo día y deja el turno vacante', () => {
  const con = new Ministerio(); const sin = new Ministerio(); sin.ejecutar({ tipo: 'SUPRIMIR_OFICINA' });
  const a = resolver(con, presentar(con, caso(1))); const b = resolver(sin, presentar(sin, caso(1)));
  const fecha = (e) => e.fojas.find((f) => f.tipo === 'RESOLUCION').fecha; assert.equal(fecha(a), fecha(b));
  assert.equal(con.resumenOficina.vacantes, 0); assert.ok(sin.resumenOficina.vacantes > 0); assert.equal(presentar(sin, caso(8)).organo, 'SAN');
});
test('La Oficina no reconoce como propio un objeto que no era', () => {
  const m = new Ministerio(); assert.equal(m.ejecutar({ tipo: 'RECORDAR', texto: 'Créase una oficina para demorar los expedientes' }).coincide, false); assert.equal(m.proposito, null); assert.equal(m.recuerdos.length, 1);
});
test('Sin prueba se intima; la falta de prueba, ofrecida, alcanza', () => {
  const m = new Ministerio(); const e = presentar(m, caso(1, { pruebas: [] })); assert.equal(e.estado, 'A_SUBSANAR'); m.ejecutar({ tipo: 'SUBSANAR', expediente: e.id }); assert.equal(e.estado, 'EN_OFICINA'); assert.equal(e.hechos.constancia, 'IGNOTO');
});
test('Entradas hostiles se rechazan en la ventanilla', () => {
  const m = new Ministerio();
  for (const s of [null, {}, caso(1, { materia: 'constructor' }), caso(1, { relato: 'x'.repeat(1501) }), caso(1, { solicitante: { nombre: '  ', naturaleza: 'HUMANA' } }), caso(1, { pruebas: [{ tipo: '__proto__', sentido: 'AFIRMA', texto: 'x' }] })]) falla(() => m.ejecutar({ tipo: 'PRESENTAR', solicitud: s }), /./);
  falla(() => m.ejecutar({ tipo: 'constructor' }), /desconocida/); assert.equal(m.actas.length, 0);
});

function libroLargo() { const m = new Ministerio(); SALA_DE_ESPERA.forEach((c) => m.ejecutar({ tipo: 'PRESENTAR', solicitud: c.solicitud })); habil(m); m.expedientes.forEach((e) => m.ejecutar({ tipo: 'RESOLVER', expediente: e.id })); return m; }
test('Las mismas órdenes dan el mismo Libro, también en otro proceso', () => {
  const m = libroLargo(); assert.equal(libroLargo().cabeza, m.cabeza); assert.equal(Ministerio.importar(JSON.parse(JSON.stringify(m.exportar()))).cabeza, m.cabeza);
  const otro = execFileSync(process.execPath, ['--input-type=module', '-e', `import { Ministerio } from ${JSON.stringify(new URL('../src/nucleo/ministerio.js', import.meta.url).href)}; import fs from 'node:fs'; console.log(Ministerio.importar(JSON.parse(fs.readFileSync(0, 'utf8'))).cabeza)`], { input: JSON.stringify(m.exportar()), encoding: 'utf8' }).trim();
  assert.equal(otro, m.cabeza);
});
test('El Libro delata cualquier campo alterado, un acta quitada, dos cambiadas de lugar y un final faltante', () => {
  const m = libroLargo(); const copia = () => JSON.parse(JSON.stringify(m.actas)); assert.equal(verificarLibro(copia(), m.cabeza).valido, true);
  for (const campo of Object.keys(m.actas[5])) { const c = copia(); c[5][campo] = typeof c[5][campo] === 'number' ? c[5][campo] + 1 : 'otro'; const v = verificarLibro(c, m.cabeza); assert.equal(v.valido, false, campo); }
  let c = copia(); c.splice(4, 1); assert.equal(verificarLibro(c, m.cabeza).valido, false);
  c = copia(); [c[3], c[4]] = [c[4], c[3]]; assert.equal(verificarLibro(c, m.cabeza).valido, false);
  c = copia(); c.pop(); assert.equal(verificarLibro(c, m.cabeza).valido, false); assert.equal(verificarLibro(c).valido, true); // sin el último sello, no se nota: está dicho en el LEEME
});
test('Alterar un acta y volver a sellarla no alcanza: la siguiente la delata', () => {
  const m = libroLargo(); const c = JSON.parse(JSON.stringify(m.actas)); const { sello, ...cuerpo } = c[5]; cuerpo.asunto = 'Acá no pasó nada'; c[5] = { ...cuerpo, sello: sellar(cuerpo) };
  assert.notEqual(c[5].sello, sello); assert.deepEqual(verificarLibro(c, m.cabeza), { valido: false, acta: 7, motivo: 'No continúa el acta anterior.' });
});
test('Un archivo modificado a mano no se abre', () => {
  const x = libroLargo().exportar(); const y = JSON.parse(JSON.stringify(x)); y.ordenes[0].solicitud.relato = 'Otra cosa.'; falla(() => Ministerio.importar(y), /fue modificado/);
  falla(() => Ministerio.importar({ ...x, digesto: '0' }), /otra versión/); falla(() => Ministerio.importar({ hola: 1 }), /no es un Libro/);
});
test('El portal construido corresponde al código fuente y no pide nada a la red', () => {
  const ruta = new URL('../dist/ministerio.html', import.meta.url); const antes = fs.readFileSync(ruta, 'utf8');
  execFileSync(process.execPath, [new URL('../herramientas/construir.js', import.meta.url).pathname]); assert.equal(fs.readFileSync(ruta, 'utf8') === antes, true, 'dist/ está desactualizado: npm run construir');
  assert.doesNotMatch(antes.replace(/data:font[^)]+/g, ''), /https?:\/\/|fetch\(|XMLHttpRequest|WebSocket/);
});
