#!/usr/bin/env node
// Mostrador del Ministerio en la terminal. Usa el mismo núcleo que el portal y el mismo
// formato de Libro: lo que se empieza en uno puede seguirse en el otro.
import fs from 'node:fs';
import { Ministerio, ErrorAdministrativo, AGRAVIOS } from '../src/nucleo/ministerio.js';
import { NORMAS, ARTICULOS, citaCorta, fechaEnLetras } from '../src/corpus/legislacion.js';
import { ORGANISMOS } from '../src/corpus/organismos.js';
import { FALLOS } from '../src/corpus/jurisprudencia.js';
import { SALA_DE_ESPERA } from '../src/corpus/formularios.js';
import { ETIQUETA } from '../src/nucleo/ontologia.js';
import { esHabil, fechaLarga } from '../src/nucleo/calendario.js';
import { verificarLibro } from '../src/nucleo/libro.js';
import { auditar, GRAVEDAD } from '../src/nucleo/auditor.js';

const args = process.argv.slice(2);
let ruta = 'libro-de-actas.json';
const k = args.indexOf('--libro'); if (k >= 0) { ruta = args[k + 1]; args.splice(k, 2); }
const [comando = 'ayuda', ...resto] = args;
const di = (...t) => console.log(...t);
const sangrar = (t, n = 4, ancho = 92) => { const out = []; let l = ''; for (const p of t.split(' ')) { if ((l + ' ' + p).length > ancho - n) { out.push(l); l = p; } else l = l ? l + ' ' + p : p; } out.push(l); return out.map((x) => ' '.repeat(n) + x).join('\n'); };

function abrir() { return fs.existsSync(ruta) ? Ministerio.importar(JSON.parse(fs.readFileSync(ruta, 'utf8'))) : new Ministerio(); }
function cerrar(m) { const tmp = `${ruta}.${process.pid}.tmp`; fs.writeFileSync(tmp, JSON.stringify(m.exportar(), null, 1)); fs.renameSync(tmp, ruta); }
function buscar(m, n) { const e = /^\d+$/.test(n || '') ? m.expedientes[Number(n) - 1] : m.expedientes.find((x) => x.id === n); if (!e) throw new ErrorAdministrativo('Indicá un expediente que conste: por número (3) o completo (MAI-2026-000003).'); return e; }
function mostrarFoja(f) {
  di(`\n  foja ${f.n}  ${f.titulo}\n          ${ORGANISMOS[f.organo].nombre}, ${fechaLarga(f.fecha)}`);
  if (f.solicitud) di(sangrar(`${f.solicitud.solicitante.nombre}: ${f.solicitud.relato}`));
  if (f.considerandos) {
    di(`\n    VISTO\n${sangrar(f.visto)}\n\n    CONSIDERANDO`);
    f.considerandos.forEach((c) => di(sangrar(`${c.texto} [${c.citas.map(citaCorta).join('; ')}]`) + '\n'));
    di(`    ${ORGANISMOS[f.organo].nombre.toUpperCase()} ${f.organo === 'CAI' ? 'DECIDE' : 'RESUELVE'}`);
    f.resuelve.forEach((r, i) => di(sangrar(`${i + 1}. ${r}`))); di(`\n    ${f.firma.nombre}, ${f.firma.organismo}    [${ETIQUETA[f.sentido].toUpperCase()}]`);
  } else if (f.texto) di(sangrar(f.texto));
}

const COMANDOS = {
  ayuda() {
    di(`Ministerio de Asuntos Imposibles. Mostrador.

  sala                              quiénes esperan
  atender <turno|todos>             recibir una solicitud de la sala
  presentar <archivo.json>          recibir una solicitud propia (ver ejemplos/)
  expedientes                       listado
  ver <n>                           leer un expediente completo
  subsanar <n>                      ofrecer como prueba la falta de prueba
  noche                             dejar pasar la noche
  habil                             dejar pasar noches hasta el próximo día hábil
  resolver <n>                      dictar resolución, o decidir el recurso
  apelar <n> <agravio> [detalle]    agravios: ${Object.keys(AGRAVIOS).join(', ')}
                                      PRUEBA AFIRMA|NIEGA|CALLA "texto"    PRECEDENTE J1
  rectificar <n>                    volver a resolver con las normas de hoy
  digesto [norma|artículo]          leer la ley (L14, L14-2)
  fallos                            leer la jurisprudencia
  auditar                           buscar las contradicciones de la ley
  interpretar <prevalece> <cede>    resolución interpretativa (L14-6 L14-7)
  oficina                           qué se sabe de la Oficina de Intervención Previa
  recordar "texto"                  cotejar un texto con la huella del artículo ilegible
  suprimir | restablecer            la Oficina
  libro                             actas y verificación

  --libro <archivo>                 por defecto, libro-de-actas.json en esta carpeta`);
  },
  sala(m) { SALA_DE_ESPERA.forEach((c) => di(`  ${String(c.turno).padStart(3, '0')}  ${c.solicitud.solicitante.nombre}. ${c.resumen}${m.expedientes.some((e) => e.solicitud.solicitante.nombre === c.solicitud.solicitante.nombre) ? '  (atendido)' : ''}`)); },
  atender(m, [t]) {
    const cs = t === 'todos' ? SALA_DE_ESPERA : SALA_DE_ESPERA.filter((c) => c.turno === Number(t)); if (!cs.length) throw new ErrorAdministrativo('Ese turno no existe. Van del 1 al 8.');
    cs.forEach((c) => { const r = m.ejecutar({ tipo: 'PRESENTAR', solicitud: c.solicitud }); di(`  ${r.expediente}  ${r.asunto}`); }); return true;
  },
  presentar(m, [f]) { if (!f) throw new ErrorAdministrativo('Falta el archivo de la solicitud.'); const r = m.ejecutar({ tipo: 'PRESENTAR', solicitud: JSON.parse(fs.readFileSync(f, 'utf8')) }); di(`  ${r.expediente}  ${r.asunto}`); return true; },
  expedientes(m) { if (!m.expedientes.length) di('  No hay ninguno.'); m.expedientes.forEach((e) => di(e.noPresentada ? `  ${e.id}  Este expediente no figura en este listado.` : `  ${e.id}  ${e.estado.padEnd(11)} ${e.solicitud.solicitante.nombre}: ${e.solicitud.objeto}${e.decision ? `. ${ETIQUETA[e.decision.sentido]}` : ''}`)); },
  ver(m, [n]) { const e = buscar(m, n); di(`\n${e.id}  ${e.solicitud.solicitante.nombre}\nSobre ${e.solicitud.objeto}.`); e.fojas.forEach(mostrarFoja); },
  subsanar(m, [n]) { di(`  ${m.ejecutar({ tipo: 'SUBSANAR', expediente: buscar(m, n).id }).asunto}`); return true; },
  noche(m) { di(`  ${m.ejecutar({ tipo: 'NOCHE' }).asunto}.`); return true; },
  habil(m) { do m.ejecutar({ tipo: 'NOCHE' }); while (!esHabil(m.fecha)); di(`  Es ${fechaLarga(m.fecha)}.`); return true; },
  resolver(m, [n]) { const e = buscar(m, n); const antes = e.fojas.length; m.ejecutar({ tipo: 'RESOLVER', expediente: e.id }); e.fojas.slice(antes).forEach(mostrarFoja); return true; },
  apelar(m, [n, ag = '', ...d]) { const e = buscar(m, n); const o = { tipo: 'APELAR', expediente: e.id, agravio: ag.toUpperCase() }; if (o.agravio === 'PRUEBA') o.prueba = { tipo: 'DOCUMENTO', sentido: (d[0] || '').toUpperCase(), texto: d.slice(1).join(' ') }; if (o.agravio === 'PRECEDENTE') o.fallo = d[0]; di(`  ${m.ejecutar(o).asunto}.`); return true; },
  rectificar(m, [n]) { const e = buscar(m, n); const antes = e.fojas.length; m.ejecutar({ tipo: 'RECTIFICAR', expediente: e.id }); e.fojas.slice(antes).forEach(mostrarFoja); return true; },
  digesto(m, [id]) {
    const ns = !id ? NORMAS : NORMAS.filter((n) => n.id === id || ARTICULOS.get(id)?.norma === n); if (!ns.length) throw new ErrorAdministrativo('No consta esa norma.');
    ns.forEach((n) => { di(`\n${n.id.padEnd(4)} ${n.nombre}, ${n.titulo}. ${fechaEnLetras(n.fecha)}`); if (id) n.articulos.filter((a) => a.id === id || n.id === id).forEach((a) => { di(sangrar(`${a.n}. ${a.titulo}. ${a.texto}`)); if (a.nota) di(sangrar(`Al margen: ${a.nota}`, 8)); }); });
  },
  fallos() { FALLOS.forEach((f) => di(`\n  ${f.id}  ${f.caratula} (${f.fecha[0]})\n${sangrar(f.hechos)}\n${sangrar(`«${f.doctrina}»`)}`)); },
  auditar(m) {
    const a = auditar({ orden: m.orden, interpretaciones: m.interpretaciones, suprimidos: m.suprimidos, proposito: m.proposito });
    di(`  ${a.conteo.total} casos posibles. Por vía: ${Object.entries(a.conteo.via).map(([v, n]) => `${v} ${n}`).join(', ')}, declinatoria ${a.conteo.declinados}.`);
    [4, 3, 2].forEach((g) => { di(`\n${GRAVEDAD[g].toUpperCase()}`); a.hallazgos.filter((h) => h.gravedad === g).forEach((h) => di(`\n  ${h.titulo}${h.casos ? ` (${h.casos} casos)` : ''}\n${sangrar(h.explicacion)}`)); });
    di(`\n${a.hallazgos.filter((h) => h.gravedad === 1).length} contradicciones más se resuelven con los criterios vigentes.`);
  },
  interpretar(m, [a, b]) { di(`  ${m.ejecutar({ tipo: 'INTERPRETAR', prevalece: a, cede: b }).asunto}.`); return true; },
  oficina(m) { const r = m.resumenOficina; if (m.proposito) { di(`  ${m.proposito.texto}\n`); m.proposito.acta.forEach((t) => di(sangrar(t) + '\n')); } else di(`  No se sabe para qué fue creada.${m.oficinaSuprimida !== null ? ' Está suprimida.' : ''}`); di(`  Intervenciones: ${r.intervenciones}. Observaciones: ${r.observaciones}. Noches vacantes: ${r.vacantes}.`); },
  recordar(m, t) { const r = m.ejecutar({ tipo: 'RECORDAR', texto: t.join(' ') }); di(`  ${r.asunto}.`); if (r.coincide) COMANDOS.oficina(m); return true; },
  suprimir(m) { di(`  ${m.ejecutar({ tipo: 'SUPRIMIR_OFICINA' }).asunto}.`); return true; },
  restablecer(m) { di(`  ${m.ejecutar({ tipo: 'RESTABLECER_OFICINA' }).asunto}.`); return true; },
  libro(m) { m.actas.forEach((a) => di(`  ${String(a.n).padStart(4)}  ${a.sello.slice(0, 12)}  ${a.asunto}${a.expediente ? ` (${a.expediente})` : ''}`)); const v = verificarLibro(m.actas, m.cabeza); di(v.valido ? `\n  Íntegro. Último sello: ${v.cabeza}` : `\n  Acta ${v.acta}: ${v.motivo}`); },
};

try {
  if (!Object.hasOwn(COMANDOS, comando)) throw new ErrorAdministrativo(`«${comando}» no es un trámite de este Ministerio. Probá con: ministerio ayuda`);
  if (comando === 'ayuda') COMANDOS.ayuda(); else { const m = abrir(); if (COMANDOS[comando](m, resto) === true) cerrar(m); }
} catch (e) {
  if (e instanceof ErrorAdministrativo || e.code === 'ENOENT' || e instanceof SyntaxError) { console.error(`  ${e instanceof ErrorAdministrativo ? e.message : `No se pudo leer el archivo: ${e.message}`}`); process.exitCode = 1; } else throw e;
}
