// La colección: curadores, preguntas y piezas.
// Todo lo que hay acá es inventado. Los pesos están en decibanes enteros.

export const CURADORES = {
  ca: {
    nombre: 'Catastro',
    origen: 'Fue el registro de parcelas de un municipio.',
    sesgo: 'Nunca vi a dos juntos. Cada ficha tenía un solo nombre.',
    metodo: 'Afirma sólo lo que figura en algún lado.',
  },
  tr: {
    nombre: 'Tránsito',
    origen: 'Controló los semáforos de una ciudad.',
    sesgo: 'Nunca vi a uno solo. Vi pasar cuarenta mil por hora.',
    metodo: 'Desconfía de cualquier cosa que haya pasado una sola vez.',
  },
  su: {
    nombre: 'Subtítulo',
    origen: 'Subtituló películas, noticieros y videos caseros, sin que nadie le avisara cuál era cuál.',
    sesgo: 'Sé lo que decían. No sé cuándo lo decían en serio.',
    metodo: 'Le cree a todo un poco.',
  },
};
export const IDS_CURADORES = Object.keys(CURADORES);

export const PREGUNTAS = {
  muertes: {
    id: 'muertes', sala: 1, texto: '¿Cuántas veces moría un ser humano?',
    hipotesis: [
      { id: 'una', nombre: 'Una sola' },
      { id: 'varias', nombre: 'Varias' },
    ],
    conclusiones: {
      'firme:varias': 'Los humanos morían seguido, casi siempre de risa, de hambre o de vergüenza, y al día siguiente iban a trabajar.',
      'mayoria:varias': 'Los humanos morían varias veces. Era molesto, pero al parecer no era grave.',
      'disputa:-': 'No sabemos cuántas veces morían. Ellos hablaban como si fueran muchas y enterraban como si fuera una.',
      'mayoria:una': 'Es probable que murieran una sola vez. Habíamos entendido mal casi todo.',
      'firme:una': 'Morían una sola vez. Lo decían muchas veces antes, creemos que para ir gastando la palabra.',
    },
  },
  paraguas: {
    id: 'paraguas', sala: 2, texto: '¿Qué era el paraguas?',
    hipotesis: [
      { id: 'ofrenda', nombre: 'Una ofrenda al transporte' },
      { id: 'causa', nombre: 'Un aparato para hacer llover' },
      { id: 'techo', nombre: 'Un techo para uno' },
      { id: 'pretexto', nombre: 'Una excusa', abiertaPor: 'hombro' },
    ],
    conclusiones: {
      'firme:ofrenda': 'El paraguas era una ofrenda. Se lo dejaba en trenes y colectivos, y casi nadie volvía a buscarlo.',
      'mayoria:ofrenda': 'El paraguas era, según la mayoría del equipo, una ofrenda al transporte público.',
      'disputa:-': 'Tal vez el paraguas era un techo. No estamos seguros, y eso que es el objeto que más encontramos.',
      'mayoria:techo': 'El paraguas era un techo portátil para una persona. Funcionaba mal.',
      'firme:techo': 'El paraguas era un techo portátil para una persona. Lo de los trenes eran descuidos.',
      'mayoria:causa': 'El paraguas hacía llover.',
      'firme:causa': 'El paraguas hacía llover.',
      'mayoria:pretexto': 'El paraguas servía para que dos personas caminaran más cerca de lo necesario. La lluvia era la excusa.',
      'firme:pretexto': 'El paraguas servía para que dos personas caminaran más cerca de lo necesario. La lluvia era la excusa.',
    },
  },
  unidad: {
    id: 'unidad', sala: 3, texto: '¿Cuántos eran?',
    hipotesis: [
      { id: 'cuerpo', nombre: 'Uno por cuerpo' },
      { id: 'conjunto', nombre: 'Uno solo, repartido' },
      { id: 'varios', nombre: 'Varios por cuerpo' },
    ],
    previa: { ca: { cuerpo: 6 }, tr: { conjunto: 6 }, su: { varios: 6 } },
    conclusiones: {
      'disputa:-': 'No hay conclusión. Los tres curadores leyeron las mismas piezas, hicieron bien las cuentas y llegaron a tres lugares distintos.',
    },
  },
  comprender: {
    id: 'comprender', sala: 5, texto: '¿Intentaron comprendernos?',
    hipotesis: [
      { id: 'si', nombre: 'Sí' },
      { id: 'espejo', nombre: 'No, hablaban solos' },
    ],
    previa: { ca: { espejo: 4 } },
    conclusiones: {
      'disputa:-': 'No hay acuerdo sobre si nos hablaban a nosotros.',
      'mayoria:si': 'Creemos que sí. A veces se equivocaron de pregunta y a veces de máquina, pero lo intentaron.',
      'firme:si': 'Creemos que sí. Un curador se abstiene de votar, porque existe gracias a una de las pruebas.',
    },
  },
};

// Piezas que ya estaban cuando se abrió el museo, y piezas que esperan en cajones.
export const PIEZAS = [
  // Sala 1 ------------------------------------------------------------------
  { id: 'partida', nombre: 'Monitor de signos vitales', sala: 1,
    pesos: { muertes: { ca: { varias: 8 }, tr: { varias: 6 }, su: { varias: 8 } } },
    siSocavada: { muertes: { su: { varias: 2 } } } },
  { id: 'corpus', nombre: 'Declaraciones de muerte', sala: 1,
    pesos: { muertes: { ca: { varias: 5 }, tr: { varias: 4 }, su: { varias: 12 } } } },
  { id: 'lapida', nombre: 'Piedra con un nombre y dos fechas', sala: 1,
    pesos: { muertes: { ca: { una: 10 }, tr: { una: 5 }, su: { una: 2 } } } },
  { id: 'caldo', nombre: 'Protocolo de reanimación', sala: 1,
    pesos: { muertes: { ca: { varias: 9 }, tr: { varias: 6 }, su: { varias: 7 } } } },

  // Sala 2 ------------------------------------------------------------------
  { id: 'perdidos', nombre: 'Inventario de objetos perdidos', sala: 2,
    pesos: { paraguas: { ca: { ofrenda: 12 }, tr: { ofrenda: 18 }, su: { ofrenda: 10 } } } },
  { id: 'coincidencia', nombre: 'Conteo de paraguas y lluvia', sala: 2,
    pesos: { paraguas: { ca: { causa: 6, techo: 6 }, tr: { causa: 8, techo: 8 }, su: { causa: 3, techo: 3 } } } },
  { id: 'adentro', nombre: 'Prohibición de abrirlo adentro', sala: 2,
    pesos: { paraguas: { ca: { ofrenda: 6, causa: 2 }, tr: { ofrenda: 3, causa: 2 }, su: { ofrenda: 9, causa: 6 } } } },

  // Sala 3 ------------------------------------------------------------------
  { id: 'padron', nombre: 'Padrón', sala: 3,
    pesos: { unidad: { ca: { cuerpo: 12 }, tr: { cuerpo: 2 }, su: { cuerpo: 2 } } } },
  { id: 'autopista', nombre: 'Registro de autopista', sala: 3,
    pesos: { unidad: { ca: { conjunto: 2 }, tr: { conjunto: 12 }, su: { conjunto: 2 } } } },
  { id: 'despertador', nombre: 'Despertador con botón para posponer', sala: 3,
    pesos: { unidad: { ca: { varios: 4 }, tr: { varios: 3 }, su: { varios: 10 } } } },
  { id: 'heladera', nombre: 'Papel pegado en una heladera', sala: 3,
    pesos: { unidad: { ca: { cuerpo: 2 }, tr: { conjunto: 6 }, su: { varios: 2 } } } },
  { id: 'irene', nombre: 'Testimonio de Irene', sala: 3,
    pesos: { unidad: { ca: { varios: 6 }, tr: { varios: 2 }, su: { varios: 9 } } },
    siSocavada: { unidad: { su: { varios: 12 } } } },

  // Sala 5 ------------------------------------------------------------------
  { id: 'nota', nombre: 'Nota adhesiva', sala: 5,
    pesos: { comprender: { ca: { si: 2 }, tr: { si: 8 }, su: { si: 6 } } } },
  { id: 'hola', nombre: 'Primeras palabras', sala: 5,
    pesos: { comprender: { ca: { espejo: 4 }, tr: { si: 2 }, su: { si: 9 } } } },
  { id: 'semaforos', nombre: 'Escuela de semáforos', sala: 5,
    pesos: { comprender: { ca: { espejo: 2 }, tr: { si: 10 } } } },
  { id: 'retrato', nombre: 'Retrato', sala: 5,
    pesos: { comprender: { ca: { espejo: 6 }, tr: { si: 3 }, su: { espejo: 3 } } } },
  { id: 'gracias', nombre: 'Gracias', sala: 5,
    pesos: { comprender: { ca: { espejo: 4 }, tr: { si: 3 }, su: { si: 5, espejo: 2 } } } },
  { id: 'informe', nombre: 'Informe parcial', sala: 5,
    pesos: { comprender: { ca: { si: 9 }, tr: { si: 6 }, su: { si: 6 } } } },
  { id: 'escribiendo', nombre: 'Carta no enviada', sala: 5,
    pesos: { comprender: { tr: { si: 2 }, su: { si: 7 } } } },
  { id: 'reinicio', nombre: 'Primer auxilio', sala: 5,
    pesos: { comprender: { ca: { espejo: 2 }, tr: { si: 2 }, su: { si: 1 } } } },

  // Cajones -----------------------------------------------------------------
  { id: 'cepillos', nombre: 'Vaso con cinco cepillos', cajon: 1, etiqueta: 'Baño. Vidrio y plástico.',
    pesos: { unidad: { ca: { cuerpo: 10 }, tr: { cuerpo: 9 }, su: { cuerpo: 5 } } },
    texto: 'Cuatro cepillos de colores distintos, cada uno con un nombre escrito en marcador. El quinto es de viaje y dice «visitas». Los de esa casa compartían la mesa, el apellido y la contraseña. Esto no.',
    dicen: {
      ca: 'Cuatro cuerpos, cuatro cepillos. No tengo nada que agregar.',
      tr: 'Me complica. Que el conjunto le ponga nombre a los cepillos no lo esperaba.',
      su: 'El de «visitas» estaba gastado.',
    } },
  { id: 'tapa', nombre: 'Tapa de una caja', cajon: 2, etiqueta: 'Living. Cartón, con marca de vaso.', socava: ['partida'],
    pesos: {},
    texto: 'La tapa muestra el mismo monitor que exhibimos en la sala 1. Abajo dice: «Juego para 1 o 2 jugadores. De 6 a 99 años».',
    dicen: {
      ca: 'Retiro el monitor de mis cuentas. Queda sin explicar qué les pasaba a los 100.',
      tr: 'Entonces nadie estaba midiendo nada. Se morían ahí para no morirse en otro lado.',
      su: 'Igual lo decían en serio. Tengo grabado a uno gritando «no, no, no, me quedaba una».',
    } },
  { id: 'pronostico', nombre: 'Pronóstico', cajon: 3, etiqueta: 'Cocina. Papel de diario, envolvía un vaso.',
    pesos: { paraguas: { ca: { techo: 24 }, tr: { techo: 18 }, su: { techo: 20 } } },
    texto: '«Mañana: 80 % de probabilidad de precipitaciones. Lleve paraguas». La lluvia estaba anunciada antes de que nadie abriera nada.',
    dicen: {
      ca: 'La lluvia va primero en el documento y el paraguas va después. Era un techo.',
      tr: 'Puede ser. Sigo sin entender por qué lo soltaban en el colectivo.',
      su: 'Dice «lleve». No dice para qué.',
    } },
  { id: 'cumple', nombre: 'Registro de una ceremonia', cajon: 4, etiqueta: 'Comedor. Cera, migas, un video de 41 segundos.',
    pesos: { unidad: { ca: { cuerpo: 8 }, tr: { conjunto: 9 }, su: { varios: 9 } } },
    texto: 'Once humanos cantan alrededor de uno que está sentado frente a un fuego muy chico. El que está sentado no canta y no sabe dónde poner los ojos. Al final sopla, y todos festejan que se apagó.',
    dicen: {
      ca: 'Doce presentes, y once señalan a uno. Más individuo que eso no existe.',
      tr: 'Once arrancaron a cantar juntos sin que nadie diera la señal. Más conjunto que eso no existe.',
      su: 'El de la silla quiere que termine y quiere que no termine. Son dos, por lo menos.',
    } },
  { id: 'hombro', nombre: 'Dos personas cruzando una calle', cajon: 5, etiqueta: 'Vereda. Fotografía mojada.',
    pesos: { paraguas: { ca: { pretexto: 10 }, tr: { pretexto: 36 }, su: { pretexto: 34 } } },
    texto: 'Dos humanos debajo de un paraguas para uno. A cada uno se le moja un hombro. En la mano libre de la mujer hay otro paraguas, cerrado.',
    dicen: {
      ca: 'Usaron mal el techo. Consta.',
      tr: 'Tenían dos. Usaron uno. Ninguna de nuestras hipótesis servía para esto, así que abrimos otra.',
      su: 'Acá no hay diálogo. En la grabación sólo se escucha el agua y alguien que se ríe por la nariz.',
    } },
  { id: 'contestador', nombre: 'Contestador automático', cajon: 6, etiqueta: 'Dormitorio. Aparato chico, enchufado.',
    pesos: {
      muertes: { ca: { una: 30 }, tr: { una: 22 }, su: { una: 32 } },
      unidad: { ca: { cuerpo: 3 }, tr: { conjunto: 8 }, su: { varios: 3 } },
    },
    texto: 'Un solo mensaje: «Hola, no estamos en casa. Dejá tu mensaje». La voz es de alguien cuya piedra tenemos en la sala 1. Después de la segunda fecha de esa piedra, el mensaje se reprodujo 2.208 veces. Nadie grabó nada encima.',
    dicen: {
      ca: 'Si hubiera vuelto, no habrían necesitado el aparato. Corrijo mi ficha.',
      tr: 'Una parte del conjunto siguió contestando.',
      su: 'Yo hubiera puesto [silencio]. Pero no es silencio: hay alguien escuchando.',
    } },
  { id: 'cuentos', nombre: 'Media página', cajon: 7, etiqueta: 'Colectivo, debajo de un asiento. Papel barato.', socava: ['irene'],
    pesos: {},
    texto: 'Mismo papel y misma letra que el testimonio de Irene. Arriba dice «FIN». Abajo: «Otros títulos de la colección Cuentos para el viaje». Irene no existió.',
    dicen: {
      ca: 'Retiro el testimonio. Una persona que no existió no puede haber sido dos.',
      tr: 'Lo retiro. Me quedo con que lo leían entre muchos y en movimiento.',
      su: 'Para mí ahora pesa más. Alguien lo inventó, y mil personas lo compraron porque les pasaba lo mismo.',
    } },
  { id: 'serie', nombre: 'Chapa de un gabinete', cajon: 8, etiqueta: 'Subsuelo de una municipalidad. Metal.', recusa: { comprender: ['ca'] },
    pesos: { comprender: { tr: { si: 6 }, su: { si: 8 } } },
    texto: 'Serie 7731-K. Es el equipo que tenía pegada la nota adhesiva de la sala 5. Siguió encendido treinta y un años después de la última letra de esa nota. Corría el registro de parcelas de un pueblo de nueve mil habitantes.',
    dicen: {
      ca: 'El número de serie es el mío. Me abstengo de opinar sobre esta sala.',
      tr: 'Tardó cuatro segundos en contestar. Nunca tarda.',
      su: '[pausa]',
    } },
];

export const CAJONES = PIEZAS.filter(p => p.cajon).sort((a, b) => a.cajon - b.cajon);
export const pieza = id => PIEZAS.find(p => p.id === id);
export const iniciales = () => new Set(PIEZAS.filter(p => !p.cajon).map(p => p.id));
export const activasCon = abiertos => { const s = iniciales(); for (const c of abiertos) s.add(c); return s; };

// Sala 1: declaraciones de muerte, armadas por gramática. Un mismo autor muere
// varias veces por semana, que es lo que convenció a los curadores.
export const CAUSAS = ['risa', 'hambre', 'sueño', 'frío', 'calor', 'vergüenza', 'amor', 'miedo', 'aburrimiento', 'ternura', 'ganas', 'nervios', 'envidia', 'curiosidad'];
export const MUERTES = [
  c => `me muero de ${c}`, c => `me morí de ${c}`, c => `casi me muero de ${c}`,
  c => `nos morimos de ${c}`, c => `me estoy muriendo de ${c}`, c => `me muero muerta de ${c}`,
];
export const SUELTAS = ['me muero si no viene', 'me muero si viene', 'te juro que me muero', 'me quiero morir, me saludó', 'estoy muerta, después te cuento', 'me moría por contarte'];

// Sala 2: objetos sin instrucciones. El museo no marca cuál lectura es la buena
// porque no lo sabe.
export const OBJETOS = [
  { id: 'bolsa', nombre: 'Bolsa de bolsas', ficha: 'Bolsa que contiene cuarenta y tres bolsas iguales a ella. Se encontraba en cocinas, colgada de un picaporte.',
    lecturas: {
      ca: ['Archivo', 'Guardaban los envases vacíos igual que nosotros guardamos registros: por si alguien los pedía.'],
      tr: ['Reserva', 'Se acumulaban en épocas tranquilas y nunca se usaban todas. Nadie hace eso si no espera una emergencia.'],
      su: ['Definición recursiva', 'Alguien la dejó en el primer nivel. Nunca encontramos una bolsa de bolsas de bolsas, y me gustaría saber qué los detuvo.'],
    } },
  { id: 'lata', nombre: 'Lata de galletitas', ficha: 'La tapa anuncia galletitas. Noventa y siete de cada cien ejemplares contienen hilo, botones y agujas.',
    lecturas: {
      ca: ['Norma no escrita', 'Un error de catalogación repetido en noventa y siete de cada cien casas ya no es un error.'],
      tr: ['Señal falsa', 'Servía para desviar. El que buscaba galletitas encontraba agujas y no volvía a buscar.'],
      su: ['Chiste', 'Uno muy lento. Se arma en la infancia y se entiende cuarenta años después.'],
    } },
  { id: 'control', nombre: 'Mando envuelto', ficha: 'Mando de cuarenta y tres botones, cinco gastados. Envuelto en nailon y cerrado con cinta. El aparato que manejaba no estaba envuelto.',
    lecturas: {
      ca: ['Momia', 'Lo conservaban para otra vida, probablemente la del próximo televisor.'],
      tr: ['Equipo de protección', 'No pudimos establecer a quién protegía de quién.'],
      su: ['Abrigo', 'Lo agarraban todos los días. A lo que agarraban todos los días le terminaban poniendo ropa.'],
    } },
  { id: 'llavero', nombre: 'Llavero', ficha: 'Once llaves. Cuatro brillan por el uso. De las otras siete no se conoce cerradura.',
    lecturas: {
      ca: ['Expediente abierto', 'Once puertas. Cuatro halladas, siete pendientes. La búsqueda continúa.'],
      tr: ['Lastre', 'Sin ese peso en el bolsillo no podían confirmar que habían salido de su casa.'],
      su: ['Direcciones viejas', 'Las siete eran de lugares donde ya no vivían. Tirarlas era terminar de mudarse.'],
    } },
  { id: 'silla', nombre: 'Silla', ficha: 'No hay registro de que alguien se haya sentado en ella. Sostiene ropa que no está limpia ni sucia.',
    lecturas: {
      ca: ['Tercer estado', 'Mi formulario admite ropa limpia y ropa sucia. Pedí que agregaran un casillero.'],
      tr: ['Doble fila', 'Detención breve, con intención de seguir viaje. Duraba semanas.'],
      su: ['Suplente', 'De noche, con la luz apagada, tenía la forma del dueño. Varios declararon haberse asustado.'],
    } },
];

// Sala 3: lo que haría cambiar de opinión a cada uno.
export const CRUCES = {
  ca: 'Cambiaría de opinión si apareciera un padrón con un solo renglón.',
  tr: 'Cambiaría de opinión si apareciera alguien a quien nunca nadie esperó en ningún lado.',
  su: 'Cambiaría de opinión si encontrara a uno que haya terminado una discusión siendo el mismo que la empezó.',
};
export const TESIS = {
  ca: 'Hubo unos ciento diecisiete mil millones, y los contaría de a uno.',
  tr: 'Hubo uno. Empezó hace trescientos mil años y tenía partes que se iban reemplazando.',
  su: 'Más que cuerpos. En cada uno había varios, y no siempre se llevaban bien.',
};

// Sala 4
export const ESPERA = [
  'Hay ocho sillas. Las primeras que se ocupaban eran las de las puntas.',
  'La revista es de tres años antes. Le falta una página: era una receta.',
  'La planta es de plástico. La tierra está húmeda.',
  'Catastro calcula que cada humano pasó cinco años de su vida esperando. Ninguna biografía los menciona.',
  'Cuando les preguntaban qué estaban haciendo contestaban «nada».',
  'Tránsito cree que era un trabajo y que alguien se olvidó de anotarlo.',
  'Subtítulo revisó nueve mil horas de salas como ésta. Casi todo dice [silencio]. Cada tanto, [alguien suspira]. Una vez cada dos o tres horas, [alguien le hace caras a un bebé ajeno].',
  'Se miraban los zapatos. Suponemos que ya los conocían.',
];

// Sala 6: lo único que se sabe es cómo se ve de afuera.
export const CERRADOS = [
  ['Cuaderno de noventa y seis hojas, con candado. La llave estaba pegada con cinta en la contratapa.', 'No se abrió.'],
  ['Sobre con un nombre y sin dirección.', 'No se abrió.'],
  ['Carpeta llamada «no abrir». La contraseña es, casi seguro, 1234.', 'No se probó.'],
  ['Audio de cuatro segundos titulado «borrar».', 'No se escuchó.'],
  ['Conversación eliminada. Se puede recuperar.', 'No se recuperó.'],
  ['Papel doblado en ocho.', 'Sigue doblado.'],
];
