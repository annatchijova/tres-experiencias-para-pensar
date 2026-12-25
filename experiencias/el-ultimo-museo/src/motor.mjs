// Motor de creencias del museo.
//
// Cada curador lleva, para cada pregunta, un puntaje entero por hipótesis, en
// decibanes (la unidad que inventaron en Bletchley para pesar evidencia: 10
// decibanes = 10 a 1). Sumar enteros es conmutativo, así que el orden en que
// aparecen las piezas no cambia la conclusión. Cambia la historia, y de eso se
// ocupa la fe de erratas.
//
// Los decimales sólo se usan para dibujar. Ninguna conclusión depende de ellos.

export const FIRME = 10; // ventaja mínima (10 a 1) para que un curador afirme algo

/** Qué piezas quedaron desmentidas o reclasificadas por otras que están activas. */
export function socavadas(piezas, activas) {
  const s = new Set();
  for (const p of piezas) if (activas.has(p.id)) for (const x of p.socava ?? []) s.add(x);
  return s;
}

/** Hipótesis que alguien ya concibió. Algunas no existen hasta que una pieza las abre. */
export function hipotesisConcebidas(pregunta, piezas, activas) {
  return pregunta.hipotesis
    .filter(h => !h.abiertaPor || activas.has(h.abiertaPor))
    .map(h => h.id);
}

/** Postura de un curador ante una pregunta, con el desglose de por qué. */
export function postura(pregunta, curador, piezas, activas) {
  const recusa = piezas.find(p => activas.has(p.id) && p.recusa?.[pregunta.id]?.includes(curador));
  const hips = hipotesisConcebidas(pregunta, piezas, activas);
  const puntos = Object.fromEntries(hips.map(h => [h, pregunta.previa?.[curador]?.[h] ?? 0]));
  const s = socavadas(piezas, activas);
  const razones = [];

  for (const p of piezas) {
    if (!activas.has(p.id)) continue;
    const fuente = s.has(p.id) && p.siSocavada ? p.siSocavada : p.pesos;
    const w = fuente?.[pregunta.id]?.[curador];
    if (!w) continue;
    for (const [h, db] of Object.entries(w)) {
      if (!(h in puntos)) continue;
      if (!Number.isInteger(db)) throw new Error(`Peso no entero en ${p.id}`);
      puntos[h] += db;
      if (db) razones.push({ pieza: p.id, h, db, socavada: s.has(p.id) });
    }
  }

  const orden = [...hips].sort((a, b) => puntos[b] - puntos[a] || (a < b ? -1 : 1));
  const margen = puntos[orden[0]] - puntos[orden[1]];
  return {
    curador, puntos, razones, margen,
    prefiere: margen > 0 ? orden[0] : null,
    sostiene: !recusa && margen >= FIRME ? orden[0] : null,
    recusado: recusa ? recusa.id : null,
  };
}

/** Conclusión del museo: qué se puede escribir en la pared con lo que hay. */
export function concluir(pregunta, curadores, piezas, activas) {
  const posturas = curadores.map(c => postura(pregunta, c, piezas, activas));
  const votan = posturas.filter(p => !p.recusado);
  const cuenta = {};
  for (const p of votan) if (p.sostiene) cuenta[p.sostiene] = (cuenta[p.sostiene] ?? 0) + 1;
  const [h, n] = Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0] ?? [null, 0];

  let estado = 'disputa', hipotesis = null;
  if (h && n === votan.length) { estado = 'firme'; hipotesis = h; }
  else if (h && n * 2 > votan.length) { estado = 'mayoria'; hipotesis = h; }

  return {
    pregunta: pregunta.id, estado, hipotesis, posturas,
    disidentes: hipotesis ? votan.filter(p => p.sostiene !== hipotesis).map(p => p.curador) : [],
    recusados: posturas.filter(p => p.recusado).map(p => p.curador),
    clave: `${estado}:${hipotesis ?? '-'}`,
  };
}

/** Cuánto no sabe el museo, de 0 a 1. Sólo sirve para dibujar las paredes. */
export function ignorancia(conclusion) {
  const votan = conclusion.posturas.filter(p => !p.recusado);
  const mezcla = {};
  for (const p of votan) {
    const max = Math.max(...Object.values(p.puntos));
    const e = Object.entries(p.puntos).map(([h, db]) => [h, 10 ** ((db - max) / 10)]);
    const z = e.reduce((a, [, x]) => a + x, 0);
    for (const [h, x] of e) mezcla[h] = (mezcla[h] ?? 0) + x / z / votan.length;
  }
  const ps = Object.values(mezcla);
  if (ps.length < 2) return 0;
  return -ps.reduce((a, p) => a + (p > 0 ? p * Math.log(p) : 0), 0) / Math.log(ps.length);
}

// ---------------------------------------------------------------------------
// La pregunta que el museo no puede contestar.
//
// No hay ningún «no se puede» escrito a mano. Hay un grafo de qué hace falta
// saber para saber cada cosa, y una función que intenta resolverlo.

export const DEPENDENCIAS = {
  reconocerian:  { necesita: ['testimonio'] },
  testimonio:    { necesita: ['testigo'] },
  testigo:       { necesita: ['descripcion'] },
  descripcion:   { necesita: ['reconocerian'] },
};

export function resolver(nodo, deps = DEPENDENCIAS, camino = []) {
  const i = camino.indexOf(nodo);
  if (i >= 0) return { estado: 'indeterminado', ciclo: camino.slice(i) };
  const d = deps[nodo];
  if (!d) return { estado: 'desconocido', falta: nodo };
  if ('valor' in d) return { estado: 'resuelto', valor: d.valor };
  let ultimo = { estado: 'resuelto', valor: undefined };
  for (const n of d.necesita) {
    const r = resolver(n, deps, [...camino, nodo]);
    if (r.estado !== 'resuelto') return r;
    ultimo = r;
  }
  return ultimo;
}

// ---------------------------------------------------------------------------
// Sala 6. Libreta de un solo uso: el texto se combina con ruido del mismo largo
// y el ruido se destruye. Lo que queda es compatible con todos los textos
// posibles, incluido ninguno. No es difícil de abrir: no hay qué abrir.

export const SOBRE = 1120; // bytes; todos los sobres miden lo mismo

export function ensobrar(texto, azar = b => crypto.getRandomValues(b)) {
  const plano = new Uint8Array(SOBRE);
  const bytes = new TextEncoder().encode(texto);
  if (bytes.length > SOBRE) throw new RangeError('No entra en el sobre');
  plano.set(bytes);
  const ruido = azar(new Uint8Array(SOBRE));
  const sobre = new Uint8Array(SOBRE);
  for (let i = 0; i < SOBRE; i++) sobre[i] = plano[i] ^ ruido[i];
  plano.fill(0); bytes.fill(0); ruido.fill(0);
  return sobre;
}

// Azar con semilla, para que el papel tenga siempre las mismas manchas.
export function semilla(n) {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
