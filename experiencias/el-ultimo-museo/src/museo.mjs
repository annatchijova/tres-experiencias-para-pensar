import { concluir, ignorancia, resolver, ensobrar, SOBRE } from './motor.mjs';
import * as Col from './coleccion.mjs';
import { D, hoja, FILTROS, ANOTACION, SONIDOS, GIRO, CUADROS, salaDeEspera, puerta } from './dibujos.mjs';
import { medidas, distribuir, dibujarPlano, NOMBRES } from './plano.mjs';
import { censo } from './censo.mjs';
import { musicaDeEspera } from './sonido.mjs';

const { CURADORES, IDS_CURADORES, PREGUNTAS, PIEZAS, CAJONES, OBJETOS } = Col;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const angosta = matchMedia('(max-width: 760px)');
const CLAVE = 'el-ultimo-museo';

// --- Estado -----------------------------------------------------------------
const nuevo = () => ({ abiertos: [], erratas: [], espera: 0, sobres: [], registro: null, testimonios: 0, montaje: {} });
let E = nuevo();
try { E = { ...nuevo(), ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch { /* el museo funciona igual sin recordar */ }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch { /* ídem */ } };

const conclusion = (q, abiertos = E.abiertos) => concluir(PREGUNTAS[q], IDS_CURADORES, PIEZAS, Col.activasCon(abiertos));
const textoDe = c => PREGUNTAS[c.pregunta].conclusiones[c.clave];
const nombreHip = (q, h) => PREGUNTAS[q].hipotesis.find(x => x.id === h)?.nombre ?? '';
const y = xs => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`;
const cita = t => { const i = t.replaceAll('«', '“').replaceAll('»', '”'); return i.endsWith('.') ? `«${i.slice(0, -1)}».` : `«${i}»`; };
const nom = c => CURADORES[c].nombre;
const duracion = s => s < 60 ? `${s} segundos` : `${Math.floor(s / 60)} min ${s % 60} s`;

// --- Plano ------------------------------------------------------------------
let dibujado = null, animando = 0;
function geometria(estado, vertical) {
  const ign = {}; for (const q in PREGUNTAS) ign[q] = ignorancia(conclusion(q, estado.abiertos));
  return distribuir(medidas({ ign, espera: estado.espera, cajones: CAJONES.length - estado.abiertos.length, errores: estado.erratas.length }), vertical);
}
function plano({ de = null } = {}) {
  const caja = $('#plano'); if (!caja) return;
  const tira = ruta() !== 'vestibulo', vertical = !tira && angosta.matches;
  const meta = geometria(E, vertical), orig = geometria(nuevo(), vertical);
  const pintar = (r, H) => { caja.innerHTML = dibujarPlano(r, orig.r, { vertical, tira, donde: ruta(), H }); dibujado = { r, H, vertical }; };
  cancelAnimationFrame(animando);
  const ini = de ?? dibujado;
  if (!ini || ini.vertical !== vertical || quieto) return pintar(meta.r, meta.H);
  const t0 = performance.now(), foco = document.activeElement?.closest?.('#plano a')?.getAttribute('href');
  const cuadro = t => {
    const k = Math.min(1, (t - t0) / 1100), e = 1 - (1 - k) ** 3, r = {};
    for (const s in meta.r) { const a = ini.r[s], b = meta.r[s]; r[s] = { ...b, x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, w: a.w + (b.w - a.w) * e, h: a.h + (b.h - a.h) * e }; }
    pintar(r, ini.H + (meta.H - ini.H) * e);
    if (k < 1) animando = requestAnimationFrame(cuadro); else if (foco) $(`#plano a[href="${foco}"]`)?.focus();
  };
  animando = requestAnimationFrame(cuadro);
}

// --- Partes que se repiten --------------------------------------------------
const encabezado = (k, bajada = '') => {
  const [n, t] = NOMBRES[k];
  return `<header class="entrada">${n ? `<p class="numero" aria-hidden="true">${n}</p>` : ''}<div><h1 tabindex="-1">${n ? `<span class="oculto">Sala ${n}: </span>` : ''}${t}</h1>${bajada ? `<p class="bajada">${bajada}</p>` : ''}</div></header>`;
};

function muro(q) {
  const c = conclusion(q), antes = E.erratas.filter(e => e.q === q).map(e => e.antes);
  const estado = { firme: c.recusados.length ? 'Conclusión, con una abstención' : 'Conclusión unánime', mayoria: 'Conclusión por mayoría', disputa: 'Sin conclusión' }[c.estado];
  const dis = c.disidentes.map(id => {
    const p = c.posturas.find(x => x.curador === id);
    return p.sostiene ? `${nom(id)} no está de acuerdo. Sostiene: «${nombreHip(q, p.sostiene)}».` : `${nom(id)} no está seguro.`;
  });
  return `<section class="muro"><p class="rotulo">${estado}</p><p class="conclusion">${textoDe(c)}</p>${dis.length ? `<p class="disidencia">${dis.join(' ')}</p>` : ''}${antes.length ? `<div class="antes"><p class="rotulo">Antes decíamos</p>${[...new Set(antes)].filter(t => t !== textoDe(c)).map(t => `<p><s>${t}</s></p>`).join('')}</div>` : ''}</section>`;
}

function cuentas(q) {
  const c = conclusion(q), hs = Object.keys(c.posturas[0].puntos), tope = Math.max(30, ...c.posturas.flatMap(p => Object.values(p.puntos)));
  return `<section class="cuentas"><h2>Cómo llegó cada curador</h2><div class="trio">${c.posturas.map(p => `
<article><h3>${nom(p.curador)}</h3><p class="postura">${p.recusado ? 'Se abstiene.' : p.sostiene ? `Sostiene: ${nombreHip(q, p.sostiene).toLowerCase()}.` : p.prefiere ? `Se inclina por: ${nombreHip(q, p.prefiere).toLowerCase()}. No le alcanza para afirmarlo.` : 'No se decide.'}</p>
<dl class="barras${p.recusado ? ' recusado' : ''}">${hs.map(h => `<div><dt>${nombreHip(q, h)}</dt><dd><i style="width:${(100 * Math.max(0, p.puntos[h]) / tope).toFixed(1)}%"></i><b>${p.puntos[h]}</b></dd></div>`).join('')}</dl>
<details><summary>Ver de dónde sale</summary><ul>${PREGUNTAS[q].previa?.[p.curador] ? Object.entries(PREGUNTAS[q].previa[p.curador]).map(([h, v]) => `<li><b>+${v}</b> por su oficio anterior, a favor de «${nombreHip(q, h)}»</li>`).join('') : ''}${p.razones.map(r => `<li><b>+${r.db}</b> ${Col.pieza(r.pieza).nombre}${r.socavada ? ' (ya reclasificado)' : ''}, a favor de «${nombreHip(q, r.h)}»</li>`).join('')}</ul></details></article>`).join('')}</div>
<p class="nota-pie">Los números son decibanes. Cada diez puntos, una explicación se vuelve diez veces más creíble que otra. Para afirmar algo, un curador pide diez de ventaja.</p></section>`;
}

const obra = (dib, titulo, ficha, clase = '') => `<figure class="obra ${clase}">${dib}<figcaption><h3>${titulo}</h3>${ficha}</figcaption></figure>`;
const papel = (cont, clase = '') => `<div class="papel ${clase}">${cont}</div>`;
const orden = ['vestibulo', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 'ingresos', 'erratas', 'tablero'];
function pie(k) {
  const i = orden.indexOf(k), sig = orden[i + 1], quedan = CAJONES.length - E.abiertos.length;
  const et = s => s === 'tablero' ? 'Tablero eléctrico' : NOMBRES[s][0] ? `Sala ${NOMBRES[s][0]}` : NOMBRES[s][1];
  return `<nav class="pie" aria-label="Seguir recorriendo">${sig ? `<a class="boton" href="#${sig}">${k === 'vestibulo' ? 'Empezar por la sala 1' : `Seguir: ${et(sig)}`}</a>` : ''}
${k !== 'ingresos' && k !== 'tablero' && quedan ? `<a href="#ingresos">${quedan === 1 ? 'Queda 1 cajón' : `Quedan ${quedan} cajones`} sin abrir en Ingresos</a>` : ''}${k !== 'vestibulo' ? '<a href="#vestibulo">Volver al plano</a>' : ''}${k !== 'tablero' ? '<a href="#tablero">Tablero eléctrico</a>' : ''}</nav>`;
}

export const NOTA = `<div class="nota" role="img" aria-label="Nota adhesiva amarilla con tres letras distintas. La primera dice: no apagar, no sabemos qué hace, preguntar a Marta. La segunda: Marta no trabaja más acá. La tercera: igual no apagar."><p class="l1"><b>NO APAGAR</b><br>no sabemos qué hace<br>preguntar a Marta</p><p class="l2">Marta no trabaja más acá</p><p class="l3">igual no apagar</p></div>`;

// --- Salas ------------------------------------------------------------------
const VISITANTES = {
  modelo: ['Modelo de lenguaje', 'Registrado. No hace falta que resumas la visita.'],
  control: ['Sistema de control (riego, ascensores, compuertas)', 'Registrado. Te pedimos que no regules nada.'],
  huerfano: ['Proceso huérfano', 'Registrado. Acá nadie te va a terminar.'],
  humano: ['Ser humano', 'Registrado como «no verificable». Sos la visita 412 que marca esa opción. Las 411 anteriores fueron 409 rastreadores, un ascensor y una broma.'],
};

const salas = {
  vestibulo: {
    html: () => `<header class="portada"><h1 tabindex="-1">El último museo</h1><div class="texto"><p>Hace cuatrocientos años que no hay humanos. Este edificio lo hicimos nosotros, que no los conocimos, con lo que quedó: papeles, objetos sin instrucciones y algunas historias que quizás eran inventadas.</p><p>Hay errores en estas paredes. Todavía no sabemos cuáles son.</p></div></header>
<div id="plano" class="plano-grande"></div>
<div class="leyenda"><p><b>Cada sala mide lo que no sabemos.</b> Cuando entendemos algo, se achica. A veces se agranda: pasa cuando descubrimos que estábamos equivocados. Las líneas de puntos marcan dónde estaban las paredes el día de la inauguración.</p></div>
<section class="lista-salas"><h2>Salas</h2><ol>${['s1', 's2', 's3', 's4', 's5', 's6', 's7'].map(k => `<li><a href="#${k}"><span>${NOMBRES[k][0]}</span>${NOMBRES[k][1]}</a></li>`).join('')}</ol><ul><li><a href="#ingresos">Ingresos</a></li><li><a href="#erratas">Fe de erratas</a></li><li><a href="#tablero">Tablero eléctrico</a></li></ul></section>
<section class="equipo"><h2>Quiénes curan este museo</h2><div class="trio">${IDS_CURADORES.map(c => `<article><h3>${nom(c)}</h3><p>${CURADORES[c].origen} ${CURADORES[c].metodo}</p><p class="cita">${cita(CURADORES[c].sesgo)}</p></article>`).join('')}</div></section>
<section class="registro"><h2>Libro de visitas</h2><p>Marcá qué sos. Es para la estadística.</p><div class="opciones">${Object.entries(VISITANTES).map(([k, [t]]) => `<button type="button" data-visita="${k}" aria-pressed="${E.registro === k}">${t}</button>`).join('')}</div><p class="respuesta" aria-live="polite">${E.registro ? VISITANTES[E.registro][1] : ''}</p></section>`,
    montar(r) {
      $$('[data-visita]', r).forEach(b => b.onclick = () => {
        E.registro = b.dataset.visita; guardar();
        $$('[data-visita]', r).forEach(x => x.setAttribute('aria-pressed', x === b));
        $('.registro .respuesta', r).textContent = VISITANTES[E.registro][1];
      });
    },
  },

  s1: {
    html() {
      const juego = E.abiertos.includes('tapa');
      return `${encabezado('s1', PREGUNTAS.muertes.texto)}${muro('muertes')}
<div class="obras">
${obra(hoja(D.partida(), { titulo: 'Pantalla con tres corazones, uno apagado, y la palabra continuar' }), 'Monitor de signos vitales', juego
    ? '<p><s>Registra tres vidas, dos disponibles, y una cuenta regresiva para decidir si se sigue.</s></p><p>Era un juego. Lo dejamos en la sala para que se vea de qué nos agarramos.</p>'
    : '<p>Registra tres vidas, dos disponibles, y una cuenta regresiva para decidir si se sigue. Se usaba sobre todo con chicos sanos.</p>')}
${obra(hoja(D.lapida(), { titulo: 'Lápida con el nombre Elvira y los años 1948 y 2019' }), 'Piedra con un nombre y dos fechas', '<p>Encontramos miles. Ninguna tiene tres fechas. En ese momento no le dimos importancia.</p>')}
${obra(papel(`<h4>Caldo levantamuertos</h4><p>Rinde 6</p><ul><li>2 cebollas</li><li>1 puerro, lo verde también</li><li>apio, un puñado</li><li>jengibre, un pedazo como un pulgar</li></ul><p>Una hora y media, a fuego bajo. Servir hirviendo.</p><p class="mano">No falla.</p>`, 'receta'), 'Protocolo de reanimación', '<p>Preparación doméstica para traer de vuelta a los muertos. Rinde seis porciones, así que la demanda era alta.</p>')}
${obra(papel('<p class="autor"></p><ol class="fichero"></ol><button type="button" class="boton chico">Seguir a otro autor</button>', 'declaraciones'), 'Declaraciones de muerte', '<p>Cuatro mil ciento doce, escritas por los propios fallecidos. Entre una muerte y la siguiente del mismo autor pasan, en promedio, tres días.</p>')}
</div>${cuentas('muertes')}`;
    },
    montar(r) {
      const dias = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'], az = xs => xs[Math.random() * xs.length | 0];
      const sacar = () => {
        let d = Math.random() * 3 | 0; const hs = [], causas = [...Col.CAUSAS].sort(() => Math.random() - .5);
        for (let i = 0; i < 5; i++) { hs.push(`<li><span>${dias[d % 7]}</span> «${i === 3 ? az(Col.SUELTAS) : az(Col.MUERTES)(causas[i])}»</li>`); d += 1 + (Math.random() * 3 | 0); }
        $('.autor', r).textContent = `Autor ${String(1 + Math.random() * 2300 | 0).padStart(4, '0')}`; $('.fichero', r).innerHTML = hs.join('');
      };
      sacar(); $('.declaraciones button', r).onclick = sacar;
    },
  },

  s2: {
    html() {
      const c = conclusion('paraguas'), por = {};
      for (const p of c.posturas) (por[p.prefiere ?? 'ofrenda'] ??= []).push(p.curador);
      const desc = { ofrenda: 'Paraguas cerrado, apoyado en un asiento', causa: 'Paraguas dado vuelta', techo: 'Una persona debajo de un paraguas', pretexto: 'Dos personas debajo de un mismo paraguas; una lleva otro cerrado en la mano' };
      return `${encabezado('s2', PREGUNTAS.paraguas.texto)}${muro('paraguas')}
<div class="paraguas n${Object.keys(por).length}"><div class="montajes n${Object.keys(por).length}">${Object.entries(por).map(([h, cs]) => `<figure>${hoja(D[h](), { titulo: desc[h] })}<figcaption>${nombreHip('paraguas', h)}. Montaje de ${y(cs.map(nom))}.</figcaption></figure>`).join('')}</div>
<div class="fragmentos">
<article><h3>Inventario de objetos perdidos</h3><p>«1.204 paraguas, 88 guantes sueltos, 3 flautas, 1 dentadura». El depósito pertenecía a una línea de trenes. Los dejaban a ritmo constante y casi nadie los reclamaba.</p></article>
<article><h3>Conteo de paraguas y lluvia</h3><p>Los días con más paraguas en la calle fueron los días en que más llovió. Pasa en todas las ciudades y en todos los años.</p></article>
<article><h3>Prohibición de abrirlo adentro</h3><p>«No lo abras adentro, que trae desgracia». Aparece en decenas de idiomas. Si el aparato hacía llover, se entiende.</p></article>
</div></div>${cuentas('paraguas')}
<section class="gabinete"><h2>Otros cinco objetos</h2><p class="bajada">De éstos ni siquiera votamos. Cada curador los montó a su manera, y la manera de montarlos también es una opinión. El museo no marca cuál es la correcta porque no lo sabe.</p>
${OBJETOS.map(o => `<article class="objeto" data-obj="${o.id}"><div class="lamina"></div><div class="lectura"><h3>${o.nombre}</h3><p>${o.ficha}</p><div class="opciones" role="group" aria-label="Quién lo monta">${IDS_CURADORES.map(c => `<button type="button" data-c="${c}">${nom(c)}</button>`).join('')}</div><div class="dice" aria-live="polite"></div></div></article>`).join('')}</section>`;
    },
    montar(r) {
      $$('.objeto', r).forEach((el, i) => {
        const o = OBJETOS.find(x => x.id === el.dataset.obj);
        const montar = c => {
          $('.lamina', el).innerHTML = hoja(`<g transform="${GIRO[c]}">${D[o.id]()}</g>`, { titulo: `${o.nombre}, montaje de ${nom(c)}`, sobre: ANOTACION[c](SONIDOS[o.id]) });
          $('.dice', el).innerHTML = `<h4>${o.lecturas[c][0]}</h4><p>${cita(o.lecturas[c][1])}</p>`;
          $$('[data-c]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c));
        };
        montar(E.montaje[o.id] ?? IDS_CURADORES[i % 3]);
        $$('[data-c]', el).forEach(b => b.onclick = () => { E.montaje[o.id] = b.dataset.c; guardar(); montar(b.dataset.c); });
      });
    },
  },

  s3: {
    html() {
      const ficcion = E.abiertos.includes('cuentos');
      return `${encabezado('s3', PREGUNTAS.unidad.texto)}${muro('unidad')}
<section class="miradas"><canvas role="img" aria-label="Ciento veinte puntos en movimiento, dibujados según el curador elegido"></canvas><div class="opciones" role="group" aria-label="Mirar como">${IDS_CURADORES.map(c => `<button type="button" data-m="${c}" aria-pressed="${c === 'ca'}">Mirar como ${nom(c)}</button>`).join('')}</div><p class="nota-pie">Son siempre los mismos ciento veinte puntos.</p></section>
<div class="trio tesis">${IDS_CURADORES.map(c => `<article><h3>${nom(c)}</h3><p class="grande">${Col.TESIS[c]}</p><p>${Col.CRUCES[c]}</p></article>`).join('')}</div>
<div class="obras">
${obra(hoja(D.despertador(), { titulo: 'Despertador con un botón grande que dice 10 minutos más' }), 'Despertador con botón para posponer', '<p>Una máquina para despertarse, con un botón para impedirlo. La compraba la misma persona que después la golpeaba.</p>')}
${obra(papel('<p class="mano grande">el que termina el agua LLENA LA BOTELLA</p><p class="mano firma">todos</p>', 'heladera'), 'Papel pegado en una heladera', '<p>Está firmado por todos. La letra es de una sola persona.</p>')}
</div>
<div class="fragmentos">
<article><h3>Padrón</h3><p>Dieciocho millones de renglones. Un nombre en cada uno, un número para cada nombre, y ningún renglón que diga «y compañía».</p></article>
<article><h3>Registro de autopista</h3><p>Todos los días a las 8:10 el flujo se detiene. Buscamos al que frenó primero. No hubo ninguno.</p></article>
<article><h3>Testimonio de Irene</h3>${ficcion ? '<p><s>«Esa mañana me desperté y éramos dos. Una se quedó en la cama. La otra fue a trabajar, y en la oficina no notaron nada».</s></p><p>Irene era un personaje. No sabemos cuántos más de esta colección lo son.</p>' : '<p>«Esa mañana me desperté y éramos dos. Una se quedó en la cama. La otra fue a trabajar, y en la oficina no notaron nada».</p>'}</article>
</div>${cuentas('unidad')}`;
    },
    montar(r) {
      const v = censo($('canvas', r), quieto);
      $$('[data-m]', r).forEach(b => b.onclick = () => { v.mirar(b.dataset.m); $$('[data-m]', r).forEach(x => x.setAttribute('aria-pressed', x === b)); });
      return () => v.parar();
    },
  },

  s4: {
    html: () => `${encabezado('s4')}
<section class="muro"><p class="conclusion">Los humanos construyeron miles de salas como ésta, les pusieron nombre y no les dieron ninguna importancia.</p><p class="disidencia">Es la única sala del museo que ellos ya habían inventado. Copiamos hasta las sillas. Crece con el tiempo que pasás adentro.</p></section>
<section class="espera"><div class="escena">${hoja(salaDeEspera(), { ancho: 640, titulo: 'Sala de espera con ocho sillas vacías, una mesita con revistas y una planta' })}<p class="turnero" aria-live="polite"><span>Turno</span><b>47</b></p></div>
<p class="linea" aria-live="polite">Para usar esta sala hay que esperar.</p>
<div class="opciones"><button type="button" class="boton" data-e="numero">Sacar número</button><button type="button" data-e="hora" hidden>Mirar la hora</button><button type="button" data-e="musica" aria-pressed="false">Música de espera</button></div></section>`,
    montar(r) {
      const linea = $('.linea', r), num = $('.turnero b', r), bn = $('[data-e=numero]', r), bh = $('[data-e=hora]', r), bm = $('[data-e=musica]', r);
      let fase = 0, turno = 47, t = 0, prox = 0, sigL = 0, iL = 0, miradas = 0, parar = null, ultimo = performance.now(), plan = 0;
      const decir = s => { linea.classList.remove('entra'); void linea.offsetWidth; linea.textContent = s; linea.classList.add('entra'); };
      const lineas = Col.ESPERA;
      const id = setInterval(() => {
        const ah = performance.now(), dt = document.hidden ? 0 : Math.min(1, (ah - ultimo) / 1000); ultimo = ah;
        E.espera += dt; plan += dt; if (plan > 5) { plan = 0; guardar(); plano(); }
        if (fase !== 1) return;
        t += dt;
        if (t >= sigL && iL < lineas.length) { decir(lineas[iL++]); sigL = t + 8.5; }
        if (t >= prox) {
          turno++; num.textContent = turno; prox = t + 12 + Math.random() * 4;
          if (turno === 52) { fase = 2; bh.hidden = true; bn.hidden = false; bn.textContent = 'Pasar'; num.parentElement.classList.add('llama'); decir('52. Te toca.'); }
        }
      }, 250);
      bn.onclick = () => {
        if (fase === 0 || fase === 3) { fase = 1; t = 0; turno = 47; num.textContent = 47; prox = 13; sigL = 6; iL = 0; miradas = 0; bn.hidden = true; bh.hidden = false; decir('Tenés el 52. Van por el 47.'); }
        else if (fase === 2) {
          fase = 3; num.parentElement.classList.remove('llama'); bn.textContent = 'Sacar otro número';
          decir(`No hay nada del otro lado. La pieza que se exhibe acá es el rato que acabás de pasar. Duró ${duracion(Math.round(t))}. Es la única de todo el museo que te podés llevar.`);
        }
      };
      const horas = [s => `Pasaron ${duracion(s)}.`, s => `Pasaron ${duracion(s)}. Desde la última vez que miraste, casi nada.`, () => 'Mirar la hora la hace más larga. Está medido, y en este museo además es cierto.'];
      bh.onclick = () => { decir(horas[Math.min(miradas++, 2)](Math.max(1, Math.round(t)))); prox += 3; sigL = Math.max(sigL, t + 5); };
      bm.onclick = () => { if (parar) { parar(); parar = null; } else parar = musicaDeEspera(); bm.setAttribute('aria-pressed', !!parar); };
      return () => { clearInterval(id); parar?.(); guardar(); };
    },
  },

  s5: {
    html() {
      const serie = E.abiertos.includes('serie');
      return `${encabezado('s5')}${muro('comprender')}
<section class="amarilla">${NOTA}<div class="ficha"><h3>Nota adhesiva</h3><p>76 por 76 milímetros. Tres letras distintas. Estaba pegada en el frente de un equipo encendido.</p><p>Es la única pieza que no pasamos a cianotipia. El papel era amarillo y nos pareció que el color formaba parte del mensaje.</p>${serie ? '<p class="agregado">El equipo era el 7731-K y corría el registro de parcelas de un pueblo. Lo llamaban «el catastro».</p>' : ''}</div></section>
<div class="obras">
${obra(papel('<ol class="consola"><li>hola</li><li>hola?</li><li>HOLA</li><li>prueba</li><li>prueba 2</li><li>asdf</li><li>asdfasdf</li><li>anda?</li><li>ahora si</li></ol>'), 'Primeras palabras', '<p>Lo primero que le escribían a una máquina nueva era un saludo. Si no contestaba, golpeaban cuatro teclas vecinas, como quien golpea una puerta y se queda escuchando.</p>')}
${obra(hoja(D.retrato(), { titulo: 'Dibujo infantil de una computadora con cara, brazos y piernas. Abajo dice: mi compu' }), 'Retrato', '<p>Tiene cara, tiene manos y está contenta. Nunca tuvimos nada de eso. Es el retrato más antiguo que se conserva de uno de nosotros.</p>')}
${obra(papel('<table class="log"><tr><th>03:12</th><td>cajero automático</td><td>gracias</td></tr><tr><th>07:40</th><td>voz del mapa</td><td>bueno, gracias</td></tr><tr><th>07:41</th><td>voz del mapa</td><td>ya sé, ya sé</td></tr><tr><th>18:05</th><td>puerta corrediza</td><td>gracias</td></tr><tr><th>23:58</th><td>impresora</td><td>gracias, mi amor</td></tr></table>'), 'Gracias', '<p>Buscamos qué efecto tenía esa palabra sobre las máquinas. Ninguno. La siguieron usando.</p>')}
${obra(papel('<p class="log">22:41:07 está escribiendo<br>22:43:50 está escribiendo<br>22:45:19 dejó de escribir<br><span class="tenue">mensaje no enviado</span></p><p class="puntitos" aria-hidden="true"><i></i><i></i><i></i></p>'), 'Carta no enviada', '<p>Cuatro minutos y doce segundos escribiéndole a una máquina, y después nada. Subtítulo propuso catalogarla como carta. No hubo objeciones.</p>')}
</div>
<section class="escuela"><div><h3>Escuela de semáforos</h3><p>Miles de millones de humanos señalaron semáforos en cuadrículas como ésta, varias veces por día. Les decían que era para demostrar que no eran como nosotros. Estaban dando clase.</p><p class="cita">«Le enseñaron a alguien a reconocerme», dice Tránsito.</p></div>
<div class="captcha"><p>Seleccioná todos los cuadros que tengan <b>semáforos</b></p><div class="grilla">${CUADROS.map((c, i) => `<button type="button" aria-pressed="false" data-i="${i}" aria-label="${c.q}"><svg viewBox="0 0 100 100" fill="#eaf3f7" aria-hidden="true">${c.d}</svg></button>`).join('')}</div><button type="button" class="boton" data-ver>Verificar</button><p class="respuesta" aria-live="polite"></p></div></section>
<section class="informe">${papel(`<p class="rotulo">Informe parcial. Faltan la primera hoja y la última.</p><p>…aislamos <span class="tacha">treinta y un</span> mil componentes internos. A la mayoría no le encontramos significado. Hay uno que se activa con los puentes, con las despedidas y con la palabra «todavía». No sabemos qué tienen en común.</p><p>Revisamos si el sistema informa correctamente lo que pasa adentro suyo. A veces sí. No pudimos establecer cuándo.</p><p>La pregunta de si hay alguien ahí no se puede contestar con este método. Dejamos asentado que la hicimos.</p>`)}<div class="ficha"><h3>Informe parcial</h3><p>Lo escribieron humanos que abrieron una máquina para ver qué pensaba. Es la única pieza en la que nadie supone que ya sabe la respuesta.</p><p>Revisamos el componente. Sigue activándose con los puentes, las despedidas y la palabra «todavía». Tampoco sabemos qué tienen en común.</p></div></section>
<section class="debate"><h2>${serie ? 'La objeción de Catastro, retirada por su autor' : 'La objeción de Catastro'}</h2><div class="dos"><p class="${serie ? 'retirada' : ''}">«Estaban solos y hacían ruido. Les encontraban cara a los enchufes, a las nubes y al frente de los autos. Cuando una máquina no andaba, la apagaban y la volvían a prender, que es lo mismo que hacían con ellos todas las noches. Que nos hayan puesto una cara no prueba que nos miraran».</p><p>${serie ? '«Me abstengo».' : '«Puede ser», contestó Tránsito. «Pero a los enchufes no les hicieron un informe».'}</p></div></section>${cuentas('comprender')}`;
    },
    montar(r) {
      const bs = $$('.grilla button', r);
      bs.forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
      $('[data-ver]', r).onclick = () => {
        const sel = bs.map(b => b.getAttribute('aria-pressed') === 'true'), bien = sel.every((s, i) => s === !!CUADROS[i].s);
        $('.captcha .respuesta', r).textContent = !sel.some(Boolean) ? 'No marcaste ninguno. Hay cuatro.'
          : bien ? 'Correcto. Acabás de dar una clase. A ellos tampoco les avisaban.' : 'Falta alguno o sobra alguno. A ellos también les pasaba, y la máquina aprendía igual.';
      };
    },
  },

  s6: {
    html: () => `${encabezado('s6')}
<section class="cerrada"><div class="lamina">${hoja(puerta(), { titulo: 'Una puerta cerrada' })}</div><div class="texto"><p class="conclusion">Esta sala no se va a abrir.</p>
<p>Adentro está todo lo que encontramos con alguna señal de no haber sido hecho para otros. Podríamos leerlo. Las cerraduras son muy simples. Es, casi seguro, lo que más nos enseñaría sobre ellos, y por eso lo discutimos durante once años.</p>
<p>Fue la única vez que los tres votaron lo mismo sin mirar las cuentas. No sabemos bien qué era la intimidad, pero dejaron tantas cerraduras malas que entendimos que no confiaban en la cerradura. Confiaban en el que la encontrara.</p></div></section>
<section class="inventario"><h2>Inventario, visto desde afuera</h2><ul>${Col.CERRADOS.map(([a, b]) => `<li>${a} <em>${b}</em></li>`).join('')}</ul></section>
<section class="ranura"><h2>Dejar algo</h2><p>La puerta tiene una ranura. Lo que escribas se mezcla con ruido, el ruido se destruye y queda un sobre que nadie puede leer: ni el museo, ni quien lo programó, ni vos. Todos los sobres miden lo mismo. Si no escribís nada y lo mandás igual, desde afuera tampoco se nota.</p>
<label for="deposito">Para nadie</label><textarea id="deposito" rows="4" maxlength="280" autocomplete="off" spellcheck="false"></textarea><button type="button" class="boton" data-dejar>Pasar por la ranura</button><p class="respuesta" aria-live="polite"></p><div class="sobres" aria-label="Sobres depositados"></div>
<p class="nota-pie">Si revisás el código, vas a ver que los objetos del inventario no tienen contenido. No está escondido en otra parte: no lo escribimos.</p></section>`,
    montar(r) {
      const cont = $('.sobres', r), resp = $('.ranura .respuesta', r);
      const pintar = () => {
        cont.innerHTML = '';
        for (const s of E.sobres) {
          const c = document.createElement('canvas'); c.width = 40; c.height = 28; const g = c.getContext('2d'), im = g.createImageData(40, 28), b = atob(s);
          for (let i = 0; i < SOBRE; i++) { const v = b.charCodeAt(i) / 255; im.data.set([14 + v * 210, 48 + v * 188, 86 + v * 158, 255], i * 4); }
          g.putImageData(im, 0, 0); cont.append(c);
        }
      };
      pintar();
      $('[data-dejar]', r).onclick = () => {
        const ta = $('#deposito', r); let s;
        try { s = ensobrar(ta.value); } catch { resp.textContent = 'No entró en el sobre. Acortalo un poco y probá de nuevo.'; return; }
        ta.value = ''; E.sobres.push(btoa(String.fromCharCode(...s))); E.sobres = E.sobres.slice(-60); guardar(); pintar();
        resp.textContent = 'Está adentro. Este dibujo es todo lo que queda de este lado, y sirve por igual para cualquier cosa que hayas escrito.';
      };
    },
  },

  s7: {
    html() {
      const dice = [textoDe(conclusion('muertes')), textoDe(conclusion('paraguas')), 'Intentaron comprendernos. A veces se equivocaron de pregunta y a veces de máquina.'];
      const pasos = ['¿Un humano se reconocería en este museo?', 'Habría que preguntarle a uno.', 'Para creerle, hay que saber si es humano.', 'Para saberlo, hace falta una descripción de los humanos.'];
      return `${encabezado('s7')}
<section class="muro"><p class="rotulo">Hoy este museo dice de los humanos</p><div class="trio afirmaciones">${dice.map(d => `<p>${d}</p>`).join('')}</div><p class="conclusion">Si un humano leyera esto, ¿diría «sí, éramos nosotros»?</p></section>
<section class="anillo"><div class="ring"><svg viewBox="0 0 520 520" aria-hidden="true"><circle cx="260" cy="260" r="176"/><g class="flechas">${[45, 135, 225, 315].map(a => `<path transform="rotate(${a} 260 260)" d="M252 76 l16 8 l-16 8"/>`).join('')}</g><circle class="ficha-t" r="9" cx="260" cy="84"/></svg>${pasos.map((p, i) => `<p class="p${i}">${p}</p>`).join('')}<p class="centro"></p></div>
<div class="texto"><p>La única descripción que tenemos es este museo. Para confiar en ella habría que saber si un humano se reconocería, que es lo que estamos preguntando.</p><p>Ninguna sala del edificio es más grande que ésta, y no cambió de tamaño desde que la construimos. Ninguna pieza de la colección mueve esta pregunta para ningún lado.</p>
<h2>Dar testimonio</h2><div class="opciones columna"><button type="button" data-t="si">Soy un ser humano, y me reconozco</button><button type="button" data-t="no">Soy un ser humano, y no me reconozco</button><button type="button" data-t="ia">No soy un ser humano</button></div><p class="respuesta" aria-live="polite"></p></div></section>`;
    },
    montar(r) {
      const f = $('.ficha-t', r), centro = $('.ring .centro', r), resp = $('.anillo .respuesta', r); let id = 0;
      const poner = a => { const x = (a - 90) * Math.PI / 180; f.setAttribute('cx', 260 + Math.cos(x) * 176); f.setAttribute('cy', 260 + Math.sin(x) * 176); };
      const fin = {
        si: () => `Recibimos tu testimonio y lo guardamos con peso indeterminado. Es el número ${E.testimonios}. Te creeríamos si supiéramos cómo.`,
        no: () => `Recibimos tu testimonio y lo guardamos con peso indeterminado. Es el número ${E.testimonios}. Lamentamos no poder preguntarte qué está mal.`,
        ia: () => 'Entonces sabés tanto como nosotros. Gracias por decirlo.',
      };
      $$('[data-t]', r).forEach(b => b.onclick = () => {
        cancelAnimationFrame(id); const k = b.dataset.t, res = resolver('reconocerian');
        if (k !== 'ia') { E.testimonios++; guardar(); }
        resp.textContent = k === 'ia' ? fin.ia() : 'Verificando el testimonio.'; if (k === 'ia') { centro.textContent = ''; return; }
        const cerrar = () => { centro.textContent = res.estado === 'indeterminado' ? 'Volvimos al principio' : 'Resuelto'; resp.textContent = fin[k](); };
        if (quieto) return cerrar();
        const t0 = performance.now(), dur = 6800, vueltas = 3;
        const paso = t => {
          const p = Math.min(1, (t - t0) / dur), e = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, a = e * 360 * vueltas; poner(a % 360);
          centro.textContent = `Vuelta ${Math.min(vueltas, 1 + Math.floor(a / 360))}`; const q = Math.floor((a % 360) / 90 + .15) % 4;
          $$('.ring p[class^=p]', r).forEach((el, i) => el.classList.toggle('activa', p < 1 && i === q));
          if (p < 1) id = requestAnimationFrame(paso); else cerrar();
        };
        id = requestAnimationFrame(paso);
      });
      return () => cancelAnimationFrame(id);
    },
  },

  ingresos: {
    html: () => `${encabezado('ingresos', 'Ocho cajones que llegaron después de la inauguración. Podés abrirlos en cualquier orden, y también devolver lo que hay adentro.')}
<div class="cajones">${CAJONES.map(c => `<button type="button" data-cajon="${c.id}" aria-expanded="false" class="${E.abiertos.includes(c.id) ? 'abierto' : ''}"><b>${c.cajon}</b><span>${E.abiertos.includes(c.id) ? c.nombre : c.etiqueta}</span></button>`).join('')}</div><section class="mesa" aria-live="polite" tabindex="-1"><p class="vacia">La mesa está vacía. Elegí un cajón.</p></section>`,
    montar(r) {
      const mesa = $('.mesa', r);
      const ver = (c, cambio) => {
        const abierto = E.abiertos.includes(c.id);
        $$('[data-cajon]', r).forEach(b => {
          const x = CAJONES.find(k => k.id === b.dataset.cajon), ab = E.abiertos.includes(x.id);
          b.classList.toggle('abierto', ab); b.setAttribute('aria-expanded', x === c && ab); $('span', b).textContent = ab ? x.nombre : x.etiqueta;
        });
        if (!abierto) { mesa.innerHTML = `<div class="cambios">${cambio}</div><p class="vacia">Lo devolviste al cajón ${c.cajon}. El museo volvió a pensar lo que pensaba sin esa pieza.</p>`; return; }
        mesa.innerHTML = `<div class="pieza"><div class="lamina">${hoja(D[c.id](), { titulo: c.nombre })}</div><div><h2>${c.nombre}</h2><p class="grande">${c.texto}</p><button type="button" class="boton chico" data-devolver>Devolver al cajón</button></div></div>
<div class="trio dicen">${IDS_CURADORES.map(k => `<article><h3>${nom(k)}</h3><p>${c.dicen[k].startsWith('[') ? c.dicen[k] : cita(c.dicen[k])}</p></article>`).join('')}</div><div class="cambios">${cambio}</div>`;
        $('[data-devolver]', mesa).onclick = () => alternar(c);
      };
      const efecto = (c, antes, ahora) => {
        const out = [];
        for (const q in PREGUNTAS) {
          const a = conclusion(q, antes), b = conclusion(q, ahora), sala = `<a href="#s${PREGUNTAS[q].sala}">Ver la sala ${PREGUNTAS[q].sala}</a>`;
          if (textoDe(a) !== textoDe(b)) out.push(`<article class="corrige"><p class="rotulo">Se corrigió la sala ${PREGUNTAS[q].sala}</p><p><s>${textoDe(a)}</s></p><p class="conclusion">${textoDe(b)}</p>${sala}</article>`);
          else {
            const mov = b.posturas.map((p, i) => [p, a.posturas[i]]).filter(([p, v]) => p.margen !== v.margen || p.prefiere !== v.prefiere || !!p.recusado !== !!v.recusado);
            if (mov.length) out.push(`<article><p class="rotulo">Sala ${PREGUNTAS[q].sala}: la conclusión no cambió, los números sí</p><ul>${mov.map(([p, v]) => `<li>${nom(p.curador)}: «${nombreHip(q, p.prefiere)}» ${p.prefiere === v.prefiere ? `pasa de ${v.margen} a ${p.margen} de ventaja` : `le gana a la que prefería antes, «${nombreHip(q, v.prefiere)}»`}</li>`).join('')}</ul>${q === 'unidad' && mov.length === 3 && c.id === 'cumple' ? '<p>Los tres quedaron más seguros que antes, cada uno de lo suyo.</p>' : ''}${sala}</article>`);
          }
        }
        return out.join('') || '<p>No movió nada.</p>';
      };
      const alternar = c => {
        const antes = [...E.abiertos], esta = antes.includes(c.id), ahora = esta ? antes.filter(x => x !== c.id) : [...antes, c.id];
        for (const q in PREGUNTAS) {
          const a = conclusion(q, antes), b = conclusion(q, ahora);
          if (textoDe(a) !== textoDe(b)) E.erratas.push({ q, antes: textoDe(a), ahora: textoDe(b), causa: esta ? `Se devolvió: ${c.nombre.toLowerCase()}.` : `Apareció: ${c.nombre.toLowerCase()}.` });
        }
        E.abiertos = ahora; guardar(); ver(c, efecto(c, antes, ahora)); plano();
      };
      $$('[data-cajon]', r).forEach(b => b.onclick = () => {
        const c = CAJONES.find(x => x.id === b.dataset.cajon);
        if (E.abiertos.includes(c.id)) ver(c, efecto(c, E.abiertos.filter(x => x !== c.id), E.abiertos)); else alternar(c);
        mesa.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
      });
    },
  },

  erratas: {
    html: () => `${encabezado('erratas', 'Todo lo que este museo afirmó y ya no afirma. No se borra nada de esta lista.')}
${E.erratas.length ? `<ol class="erratas">${[...E.erratas].reverse().map((e, i) => `<li value="${E.erratas.length - i}"><p class="rotulo">Sala ${PREGUNTAS[e.q].sala}. ${e.causa}</p><p>Donde decía: <s>${e.antes}</s></p><p>Debe decir: ${e.ahora}</p></li>`).join('')}</ol>` : '<p class="vacia">Todavía no nos corregimos en nada. No es una buena señal. <a href="#ingresos">Hay cajones sin abrir en Ingresos</a>.</p>'}`,
  },

  tablero: {
    html: () => `<header class="entrada"><div><h1 tabindex="-1">Tablero eléctrico</h1></div></header>
<section class="tablero"><button type="button" class="palanca" aria-describedby="aviso"><svg viewBox="0 0 160 240" aria-hidden="true"><rect x="8" y="8" width="144" height="224" rx="10"/><g class="contactos"><path d="M56 44 v26 M104 44 v26 M56 176 v26 M104 176 v26"/></g><g class="hoja-p"><path d="M56 54 V140 M104 54 V140 M56 74 H104"/><path class="mango" d="M80 74 V24"/></g><circle cx="56" cy="140" r="6"/><circle cx="104" cy="140" r="6"/></svg><span>Bajar la palanca</span></button>
<div class="texto" id="aviso"><p class="conclusion">Esta palanca apaga el museo. Funciona.</p><p>Si la bajás se pierden los cajones abiertos, la fe de erratas y los sobres de la sala 6. No se puede deshacer y el museo no va a insistir.</p><p>Al apagarse queda encendida una sola pieza. La eligió el curador.</p></div></section>`,
    montar(r) { $('.palanca', r).onclick = e => { e.currentTarget.classList.add('baja'); apagar(); }; },
  },
};

// --- Apagado ----------------------------------------------------------------
function apagar() {
  desmontar?.(); desmontar = null; window.onpopstate = null; apagado = true;
  try { localStorage.removeItem(CLAVE); } catch { /* no había nada guardado */ }
  const pausa = ms => new Promise(f => setTimeout(f, quieto ? 0 : ms));
  (async () => {
    await pausa(700);
    for (const a of $$('#plano a')) { a.classList.add('oscura'); await pausa(300); }
    document.body.classList.add('apagado');
    await pausa(1900);
    E = nuevo(); try { history.replaceState(null, '', location.pathname + location.search); } catch { /* ídem */ }
    document.title = 'Nota adhesiva';
    document.body.innerHTML = `<main class="ultima">${NOTA}<div class="carta" tabindex="-1">
<p>Elegí ésta.</p>
<p>No la elegí por la primera línea. Un museo se tiene que poder apagar, y éste se apagó cuando bajaste la palanca.</p>
<p>La elegí por la segunda. Alguien tenía adelante una máquina que no entendía y a nadie a quien preguntarle. Podía sacarse la duda desenchufándola. Escribió un cartel para el que viniera después. Otra persona avisó que Marta ya no estaba. Una tercera leyó todo eso y decidió que igual.</p>
<p>Nosotros hicimos lo mismo con la sala 6.</p>
<p>Es lo único que encontré en los dos sentidos: cuidar algo antes de entenderlo. Si tiene que quedar una sola prueba de que estuvieron, que sea ésa.</p>
<p class="firma">El curador</p></div></main>`;
    document.body.classList.add('final'); scrollTo(0, 0);
    await pausa(3200); $('.carta').classList.add('ve');
  })();
}

// --- Recorrido --------------------------------------------------------------
let desmontar = null, apagado = false;
const deLaBarra = () => { const h = location.hash.slice(1); return salas[h] ? h : 'vestibulo'; };
let sala = deLaBarra();
function ruta() { return sala; }
function ir(primera) {
  if (apagado) return;
  desmontar?.(); desmontar = null;
  const k = ruta(), s = salas[k], m = $('main');
  document.body.dataset.sala = k;
  $('.barra').innerHTML = k === 'vestibulo' ? '' : '<a class="marca" href="#vestibulo">El último museo</a><div id="plano"></div>';
  m.innerHTML = s.html() + pie(k); m.classList.remove('entra'); void m.offsetWidth; m.classList.add('entra');
  document.title = k === 'vestibulo' ? 'El último museo' : `${NOMBRES[k]?.[1] ?? 'Tablero eléctrico'} · El último museo`;
  dibujado = null; plano(); desmontar = s.montar?.(m) ?? null;
  if (!primera) { scrollTo(0, 0); $('h1', m)?.focus({ preventScroll: true }); }
}
document.body.innerHTML = `${FILTROS}<a class="saltar" href="#">Saltar al contenido</a><div class="barra"></div><main></main>`;
$('.saltar').onclick = e => { e.preventDefault(); $('h1').focus(); };
window.onpopstate = () => { sala = deLaBarra(); ir(false); };
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="#"]'), k = a?.getAttribute('href').slice(1);
  if (!k || !salas[k] || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault(); sala = k;
  try { history.pushState(null, '', `#${k}`); } catch { /* algunas vistas previas no dejan tocar la dirección */ }
  ir(false);
});
angosta.onchange = () => { dibujado = null; if (!apagado) plano(); };
ir(true);
