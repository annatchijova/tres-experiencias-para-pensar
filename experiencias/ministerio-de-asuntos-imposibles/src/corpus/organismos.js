// Organismos del Ministerio. «proposito: null» no es un dato faltante del sistema:
// es un dato faltante del Ministerio.

export const ORGANISMOS = {
  MES: { nombre: 'Mesa de Entradas, Salidas y Permanencias', piso: 'PB', creado: 1911, titular: 'Hebe Lantaño', cargo: 'Jefa de Mesa', norma: 'L19-1',
    proposito: 'Recibir lo que se presenta.', descripcion: 'Recibe, numera y agradece. Una parte de lo que entra no sale; para eso están las Permanencias, que ocupan el armario del fondo.' },
  OIP: { nombre: 'Oficina de Intervención Previa', piso: 'SS', creado: 1912, titular: null, cargo: 'El empleado de turno', norma: 'D3-1',
    proposito: null, descripcion: 'Interviene en todos los expedientes antes de que se resuelvan. No se sabe para qué.' },
  DVD: { nombre: 'Dirección de Vínculos y Dependencias', piso: '1', creado: 1913, titular: 'Anselmo Ibarrola', cargo: 'Director', norma: 'D12-1',
    proposito: 'Entender en lo que une una cosa con otra, y en lo que deja de unirlas.', descripcion: 'Su director comparte despacho con su sombra por acuerdo de partes.' },
  DTN: { nombre: 'Dirección del Tiempo No Transcurrido', piso: '1', creado: 1913, titular: 'Delia Cufré', cargo: 'Directora, a cargo desde un jueves', norma: 'D12-2',
    proposito: 'Administrar los días que no ocurrieron.', descripcion: 'Conserva en depósito cuarenta y un martes, nueve domingos y una tarde. Los almanaques del pasillo son de años que no tienen reclamo.' },
  RID: { nombre: 'Registro de Identidades Discontinuas', piso: '2', creado: 1913, titular: 'Teodoro Paz y Teodora Paz', cargo: 'Titular (cargo único)', norma: 'D12-3',
    proposito: 'Llevar la cuenta de quién es quién, y desde cuándo.', descripcion: 'Un solo cargo, dos personas, un sueldo. El asunto está en trámite ante el propio Registro.' },
  DAP: { nombre: 'Dirección de Arraigo y Permanencia', piso: '2', creado: 1913, titular: 'Norma Estévez', cargo: 'Directora', norma: 'D12-4',
    proposito: 'Reconocer a quien se quedó.', descripcion: 'Nunca aceptó mudarse al edificio nuevo. El edificio nuevo se construyó alrededor.' },
  ENC: { nombre: 'Escribanía de lo que No Consta', piso: '3', creado: 1913, titular: 'Mirta Salvatierra', cargo: 'Escribana', norma: 'D12-5',
    proposito: 'Dar fe de lo que falta.', descripcion: 'Lleva un protocolo de ausencias. En su primer folio certifica que no consta el último renglón del artículo 1 del Decreto 3 y, para que se sepa qué es lo que no consta, lo transcribe: «solo».' },
  FHF: { nombre: 'Fiscalía de Hechos Futuros', piso: '3', creado: 1913, titular: 'Próspero Vidal', cargo: 'Fiscal', norma: 'D12-6',
    proposito: 'Investigar lo que todavía no pasó.', descripcion: 'Desde 1913 tiene prohibido intervenir en hechos que todavía no hayan ocurrido. Cumple funciones igual, con mucho cuidado.' },
  APD: { nombre: 'Archivo de lo Propio Desconocido', piso: 'SS', creado: 1913, titular: null, cargo: 'Firma quien tenga la llave', norma: 'D12-7',
    proposito: 'Guardar lo que alguien no sabe que tiene.', descripcion: 'El inventario registra 6.112 carpetas y, suelta, una tira de copia carbónica del Decreto 3 que dice «expediente». Se la fichó como expediente.' },
  DFP: { nombre: 'Dirección de Fauna Persistente', piso: '2', creado: 1951, titular: 'Olga Tisera', cargo: 'Directora', norma: 'D45-1',
    proposito: 'Entender en lo que vuelve a aparecer.', descripcion: 'Atiende a ras del piso. El mostrador original se conserva por razones históricas.' },
  SIC: { nombre: 'Superintendencia de Inmuebles con Criterio', piso: '1', creado: 1955, titular: 'Raúl Medina', cargo: 'Superintendente', norma: 'D63-1',
    proposito: 'Oír a las casas.', descripcion: 'Toma declaración por contacto. No funciona en un edificio propio para evitar presiones.' },
  SAN: { nombre: 'Sala de Antinomias', piso: '4', creado: 1929, titular: 'Abal y Contreras', cargo: 'Vocales, en disidencia permanente', norma: 'L19-4',
    proposito: 'Encontrar en qué se contradice la ley, y convivir con eso.', descripcion: 'Dos vocales que nunca coincidieron. Se considera que ésa es la garantía.' },
  TCC: { nombre: 'Tribunal de Conflictos de Competencia', piso: '4', creado: 1929, titular: 'Inés Brandariz', cargo: 'Presidenta', norma: 'L19-6',
    proposito: 'Decidir quién decide.', descripcion: 'Su propia competencia fue cuestionada en 1930. Se la reconoció a sí mismo, por mayoría.' },
  CAI: { nombre: 'Cámara de Apelaciones en lo Improbable', piso: '5', creado: 1929, titular: 'Leiva, Otero y un tercero', cargo: 'Camaristas; el tercero vota por correspondencia', norma: 'L19-9',
    proposito: 'Revisar lo resuelto.', descripcion: 'Decide sobre los agravios y no sobre las personas.' },
};
export const ORDEN_PISOS = ['SS', 'PB', '1', '2', '3', '4', '5'];

// Hipótesis que la propia Oficina archivó sobre su objeto. Cada una predice algo
// observable en los expedientes, y por lo tanto puede fallar.
export const HIPOTESIS_OFICINA = [
  { id: 'H1', autor: 'Auditoría interna, 1934', texto: 'Fue creada para controlar la legalidad de los expedientes.', predice: 'Habría formulado alguna observación.', prueba: (r) => r.observaciones > 0,
    dato: (r) => `${r.observaciones} observaciones en ${r.intervenciones} intervenciones` },
  { id: 'H2', autor: 'Comisión de Demoras, 1948', texto: 'Fue creada para demorar.', predice: 'Los asuntos complejos permanecerían más tiempo que los simples.', prueba: (r) => r.nochesMax !== r.nochesMin,
    dato: (r) => `mínimo ${r.nochesMin} noche, máximo ${r.nochesMax}` },
  { id: 'H3', autor: 'Contaduría, 1960', texto: 'Fue creada por error y nadie se animó a decirlo.', predice: 'Alguna noche el turno habría quedado vacante.', prueba: (r) => r.vacantes > 0,
    dato: (r) => `${r.vacantes} noches vacantes desde 1912` },
  { id: 'H4', autor: 'Un pasante, 1977', texto: 'Fue creada para leer los expedientes.', predice: 'Los expedientes volverían con marcas de lectura.', prueba: (r) => r.marcas > 0,
    dato: (r) => `${r.marcas} marcas, pliegues o subrayados` },
];
