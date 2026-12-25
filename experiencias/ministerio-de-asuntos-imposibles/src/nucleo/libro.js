// Libro de Actas: cada acta sella a la anterior. Se puede agregar; no se puede corregir
// sin rehacer todo lo que sigue.
import { sellar } from './sello.js';

export const ACTA_CERO = '0'.repeat(64);
export function asentar(actas, { fecha, tipo, asunto, expediente = null, contenido }) {
  const previo = actas.length ? actas[actas.length - 1].sello : ACTA_CERO;
  const cuerpo = { n: actas.length + 1, fecha, tipo, asunto, expediente, contenido: sellar(contenido), previo };
  const acta = { ...cuerpo, sello: sellar(cuerpo) };
  actas.push(acta);
  return acta;
}
export function verificarLibro(actas, cabeza = null) {
  let previo = ACTA_CERO;
  for (let i = 0; i < actas.length; i++) {
    const { sello, ...cuerpo } = actas[i];
    if (cuerpo.n !== i + 1) return { valido: false, acta: i + 1, motivo: 'La numeración salta.' };
    if (cuerpo.previo !== previo) return { valido: false, acta: i + 1, motivo: 'No continúa el acta anterior.' };
    if (sellar(cuerpo) !== sello) return { valido: false, acta: i + 1, motivo: 'El contenido no coincide con su sello.' };
    previo = sello;
  }
  if (cabeza !== null && previo !== cabeza) return { valido: false, acta: actas.length, motivo: 'Faltan actas al final.' };
  return { valido: true, actas: actas.length, cabeza: previo };
}
