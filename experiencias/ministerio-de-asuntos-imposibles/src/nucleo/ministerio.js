// Estado del Ministerio. Todo cambio entra por ejecutar(orden), se asienta en el Libro
// y puede reproducirse: el mismo archivo de órdenes da siempre el mismo Libro.
import { NORMAS, ARTICULOS, REGLAS, citaDe, citaCorta } from '../corpus/legislacion.js';
import { ORGANISMOS } from '../corpus/organismos.js';
import { FALLOS, FALLO_POR_ID } from '../corpus/jurisprudencia.js';
import { FORMULARIOS } from '../corpus/formularios.js';
import { SOBRE } from '../corpus/sobre.js';
import { sellar, normalizarRecuerdo, huellaRecuerdo, abrirSobre } from './sello.js';
import { DOMINIOS, TIPOS_PRUEBA, SENTIDOS_PRUEBA, ETIQUETA, NOMBRE_ATRIBUTO, EXPLICACION_CONSTANCIA, hechosDe } from './ontologia.js';
import { compilar, coincide, decidirFondo, resolverCompetencia, verificarClausulaPetrea } from './motor.js';
import { DIA_INAUGURAL, esHabil, motivoInhabil, habilesEntre, vencimiento, fechaLarga, civil } from './calendario.js';
import { asentar, verificarLibro, ACTA_CERO } from './libro.js';
import { conArticulo, mayuscula, lista, encabezado, parrafoConstancia, parrafosCompetencia, parrafosFondo, parrafoOficina, parteDispositiva, completar, firmaDe, PARRAFO_PETREO } from './redaccion.js';

export class ErrorAdministrativo extends Error {}
const negar = (m) => { throw new ErrorAdministrativo(m); };

export const FORMATO = 'MAI/1';
export const HUELLA_DIGESTO = sellar({
  normas: NORMAS.map((n) => ({ id: n.id, rango: n.rango, fecha: n.fecha, articulos: n.articulos.map((a) => ({ n: a.n, texto: a.texto, regla: a.regla ? { cuestion: a.regla.cuestion, si: a.regla.si, sentido: a.regla.sentido, organo: a.regla.organo || '' } : null })) })),
  fallos: FALLOS.map((f) => ({ id: f.id, si: f.si || null, sentido: f.sentido || '' })),
});

export const AGRAVIOS = {
  PRUEBA: { nombre: 'Hay prueba nueva', detalle: 'Agrega una prueba y pide que se vuelva a mirar qué consta.' },
  NORMA: { nombre: 'Se aplicó la ley equivocada', detalle: 'Pide que se decida con el otro orden de criterios entre normas.' },
  PRECEDENTE: { nombre: 'Ya se resolvió distinto', detalle: 'Invoca un fallo. La Cámara lo aplica si los hechos coinciden, y si no dice en qué difieren.' },
  IMPOSIBILIDAD: { nombre: 'Me rechazaron por imposible y no lo dicen', detalle: 'Pide que se revisen los fundamentos uno por uno.' },
  FAVORABLE: { nombre: 'Me dieron lo que pedí', detalle: 'Conseguir algo también es un agravio (art. 7 de la Ley Orgánica).' },
};
const LIMITE_MITADES = 14;

export function validarSolicitud(s) {
  if (!s || typeof s !== 'object') negar('No hay solicitud.');
  const texto = (v, campo, max) => { if (typeof v !== 'string' || !v.trim()) negar(`Falta ${campo}.`); if (v.length > max) negar(`${mayuscula(campo)} es demasiado largo: el máximo es de ${max} caracteres.`); return v.trim(); };
  const uno = (v, dom, campo) => { if (!DOMINIOS[dom].includes(v)) negar(`No se reconoce ${campo}: ${String(v)}.`); return v; };
  if (!Array.isArray(s.pruebas) || s.pruebas.length > 10) negar('Se admiten hasta diez pruebas por solicitud.');
  return {
    materia: uno(s.materia, 'materia', 'la materia'), pretension: uno(s.pretension, 'pretension', 'lo que se pide'),
    solicitante: { nombre: texto(s.solicitante?.nombre, 'el nombre de quien solicita', 120), naturaleza: uno(s.solicitante.naturaleza, 'solicitante', 'la naturaleza') },
    contraparte: s.contraparte && s.contraparte.naturaleza !== 'NINGUNA' ? { nombre: texto(s.contraparte.nombre, 'el nombre de la contraparte', 120), naturaleza: uno(s.contraparte.naturaleza, 'contraparte', 'la naturaleza de la contraparte') } : null,
    objeto: texto(s.objeto, 'sobre qué versa la petición', 200).replace(/[.\s]+$/, ''), relato: texto(s.relato, 'el relato de los hechos', 1500),
    pruebas: s.pruebas.map(validarPrueba), autorreferente: s.autorreferente === true,
    perjuicio: uno(s.perjuicio, 'perjuicio', 'el perjuicio'), voluntad: uno(s.voluntad, 'voluntad', 'la voluntad'), antiguedad: uno(s.antiguedad, 'antiguedad', 'la antigüedad'),
  };
}
function validarPrueba(p) {
  if (!p || !Object.hasOwn(TIPOS_PRUEBA, p.tipo) || !Object.hasOwn(SENTIDOS_PRUEBA, p.sentido)) negar('Hay una prueba mal descripta.');
  if (typeof p.texto !== 'string' || !p.texto.trim() || p.texto.length > 400) negar('Cada prueba lleva una descripción de hasta 400 caracteres.');
  return { tipo: p.tipo, sentido: p.sentido, texto: p.texto.trim() };
}

export class Ministerio {
  constructor() {
    this.fecha = DIA_INAUGURAL; this.expedientes = []; this.actas = []; this.ordenes = [];
    this.interpretaciones = []; this.registro = []; this.cargas = {};
    this.oficinaSuprimida = null; this.nochesVacantes = 0; this.nochesOficina = 0; this.recuerdos = []; this.proposito = null;
  }

  // --- consultas -----------------------------------------------------------------
  get orden() { return this.interpretaciones.some((i) => i.prevalece === 'L22-2' && i.cede === 'L19-3') ? 'B' : 'A'; }
  get contexto() { return { orden: this.orden, interpretaciones: this.interpretaciones, reglas: REGLAS }; }
  get suprimidos() { return this.oficinaSuprimida !== null ? ['OIP'] : []; }
  get cabeza() { return this.actas.length ? this.actas[this.actas.length - 1].sello : ACTA_CERO; }
  expediente(id) { return this.expedientes.find((e) => e.id === id) || negar(`No consta el expediente ${id}.`); }
  mitadesDe(clave) { return this.registro.filter((r) => r.vigente && r.clave === clave).reduce((n, r) => n + (r.cod === 'DIA' ? 2 : r.cod === 'MEDIO_DIA' ? 1 : 0), 0); }
  puedeResolverHoy(e) { return e.organo === 'OIP' && e.instancia === 1 ? true : esHabil(this.fecha); }
  get resumenOficina() {
    const est = this.expedientes.flatMap((e) => e.estadias).filter((x) => x.sale !== null);
    const noches = est.map((x) => x.sale - x.entra);
    return { observaciones: est.filter((x) => x.observacion).length, intervenciones: est.length, nochesMin: noches.length ? Math.min(...noches) : 0, nochesMax: noches.length ? Math.max(...noches) : 0, vacantes: this.nochesVacantes, marcas: est.filter((x) => x.marcas).length };
  }
  plazoRecurso(hechos) { const r = compilar({ ...this.contexto, cuestion: 'plazo_recurso' }).decidir(hechos); return REGLAS.find((x) => x.id === r.ganadoras[0]); }

  // --- órdenes -------------------------------------------------------------------
  ejecutar(orden) {
    const manejador = Object.hasOwn(MANEJADORES, orden.tipo) ? MANEJADORES[orden.tipo] : negar(`Orden desconocida: ${orden.tipo}.`);
    const copia = JSON.parse(JSON.stringify(orden));
    const r = manejador.call(this, copia);
    this.ordenes.push(copia);
    asentar(this.actas, { fecha: this.fecha, tipo: orden.tipo, asunto: r.asunto, expediente: r.expediente || null, contenido: { orden: copia, efecto: r.efecto } });
    return r;
  }
  exportar() { return { formato: FORMATO, digesto: HUELLA_DIGESTO, ordenes: JSON.parse(JSON.stringify(this.ordenes)), cabeza: this.cabeza }; }
  static importar(archivo) {
    if (!archivo || archivo.formato !== FORMATO || !Array.isArray(archivo.ordenes)) negar('El archivo no es un Libro del Ministerio.');
    if (archivo.digesto !== HUELLA_DIGESTO) negar('El archivo se escribió con otra versión de la legislación. Reproducirlo con ésta podría dar otras resoluciones.');
    const m = new Ministerio();
    archivo.ordenes.forEach((o, i) => { try { m.ejecutar(o); } catch (e) { negar(`El acta ${i + 1} no puede reproducirse: ${e.message}`); } });
    if (m.cabeza !== archivo.cabeza) negar('El archivo fue modificado: al reproducir las órdenes, el sello final no coincide.');
    return m;
  }

  // --- auxiliares ----------------------------------------------------------------
  foja(e, f) { const x = { n: e.fojas.length + 1, fecha: this.fecha, ...f }; e.fojas.push(x); return x; }
  ingresarAOficina(e) { e.estado = 'EN_OFICINA'; e.estadias.push({ entra: this.fecha, sale: null, observacion: null, marcas: null, suprimida: false }); }
  registrar(e, medidas) {
    const clave = normalizarRecuerdo(e.solicitud.solicitante.nombre); const efectivas = [];
    for (const m of medidas) {
      if (m.cod === 'DIA' || m.cod === 'MEDIO_DIA') {
        if (this.mitadesDe(clave) + (m.cod === 'DIA' ? 2 : 1) >= LIMITE_MITADES) { efectivas.push({ cod: 'SEMANA', texto: `No acreditar el día: con los que ya tiene, la parte solicitante reuniría una semana (${citaCorta('L31-4')}). Se deriva a la cartera de Semanas.` }); continue; }
      }
      if (m.cod === 'NO_PRESENTADA') e.noPresentada = true;
      efectivas.push(m);
      this.registro.push({ cod: m.cod, texto: m.texto, clave, nombre: e.solicitud.solicitante.nombre, expediente: e.id, fecha: this.fecha, vigente: true, baja: null });
    }
    return efectivas;
  }
  dejarSinEfecto(e, motivo) { this.registro.filter((r) => r.expediente === e.id && r.vigente).forEach((r) => { r.vigente = false; r.baja = motivo; }); e.noPresentada = false; }

  notificar(e) {
    const regla = this.plazoRecurso(e.hechos);
    const v = vencimiento(this.fecha, regla.dias, regla.dias > 0 ? this.mitadesDe(normalizarRecuerdo(e.solicitud.solicitante.nombre)) : 0);
    e.vence = { ...v, regla: regla.id };
    e.estado = 'RESUELTO';
    if (v.dia < this.fecha) {
      if (e.preventivo) { this.abrirAlzada(e, e.preventivo, true); return; }
      e.estado = 'FIRME';
      this.foja(e, { tipo: 'NOTIFICACION', titulo: 'Notificación y vencimiento simultáneos', organo: 'MES', texto: `Se notificó la resolución. El plazo para recurrirla venció el ${fechaLarga(v.dia)}, antes de que se dictara (${citaCorta(regla.id)}). Quedó firme al nacer.`, citas: [regla.id] });
      return;
    }
    const extra = this.mitadesDe(normalizarRecuerdo(e.solicitud.solicitante.nombre));
    this.foja(e, { tipo: 'NOTIFICACION', titulo: 'Notificación', organo: 'MES', texto: `Se notificó la resolución. Puede recurrirse hasta el ${fechaLarga(v.dia)}${v.mediodia ? ' al mediodía' : ''}${extra ? `, plazo que incluye ${extra === 1 ? 'medio día restituido' : extra === 2 ? 'un día restituido' : `${Math.floor(extra / 2)} días restituidos${extra % 2 ? ' y medio' : ''}`}` : ''}.`, citas: extra ? [regla.id, 'L19-8'] : [regla.id] });
  }
  abrirAlzada(e, agravio, preventivo) {
    e.instancia = 2; e.agravio = agravio; e.preventivo = null;
    this.foja(e, { tipo: 'RECURSO', titulo: preventivo ? 'Recurso interpuesto antes de la resolución' : 'Recurso', organo: 'MES', texto: `${preventivo ? 'El recurso había sido interpuesto antes de que existiera lo recurrido, que es cuando correspondía. ' : ''}Agravio: ${AGRAVIOS[agravio.tipo].nombre.toLowerCase()}.${agravio.prueba ? ` Se acompaña: ${agravio.prueba.texto}` : ''}${agravio.fallo ? ` Se invoca «${FALLO_POR_ID.get(agravio.fallo).caratula}».` : ''}`, citas: preventivo ? ['L1-7', 'D30-5'] : ['L1-7', 'L19-9'] });
    this.ingresarAOficina(e);
  }
  validarAgravio(o, e) {
    if (!Object.hasOwn(AGRAVIOS, o.agravio)) negar('Hay que decir cuál es el agravio.');
    const a = { tipo: o.agravio };
    if (o.agravio === 'PRUEBA') a.prueba = validarPrueba(o.prueba);
    if (o.agravio === 'PRECEDENTE') { const f = FALLO_POR_ID.get(o.fallo); if (!f) negar('Hay que indicar qué fallo se invoca.'); a.fallo = f.id; }
    if (o.agravio === 'FAVORABLE' && e.decision && !['CONCEDE', 'CONDICIONA'].includes(e.decision.sentido)) negar('No se hizo lugar a lo pedido: ese agravio queda para otra ocasión.');
    return a;
  }

  resolverPrimera(e, rectificatoria = false) {
    const d = decidirFondo(e.hechos, this.contexto);
    if (rectificatoria) this.dejarSinEfecto(e, 'Resolución rectificada');
    const { articulos, medidas } = parteDispositiva(d, e.solicitud, e.hechos);
    const efectivas = this.registrar(e, medidas);
    const estadia = e.estadias[e.estadias.length - 1];
    const considerandos = [encabezado(e.solicitud), parrafoConstancia(e.solicitud, e.hechos), parrafoOficina(estadia, estadia.suprimida, this.proposito && this.proposito.dictamen), ...parrafosCompetencia(e.competencia), ...parrafosFondo(d, this.orden), PARRAFO_PETREO];
    e.decision = { via: d.via, sentido: d.sentido, ganadoras: d.ganadoras, aplicables: d.aplicables, orden: this.orden, interpretaciones: this.interpretaciones.length };
    const pie = 'Regístrese en el Libro de Actas, notifíquese y archívese donde se lo pueda encontrar.';
    this.foja(e, { tipo: 'RESOLUCION', titulo: rectificatoria ? 'Resolución rectificatoria' : 'Resolución', organo: e.organo, sentido: d.sentido, via: d.via, visto: `El expediente ${e.id}, iniciado el ${fechaLarga(e.ingreso)} por ${e.solicitud.solicitante.nombre}; y`, considerandos, resuelve: [...articulos, ...efectivas.map((m) => m.texto), pie], firma: firmaDe(e.organo) });
    this.notificar(e);
    return d;
  }

  resolverAlzada(e) {
    const ag = e.agravio; const previa = e.decision; const cons = []; let d = null; let fallo = null; let modo;
    cons.push({ texto: `Que ${conArticulo(e.organo)} había resuelto: ${ETIQUETA[previa.sentido].toLowerCase()}.`, citas: previa.ganadoras });
    if (ag.tipo === 'PRUEBA') {
      const antes = e.hechos.constancia;
      e.solicitud = { ...e.solicitud, pruebas: [...e.solicitud.pruebas, ag.prueba] }; e.hechos = hechosDe(e.solicitud);
      d = decidirFondo(e.hechos, this.contexto);
      cons.push({ texto: `Que se agrega una prueba: «${ag.prueba.texto}» ${antes === e.hechos.constancia ? `El hecho sigue en estado ${ETIQUETA[antes].toLowerCase()}, porque ${EXPLICACION_CONSTANCIA[antes]}. La prueba nueva es interesante pero no agrega un sentido que faltara.` : `Con ella el hecho pasa de ${ETIQUETA[antes].toLowerCase()} a ${ETIQUETA[e.hechos.constancia].toLowerCase()}: ahora ${EXPLICACION_CONSTANCIA[e.hechos.constancia]}.`}`, citas: ['L1-3'] });
      if (antes !== e.hechos.constancia) cons.push(...parrafosFondo(d, this.orden));
    } else if (ag.tipo === 'NORMA') {
      const otro = this.orden === 'A' ? 'B' : 'A';
      d = decidirFondo(e.hechos, { ...this.contexto, orden: otro });
      cons.push({ texto: `Que la recurrente pide que se aplique el ${citaDe(otro === 'B' ? 'L22-2' : 'L19-3')}, que ordena los criterios de otra manera: ${otro === 'B' ? 'primero la norma más reciente y después la más específica' : 'primero la norma más específica y después la más reciente'}. Está vigente. El otro también.`, citas: ['L19-3', 'L22-2'] });
      if (d.sentido === previa.sentido) cons.push({ texto: 'Que por los dos caminos se llega al mismo lugar.', citas: d.ganadoras });
      else cons.push(...parrafosFondo(d, otro));
    } else if (ag.tipo === 'PRECEDENTE') {
      const f = FALLO_POR_ID.get(ag.fallo);
      cons.push({ texto: `Que se invoca «${f.caratula}» (${f.fecha[0]}), donde se dijo: «${f.doctrina}»`, citas: [f.id] });
      if (!f.si) cons.push({ texto: 'Que la doctrina es atendible y nadie supo nunca cómo aplicarla. La Cámara la suscribe sin consecuencias.', citas: [f.id] });
      else if (!coincide(f.si, e.hechos)) cons.push({ texto: `Que el caso no es el mismo: difiere en ${lista(Object.keys(f.si).filter((k) => !f.si[k].includes(e.hechos[k])).map((k) => NOMBRE_ATRIBUTO[k]))}.`, citas: [f.id] });
      else {
        fallo = f;
        const contrario = FALLOS.filter((g) => g.si && g.id !== f.id && g.sentido !== f.sentido && coincide(g.si, e.hechos) && sucede(g.fecha, f.fecha)).pop();
        if (contrario) { fallo = contrario; cons.push({ texto: `Que los hechos coinciden, pero la Cámara advirtió por su cuenta un fallo posterior y contrario, «${contrario.caratula}» (${contrario.fecha[0]}): «${contrario.doctrina}» La recurrente no lo mencionó.`, citas: [contrario.id] }); }
        else cons.push({ texto: 'Que los hechos coinciden en todo lo que importa.', citas: [f.id] });
      }
    } else if (ag.tipo === 'IMPOSIBILIDAD') {
      verificarClausulaPetrea(previa);
      cons.push({ texto: `Que se revisaron uno por uno los fundamentos (${lista(previa.ganadoras.map(citaCorta))}). La razón de cada uno es: ${lista(previa.ganadoras.map((id) => REGLAS.find((r) => r.id === id).razon))}. En ninguno se invoca que lo pedido sea imposible.`, citas: ['L1-1', ...previa.ganadoras] });
      if (previa.sentido === 'DENIEGA') cons.push({ texto: 'Que la Cámara entiende que esto no consuela.', citas: [] });
    } else {
      cons.push({ texto: 'Que a la recurrente se le concedió lo que pedía y eso la agravia. Es un derecho, y es más frecuente de lo que se cree.', citas: ['L1-7'] });
    }

    let sentido = previa.sentido; let resuelve;
    if (ag.tipo === 'FAVORABLE') {
      modo = 'MODIFICA'; sentido = 'CONDICIONA';
      const m = { cod: 'OPCION', texto: 'La parte solicitante podrá, en cualquier momento, no aceptar lo que se le concedió. No hará falta que explique.' };
      this.registrar(e, [m]); resuelve = ['Modificar la resolución recurrida.', m.texto];
      e.decision = { ...previa, sentido };
    } else if (fallo) {
      modo = fallo.sentido === previa.sentido ? 'CONFIRMA' : 'REVOCA'; sentido = fallo.sentido;
      if (modo === 'REVOCA') { this.dejarSinEfecto(e, 'Revocado por la Cámara'); this.registrar(e, fallo.medida ? [fallo.medida] : []); resuelve = ['Revocar la resolución recurrida.', completar(fallo.dispone, e.solicitud), ...(fallo.medida ? [fallo.medida.texto] : [])]; e.decision = { via: 'precedente', sentido, ganadoras: [fallo.id], aplicables: [fallo.id], orden: this.orden, interpretaciones: this.interpretaciones.length }; }
      else resuelve = ['Confirmar la resolución recurrida, que ya decía lo mismo.'];
    } else if (d && d.sentido !== previa.sentido) {
      modo = 'REVOCA'; sentido = d.sentido; this.dejarSinEfecto(e, 'Revocado por la Cámara');
      const pd = parteDispositiva(d, e.solicitud, e.hechos); const ef = this.registrar(e, pd.medidas);
      resuelve = ['Revocar la resolución recurrida.', ...pd.articulos, ...ef.map((m) => m.texto)];
      e.decision = { via: d.via, sentido, ganadoras: d.ganadoras, aplicables: d.aplicables, orden: this.orden, interpretaciones: this.interpretaciones.length };
    } else { modo = 'CONFIRMA'; resuelve = ['Confirmar la resolución recurrida.']; }
    const estadia = e.estadias[e.estadias.length - 1];
    this.foja(e, { tipo: 'SENTENCIA', titulo: 'Decisión de la Cámara', organo: 'CAI', sentido, via: e.decision.via, modo, visto: `El recurso interpuesto en el expediente ${e.id}; y`, considerandos: [parrafoOficina(estadia, estadia.suprimida, this.proposito && this.proposito.dictamen), ...cons, PARRAFO_PETREO], resuelve: [...resuelve, 'Contra la presente no hay más recurso que el tiempo.'], firma: firmaDe('CAI') });
    e.estado = 'FIRME';
    return { modo, sentido };
  }
}
function sucede(a, b) { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; }

const MANEJADORES = {
  PRESENTAR(o) {
    const s = validarSolicitud(o.solicitud); o.solicitud = s;
    const n = this.expedientes.length + 1; const anio = civil(this.fecha)[0];
    const e = { id: `MAI-${anio}-${String(n).padStart(6, '0')}`, n, solicitud: s, hechos: hechosDe(s), estado: 'INGRESADO', instancia: 1, ingreso: this.fecha, fojas: [], estadias: [], decision: null, vence: null, preventivo: null, agravio: null, noPresentada: false, silencio: false };
    e.competencia = resolverCompetencia(e.hechos, { cargas: this.cargas, suprimidos: this.suprimidos }); e.organo = e.competencia.organo;
    this.cargas[e.organo] = (this.cargas[e.organo] || 0) + 1;
    this.expedientes.push(e);
    const inhabil = motivoInhabil(this.fecha);
    this.foja(e, { tipo: 'SOLICITUD', titulo: `${FORMULARIOS[s.materia].titulo} (${FORMULARIOS[s.materia].codigo})`, organo: 'MES', solicitud: s, texto: inhabil ? `Recibida en día inhábil (${inhabil}). La Mesa de Entradas no cierra.` : 'Recibida en día hábil.', citas: ['L19-1', 'D30-1'] });
    const clave = normalizarRecuerdo(s.solicitante.nombre);
    if (s.pretension === 'CERTIFICAR') for (const r of this.registro.filter((x) => x.vigente && x.clave === clave && x.cod === 'CERTIFICADO_OFICIO')) {
      r.vigente = false; r.baja = `Caducó al presentarse ${e.id}`;
      this.foja(e, { tipo: 'PROVIDENCIA', titulo: 'Caducidad de un certificado anterior', organo: 'ENC', texto: `La parte solicitante tenía un certificado de no haber solicitado certificados (${r.expediente}). Con esta presentación dejó de ser cierto, y caducó.`, citas: ['L60-3'] });
    }
    if (!s.pruebas.length) {
      e.estado = 'A_SUBSANAR';
      this.foja(e, { tipo: 'PROVIDENCIA', titulo: 'Intimación a ofrecer prueba', organo: 'MES', texto: 'No se ofreció ninguna prueba. Puede ofrecerse la falta de prueba, que también lo es, pero hay que ofrecerla.', citas: ['D30-2'] });
    } else this.ingresarAOficina(e);
    return { asunto: `Se recibió la solicitud de ${s.solicitante.nombre}`, expediente: e.id, efecto: { hechos: e.hechos, organo: e.organo, estado: e.estado } };
  },
  SUBSANAR(o) {
    const e = this.expediente(o.expediente); if (e.estado !== 'A_SUBSANAR') negar('El expediente no espera ninguna prueba.');
    e.solicitud = { ...e.solicitud, pruebas: [{ tipo: 'AUSENCIA', sentido: 'CALLA', texto: 'La falta de prueba, ofrecida como tal.' }] }; e.hechos = hechosDe(e.solicitud);
    this.foja(e, { tipo: 'PROVIDENCIA', titulo: 'Se ofrece la falta de prueba', organo: 'MES', texto: 'Se tiene por ofrecida la falta de prueba. Se la agrega en un sobre, para que no se pierda.', citas: ['D30-2'] });
    this.ingresarAOficina(e);
    return { asunto: 'Se ofreció como prueba la falta de prueba', expediente: e.id, efecto: { hechos: e.hechos } };
  },
  NOCHE() {
    const vacante = this.oficinaSuprimida !== null; const movidos = [];
    const dentro = this.expedientes.filter((e) => e.estado === 'EN_OFICINA');
    if (vacante) this.nochesVacantes++; else this.nochesOficina++;
    this.fecha++;
    for (const e of dentro) {
      const est = e.estadias[e.estadias.length - 1]; est.sale = this.fecha; est.suprimida = vacante; e.estado = 'A_RESOLVER'; movidos.push(e.id);
      this.foja(e, vacante
        ? { tipo: 'INTERVENCION', titulo: 'Permanencia en depósito', organo: 'MES', texto: 'Pasó la noche en depósito. Luz apagada.', citas: ['D3-2'] }
        : { tipo: 'INTERVENCION', titulo: 'Intervención previa', organo: 'OIP', texto: this.proposito ? this.proposito.dictamen : 'Intervino. Sin observaciones. Devuélvase.', citas: ['D3-2', 'D3-5'] });
    }
    const firmes = [];
    for (const e of this.expedientes) {
      if (e.estado === 'RESUELTO' && this.fecha > e.vence.dia) { e.estado = 'FIRME'; firmes.push(e.id); this.foja(e, { tipo: 'PROVIDENCIA', titulo: 'Firmeza', organo: 'MES', texto: 'Venció el plazo sin que nadie recurriera. La resolución quedó firme.', citas: [e.vence.regla] }); }
      if (['EN_OFICINA', 'A_RESOLVER', 'A_SUBSANAR'].includes(e.estado) && e.instancia === 1 && !e.silencio && habilesEntre(e.ingreso, this.fecha) > 10) {
        e.silencio = true;
        const s = compilar({ ...this.contexto, cuestion: 'silencio' }).decidir(e.hechos);
        if (s.sentido === 'CONCESION') {
          e.decision = { via: 'silencio', sentido: 'CONCEDE', ganadoras: s.ganadoras, aplicables: s.aplicables, orden: this.orden, interpretaciones: this.interpretaciones.length };
          this.foja(e, { tipo: 'PROVIDENCIA', titulo: 'Concesión por silencio', organo: 'MES', texto: 'Pasaron diez días hábiles sin resolución. Se tiene por concedido lo pedido, en voz baja.', citas: s.ganadoras, sentido: 'CONCEDE' }); this.notificar(e);
        } else this.foja(e, { tipo: 'PROVIDENCIA', titulo: 'Vencimiento del plazo para resolver', organo: 'MES', texto: 'Pasaron diez días hábiles sin resolución. El silencio del Ministerio no significa nada, y se hace saber para que nadie le busque un significado.', citas: ['L1-6', 'L19-2'] });
      }
    }
    return { asunto: `Pasó la noche. Es ${fechaLarga(this.fecha)}`, efecto: { fecha: this.fecha, movidos, firmes, vacante }, movidos, firmes, vacante };
  },
  RESOLVER(o) {
    const e = this.expediente(o.expediente);
    if (e.estado === 'EN_OFICINA') negar('El expediente todavía no pasó la noche en la Oficina de Intervención Previa (Decreto 3, art. 2).');
    if (e.estado !== 'A_RESOLVER') negar('El expediente no está para resolver.');
    if (!this.puedeResolverHoy(e)) negar(`Hoy es inhábil (${motivoInhabil(this.fecha)}). Las resoluciones se firman en días hábiles.`);
    if (e.instancia === 2) { const r = this.resolverAlzada(e); return { asunto: `La Cámara ${r.modo.toLowerCase()}: ${ETIQUETA[r.sentido].toLowerCase()}`, expediente: e.id, efecto: { ...r, resuelve: e.fojas[e.fojas.length - 1].resuelve } }; }
    const d = this.resolverPrimera(e);
    return { asunto: `${ETIQUETA[d.sentido]}`, expediente: e.id, efecto: { via: d.via, sentido: d.sentido, fundamentos: d.ganadoras } };
  },
  APELAR(o) {
    const e = this.expediente(o.expediente); const ag = this.validarAgravio(o, e);
    if (e.estado === 'RESUELTO') { this.abrirAlzada(e, ag, false); return { asunto: 'Se interpuso recurso', expediente: e.id, efecto: { agravio: ag } }; }
    if (e.instancia === 1 && ['EN_OFICINA', 'A_RESOLVER'].includes(e.estado) && this.plazoRecurso(e.hechos).dias < 0) {
      if (e.preventivo) negar('Ya hay un recurso interpuesto contra la resolución que todavía no se dictó.');
      e.preventivo = ag;
      this.foja(e, { tipo: 'RECURSO', titulo: 'Reserva de recurso contra una resolución futura', organo: 'MES', texto: 'Se recibe el recurso contra la resolución que se dictará. No se le informa a quien va a dictarla.', citas: ['D30-5'] });
      return { asunto: 'Se recurrió una resolución que todavía no existe', expediente: e.id, efecto: { agravio: ag } };
    }
    if (e.estado === 'FIRME') negar(e.instancia === 2 ? 'La Cámara ya decidió. No hay más recurso que el tiempo.' : 'La resolución está firme: el plazo para recurrir venció.');
    return negar('Todavía no hay resolución que recurrir.');
  },
  INTERPRETAR(o) {
    const a = REGLAS.find((r) => r.id === o.prevalece); const b = REGLAS.find((r) => r.id === o.cede);
    if (!a || !b || a === b) negar('Hay que indicar dos normas distintas del Digesto.');
    if (a.cuestion !== b.cuestion || a.sentido === b.sentido) negar('Esas dos normas no se contradicen.');
    const previa = this.interpretaciones.find((i) => (i.prevalece === a.id && i.cede === b.id) || (i.prevalece === b.id && i.cede === a.id));
    if (previa && previa.prevalece === a.id) negar('El Ministro ya dijo eso.');
    const cambio = !!previa; this.interpretaciones = this.interpretaciones.filter((i) => i !== previa);
    this.interpretaciones.push({ n: (this.ultimaInterpretacion = (this.ultimaInterpretacion || 0) + 1), prevalece: a.id, cede: b.id, fecha: this.fecha, cambio });
    return { asunto: `Resolución interpretativa: ${citaCorta(a.id)} prevalece sobre ${citaCorta(b.id)}${cambio ? '. El Ministro cambió de opinión' : ''}`, efecto: { interpretaciones: this.interpretaciones.map((i) => [i.prevalece, i.cede]) } };
  },
  RECTIFICAR(o) {
    const e = this.expediente(o.expediente);
    if (e.estado !== 'RESUELTO') negar('Sólo se rectifica una resolución que no esté firme ni recurrida.');
    const d = decidirFondo(e.hechos, this.contexto);
    if (d.sentido === e.decision.sentido && d.via === e.decision.via && d.ganadoras.join() === e.decision.ganadoras.join()) negar('Con las normas vigentes hoy se resolvería lo mismo. No hay nada que rectificar.');
    if (!esHabil(this.fecha)) negar(`Hoy es inhábil (${motivoInhabil(this.fecha)}).`);
    this.resolverPrimera(e, true);
    return { asunto: `Se rectificó: ${ETIQUETA[d.sentido].toLowerCase()}`, expediente: e.id, efecto: { via: d.via, sentido: d.sentido, fundamentos: d.ganadoras } };
  },
  SUPRIMIR_OFICINA() {
    if (this.oficinaSuprimida !== null) negar('La Oficina ya está suprimida.');
    if (this.proposito) negar('No se la puede suprimir por falta de objeto: tiene objeto.');
    this.oficinaSuprimida = this.fecha;
    return { asunto: 'Se suprimió la Oficina de Intervención Previa por falta de objeto. Ahorro previsto: lámpara, silla y yerba', efecto: { suprimida: true } };
  },
  RESTABLECER_OFICINA() {
    if (this.oficinaSuprimida === null) negar('La Oficina está funcionando.');
    this.oficinaSuprimida = null;
    return { asunto: `Se restableció la Oficina de Intervención Previa. Días de trámite ahorrados durante la supresión: 0`, efecto: { suprimida: false } };
  },
  RECORDAR(o) {
    if (typeof o.texto !== 'string' || !o.texto.trim() || o.texto.length > 300) negar('Hay que escribir el texto que se recuerda, en hasta 300 caracteres.');
    if (this.proposito) negar('El artículo 1 ya fue restaurado.');
    const acierta = huellaRecuerdo(o.texto) === SOBRE.huella;
    this.recuerdos.push({ fecha: this.fecha, texto: o.texto.trim(), coincide: acierta });
    if (!acierta) return { asunto: 'Se propuso un texto para el artículo 1 del Decreto 3. No coincide con la huella', efecto: { coincide: false }, coincide: false };
    const sobre = JSON.parse(abrirSobre(SOBRE.contenido, o.texto));
    const estaba = this.oficinaSuprimida !== null; this.oficinaSuprimida = null;
    this.proposito = { fecha: this.fecha, texto: sobre.proposito, dictamen: sobre.dictamen, noche: sobre.noche, acta: estaba ? [sobre.actaSuprimida, ...sobre.acta] : sobre.acta };
    return { asunto: 'Se restauró el artículo 1 del Decreto 3', efecto: { coincide: true }, coincide: true };
  },
};

export { verificarLibro };
