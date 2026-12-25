import test from 'node:test';
import assert from 'node:assert/strict';
import { concluir, resolver, ensobrar, ignorancia, DEPENDENCIAS, SOBRE, semilla } from '../src/motor.mjs';
import { PREGUNTAS, PIEZAS, CAJONES, IDS_CURADORES, activasCon } from '../src/coleccion.mjs';

const ids = CAJONES.map(c => c.id);
const subconjuntos = Array.from({ length: 2 ** ids.length }, (_, m) => ids.filter((_, i) => m >> i & 1));
const con = (q, abiertos) => concluir(PREGUNTAS[q], IDS_CURADORES, PIEZAS, activasCon(abiertos));

test('el orden de llegada de las piezas no cambia ninguna conclusión', () => {
  const azar = semilla(7);
  for (let k = 0; k < 200; k++) {
    const mezcla = [...ids].map(x => [azar(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    for (const q in PREGUNTAS) assert.deepEqual(con(q, mezcla), con(q, ids));
  }
});

test('toda conclusión alcanzable tiene un texto para la pared', () => {
  for (const s of subconjuntos) for (const q in PREGUNTAS) {
    const c = con(q, s);
    assert.ok(PREGUNTAS[q].conclusiones[c.clave], `${q} ${c.clave} con ${s}`);
  }
});

test('en el censo hay al menos dos curadores firmes en cosas distintas, con cualquier evidencia', () => {
  for (const s of subconjuntos) {
    const firmes = new Set(con('unidad', s).posturas.map(p => p.sostiene).filter(Boolean));
    assert.ok(firmes.size >= 2, `se pusieron de acuerdo con: ${s}`);
  }
});

test('la ceremonia refuerza a los tres curadores en direcciones opuestas', () => {
  const a = con('unidad', []), b = con('unidad', ['cumple']);
  a.posturas.forEach((p, i) => assert.ok(b.posturas[i].margen > p.margen && b.posturas[i].prefiere === p.prefiere));
});

test('el museo empieza equivocado, seguro y por unanimidad, y después se corrige', () => {
  assert.equal(con('muertes', []).clave, 'firme:varias');
  assert.equal(con('paraguas', []).clave, 'firme:ofrenda');
  assert.equal(con('muertes', ids).clave, 'firme:una');
  assert.equal(con('paraguas', ids).clave, 'mayoria:pretexto');
});

test('corregirse pasa por no saber: la sala 1 crece antes de achicarse', () => {
  const [a, b, c] = [[], ['tapa'], ['tapa', 'contestador']].map(s => ignorancia(con('muertes', s)));
  assert.ok(b > a && b > c);
});

test('una hipótesis que nadie pensó no recibe puntos hasta que una pieza la abre', () => {
  for (const s of subconjuntos) {
    const tiene = 'pretexto' in con('paraguas', s).posturas[0].puntos;
    assert.equal(tiene, s.includes('hombro'));
  }
});

test('Catastro se recusa cuando aparece la chapa, y sólo entonces', () => {
  for (const s of subconjuntos) assert.deepEqual(con('comprender', s).recusados, s.includes('serie') ? ['ca'] : []);
  assert.equal(con('comprender', []).clave, 'mayoria:si');
  assert.equal(con('comprender', ['serie']).clave, 'firme:si');
});

test('la pregunta de la sala 7 es circular, y dejaría de serlo si alguien trajera una descripción', () => {
  for (const q in DEPENDENCIAS) assert.equal(resolver(q).estado, 'indeterminado');
  assert.equal(resolver('reconocerian').ciclo.length, 4);
  const conDescripcion = { ...DEPENDENCIAS, descripcion: { valor: true } };
  assert.equal(resolver('reconocerian', conDescripcion).estado, 'resuelto');
});

test('un sobre de la sala 6 es compatible con cualquier texto', () => {
  const sobre = ensobrar('esto no lo va a leer nadie');
  assert.equal(sobre.length, SOBRE);
  assert.equal(ensobrar('').length, SOBRE);
  for (const otro of ['', 'hola', 'algo completamente distinto, y bastante más largo']) {
    const plano = new Uint8Array(SOBRE); plano.set(new TextEncoder().encode(otro));
    const ruido = sobre.map((b, i) => b ^ plano[i]);        // existe un ruido que lo explica
    assert.deepEqual(ensobrar(otro, b => (b.set(ruido), b)), sobre);
  }
});

test('ensobrar borra el ruido', () => {
  let visto;
  ensobrar('x', b => { b.fill(9); visto = b; return b; });
  assert.ok(visto.every(b => b === 0));
});
