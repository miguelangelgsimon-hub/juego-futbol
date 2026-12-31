// Jugador simulado mas parecido a un nino que robot.js: en cada toque prueba mentalmente sus opciones, con pulso imperfecto, y elige la que mas veces le sale.
const J = require('../js/jugada.js'), R = require('./robot.js');
module.exports = semilla => {
  let s = semilla; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }, g = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2832 * rnd());
  const tira = (e, o, sd) => R.prueba(e, { E: { x: o.E.x + g() * sd, y: Math.max(0, (o.E.y || 0) + (o.tiro ? g() * sd * .4 : 0)), z: o.tiro ? 0 : o.E.z + g() * sd }, c: o.c + g() * .03, f: Math.max(0, Math.min(1, o.f + g() * .12)) });
  const TIROS = [[-3.2, 1], [3.2, 1], [0, 1.8]].flatMap(([x, y]) => [-.12, 0, .12].map(c => ({ E: { x, y, z: 0 }, c, f: .9, tiro: true })));
  const mejorTiro = (e, sd, n) => { let m = [0, null]; if (Math.hypot(e.b.x, e.b.z) > 23) return m; for (const o of TIROS) { let b = 0; for (let i = 0; i < n; i++) b += tira(e, o, sd).fin === 'gol'; if (b / n > m[0]) m = [b / n, o]; } return m; };
  function juega(e, sd) { let t = 0; for (; t < 6 && e.fase === 'piensa'; t++) { const T = mejorTiro(e, sd, 5); let m = T; if (T[0] < .75 && t < 4) e.yo.forEach((j, i) => { if (i === e.con) return; const w = j.w[Math.min(j.w.length, e.toques + 1) - 1] || [j.x, j.z];
      for (const q of [[j.x, j.z], w, [(j.x + w[0]) / 2, (j.z + w[1]) / 2]]) for (const v of [.9, .35]) { const o = { E: { x: q[0], y: 0, z: q[1] }, c: 0, f: v }; let b = 0; for (let n = 0; n < 3; n++) { const r = tira(e, o, sd); b += r.fase === 'piensa' ? mejorTiro(r, sd, 2)[0] * .95 : r.fin === 'gol'; } if (b / 3 > m[0]) m = [b / 3, o]; } }); e = tira(e, m[1] || TIROS[0], sd); } return { gol: e.fin === 'gol', t }; }
  // ataque: porcentaje de goles y toques medios. directo: goles tirando de primeras
  const ataque = (d, at, f, clase, sd, n) => { let b = 0, t = 0; for (let i = 0; i < n; i++) { const r = juega(J.crear(d, at, f, clase, 0, rnd), sd); b += r.gol; t += r.t; } return { p: Math.round(100 * b / n), t: t / n }; };
  const directo = (d, at, f, clase, sd) => Math.round(100 * mejorTiro(J.crear(d, at, f, clase, 0, rnd), sd, 12)[0]);
  // parada: estima el destino prolongando lo que ha visto
  const parada = (d, at, sd, n = 500) => { let b = 0; for (let i = 0; i < n; i++) { const e = J.crear(d, at, 0, 'robot', 0, rnd), re = .38 + rnd() * .25; while (e.fase !== 'fin') { if (e.fase === 'vuela' && e.t > re && !e.por.salta) { const v = (1 - e.t / e.dura) * 3.2 * sd + sd * .8; J.saltar(e, e.hacia.x + g() * v, e.hacia.y + g() * v * .5); } J.paso(e, 1 / 60); } b += J.exito(e); } return Math.round(100 * b / n); };
  return { rnd, ataque, directo, parada };
};
