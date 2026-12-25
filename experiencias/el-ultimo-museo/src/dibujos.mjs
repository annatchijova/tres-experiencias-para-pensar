// Fotogramas. El museo imprime todo en cianotipia: el objeto se apoya sobre el
// papel, se deja al sol, y queda la sombra. Lo opaco sale blanco, lo
// transparente deja pasar algo de azul.
import { semilla } from './motor.mjs';

const n = v => +v.toFixed(1);

/** Filtros compartidos; se insertan una sola vez en la página. */
export const FILTROS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="borde" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".014 .022" numOctaves="3" seed="8" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="17" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="lavado" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .02" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 .62  0 0 0 0 .78  0 0 0 0 .88  .9 .5 0 0 -.52"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="halo" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" result="b"/><feComponentTransfer in="b" result="c"><feFuncA type="linear" slope=".38"/></feComponentTransfer><feGaussianBlur in="SourceGraphic" stdDeviation=".45" result="s"/><feMerge><feMergeNode in="c"/><feMergeNode in="s"/></feMerge></filter>
<filter id="crayon" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="5" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="5"/></filter>
<pattern id="rayado" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" stroke="#dbe8ef" stroke-width="2"/></pattern>
</defs></svg>`;

/** Hoja emulsionada a mano, con el dibujo revelado adentro. */
export function hoja(dentro, { titulo = '', ancho = 400, alto = 300, sobre = '' } = {}) {
  return `<svg class="hoja" viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="${titulo}">
<g filter="url(#borde)"><rect x="14" y="14" width="${ancho - 28}" height="${alto - 28}" fill="#123d69"/><rect x="14" y="14" width="${ancho - 28}" height="${alto - 28}" fill="#0b2c50" opacity=".45" transform="translate(${ancho * .04} ${alto * .05}) scale(.92 .9)"/></g>
<rect x="24" y="24" width="${ancho - 48}" height="${alto - 48}" fill="#fff" filter="url(#lavado)" opacity=".34"/>
<g filter="url(#halo)" fill="#eaf3f7" stroke="none">${dentro}</g>${sobre}</svg>`;
}

const trazo = (d, w = 3, o = 1) => `<path d="${d}" fill="none" stroke="#eaf3f7" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const corte = (d, w = 2) => `<path d="${d}" fill="none" stroke="#123d69" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const letra = (x, y, t, tam = 14, extra = '') => `<text x="${x}" y="${y}" font-family="Archivo" font-size="${tam}" text-anchor="middle" ${extra}>${t}</text>`;

/** Silueta de una persona parada; x es el eje, y el piso, h la altura. */
const persona = (x, y, h, o = .95) => {
  const c = h * .085, s = h * .145;
  return `<g opacity="${o}"><circle cx="${x}" cy="${n(y - h + c)}" r="${n(c)}"/><path d="M${n(x - s)} ${n(y - h * .74)} Q${x} ${n(y - h * .84)} ${n(x + s)} ${n(y - h * .74)} L${n(x + s * .95)} ${n(y - h * .42)} L${n(x + s * .62)} ${y} H${n(x + s * .12)} L${x} ${n(y - h * .4)} L${n(x - s * .12)} ${y} H${n(x - s * .62)} L${n(x - s * .95)} ${n(y - h * .42)}Z"/></g>`;
};

const paraguas = (x, y, r, largo) => {
  const g = 2 * r / 7, top = n(y - r * .79);
  let d = `M${n(x - r)} ${y} C${n(x - r)} ${n(y - r * 1.05)} ${n(x + r)} ${n(y - r * 1.05)} ${n(x + r)} ${y}`;
  for (let i = 0; i < 7; i++) d += ` q${n(-g / 2)} ${n(-r * .13)} ${n(-g)} 0`;
  let ribs = '';
  for (let i = 1; i < 7; i++) ribs += `M${x} ${top} Q${n(x + (i - 3.5) * g * .92)} ${n(y - r * .55)} ${n(x - r + i * g)} ${y} `;
  return `<path d="${d}Z" opacity=".72"/>${trazo(ribs, 1.6, .9)}${trazo(`M${x} ${top - r * .12} V${y + largo}`, 4)}${trazo(`M${x} ${y + largo} q0 16 -13 16 q-12 0 -12 -12`, 5)}`;
};

const bolsa = (x, y, s, o) => `<path opacity="${o}" d="M${n(x - 52 * s)} ${n(y - 40 * s)} L${n(x - 50 * s)} ${n(y - 88 * s)} Q${n(x - 40 * s)} ${n(y - 104 * s)} ${n(x - 30 * s)} ${n(y - 88 * s)} L${n(x - 26 * s)} ${n(y - 46 * s)} Q${x} ${n(y - 34 * s)} ${n(x + 26 * s)} ${n(y - 46 * s)} L${n(x + 30 * s)} ${n(y - 88 * s)} Q${n(x + 40 * s)} ${n(y - 104 * s)} ${n(x + 50 * s)} ${n(y - 88 * s)} L${n(x + 52 * s)} ${n(y - 40 * s)} Q${n(x + 66 * s)} ${n(y + 30 * s)} ${n(x + 58 * s)} ${n(y + 80 * s)} Q${x} ${n(y + 94 * s)} ${n(x - 58 * s)} ${n(y + 80 * s)} Q${n(x - 66 * s)} ${n(y + 30 * s)} ${n(x - 52 * s)} ${n(y - 40 * s)}Z"/>`;

const llave = (r, o) => {
  let d = 'M-4.5 20 H4.5 V72 '; let y = 72;
  d = 'M4.5 16 V74 L0 80 L-4.5 74 '; while (y > 42) { const p = 3 + r() * 6, h = 4 + r() * 5; d += `V${n(y)} h${n(-p)} v${n(-h)} h${n(p)} `; y -= h + 2 + r() * 3; }
  d += 'V16Z';
  const cab = r() > .5 ? '<path fill-rule="evenodd" d="M0 -8 A14 14 0 1 1 0 20 A14 14 0 1 1 0 -8Z M0 -4 a4 4 0 1 0 .01 0Z"/>' : '<path fill-rule="evenodd" d="M-9 -7 H9 L15 6 L9 19 H-9 L-15 6Z M0 -4 a4 4 0 1 0 .01 0Z"/>';
  return `<g opacity="${o}">${cab}<path d="${d}"/></g>`;
};

const cepillo = (x, y, rot, o, largo = 128) => `<g transform="translate(${x} ${y}) rotate(${rot})" opacity="${o}"><rect x="-4.5" y="${-largo}" width="9" height="${largo}" rx="4.5"/><rect x="-17" y="${-largo + 3}" width="14" height="30" rx="2" opacity=".75"/></g>`;

export const D = {
  // --- paraguas, cuatro montajes
  ofrenda: () => `<g opacity=".28"><rect x="60" y="196" width="280" height="22" rx="9"/><rect x="64" y="92" width="272" height="112" rx="14"/></g><g transform="translate(76 186) rotate(-9)"><path d="M0 0 L176 -15 Q188 -4 176 11 Z" opacity=".95"/>${trazo('M176 -2 H236 q17 0 17 -14 q0 -11 -12 -11', 6)}${trazo('M-14 1 H4', 4)}</g>`,
  causa: () => `<g transform="rotate(180 200 150)">${paraguas(200, 128, 92, 98)}</g>${trazo('M118 60 v-22 M150 82 v-34 M182 62 v-26 M222 78 v-36 M256 56 v-20 M286 74 v-28', 2.4, .8)}`,
  techo: () => `${paraguas(200, 128, 104, 84)}${persona(178, 262, 128, .85)}${trazo('M66 60 v30 M84 120 v34 M62 180 v30 M330 70 v30 M322 142 v34 M344 200 v28 M96 214 v24', 2, .6)}`,
  pretexto: () => `${paraguas(200, 118, 74, 92)}${persona(160, 262, 132, .92)}${persona(240, 262, 124, .92)}<g opacity=".95" transform="translate(268 188) rotate(8)"><path d="M-3 0 L4 0 L9 52 L1 60 L-7 52Z"/></g>${trazo('M96 70 v26 M118 128 v24 M108 178 v26 M138 40 v20 M262 40 v20 M288 100 v26 M302 156 v28 M294 214 v22 M78 220 v22 M326 88 v22', 2, .65)}`,

  // --- objetos sin instrucciones
  bolsa: () => { let s = ''; for (let i = 0; i < 9; i++) s += bolsa(200 + Math.sin(i * 2.1) * i * 2, 164 + i * 3.5, 1.28 * .87 ** i, .17); return s; },
  lata: () => `<path d="M92 122 V196 A108 34 0 0 0 308 196 V122Z" opacity=".3"/><ellipse cx="200" cy="122" rx="108" ry="34" opacity=".3"/>${trazo('M92 122 A108 34 0 0 0 308 122 A108 34 0 0 0 92 122 M92 122 V196 A108 34 0 0 0 308 196 V122', 2.5, .8)}<g transform="translate(132 142)"><rect x="0" y="0" width="34" height="7"/><rect x="0" y="43" width="34" height="7"/><rect x="5" y="7" width="24" height="36" opacity=".75"/></g><g transform="translate(176 158) rotate(18)"><rect width="30" height="6"/><rect y="36" width="30" height="6"/><rect x="4" y="6" width="22" height="30" opacity=".6"/></g>${[[232, 176, 12], [262, 160, 9], [250, 196, 10], [222, 204, 8], [282, 184, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x - 3}" cy="${y}" r="1.7" fill="#123d69"/><circle cx="${x + 3}" cy="${y}" r="1.7" fill="#123d69"/>`).join('')}${trazo('M214 134 L286 146 M206 214 L262 222', 1.8)}<g transform="rotate(-16 210 66)"><ellipse cx="210" cy="66" rx="112" ry="26" opacity=".55"/>${corte('M160 66 q14 -12 28 0 t28 0 t28 0', 2)}</g>`,
  control: () => { let b = ''; const gast = new Set([4, 7, 13, 22, 23]); for (let i = 0; i < 43; i++) { const x = 170 + (i % 4) * 20, y = 62 + Math.floor(i / 4) * 17; b += `<rect x="${x - 6}" y="${y - 4.5}" width="12" height="9" rx="3" fill="#123d69" opacity="${gast.has(i) ? .16 : .92}"/>`; } return `<g transform="rotate(14 200 150)"><path d="M142 34 L152 26 L250 30 L262 42 L258 262 L248 272 L150 270 L140 258Z" opacity=".22"/><rect x="152" y="40" width="96" height="220" rx="16" opacity=".9"/>${b}${trazo('M142 34 L166 60 M262 42 L236 72 M140 258 L170 236 M258 262 L232 240 M146 120 L256 104 M144 196 L258 212', 1.2, .8)}<rect x="146" y="216" width="112" height="20" opacity=".4"/></g>`; },
  llavero: () => { const r = semilla(41); let s = ''; for (let i = 0; i < 11; i++) { const a = -100 + i * 20 + (r() - .5) * 7; const vieja = ![1, 4, 5, 8].includes(i); s += `<g transform="translate(200 96) rotate(${n(a)}) translate(0 34) scale(1.28)">${llave(r, vieja ? .34 : .97)}</g>`; } return `${s}${trazo('M200 58 a38 38 0 1 0 .01 0 M200 63 a33 33 0 1 0 .01 0', 2.6)}`; },
  silla: () => `${trazo('M142 262 V56 M242 262 V176 M142 176 H248 M142 60 H150', 7)}${trazo('M172 258 V178 M222 258 V182', 5, .5)}<rect x="138" y="170" width="112" height="10"/><path opacity=".62" d="M126 58 Q146 38 176 52 Q196 60 190 92 L206 150 Q210 172 196 176 H140 Q120 150 126 112Z"/><path opacity=".5" d="M132 66 Q112 96 116 146 Q112 176 122 196 L140 188 Q136 140 146 104Z"/><path opacity=".55" d="M170 118 Q214 104 238 134 Q262 152 254 176 L262 226 L240 232 L228 188 L166 178Z"/><path opacity=".45" d="M184 86 Q208 96 214 126 L226 158 L190 164Z"/>${corte('M150 70 Q160 110 152 160 M176 74 Q184 110 182 150 M206 134 Q224 148 226 172', 1.6)}`,

  // --- sala 1
  partida: () => `<rect x="84" y="50" width="232" height="176" rx="18" opacity=".22"/><rect x="102" y="66" width="196" height="138" rx="10" opacity=".14"/>${trazo('M84 68 a18 18 0 0 1 18 -18 H298 a18 18 0 0 1 18 18 V208 a18 18 0 0 1 -18 18 H102 a18 18 0 0 1 -18 -18Z', 3)}${[0, 1, 2].map(i => { const pix = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']; return `<g transform="translate(${134 + i * 48} 92)" opacity="${i < 2 ? 1 : .25}">${pix.flatMap((f, y) => [...f].map((c, x) => c === '#' ? `<rect x="${x * 5}" y="${y * 5}" width="5.2" height="5.2"/>` : '')).join('')}</g>`; }).join('')}${letra(200, 158, 'CONTINUAR', 19, 'letter-spacing="3" font-weight="700"')}${letra(200, 188, '9 . . . 8 . . . 7', 16, 'letter-spacing="1"')}<rect x="160" y="238" width="80" height="8" rx="4" opacity=".6"/>`,
  lapida: () => `<path d="M112 262 V120 Q112 52 200 52 Q288 52 288 120 V262Z" opacity=".78"/><path d="M84 262 H316 V272 H84Z" opacity=".5"/>${letra(200, 142, 'ELVIRA', 30, 'fill="#123d69" font-weight="600" letter-spacing="3"')}${letra(200, 180, '1948', 19, 'fill="#123d69"')}${letra(200, 208, '2019', 19, 'fill="#123d69"')}${corte('M176 188 H224', 1.4)}${corte('M124 236 q10 -18 6 -34 M272 90 q-10 14 -4 30', 1.4)}`,

  // --- sala 3
  despertador: () => `<rect x="82" y="116" width="236" height="118" rx="20" opacity=".8"/><rect x="112" y="94" width="176" height="28" rx="13"/><rect x="106" y="142" width="188" height="68" rx="6" fill="#123d69"/>${letra(200, 193, '6:50', 50, 'font-weight="600" letter-spacing="2"')}${letra(200, 113, '10 MINUTOS MÁS', 11, 'fill="#123d69" font-weight="700" letter-spacing="1.6"')}<rect x="104" y="232" width="26" height="10" rx="3"/><rect x="270" y="232" width="26" height="10" rx="3"/>${trazo('M178 84 q-6 -18 4 -32 M200 82 v-34 M222 84 q6 -18 -4 -32', 2.4, .55)}`,

  // --- cajones
  cepillos: () => `${cepillo(168, 236, -19, .95, 172)}${cepillo(186, 238, -7, .8, 176)}${cepillo(212, 238, 8, .95, 170)}${cepillo(230, 236, 21, .78, 172)}${cepillo(200, 238, 1, .5, 118)}<path d="M142 142 H258 L248 250 Q200 260 152 250Z" opacity=".3"/>${trazo('M142 142 H258 L248 250 Q200 260 152 250Z M142 142 Q200 154 258 142', 2.4, .9)}`,
  tapa: () => `<rect x="74" y="58" width="252" height="184" rx="5" opacity=".82"/><rect x="98" y="80" width="118" height="96" rx="8" fill="#123d69"/>${[0, 1, 2].map(i => `<path transform="translate(${112 + i * 32} 104) scale(.62)" opacity="${i < 2 ? 1 : .35}" d="M5 0h10v5h5V0h10v5h5v15h-5v5h-5v5h-5v5h-5v-5h-5v-5H5v-5H0V5h5Z"/>`).join('')}${letra(157, 158, 'CONTINUAR', 11, 'letter-spacing="1.5" font-weight="700"')}${letra(270, 112, '1 o 2', 21, 'fill="#123d69" font-weight="700"')}${letra(270, 130, 'jugadores', 13, 'fill="#123d69"')}${letra(200, 216, 'DE 6 A 99 AÑOS', 18, 'fill="#123d69" font-weight="700" letter-spacing="2"')}<g fill="none" stroke="#123d69" opacity=".4" stroke-width="4"><circle cx="276" cy="196" r="32"/></g>`,
  pronostico: () => `<path d="M72 74 L104 60 L160 70 L230 56 L318 68 L330 128 L322 196 L332 236 L262 246 L198 238 L122 250 L70 234 L80 160Z" opacity=".75"/>${corte('M160 70 L150 150 L198 238 M230 56 L222 140 L262 246 M80 160 L150 150 L222 140 L322 196', 1.2)}<g fill="#123d69">${letra(200, 108, 'MAÑANA', 14, 'font-weight="700" letter-spacing="3"')}${letra(200, 166, '80 %', 54, 'font-weight="700"')}${letra(200, 192, 'de precipitaciones', 15)}${letra(200, 218, 'Lleve paraguas', 17, 'font-weight="700"')}</g>`,
  cumple: () => { let s = ''; for (let i = 0; i < 11; i++) { const a = Math.PI * (1.04 + i * .092), x = 200 + Math.cos(a) * 146, y = 176 + Math.sin(a) * 92; s += `<g opacity="${n(.42 + (i % 3) * .08)}"><circle cx="${n(x)}" cy="${n(y)}" r="13"/><path d="M${n(x - 21)} ${n(y + 52)} Q${n(x - 20)} ${n(y + 17)} ${n(x)} ${n(y + 17)} Q${n(x + 20)} ${n(y + 17)} ${n(x + 21)} ${n(y + 52)}Z"/></g>`; } return `${s}<g><circle cx="200" cy="142" r="17"/><path d="M168 204 Q168 163 200 163 Q232 163 232 204Z"/></g><rect x="56" y="204" width="288" height="12"/><rect x="172" y="184" width="56" height="21" rx="3" fill="#123d69"/><rect x="172" y="184" width="56" height="21" rx="3" opacity=".9"/>${trazo('M200 184 V170', 3)}<path d="M200 170 q-5 -7 0 -14 q5 7 0 14Z"/><rect x="66" y="216" width="8" height="46" opacity=".6"/><rect x="326" y="216" width="8" height="46" opacity=".6"/>`; },
  hombro: () => D.pretexto(),
  contestador: () => `<rect x="82" y="108" width="236" height="116" rx="12" opacity=".8"/><rect x="102" y="126" width="112" height="62" rx="4" fill="#123d69"/><g fill="none" stroke="#eaf3f7" stroke-width="3"><circle cx="134" cy="157" r="17"/><circle cx="182" cy="157" r="17"/></g><g opacity=".9"><circle cx="134" cy="157" r="5"/><circle cx="182" cy="157" r="5"/></g><circle cx="250" cy="150" r="17" fill="#123d69"/><path d="M245 141 L259 150 L245 159Z"/>${letra(250, 188, 'ESCUCHAR', 9.5, 'fill="#123d69" font-weight="700" letter-spacing="1"')}<g fill="#123d69">${Array.from({ length: 11 }, (_, i) => `<rect x="${106 + i * 10}" y="200" width="4" height="12" rx="2"/>`).join('')}</g>${letra(290, 212, '1', 24, 'fill="#123d69" font-weight="700"')}${trazo('M318 176 q34 4 26 44 t-22 40', 3, .8)}`,
  cuentos: () => `<path d="M92 48 H308 V196 L288 206 L262 190 L236 212 L204 194 L176 216 L148 196 L118 210 L92 194Z" opacity=".78"/><g fill="#123d69">${letra(200, 98, 'FIN', 30, 'font-weight="700" letter-spacing="6"')}${letra(200, 136, 'Otros títulos de la colección', 13)}${letra(200, 158, 'CUENTOS PARA EL VIAJE', 14, 'font-weight="700" letter-spacing="1"')}</g>${corte('M172 112 H228', 1.2)}`,
  serie: () => `<rect x="76" y="88" width="248" height="128" rx="6" opacity=".8"/><g fill="#123d69"><circle cx="94" cy="106" r="6"/><circle cx="306" cy="106" r="6"/><circle cx="94" cy="198" r="6"/><circle cx="306" cy="198" r="6"/>${letra(200, 128, 'SERIE', 13, 'letter-spacing="5" font-weight="600"')}${letra(200, 174, '7731-K', 44, 'font-weight="700" letter-spacing="2"')}${letra(200, 200, 'NO RETIRAR', 11, 'letter-spacing="3"')}</g>${corte('M112 142 L150 96 M240 208 L288 150 M262 212 L296 172', .9)}`,

  // --- sala 5
  retrato: () => `<g filter="url(#crayon)">${trazo('M118 84 Q196 74 284 86 Q290 130 282 190 Q200 200 120 188 Q110 130 118 84', 6)}${trazo('M136 102 Q200 94 266 104 Q270 138 264 172 Q200 180 138 172 Q132 136 136 102', 4, .8)}${trazo('M168 122 a8 9 0 1 0 1 0 M232 120 a9 8 0 1 0 1 0', 6)}${trazo('M164 150 Q200 176 240 148', 6)}${trazo('M118 130 Q92 122 74 96 M74 96 l-12 -8 M74 96 l-2 -15 M74 96 l12 -11 M284 128 Q310 124 330 100 M330 100 l12 -10 M330 100 l0 -15 M330 100 l-13 -8', 5)}${trazo('M166 194 V232 l-15 3 M234 194 L236 232 l16 3', 5)}${trazo('M338 44 a15 15 0 1 0 1 0 M338 36 v-8 M364 58 h9 M313 58 h-9 M356 40 l6 -6', 4, .7)}${trazo('M40 238 Q140 230 220 238 T366 234', 4, .7)}</g><g font-family="Gochi Hand" font-size="34" transform="rotate(-3 200 262)"><text x="136" y="264">mi compu</text></g>`,
};

// Notas que cada curador dibuja encima del objeto. El montaje también opina.
export const ANOTACION = {
  ca: () => `<g fill="none" stroke="#cfe2ec" stroke-width="1.4">${'<path d="M36 266 H136 M36 260 v12 M61 262 v8 M86 260 v12 M111 262 v8 M136 260 v12"/>'}</g><g fill="#cfe2ec" font-family="Archivo" font-size="11"><text x="142" y="270">10 cm</text></g>`,
  tr: () => `<g fill="none" stroke="#cfe2ec" stroke-width="2.2" stroke-linecap="round"><path d="M34 200 Q70 262 150 266 M140 258 l12 8 l-12 8 M366 96 Q340 36 262 32 M273 24 l-12 8 l12 8"/></g>`,
  su: t => `<g><rect x="60" y="244" width="280" height="28" fill="#071d35" opacity=".72"/><text x="200" y="263" text-anchor="middle" font-family="Archivo" font-size="15" fill="#fff">[${t}]</text></g>`,
};
export const SONIDOS = { bolsa: 'crujido de una bolsa adentro de otra', lata: 'ruido de botones, decepción', control: 'clic, clic, nada', llavero: 'tintineo', silla: 'no hay nadie' };
export const GIRO = { ca: 'translate(200 134) scale(.88) translate(-200 -150)', tr: 'rotate(-90 200 150) translate(200 150) scale(.86) translate(-200 -150)', su: 'translate(200 138) scale(.9) translate(-200 -150)' };

// Escuela de semáforos: nueve cuadros, cuatro con semáforo.
const sem = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-13" y="-36" width="26" height="66" rx="6" opacity=".9"/><circle cx="0" cy="-22" r="7.5" fill="#123d69"/><circle cx="0" cy="-3" r="7.5" fill="#123d69"/><circle cx="0" cy="16" r="7.5" fill="#123d69"/><rect x="-3" y="30" width="6" height="80" opacity=".8"/></g>`;
export const CUADROS = [
  { s: 0, d: '<path d="M0 78 L26 50 L48 66 L78 34 L100 54 V100 H0Z" opacity=".4"/><circle cx="74" cy="22" r="8" opacity=".7"/>', q: 'cerros' },
  { s: 1, d: sem(52, 48, .95), q: 'semáforo' },
  { s: 0, d: '<path d="M46 100 V56 Q14 54 20 34 Q28 12 52 16 Q82 14 80 38 Q80 56 54 56 V100Z" opacity=".75"/>', q: 'árbol' },
  { s: 1, d: `<rect x="0" y="22" width="100" height="6" opacity=".7"/>${sem(28, 62, .62)}${sem(74, 62, .62)}`, q: 'dos semáforos colgados' },
  { s: 0, d: '<rect x="12" y="36" width="78" height="42" rx="7" opacity=".85"/><g fill="#123d69"><rect x="19" y="43" width="17" height="14"/><rect x="41" y="43" width="17" height="14"/><rect x="63" y="43" width="17" height="14"/></g><circle cx="30" cy="80" r="8"/><circle cx="72" cy="80" r="8"/>', q: 'colectivo' },
  { s: 0, d: '<rect x="40" y="10" width="5" height="90" opacity=".8"/><rect x="24" y="18" width="38" height="26" rx="3" opacity=".9"/><path d="M34 31 H52 M46 25 L52 31 L46 37" stroke="#123d69" stroke-width="3" fill="none"/>', q: 'cartel con una flecha' },
  { s: 0, d: '<path d="M0 100 L38 0 H62 L100 100Z" opacity=".3"/><path d="M48 10 h4 l1 14 h-6Z M47 36 h6 l1 18 h-8Z M45 68 h10 l2 26 h-14Z"/>', q: 'calle vacía' },
  { s: 1, d: `${sem(98, 40, 1.35)}<rect x="0" y="70" width="60" height="30" opacity=".35"/>`, q: 'medio semáforo, cortado por el borde' },
  { s: 1, d: `<path d="M0 100 V44 H34 V100Z M40 100 V24 H66 V100Z" opacity=".35"/>${sem(82, 74, .34)}`, q: 'semáforo muy lejos' },
];

export const sillaEspera = x => `<g transform="translate(${x} 0)"><rect x="0" y="170" width="42" height="44" rx="5" opacity=".5"/><rect x="-2" y="212" width="46" height="8" rx="3" opacity=".8"/><path d="M4 220 L0 258 M38 220 L42 258" stroke="#eaf3f7" stroke-width="3" opacity=".7"/></g>`;
export const salaDeEspera = () => `${Array.from({ length: 8 }, (_, i) => sillaEspera(44 + i * 50 + (i > 3 ? 56 : 0))).join('')}
<g transform="translate(263 0)"><rect x="-8" y="206" width="30" height="6" opacity=".8"/><rect x="-8" y="222" width="30" height="3" opacity=".6"/><path d="M-6 212 V258 M20 212 V258" stroke="#eaf3f7" stroke-width="2.4"/><rect x="-4" y="200" width="21" height="5" opacity=".95" transform="rotate(-6 6 203)"/></g>
<g transform="translate(556 0)"><path d="M-17 226 H17 L12 258 H-12Z" opacity=".85"/><g opacity=".7"><path d="M0 226 Q-34 196 -40 150 Q-8 172 0 226Z"/><path d="M0 226 Q34 196 38 144 Q8 170 0 226Z"/><path d="M0 226 Q-12 170 2 124 Q16 170 0 226Z"/><path d="M0 226 Q-46 218 -58 190 Q-20 196 0 226Z"/><path d="M0 226 Q44 216 54 186 Q20 196 0 226Z"/></g></g>
<rect x="24" y="258" width="592" height="2" opacity=".5"/>`;

export const puerta = () => `<rect x="112" y="30" width="176" height="244" opacity=".16"/>${trazo('M112 274 V30 H288 V274', 5)}<rect x="124" y="42" width="152" height="232" opacity=".62"/>${corte('M142 62 H258 V142 H142Z M142 162 H258 V256 H142Z', 2)}<circle cx="260" cy="152" r="6.5" fill="#123d69"/>`;
