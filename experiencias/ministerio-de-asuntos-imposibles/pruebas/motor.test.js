import test from 'node:test';
import assert from 'node:assert/strict';
import { REGLAS } from '../src/corpus/legislacion.js';
import { SALA_DE_ESPERA } from '../src/corpus/formularios.js';
import { hechosDe, todosLosCasos } from '../src/nucleo/ontologia.js';
import { compilar, decidirFondo, vence, verificarClausulaPetrea, ActoNulo, resolverCompetencia, coincide } from '../src/nucleo/motor.js';
import { auditar, autosustento, reenviosCirculares, solicitudTestigo } from '../src/nucleo/auditor.js';

// Resultado esperado de los ocho casos, razonado a mano sobre el texto de la ley.
const ESPERADO = [
  ['DVD', null, 'norma', 'DENIEGA'], ['DTN', null, 'norma', 'CONCEDE'], ['SIC', 'positivo', 'antinomia', 'CONDICIONA'], ['RID', null, 'criterio', 'CONCEDE'],
  ['DAP', 'positivo', 'criterio', 'CONCEDE'], ['ENC', null, 'criterio', 'CONCEDE'], ['FHF', 'negativo', 'criterio', 'CONCEDE'], ['OIP', 'excusacion', 'criterio', 'CONDICIONA'],
];
test('Los ocho casos de la sala de espera', () => {
  const cargas = {};
  SALA_DE_ESPERA.forEach((c, i) => {
    const h = hechosDe(c.solicitud); const comp = resolverCompetencia(h, { cargas }); cargas[comp.organo] = (cargas[comp.organo] || 0) + 1;
    const d = decidirFondo(h, { orden: 'A', interpretaciones: [], reglas: REGLAS });
    assert.deepEqual([comp.organo, comp.tipo, d.via, d.sentido], ESPERADO[i], c.resumen);
  });
});

test('Cláusula pétrea: los 571.536 casos se resuelven, ninguno por imposible, y la analogía no niega', () => {
  const ctx = { orden: 'A', interpretaciones: [], reglas: REGLAS }; ctx.fondo = compilar({ ...ctx, cuestion: 'fondo' });
  const razon = new Map(REGLAS.map((r) => [r.id, r.razon])); let n = 0;
  for (const h of todosLosCasos()) {
    const d = decidirFondo(h, ctx); n++;
    if (!['CONCEDE', 'CONDICIONA', 'DENIEGA', 'DECLINA'].includes(d.sentido) || !d.ganadoras.length) assert.fail(JSON.stringify({ h, d }));
    if (d.ganadoras.some((id) => /impos/i.test(razon.get(id)))) assert.fail(JSON.stringify(h));
    if (d.via === 'laguna' && d.sentido === 'DENIEGA') assert.fail(JSON.stringify(h));
  }
  assert.equal(n, 571536);
});
test('Control negativo: una norma que niegue por imposibilidad produce un acto nulo', () => {
  const mala = { id: 'X-1', cuestion: 'fondo', rango: 4, fecha: [2026, 12, 25], si: { materia: ['TIEMPO'] }, sentido: 'DENIEGA', razon: 'imposibilidad material', medidas: [] };
  const h = hechosDe(SALA_DE_ESPERA[1].solicitud);
  assert.throws(() => decidirFondo(h, { orden: 'A', interpretaciones: [], reglas: [...REGLAS, mala] }), (e) => e instanceof ActoNulo && /X-1 se apoya en la imposibilidad/.test(e.message));
  assert.throws(() => verificarClausulaPetrea({ ganadoras: [] }), /sin fundamento/);
});

const regla = (id, si, sentido, rango, anio) => ({ id, cuestion: 'fondo', si, sentido, rango, fecha: [anio, 1, 1], razon: 'x' });
test('Criterios: jerarquía primero siempre; especialidad y fecha según el orden', () => {
  const general = regla('G', { materia: ['TIEMPO'] }, 'DENIEGA', 3, 1980); const especial = regla('E', { materia: ['TIEMPO'], solicitante: ['ANIMAL'] }, 'CONCEDE', 3, 1950);
  assert.equal(vence(especial, general, 'A'), 'especialidad'); assert.equal(vence(general, especial, 'A'), null);
  assert.equal(vence(general, especial, 'B'), 'posterioridad'); assert.equal(vence(especial, general, 'B'), null);
  const decreto = regla('D', { materia: ['TIEMPO'], solicitante: ['ANIMAL'], voluntad: ['SE_OPONE'] }, 'DENIEGA', 2, 1999);
  assert.equal(vence(especial, decreto, 'A'), 'jerarquia'); assert.equal(vence(especial, decreto, 'B'), 'jerarquia');
  assert.equal(vence(general, especial, 'A', [{ prevalece: 'G', cede: 'E' }]), 'interpretacion');
});
test('La norma vencida conserva la facultad de vencer (Ley 19, art. 3)', () => {
  const h = hechosDe(SALA_DE_ESPERA[6].solicitud); const d = compilar({}).decidir(h);
  assert.deepEqual(d.ganadoras, ['L80-1']);
  assert.ok(d.derrotas.some((x) => x.vence === 'L40-4' && x.vencida === 'L80-2') && d.derrotas.some((x) => x.vence === 'L80-1' && x.vencida === 'L40-4'));
});

const base = auditar();
test('El auditor cuenta bien: cada par se vuelve a contar con un recorrido ingenuo', () => {
  const pares = base.hallazgos.filter((x) => ['antinomia', 'bisagra'].includes(x.tipo)); const cuenta = pares.map(() => 0);
  const rs = pares.map((p) => p.normas.map((id) => REGLAS.find((r) => r.id === id)));
  for (const h of todosLosCasos()) if (h.constancia !== 'ACREDITADO') rs.forEach(([a, b], i) => { if (coincide(a.si, h) && coincide(b.si, h)) cuenta[i]++; });
  assert.deepEqual(pares.map((p) => p.casos), cuenta); assert.ok(cuenta.every((n) => n > 0));
  const { total, declinados, via } = base.conteo;
  assert.equal(Object.values(via).reduce((x, y) => x + y, declinados), total);
});
test('Cada caso testigo, presentado en Mesa de Entradas, reproduce la contradicción que ilustra', () => {
  for (const h of base.hallazgos.filter((x) => x.testigo && ['antinomia', 'ciclo'].includes(x.tipo))) {
    const hechos = hechosDe(solicitudTestigo(h.testigo, '')); assert.deepEqual(hechos, h.testigo);
    const d = compilar({}).decidir(hechos); assert.ok(h.normas.every((id) => d.aplicables.includes(id)), h.id);
    if (h.tipo === 'ciclo') assert.equal(d.via, 'ciclo');
  }
});
test('El auditor encuentra una contradicción nueva y deja de ver una que se deroga', () => {
  const ids = (r) => new Set(r.hallazgos.map((h) => h.id));
  assert.ok(ids(base).has('ANT-L14-6-L14-7'));
  assert.ok(!ids(auditar({ reglas: REGLAS.filter((r) => r.id !== 'L14-7') })).has('ANT-L14-6-L14-7'));
  const nueva = { ...regla('L14-99', { materia: ['VINCULO'], pretension: ['RESTITUIR'], perjuicio: ['TERCERO'] }, 'CONCEDE', 3, 0), fecha: [1926, 6, 21] };
  assert.ok(ids(auditar({ reglas: [...REGLAS, nueva] })).has('ANT-L14-2-L14-99'));
});
test('Las dos leyes de interpretación se dan la razón a sí mismas', () => {
  assert.deepEqual(autosustento().map((s) => [s.orden, s.elige, s.seSostiene]), [['A', 'A', true], ['B', 'B', true]]);
});
test('Los artículos 7 de la Ley 19 y del Decreto 30 se definen uno por el otro, y no hay otro círculo', () => {
  assert.deepEqual(reenviosCirculares().map((c) => c.sort()), [['D30-7', 'L19-7']]);
});
test('Resolver una contradicción por interpretación puede crear otra', () => {
  const r = auditar({ interpretaciones: [{ prevalece: 'L80-2', cede: 'L80-1' }] });
  assert.ok(!r.hallazgos.some((h) => h.id === 'ANT-L80-1-L80-2'));
  const nuevo = r.hallazgos.find((h) => h.tipo === 'ciclo' && h.normas.includes('L80-1')); assert.deepEqual([...nuevo.normas].sort(), ['L40-4', 'L80-1', 'L80-2']);
  assert.ok(!base.hallazgos.some((h) => h.tipo === 'ciclo' && h.normas.includes('L80-1')));
});
