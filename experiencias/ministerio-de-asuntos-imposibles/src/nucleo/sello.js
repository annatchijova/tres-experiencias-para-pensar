// Serialización canónica y SHA-256 en JavaScript puro.
// No se usa crypto.subtle porque el portal tiene que abrir desde file://.

export const VERSION_CANONICA = 1;

export function canonico(valor) {
  if (valor === null) return 'null';
  if (valor === undefined) throw new Error('Valor indefinido en un contenido sellado');
  if (typeof valor === 'boolean') return valor ? 'true' : 'false';
  if (typeof valor === 'number') {
    if (!Number.isSafeInteger(valor)) throw new Error('El Ministerio no sella números con coma');
    return String(valor);
  }
  if (typeof valor === 'string') return JSON.stringify(valor);
  if (Array.isArray(valor)) return '[' + valor.map(canonico).join(',') + ']';
  if (typeof valor === 'object') {
    return '{' + Object.keys(valor).filter((k) => valor[k] !== undefined).sort()
      .map((k) => JSON.stringify(k) + ':' + canonico(valor[k])).join(',') + '}';
  }
  throw new Error('Tipo no sellable: ' + typeof valor);
}

const K256 = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

export function bytesDe(texto) { return new TextEncoder().encode(texto); }

export function sha256Bytes(msg) {
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const largo = msg.length;
  const total = ((largo + 9 + 63) >> 6) << 6;
  const m = new Uint8Array(total);
  m.set(msg); m[largo] = 0x80;
  const vista = new DataView(m.buffer);
  vista.setUint32(total - 8, Math.floor(largo / 0x20000000));
  vista.setUint32(total - 4, (largo << 3) >>> 0);
  const w = new Int32Array(64);
  const r = (x, n) => (x >>> n) | (x << (32 - n));
  for (let p = 0; p < total; p += 64) {
    for (let i = 0; i < 16; i++) w[i] = vista.getInt32(p + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K256[i] + w[i]) | 0;
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
  }
  const salida = new Uint8Array(32);
  const vs = new DataView(salida.buffer);
  H.forEach((v, i) => vs.setInt32(i * 4, v));
  return salida;
}

export function hexDe(bytes) { return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(''); }
export function sha256(texto) { return hexDe(sha256Bytes(bytesDe(texto))); }
export function sellar(valor) { return sha256(canonico({ v: VERSION_CANONICA, contenido: valor })); }

// Sobre cerrado: el contenido se abre con un texto que el Ministerio no tiene.
export function normalizarRecuerdo(texto) {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ').trim();
}
function corriente(clave, largo) {
  const out = new Uint8Array(largo);
  for (let i = 0, n = 0; i < largo; n++) {
    const bloque = sha256Bytes(bytesDe(clave + '|' + n));
    for (let j = 0; j < 32 && i < largo; j++, i++) out[i] = bloque[j];
  }
  return out;
}
export function cifrarSobre(texto, recuerdo) {
  const datos = bytesDe(texto);
  const c = corriente('MAI|clave|' + normalizarRecuerdo(recuerdo), datos.length);
  return hexDe(datos.map((b, i) => b ^ c[i]));
}
export function abrirSobre(hex, recuerdo) {
  const datos = Uint8Array.from(hex.match(/../g).map((h) => parseInt(h, 16)));
  const c = corriente('MAI|clave|' + normalizarRecuerdo(recuerdo), datos.length);
  return new TextDecoder().decode(datos.map((b, i) => b ^ c[i]));
}
export function huellaRecuerdo(recuerdo) { return sha256('MAI|huella|' + normalizarRecuerdo(recuerdo)); }
