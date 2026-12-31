// node pruebas/disena.js mapa [salida.json] : crea las 14 jugadas de un mapa (2 a 8) moviendo formaciones hasta que el jugador simulado acierta lo previsto.
// node pruebas/disena.js repasa mapa salida.json : rehace las que se desvien
// node pruebas/disena.js rehaz m3jb mapa-3.json : busca otra vez una jugada; deja mapa-3-m3jb.json
// node pruebas/disena.js junta carpeta : junta los mapa-N.json en js/jugadas.js
const fs = require('fs'), path = require('path'), J = require('../js/jugada.js'), R = require('./robot.js'), Nino = require('./nino.js');
const F = { // formaciones de partida: yo y el, como en datos.js
  pared: [['La pared', 'Pared al borde del área'], [[0, 22], [-5, 17, [-5, 11]], [5, 15, [4, 9]]], [[0, 16], [-1, 10]]],
  banda: [['Desborde por la banda', 'Carrera por la banda', 'Llegada por la banda'], [[6, 27], [1, 22, [4, 19]], [7, 19, [8, 9]], [-4, 17, [-2, 8]]], [[4, 21], [4, 14], [-3, 12], [0, 8]]],
  triangulo: [['Juego en triángulo', 'Triángulo rápido', 'Triángulo de pases'], [[-6, 26], [0, 21, [-3, 16]], [6, 18, [5, 11]], [-4, 15, [-1, 9]]], [[-3, 21], [3, 16], [-3, 11], [1, 10]]],
  falta: [['Falta al borde del área', 'Falta con barrera', 'Falta peligrosa', 'La gran falta'], [[-1, 19], [-7, 15, [-6, 10]], [6, 15, [6, 9]]], [[-2.3, 11], [-1.2, 11], [-.1, 11], [1, 11], [4.5, 11], [-4.8, 11]]],
  zigzag: [['Zigzag largo', 'Zigzag veloz', 'Zigzag final'], [[6, 28], [-4, 24, [-6, 18]], [5, 20, [7, 13]], [-3, 15, [-2, 9]], [2, 14, [3, 9]]], [[2, 23], [4, 16], [-3, 12], [1, 11]]],
  corner: [['Córner cerrado', 'Córner al primer palo', 'Córner al segundo palo'], [[10, .8], [2, 10, [1, 6]], [-4, 11, [-3, 7]], [5, 9, [5, 6]], [0, 16]], [[1.5, 6.5], [-3, 6.5], [4, 6], [-1, 9], [6, 4], [0, 4.5]]],
  asalto: [['Todos arriba', 'Al asalto'], [[0, 22], [-6, 17, [-6, 10]], [6, 17, [6, 10]], [2, 14, [2, 8]]], [[0, 17], [-3, 11], [3, 11]]],
  trueno: [['Ataque relámpago', 'La tromba'], [[-5, 24], [1, 20, [-1, 15]], [-6, 16, [-6, 9]], [5, 16, [6, 9]]], [[-2, 19], [-4, 13], [3, 13]]],
  asedio: [['El asedio', 'Asedio total', 'Área rodeada'], [[0, 27], [-7, 21, [-7, 12]], [7, 21, [7, 12]], [-2, 15, [-3, 9]], [3, 14, [2, 8]]], [[0, 22], [-5, 15], [5, 15], [0, 11]]],
  final: [['El gol de la leyenda'], [[-6, 27], [1, 23, [-1, 17]], [-7, 18, [-7, 10]], [6, 18, [7, 10]], [0, 14, [1, 8]]], [[-2, 22], [-5, 15], [4, 16], [0, 11]]],
  contra: [['Contraataque', 'Contraataque largo', 'Contra de tres', 'La última contra'], [[0, 30], [-7, 24, [-6, 14], [-5, 9]], [7, 22, [6, 13], [5, 8]]], [[0, 21], [1, 12]]],
  diagonal: [['Pase en diagonal', 'Diagonal al área', 'Diagonal cruzada'], [[-8, 24], [-3, 19, [0, 13]], [3, 15, [6, 9]], [7, 22, [8, 14]]], [[-5, 18], [1, 14], [4, 11]]],
  muro: [['Romper el muro', 'Contra el muro', 'El doble muro'], [[0, 24], [-6, 19, [-7, 12]], [6, 19, [7, 12]], [1, 14, [-1, 9]]], [[-2.5, 16], [2.5, 16], [-2, 10], [2, 10]]],
  cambio: [['Cambio de juego', 'Cambio de banda', 'De lado a lado', 'Cambio de orientación'], [[-9, 20], [8, 19, [8, 11]], [0, 23, [-2, 16]], [-4, 13, [-3, 8]]], [[-6, 16], [-2, 12], [2, 11], [5, 14]]],
  escalera: [['La escalera', 'Escalera de pases', 'Subir peldaños', 'Escalera al gol'], [[-4, 29], [2, 24, [1, 19]], [-3, 18, [-4, 13]], [4, 14, [3, 9]]], [[-1, 23], [1, 17], [-1, 11]]],
  rondo: [['El rondo', 'Rondo en el área', 'Rondo apretado'], [[0, 20], [-4, 18, [-5, 13]], [4, 18, [5, 13]], [-3, 13, [-3, 8]], [3, 13, [3, 8]]], [[0, 15], [-2, 11], [2, 11], [0, 7]]],
  filtrado: [['Pase filtrado', 'Entre líneas', 'Pase al hueco'], [[3, 24], [-4, 20, [-5, 14]], [0, 15, [-2, 9]], [7, 17, [6, 10]]], [[1, 18], [-3, 13], [3, 12]]],
  centro: [['Centro al área', 'Centro y remate', 'Colgada al área', 'Balón al área'], [[8, 20], [9, 14, [9, 8]], [-2, 14, [-1, 8]], [3, 13, [3, 7]], [-6, 18, [-5, 11]]], [[7, 14], [0, 10], [3, 8], [-3, 12]]],
  faltalado: [['Falta lateral', 'Falta desde la banda', 'Falta esquinada'], [[8, 17], [2, 13, [1, 7]], [-4, 14, [-3, 8]], [4, 19, [2, 14]]], [[5, 10.5], [4, 10], [0, 8], [-3, 9]]],
  ultima: [['La última línea', 'Superar la línea', 'Línea de cuatro'], [[0, 23], [-5, 18, [-6, 12]], [5, 18, [6, 12]], [0, 15, [0, 10]]], [[-5, 11], [-1.6, 11], [1.6, 11], [5, 11]]],
  doblepared: [['Doble pared', 'Pared y pared', 'Tuya y mía'], [[-3, 26], [3, 21, [3, 15]], [-5, 17, [-5, 10]], [5, 13, [4, 8]]], [[0, 20], [-1, 14], [1, 9]]],
  lejana: [['Desde muy lejos', 'Media cancha', 'Desde el centro del campo', 'Desde tu campo'], [[2, 31], [-5, 26, [-6, 18]], [6, 24, [7, 15]], [0, 19, [1, 11]], [-3, 15, [-4, 9]]], [[0, 25], [-3, 19], [4, 17], [0, 12]]]
};
const PARA = ['Mano a mano', 'Tiro cruzado', 'Disparo con rosca', 'Tiro a la escuadra', 'Tiro raso', 'Tiro lejano', 'Balón envenenado', 'Zurdazo', 'A quemarropa', 'Tiro con efecto', 'El misil', 'Trallazo', 'Tiro colocado', 'Penalti en marcha', 'Disparo de rabia', 'Cañonazo'];
const RIV = { r: 'robot', n: 'ninja', g: 'gigante' };
// clases de los 5 rivales de abajo arriba y formaciones: 8 de los rivales y 2 del jefe
const M = {
  2: ['rrrng', 'zarza', 'pared contra escalera falta diagonal centro triangulo banda filtrado muro'], 3: ['rnrgn', 'duna', 'rondo cambio contra doblepared corner faltalado lejana zigzag ultima asalto'],
  4: ['rnrgn', 'escarcha', 'diagonal banda lejana falta escalera centro muro triangulo cambio trueno'], 5: ['rnrng', 'voltaje', 'pared rondo filtrado contra corner doblepared ultima faltalado zigzag asedio'],
  6: ['nnrgg', 'colmillo', 'escalera centro muro falta cambio diagonal lejana asalto contra ultima'], 7: ['rngng', 'magma', 'triangulo doblepared faltalado corner filtrado zigzag trueno banda lejana asedio'],
  8: ['gnngg', 'tormenta', 'cambio rondo falta centro ultima escalera muro contra asedio final'] };
const at = m => { const n = 2 + [0, 0, .5, 1, 1.25, 1.5, 1.75, 2, 2][m]; return { regate: n, pase: n, tiro: n, defensa: n }; }; // nivel con el que se suele llegar
const fuerza = (m, r) => Math.round(-4 + (m - 2) * .9 + r / 4 * (6 - (m - 2) * .1)), HUECOS = ['aa', 'pa', 'pa', 'aa', 'paa', 'paa'];
const meta = (m, r) => r === 5 ? 58 - (m - 2) * 3 : 78 - (m - 2) * 2 - r * (6 - (m - 2) * .15); // acierto buscado, en %
// paradas: segundos que tarda el balon. El jugador simulado no sirve para compararlas, asi que bajan poco a poco; menos de .9 es demasiado para un nino
const vuelo = (m, r) => Math.round(Math.max(.9, r === 5 ? 1.12 - .035 * (m - 2) : 1.2 - .03 * (m - 2) - .035 * r) * 100) / 100;
module.exports = { M, at, fuerza, meta, RIV };
const r1 = x => Math.round(x * 10) / 10, lim = (x, a, b) => Math.max(a, Math.min(b, x));
function mueve(f, rnd, dur) { const [, yo, el] = F[f], q = rnd() < .5 && f !== 'corner' ? -1 : rnd() < .5 ? -1 : 1, j = f === 'corner' ? .8 : 1.3, k = a => (rnd() * 2 - 1) * a, fijo = ['corner', 'falta'].includes(f), dz = fijo ? 0 : -dur * 1.2, X = x => r1(lim(q * x, -10.3, 10.3)), sx = k(fijo ? 0 : 1), falta = f.startsWith('falta');
  const Y = yo.map(([x, z, ...w], i) => { const a = i || !fijo ? k(j) : 0, b = i || !fijo ? k(j) : 0; return [X(x + a + sx), r1(Math.max(.8, z + b + (z > 12 ? dz : 0))), ...w.map(([u, v]) => [X(u + a + sx), r1(Math.max(5, v + b * .5))])]; });
  let E = el.map(([x, z], i) => { const b = falta && i < 4 ? [0, 0] : [k(j), k(j)]; return [X(x + b[0] + sx), r1(Math.max(3.5, z + b[1] + (z > 12 ? dz : 0)))]; });
  if (dur > 1.2 && E.length > 2) E.splice(Math.floor(rnd() * E.length), 1); if (dur < -1.2 && E.length < 6) { const o = Y[1 + Math.floor(rnd() * (Y.length - 1))]; E.push([r1(o[0] * .7), r1(Math.max(4, o[1] - 4))]); }
  const cerca = (a, b, l) => a.some((p, i) => b.some((u, h) => (a !== b || i < h) && Math.hypot(p[0] - u[0], p[1] - u[1]) < l)); if (cerca(Y, Y, 2.6) || cerca(E, Y, 1.7) || (!falta && cerca(E, E, 1.6))) return null; return { yo: Y, el: E }; }
// rehace las jugadas que se quedan a mas de 9 puntos de lo previsto, con otras formaciones que el mapa no use ya
function repasa(m, fich) { const r = JSON.parse(fs.readFileSync(fich)), N = Nino(500 + m), [cl, jefe] = M[m], A = at(m), usa = new Set(Object.values(r.out).filter(d => d.tipo === 'ataque').map(d => d.nombre)), libres = Object.keys(F).filter(k => !usa.has(k) && !k.startsWith('falta') && k !== 'corner'), T0 = Date.now();
  for (const q of r.inf) { if (q[1] === 'parada') continue; const [id, k0] = q, R0 = id[2] === 'j' ? 5 : +id[3] - 1, f = R0 === 5 ? m - 1 : fuerza(m, R0), c = R0 === 5 ? jefe : RIV[cl[R0]], obj = meta(m, R0); if (q.length > 3 && Math.abs(q[4] - obj) <= 9 && q[5] >= 15) continue; let mejor = q.length > 3 ? { e: Math.abs(q[4] - obj) + Math.max(0, 16 - q[5]) * 1.5 } : { e: 99 };
    for (const k of [k0, ...libres]) { let dur = -1; for (let v = 0; v < 7 && Date.now() - T0 < 400000; v++) { const d = mueve(k, N.rnd, dur); if (!d) continue; const p = N.ataque(d, A, f, c, .5, 14).p; if (Math.abs(p - obj) > 15) { dur = lim(dur + (p < obj ? .5 : -.5), -2.5, 3); continue; } if (N.directo(d, A, f, c, .5) > 40 || !R.plan(J.crear({ ...d, tipo: 'ataque' }, A, f, c, 0, N.rnd))) continue; const a = N.ataque(d, A, f, c, .5, 44), w = N.ataque(d, A, f, c, 1, 24), e = Math.abs(a.p - obj) + Math.max(0, 16 - w.p) * 1.5; if (e < mejor.e) mejor = { e, k, d, a, w }; if (mejor.e <= 7) break; } if (mejor.e <= 7) break; }
    if (mejor.d) { r.out[id] = { tipo: 'ataque', nombre: mejor.k, ...mejor.d }; if (mejor.k !== k0) libres.splice(libres.indexOf(mejor.k), 1); q.splice(1, 9, mejor.k, 'f' + f, obj, mejor.a.p, mejor.w.p, 'rehecha'); } console.log('repaso', q.join(' ')); }
  const orden = {}; HUECOS.forEach((h, i) => [...h].forEach((_, j) => { const id = `m${m}${i === 5 ? 'j' : 'r' + (i + 1)}${'abc'[j]}`; if (!r.out[id]) throw new Error('falta ' + id); orden[id] = r.out[id]; })); r.out = orden; fs.writeFileSync(fich, JSON.stringify(r)); }
// rehace las jugadas que se le indican, con mas repeticiones y un suelo del 18 % de acierto con mal pulso
function rehaz(id, fich, otra = 0) { const m = +id[1], r = JSON.parse(fs.readFileSync(fich)), N = Nino([...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 9973 + otra * 77), [cl, jefe] = M[m], A = at(m), R0 = id[2] === 'j' ? 5 : +id[3] - 1, f = R0 === 5 ? m - 1 : fuerza(m, R0), c = R0 === 5 ? jefe : RIV[cl[R0]], obj = meta(m, R0), k0 = r.out[id].nombre, usa = Object.values(r.out).filter(d => d.tipo === 'ataque').map(d => d.nombre), ks = [k0, ...Object.keys(F).filter(k => !usa.includes(k) && !k.startsWith('falta') && k !== 'corner')], T0 = Date.now(); let mejor = { e: 99 }, dur = -1.5;
  for (let v = 0; v < 90 && Date.now() - T0 < 105000; v++) { const k = ks[Math.floor(v / 6) % ks.length], d = mueve(k, N.rnd, dur); if (!d) continue; const p = N.ataque(d, A, f, c, .5, 14).p; if (Math.abs(p - obj) > 17) { dur = lim(dur + (p < obj ? .4 : -.4), -2.5, 2); continue; } if (N.ataque(d, A, f, c, 1, 16).p < 18 || N.directo(d, A, f, c, .5) > 40 || !R.plan(J.crear({ ...d, tipo: 'ataque' }, A, f, c, 0, N.rnd))) continue;
    const a = N.ataque(d, A, f, c, .5, 60).p, w = N.ataque(d, A, f, c, 1, 50).p, e = Math.abs(a - obj) + Math.max(0, 18 - w) * 1.5; if (e < mejor.e) mejor = { e, k, d, a, w }; if (e <= 6) break; }
  if (!mejor.d) throw new Error('sin candidata ' + id); fs.writeFileSync(fich.replace('.json', '-' + id + '.json'), JSON.stringify({ id, d: { tipo: 'ataque', nombre: mejor.k, ...mejor.d } })); console.log('rehaz', id, k0, '->', mejor.k, 'busca', obj, 'sale', mejor.a, mejor.w); }
function disena(m) { const N = Nino(100 + m), [cl, jefe, fs0] = M[m], fo = fs0.split(' '), out = {}, inf = []; let nf = 0, np = 0; const A = at(m);
  HUECOS.forEach((h, r) => [...h].forEach((t, i) => { const c = r === 5 ? jefe : RIV[cl[r]], f = r === 5 ? m - 1 : fuerza(m, r), id = `m${m}${r === 5 ? 'j' : 'r' + (r + 1)}${'abc'[i]}`;
    if (t === 'p') { const k = (m - 2) / 6, ef = r1(.6 + r * .3 + k * 1.4), x = 2.6 + .5 * k + r * .05, l = (N.rnd() < .5 ? -1 : 1) * r1(1 + N.rnd() * 4); const d = { tipo: 'parada', nombre: PARA[((m - 2) * 5 + np++) % PARA.length], de: [l, r1(16 + N.rnd() * 3)], a: [[-x, .5], [x, .5], [-x + .2, 2], [x - .2, 2]].concat(m > 4 ? [[0, 2.2]] : []).map(q => q.map(r1)), dura: vuelo(m, r), efecto: ef }; out[id] = d; inf.push([id, 'parada', '', N.parada(d, A, .35), N.parada(d, A, .7)]); return; }
    const k = fo[nf++], obj = meta(m, r); let dur = 0, mejor = null; const T0 = Date.now();
    for (let v = 0; v < 26 && Date.now() - T0 < 75000; v++) { const d = mueve(k, N.rnd, dur); if (!d) continue; const p = N.ataque(d, A, f, c, .5, 14); if (Math.abs(p.p - obj) > 17) { dur = lim(dur + (p.p < obj ? .5 : -.5), -2.5, 3); continue; }
      const dir = k.startsWith('falta') ? 0 : N.directo(d, A, f, c, .5); if (dir > 40) { dur -= .3; continue; } if (!R.plan(J.crear({ ...d, tipo: 'ataque' }, A, f, c, 0, N.rnd))) continue; const q = N.ataque(d, A, f, c, .5, 44), w = N.ataque(d, A, f, c, 1, 24); const e = Math.abs(q.p - obj) + Math.max(0, 16 - w.p) * 1.5; if (!mejor || e < mejor.e) mejor = { e, d, q, w, dir }; if (e <= 7) break; dur += q.p < obj ? .3 : -.3; }
    if (!mejor) { inf.push([id, k, 'SIN CANDIDATA']); return; } out[id] = { tipo: 'ataque', nombre: k, ...mejor.d }; inf.push([id, k, 'f' + f, obj, mejor.q.p, mejor.w.p, 'toques ' + r1(mejor.q.t), 'directo ' + mejor.dir]); console.log(inf[inf.length - 1].join(' ')); }));
  return { out, inf }; }
if (require.main === module) {
  if (process.argv[2] === 'junta') { const usa = {}, L = []; for (let m = 2; m <= 8; m++) { const { out } = JSON.parse(fs.readFileSync(path.join(process.argv[3], `mapa-${m}.json`))); for (const g of fs.readdirSync(process.argv[3])) if (g.startsWith(`mapa-${m}-`)) { const q = JSON.parse(fs.readFileSync(path.join(process.argv[3], g))); out[q.id] = q.d; } L.push(`  // mapa ${m}`); for (const [id, d] of Object.entries(out)) { if (d.tipo === 'parada') d.dura = vuelo(m, id[2] === 'j' ? 5 : +id[3] - 1); if (d.tipo === 'ataque') { const k = d.nombre; if (!F[k]) throw new Error('formacion ' + k); d.nombre = F[k][0][(usa[k] = (usa[k] ?? -1) + 1) % F[k][0].length]; } L.push(`  ${id}: ${JSON.stringify(d)},`); } }
    fs.writeFileSync(path.join(__dirname, '../js/jugadas.js'), `// Jugadas de los mapas 2 a 8, creadas con pruebas/disena.js. Mismo formato que en datos.js: r1 a r5 son los rivales y j el jefe.\nconst JUGADAS = {\n${L.join('\n')}\n};\nif (typeof module !== 'undefined') module.exports = JUGADAS;\n`); console.log('jugadas.js', Object.keys(usa).length, 'formaciones'); }
  else if (process.argv[2] === 'rehaz') rehaz(process.argv[3], process.argv[4], +process.argv[5] || 0);
  else if (process.argv[2] === 'repasa') repasa(+process.argv[3], process.argv[4]);
  else { const r = disena(+process.argv[2]); console.log(r.inf.map(q => q.join(' ')).join('\n')); fs.writeFileSync(process.argv[3], JSON.stringify(r)); } }
