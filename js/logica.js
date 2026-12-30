// Reglas del juego, sin dibujo ni pantalla: se pueden probar con Node.
const Logica = (D => {
  const R = { corazones: 5, llaves: 3, gracia: 12, techo: 4, pasosDano: 3, puente: 3, zumo: 2, intentos: 3 };
  let azar = Math.random;
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const elige = a => a[Math.floor(azar() * a.length)];

  const nueva = () => ({ v: 3, personaje: null, tutorial: false, abierto: 0, estrellas: D.mapas.map(() => 0), aprendido: false,
    h: { nivel: 1, xp: 0, puntos: 0, at: { regate: 2, pase: 2, tiro: 2, defensa: 2 } }, premios: [], look: {}, hab: [], visto: {}, pend: null, m: null });
  // partidas guardadas con versiones anteriores: el equipo de los cofres pasa a sumar como nivel
  function alDia(p) {
    const n = nueva(); for (const k of ['premios', 'look', 'hab', 'visto', 'pend']) if (p[k] === undefined) p[k] = n[k];
    if (p.h.eq) { for (const a in p.h.eq) p.h.at[a] += p.h.eq[a].r + 1; delete p.h.eq; }
    if (p.m && p.m.fuego === undefined) p.m.fuego = p.m.oro;
    return p;
  }

  function entrar(p, i) {
    const g = D.mapas[i].plano.map(f => f.split(''));
    let x, y;
    g.forEach((f, r) => f.forEach((c, k) => { if (c === 'S') { x = k; y = r; f[k] = '.'; } }));
    p.m = { i, g, x, y, pasos: 0, vida: R.corazones, madera: 0, ganados: 0, oro: 0, fuego: 0, dano: 0 };
  }
  const celda = (m, x, y) => (m.g[y] || [])[x] || '#';
  const solida = c => '#T~'.includes(c);
  // primera fila cubierta por la tormenta
  function filaTormenta(m) {
    const n = m.g.length, cada = D.mapas[m.i].tormenta;
    return m.pasos < R.gracia ? n : Math.max(R.techo, n - 1 - Math.floor((m.pasos - R.gracia) / cada));
  }
  function pasosParaAvance(m) {
    if (m.pasos < R.gracia) return R.gracia - m.pasos;
    if (filaTormenta(m) <= R.techo) return 0;
    const cada = D.mapas[m.i].tormenta;
    return cada - (m.pasos - R.gracia) % cada;
  }
  // camino mas corto; rivales, jefe y puerta solo pueden ser el destino
  function camino(m, tx, ty) {
    if (solida(celda(m, tx, ty))) return null;
    const k = (x, y) => y * 50 + x, de = new Map([[k(m.x, m.y), null]]), cola = [[m.x, m.y]];
    while (cola.length) {
      const [x, y] = cola.shift();
      if (x === tx && y === ty) {
        const r = []; let c = k(x, y);
        while (de.get(c) !== null) { r.unshift([c % 50, Math.floor(c / 50)]); c = de.get(c); }
        return r;
      }
      for (const [a, b] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) {
        const u = x + a, v = y + b, c = celda(m, u, v);
        if (de.has(k(u, v)) || solida(c)) continue;
        if ('123B='.includes(c) && !(u === tx && v === ty)) continue;
        de.set(k(u, v), k(x, y)); cola.push([u, v]);
      }
    }
    return null;
  }
  // n premios al azar que aun no tenga
  function sortea(p, n) { const q = Object.keys(D.premios).filter(k => !p.premios.includes(k)), r = []; while (r.length < n && q.length) r.push(q.splice(Math.floor(azar() * q.length), 1)[0]); return r; }
  function cofre(p) { const [k] = sortea(p, 1); if (k) p.premios.push(k); else p.m.fuego++; return { k }; }
  // Da un paso a una casilla contigua. Devuelve la lista de sucesos.
  function paso(p, x, y) {
    const m = p.m, c = celda(m, x, y), ev = [];
    if (Math.abs(x - m.x) + Math.abs(y - m.y) !== 1 || solida(c)) return [{ t: 'nada' }];
    if ('123B'.includes(c)) return [{ t: 'duelo', c, x, y }];
    if (c === '=') {
      if (m.ganados < R.llaves) return [{ t: 'cerrada', faltan: R.llaves - m.ganados }];
      m.g[y][x] = '.'; ev.push({ t: 'puerta' });
    }
    m.x = x; m.y = y; m.pasos++;
    if (c === 'M') { m.madera++; ev.push({ t: 'madera', x, y }); }
    const lleno = c === 'E' && m.vida >= R.corazones; // con todos los corazones, el zumo no se gasta
    if (lleno) ev.push({ t: 'lleno' }); else if (c === 'E') { const n = Math.min(R.zumo, R.corazones - m.vida); m.vida += n; ev.push({ t: 'zumo', n, x, y }); }
    if (c === 'G') { m.oro++; m.fuego++; ev.push({ t: 'oro', x, y }); }
    if (c === 'C') ev.push({ t: 'cofre', o: cofre(p) });
    if ('MEGC'.includes(c) && !lleno) m.g[y][x] = '.';
    if (y >= filaTormenta(m)) {
      if (++m.dano >= R.pasosDano) { m.dano = 0; m.vida--; ev.push({ t: 'rayo' }); }
    } else m.dano = 0;
    if (m.vida <= 0) ev.push({ t: 'derrota' });
    return ev;
  }
  // agua donde un puente sirve para algo: al lado de un balon dorado o de un cofre
  const util = (m, x, y) => celda(m, x, y) === '~' && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => 'GC'.includes(celda(m, x + a, y + b)));
  function puente(p, x, y) {
    const m = p.m;
    if (!util(m, x, y) || m.madera < R.puente || Math.abs(x - m.x) + Math.abs(y - m.y) !== 1) return false;
    m.madera -= R.puente; m.g[y][x] = 'H'; return true;
  }

  // un duelo son varias jugadas seguidas; hay 3 intentos por jugada; al gastarlos se pierde un corazon
  function duelo(p, c, x, y) {
    const M = D.mapas[p.m.i], jefe = c === 'B';
    const q = jefe && D.jefePorMapa[Math.min(p.m.i, D.jefePorMapa.length - 1)], r = jefe ? { ...D.jefes[M.jefe], reloj: q.reloj, nota: `${D.jefes[M.jefe].nota} Aquí tienes ${q.reloj} segundos para cada toque.` } : D.rivales[c];
    return { c, x, y, jefe, r, f: jefe ? q.f : M.duelos[`${x},${y}`].f, it: 0, js: M.duelos[`${x},${y}`].js, n: 0 };
  }
  const atributos = p => ({ ...p.h.at, hab: p.hab.slice() });
  function resultado(p, d, bien) { if (bien) { d.n++; d.it = 0; return d.n >= d.js.length ? 'gana' : 'otra'; } if (++d.it < R.intentos) return 'repite'; d.it = 0; p.m.vida--; return p.m.vida <= 0 ? 'derrota' : 'corazon'; }
  const xpNivel = n => 20 + 10 * (n - 1);
  function cerrar(p, d) {
    const m = p.m;
    m.g[d.y][d.x] = '.'; if (!d.jefe) m.ganados++;
    let sube = 0; p.h.xp += d.r.xp;
    while (p.h.xp >= xpNivel(p.h.nivel)) { p.h.xp -= xpNivel(p.h.nivel); p.h.nivel++; p.h.puntos++; sube++; }
    const out = { gana: true, sube, jefe: d.jefe };
    if (d.jefe) {
      const todos = !m.g.some(f => f.some(c => '123'.includes(c)));
      out.logros = [true, m.oro >= 2, todos];
      out.estrellas = out.logros.filter(Boolean).length;
      const nuevo = !p.estrellas[m.i];
      p.estrellas[m.i] = Math.max(p.estrellas[m.i], out.estrellas);
      p.abierto = Math.max(p.abierto, Math.min(D.mapas.length - 1, m.i + 1));
      out.mapa = m.i; p.m = null;
      const ganados = p.estrellas.filter(Boolean).length, h = Object.keys(D.habilidades).filter(k => !p.hab.includes(k));
      p.pend = { n: out.estrellas === 3 ? 2 : 1, op: sortea(p, 3), hab: nuevo && [2, 4, 6].includes(ganados) ? h.slice(0, 2) : [] }; if (!p.pend.op.length && !p.pend.hab.length) p.pend = null;
    }
    return out;
  }
  // premio elegido tras un mapa; devuelve si la eleccion era valida
  function elegir(p, k) {
    const q = p.pend; if (!q) return false;
    if (q.op.includes(k)) { p.premios.push(k); q.op = q.op.filter(z => z !== k); if (--q.n <= 0) q.op = []; }
    else if (q.hab.includes(k)) { p.hab.push(k); q.hab = []; } else return false;
    if (!q.op.length && !q.hab.length) p.pend = null; return true;
  }
  const poner = (p, k) => { p.look = { ...p.look, [D.premios[k].tipo]: k }; };
  // los puntos de nivel solo se reparten entre mapas
  function mejorar(p, a) { if (!p.m && p.h.puntos > 0 && a in p.h.at) { p.h.puntos--; p.h.at[a]++; return true; } return false; }
  return { R, nueva, entrar, celda, solida, alDia, sortea, elegir, poner, filaTormenta, pasosParaAvance, camino, paso, puente, util, duelo, atributos, resultado, cerrar, mejorar, xpNivel, ponAzar: f => azar = f };
})(typeof DATOS !== 'undefined' ? DATOS : require('./datos.js'));
if (typeof module !== 'undefined') module.exports = Logica;
