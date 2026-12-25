// El plano. Cada sala mide lo que el museo no sabe sobre su pregunta.

const FILA_A = ['s1', 's2', 's3', 'ingresos'];
const FILA_B = ['s4', 's5', 's6', 's7', 'erratas'];
export const NOMBRES = {
  vestibulo: ['', 'Vestíbulo'], s1: ['1', 'Las muertes reiteradas'], s2: ['2', 'Objetos sin instrucciones'],
  s3: ['3', 'El censo'], s4: ['4', 'Sala de espera'],
  s5: ['5', '«Evidencia de que los humanos también intentaron comprendernos»'],
  s6: ['6', 'Cerrada'], s7: ['7', '¿Se reconocerían?'],
  ingresos: ['', 'Ingresos'], erratas: ['', 'Fe de erratas'],
};

export function medidas({ ign, espera, cajones, errores }) {
  const q = x => 78 + 185 * x;
  return {
    vestibulo: 112, s1: q(ign.muertes), s2: q(ign.paraguas), s3: q(ign.unidad), ingresos: 74 + 13 * cajones,
    s4: 78 + Math.min(espera, 150) * .8, s5: q(ign.comprender), s6: 128, s7: q(1), erratas: 66 + 14 * Math.min(errores, 9),
  };
}

/** Rectángulos de cada sala. `vertical` gira el edificio para pantallas angostas. */
export function distribuir(m, vertical) {
  const r = {};
  if (!vertical) {
    const A = 132, P = 40;
    r.vestibulo = { x: 0, y: 0, w: m.vestibulo, h: 2 * A + P, lado: 'd' };
    let x = m.vestibulo; for (const k of FILA_A) { r[k] = { x, y: 0, w: m[k], h: A, lado: 'b' }; x += m[k]; }
    x = m.vestibulo; for (const k of FILA_B) { r[k] = { x, y: A + P, w: m[k], h: A, lado: 'a' }; x += m[k]; }
    return { r, H: 2 * A + P };
  }
  const A = 152, P = 32, f = .7;
  r.vestibulo = { x: 0, y: 0, w: 2 * A + P, h: 66, lado: 'b' };
  let y = 66, H = 0; for (const k of FILA_A) { const h = Math.max(62, m[k] * f); r[k] = { x: 0, y, w: A, h, lado: 'd' }; y += h; } H = y;
  y = 66; for (const k of FILA_B) { const h = Math.max(62, m[k] * f); r[k] = { x: A + P, y, w: A, h, lado: 'i' }; y += h; } H = Math.max(H, y);
  return { r, H };
}

const f1 = v => +v.toFixed(1);
function puertaDe({ x, y, w, h, lado }) {
  const v = 13, cx = x + w / 2, cy = y + h / 2;
  if (lado === 'b') return [cx - v, y + h, cx + v, y + h];
  if (lado === 'a') return [cx - v, y, cx + v, y];
  if (lado === 'd') return [x + w, cy - v, x + w, cy + v];
  return [x, cy - v, x, cy + v];
}
function renglones(texto, w, porLetra) {
  const max = Math.floor((w - 18) / porLetra), out = []; let a = '';
  for (const p of texto.split(' ')) {
    if (p.length > max) return [];
    if ((a + ' ' + p).trim().length > max) { out.push(a); a = p; } else a = (a + ' ' + p).trim();
  }
  return [...out, a];
}

export function dibujarPlano(actual, original, { vertical, tira, donde, H }) {
  const M = 14, W = vertical ? 336 : Math.max(900, ...Object.values(original).map(o => o.x + o.w), ...Object.values(actual).map(o => o.x + o.w));
  let muros = '', puertas = '', textos = '', fantasma = '';
  for (const k in original) {
    const o = original[k], a = actual[k];
    if (Math.abs(o.x - a.x) + Math.abs(o.w - a.w) + Math.abs(o.y - a.y) + Math.abs(o.h - a.h) > 5)
      fantasma += `<rect x="${f1(o.x)}" y="${f1(o.y)}" width="${f1(o.w)}" height="${f1(o.h)}"/>`;
  }
  for (const [k, b] of Object.entries(actual)) {
    const [num, nom] = NOMBRES[k], aqui = donde === k;
    const etiqueta = num ? `Sala ${num}: ${nom}` : nom;
    muros += `<a href="#${k}" aria-label="${etiqueta}"${aqui ? ' aria-current="page"' : ''}><rect class="sala${aqui ? ' aqui' : ''}" x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}"/>${k === 's6' ? `<rect class="trama" x="${f1(b.x + 7)}" y="${f1(b.y + 7)}" width="${f1(b.w - 14)}" height="${f1(b.h - 14)}"/>` : ''}</a>`;
    const [x1, y1, x2, y2] = puertaDe(b);
    puertas += k === 's6'
      ? `<line class="hoja-puerta" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}"/>`
      : `<line class="vano" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}"/>`;
    const cx = b.x + 13, tam = tira ? 62 : vertical ? 26 : 40;
    if (num) {
      const caja = k === 's6' ? `<rect x="${f1(cx - 6)}" y="${f1(b.y + 9)}" width="${tam * .8}" height="${tam * .98}" fill="var(--prusia)"/>` : '';
      textos += `${caja}<text class="num" x="${f1(cx)}" y="${f1(b.y + 10 + tam * .78)}" font-size="${tam}">${num}</text>`;
    }
    if (!tira) {
      const pl = vertical ? 6 : 6.6, ls = renglones(nom, b.w, pl), alto = vertical ? 13.5 : 15.5;
      const y0 = b.y + (num ? 10 + tam * .78 + (vertical ? 17 : 24) : 26);
      if (ls.length && y0 + (ls.length - 1) * alto < b.y + b.h - 5 && k !== 's6') textos += ls.map((l, i) => `<text class="nom" x="${f1(cx + 1)}" y="${f1(y0 + i * alto)}" font-size="${vertical ? 12 : 13}">${l}</text>`).join('');
    }
    if (aqui) textos += `<circle class="vos" cx="${f1(b.x + b.w - 18)}" cy="${f1(tira ? b.y + b.h - 20 : b.y + 20)}" r="${tira ? 9 : 6}"/>`;
  }
  return `<svg class="plano" viewBox="${-M} ${-M} ${f1(W + 2 * M)} ${f1(H + 2 * M)}" aria-label="Plano del museo"><g class="fantasma">${fantasma}</g>${muros}${puertas}<g class="textos" aria-hidden="true">${textos}</g></svg>`;
}
