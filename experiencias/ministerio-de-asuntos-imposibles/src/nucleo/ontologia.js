// Ontología administrativa: qué puede ser cada cosa a los efectos del trámite.
// Todos los dominios son finitos, y por eso el Ministerio puede revisar todos los casos
// posibles en vez de prometer que lo hará.

export const DOMINIOS = {
  materia: ['VINCULO', 'TIEMPO', 'IDENTIDAD', 'ARRAIGO', 'CONSTANCIA', 'RESPONSABILIDAD', 'ACCESO'],
  pretension: ['RESTITUIR', 'DISOLVER', 'RECONOCER', 'CERTIFICAR', 'REPROCHAR', 'ACCEDER'],
  solicitante: ['HUMANA', 'ANIMAL', 'INMUEBLE', 'DEPENDIENTE', 'ARTIFICIAL', 'PLURAL', 'TEMPORAL'],
  contraparte: ['NINGUNA', 'HUMANA', 'ANIMAL', 'INMUEBLE', 'DEPENDIENTE', 'ARTIFICIAL', 'PLURAL', 'TEMPORAL', 'MINISTERIO'],
  constancia: ['ACREDITADO', 'DESACREDITADO', 'LITIGIOSO', 'IGNOTO'],
  autorreferente: ['NO', 'SI'],
  perjuicio: ['SOLICITANTE', 'TERCERO', 'NINGUNO'],
  voluntad: ['NO_CONSULTADA', 'SE_OPONE', 'CONSIENTE'],
  antiguedad: ['NINGUNA', 'BREVE', 'LARGA'],
};
export const ATRIBUTOS = Object.keys(DOMINIOS);
export const CASUISTICA_TOTAL = ATRIBUTOS.reduce((n, a) => n * DOMINIOS[a].length, 1);

export const NOMBRE_ATRIBUTO = {
  materia: 'la materia', pretension: 'lo que se pide', solicitante: 'la naturaleza de quien solicita',
  contraparte: 'la naturaleza de la contraparte', constancia: 'el estado de constancia',
  autorreferente: 'la referencia a sí misma', perjuicio: 'quién sufre el perjuicio',
  voluntad: 'la voluntad de la contraparte', antiguedad: 'la antigüedad',
};

export const ETIQUETA = {
  VINCULO: 'Vínculos y dependencias', TIEMPO: 'Tiempo no transcurrido', IDENTIDAD: 'Identidad discontinua',
  ARRAIGO: 'Arraigo y permanencia', CONSTANCIA: 'Constancias negativas', RESPONSABILIDAD: 'Reproches y responsabilidades',
  ACCESO: 'Acceso a lo propio desconocido',
  RESTITUIR: 'Que se restituya', DISOLVER: 'Que se disuelva', RECONOCER: 'Que se reconozca',
  CERTIFICAR: 'Que se certifique', REPROCHAR: 'Que se reproche', ACCEDER: 'Que se dé acceso',
  HUMANA: 'Persona humana', ANIMAL: 'Animal', INMUEBLE: 'Inmueble', DEPENDIENTE: 'Sombra, reflejo, eco u otro dependiente',
  ARTIFICIAL: 'Entidad artificial', PLURAL: 'Más de una persona, o menos de dos', TEMPORAL: 'Versión de alguien en otra fecha',
  NINGUNA: 'Ninguna', MINISTERIO: 'El propio Ministerio',
  ACREDITADO: 'Acreditado', DESACREDITADO: 'Desacreditado', LITIGIOSO: 'Litigioso', IGNOTO: 'Ignoto',
  NO: 'No', SI: 'Sí', NINGUNO: 'Nadie', SOLICITANTE: 'Quien solicita', TERCERO: 'Un tercero',
  CONSIENTE: 'Consiente', SE_OPONE: 'Se opone', NO_CONSULTADA: 'No fue consultada',
  BREVE: 'Menos de siete años', LARGA: 'Siete años o más',
  CONCEDE: 'Se hace lugar', CONDICIONA: 'Se hace lugar con condiciones', DENIEGA: 'No se hace lugar', DECLINA: 'Se declina la competencia',
};
export const ETIQUETA_ANTIGUEDAD_NINGUNA = 'Ninguna, o empezó hoy';

export const EXPLICACION_CONSTANCIA = {
  ACREDITADO: 'hay prueba a favor y ninguna en contra',
  DESACREDITADO: 'hay prueba en contra y ninguna a favor',
  LITIGIOSO: 'hay prueba a favor y también en contra',
  IGNOTO: 'no hay prueba en ningún sentido',
};

export const TIPOS_PRUEBA = {
  DOCUMENTO: 'Documento', TESTIMONIO: 'Testimonio', RECUERDO: 'Recuerdo',
  AUSENCIA: 'Falta de prueba, ofrecida como prueba', COMPARECENCIA: 'Comparecencia de quien solicita',
};
export const SENTIDOS_PRUEBA = { AFIRMA: 'A favor', NIEGA: 'En contra', CALLA: 'No se pronuncia' };

// Dos tipos de prueba no se pronuncian aunque quien los ofrece crea que sí:
// la falta de prueba, y haber venido (doctrina «N.N.», 1970).
export function sentidoEfectivo(p) {
  return p.tipo === 'AUSENCIA' || p.tipo === 'COMPARECENCIA' ? 'CALLA' : p.sentido;
}

// Lógica de cuatro valores (Belnap, 1977): que algo conste y que conste lo contrario
// son dos hechos independientes. De ahí salen cuatro estados y no dos.
export function constanciaDe(pruebas) {
  const afirma = pruebas.some((p) => sentidoEfectivo(p) === 'AFIRMA');
  const niega = pruebas.some((p) => sentidoEfectivo(p) === 'NIEGA');
  if (afirma && niega) return 'LITIGIOSO';
  if (afirma) return 'ACREDITADO';
  if (niega) return 'DESACREDITADO';
  return 'IGNOTO';
}

export function hechosDe(s) {
  return {
    materia: s.materia, pretension: s.pretension, solicitante: s.solicitante.naturaleza,
    contraparte: s.contraparte ? s.contraparte.naturaleza : 'NINGUNA',
    constancia: constanciaDe(s.pruebas), autorreferente: s.autorreferente ? 'SI' : 'NO',
    perjuicio: s.perjuicio, voluntad: s.voluntad, antiguedad: s.antiguedad,
  };
}

export function* todosLosCasos() {
  const h = {};
  function* bajar(i) {
    if (i === ATRIBUTOS.length) { yield h; return; }
    for (const v of DOMINIOS[ATRIBUTOS[i]]) { h[ATRIBUTOS[i]] = v; yield* bajar(i + 1); }
  }
  yield* bajar(0);
}
