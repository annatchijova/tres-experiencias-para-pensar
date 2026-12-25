// Sala 3. Los mismos ciento veinte puntos, mirados por tres curadores.
import { semilla } from './motor.mjs';

export function censo(canvas, quieto) {
  const g = canvas.getContext('2d'), r = semilla(1931), N = 120, COLA = 130;
  const p = Array.from({ length: N }, (_, i) => ({ x: r(), y: r(), v: .7 + r() * .6, f: r() * 6.28, cola: [], i }));
  const peso = { ca: 1, tr: 0, su: 0 }; let modo = 'ca', t = 0, W, H, id, dpr;
  const medir = () => {
    dpr = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr; for (const a of p) a.cola = [];
  };
  const paso = () => {
    t += .016;
    const vel = .16 + .84 * (1 - peso.ca);
    for (const a of p) {
      const X = a.x * W, Y = a.y * H;
      const ang = Math.sin(X * .0062 + t * .12) * 1.15 + Math.cos(Y * .011 - t * .09) * .9;
      a.x += Math.cos(ang) * a.v * vel * 1.25 / W; a.y += Math.sin(ang) * a.v * vel * 1.05 / H;
      if (a.x > 1.05 || a.y < -.06 || a.y > 1.06) { a.x = a.x > 1.05 ? -.04 : a.x; a.y = (a.y + 1) % 1; a.cola = []; }
      a.cola.push([a.x * W, a.y * H]); if (a.cola.length > COLA) a.cola.shift();
    }
    for (const k in peso) peso[k] += ((k === modo ? 1 : 0) - peso[k]) * .06;
  };
  const pintar = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#0f365f'; g.fillRect(0, 0, W, H);
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (peso.tr > .02) for (const a of p) {
      if (a.cola.length < 2) continue;
      g.beginPath(); a.cola.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y));
      g.strokeStyle = `rgba(214,231,240,${.13 * peso.tr})`; g.lineWidth = 15; g.stroke();
      g.strokeStyle = `rgba(234,243,247,${.55 * peso.tr})`; g.lineWidth = 1.3; g.stroke();
    }
    if (peso.su > .02) for (const a of p) {
      const X = a.x * W, Y = a.y * H; g.lineWidth = 1.2;
      for (let k = 0; k < 3; k++) {
        const d = 5 + 5.5 * (1 + Math.sin(t * (1 + k * .37) + a.f)), b = a.f + k * 2.094 + Math.sin(t * .7 + a.f + k) * .8;
        const x = X + Math.cos(b) * d, y = Y + Math.sin(b) * d;
        g.beginPath(); g.moveTo(X, Y); g.lineTo(x, y); g.strokeStyle = `rgba(234,243,247,${.35 * peso.su})`; g.stroke();
        g.beginPath(); g.arc(x, y, 3.2 + k, 0, 6.3); g.fillStyle = `rgba(234,243,247,${(.62 - k * .15) * peso.su})`; g.fill();
      }
    }
    if (peso.ca > .02) {
      g.font = '9px Archivo, sans-serif'; g.textBaseline = 'middle'; g.lineWidth = 1;
      for (const a of p) {
        const X = a.x * W, Y = a.y * H;
        g.beginPath(); g.arc(X, Y, 2.6, 0, 6.3); g.fillStyle = `rgba(234,243,247,${peso.ca})`; g.fill();
        g.strokeStyle = `rgba(234,243,247,${.5 * peso.ca})`; g.strokeRect(X - 7.5, Y - 7.5, 15, 15);
        g.fillStyle = `rgba(214,231,240,${.85 * peso.ca})`; g.fillText(String(a.i + 1).padStart(3, '0'), X + 11, Y);
      }
    }
  };
  const correr = () => { paso(); pintar(); id = requestAnimationFrame(correr); };
  const fijo = () => { for (const k in peso) peso[k] = k === modo ? 1 : 0; for (let i = 0; i < COLA; i++) paso(); pintar(); };
  const ro = new ResizeObserver(() => { medir(); if (quieto) fijo(); }); ro.observe(canvas);
  medir(); if (quieto) fijo(); else { for (let i = 0; i < COLA; i++) paso(); correr(); }
  return { mirar(m) { modo = m; if (quieto) fijo(); }, parar() { cancelAnimationFrame(id); ro.disconnect(); } };
}
