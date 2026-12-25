// Motor de decisión. Es una función pura de los hechos, las normas, el orden de criterios
// y las interpretaciones ministeriales. El auditor usa exactamente este mismo código.
import { REGLAS } from '../corpus/legislacion.js';
import { DOMINIOS, ATRIBUTOS } from './ontologia.js';

export const CRITERIOS = {
  A: ['jerarquia', 'especialidad', 'posterioridad'],
  B: ['jerarquia', 'posterioridad', 'especialidad'],
};
export const NOMBRE_CRITERIO = {
  jerarquia: 'mayor jerarquía', especialidad: 'mayor especificidad', posterioridad: 'fecha posterior', interpretacion: 'interpretación ministerial',
};

// Razones por las que una norma puede negar o conceder algo. La imposibilidad no está,
// y no está por ley. Agregarla acá no alcanza: hay una prueba que lo impide.
const RAZONES_PROHIBIDAS = /imposib/i;

export function valoresAdmitidos(regla, atributo) { return regla.si[atributo] || DOMINIOS[atributo]; }
export function coincide(si, hechos) { return ATRIBUTOS.every((a) => !si[a] || si[a].includes(hechos[a])); }
export function interseccion(...reglas) {
  const out = {};
  for (const a of ATRIBUTOS) {
    out[a] = DOMINIOS[a].filter((v) => reglas.every((r) => valoresAdmitidos(r, a).includes(v)));
    if (!out[a].length) return null;
  }
  return out;
}
export function tamano(dominio) { return ATRIBUTOS.reduce((n, a) => n * dominio[a].length, 1); }

export function esMasEspecifica(a, b) {
  let estricta = false;
  for (const at of ATRIBUTOS) {
    const va = valoresAdmitidos(a, at); const vb = valoresAdmitidos(b, at);
    if (!va.every((v) => vb.includes(v))) return false;
    if (va.length < vb.length) estricta = true;
  }
  return estricta || (a.alcance === 'especial' && b.alcance === 'general');
}
function compararFechas(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}
const PRUEBA_CRITERIO = {
  jerarquia: (a, b) => a.rango - b.rango,
  especialidad: (a, b) => (esMasEspecifica(a, b) ? 1 : esMasEspecifica(b, a) ? -1 : 0),
  posterioridad: (a, b) => compararFechas(a.fecha, b.fecha),
};
// Devuelve el criterio por el que «a» vence a «b», o null si no la vence.
export function vence(a, b, orden, interpretaciones = []) {
  const dicho = interpretaciones.find((i) => (i.prevalece === a.id && i.cede === b.id) || (i.prevalece === b.id && i.cede === a.id));
  if (dicho) return dicho.prevalece === a.id ? 'interpretacion' : null;
  for (const c of CRITERIOS[orden]) {
    const r = PRUEBA_CRITERIO[c](a, b);
    if (r > 0) return c;
    if (r < 0) return null;
  }
  return null;
}

// Prepara las normas de una cuestión para decidir muchos casos rápido.
export function compilar({ cuestion = 'fondo', orden = 'A', interpretaciones = [], reglas = REGLAS } = {}) {
  const rs = reglas.filter((r) => r.cuestion === cuestion);
  const n = rs.length;
  const derrota = rs.map((a) => rs.map((b) => (a !== b && a.sentido !== b.sentido ? vence(a, b, orden, interpretaciones) : null)));
  const memoria = new Map();

  function indices(h) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const si = rs[i].si; let ok = true;
      for (const a in si) if (!si[a].includes(h[a])) { ok = false; break; }
      if (ok) out.push(i);
    }
    return out;
  }
  // Cuando todas pierden contra alguna, quedan las que además vencen a otra. Las que sólo pierden, pierden.
  function nucleoCircular(ids) {
    let nucleo = ids; let antes;
    do { antes = nucleo.length; nucleo = nucleo.filter((i) => nucleo.some((j) => derrota[i][j])); } while (nucleo.length !== antes);
    return nucleo;
  }
  function decidirConjunto(ids) {
    const clave = ids.join(',');
    let d = memoria.get(clave);
    if (d) return d;
    if (!ids.length) d = { via: 'laguna', sentido: null, ganadoras: [], aplicables: [], derrotas: [] };
    else {
      const derrotas = [];
      for (const i of ids) for (const j of ids) if (derrota[i][j]) derrotas.push({ vence: rs[i].id, vencida: rs[j].id, criterio: derrota[i][j] });
      const caidas = new Set(derrotas.map((x) => x.vencida));
      let quedan = ids.filter((i) => !caidas.has(rs[i].id));
      let via;
      if (!quedan.length) { via = 'ciclo'; quedan = nucleoCircular(ids); }
      else if (new Set(quedan.map((i) => rs[i].sentido)).size > 1) via = 'antinomia';
      else via = derrotas.length ? 'criterio' : 'norma';
      // Art. 4 de la Ley 19: en el empate ninguna cede y se cumplen todas las que quedan.
      const sentido = via === 'antinomia' || via === 'ciclo' ? 'CONDICIONA' : rs[quedan[0]].sentido;
      d = { via, sentido, ganadoras: quedan.map((i) => rs[i].id), aplicables: ids.map((i) => rs[i].id), derrotas };
    }
    memoria.set(clave, d);
    return d;
  }
  return { reglas: rs, indices, decidirConjunto, decidir: (h) => decidirConjunto(indices(h)) };
}

// Art. 5 de la Ley 19: el caso más parecido, y en qué no se parece. Nunca para negar.
export function analogia(h, reglas = REGLAS) {
  let mejor = null;
  for (const r of reglas) {
    if (r.cuestion !== 'fondo' || r.sentido === 'DENIEGA') continue;
    const condiciones = Object.keys(r.si);
    const difiere = condiciones.filter((a) => !r.si[a].includes(h[a]));
    const comparte = condiciones.length - difiere.length;
    const puntaje = [-difiere.length, comparte, r.rango];
    if (!mejor || puntaje.some((v, i) => v !== mejor.puntaje[i]) && primeraDiferencia(puntaje, mejor.puntaje) > 0
      || iguales(puntaje, mejor.puntaje) && compararFechas(r.fecha, mejor.regla.fecha) > 0) mejor = { regla: r, difiere, comparte, puntaje };
  }
  return { id: mejor.regla.id, sentido: mejor.regla.sentido, difiere: mejor.difiere };
}
function iguales(a, b) { return a.every((v, i) => v === b[i]); }
function primeraDiferencia(a, b) { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; }

export function decidirFondo(h, ctx) {
  const jurisdiccion = compilar({ ...ctx, cuestion: 'jurisdiccion' }).decidir(h);
  if (jurisdiccion.sentido === 'DECLINA') return verificarClausulaPetrea({ ...jurisdiccion, via: 'declinatoria' }, ctx.reglas);
  const d = (ctx.fondo || compilar({ ...ctx, cuestion: 'fondo' })).decidir(h);
  if (d.via !== 'laguna') return verificarClausulaPetrea(d, ctx.reglas);
  const an = analogia(h, ctx.reglas);
  return verificarClausulaPetrea({ ...d, sentido: an.sentido, ganadoras: [an.id], analogia: an }, ctx.reglas);
}

export class ActoNulo extends Error {}
// Art. 1 de la Ley Orgánica. No confía en quien redactó la norma: revisa el fundamento.
export function verificarClausulaPetrea(decision, reglas = REGLAS) {
  if (!decision.ganadoras.length) throw new ActoNulo('Resolución sin fundamento (art. 5 de la Ley Orgánica).');
  for (const id of decision.ganadoras) {
    const r = reglas.find((x) => x.id === id);
    if (!r || !r.razon) throw new ActoNulo(`El fundamento ${id} no dice por qué (art. 5 de la Ley Orgánica).`);
    if (RAZONES_PROHIBIDAS.test(r.razon)) throw new ActoNulo(`El fundamento ${id} se apoya en la imposibilidad de lo pedido (art. 1 de la Ley Orgánica).`);
  }
  return decision;
}

// Competencia: quién reclama, quién declina, a quién le toca.
export function resolverCompetencia(h, { cargas = {}, suprimidos = [], reglas = REGLAS } = {}) {
  const ap = reglas.filter((r) => r.cuestion === 'competencia' && coincide(r.si, h));
  const desplaza = ap.find((r) => r.desplaza);
  const base = { reclaman: [], declinan: [], tipo: null };
  if (desplaza) {
    if (!suprimidos.includes(desplaza.organo)) return { ...base, tipo: 'excusacion', organo: desplaza.organo, reclaman: [{ organo: desplaza.organo, articulo: desplaza.id }] };
    return { ...base, tipo: 'acefalia', organo: 'SAN', reclaman: [{ organo: desplaza.organo, articulo: desplaza.id }] };
  }
  const declinan = ap.filter((r) => r.sentido === 'DECLINA').map((r) => ({ organo: r.organo, articulo: r.id }));
  const reclaman = ap.filter((r) => r.sentido === 'ASUME').map((r) => ({ organo: r.organo, articulo: r.id }));
  const quedan = reclaman.filter((x) => !declinan.some((d) => d.organo === x.organo));
  if (quedan.length === 1) return { reclaman, declinan, tipo: null, organo: quedan[0].organo };
  if (quedan.length > 1) {
    const orden = quedan.map((x, i) => ({ ...x, i, carga: cargas[x.organo] || 0 })).sort((a, b) => a.carga - b.carga || a.i - b.i);
    return { reclaman, declinan, tipo: 'positivo', organo: orden[0].organo, cargas: orden.map((o) => ({ organo: o.organo, carga: o.carga })), empate: orden[0].carga === orden[1].carga };
  }
  return { reclaman, declinan, tipo: 'negativo', organo: declinan[0].organo };
}
