// Música de espera. Se compone sola, suena por un teléfono y cada tanto se
// corta un segundo, que es el momento en que todos creían que los atendían.
export function musicaDeEspera() {
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  const c = new C(), sal = c.createGain(), a = c.createBiquadFilter(), b = c.createBiquadFilter();
  a.type = 'highpass'; a.frequency.value = 380; b.type = 'lowpass'; b.frequency.value = 2300;
  sal.gain.value = .11; a.connect(b).connect(sal).connect(c.destination);
  const acordes = [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]], hz = m => 440 * 2 ** ((m - 69) / 12);
  const nota = (m, t, d, v, tipo) => {
    const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g).connect(a); o.start(t); o.stop(t + d + .05);
  };
  let compas = 0, prox = c.currentTime + .1; const P = .36;
  const id = setInterval(() => {
    while (prox < c.currentTime + .6) {
      const ac = acordes[compas % 4], corte = compas % 9 === 8;
      if (!corte) {
        ac.forEach(m => nota(m, prox, P * 7.5, .10, 'triangle'));
        for (let i = 0; i < 8; i++) if (Math.random() < .55) nota(ac[Math.random() * 4 | 0] + 12, prox + i * P, P * 1.8, .16, 'sine');
      }
      prox += corte ? 1.1 : P * 8; compas++;
    }
  }, 200);
  return () => { clearInterval(id); sal.gain.linearRampToValueAtTime(0, c.currentTime + .15); setTimeout(() => c.close(), 250); };
}
