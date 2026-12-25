// Calendario administrativo. Los días son enteros: no hay horas, husos ni reloj del sistema.
// El tiempo del Ministerio avanza sólo cuando alguien lo deja pasar.

export function diaDe(a, m, d) {
  const y = m <= 2 ? a - 1 : a;
  const era = Math.floor(y / 400); const yoe = y - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
}
export function civil(dia) {
  const z = dia + 719468; const era = Math.floor(z / 146097); const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153); const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp + (mp < 10 ? 3 : -9);
  return [yoe + era * 400 + (m <= 2 ? 1 : 0), m, d];
}
const NOMBRES_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const NOMBRES_MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export function diaSemana(dia) { return ((dia + 4) % 7 + 7) % 7; }
export function fechaLarga(dia) { const [a, m, d] = civil(dia); return `${NOMBRES_DIA[diaSemana(dia)]} ${d} de ${NOMBRES_MES[m - 1]} de ${a}`; }
export function fechaCorta(dia) { const [a, m, d] = civil(dia); return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${a}`; }

const FERIADOS = { '1-1': 'Año Nuevo', '5-1': 'Día del Trabajador', '5-25': 'Revolución de Mayo', '7-9': 'Independencia', '12-8': 'Inmaculada Concepción', '12-25': 'Navidad' };
export function motivoInhabil(dia) {
  const [, m, d] = civil(dia);
  if (FERIADOS[`${m}-${d}`]) return FERIADOS[`${m}-${d}`];
  const s = diaSemana(dia);
  return s === 0 ? 'domingo' : s === 6 ? 'sábado' : null;
}
export function esHabil(dia) { return motivoInhabil(dia) === null; }
export function sumarHabiles(dia, n) {
  const paso = n < 0 ? -1 : 1; let faltan = Math.abs(n); let d = dia;
  while (faltan > 0) { d += paso; if (esHabil(d)) faltan--; }
  return d;
}
export function habilesEntre(desde, hasta) { let n = 0; for (let d = desde + 1; d <= hasta; d++) if (esHabil(d)) n++; return n; }

// Plazo para recurrir. Los días restituidos se cuentan en mitades para no usar decimales.
export function vencimiento(notificado, dias, mitadesRestituidas = 0) {
  const enteros = Math.floor(mitadesRestituidas / 2); const media = mitadesRestituidas % 2 === 1;
  const base = sumarHabiles(notificado, dias + enteros);
  return media ? { dia: sumarHabiles(base, 1), mediodia: true } : { dia: base, mediodia: false };
}
export const DIA_INAUGURAL = diaDe(2026, 12, 25);
