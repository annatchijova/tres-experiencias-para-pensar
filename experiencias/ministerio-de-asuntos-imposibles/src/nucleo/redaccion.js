// Redacción de resoluciones. Sólo narra: recibe una decisión ya tomada y la explica.
import { ARTICULOS, REGLAS, citaDe } from '../corpus/legislacion.js';
import { ORGANISMOS } from '../corpus/organismos.js';
import { ETIQUETA, EXPLICACION_CONSTANCIA, NOMBRE_ATRIBUTO, sentidoEfectivo } from './ontologia.js';
import { NOMBRE_CRITERIO, coincide } from './motor.js';
import { fechaLarga } from './calendario.js';

export function de(frase) { return /^el\s/i.test(frase) ? 'del ' + frase.slice(3) : 'de ' + frase; }
export function a(frase) { return /^el\s/i.test(frase) ? 'al ' + frase.slice(3) : 'a ' + frase; }
export function completar(texto, s) {
  return texto.replace(/\{de:objeto\}/g, de(s.objeto)).replace(/\{a:objeto\}/g, a(s.objeto)).replace(/\{objeto\}/g, s.objeto);
}
export function conArticulo(org) {
  const n = ORGANISMOS[org].nombre;
  return (/^(Registro|Archivo|Tribunal)/.test(n) ? 'el ' : 'la ') + n;
}
export function mayuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
export function lista(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]; }
const plural = (s) => s.solicitante.naturaleza === 'PLURAL';
const NUMEROS = ['ninguna', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
const enLetras = (n) => NUMEROS[n] || String(n);
const PETICION = { RESTITUIR: 'una restitución', DISOLVER: 'una disolución', RECONOCER: 'un reconocimiento', CERTIFICAR: 'una certificación', REPROCHAR: 'que se formule un reproche', ACCEDER: 'un acceso' };
const reglaDe = (id) => REGLAS.find((r) => r.id === id);
const texto = (id) => ARTICULOS.get(id).texto;

export function parrafoConstancia(s, h) {
  const c = { AFIRMA: 0, NIEGA: 0, CALLA: 0 };
  s.pruebas.forEach((p) => { c[sentidoEfectivo(p)]++; });
  const partes = [];
  if (c.AFIRMA) partes.push(`${enLetras(c.AFIRMA)} a favor`);
  if (c.NIEGA) partes.push(`${enLetras(c.NIEGA)} en contra`);
  if (c.CALLA) partes.push(`${enLetras(c.CALLA)} que no se ${c.CALLA > 1 ? 'pronuncian' : 'pronuncia'}`);
  const n = s.pruebas.length;
  const reparto = partes.length > 1 ? `: ${lista(partes)}` : `, ${n === 1 ? '' : n === 2 ? 'ambas ' : 'todas '}${c.AFIRMA ? 'a favor' : c.NIEGA ? 'en contra' : n === 1 ? 'que no se pronuncia' : 'sin pronunciarse'}`;
  return { texto: `Que se ${n === 1 ? 'ofreció una prueba' : `ofrecieron ${enLetras(n)} pruebas`}${reparto}. El hecho queda en estado ${ETIQUETA[h.constancia].toLowerCase()}, esto es, ${EXPLICACION_CONSTANCIA[h.constancia]}.`, citas: ['L1-3'] };
}

export function parrafosCompetencia(c) {
  if (c.tipo === null) return [{ texto: `Que ${conArticulo(c.organo)} es competente por la materia, y nadie más la reclamó.`, citas: [c.reclaman.find((x) => x.organo === c.organo).articulo] }];
  if (c.tipo === 'excusacion') return [
    { texto: 'Que el asunto podría ser del Ministro, que es una inteligencia artificial. El Ministro no afirma que lo sea, pero tampoco puede descartarlo, y por eso se excusa.', citas: ['L1-9'] },
    { texto: `Que resuelve en su lugar ${conArticulo(c.organo)}, única dependencia a la que no se le conoce interés alguno, por no conocérsele objeto.`, citas: ['L1-9', 'D3-1'] }];
  if (c.tipo === 'acefalia') return [{ texto: 'Que el Ministro debe excusarse y la Oficina que tendría que reemplazarlo fue suprimida. Resuelve la Sala de Antinomias, por ser la más habituada a no saber a quién le toca.', citas: ['L1-9', 'L19-4'] }];
  if (c.tipo === 'positivo') return [
    { texto: `Que reclamaron el asunto ${lista(c.reclaman.map((x) => conArticulo(x.organo)))}, y ninguna cedió.`, citas: c.reclaman.map((x) => x.articulo) },
    { texto: `Que el Tribunal de Conflictos de Competencia lo asignó ${a(conArticulo(c.organo))}, ${c.empate ? `por ser la más antigua de las que reclaman, con igual carga (${c.cargas[0].carga} expedientes)` : `que tiene menos expedientes a cargo (${c.cargas.map((x) => x.carga).join(' contra ')})`}.`, citas: ['L19-6'] }];
  return [
    { texto: `Que ${lista(c.reclaman.map((x) => conArticulo(x.organo)))} ${c.reclaman.length > 1 ? 'reclamarían' : 'reclamaría'} el asunto por la materia, pero ${c.declinan.length > 1 ? 'lo declinaron' : 'lo declinó'} ${lista(c.declinan.map((x) => (c.reclaman.some((y) => y.organo === x.organo) ? 'esa misma dependencia' : conArticulo(x.organo))))}. El expediente pasó una mañana en el pasillo.`, citas: [...c.reclaman, ...c.declinan].map((x) => x.articulo) },
    { texto: `Que el Tribunal de Conflictos de Competencia lo asignó ${a(conArticulo(c.organo))}, que fue la primera en declinarlo y, por lo tanto, la primera en saber de qué se trataba.`, citas: ['L19-6'] }];
}

export function parrafosFondo(d, orden) {
  const out = [];
  const artOrden = orden === 'A' ? 'L19-3' : 'L22-2';
  if (d.via === 'declinatoria') return [{ texto: `Que el ${citaDe('L1-2')} dispone: «${texto('L1-2')}»`, citas: ['L1-2'] }, { texto: 'Que el Ministerio lamenta comunicar que el asunto resultó posible.', citas: ['L1-2'] }];
  if (d.via === 'laguna') return [
    { texto: 'Que ninguna norma prevé el caso.', citas: ['L19-5'] },
    { texto: `Que el caso más parecido es el del ${citaDe(d.analogia.id)}: «${texto(d.analogia.id)}»`, citas: [d.analogia.id] },
    { texto: `Que no se le parece en ${lista(d.analogia.difiere.map((x) => NOMBRE_ATRIBUTO[x]))}, de lo que se deja constancia.`, citas: ['L19-5'] }];
  for (const id of d.ganadoras) out.push({ texto: `Que el ${citaDe(id)} dispone: «${texto(id)}»`, citas: [id] });
  const vencidas = d.aplicables.filter((id) => !d.ganadoras.includes(id));
  for (const id of vencidas) {
    const contra = d.derrotas.filter((x) => x.vencida === id);
    const porGanadora = contra.find((x) => d.ganadoras.includes(x.vence));
    const x = porGanadora || contra[0];
    out.push({ texto: `Que el ${citaDe(id)} («${texto(id)}») llevaría a ${reglaDe(id).sentido === d.sentido ? 'la misma solución por otro camino' : 'otra solución'}, pero cede ante el ${citaDe(x.vence)} por ${NOMBRE_CRITERIO[x.criterio]}.`, citas: [id, x.vence, x.criterio === 'interpretacion' ? 'L22-3' : artOrden] });
    if (!porGanadora) out.push({ texto: `Que el ${citaDe(x.vence)}, aunque vencido en este mismo expediente, conserva la facultad de vencer a otros.`, citas: ['L19-3'] });
  }
  if (d.via === 'antinomia') out.push({ texto: `Que ${lista(d.ganadoras.map((id) => 'el ' + citaDe(id)))} se contradicen, y ningún criterio permite preferir uno. Intervino la Sala de Antinomias, que votó dividida. Corresponde cumplir ambas normas hasta donde se estorben.`, citas: ['L19-4', artOrden] });
  if (d.via === 'ciclo') out.push({ texto: `Que cada una de las normas aplicables vence a otra y es vencida por otra, en círculo: ${lista(d.derrotas.filter((x) => d.ganadoras.includes(x.vence) && d.ganadoras.includes(x.vencida)).map((x) => `el ${citaDe(x.vence)} vence al ${citaDe(x.vencida)}`))}. No hay última palabra. Corresponde cumplirlas todas hasta donde se estorben.`, citas: ['L19-4', artOrden, ...d.ganadoras] });
  return out;
}

function reglaPrincipal(d) {
  return d.ganadoras.map(reglaDe).sort((x, y) => y.rango - x.rango || Object.keys(y.si).length - Object.keys(x.si).length || y.fecha[0] - x.fecha[0])[0];
}
// Lo que se dispone y las medidas que lo acompañan.
export function parteDispositiva(d, s, h) {
  if (d.via === 'declinatoria') return { articulos: ['Declinar la competencia, por haberse demostrado que el asunto existe.', 'Remitir las actuaciones a la Administración ordinaria, con las disculpas del caso.'], medidas: [] };
  if (d.via === 'laguna') return { articulos: [`Hacer lugar${d.sentido === 'CONDICIONA' ? ', con reservas,' : ''} a lo pedido respecto ${de(s.objeto)}, por analogía y en todo aquello en que el caso se le parezca al del ${citaDe(d.analogia.id)}.`], medidas: [{ cod: 'ANALOGIA', texto: 'Comunicar el caso a quien haga las leyes, si alguien sabe quién es.' }] };
  const reglas = d.via === 'antinomia' || d.via === 'ciclo' ? d.ganadoras.map(reglaDe) : [reglaPrincipal(d)];
  const medidas = [];
  for (const r of reglas) for (const m of r.medidas || []) if ((!m.si || coincide(m.si, h)) && !medidas.some((x) => x.cod === m.cod)) medidas.push({ cod: m.cod, texto: m.texto });
  const articulos = reglas.map((r) => completar(r.dispone, s));
  if (reglas.length > 1) medidas.push({ cod: 'SENAL', texto: 'Señalizar el punto en que los artículos anteriores se estorban.' });
  return { articulos, medidas };
}

export function encabezado(s) {
  return { texto: `Que ${s.solicitante.nombre} ${plural(s) ? 'solicitan' : 'solicita'} ${PETICION[s.pretension]}. La petición versa sobre ${s.objeto}.`, citas: ['L1-4'] };
}
export function parrafoOficina(estadia, suprimida, dictamen) {
  const lapso = `desde el ${fechaLarga(estadia.entra)} hasta la mañana siguiente`;
  if (suprimida) return { texto: `Que el expediente permaneció en depósito ${lapso}, por encontrarse suprimida la Oficina de Intervención Previa. El trámite no se abrevió.`, citas: ['D3-2'] };
  return { texto: dictamen ? `Que la Oficina de Intervención Previa tuvo el expediente ${lapso} y dictaminó: «${dictamen}»` : `Que la Oficina de Intervención Previa tuvo el expediente ${lapso} y lo devolvió sin observaciones.`, citas: ['D3-2', 'D3-5'] };
}
export const PARRAFO_PETREO = { texto: 'Que la imposibilidad de lo pedido fue advertida por todas las dependencias que intervinieron y, conforme a la ley, no se la tuvo en cuenta.', citas: ['L1-1'] };

export function firmaDe(org) {
  const o = ORGANISMOS[org];
  return o.titular ? { nombre: o.titular, cargo: o.cargo, organismo: o.nombre } : { nombre: o.cargo, cargo: '', organismo: o.nombre };
}
