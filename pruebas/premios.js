// node pruebas/premios.js : premios de cofres y mapas, habilidades en los mapas 2, 4 y 6, y partidas antiguas
const D = require('../js/datos.js'); while (D.mapas.length < 8) D.mapas.push({ ...D.mapas[0], nombre: 'Mapa ' + (D.mapas.length + 1) }); // mapas simulados
const L = require('../js/logica.js'), J = require('../js/jugada.js'), R = require('./robot.js'), falla = t => { throw new Error(t); };
const gana = (p, i, oro, todos) => { L.entrar(p, i); p.m.oro = oro; p.m.g = p.m.g.map(f => f.map(c => todos && '123'.includes(c) ? '.' : c)); let x, y; p.m.g.forEach((f, r) => f.forEach((c, k) => { if (c === 'B') { x = k; y = r; } })); return L.cerrar(p, L.duelo(p, 'B', x, y)); };
let p = L.nueva(); for (let i = 0; i < 8; i++) { const tres = i === 0, f = gana(p, i, tres ? 2 : 0, tres); if (f.estrellas !== (tres ? 3 : 1)) falla('estrellas'); const q = p.pend, antes = p.premios.length, hab = [1, 3, 5].includes(i);
  if (q.op.length !== 3 || new Set(q.op).size !== 3 || q.op.some(k => p.premios.includes(k))) falla('opciones'); if (q.n !== (tres ? 2 : 1) || q.hab.length !== (hab ? 2 : 0)) falla(`mapa ${i + 1}: ${JSON.stringify(q)}`);
  if (L.elegir(p, 'nada')) falla('eleccion invalida'); const a = q.op[0]; L.elegir(p, a); if (L.elegir(p, a)) falla('repetido'); if (tres) L.elegir(p, q.op[0]); if (hab) { if (!p.pend) falla('falta habilidad'); L.elegir(p, q.hab[1]); } if (p.pend || p.premios.length - antes !== (tres ? 2 : 1)) falla('cuenta'); }
if (p.hab.length !== 3 || new Set(p.hab).size !== 3) falla('habilidades'); gana(p, 1, 0, false); if (p.pend.hab.length) falla('repetir un mapa no da habilidad');
// cofres: nunca repiten; con todo conseguido dan madera; el mapa sin nada que ofrecer no bloquea
p = L.nueva(); L.entrar(p, 0); let n = 0; const cofre = () => { p.m.g[p.m.y][p.m.x + 1] = 'C'; const e = L.paso(p, p.m.x + 1, p.m.y); L.paso(p, p.m.x - 1, p.m.y); p.m.pasos = 0; return e.find(z => z.t === 'cofre').o.k; }; while (cofre()) if (++n > 50) falla('cofre infinito');
if (n !== Object.keys(D.premios).length || new Set(p.premios).size !== n || p.m.madera !== 2) falla('cofres ' + n); gana(p, 0, 0, false); if (p.pend) falla('premio vacio');
// partida antigua: el equipo pasa a sumar, sin perder nada
const v = L.alDia({ v: 3, estrellas: [1], h: { nivel: 3, xp: 5, puntos: 1, at: { regate: 2, pase: 2, tiro: 3, defensa: 2 }, eq: { tiro: { r: 2 } } }, m: null }); if (v.h.at.tiro !== 6 || v.h.eq || !Array.isArray(v.premios)) falla('partida antigua');
v.m = {}; if (L.mejorar(v, 'pase')) falla('no se mejora a mitad de mapa'); v.m = null; if (!L.mejorar(v, 'pase')) falla('mejorar');
// cada habilidad cambia la fisica
const at = h => ({ regate: 2, pase: 2, tiro: 2, defensa: 2, hab: h ? [h] : [] }), tiro = h => { const e = J.crear(D.jugadas.primero, at(h), 0, 'robot', 0); J.lanzar(e, [{ x: 3, y: 1, z: 0 }], 1); return e.tr.L / e.tr.T; }; if (Math.abs(tiro('supertiro') / tiro() - 1.15) > 1e-6) falla('supertiro');
if (J.crear(D.jugadas.primero, at('doble'), 0, 'robot', 0).reg !== 2) falla('doble');
const para = (h, d) => { const e = J.crear({ ...D.jugadas.despeja, a: [[2, 1]] }, at(h), 0, 'robot', 0); while (e.fase !== 'fin') { if (e.fase === 'vuela' && !e.por.salta) J.saltar(e, 2 - d, 1); J.paso(e, 1 / 60); } return e.fin; }; if (para('', 1.2) !== 'encajado' || para('manos', 1.2) !== 'parada') falla('manos');
const pasa = (h, d) => { const e = J.crear({ tipo: 'ataque', yo: [[0, 20], [d, 12]], el: [] }, at(h), 0, 'robot', 0); J.lanzar(e, [{ x: 0, y: 0, z: 8.5 }], 1); e.tr.para = -1; let r = 'no'; while (e.fase === 'vuela') { J.paso(e, 1 / 60); if (e.fase === 'piensa') r = 'si'; } return r; }; if (pasa('', 1.35) !== 'no' || pasa('iman', 1.35) !== 'si') falla('iman');
console.log('premios, habilidades, cofres, partida antigua: bien');
