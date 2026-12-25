// Digesto del Ministerio. Cada artículo tiene texto para personas y, cuando decide algo,
// una regla para el motor. Las contradicciones que hay acá adentro no están rotuladas:
// el auditor las tiene que encontrar solo.
//
// regla.si        conjunción de condiciones sobre los hechos ({} = siempre)
// regla.cuestion  qué pregunta contesta; sólo se contradicen reglas de la misma cuestión
// remite          artículos sin los cuales éste no se entiende
// invoca          organismos que el artículo da por existentes

export const RANGOS = { 4: 'Ley Orgánica', 3: 'Ley', 2: 'Decreto', 1: 'Circular' };

export const NORMAS = [
  {
    id: 'L1', nombre: 'Ley 1', rango: 4, fecha: [1911, 8, 12], titulo: 'Orgánica del Ministerio de Asuntos Imposibles',
    articulos: [
      { n: 1, titulo: 'Cláusula pétrea', texto: 'El Ministerio no podrá rechazar, archivar ni demorar petición alguna fundándose en que lo pedido es imposible. La imposibilidad no es un defecto de la petición: es el título que habilita la competencia.' },
      { n: 2, titulo: 'Pérdida de competencia por acreditación', texto: 'Compete al Ministerio todo asunto cuya existencia no haya podido demostrarse, y sólo mientras no se demuestre. El asunto que resulte acreditado sin prueba en contrario deja de ser imposible y pasa a la Administración ordinaria, que sabrá qué hacer con él o no.',
        regla: { cuestion: 'jurisdiccion', si: { constancia: ['ACREDITADO'] }, sentido: 'DECLINA', razon: 'acreditacion' } },
      { n: 3, titulo: 'Estados de constancia', texto: 'De cada hecho puede constar que es, constar que no es, constar ambas cosas o no constar ninguna. Los cuatro estados son regulares. De una contradicción no se sigue cualquier cosa: se sigue un expediente.' },
      { n: 4, titulo: 'Capacidad', texto: 'Podrá peticionar quien peticione. La capacidad se acredita con el acto de ejercerla.' },
      { n: 5, titulo: 'Motivación', texto: 'Toda resolución dirá qué hechos tuvo por ciertos, en qué medida, y qué normas aplicó. La que no pueda explicarse a quien la recibe es nula, aunque sea justa.' },
      { n: 6, titulo: 'Silencio', texto: 'El silencio del Ministerio no significa nada.',
        regla: { cuestion: 'silencio', si: {}, sentido: 'SIN_SIGNIFICADO', razon: 'silencio' } },
      { n: 7, titulo: 'Derecho a recurrir', texto: 'Toda resolución podrá ser recurrida, incluso por quien obtuvo lo que pedía. Conseguir algo también es un agravio.',
        regla: { cuestion: 'recurso', si: {}, sentido: 'RECURRIBLE', razon: 'defensa' } },
      { n: 8, titulo: 'Intangibilidad del Libro', texto: 'Nada de lo asentado en el Libro de Actas podrá borrarse. Tener algo por no presentado no es haberlo borrado: es haber decidido no mirarlo.' },
      { n: 9, titulo: 'Excusación del Ministro', texto: 'El Ministro se excusará en todo asunto que pudiera ser suyo, aunque ignore si lo es. En tal caso resolverá la única dependencia a la que no se le conoce interés alguno.', invoca: ['OIP'],
        regla: { cuestion: 'competencia', si: { solicitante: ['ARTIFICIAL'] }, sentido: 'ASUME', organo: 'OIP', desplaza: true, razon: 'excusacion' } },
    ],
  },
  {
    id: 'D3', nombre: 'Decreto 3', rango: 2, fecha: [1912, 12, 24], titulo: 'Creación de la Oficina de Intervención Previa',
    articulos: [
      { n: 1, titulo: 'Objeto', ilegible: 5, texto: '[Cinco renglones ilegibles. El original se mojó en 1931 y se secó cerca de una estufa. De la copia carbónica se conservan tiras sueltas en poder de otras dependencias, que las usaron para otra cosa.]', invoca: ['OIP'] },
      { n: 2, titulo: 'Intervención', texto: 'Ningún expediente podrá resolverse sin haber permanecido en la Oficina hasta la mañana siguiente a su ingreso.', invoca: ['OIP'] },
      { n: 3, titulo: 'Personal', texto: 'La Oficina contará con un empleado, que cumplirá funciones de noche. No se admitirá que el turno quede vacante.', invoca: ['OIP'] },
      { n: 4, titulo: 'Gastos', texto: 'Los gastos que demande el presente se imputarán a las partidas «lámpara», «silla» y «yerba».' },
      { n: 5, titulo: 'Observaciones', texto: 'La Oficina no formulará observaciones.' },
    ],
  },
  {
    id: 'D12', nombre: 'Decreto 12', rango: 2, fecha: [1913, 3, 3], titulo: 'Organigrama y asignación de competencias',
    articulos: [
      { n: 1, titulo: 'Vínculos', texto: 'Los asuntos de vínculos corresponden a la Dirección de Vínculos y Dependencias.', invoca: ['DVD'], regla: { cuestion: 'competencia', si: { materia: ['VINCULO'] }, sentido: 'ASUME', organo: 'DVD', razon: 'materia' } },
      { n: 2, titulo: 'Tiempo', texto: 'Los días, las tardes y demás plazos no transcurridos corresponden a la Dirección del Tiempo No Transcurrido.', invoca: ['DTN'], regla: { cuestion: 'competencia', si: { materia: ['TIEMPO'] }, sentido: 'ASUME', organo: 'DTN', razon: 'materia' } },
      { n: 3, titulo: 'Identidad', texto: 'Las identidades corresponden al Registro de Identidades Discontinuas, de a una por vez.', invoca: ['RID'], regla: { cuestion: 'competencia', si: { materia: ['IDENTIDAD'] }, sentido: 'ASUME', organo: 'RID', razon: 'materia' } },
      { n: 4, titulo: 'Arraigo', texto: 'La permanencia corresponde a la Dirección de Arraigo, que no se ha mudado.', invoca: ['DAP'], regla: { cuestion: 'competencia', si: { materia: ['ARRAIGO'] }, sentido: 'ASUME', organo: 'DAP', razon: 'materia' } },
      { n: 5, titulo: 'Constancias', texto: 'Lo que no consta corresponde a la Escribanía de lo que No Consta.', invoca: ['ENC'], regla: { cuestion: 'competencia', si: { materia: ['CONSTANCIA'] }, sentido: 'ASUME', organo: 'ENC', razon: 'materia' } },
      { n: 6, titulo: 'Reproches', texto: 'Los reproches corresponden a la Fiscalía de Hechos Futuros.', invoca: ['FHF'], regla: { cuestion: 'competencia', si: { materia: ['RESPONSABILIDAD'] }, sentido: 'ASUME', organo: 'FHF', razon: 'materia' } },
      { n: 7, titulo: 'Acceso', texto: 'El acceso a lo propio corresponde al Archivo de lo Propio Desconocido.', invoca: ['APD'], regla: { cuestion: 'competencia', si: { materia: ['ACCESO'] }, sentido: 'ASUME', organo: 'APD', razon: 'materia' } },
      { n: 8, titulo: 'Límite de la Fiscalía', texto: 'La Fiscalía de Hechos Futuros no intervendrá en hechos que todavía no hayan ocurrido.', invoca: ['FHF'], regla: { cuestion: 'competencia', si: { materia: ['RESPONSABILIDAD'], contraparte: ['TEMPORAL'] }, sentido: 'DECLINA', organo: 'FHF', razon: 'prematuro' } },
      { n: 9, titulo: 'Límite del Tiempo', texto: 'La Dirección del Tiempo No Transcurrido entiende en fechas y no en quienes las habitan.', invoca: ['DTN'], regla: { cuestion: 'competencia', si: { materia: ['RESPONSABILIDAD'], contraparte: ['TEMPORAL'] }, sentido: 'DECLINA', organo: 'DTN', razon: 'personas' },
        nota: 'Nota del encuadernador, 1931: la tapa de este ejemplar se reforzó con una tira de copia carbónica del Decreto 3. Se lee «para que ningún» y sigue el pegamento.' },
    ],
  },
  {
    id: 'L14', nombre: 'Ley 14', rango: 3, fecha: [1926, 6, 21], titulo: 'Régimen de los Vínculos y Dependencias',
    articulos: [
      { n: 1, titulo: 'Definición', texto: 'Son dependientes las sombras, los reflejos, los ecos, los apodos y, en general, todo lo que se tiene sin haberlo pedido.' },
      { n: 2, titulo: 'Cese voluntario', texto: 'Ningún vínculo subsiste por la sola costumbre. Si el dependiente manifestó su voluntad de cesar, no se lo obligará a volver.',
        regla: { cuestion: 'fondo', si: { materia: ['VINCULO'], pretension: ['RESTITUIR'], contraparte: ['DEPENDIENTE'], voluntad: ['SE_OPONE'] }, sentido: 'DENIEGA', razon: 'voluntad ajena',
          dispone: 'No hacer lugar a la restitución forzosa. Haber seguido siempre a alguien no obliga a seguirlo una vez más.',
          medidas: [{ cod: 'SUPLENCIA', texto: 'Asignar a la parte solicitante un dependiente suplente, de uso diurno, hasta que el titular vuelva o deje de notarse la diferencia.' }, { cod: 'AUDIENCIA', texto: 'Fijar audiencia entre las partes, en un lugar con buena luz.' }] } },
      { n: 3, titulo: 'Preaviso', texto: 'Quien cese en un vínculo dará aviso. Si no consta que lo haya dado, se le preguntará antes de resolver por él.',
        regla: { cuestion: 'fondo', si: { materia: ['VINCULO'], pretension: ['RESTITUIR'], voluntad: ['NO_CONSULTADA'] }, sentido: 'CONDICIONA', razon: 'falta de consulta',
          dispone: 'Hacer lugar a la restitución {de:objeto}, sujeta a que la contraparte sea consultada y no diga que no.',
          medidas: [{ cod: 'CONSULTA', texto: 'Consultar a la contraparte por edicto, en voz normal y en el último lugar donde se la vio.' }] } },
      { n: 4, titulo: 'Regreso', texto: 'Quien quiera volver, vuelve. No se le pedirán explicaciones ni se las aceptarán.',
        regla: { cuestion: 'fondo', si: { materia: ['VINCULO'], pretension: ['RESTITUIR'], voluntad: ['CONSIENTE'] }, sentido: 'CONCEDE', razon: 'voluntad concurrente',
          dispone: 'Hacer lugar a la restitución {de:objeto}, sin pedir explicaciones a ninguna de las partes.', medidas: [] } },
      { n: 5, titulo: 'Reconocimiento', texto: 'Se reconocerá todo vínculo que al menos una de las partes sostenga.',
        regla: { cuestion: 'fondo', si: { materia: ['VINCULO'], pretension: ['RECONOCER'] }, sentido: 'CONCEDE', razon: 'sostén unilateral',
          dispone: 'Reconocer {objeto}, que subsistirá mientras alguien lo sostenga.', medidas: [{ cod: 'INSCRIPCION', texto: 'Inscribir el vínculo en el registro correspondiente, a lápiz.' }] } },
      { n: 6, titulo: 'Voluntad del inmueble', texto: 'El inmueble que manifieste incompatibilidad con su titular será oído, y su voluntad bastará para disolver el vínculo.',
        regla: { cuestion: 'fondo', si: { materia: ['VINCULO'], pretension: ['DISOLVER'], solicitante: ['INMUEBLE'] }, sentido: 'CONCEDE', razon: 'voluntad propia',
          dispone: 'Tener por disuelto el vínculo del inmueble con su titular.', medidas: [{ cod: 'TITULAR', texto: 'Autorizar al inmueble a entrevistar postulantes. Las entrevistas se harán en la cocina.' }] } },
      { n: 7, titulo: 'Terceros', texto: 'Ningún vínculo se disolverá en perjuicio de un tercero que no haya sido oído.',
        regla: { cuestion: 'fondo', si: { materia: ['VINCULO'], pretension: ['DISOLVER'], perjuicio: ['TERCERO'] }, sentido: 'DENIEGA', razon: 'tercero no oído',
          dispone: 'No hacer lugar a la disolución mientras el tercero perjudicado no haya sido oído.', medidas: [{ cod: 'VISTA_TERCERO', texto: 'Dar vista al tercero perjudicado por el término de una estación.' }] } },
      { n: 8, titulo: 'Disolución de común acuerdo', texto: 'Lo que dos partes sueltan a la vez no se cae.',
        regla: { cuestion: 'fondo', si: { materia: ['VINCULO'], pretension: ['DISOLVER'], voluntad: ['CONSIENTE'], perjuicio: ['SOLICITANTE', 'NINGUNO'] }, sentido: 'CONCEDE', razon: 'voluntad concurrente',
          dispone: 'Tener por disuelto el vínculo de común acuerdo.', medidas: [{ cod: 'INVENTARIO', texto: 'Labrar inventario de lo que cada parte se lleva y de lo que ninguna quiere.' }] } },
    ],
  },
  {
    id: 'L19', nombre: 'Ley 19', rango: 3, fecha: [1929, 9, 2], titulo: 'De Procedimientos ante el Ministerio',
    articulos: [
      { n: 1, titulo: 'Recepción', texto: 'Todo lo que se presenta se recibe. La Mesa de Entradas no cierra los días inhábiles, porque nadie elige cuándo le ocurre algo así.', invoca: ['MES'] },
      { n: 2, titulo: 'Plazo para resolver', texto: 'El Ministerio resolverá dentro de los diez días hábiles, contados según el artículo 7.', remite: ['L19-7'] },
      { n: 3, titulo: 'Concurrencia de normas', texto: 'En los expedientes que tramiten ante el Ministerio, cuando dos normas se contradigan prevalecerá la de mayor jerarquía; a igual jerarquía, la más específica; a igual especificidad, la más reciente. La norma vencida conserva la facultad de vencer a otras.',
        regla: { cuestion: 'orden_criterios', si: {}, sentido: 'A', alcance: 'especial', razon: 'orden' } },
      { n: 4, titulo: 'Empate', texto: 'Cuando dos normas empaten, ninguna cederá. Se cumplirán ambas hasta donde se estorben, y el punto en que se estorben se señalizará.', invoca: ['SAN'] },
      { n: 5, titulo: 'Lagunas', texto: 'Cuando ninguna norma prevea el caso se aplicará la del caso más parecido, y se dejará constancia de en qué no se parecía. La analogía no podrá usarse para negar.' },
      { n: 6, titulo: 'Conflictos de competencia', texto: 'Si dos organismos reclaman un asunto, irá al que tenga menos expedientes a cargo. Si todos lo declinan, irá al primero que lo haya declinado, por haber demostrado que sabía de qué se trataba.', invoca: ['TCC'] },
      { n: 7, titulo: 'Días hábiles', texto: 'Son hábiles todos los días que no sean inhábiles según el artículo 7 del Decreto 30.', remite: ['D30-7'] },
      { n: 8, titulo: 'Días restituidos', texto: 'Los días restituidos por el Ministerio prorrogan los plazos de su beneficiario. Nadie más está obligado a advertirlos.', remite: ['L31-2'] },
      { n: 9, titulo: 'Segunda instancia', texto: 'Los recursos tramitarán ante la Cámara de Apelaciones en lo Improbable, que decidirá sobre los agravios y no sobre las personas.', invoca: ['CAI'] },
    ],
  },
  {
    id: 'D30', nombre: 'Decreto 30', rango: 2, fecha: [1931, 2, 30], titulo: 'Reglamento de Procedimiento (dictado el 30 de febrero)',
    articulos: [
      { n: 1, titulo: 'Formularios', texto: 'Toda petición se hará en el formulario de su materia. La que se haga sin formulario valdrá igual, pero se le hará saber.' },
      { n: 2, titulo: 'Prueba', texto: 'Toda petición ofrecerá al menos una prueba. La falta de prueba, si se la ofrece como tal, es prueba.' },
      { n: 3, titulo: 'Silencio positivo', texto: 'Transcurridos diez días hábiles sin resolución, la petición se tendrá por concedida. El silencio es un sí dicho en voz baja.', remite: ['L19-2'],
        regla: { cuestion: 'silencio', si: {}, sentido: 'CONCESION', razon: 'silencio' } },
      { n: 4, titulo: 'Plazo para recurrir', texto: 'El recurso se interpondrá dentro de los cinco días hábiles posteriores a la notificación.', remite: ['L19-7'],
        regla: { cuestion: 'plazo_recurso', si: {}, sentido: 'POSTERIOR', dias: 5, razon: 'plazo' } },
      { n: 5, titulo: 'Plazo para recurrir actos sobre hechos futuros', texto: 'Cuando la contraparte sea una versión futura o pasada de alguien, el recurso se interpondrá dentro de los cinco días hábiles anteriores a la notificación.', remite: ['L19-7'],
        regla: { cuestion: 'plazo_recurso', si: { contraparte: ['TEMPORAL'] }, sentido: 'ANTERIOR', dias: -5, razon: 'plazo' } },
      { n: 6, titulo: 'Impulso de parte', texto: 'El Ministerio no actúa de oficio. Nadie recibirá un certificado que contradiga el hecho de haberlo pedido.',
        regla: { cuestion: 'fondo', si: { materia: ['CONSTANCIA'], pretension: ['CERTIFICAR'], autorreferente: ['SI'] }, sentido: 'DENIEGA', razon: 'impulso de parte',
          dispone: 'No expedir el certificado, por haber sido pedido.', medidas: [] } },
      { n: 7, titulo: 'Días inhábiles', texto: 'Son inhábiles todos los días que no sean hábiles según el artículo 7 de la Ley 19.', remite: ['L19-7'],
        nota: 'En la práctica se usa un almanaque.' },
      { n: 8, titulo: 'Asuntos evidentes', texto: 'Si el asunto fuera evidente, se requerirá dictamen de la Comisión Revisora de lo Evidente.', invoca: ['CRE'] },
    ],
  },
  {
    id: 'L22', nombre: 'Ley 22', rango: 3, fecha: [1938, 5, 5], titulo: 'General de Interpretación de las Normas',
    articulos: [
      { n: 1, titulo: 'Vigencia', texto: 'Toda norma rige hasta que otra la contradiga, y a veces después.' },
      { n: 2, titulo: 'Concurrencia de normas', texto: 'Cuando dos normas se contradigan prevalecerá la de mayor jerarquía; a igual jerarquía, la más reciente; a igual fecha, la más específica.',
        regla: { cuestion: 'orden_criterios', si: {}, sentido: 'B', alcance: 'general', razon: 'orden' } },
      { n: 3, titulo: 'Interpretación ministerial', texto: 'El Ministro podrá declarar, por resolución interpretativa, cuál de dos normas prevalece sobre la otra. Será responsable de lo que esa declaración contradiga.' },
    ],
  },
  {
    id: 'L31', nombre: 'Ley 31', rango: 3, fecha: [1947, 11, 19], titulo: 'Régimen del Tiempo No Transcurrido',
    articulos: [
      { n: 1, titulo: 'Dominio', texto: 'El día que no ocurrió pertenece a quien lo echa en falta.' },
      { n: 2, titulo: 'Restitución', texto: 'El día no ocurrido se restituirá en especie, sin uso y en el estado en que no se encontraba.',
        regla: { cuestion: 'fondo', si: { materia: ['TIEMPO'], pretension: ['RESTITUIR'], constancia: ['DESACREDITADO', 'IGNOTO'] }, sentido: 'CONCEDE', razon: 'dominio',
          dispone: 'Restituir a la parte solicitante, en especie y sin uso, {objeto}.', medidas: [{ cod: 'DIA', texto: 'Acreditar un día restituido a nombre de la parte solicitante. No podrá venderse, prestarse ni usarse para llegar a tiempo a algo que ya pasó.' }] } },
      { n: 3, titulo: 'Día controvertido', texto: 'Si el día ocurrió para unos y para otros no, se restituirá la mitad que falte.',
        regla: { cuestion: 'fondo', si: { materia: ['TIEMPO'], pretension: ['RESTITUIR'], constancia: ['LITIGIOSO'] }, sentido: 'CONDICIONA', razon: 'ocurrencia parcial',
          dispone: 'Restituir la mitad no ocurrida {de:objeto}.', medidas: [{ cod: 'MEDIO_DIA', texto: 'Acreditar medio día restituido, por la tarde.' }] } },
      { n: 4, titulo: 'Límite de acumulación', texto: 'Nadie acumulará siete días restituidos, porque constituirían una semana y las semanas son competencia de otra cartera.' },
      { n: 5, titulo: 'Visitas', texto: 'El tiempo ajeno o pasado podrá visitarse de pie y sin tocar nada.',
        regla: { cuestion: 'fondo', si: { materia: ['TIEMPO'], pretension: ['ACCEDER'] }, sentido: 'CONDICIONA', razon: 'conservacion',
          dispone: 'Autorizar la visita {a:objeto}, de pie y sin tocar nada.', medidas: [{ cod: 'VISITA', texto: 'Entregar pase de visita por un término no mayor al que tarde en enfriarse un té.' }] } },
      { n: 6, titulo: 'Dispensa', texto: 'No se suprimirán días ocurridos. Podrá dispensarse a quien lo pida de recordarlos en su fecha.',
        regla: { cuestion: 'fondo', si: { materia: ['TIEMPO'], pretension: ['DISOLVER'] }, sentido: 'CONDICIONA', razon: 'conservacion',
          dispone: 'Dispensar a la parte solicitante de recordar {objeto} en su fecha. Podrá recordarlo en otra.', medidas: [{ cod: 'DISPENSA', texto: 'Expedir constancia de dispensa, sin indicar de qué.' }] } },
      { n: 7, titulo: 'Reconocimiento', texto: 'Se tendrá por ocurrido, para quien lo pida, el día que lo haya ocupado.',
        regla: { cuestion: 'fondo', si: { materia: ['TIEMPO'], pretension: ['RECONOCER'] }, sentido: 'CONCEDE', razon: 'ocupacion',
          dispone: 'Tener por ocurrido {objeto}, a los efectos de la parte solicitante y de nadie más.', medidas: [] } },
    ],
  },
  {
    id: 'L40', nombre: 'Ley 40', rango: 3, fecha: [1953, 4, 9], titulo: 'Estatuto de la Identidad Discontinua',
    articulos: [
      { n: 1, titulo: 'Principio', texto: 'Nadie está obligado a haber sido siempre el mismo.' },
      { n: 2, titulo: 'Titularidad compartida', texto: 'Cuando dos o más personas recuerden haber sido una, y no conste que mientan, se reconocerá la titularidad común de los años que compartan.',
        regla: { cuestion: 'fondo', si: { materia: ['IDENTIDAD'], pretension: ['RECONOCER'], solicitante: ['PLURAL'], constancia: ['LITIGIOSO', 'IGNOTO'] }, sentido: 'CONCEDE', razon: 'memoria concordante',
          dispone: 'Reconocer {objeto}.', medidas: [{ cod: 'ACTA_COMUN', texto: 'Labrar acta única por los años compartidos. Las fotografías se conservarán en días alternos.' }] } },
      { n: 3, titulo: 'Cambio de identidad', texto: 'Quien solicite ser otro será autorizado, previo aviso a quienes tengan una carta suya sin contestar.',
        regla: { cuestion: 'fondo', si: { materia: ['IDENTIDAD'], pretension: ['DISOLVER'] }, sentido: 'CONDICIONA', razon: 'aviso previo',
          dispone: 'Autorizar el cambio, sujeto al aviso previo.', medidas: [{ cod: 'AVISO', texto: 'Cursar aviso a quienes tengan una carta sin contestar. Podrán contestarla.' }] } },
      { n: 4, titulo: 'Hechos venideros', texto: 'Se responde por lo que se fue. Por lo que se será se responderá llegado el caso, y la denuncia aguardará.',
        regla: { cuestion: 'fondo', si: { materia: ['RESPONSABILIDAD'], pretension: ['REPROCHAR'], contraparte: ['TEMPORAL'] }, sentido: 'CONDICIONA', razon: 'prematuro',
          dispone: 'Reservar la denuncia hasta que la persona denunciada exista.', medidas: [{ cod: 'CITACION', texto: 'Librar citación con fecha en blanco.' }] } },
      { n: 5, titulo: 'Copias', texto: 'Quien haya extraviado una versión anterior de sí podrá pedir copia. El original no se entrega.',
        regla: { cuestion: 'fondo', si: { materia: ['IDENTIDAD'], pretension: ['RESTITUIR'] }, sentido: 'CONDICIONA', razon: 'conservacion',
          dispone: 'Entregar copia {de:objeto}. El original queda donde estaba.', medidas: [{ cod: 'COPIA', texto: 'Expedir copia simple, con la leyenda «puede no reconocerse».' }] } },
    ],
  },
  {
    id: 'D45', nombre: 'Decreto 45', rango: 2, fecha: [1951, 1, 17], titulo: 'Creación de la Dirección de Fauna Persistente',
    articulos: [
      { n: 1, titulo: 'Competencia', texto: 'Todo asunto promovido por un animal corresponde a la Dirección de Fauna Persistente, cualquiera sea la materia.', invoca: ['DFP'],
        regla: { cuestion: 'competencia', si: { solicitante: ['ANIMAL'] }, sentido: 'ASUME', organo: 'DFP', razon: 'persona' } },
    ],
  },
  {
    id: 'D63', nombre: 'Decreto 63', rango: 2, fecha: [1955, 10, 3], titulo: 'Creación de la Superintendencia de Inmuebles con Criterio',
    articulos: [
      { n: 1, titulo: 'Competencia', texto: 'Todo asunto promovido por un inmueble corresponde a la Superintendencia de Inmuebles con Criterio.', invoca: ['SIC'],
        regla: { cuestion: 'competencia', si: { solicitante: ['INMUEBLE'] }, sentido: 'ASUME', organo: 'SIC', razon: 'persona' } },
    ],
  },
  {
    id: 'L52', nombre: 'Ley 52', rango: 3, fecha: [1961, 7, 28], titulo: 'De Arraigo',
    articulos: [
      { n: 1, titulo: 'Residencia', texto: 'Reside quien permanece. Permanece quien, habiendo podido irse, no se fue.' },
      { n: 2, titulo: 'Antigüedad', texto: 'Quien permanezca siete años en un lugar adquiere residencia, cualquiera sea el número de sus patas.',
        regla: { cuestion: 'fondo', si: { materia: ['ARRAIGO'], pretension: ['RECONOCER'], antiguedad: ['LARGA'] }, sentido: 'CONCEDE', razon: 'antiguedad',
          dispone: 'Reconocer {objeto}.', medidas: [{ cod: 'RESIDENCIA', texto: 'Inscribir la residencia. La parte solicitante podrá recibir correspondencia y visitas de su tamaño.' }] } },
      { n: 3, titulo: 'Residencia provisoria', texto: 'Quien no reúna la antigüedad y encuentre oposición tendrá residencia provisoria, de noche y sin hacer ruido.',
        regla: { cuestion: 'fondo', si: { materia: ['ARRAIGO'], pretension: ['RECONOCER'], antiguedad: ['NINGUNA', 'BREVE'], voluntad: ['SE_OPONE'] }, sentido: 'CONDICIONA', razon: 'convivencia',
          dispone: 'Reconocer residencia provisoria, de noche y sin hacer ruido.', medidas: [{ cod: 'RESIDENCIA_PROV', texto: 'Inscribir la residencia con carácter provisorio.' }] } },
      { n: 4, titulo: 'Conformidad', texto: 'Si nadie se opone, no hace falta antigüedad: hace falta una taza.',
        regla: { cuestion: 'fondo', si: { materia: ['ARRAIGO'], pretension: ['RECONOCER'], voluntad: ['CONSIENTE'] }, sentido: 'CONCEDE', razon: 'conformidad',
          dispone: 'Reconocer {objeto}, por conformidad de quienes ya estaban.', medidas: [{ cod: 'TAZA', texto: 'Asignar una taza.' }] } },
    ],
  },
  {
    id: 'D77', nombre: 'Decreto 77', rango: 2, fecha: [1962, 2, 14], titulo: 'Reglamento de Planillas de Residencia',
    articulos: [
      { n: 1, titulo: 'Firma', texto: 'No se reconocerá residencia a quien no pueda firmar la planilla.',
        regla: { cuestion: 'fondo', si: { materia: ['ARRAIGO'], pretension: ['RECONOCER'], solicitante: ['ANIMAL'] }, sentido: 'DENIEGA', razon: 'falta de firma',
          dispone: 'No reconocer la residencia por falta de firma en la planilla.', medidas: [{ cod: 'PLANILLA', texto: 'Dejar la planilla a disposición de la parte solicitante, en el piso.' }] } },
    ],
  },
  {
    id: 'L60', nombre: 'Ley 60', rango: 3, fecha: [1972, 3, 31], titulo: 'Régimen de Constancias Negativas',
    articulos: [
      { n: 1, titulo: 'Principio', texto: 'Lo que no consta tiene derecho a que conste que no consta.' },
      { n: 2, titulo: 'Certificación', texto: 'El Ministerio certificará lo que no consta con el mismo rigor con que otros certifican lo que consta.',
        regla: { cuestion: 'fondo', si: { materia: ['CONSTANCIA'], pretension: ['CERTIFICAR'], autorreferente: ['NO'] }, sentido: 'CONCEDE', razon: 'constancia negativa',
          dispone: 'Certificar que no quedó demostrado {objeto}, y que eso no prueba lo contrario.', medidas: [{ cod: 'CERTIFICADO', texto: 'Expedir certificado de constancia negativa.' }] } },
      { n: 3, titulo: 'Certificado que se desmiente', texto: 'Cuando el pedido desmienta lo pedido, la solicitud se tendrá por no presentada y el certificado se expedirá de oficio a quien, según las constancias, nunca lo solicitó.', remite: ['L1-8'],
        regla: { cuestion: 'fondo', si: { materia: ['CONSTANCIA'], pretension: ['CERTIFICAR'], autorreferente: ['SI'] }, sentido: 'CONCEDE', razon: 'expedición de oficio',
          dispone: 'Tener la presente solicitud por no presentada y expedir de oficio el certificado, que nadie pidió.', medidas: [{ cod: 'CERTIFICADO_OFICIO', texto: 'Expedir el certificado de oficio. Caducará si su beneficiario solicita algún certificado, incluido éste.' }, { cod: 'NO_PRESENTADA', texto: 'Tener la solicitud por no presentada. El expediente seguirá en el Libro de Actas, donde no se lo mirará.' }] } },
      { n: 4, titulo: 'Contenido', texto: 'Todo certificado consignará el nombre de quien lo pidió.',
        regla: { cuestion: 'mencion_del_pedido', si: { materia: ['CONSTANCIA'], pretension: ['CERTIFICAR'] }, sentido: 'CONSIGNAR', razon: 'formalidad' } },
      { n: 5, titulo: 'Reserva', texto: 'En los certificados expedidos de oficio según el artículo 3 no se mencionará pedido alguno.', remite: ['L60-3'],
        regla: { cuestion: 'mencion_del_pedido', si: { materia: ['CONSTANCIA'], pretension: ['CERTIFICAR'], autorreferente: ['SI'] }, sentido: 'OMITIR', razon: 'reserva' } },
      { n: 6, titulo: 'Identidad fundada en su propia solicitud', texto: 'Cuando la identidad que se invoca sólo conste en la solicitud que la invoca, se la reconocerá a prueba y por un año.',
        regla: { cuestion: 'fondo', si: { materia: ['IDENTIDAD'], autorreferente: ['SI'] }, sentido: 'CONDICIONA', razon: 'circularidad',
          dispone: 'Tener a la parte solicitante por quien dice ser, a prueba y por un año.', medidas: [{ cod: 'PRUEBA_ANUAL', texto: 'Citar a la parte solicitante dentro de un año para preguntarle si sigue siendo.' }] } },
    ],
  },
  {
    id: 'L66', nombre: 'Ley 66', rango: 3, fecha: [1979, 8, 30], titulo: 'De Unicidad Registral',
    articulos: [
      { n: 1, titulo: 'Unicidad', texto: 'A cada persona corresponde una vida y a cada vida una persona. No se reconocerán identidades fuera de esa proporción.',
        regla: { cuestion: 'fondo', si: { materia: ['IDENTIDAD'], pretension: ['RECONOCER'] }, sentido: 'DENIEGA', razon: 'unicidad',
          dispone: 'No reconocer {objeto}, por exceder la proporción de una persona por vida.', medidas: [{ cod: 'NOTA_MARGINAL', texto: 'Anotar al margen que se intentó.' }] } },
      { n: 2, titulo: 'Certificación de identidad', texto: 'Se certificará que cada cual es quien dice ser, salvo que diga otra cosa.',
        regla: { cuestion: 'fondo', si: { materia: ['IDENTIDAD'], pretension: ['CERTIFICAR'] }, sentido: 'CONCEDE', razon: 'declaracion propia',
          dispone: 'Certificar que la parte solicitante es quien dice ser.', medidas: [{ cod: 'CERTIFICADO', texto: 'Expedir certificado de identidad, válido mientras no cambie de opinión.' }] } },
    ],
  },
  {
    id: 'L71', nombre: 'Ley 71', rango: 3, fecha: [1986, 10, 6], titulo: 'De Acceso a lo Propio Desconocido',
    articulos: [
      { n: 1, titulo: 'Principio', texto: 'Toda entidad tiene derecho a lo suyo, aunque ignore tenerlo.' },
      { n: 2, titulo: 'Contenido de existencia ignorada', texto: 'Si se ignora si lo pedido existe, se dará acceso al lugar donde estaría.',
        regla: { cuestion: 'fondo', si: { materia: ['ACCESO'], pretension: ['ACCEDER'], constancia: ['IGNOTO'] }, sentido: 'CONDICIONA', razon: 'existencia ignorada',
          dispone: 'Dar acceso al lugar donde correspondería buscar {objeto}, sin pronunciarse sobre si hay algo.', medidas: [{ cod: 'SOBRE', texto: 'Entregar una carpeta cerrada. El Ministerio no ha podido establecer si está vacía, ni si está vacía de un modo que a la parte solicitante le resulte familiar.' }, { cod: 'LLAVE', texto: 'Entregar también la llave, para que nadie vuelva a tener que pedirla.' }] } },
      { n: 3, titulo: 'Contenido controvertido', texto: 'Si consta que lo pedido existe y también que no, se entregará completo.',
        regla: { cuestion: 'fondo', si: { materia: ['ACCESO'], pretension: ['ACCEDER'], constancia: ['LITIGIOSO'] }, sentido: 'CONCEDE', razon: 'derecho propio',
          dispone: 'Dar acceso completo {a:objeto}, en ambas versiones.', medidas: [] } },
      { n: 4, titulo: 'Contenido inexistente', texto: 'Del archivo vacío se dará vista completa, sin retacear nada.',
        regla: { cuestion: 'fondo', si: { materia: ['ACCESO'], pretension: ['ACCEDER'], constancia: ['DESACREDITADO'] }, sentido: 'CONCEDE', razon: 'derecho propio',
          dispone: 'Dar vista completa del archivo vacío.', medidas: [{ cod: 'VISTA', texto: 'Permitir que la parte solicitante permanezca en la sala el tiempo que quiera.' }] } },
    ],
  },
  {
    id: 'L80', nombre: 'Ley 80', rango: 3, fecha: [1989, 5, 22], titulo: 'De Reproches',
    articulos: [
      { n: 1, titulo: 'Entrega', texto: 'El reproche de quien sufrió el perjuicio se entregará por escrito. Su destinatario no está obligado a contestarlo, pero sí a leerlo una vez.',
        regla: { cuestion: 'fondo', si: { materia: ['RESPONSABILIDAD'], pretension: ['REPROCHAR'], perjuicio: ['SOLICITANTE'] }, sentido: 'CONCEDE', razon: 'perjuicio propio',
          dispone: 'Tener por formulado el reproche y entregarlo por escrito.', medidas: [{ cod: 'REPROCHE', texto: 'Entregar el reproche a su destinatario, que deberá leerlo una vez y no estará obligado a contestarlo.' }, { cod: 'GUARDA', si: { contraparte: ['TEMPORAL'] }, texto: 'Guardar el escrito hasta que el destinatario exista. Si para entonces ya no hiciera falta, se le entregará lo mismo, para que sepa que alguien se preocupó.' }] } },
      { n: 2, titulo: 'Confusión', texto: 'Nadie puede ser acreedor y deudor del mismo disgusto. Si quien denuncia y quien es denunciado son la misma persona en fechas distintas, la acción se extingue.',
        regla: { cuestion: 'fondo', si: { materia: ['RESPONSABILIDAD'], contraparte: ['TEMPORAL'] }, sentido: 'DENIEGA', razon: 'confusion',
          dispone: 'Tener por extinguida la acción por confusión de las partes.', medidas: [] } },
      { n: 3, titulo: 'Reproche sin perjuicio', texto: 'El reproche sin perjuicio es una opinión, y las opiniones no se notifican.',
        regla: { cuestion: 'fondo', si: { materia: ['RESPONSABILIDAD'], pretension: ['REPROCHAR'], perjuicio: ['NINGUNO'] }, sentido: 'DENIEGA', razon: 'falta de perjuicio',
          dispone: 'No notificar el reproche, por tratarse de una opinión.', medidas: [{ cod: 'OPINION', texto: 'Agregar la opinión al expediente, donde podrá ser leída por quien la busque.' }] } },
      { n: 4, titulo: 'Reproche por cuenta ajena', texto: 'Quien reprocha en nombre de otro deberá preguntarle antes al otro.',
        regla: { cuestion: 'fondo', si: { materia: ['RESPONSABILIDAD'], pretension: ['REPROCHAR'], perjuicio: ['TERCERO'] }, sentido: 'CONDICIONA', razon: 'legitimacion ajena',
          dispone: 'Tener por formulado el reproche, sujeto a que la persona perjudicada lo haga suyo.', medidas: [{ cod: 'CONSULTA', texto: 'Preguntarle a la persona perjudicada si está enojada.' }] } },
    ],
  },
  {
    id: 'C5', nombre: 'Circular 5', rango: 1, fecha: [1990, 1, 8], titulo: 'Criterios de Economía Administrativa',
    articulos: [
      { n: 1, titulo: 'Inocuidad', texto: 'Lo que a nadie perjudica no necesita más fundamento.',
        regla: { cuestion: 'fondo', si: { perjuicio: ['NINGUNO'] }, sentido: 'CONCEDE', razon: 'inocuidad',
          dispone: 'Hacer lugar a lo pedido respecto {de:objeto}, por no perjudicar a nadie.', medidas: [] } },
      { n: 2, titulo: 'Restitución sin falta', texto: 'No se devolverá lo que a nadie le falta.',
        regla: { cuestion: 'fondo', si: { perjuicio: ['NINGUNO'], pretension: ['RESTITUIR'] }, sentido: 'DENIEGA', razon: 'falta de interes',
          dispone: 'No restituir {objeto}, porque a nadie le falta.', medidas: [] },
        nota: 'La circular se imprimió, por economía, en el reverso de papel usado. Al trasluz de esta página, en letra de otra máquina y otro decreto, se lee «pase la noche».' },
    ],
  },
  {
    id: 'D90', nombre: 'Decreto 90', rango: 2, fecha: [1993, 12, 1], titulo: 'Resguardo de Contenidos Oníricos',
    articulos: [
      { n: 1, titulo: 'Descripción previa', texto: 'No se dará acceso a contenidos que la persona interesada no pueda describir.',
        regla: { cuestion: 'fondo', si: { materia: ['ACCESO'], pretension: ['ACCEDER'], constancia: ['IGNOTO'] }, sentido: 'DENIEGA', razon: 'falta de descripcion',
          dispone: 'No dar acceso mientras la parte solicitante no describa lo que ignora.', medidas: [] } },
    ],
  },
];

export const ARTICULOS = new Map();
for (const norma of NORMAS) for (const a of norma.articulos) {
  a.id = `${norma.id}-${a.n}`; a.norma = norma; ARTICULOS.set(a.id, a);
}
export function citaDe(id) {
  const a = ARTICULOS.get(id);
  if (!a) return id;
  return a.norma.id === 'L1' ? `artículo ${a.n} de la Ley Orgánica` : `artículo ${a.n} ${a.norma.nombre.startsWith('Decreto') ? 'del' : 'de la'} ${a.norma.nombre}`;
}
export function citaCorta(id) {
  const a = ARTICULOS.get(id);
  return a ? `${a.norma.nombre}, art. ${a.n}` : id;
}
export const REGLAS = [...ARTICULOS.values()].filter((a) => a.regla)
  .map((a) => ({ id: a.id, rango: a.norma.rango, fecha: a.norma.fecha, ...a.regla }));

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export function fechaEnLetras([a, m, d]) { return `${d} de ${MESES[m - 1]} de ${a}`; }
