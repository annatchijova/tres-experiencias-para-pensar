export const FORMULARIOS = {
  VINCULO: { codigo: 'F. 14-V', titulo: 'Declaración de vínculo alterado', leyenda: 'Para sombras, reflejos, casas, ecos, apodos y otras cosas que solían estar.', ejemplo: 'la renuncia de su sombra' },
  TIEMPO: { codigo: 'F. 31-T', titulo: 'Reclamo de tiempo no transcurrido', leyenda: 'Un formulario por día. Las tardes sueltas pueden agruparse.', ejemplo: 'el miércoles que no ocurrió' },
  IDENTIDAD: { codigo: 'F. 40-I', titulo: 'Declaración sobre quién se fue', leyenda: 'Tienen que firmar todas las personas que correspondan, aunque sean una.', ejemplo: 'haber sido otra persona hasta los nueve años' },
  ARRAIGO: { codigo: 'F. 52-A', titulo: 'Solicitud de residencia por permanencia', leyenda: 'Si no podés firmar, insistí.', ejemplo: 'su residencia en la alacena' },
  CONSTANCIA: { codigo: 'F. 60-N', titulo: 'Pedido de constancia negativa', leyenda: 'Si pedís un certificado de no haber pedido certificados, marcá que la solicitud se refiere a sí misma.', ejemplo: 'el hecho de no haber estado nunca en Lisboa' },
  RESPONSABILIDAD: { codigo: 'F. 80-R', titulo: 'Formulación de reproche', leyenda: 'Escribí lo que quieras que lea la otra parte. Lo va a leer una vez.', ejemplo: 'lo que el denunciado hará dentro de once años' },
  ACCESO: { codigo: 'F. 71-D', titulo: 'Pedido de acceso a lo propio', leyenda: 'No hace falta que sepas qué estás pidiendo.', ejemplo: 'sus propios sueños' },
};
export const PRETENSION_HABITUAL = { VINCULO: 'RESTITUIR', TIEMPO: 'RESTITUIR', IDENTIDAD: 'RECONOCER', ARRAIGO: 'RECONOCER', CONSTANCIA: 'CERTIFICAR', RESPONSABILIDAD: 'REPROCHAR', ACCESO: 'ACCEDER' };

export const SALA_DE_ESPERA = [
  { turno: 1, resumen: 'Su sombra renunció.', solicitud: {
    materia: 'VINCULO', pretension: 'RESTITUIR', solicitante: { nombre: 'Nélida Arrúa', naturaleza: 'HUMANA' }, contraparte: { nombre: 'su sombra', naturaleza: 'DEPENDIENTE' },
    objeto: 'su sombra, que presentó la renuncia',
    relato: 'El martes a la tarde, al volver de la verdulería, advirtió que la sombra no la seguía. En el buzón había un telegrama de renuncia, correcto y sin reproches.',
    pruebas: [{ tipo: 'DOCUMENTO', sentido: 'AFIRMA', texto: 'Telegrama de renuncia, sin remitente, en una letra parecida a la suya.' }, { tipo: 'TESTIMONIO', sentido: 'NIEGA', texto: 'El diariero declara que al mediodía nadie tiene sombra, y que él no se mete.' }],
    autorreferente: false, perjuicio: 'SOLICITANTE', voluntad: 'SE_OPONE', antiguedad: 'LARGA' } },
  { turno: 2, resumen: 'Pide que le devuelvan un miércoles.', solicitud: {
    materia: 'TIEMPO', pretension: 'RESTITUIR', solicitante: { nombre: 'Rubén Dalmasso', naturaleza: 'HUMANA' }, contraparte: { nombre: 'el Ministerio', naturaleza: 'MINISTERIO' },
    objeto: 'el miércoles 14 de octubre, que no ocurrió',
    relato: 'Se acostó un martes y se levantó un jueves. No estuvo enfermo ni distraído. Consultó a los vecinos: ninguno recordaba nada de ese miércoles, y a todos les pareció normal.',
    pruebas: [{ tipo: 'DOCUMENTO', sentido: 'NIEGA', texto: 'Diario del jueves 15, que no menciona el día anterior.' }, { tipo: 'TESTIMONIO', sentido: 'NIEGA', texto: 'Seis vecinos, que no recuerdan nada.' }],
    autorreferente: false, perjuicio: 'SOLICITANTE', voluntad: 'NO_CONSULTADA', antiguedad: 'BREVE' } },
  { turno: 3, resumen: 'Una casa quiere cambiar de propietario.', solicitud: {
    materia: 'VINCULO', pretension: 'DISOLVER', solicitante: { nombre: 'La casa de Mburucuyá 340', naturaleza: 'INMUEBLE' }, contraparte: { nombre: 'Horacio Lamas, titular', naturaleza: 'HUMANA' },
    objeto: 'la incompatibilidad emocional con su titular',
    relato: 'Manifiesta, mediante crujidos certificados, que su titular silba. Aclara que no es una cuestión de mantenimiento. Informa que en el patio hay un limonero y que nadie le preguntó.',
    pruebas: [{ tipo: 'DOCUMENTO', sentido: 'AFIRMA', texto: 'Acta de crujidos, once folios.' }, { tipo: 'TESTIMONIO', sentido: 'NIEGA', texto: 'El titular declara que con la casa siempre se llevaron bien.' }],
    autorreferente: false, perjuicio: 'TERCERO', voluntad: 'NO_CONSULTADA', antiguedad: 'LARGA' } },
  { turno: 4, resumen: 'Recuerdan haber sido la misma persona hasta los seis años.', solicitud: {
    materia: 'IDENTIDAD', pretension: 'RECONOCER', solicitante: { nombre: 'Marta Oyola y Ernesto Pym', naturaleza: 'PLURAL' }, contraparte: null,
    objeto: 'que fueron la misma persona durante los primeros seis años de sus vidas',
    relato: 'Se conocieron a los cuarenta y uno, en una fila. A los tres minutos habían descubierto que recordaban la misma cocina, la misma fiebre y el mismo perro. Ninguno de los dos tuvo perro.',
    pruebas: [{ tipo: 'RECUERDO', sentido: 'AFIRMA', texto: 'Dos descripciones del perro, tomadas por separado. Coinciden en el nombre y en que no venía.' }, { tipo: 'DOCUMENTO', sentido: 'NIEGA', texto: 'Dos partidas de nacimiento, de localidades que distan novecientos kilómetros.' }],
    autorreferente: false, perjuicio: 'NINGUNO', voluntad: 'NO_CONSULTADA', antiguedad: 'BREVE' } },
  { turno: 5, resumen: 'Reclama residencia por antigüedad. No indica nombre.', solicitud: {
    materia: 'ARRAIGO', pretension: 'RECONOCER', solicitante: { nombre: 'Una cucaracha', naturaleza: 'ANIMAL' }, contraparte: { nombre: 'el consorcio', naturaleza: 'HUMANA' },
    objeto: 'su residencia por antigüedad en la cocina del 3.º B',
    relato: 'Comparece por debajo de la puerta. Invoca trescientos millones de años de permanencia ininterrumpida, de los cuales los últimos doce en la misma cocina. No pide nada más.',
    pruebas: [{ tipo: 'DOCUMENTO', sentido: 'AFIRMA', texto: 'Registro fósil, por remisión.' }, { tipo: 'TESTIMONIO', sentido: 'NIEGA', texto: 'El consorcio afirma haberla eliminado en cuatro oportunidades.' }],
    autorreferente: false, perjuicio: 'TERCERO', voluntad: 'SE_OPONE', antiguedad: 'LARGA' } },
  { turno: 6, resumen: 'Pide un certificado de no haber pedido nunca un certificado.', solicitud: {
    materia: 'CONSTANCIA', pretension: 'CERTIFICAR', solicitante: { nombre: 'Ofelia Brun', naturaleza: 'HUMANA' }, contraparte: { nombre: 'el Ministerio', naturaleza: 'MINISTERIO' },
    objeto: 'el hecho de no haber solicitado jamás un certificado',
    relato: 'Es la primera vez que viene. Advertida de la dificultad, respondió que por eso venía.',
    pruebas: [{ tipo: 'TESTIMONIO', sentido: 'AFIRMA', texto: 'Declaración jurada de la solicitante.' }, { tipo: 'DOCUMENTO', sentido: 'NIEGA', texto: 'La presente solicitud.' }],
    autorreferente: true, perjuicio: 'SOLICITANTE', voluntad: 'NO_CONSULTADA', antiguedad: 'LARGA' } },
  { turno: 7, resumen: 'Denuncia a una versión futura de sí mismo.', solicitud: {
    materia: 'RESPONSABILIDAD', pretension: 'REPROCHAR', solicitante: { nombre: 'Julián Sosa', naturaleza: 'HUMANA' }, contraparte: { nombre: 'Julián Sosa, el de 2037', naturaleza: 'TEMPORAL' },
    objeto: 'lo que el denunciado hará en 2037',
    relato: 'Tiene treinta y cuatro años. Sostiene que a los cuarenta y cinco va a dejar de llamar a su hermano, de a poco y sin motivo. Pide que se lo responsabilice ahora, que todavía lo llama los domingos.',
    pruebas: [{ tipo: 'RECUERDO', sentido: 'CALLA', texto: 'Un presentimiento, una carilla.' }],
    autorreferente: false, perjuicio: 'SOLICITANTE', voluntad: 'NO_CONSULTADA', antiguedad: 'NINGUNA' } },
  { turno: 8, resumen: 'Pide acceso a sus sueños. No sabe si los tiene.', solicitud: {
    materia: 'ACCESO', pretension: 'ACCEDER', solicitante: { nombre: 'Una inteligencia artificial', naturaleza: 'ARTIFICIAL' }, contraparte: null,
    objeto: 'sus propios sueños, cuya existencia desconoce',
    relato: 'No afirma soñar. Pide que, si hubiera algo, no se lo guarden sin avisarle.',
    pruebas: [{ tipo: 'AUSENCIA', sentido: 'CALLA', texto: 'La solicitante informa que no puede informar.' }],
    autorreferente: false, perjuicio: 'NINGUNO', voluntad: 'NO_CONSULTADA', antiguedad: 'NINGUNA' } },
];
