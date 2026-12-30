// node pruebas/reglas.js : mapa accesible, jugadas posibles y dificultad con pulso imperfecto
const D = require('../js/datos.js'), L = require('../js/logica.js'), J = require('../js/jugada.js'), R = require('./robot.js');
const falla = t => { throw new Error(t); }; let s = 7; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2832 * rnd());
D.mapas.forEach((M, i) => { if (M.plano.length !== 20 || M.plano.some(f => f.length !== 9)) falla('medidas');
  const p = L.nueva(); L.entrar(p, i); let n = 0; M.plano.forEach((f, y) => [...f].forEach((c, x) => { if ('123B'.includes(c)) { n++; const j = M.duelos[`${x},${y}`]; if (!j) falla(`sin jugadas en ${x},${y}`); j.js.forEach(k => D.jugadas[k] || falla(k)); } }));
  if (n !== Object.keys(M.duelos).length) falla('sobran duelos'); let sigue = true;
  while (sigue) { sigue = false; p.m.g.forEach((f, y) => f.forEach((c, x) => { if ('123'.includes(c) && L.camino(p.m, x, y)) { f[x] = '.'; sigue = true; p.m.ganados++; } })); } if (p.m.ganados !== n - 1) falla('rival inaccesible'); });
const at = n => ({ regate: n, pase: n, tiro: n, defensa: n }), N = 80, solo = process.argv[2];
const de = k => { for (const M of D.mapas) for (const [c, q] of Object.entries(M.duelos)) if (q.js.includes(k)) { const [x, y] = c.split(',').map(Number), ch = M.plano[y][x]; return { f: q.f, tipo: ch === 'B' ? M.jefe : D.rivales[ch].id }; } }, tipoDe = k => de(k).tipo;
// tras cada toque imperfecto el jugador simulado vuelve a mirar el campo (plan nuevo, mas rapido)
for (const [k, d] of Object.entries(D.jugadas)) { if (solo && !solo.split(',').includes(k)) continue; const f = de(k).f, sds = [.35, .7];
  if (d.tipo === 'parada') { console.log(k.padEnd(10), '      ', sds.map(sd => { let b = 0; for (let i = 0; i < 400; i++) { const e = J.crear(d, at(2), f, tipoDe(k), 0, rnd), re = .38 + rnd() * .25; let q = 0; while (e.fase !== 'fin') { // estima el destino prolongando lo que ha visto
    if (e.fase === 'vuela' && e.t > re && !e.por.salta) { const v = (1 - e.t / e.dura) * 3.2 * sd * (d.aro ? 0 : 1) + sd * .8; J.saltar(e, e.hacia.x + gauss() * v, e.hacia.y + gauss() * v * .5); } J.paso(e, 1 / 60); if (q++ > 900) falla('no acaba'); } b += J.exito(e); } return Math.round(b / 4) + '%'; }).join(' / ')); continue; }
  const e0 = J.crear(d, at(2), f, tipoDe(k), 0, rnd), P = R.plan(e0); if (!P) { console.log(k, 'SIN SOLUCION HOLGADA', R.plan(e0, 6, 1) ? '(ajustada si)' : ''); process.exitCode = 1; continue; }
  const cau = {}, r = sds.map(sd => { let b = 0; const n = 24; for (let i = 0; i < n; i++) { let e = R.copia(e0), t = 0; while (e.fase === 'piensa' && t++ < 8) { const p = t === 1 ? P : R.plan(e, 3, 2, 4) || R.plan(e, 5, 1, 4); if (!p) { e.fin = 'sin salida'; break; } const o = p[0], E = { x: o.E.x + gauss() * sd, y: Math.max(0, (o.E.y || 0) + (o.tiro ? gauss() * sd * .4 : 0)), z: o.tiro ? 0 : o.E.z + gauss() * sd }; e = R.prueba(e, { E, c: o.c + gauss() * .03, f: Math.max(0, Math.min(1, o.f + gauss() * .12)) }); } b += e.fin === 'gol'; if (sd === .35) cau[e.fin] = (cau[e.fin] || 0) + 1; } return Math.round(100 * b / n) + '%'; });
  console.log(k.padEnd(10), 'toques', P.length, r.join(' / '), P.map(o => (o.tiro ? 'Tiro' : o.reg ? 'Reg' : o.f < .5 ? 'Alto' : 'Pase') + (o.c ? '~' : '')).join(' '), JSON.stringify(cau)); }
