// Auditor de la legislación. No tiene una lista de contradicciones conocidas: compara
// las normas entre sí y recorre la casuística completa con el mismo motor que resuelve.
import { ARTICULOS, REGLAS, citaCorta } from '../corpus/legislacion.js';
import { ORGANISMOS } from '../corpus/organismos.js';
import { FALLOS } from '../corpus/jurisprudencia.js';
import { FORMULARIOS } from '../corpus/formularios.js';
import { ATRIBUTOS, DOMINIOS, CASUISTICA_TOTAL } from './ontologia.js';
import { compilar, interseccion, tamano, vence, CRITERIOS, NOMBRE_CRITERIO } from './motor.js';

export const CUESTIONES = { fondo: 'qué se resuelve', silencio: 'qué significa el silencio', plazo_recurso: 'cuándo se recurre', mencion_del_pedido: 'si el certificado dice quién lo pidió', orden_criterios: 'cómo se resuelven las contradicciones' };
export const GRAVEDAD = { 4: 'Sin salida', 3: 'Depende de cómo se mire', 2: 'Defecto', 1: 'Se resuelve sola' };

const sinAcreditados = (d) => (d ? { ...d, constancia: d.constancia.filter((c) => c !== 'ACREDITADO') } : null);
const primero = (d) => Object.fromEntries(ATRIBUTOS.map((a) => [a, d[a][0]]));

// Recorre todos los casos posibles con un orden de criterios. Los contadores son enteros exactos.
export function relevar(ctx) {
  const motor = compilar({ ...ctx, cuestion: 'fondo' });
  const conteo = { total: 0, declinados: 0, via: {}, sentido: {}, lagunasPor: {} };
  const aplicada = {}; const prevalecio = {}; const ciclos = new Map(); const firmas = new Uint8Array(CASUISTICA_TOTAL);
  const codigo = { CONCEDE: 1, CONDICIONA: 2, DENIEGA: 3 };
  const h = {}; let i = 0; let lagunaTestigo = null;
  (function bajar(k) {
    if (k < ATRIBUTOS.length) { for (const v of DOMINIOS[ATRIBUTOS[k]]) { h[ATRIBUTOS[k]] = v; bajar(k + 1); } return; }
    const pos = i++; conteo.total++;
    if (h.constancia === 'ACREDITADO') { conteo.declinados++; firmas[pos] = 9; return; }
    const d = motor.decidir(h);
    conteo.via[d.via] = (conteo.via[d.via] || 0) + 1;
    if (d.via === 'laguna') { conteo.lagunasPor[h.materia] = (conteo.lagunasPor[h.materia] || 0) + 1; if (!lagunaTestigo) lagunaTestigo = { ...h }; firmas[pos] = 8; return; }
    conteo.sentido[d.sentido] = (conteo.sentido[d.sentido] || 0) + 1;
    firmas[pos] = codigo[d.sentido];
    for (const id of d.aplicables) aplicada[id] = (aplicada[id] || 0) + 1;
    for (const id of d.ganadoras) prevalecio[id] = (prevalecio[id] || 0) + 1;
    if (d.via === 'ciclo') { const c = d.ganadoras.join(); const x = ciclos.get(c); if (x) x.casos++; else ciclos.set(c, { reglas: d.ganadoras, derrotas: d.derrotas.filter((y) => d.ganadoras.includes(y.vence) && d.ganadoras.includes(y.vencida)), casos: 1, testigo: { ...h } }); }
  })(0);
  return { conteo, aplicada, prevalecio, ciclos: [...ciclos.values()], firmas, lagunaTestigo };
}

function componentes(nodos, aristas) {
  // Tarjan: componentes fuertemente conexas de más de un nodo (o con lazo propio).
  let idx = 0; const pila = []; const en = new Set(); const ind = {}; const bajo = {}; const out = [];
  const visitar = (v) => {
    ind[v] = bajo[v] = idx++; pila.push(v); en.add(v);
    for (const w of aristas[v] || []) { if (!(w in ind)) { visitar(w); bajo[v] = Math.min(bajo[v], bajo[w]); } else if (en.has(w)) bajo[v] = Math.min(bajo[v], ind[w]); }
    if (bajo[v] === ind[v]) { const c = []; let w; do { w = pila.pop(); en.delete(w); c.push(w); } while (w !== v); if (c.length > 1 || (aristas[v] || []).includes(v)) out.push(c.reverse()); }
  };
  nodos.forEach((n) => { if (!(n in ind)) visitar(n); });
  return out;
}
export function reenviosCirculares() {
  const ids = [...ARTICULOS.keys()];
  return componentes(ids, Object.fromEntries(ids.map((id) => [id, ARTICULOS.get(id).remite || []])));
}
// ¿Qué orden de criterios elige cada norma si se la aplica a sí misma contra la otra?
export function autosustento(interpretaciones = []) {
  const a = REGLAS.find((r) => r.id === 'L19-3'); const b = REGLAS.find((r) => r.id === 'L22-2');
  return Object.keys(CRITERIOS).map((orden) => {
    const va = vence(a, b, orden, interpretaciones); const vb = vence(b, a, orden, interpretaciones);
    const elige = va ? 'A' : vb ? 'B' : null;
    return { orden, elige, criterio: va || vb, seSostiene: elige === orden };
  });
}

export function auditar({ orden = 'A', interpretaciones = [], suprimidos = [], proposito = null, reglas = REGLAS } = {}) {
  const hallazgos = []; const add = (h) => hallazgos.push(h);
  const ctx = { orden, interpretaciones, reglas };
  const otro = orden === 'A' ? 'B' : 'A';
  const actual = relevar(ctx); const alterno = relevar({ ...ctx, orden: otro });
  let cambian = 0; for (let i = 0; i < actual.firmas.length; i++) if (actual.firmas[i] !== alterno.firmas[i]) cambian++;

  // 1. Pares de normas que contestan distinto la misma pregunta para un mismo caso.
  for (let i = 0; i < reglas.length; i++) for (let j = i + 1; j < reglas.length; j++) {
    const a = reglas[i]; const b = reglas[j];
    if (a.cuestion !== b.cuestion || !(a.cuestion in CUESTIONES) || a.cuestion === 'orden_criterios' || a.sentido === b.sentido) continue;
    let dom = interseccion(a, b); if (a.cuestion === 'fondo') { dom = sinAcreditados(dom); }
    if (!dom || !dom.constancia.length) continue;
    const casos = tamano(dom);
    const gana = (o) => { const x = vence(a, b, o, interpretaciones); if (x) return [a.id, x]; const y = vence(b, a, o, interpretaciones); return y ? [b.id, y] : [null, null]; };
    const [ga, ca] = gana(orden); const [gb] = gana(otro);
    const base = { normas: [a.id, b.id], cuestion: a.cuestion, casos, testigo: a.cuestion === 'fondo' ? primero(dom) : null };
    if (!ga) add({ ...base, id: `ANT-${a.id}-${b.id}`, tipo: 'antinomia', gravedad: 4, titulo: `${citaCorta(a.id)} y ${citaCorta(b.id)} se contradicen y ningún criterio desempata`, explicacion: `Tienen la misma jerarquía y la misma fecha, y ninguna es un caso particular de la otra. Difieren sobre ${CUESTIONES[a.cuestion]}.` });
    else if (ca === 'interpretacion') add({ ...base, id: `INT-${a.id}-${b.id}`, tipo: 'interpretada', gravedad: 1, prevalece: ga, titulo: `${citaCorta(a.id)} y ${citaCorta(b.id)}: decidió el Ministro`, explicacion: `Prevalece ${citaCorta(ga)} por resolución interpretativa.` });
    else if (ga !== gb) add({ ...base, id: `BIS-${a.id}-${b.id}`, tipo: 'bisagra', gravedad: 3, prevalece: ga, titulo: `${citaCorta(a.id)} y ${citaCorta(b.id)}: gana una u otra según qué ley ordene los criterios`, explicacion: `Una es más específica y la otra más reciente. Hoy prevalece ${citaCorta(ga)}; con el otro orden prevalecería ${citaCorta(gb)}.` });
    else add({ ...base, id: `APA-${a.id}-${b.id}`, tipo: 'aparente', gravedad: 1, prevalece: ga, titulo: `${citaCorta(a.id)} y ${citaCorta(b.id)} se contradicen, pero prevalece ${citaCorta(ga)}`, explicacion: `Se resuelve por ${NOMBRE_CRITERIO[ca]}, con cualquiera de los dos órdenes.` });
  }

  // 2. La norma que resuelve contradicciones, contradicha.
  const sosten = autosustento(interpretaciones); const fijos = sosten.filter((s) => s.seSostiene);
  const decidido = interpretaciones.some((i) => [i.prevalece, i.cede].includes('L22-2'));
  if (!decidido) add({ id: 'META', tipo: 'meta', gravedad: 4, normas: ['L19-3', 'L22-2'], cuestion: 'orden_criterios', casos: cambian, testigo: null, sosten,
    titulo: 'Las dos leyes que dicen cómo resolver contradicciones se contradicen', explicacion: `Ambas son leyes. ${fijos.length === 2 ? 'Si se le pregunta a la Ley 19 cuál prevalece, contesta que ella, por ser más específica. Si se le pregunta a la Ley 22, contesta que ella, por ser más reciente. Las dos se dan la razón a sí mismas y ninguna puede dársela a la otra.' : ''} Hoy se aplica la Ley 19 por Acuerdo Plenario 1, porque alguna había que elegir.` });

  // 3. Ciclos: cada norma vence a una y pierde con otra.
  for (const c of actual.ciclos) add({ id: `CIC-${c.reglas.join('-')}`, tipo: 'ciclo', gravedad: 4, normas: c.reglas, cuestion: 'fondo', casos: c.casos, testigo: c.testigo, derrotas: c.derrotas,
    titulo: `${c.reglas.map(citaCorta).join(' · ')}: se vencen en círculo`, explicacion: c.derrotas.map((d) => `${citaCorta(d.vence)} vence a ${citaCorta(d.vencida)} por ${NOMBRE_CRITERIO[d.criterio]}.`).join(' ') });

  // 4. Definiciones que se remiten mutuamente.
  for (const c of reenviosCirculares()) add({ id: `REE-${c.join('-')}`, tipo: 'reenvio', gravedad: 2, normas: c, casos: null, testigo: null, titulo: `${c.map(citaCorta).join(' y ')} se definen uno por el otro`, explicacion: 'Para entender el primero hay que haber entendido el segundo, y viceversa. Se los viene aplicando sin entenderlos.' });

  // 5. Plazos que vencen antes de empezar.
  for (const r of reglas.filter((x) => x.dias < 0)) { const n = tamano(interseccion(r)); add({ id: `PLA-${r.id}`, tipo: 'plazo', gravedad: 2, normas: [r.id, 'L1-7'], casos: n, testigo: null, titulo: `${citaCorta(r.id)} fija un plazo que vence antes de que exista lo que se recurre`, explicacion: 'El derecho a recurrir subsiste, pero hay que ejercerlo antes de la resolución. El sistema lo permite: es el único modo de cumplir las dos normas.' }); }

  // 6. Organismos que la ley da por existentes.
  for (const a of ARTICULOS.values()) for (const o of a.invoca || []) {
    if (!ORGANISMOS[o]) add({ id: `ORG-${a.id}-${o}`, tipo: 'organo', gravedad: 2, normas: [a.id], casos: null, testigo: null, titulo: `${citaCorta(a.id)} exige el dictamen de un organismo que nunca se creó`, explicacion: 'La Comisión Revisora de lo Evidente no figura en ninguna norma de creación. Nadie lo había observado, lo que sería justamente materia de la Comisión.' });
    else if (suprimidos.includes(o) && a.regla) add({ id: `ORG-${a.id}-${o}`, tipo: 'organo', gravedad: 2, normas: [a.id], casos: null, testigo: null, titulo: `${citaCorta(a.id)} asigna asuntos a un organismo suprimido`, explicacion: `${ORGANISMOS[o].nombre} ya no funciona. Los asuntos que le tocaban van a la Sala de Antinomias.` });
  }

  // 7. Instituciones sin causa.
  for (const [k, o] of Object.entries(ORGANISMOS)) if (o.proposito === null && !proposito) add({ id: `CAU-${k}`, tipo: 'causa', gravedad: 2, normas: [o.norma], casos: null, testigo: null, organismo: k, titulo: `${o.nombre}: se desconoce para qué fue creada`, explicacion: suprimidos.includes(k) ? 'Fue suprimida por falta de objeto. El artículo que decía el objeto sigue ilegible, así que tampoco consta que le faltara.' : 'El artículo que lo decía es ilegible. Sigue funcionando.' });

  // 8. Normas que se aplican y nunca prevalecen.
  for (const r of reglas.filter((x) => x.cuestion === 'fondo')) if (actual.aplicada[r.id] && !actual.prevalecio[r.id]) add({ id: `LET-${r.id}`, tipo: 'letra_muerta', gravedad: 2, normas: [r.id], casos: actual.aplicada[r.id], testigo: null, titulo: `${citaCorta(r.id)} es letra muerta`, explicacion: 'Alcanza a estos casos y no prevalece en ninguno. Siempre hay otra que la vence.' });

  // 9. Fallos que se contradicen entre sí.
  for (let i = 0; i < FALLOS.length; i++) for (let j = i + 1; j < FALLOS.length; j++) {
    const a = FALLOS[i]; const b = FALLOS[j]; if (!a.si || !b.si || a.sentido === b.sentido) continue;
    const dom = sinAcreditados(interseccion(a, b)); if (!dom || !dom.constancia.length) continue;
    add({ id: `FAL-${a.id}-${b.id}`, tipo: 'fallos', gravedad: 3, normas: [a.id, b.id], casos: tamano(dom), testigo: primero(dom), titulo: `«${a.caratula}» y «${b.caratula}» resuelven distinto el mismo caso`, explicacion: 'Quien invoque el primero recibirá el segundo, por ser posterior. Conviene no mencionarlos.' });
  }

  // 10. Lagunas.
  const lag = actual.conteo.via.laguna || 0;
  if (lag) add({ id: 'LAG', tipo: 'laguna', gravedad: 2, normas: ['L19-5'], casos: lag, testigo: actual.lagunaTestigo, porMateria: actual.conteo.lagunasPor, titulo: 'Hay casos que ninguna norma prevé', explicacion: 'Se resuelven por analogía con el más parecido, que nunca puede usarse para negar.' });

  hallazgos.sort((x, y) => y.gravedad - x.gravedad || (y.casos || 0) - (x.casos || 0) || (x.id < y.id ? -1 : 1));
  return { hallazgos, conteo: actual.conteo, cambianConElOtroOrden: cambian, orden };
}

// Convierte un caso abstracto en una solicitud presentable en Mesa de Entradas.
const NOMBRES = { HUMANA: 'Una persona que prefiere no decir', ANIMAL: 'Un animal, sin otras señas', INMUEBLE: 'Un inmueble', DEPENDIENTE: 'Un reflejo', ARTIFICIAL: 'Una entidad artificial', PLURAL: 'Dos personas, o una', TEMPORAL: 'Alguien, de otra fecha', MINISTERIO: 'el Ministerio' };
export function solicitudTestigo(h, motivo) {
  const p = { AFIRMA: { tipo: 'TESTIMONIO', sentido: 'AFIRMA', texto: 'Un testigo que dice que sí.' }, NIEGA: { tipo: 'TESTIMONIO', sentido: 'NIEGA', texto: 'Un testigo que dice que no.' }, CALLA: { tipo: 'AUSENCIA', sentido: 'CALLA', texto: 'La falta de testigos.' } };
  const pruebas = { ACREDITADO: [p.AFIRMA], DESACREDITADO: [p.NIEGA], LITIGIOSO: [p.AFIRMA, p.NIEGA], IGNOTO: [p.CALLA] }[h.constancia];
  return { materia: h.materia, pretension: h.pretension, solicitante: { nombre: NOMBRES[h.solicitante], naturaleza: h.solicitante }, contraparte: h.contraparte === 'NINGUNA' ? null : { nombre: NOMBRES[h.contraparte], naturaleza: h.contraparte },
    objeto: FORMULARIOS[h.materia].ejemplo, relato: `Caso testigo construido por la Sala de Antinomias. ${motivo}`.trim(), pruebas, autorreferente: h.autorreferente === 'SI', perjuicio: h.perjuicio, voluntad: h.voluntad, antiguedad: h.antiguedad };
}
