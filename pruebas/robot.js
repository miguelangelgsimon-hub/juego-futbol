// Jugador automatico: busca la jugada mas corta simulando la fisica real. Lo usan las demas pruebas.
(function (g) {
  const J = typeof Jugada !== 'undefined' ? Jugada : require('../js/jugada.js'), copia = e => JSON.parse(JSON.stringify(e));
  const corre = e => { let k = 0; while (!['piensa', 'fin'].includes(e.fase) && k++ < 900) J.paso(e, 1 / 60); return e; };
  function trazo(S, E, c) { const L = Math.hypot(E.x - S.x, E.z - S.z), nx = -(E.z - S.z) / L, nz = (E.x - S.x) / L; return Array.from({ length: 9 }, (_, i) => { const s = i / 8, w = 4 * s * (1 - s) * c * L; return { x: S.x + (E.x - S.x) * s + nx * w, y: i === 8 ? E.y || 0 : 0, z: S.z + (E.z - S.z) * s + nz * w }; }); }
  const prueba = (e, o) => { const q = copia(e); return J.lanzar(q, trazo(q.b, o.E, o.c), o.f) ? corre(q) : Object.assign(q, { fin: 'nulo', fase: 'fin' }); };
  const T = []; for (const x of [-3.3, 3.3, -2.3, 2.3]) for (const y of [.4, 2.1]) for (const c of [0, .1, -.1, .2, -.2]) for (const f of [1, .5]) T.push({ E: { x, y, z: 0 }, c, f, tiro: 1 });
  function pases(e) { const o = []; e.yo.forEach((j, i) => { if (i !== e.con) for (const dz of [0, -2, -4]) for (const c of [0, .13, -.13]) for (const f of [.9, .3, .05]) if (j.z + dz > 1) o.push({ E: { x: j.x, y: 0, z: j.z + dz }, c, f }); });
    if (e.reg && !e.cab) for (let a = 0; a < 6; a++) o.push({ E: { x: e.b.x + Math.sin(a * 1.047) * 3.4, y: 0, z: Math.max(3.1, e.b.z - Math.cos(a * 1.047) * 3.4) }, c: 0, f: .5, reg: 1 }); return o; }
  const firme = (e, o, n) => [[.4, 0], [-.4, 0], [0, .12], [0, -.12]].filter(([d, f]) => { const q = prueba(e, { ...o, E: { ...o.E, x: o.E.x + d }, f: Math.max(0, Math.min(1, o.f + f)) }); return q.fin === 'gol' || (!o.tiro && q.fase === 'piensa'); }).length >= n;
  // busqueda en anchura: en cada toque guarda las mejores situaciones
  function plan(e, prof = 6, margen = 3, haz = 7) {
    let N = [{ e, p: [] }]; for (let n = 0; n < prof; n++) {
      for (const q of N) for (const o of T) if (Math.hypot(q.e.b.x, q.e.b.z) < 19 && prueba(q.e, o).fin === 'gol' && firme(q.e, o, margen)) return [...q.p, o];
      const M = []; for (const q of N) for (const o of pases(q.e)) { const r = prueba(q.e, o); if (r.fase !== 'piensa') continue; const j = r.yo[r.con], l = Math.min(4, ...r.el.map(d => Math.hypot(d.x - j.x, d.z - j.z))); M.push({ e: r, p: [...q.p, o], de: q.e, o, n: -Math.hypot(j.x, j.z - 7) + l * 1.5 + (r.cab ? 2 : 0) }); }
      M.sort((a, b) => b.n - a.n); N = []; const vis = new Set(); for (const m of M) { const k = m.e.con + ',' + Math.round(m.e.b.x) + ',' + Math.round(m.e.b.z); if (vis.has(k)) continue; vis.add(k); if (firme(m.de, m.o, margen)) N.push(m); if (N.length >= haz) break; }
      if (!N.length) return null; } return null;
  }
  g.Robot = { plan, trazo, corre, copia, prueba }; if (typeof module !== 'undefined') module.exports = g.Robot;
})(typeof window !== 'undefined' ? window : globalThis);
