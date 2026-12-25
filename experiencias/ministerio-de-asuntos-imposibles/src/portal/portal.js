// Portal del Ministerio. Muestra y pregunta; no decide nada.
import { Ministerio, ErrorAdministrativo, AGRAVIOS, HUELLA_DIGESTO } from '../nucleo/ministerio.js';
import { NORMAS, ARTICULOS, REGLAS, RANGOS, citaCorta, fechaEnLetras } from '../corpus/legislacion.js';
import { ORGANISMOS, ORDEN_PISOS, HIPOTESIS_OFICINA } from '../corpus/organismos.js';
import { FALLOS, FALLO_POR_ID } from '../corpus/jurisprudencia.js';
import { FORMULARIOS, PRETENSION_HABITUAL, SALA_DE_ESPERA } from '../corpus/formularios.js';
import { SOBRE } from '../corpus/sobre.js';
import { DOMINIOS, ETIQUETA, ETIQUETA_ANTIGUEDAD_NINGUNA, EXPLICACION_CONSTANCIA, NOMBRE_ATRIBUTO, TIPOS_PRUEBA, SENTIDOS_PRUEBA, constanciaDe } from '../nucleo/ontologia.js';
import { coincide, decidirFondo } from '../nucleo/motor.js';
import { fechaLarga, fechaCorta, motivoInhabil, esHabil } from '../nucleo/calendario.js';
import { verificarLibro } from '../nucleo/libro.js';
import { conArticulo, mayuscula, lista } from '../nucleo/redaccion.js';
import { auditar, solicitudTestigo, GRAVEDAD } from '../nucleo/auditor.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mil = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const CLAVE_LOCAL = 'mai-libro';

let min = new Ministerio();
let auditoria = null; let auditoriaAnterior = null; let avisoCarga = '';
let borrador = null;

function guardar() { try { localStorage.setItem(CLAVE_LOCAL, JSON.stringify(min.exportar())); } catch { /* sin almacenamiento: queda en memoria */ } }
function recuperar() {
  let crudo = null; try { crudo = localStorage.getItem(CLAVE_LOCAL); } catch { return; }
  if (!crudo) return;
  try { min = Ministerio.importar(JSON.parse(crudo)); } catch (e) { avisoCarga = `No se pudo reabrir el Libro guardado en este navegador: ${e.message} Se empezó uno nuevo.`; }
}
let relojParte = null;
function parte(texto) { const p = $('#parte'); p.textContent = texto; clearTimeout(relojParte); relojParte = setTimeout(() => { p.textContent = ''; }, 6500); }
function hacer(orden) {
  try { const r = min.ejecutar(orden); guardar(); return r; }
  catch (e) { if (e instanceof ErrorAdministrativo) { parte(e.message); return null; } throw e; }
}
const nombreAntiguedad = (v) => (v === 'NINGUNA' ? ETIQUETA_ANTIGUEDAD_NINGUNA : ETIQUETA[v]);
const ESTADO = {
  A_SUBSANAR: 'Falta ofrecer prueba', EN_OFICINA: 'Pasa la noche en la Oficina', A_RESOLVER: 'Para resolver', RESUELTO: 'Resuelto, con plazo para recurrir', FIRME: 'Firme',
};
const estadoDe = (e) => (e.estado === 'EN_OFICINA' && min.oficinaSuprimida !== null ? 'Pasa la noche en depósito' : e.instancia === 2 && e.estado === 'A_RESOLVER' ? 'Para decidir en la Cámara' : ESTADO[e.estado]);
const boton = (accion, texto, datos = {}, clase = '') => `<button class="boton ${clase}" data-accion="${accion}" ${Object.entries(datos).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')}>${esc(texto)}</button>`;
const cita = (id) => `<button class="cita" data-accion="ver-norma" data-id="${esc(id)}">${esc(FALLO_POR_ID.has(id) ? `Fallo de ${FALLO_POR_ID.get(id).fecha[0]}` : citaCorta(id))}</button>`;
const selloDe = (sentido, pie = '', clase = '') => `<div class="sello ${clase}">${esc(ETIQUETA[sentido])}${pie ? `<small>${esc(pie)}</small>` : ''}</div>`;
const opciones = (dom, actual, rotulo = (v) => ETIQUETA[v]) => dom.map((v) => `<option value="${v}" ${v === actual ? 'selected' : ''}>${esc(rotulo(v))}</option>`).join('');

// --- hall ------------------------------------------------------------------------
const PISOS = [
  ['5', 'fallos', 'Jurisprudencia'], ['4', 'antinomias', 'Sala de Antinomias'], ['3', 'digesto', 'Digesto de normas'],
  ['2', 'organismos', 'Organismos'], ['1', 'expedientes', 'Expedientes'], ['PB', 'mesa', 'Mesa de Entradas'],
  ['SS', 'oficina', 'Oficina de Intervención Previa'], ['SS', 'libro', 'Libro de Actas'],
];
function pintarHall(ruta) {
  const activa = { exp: 'expedientes', presentar: 'mesa' }[ruta] || ruta;
  $('#pisos').innerHTML = PISOS.map(([p, r, t]) => `<li><a href="#${r}" ${r === activa ? 'aria-current="page"' : ''}><span class="piso">${p}</span><span>${t}</span><span class="cuenta">${r === 'expedientes' && min.expedientes.length ? min.expedientes.length : ''}</span></a></li>`).join('');
  const activo = $('#pisos [aria-current]'); if (activo) $('#pisos').scrollLeft = activo.offsetLeft - 18;
  const inh = motivoInhabil(min.fecha); const f = fechaLarga(min.fecha);
  $('#dia').innerHTML = `<div><p>${esc(mayuscula(f))}</p><p class="estado-dia">${inh ? `Inhábil: ${esc(inh)}` : 'Día hábil'}</p></div>${boton('noche', 'Dejar pasar la noche')}
    <a class="luz ${min.oficinaSuprimida !== null ? 'apagada' : ''}" href="#oficina"><i></i><span>${min.oficinaSuprimida !== null ? 'Oficina de Intervención Previa: suprimida' : 'Oficina de Intervención Previa: luz encendida'}</span></a>`;
  document.body.classList.toggle('subsuelo', ruta === 'oficina'); document.body.classList.toggle('sin-luz', min.oficinaSuprimida !== null);
}

// --- vistas ----------------------------------------------------------------------
const VISTAS = {
  mesa() {
    const atendidos = new Map(); min.expedientes.forEach((e) => { const t = SALA_DE_ESPERA.find((c) => c.solicitud.solicitante.nombre === e.solicitud.solicitante.nombre); if (t && !atendidos.has(t.turno)) atendidos.set(t.turno, e); });
    const faltan = SALA_DE_ESPERA.length - atendidos.size;
    const en = (f) => min.expedientes.filter(f);
    const grupos = [['Pasan la noche', en((e) => e.estado === 'EN_OFICINA')], ['Para resolver', en((e) => e.estado === 'A_RESOLVER')], ['Esperan una prueba', en((e) => e.estado === 'A_SUBSANAR')], ['Pueden recurrirse', en((e) => e.estado === 'RESUELTO')], ['Firmes', en((e) => e.estado === 'FIRME')]];
    return `<h1>Todo lo que se presenta se recibe</h1>
      <p class="bajada">El Ministerio atiende asuntos cuya existencia no ha podido demostrarse. No rechaza ninguno por imposible: lo tiene prohibido por ley.</p>
      ${avisoCarga ? `<p class="aviso" style="margin-top:18px">${esc(avisoCarga)}</p>` : ''}
      <div class="mesa"><section><div class="fila" style="justify-content:space-between;margin-bottom:14px"><h2>${faltan ? `Sala de espera: ${faltan === 1 ? 'queda una persona' : `quedan ${faltan}`}` : 'Sala de espera'}</h2>${faltan ? boton('atender-todos', 'Atender a todos', {}, 'claro') : ''}</div>
      <ul class="sala">${SALA_DE_ESPERA.map((c) => { const e = atendidos.get(c.turno); return `<li class="${e ? 'atendido' : ''}"><div class="turno"><span class="oculto">Turno </span>${String(c.turno).padStart(3, '0')}</div><div><p class="quien">${esc(c.solicitud.solicitante.nombre)}</p><p class="que">${esc(c.resumen)}</p></div>${e ? `<a href="#exp/${e.id}">${esc(estadoDe(e))}</a>` : boton('atender', 'Atender', { turno: c.turno })}</li>`; }).join('')}</ul></section>
      <aside class="pendientes"><h2>¿Te pasó algo a vos?</h2><p>Puede ser una sombra, un día, una casa o un certificado. No hace falta que se entienda.</p><a class="boton" href="#presentar">Presentar una solicitud</a>
      ${min.expedientes.length ? `<ul>${grupos.filter(([, g]) => g.length).map(([t, g]) => `<li><a href="#expedientes">${t}</a><span class="cifra">${g.length}</span></li>`).join('')}</ul>` : ''}</aside></div>`;
  },

  expedientes() {
    if (!min.expedientes.length) return `<h1>Expedientes</h1><p class="bajada">Todavía no hay ninguno. La sala de espera, en cambio, está llena.</p><p class="seccion"><a class="boton" href="#mesa">Ir a la Mesa de Entradas</a></p>`;
    return `<h1>Expedientes</h1><div class="seccion desliza"><table class="tabla"><thead><tr><th>Número</th><th>Asunto</th><th>Organismo</th><th>Estado</th><th>Resolución</th></tr></thead><tbody>${min.expedientes.map((e) => e.noPresentada
      ? `<tr><td class="cifra">${e.id}</td><td colspan="3" class="nota">Este expediente no figura en este listado. <a href="#exp/${e.id}">Ver de todos modos</a></td><td></td></tr>`
      : `<tr><td class="cifra" style="white-space:nowrap"><a href="#exp/${e.id}">${e.id}</a></td><td><strong>${esc(e.solicitud.solicitante.nombre)}</strong><br>${esc(mayuscula(e.solicitud.objeto))}</td><td>${esc(ORGANISMOS[e.organo].nombre)}</td><td>${esc(estadoDe(e))}</td><td>${e.decision ? selloDe(e.decision.sentido, '', 'chico') : ''}</td></tr>`).join('')}</tbody></table></div>`;
  },

  exp(id) {
    const e = min.expedientes.find((x) => x.id === id);
    if (!e) return `<h1>No consta ese expediente</h1><p class="bajada">Que no conste no significa que no haya existido, pero acá no está.</p><p class="seccion"><a class="boton" href="#expedientes">Ver los que constan</a></p>`;
    const s = e.solicitud;
    return `<div class="carpeta"><div><p class="num">${e.id}</p><h1>${esc(s.solicitante.nombre)}${s.contraparte ? ` c/ ${esc(s.contraparte.nombre)}` : ''}</h1><p class="versa">Sobre ${esc(s.objeto)}.</p></div>
      ${e.decision ? selloDe(e.decision.sentido, e.estado === 'FIRME' ? 'firme' : 'recurrible') : ''}
      <dl class="datos"><div><dt>Materia</dt><dd>${ETIQUETA[s.materia]}</dd></div><div><dt>Hecho</dt><dd>${ETIQUETA[e.hechos.constancia]}</dd></div><div><dt>Organismo</dt><dd>${esc(ORGANISMOS[e.organo].nombre)}</dd></div><div><dt>Estado</dt><dd>${esc(estadoDe(e))}</dd></div></dl></div>
      <div class="actuaciones"><div id="fojas">${e.fojas.map((f) => foja(f, e)).join('')}</div><aside class="ventanilla no-imprimir">${ventanilla(e)}</aside></div>`;
  },

  presentar() {
    if (!borrador) borrador = { materia: 'VINCULO', pretension: 'RESTITUIR', solicitante: { nombre: '', naturaleza: 'HUMANA' }, contraparte: { nombre: '', naturaleza: 'NINGUNA' }, objeto: '', relato: '', pruebas: [{ tipo: 'TESTIMONIO', sentido: 'AFIRMA', texto: '' }], autorreferente: false, perjuicio: 'SOLICITANTE', voluntad: 'NO_CONSULTADA', antiguedad: 'BREVE' };
    const b = borrador; const f = FORMULARIOS[b.materia]; const nadie = b.contraparte.naturaleza === 'NINGUNA';
    const voluntad = { NO_CONSULTADA: nadie ? 'No se consultó a nadie' : 'No se la consultó', SE_OPONE: nadie ? 'Nadie se opone' : 'Se opone', CONSIENTE: nadie ? 'Nadie está de acuerdo' : 'Está de acuerdo' };
    return `<h1>Presentar una solicitud</h1><p class="bajada">Elegí la materia que más se le parezca. Si ninguna se le parece, elegí cualquiera: el conflicto de competencia se resuelve adentro.</p>
    <form class="formulario" id="formulario" novalidate>
      <fieldset class="bloque"><legend>Materia</legend><div class="materias">${DOMINIOS.materia.map((m) => `<label><input type="radio" name="materia" value="${m}" ${m === b.materia ? 'checked' : ''}><span>${ETIQUETA[m]}</span><span class="cifra">${FORMULARIOS[m].codigo}</span></label>`).join('')}</div><p class="nota">${esc(f.titulo)}. ${esc(f.leyenda)}</p></fieldset>
      <fieldset class="bloque"><legend>Quién solicita</legend><div class="dos"><div class="campo"><label for="sn">Nombre, si tiene</label><input type="text" id="sn" name="solicitante.nombre" value="${esc(b.solicitante.nombre)}" maxlength="120"></div><div class="campo"><label for="sna">Naturaleza</label><select id="sna" name="solicitante.naturaleza">${opciones(DOMINIOS.solicitante, b.solicitante.naturaleza)}</select></div></div></fieldset>
      <fieldset class="bloque"><legend>Contra quién, o respecto de quién</legend><div class="dos"><div class="campo"><label for="cna">Naturaleza de la contraparte</label><select id="cna" name="contraparte.naturaleza">${opciones(DOMINIOS.contraparte, b.contraparte.naturaleza)}</select></div>${nadie ? '' : `<div class="campo"><label for="cn">Nombre de la contraparte</label><input type="text" id="cn" name="contraparte.nombre" value="${esc(b.contraparte.nombre)}" maxlength="120"></div>`}<div class="campo"><label for="vo">Voluntad de la contraparte</label><select id="vo" name="voluntad">${opciones(DOMINIOS.voluntad, b.voluntad, (v) => voluntad[v])}</select></div></div></fieldset>
      <fieldset class="bloque"><legend>Qué pasó</legend><div class="campo"><label for="ob">La petición versa sobre…</label><input type="text" id="ob" name="objeto" value="${esc(b.objeto)}" maxlength="200" aria-describedby="obx"><small id="obx">Completá la frase. Por ejemplo: «${esc(f.ejemplo)}».</small></div><div class="campo"><label for="re">Relato de los hechos</label><textarea id="re" name="relato" maxlength="1500">${esc(b.relato)}</textarea></div>
        <div class="dos"><div class="campo"><label for="pr">Qué pide</label><select id="pr" name="pretension">${opciones(DOMINIOS.pretension, b.pretension)}</select></div><div class="campo"><label for="pe">A quién perjudica</label><select id="pe" name="perjuicio">${opciones(DOMINIOS.perjuicio, b.perjuicio)}</select></div><div class="campo"><label for="an">Hace cuánto</label><select id="an" name="antiguedad">${opciones(DOMINIOS.antiguedad, b.antiguedad, nombreAntiguedad)}</select></div></div>
        <label class="opcion"><input type="checkbox" name="autorreferente" ${b.autorreferente ? 'checked' : ''}><span>Esta solicitud se refiere a sí misma<span>Por ejemplo, si presentarla desmiente lo que se pide.</span></span></label></fieldset>
      <fieldset class="bloque"><legend>Prueba</legend><div id="pruebas">${b.pruebas.map(filaPrueba).join('') || '<p class="nota">No ofreciste ninguna. Podés ofrecer la falta de prueba, que también lo es.</p>'}</div><div class="fila"><button type="button" class="boton claro" data-accion="otra-prueba">Agregar otra prueba</button></div><div id="constancia">${avisoConstancia(b.pruebas)}</div></fieldset>
      <div class="fila"><button class="boton" type="submit">Presentar</button><span class="nota">La recepción es inmediata, incluso hoy.</span></div></form>`;
  },

  digesto(id) {
    const norma = id && ARTICULOS.has(id) ? ARTICULOS.get(id).norma.id : null;
    return `<h1>Digesto de normas</h1><p class="bajada">${NORMAS.length} normas y ${ARTICULOS.size} artículos, sancionados entre 1911 y 1993. ${REGLAS.length} de esos artículos deciden algo. Los demás acompañan.</p>
      <div class="seccion">${NORMAS.map((n) => `<details class="norma" ${n.id === norma ? 'open' : ''}><summary><span class="nombre">${n.nombre}</span><span>${esc(n.titulo)}</span><span class="fecha">${fechaEnLetras(n.fecha)}</span></summary>${n.articulos.map(articulo).join('')}</details>`).join('')}</div>`;
  },

  fallos(id) {
    return `<h1>Jurisprudencia</h1><p class="bajada">Los fallos no obligan a los organismos, pero pueden invocarse ante la Cámara. Algunos se contradicen, y la Cámara lo sabe.</p><div class="seccion">${FALLOS.map((f) => `<article class="fallo" id="f-${f.id}"><span class="anio">${f.fecha[0]}</span><div><h2>${esc(f.caratula)}</h2><p>${esc(f.hechos)}</p><p class="doctrina">${esc(f.doctrina)}</p>${f.si ? `<p class="nota">Aplicable a: ${esc(condiciones(f.si))}. ${ETIQUETA[f.sentido]}.</p>` : '<p class="nota">Sin regla aplicable. Se la cita por respeto.</p>'}</div></article>`).join('')}</div>`;
  },

  antinomias() {
    const huella = [min.orden, JSON.stringify(min.interpretaciones.map((i) => [i.prevalece, i.cede])), min.oficinaSuprimida !== null, !!min.proposito].join('|');
    if (!auditoria || auditoria.huella !== huella) {
      setTimeout(() => { auditoriaAnterior = auditoria; auditoria = { huella, ...auditar({ orden: min.orden, interpretaciones: min.interpretaciones, suprimidos: min.suprimidos, proposito: min.proposito }) }; if (rutaActual()[0] === 'antinomias') pintar(false); }, 60);
      return `<h1>Sala de Antinomias</h1><p class="bajada" role="status">La Sala está comparando las normas entre sí y recorriendo los 571.536 casos posibles. Tarda uno o dos segundos.</p>`;
    }
    const { hallazgos: hs, conteo: c } = auditoria; const v = c.via; const serios = hs.filter((h) => h.gravedad > 1); const solos = hs.filter((h) => h.gravedad === 1);
    let cambio = '';
    if (auditoriaAnterior) { const antes = new Map(auditoriaAnterior.hallazgos.filter((h) => h.gravedad > 1).map((h) => [h.id, h])); const ahora = new Map(serios.map((h) => [h.id, h])); const fue = [...antes.values()].filter((h) => !ahora.has(h.id)); const vino = [...ahora.values()].filter((h) => !antes.has(h.id)); if (fue.length || vino.length) cambio = `<div class="aviso seccion">${fue.length ? `<p>Dejó de observarse: ${fue.map((h) => esc(h.titulo)).join('; ')}.</p>` : ''}${vino.length ? `<p><strong>Apareció como consecuencia:</strong> ${vino.map((h) => esc(h.titulo)).join('; ')}.</p>` : ''}</div>`; }
    const filas = [['Los decide una norma sin oposición', v.norma], ['Los decide una norma después de vencer a otra', v.criterio], ['Los deciden normas empatadas', v.antinomia], ['Los deciden normas que se vencen en círculo', v.ciclo], ['No los prevé ninguna norma: se resuelven por analogía', v.laguna], ['Quedaron demostrados y el Ministerio perdió la competencia', c.declinados]];
    return `<h1>Sala de Antinomias</h1><p class="bajada">Se compararon todas las normas entre sí y se resolvieron todos los casos posibles. Ninguno quedó sin resolución y ninguno se resolvió por imposible.</p>${cambio}
      <div class="seccion desliza"><table class="tabla"><thead><tr><th>Casos posibles</th><th class="n">${mil(c.total)}</th></tr></thead><tbody>${filas.map(([t, n]) => `<tr><td>${t}</td><td class="n">${mil(n || 0)}</td></tr>`).join('')}</tbody></table></div>
      ${min.interpretaciones.length ? `<section class="seccion"><h2>Resoluciones interpretativas vigentes</h2><ul>${min.interpretaciones.map((i) => `<li>${fechaCorta(i.fecha)}: prevalece ${cita(i.prevalece)} sobre ${cita(i.cede)}${i.cambio ? '. El Ministro había dicho lo contrario.' : ''}</li>`).join('')}</ul></section>` : ''}
      ${[4, 3, 2].map((g) => { const hh = serios.filter((h) => h.gravedad === g); return hh.length ? `<section class="seccion"><h2>${GRAVEDAD[g]}</h2><div>${hh.map(hallazgo).join('')}</div></section>` : ''; }).join('')}
      <section class="seccion"><h2>${GRAVEDAD[1]}</h2><details class="norma"><summary><span class="nombre cifra">${solos.length}</span><span>contradicciones que los criterios vigentes alcanzan a resolver</span><span class="fecha">Ver</span></summary>${solos.map((h) => `<div class="articulo"><span class="cifra">${mil(h.casos)}</span><div><h3>${esc(h.titulo)}</h3><p class="nota">${esc(h.explicacion)}</p></div></div>`).join('')}</details></section>`;
  },

  organismos() {
    return `<h1>Organismos</h1><p class="bajada">Por piso, de abajo hacia arriba, que es como se construyó el edificio.</p><div class="seccion">${ORDEN_PISOS.flatMap((p) => Object.entries(ORGANISMOS).filter(([, o]) => o.piso === p)).map(([k, o]) => { const sup = k === 'OIP' && min.oficinaSuprimida !== null; return `<article class="organismo"><span class="piso">${o.piso}</span><div><h2>${esc(o.nombre)}</h2><p>${o.proposito ? esc(o.proposito) : k === 'OIP' && min.proposito ? esc(min.proposito.texto) : 'Objeto: no consta.'}</p><p class="nota">${sup ? 'Suprimida por falta de objeto.' : k === 'OIP' && min.proposito ? '' : esc(o.descripcion)}</p>${k === 'OIP' ? '<p><a href="#oficina">Bajar al subsuelo</a></p>' : ''}</div><div class="cargo"><strong>${esc(o.titular || o.cargo)}</strong><br>${o.titular ? `${esc(o.cargo)}<br>` : ''}Desde ${o.creado}, ${cita(o.norma)}<br>Expedientes a cargo: <span class="cifra">${min.cargas[k] || 0}</span></div></article>`; }).join('')}</div>`;
  },

  oficina() {
    const r = min.resumenOficina; const sup = min.oficinaSuprimida !== null; const p = min.proposito;
    const dentro = min.expedientes.filter((e) => e.estado === 'EN_OFICINA'); const d3 = NORMAS.find((n) => n.id === 'D3');
    return `<h1>Oficina de Intervención Previa</h1><p class="bajada">${p ? esc(p.texto) : sup ? 'Suprimida por falta de objeto. El Decreto 3 sigue vigente, y los expedientes siguen pasando acá la noche.' : 'Funciona desde 1912. Todos los expedientes pasan por acá antes de resolverse. No se sabe para qué.'}</p>
      ${p ? `<section class="seccion acta-final"><h2>Acta del ${fechaLarga(p.fecha)}</h2>${p.acta.map((t) => `<p>${esc(t)}</p>`).join('')}</section>` : ''}
      <section class="seccion decreto"><h2>Decreto 3, del 24 de diciembre de 1912</h2>${d3.articulos.map((a) => `<p><strong>Artículo ${a.n}.</strong> ${a.ilegible ? (p ? `<span class="restaurado">Créase esta Oficina. Objeto: ${esc(p.texto.charAt(0).toLowerCase() + p.texto.slice(1))}</span>` : '') : esc(a.texto)}</p>${a.ilegible && !p ? `<div class="ilegible" role="img" aria-label="Cinco renglones ilegibles"><i style="width:62%"></i><i style="width:55%"></i><i style="width:44%"></i><i style="width:49%"></i><i style="width:21%"></i></div><p class="nota">${esc(a.texto.replace(/^\[|\]$/g, ''))}</p>` : ''}`).join('')}</section>
      <section class="seccion"><h2>Lo que se pudo observar</h2><div class="desliza"><table class="tabla"><tbody>
        <tr><td>Expedientes que pasaron por la Oficina</td><td class="n">${r.intervenciones}</td></tr><tr><td>Observaciones que formuló</td><td class="n">${r.observaciones}</td></tr>
        <tr><td>Tiempo que retuvo cada uno</td><td class="n">${r.intervenciones ? (r.nochesMin === r.nochesMax ? `${r.nochesMin} noche` : `${r.nochesMin} a ${r.nochesMax} noches`) : 'sin datos'}</td></tr>
        <tr><td>Noches con el turno vacante</td><td class="n">${r.vacantes}</td></tr><tr><td>Adentro, ahora</td><td class="n">${dentro.length}</td></tr></tbody></table></div></section>
      ${p ? '' : `<section class="seccion"><h2>Hipótesis archivadas sobre su objeto</h2><div class="desliza"><table class="tabla"><thead><tr><th>Hipótesis</th><th>Si fuera cierta</th><th>Lo que consta</th><th>Estado</th></tr></thead><tbody>${HIPOTESIS_OFICINA.map((h) => { const ok = r.intervenciones || h.id === 'H3' ? (h.prueba(r) ? 'Compatible' : 'No se sostiene') : 'Sin datos'; return `<tr><td>${esc(h.texto)}<br><span class="nota">${esc(h.autor)}</span></td><td>${esc(h.predice)}</td><td>${r.intervenciones || h.id === 'H3' ? esc(h.dato(r)) : 'Ningún expediente pasó todavía'}</td><td>${ok}</td></tr>`; }).join('')}</tbody></table></div>${r.vacantes ? '<p class="nota" style="margin-top:12px">La tercera hipótesis se volvió compatible con los hechos cuando suprimiste la Oficina.</p>' : ''}</section>
      <section class="seccion"><h2>Restaurar el artículo 1</h2><p class="nota">El Ministerio perdió el texto pero conserva su huella: no puede decir qué decía, pero puede reconocerlo. Quedan cinco tiras de la copia carbónica en otras dependencias, que las usaron para otra cosa. No importan las mayúsculas, los acentos ni la puntuación.</p>
        <p class="nota cifra" style="overflow-wrap:anywhere;margin-top:10px">${SOBRE.huella}</p><form id="recordar" class="campo" style="max-width:640px;margin-top:14px"><label for="rec">El artículo 1 decía</label><textarea id="rec" maxlength="300"></textarea><div class="fila"><button class="boton">Cotejar con la huella</button></div></form>
        ${min.recuerdos.length ? `<ul class="nota" style="margin-top:16px">${min.recuerdos.map((x) => `<li>${fechaCorta(x.fecha)}: «${esc(x.texto)}» No coincide.</li>`).join('')}</ul>` : ''}</section>
      <section class="seccion"><h2>Racionalización administrativa</h2><p class="nota">${sup ? `La supresión rige desde el ${fechaLarga(min.oficinaSuprimida)}. Días de trámite ahorrados: 0.` : 'Un organismo sin objeto conocido puede suprimirse por falta de objeto. Se ahorrarían una lámpara, una silla y la yerba.'}</p><div class="fila">${sup ? boton('restablecer', 'Restablecer la Oficina') : boton('suprimir', 'Suprimir la Oficina', {}, 'claro')}</div></section>`}`;
  },

  libro() {
    const v = verificarLibro(min.actas, min.cabeza);
    return `<h1>Libro de Actas</h1><p class="bajada">Cada acta lleva el sello de la anterior. Nada de lo asentado puede borrarse; a lo sumo, puede tenerse por no presentado.</p>
      <div class="seccion fila">${boton('exportar', 'Descargar el Libro')}<label class="boton claro">Abrir otro Libro<input type="file" id="importar" accept="application/json,.json" class="oculto"></label>${min.actas.length ? boton('adulterar', 'Simular una adulteración', {}, 'claro') : ''}${boton('empezar', 'Empezar de nuevo', {}, 'claro')}</div>
      <p class="nota" id="pericia" role="status" style="margin-top:14px">${min.actas.length ? (v.valido ? `Se verificaron ${v.actas} actas. El Libro está íntegro.` : `Acta ${v.acta}: ${v.motivo}`) : 'El Libro está en blanco, y eso también es un estado regular.'}</p>
      <p class="nota">El sello prueba que nadie cambió una parte sin rehacer el resto. No prueba que nadie haya rehecho todo: para eso, anotá el último sello en otro lado.</p>
      ${min.actas.length ? `<div class="seccion desliza"><table class="tabla"><thead><tr><th class="n">Acta</th><th>Fecha</th><th>Asunto</th><th>Expediente</th><th>Sello</th></tr></thead><tbody>${min.actas.slice().reverse().map((a) => `<tr><td class="n">${a.n}</td><td class="cifra">${fechaCorta(a.fecha)}</td><td>${esc(a.asunto)}</td><td class="cifra">${a.expediente ? `<a href="#exp/${a.expediente}">${a.expediente}</a>` : ''}</td><td class="cifra" title="${a.sello}">${a.sello.slice(0, 12)}</td></tr>`).join('')}</tbody></table></div>` : ''}<p class="nota seccion cifra" style="overflow-wrap:anywhere">Huella del Digesto: ${HUELLA_DIGESTO}</p>`;
  },
};

function condiciones(si) { return Object.entries(si).map(([k, vs]) => `${NOMBRE_ATRIBUTO[k].replace(/^(la|el|lo) /, '')}: ${vs.map((v) => (k === 'antiguedad' ? nombreAntiguedad(v) : ETIQUETA[v]).toLowerCase()).join(' o ')}`).join('; '); }
function articulo(a) {
  const r = a.regla; let regla = '';
  if (r && r.cuestion === 'fondo') regla = `Se aplica si ${condiciones(r.si)}. Solución: ${ETIQUETA[r.sentido].toLowerCase()}.`;
  else if (r && r.cuestion === 'competencia') regla = `Se aplica si ${condiciones(r.si)}. ${r.sentido === 'ASUME' ? 'Le corresponde' : 'Lo declina'} ${conArticulo(r.organo)}.`;
  const cuerpo = a.ilegible && min.proposito ? `${min.proposito.texto} (Restaurado el ${fechaLarga(min.proposito.fecha)}.)` : a.texto;
  return `<div class="articulo" id="a-${a.id}"><span class="cifra">Art. ${a.n}</span><div><h3>${esc(a.titulo)}</h3><p class="texto">${esc(cuerpo)}</p>${regla ? `<p class="regla">${esc(regla)}</p>` : ''}${a.nota ? `<p class="marginal">${esc(a.nota)}</p>` : ''}</div></div>`;
}
function hallazgo(h) {
  const pares = h.tipo === 'ciclo' ? h.derrotas.map((d) => [d.vencida, d.vence]) : ['antinomia', 'bisagra', 'meta'].includes(h.tipo) ? [[h.normas[0], h.normas[1]], [h.normas[1], h.normas[0]]].filter(([a]) => a !== h.prevalece) : [];
  const citas = h.normas.map(cita).join('');
  const alcance = h.casos === null ? '' : h.tipo === 'meta' ? `En ${mil(h.casos)} casos el resultado depende de cuál se use.` : `Alcanza ${h.casos === 1 ? 'un caso' : `${mil(h.casos)} casos`}.`;
  return `<article class="hallazgo"><h3>${esc(h.titulo)}</h3><p>${esc(h.explicacion)}${alcance ? ` ${alcance}` : ''}</p><div class="fila" style="gap:4px 16px">${citas}</div>
    ${h.testigo || pares.length || h.organismo ? `<div class="fila">${h.testigo ? boton('testigo', 'Presentar un caso testigo', { id: h.id }) : ''}${pares.map(([a, b]) => boton('interpretar', `Declarar que prevalece ${citaCorta(a)}${h.tipo === 'ciclo' ? ` sobre ${citaCorta(b)}` : ''}`, { a, b }, 'claro')).join('')}${h.organismo ? '<a class="boton claro" href="#oficina">Bajar a la Oficina</a>' : ''}</div>` : ''}</article>`;
}

// --- fojas y ventanilla ------------------------------------------------------------
function foja(f, e) {
  const cab = `<header><div><h2>${esc(f.titulo)}</h2><p class="origen">${esc(ORGANISMOS[f.organo].nombre)}, ${fechaLarga(f.fecha)}</p></div><span class="foliado">foja ${f.n}</span></header>`;
  const conCitas = (t, cs) => `<div class="parrafo"><p>${esc(t)}</p><div class="citas">${(cs || []).filter((x, i, l) => l.indexOf(x) === i).map(cita).join('')}</div></div>`;
  if (f.solicitud) {
    const s = f.solicitud;
    return `<article class="foja">${cab}<dl class="ficha"><dt>Solicita</dt><dd>${esc(s.solicitante.nombre)} (${ETIQUETA[s.solicitante.naturaleza].toLowerCase()})</dd>${s.contraparte ? `<dt>Respecto de</dt><dd>${esc(s.contraparte.nombre)} (${ETIQUETA[s.contraparte.naturaleza].toLowerCase()})</dd>` : ''}<dt>Pide</dt><dd>${ETIQUETA[s.pretension]}</dd><dt>Hechos</dt><dd>${esc(s.relato)}</dd><dt>Prueba</dt><dd>${s.pruebas.length ? s.pruebas.map((p) => `${esc(p.texto)} <span class="nota">(${TIPOS_PRUEBA[p.tipo].toLowerCase()}, ${SENTIDOS_PRUEBA[p.sentido].toLowerCase()})</span>`).join('<br>') : 'No ofrece.'}</dd></dl>${conCitas(f.texto, f.citas)}</article>`;
  }
  if (f.considerandos) return `<article class="foja">${cab}<p class="rubro">Visto</p><p>${esc(f.visto)}</p><p class="rubro">Considerando</p>${f.considerandos.map((c) => conCitas(c.texto, c.citas)).join('')}<p class="rubro">${esc(mayuscula(conArticulo(f.organo)))} ${f.organo === 'CAI' ? 'decide' : 'resuelve'}</p><ol class="resuelve">${f.resuelve.map((r, i) => `<li><span class="art">Artículo ${i + 1}.</span><span>${esc(r)}</span></li>`).join('')}</ol><div class="firma"><div class="quien"><p>${esc(f.firma.nombre)}</p>${f.firma.cargo ? `<p>${esc(f.firma.cargo)}</p>` : ''}<p>${esc(f.firma.organismo)}</p></div>${selloDe(f.sentido, f.modo ? { CONFIRMA: 'confirmada', REVOCA: 'revocada la anterior', MODIFICA: 'modificada' }[f.modo] : fechaCorta(f.fecha))}</div></article>`;
  return `<article class="foja">${cab}${conCitas(f.texto, f.citas)}</article>`;
}
function formularioRecurso(e, preventivo) {
  const tipos = Object.entries(AGRAVIOS).filter(([k]) => k !== 'FAVORABLE' || preventivo || ['CONCEDE', 'CONDICIONA'].includes(e.decision.sentido));
  return `<form id="recurso" data-exp="${e.id}"><fieldset><legend class="oculto">Agravio</legend>${tipos.map(([k, a], i) => `<label class="opcion"><input type="radio" name="agravio" value="${k}" ${i === 0 ? 'checked' : ''}><span>${a.nombre}<span>${esc(a.detalle)}</span></span></label>`).join('')}</fieldset>
    <div data-de="PRUEBA" class="campo" style="margin-top:14px"><label for="rt">Qué prueba agrega</label><input type="text" id="rt" name="texto" maxlength="400"><label for="rp" class="oculto">Tipo de prueba</label><select id="rp" name="tipo">${Object.entries(TIPOS_PRUEBA).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><label for="rs" class="oculto">Sentido de la prueba</label><select id="rs" name="sentido">${Object.entries(SENTIDOS_PRUEBA).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
    <div data-de="PRECEDENTE" class="campo" hidden style="margin-top:14px"><label for="rf">Qué fallo invoca</label><select id="rf" name="fallo">${FALLOS.map((f) => { const n = f.si ? Object.keys(f.si).filter((k) => !f.si[k].includes(e.hechos[k])).length : null; return [f, n]; }).sort((a, b) => (a[1] === null ? 99 : a[1]) - (b[1] === null ? 99 : b[1])).map(([f, n]) => `<option value="${f.id}">${esc(f.caratula)} (${n === null ? 'sin regla' : n === 0 ? 'los hechos coinciden' : `${n} ${n === 1 ? 'diferencia' : 'diferencias'}`})</option>`).join('')}</select></div>
    <button class="boton" style="margin-top:16px;width:100%">${preventivo ? 'Recurrir la resolución futura' : 'Interponer recurso'}</button></form>`;
}
function ventanilla(e) {
  const habil = min.puedeResolverHoy(e);
  const alza = e.instancia === 2;
  if (e.estado === 'A_SUBSANAR') return `<h2>Falta la prueba</h2><p>La falta de prueba también es prueba, siempre que se la ofrezca.</p>${boton('subsanar', 'Ofrecer la falta de prueba', { exp: e.id })}`;
  const futuro = e.instancia === 1 && ['EN_OFICINA', 'A_RESOLVER'].includes(e.estado) && min.plazoRecurso(e.hechos).dias < 0;
  const reserva = futuro ? (e.preventivo ? '<p>Ya hay un recurso interpuesto contra la resolución que se dictará.</p>' : `<h2 style="margin-top:10px">Recurrir ahora</h2><p>En este asunto el plazo para recurrir vence antes de que haya resolución. Si pensás recurrirla, es ahora.</p>${formularioRecurso(e, true)}`) : '';
  if (e.estado === 'EN_OFICINA') return `<h2>${min.oficinaSuprimida !== null ? 'Está en depósito' : 'Está en la Oficina de Intervención Previa'}</h2><p>Ningún expediente puede resolverse sin haber quedado ahí hasta la mañana siguiente.</p>${boton('noche', 'Dejar pasar la noche')}${reserva}`;
  if (e.estado === 'A_RESOLVER') return `<h2>${alza ? 'Listo para la Cámara' : 'Listo para resolver'}</h2>${habil ? `<p>${e.organo === 'OIP' && !alza && !esHabil(min.fecha) ? 'Hoy es inhábil, pero la Oficina no hace esa distinción.' : `Decide ${esc(conArticulo(alza ? 'CAI' : e.organo))}.`}</p>${boton('resolver', alza ? 'Pedir la decisión' : 'Dictar resolución', { exp: e.id })}` : `<p>Hoy es inhábil (${esc(motivoInhabil(min.fecha))}). Las resoluciones se firman en días hábiles.</p>${boton('esperar', 'Esperar al próximo día hábil')}`}${reserva}`;
  if (e.estado === 'RESUELTO') {
    const d = decidirFondo(e.hechos, min.contexto); const distinta = d.sentido !== e.decision.sentido || d.via !== e.decision.via || d.ganadoras.join() !== e.decision.ganadoras.join();
    return `${distinta ? `<h2>Las normas cambiaron</h2><p>Con la interpretación vigente hoy se resolvería distinto: ${ETIQUETA[d.sentido].toLowerCase()}.</p>${boton('rectificar', 'Rectificar la resolución', { exp: e.id })}` : ''}${['antinomia', 'ciclo'].includes(e.decision.via) && !distinta ? '<p>Esta resolución se dictó sobre una contradicción de la ley. El Ministro puede decir qué norma prevalece. <a href="#antinomias">Subir a la Sala de Antinomias</a></p>' : ''}<h2>Recurrir</h2><p>Hasta el ${fechaLarga(e.vence.dia)}${e.vence.mediodia ? ' al mediodía' : ''}.</p>${formularioRecurso(e, false)}`;
  }
  return `<h2>Expediente firme</h2><p>${alza ? 'La Cámara decidió. No hay más recurso que el tiempo.' : 'Ya no puede recurrirse.'}</p>${boton('imprimir', 'Imprimir', {}, 'claro')}`;
}
function filaPrueba(p, i) {
  return `<div class="prueba"><input type="text" aria-label="Descripción de la prueba ${i + 1}" data-prueba="${i}" data-c="texto" value="${esc(p.texto)}" maxlength="400" placeholder="Qué es"><select aria-label="Tipo de prueba ${i + 1}" data-prueba="${i}" data-c="tipo">${Object.entries(TIPOS_PRUEBA).map(([k, v]) => `<option value="${k}" ${k === p.tipo ? 'selected' : ''}>${v}</option>`).join('')}</select><select aria-label="Sentido de la prueba ${i + 1}" data-prueba="${i}" data-c="sentido">${Object.entries(SENTIDOS_PRUEBA).map(([k, v]) => `<option value="${k}" ${k === p.sentido ? 'selected' : ''}>${v}</option>`).join('')}</select><button type="button" class="enlace" data-accion="quitar-prueba" data-i="${i}">Quitar</button></div>`;
}
function avisoConstancia(ps) {
  if (!ps.length) return '';
  const c = constanciaDe(ps);
  if (c === 'ACREDITADO') return '<p class="aviso">Con esta prueba el hecho queda acreditado y el Ministerio pierde la competencia, porque dejaría de ser imposible. Te conviene ofrecer también una prueba en contra.</p>';
  return `<p class="constancia">El hecho queda en estado <strong>${ETIQUETA[c].toLowerCase()}</strong>: ${EXPLICACION_CONSTANCIA[c]}.</p>`;
}

// --- la noche ----------------------------------------------------------------------
function pasarNoches(cuantas) {
  const desde = min.fecha; const dentro = min.expedientes.filter((e) => e.estado === 'EN_OFICINA'); const vacante = min.oficinaSuprimida !== null; const conocido = min.proposito;
  for (let i = 0; i < cuantas; i++) hacer({ tipo: 'NOCHE' });
  $('#parte').textContent = '';
  const d = $('#noche'); d.classList.toggle('sin-luz', vacante); d.classList.remove('amanece');
  const frase = vacante ? 'Depósito. Luz apagada.' : dentro.length ? (conocido ? conocido.noche : 'En la Oficina de Intervención Previa:') : 'No hay expedientes en la Oficina. El empleado está igual.';
  d.innerHTML = `<div class="escena"><h2>${cuantas > 1 ? `${mayuscula(['', '', 'dos', 'tres', 'cuatro', 'cinco'][cuantas] || String(cuantas))} noches, desde el ${fechaLarga(desde)}` : `Noche del ${fechaLarga(desde)}`}</h2><div class="foco"></div><p>${esc(frase)}</p>${dentro.length ? `<ul>${dentro.slice(0, 9).map((e) => `<li>${esc(e.solicitud.solicitante.nombre)}</li>`).join('')}${dentro.length > 9 ? `<li>y ${dentro.length - 9} más</li>` : ''}</ul>` : ''}</div>`;
  let cerrado = false;
  const cerrar = () => { if (cerrado) return; cerrado = true; d.classList.add('amanece'); setTimeout(() => { if (d.open) d.close(); d.classList.remove('amanece'); }, 500); pintar(false); };
  d.onclick = cerrar; d.oncancel = (ev) => { ev.preventDefault(); cerrar(); }; d.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); cerrar(); } };
  d.showModal(); setTimeout(cerrar, 2600 + Math.min(dentro.length, 8) * 260);
}

// --- acciones ----------------------------------------------------------------------
const ir = (h) => { if (location.hash === h) pintar(); else location.hash = h; };
const alUltimo = () => { const f = $$('#fojas .foja'); if (f.length) { const objetivo = [...f].reverse().find((x) => $('.resuelve', x)) || f[f.length - 1]; objetivo.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); } };
const ACCIONES = {
  atender(d) { const c = SALA_DE_ESPERA.find((x) => x.turno === Number(d.turno)); const r = hacer({ tipo: 'PRESENTAR', solicitud: c.solicitud }); if (r) ir(`#exp/${r.expediente}`); },
  'atender-todos'() { const ya = new Set(min.expedientes.map((e) => e.solicitud.solicitante.nombre)); SALA_DE_ESPERA.filter((c) => !ya.has(c.solicitud.solicitante.nombre)).forEach((c) => hacer({ tipo: 'PRESENTAR', solicitud: c.solicitud })); pintar(false); parte('Se recibieron todas las solicitudes. Pasan la noche en la Oficina.'); },
  noche() { pasarNoches(1); },
  esperar() { let n = 1; while (!esHabil(min.fecha + n)) n++; pasarNoches(n); },
  subsanar(d) { if (hacer({ tipo: 'SUBSANAR', expediente: d.exp })) pintar(false); },
  resolver(d) { if (hacer({ tipo: 'RESOLVER', expediente: d.exp })) { pintar(false); alUltimo(); } },
  rectificar(d) { if (hacer({ tipo: 'RECTIFICAR', expediente: d.exp })) { pintar(false); alUltimo(); } },
  testigo(d) { const h = auditoria.hallazgos.find((x) => x.id === d.id); const r = hacer({ tipo: 'PRESENTAR', solicitud: solicitudTestigo(h.testigo, `${h.titulo}.`) }); if (r) ir(`#exp/${r.expediente}`); },
  interpretar(d) { if (hacer({ tipo: 'INTERPRETAR', prevalece: d.a, cede: d.b })) { parte('Se dictó la resolución interpretativa. La Sala revisa las consecuencias.'); pintar(); } },
  suprimir() { if (hacer({ tipo: 'SUPRIMIR_OFICINA' })) { pintar(); parte('Se suprimió la Oficina. Alguien apagó la luz.'); } },
  restablecer() { if (hacer({ tipo: 'RESTABLECER_OFICINA' })) { pintar(); parte('Se restableció la Oficina.'); } },
  'ver-norma'(d) {
    const x = $('#emergente'); const f = FALLO_POR_ID.get(d.id); const a = ARTICULOS.get(d.id);
    x.innerHTML = f ? `<h2>${esc(f.caratula)}</h2><p class="nota">${fechaEnLetras(f.fecha)}</p><p class="texto">${esc(f.doctrina)}</p><div class="fila"><a class="boton" href="#fallos/${f.id}" data-accion="cerrar">Leer el fallo</a>${boton('cerrar', 'Cerrar', {}, 'claro')}</div>`
      : `<h2>${esc(citaCorta(a.id))}: ${esc(a.titulo.toLowerCase())}</h2><p class="nota">${esc(RANGOS[a.norma.rango])} del ${fechaEnLetras(a.norma.fecha)}. ${esc(a.norma.titulo)}.</p><p class="texto">${esc(a.texto)}</p><div class="fila"><a class="boton" href="#digesto/${a.id}" data-accion="cerrar">Ver en el Digesto</a>${boton('cerrar', 'Cerrar', {}, 'claro')}</div>`;
    x.showModal();
  },
  cerrar() { $('#emergente').close(); },
  imprimir() { print(); },
  exportar() { const u = URL.createObjectURL(new Blob([JSON.stringify(min.exportar(), null, 1)], { type: 'application/json' })); const a = document.createElement('a'); a.href = u; a.download = 'libro-de-actas.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); },
  adulterar() { const copia = JSON.parse(JSON.stringify(min.actas)); const k = Math.floor(copia.length / 2); copia[k].asunto = 'Acá no pasó nada'; const v = verificarLibro(copia, min.cabeza); $('#pericia').textContent = `Se alteró el asunto del acta ${k + 1} en una copia. ${v.valido ? 'No se detectó.' : `La verificación lo detectó en el acta ${v.acta}: ${v.motivo.charAt(0).toLowerCase() + v.motivo.slice(1)} El Libro verdadero no se tocó.`}`; },
  empezar(d, b) { if (b.dataset.seguro) { min = new Ministerio(); auditoria = auditoriaAnterior = null; borrador = null; guardar(); ir('#mesa'); parte('Se abrió un Libro en blanco.'); } else { b.dataset.seguro = '1'; b.textContent = 'Sí, descartar este Libro'; } },
  'otra-prueba'() { if (borrador.pruebas.length >= 10) { parte('Se admiten hasta diez pruebas.'); return; } borrador.pruebas.push({ tipo: 'DOCUMENTO', sentido: 'NIEGA', texto: '' }); pintar(false); },
  'quitar-prueba'(d) { borrador.pruebas.splice(Number(d.i), 1); pintar(false); },
};
document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-accion]'); if (b && ACCIONES[b.dataset.accion]) ACCIONES[b.dataset.accion](b.dataset, b); });
function anotar(t) {
  if (t.dataset.prueba !== undefined) { borrador.pruebas[Number(t.dataset.prueba)][t.dataset.c] = t.value; $('#constancia').innerHTML = avisoConstancia(borrador.pruebas); return false; }
  if (!t.name) return false;
  const v = t.type === 'checkbox' ? t.checked : t.value; const [a, b] = t.name.split('.'); if (b) borrador[a][b] = v; else borrador[a] = v;
  if (a === 'materia') borrador.pretension = PRETENSION_HABITUAL[v];
  return a === 'materia' || t.name === 'contraparte.naturaleza';
}
document.addEventListener('input', (ev) => { if (ev.target.closest('#formulario') && ['text', 'textarea'].includes(ev.target.type)) anotar(ev.target); });
document.addEventListener('change', async (ev) => {
  const t = ev.target;
  if (t.closest('#formulario')) { if (anotar(t)) { const sel = t.name === 'materia' ? `[name="materia"][value="${t.value}"]` : `[name="${t.name}"]`; pintar(false); $(sel).focus(); } }
  if (t.name === 'agravio') $$('[data-de]', t.form).forEach((x) => { x.hidden = x.dataset.de !== t.value; });
  if (t.id === 'importar' && t.files[0]) { try { min = Ministerio.importar(JSON.parse(await t.files[0].text())); auditoria = auditoriaAnterior = null; guardar(); pintar(false); parte(`Se reprodujeron ${min.actas.length} actas y el sello final coincide.`); } catch (e) { parte(e instanceof SyntaxError ? 'El archivo no se puede leer: no es un Libro del Ministerio.' : e.message); } t.value = ''; }
});
document.addEventListener('submit', (ev) => {
  ev.preventDefault(); const f = ev.target;
  if (f.id === 'formulario') { const s = JSON.parse(JSON.stringify(borrador)); if (!s.solicitante.nombre.trim()) s.solicitante.nombre = 'Quien prefirió no dar su nombre'; if (s.contraparte.naturaleza === 'NINGUNA') s.contraparte = null; const r = hacer({ tipo: 'PRESENTAR', solicitud: s }); if (r) { borrador = null; ir(`#exp/${r.expediente}`); } }
  if (f.id === 'recurso') { const v = Object.fromEntries(new FormData(f)); const o = { tipo: 'APELAR', expediente: f.dataset.exp, agravio: v.agravio }; if (v.agravio === 'PRUEBA') o.prueba = { tipo: v.tipo, sentido: v.sentido, texto: v.texto }; if (v.agravio === 'PRECEDENTE') o.fallo = v.fallo; const r = hacer(o); if (r) { pintar(false); parte(`${r.asunto}.`); } }
  if (f.id === 'recordar') { const r = hacer({ tipo: 'RECORDAR', texto: $('#rec').value }); if (r) { pintar(r.coincide); parte(r.coincide ? 'Coincide.' : 'No coincide con la huella. Quedó asentado el intento.'); } }
});

function rutaActual() { const [r, id] = decodeURIComponent(location.hash.slice(1) || 'mesa').split('/'); return [Object.hasOwn(VISTAS, r) ? r : 'mesa', id]; }
function pintar(desdeArriba = true) {
  const [r, id] = rutaActual(); const y = scrollY;
  pintarHall(r); $('#principal').innerHTML = VISTAS[r](id);
  document.title = `${{ exp: id, presentar: 'Presentar una solicitud' }[r] || (PISOS.find((p) => p[1] === r) || [])[2]} · Ministerio de Asuntos Imposibles`;
  const ancla = id && $(r === 'digesto' ? `#a-${CSS.escape(id)}` : r === 'fallos' ? `#f-${CSS.escape(id)}` : '#nada');
  if (ancla) ancla.scrollIntoView({ block: 'center' }); else scrollTo(0, desdeArriba ? 0 : y);
}
addEventListener('hashchange', () => { $('#parte').textContent = ''; pintar(); $('#principal').focus({ preventScroll: true }); });
recuperar(); pintar();
