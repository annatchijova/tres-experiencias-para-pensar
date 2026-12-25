// Sello, calendario y ontología. Los valores esperados vienen de afuera del código que se prueba.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { sha256, canonico, sellar, cifrarSobre, abrirSobre, huellaRecuerdo } from '../src/nucleo/sello.js';
import { diaDe, civil, diaSemana, esHabil, sumarHabiles, vencimiento, fechaLarga, DIA_INAUGURAL } from '../src/nucleo/calendario.js';
import { constanciaDe, CASUISTICA_TOTAL, todosLosCasos } from '../src/nucleo/ontologia.js';

test('SHA-256 coincide con la implementación de Node, incluidos los bordes de bloque', () => {
  for (let n = 0; n <= 200; n++) { const t = 'ñ'.repeat(n % 7) + 'a'.repeat(n); assert.equal(sha256(t), createHash('sha256').update(t).digest('hex'), `largo ${n}`); }
});
test('El sello no depende del orden de las claves y distingue tipos', () => {
  assert.equal(sellar({ a: 1, b: [2, { c: 3, d: 4 }] }), sellar({ b: [2, { d: 4, c: 3 }], a: 1 }));
  assert.equal(new Set([1, '1', true, 'true', null, 'null', [1], ['1']].map(sellar)).size, 8);
});
test('No se sellan números con coma ni valores indefinidos', () => {
  assert.throws(() => canonico(0.5), /números con coma/);
  assert.throws(() => canonico([undefined]), /indefinido/);
});
test('El sobre se abre con el texto normalizado y con ningún otro', () => {
  const c = cifrarSobre('la llave está abajo', 'Árbol, de noche.');
  assert.equal(abrirSobre(c, 'arbol DE   noche'), 'la llave está abajo');
  assert.notEqual(abrirSobre(c, 'arbol de dia'), 'la llave está abajo');
  assert.notEqual(huellaRecuerdo('arbol de noche'), huellaRecuerdo('arbol noche'));
});
test('El calendario coincide con el de JavaScript en 300 años', () => {
  for (let d = -55000; d < 55000; d += 1) { const x = new Date(d * 86400000); assert.deepEqual([...civil(d), diaSemana(d)], [x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate(), x.getUTCDay()]); }
  assert.equal(diaDe(1970, 1, 1), 0);
});
test('Días hábiles alrededor de Año Nuevo, contados a mano', () => {
  assert.equal(fechaLarga(DIA_INAUGURAL), 'viernes 25 de diciembre de 2026');
  assert.equal(esHabil(DIA_INAUGURAL), false);
  // Desde el lunes 28: 29, 30, 31, [1 feriado, 2 y 3 fin de semana], 4, 5.
  assert.equal(sumarHabiles(diaDe(2026, 12, 28), 5), diaDe(2027, 1, 5));
  // Hacia atrás desde el lunes 28: [27, 26, 25], 24, 23, 22, 21, [20, 19], 18.
  assert.equal(sumarHabiles(diaDe(2026, 12, 28), -5), diaDe(2026, 12, 18));
});
test('Medio día restituido prorroga hasta el mediodía siguiente; uno entero, un día', () => {
  const n = diaDe(2026, 12, 28);
  assert.deepEqual(vencimiento(n, 5, 0), { dia: diaDe(2027, 1, 5), mediodia: false });
  assert.deepEqual(vencimiento(n, 5, 1), { dia: diaDe(2027, 1, 6), mediodia: true });
  assert.deepEqual(vencimiento(n, 5, 2), { dia: diaDe(2027, 1, 6), mediodia: false });
});
test('Cuatro estados de constancia; la falta de prueba y haber venido no se pronuncian', () => {
  const p = (sentido, tipo = 'DOCUMENTO') => ({ tipo, sentido, texto: 'x' });
  assert.equal(constanciaDe([]), 'IGNOTO');
  assert.equal(constanciaDe([p('AFIRMA')]), 'ACREDITADO');
  assert.equal(constanciaDe([p('NIEGA')]), 'DESACREDITADO');
  assert.equal(constanciaDe([p('NIEGA'), p('AFIRMA')]), 'LITIGIOSO');
  assert.equal(constanciaDe([p('AFIRMA', 'COMPARECENCIA'), p('AFIRMA', 'AUSENCIA')]), 'IGNOTO');
});
test('La casuística declarada es la que se recorre', () => {
  let n = 0; for (const _ of todosLosCasos()) n++;
  assert.equal(n, 571536); assert.equal(CASUISTICA_TOTAL, 571536);
});
