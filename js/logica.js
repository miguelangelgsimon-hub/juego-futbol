// Reglas del juego, sin dibujo ni pantalla: se pueden probar con Node.
const Logica = (D => {
  const R = { corazones: 5, llaves: 3, gracia: 12, techo: 4, pasosDano: 3, puente: 3, zumo: 2, intentos: 3 };
  let azar = Math.random;
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const elige = a => a[Math.floor(azar() * a.length)];

  const nueva = () => ({ v: 3, personaje: null, tutorial: false, abierto: 0, estrellas: D.mapas.map(() => 0), aprendido: false,
    h: { nivel: 1, xp: 0, puntos: 0, at: { regate: 2, pase: 2, tiro: 2, defensa: 2 } }, premios: [], look: {}, hab: [], visto: {}, pend: null, monedas: 0, bolsa: { fuego: 0, corazon: 0, madera: 0 }, m: null });
  // partidas guardadas con versiones anteriores: el equipo de los cofres pasa a sumar como nivel
  function alDia(p) {
    const n = nueva(); for (const k of ['premios', 'look', 'hab', 'visto', 'pend']) if (p[k] === undefined) p[k] = n[k];
    if (p.h.eq) { for (const a in p.h.eq) p.h.at[a] += p.h.eq[a].r + 1; delete p.h.eq; }
    p.estrellas = p.estrellas || []; if (p.monedas === undefined) { p.monedas = D.monedas.estrella * p.estrellas.reduce((a, b) => a + b, 0); p.bolsa = n.bolsa; }
    while (p.estrellas.length < D.mapas.length) p.estrellas.push(0); // mapas nuevos: se abre el siguiente al ultimo superado
    const k = p.estrellas.findIndex(e => !e); p.abierto = Math.max(p.abierto || 0, k < 0 ? D.mapas.length - 1 : k);
    if (p.m && p.m.fuego === undefined) p.m.fuego = p.m.oro;
    return p;
  }

  function entrar(p, i) {
    const g = D.mapas[i].plano.map(f => f.split(''));
    let x, y;
    g.forEach((f, r) => f.forEach((c, k) => { if (c === 'S') { x = k; y = r; f[k] = '.'; } }));
    p.m = { i, g, x, y, pasos: 0, vida: R.corazones, madera: 0, ganados: 0, oro: 0, fuego: 0, dano: 0 };
    for (const k in p.bolsa) while (p.bolsa[k] > 0) { p.bolsa[k]--; aplica(p.m, k); } // ayudas compradas antes de empezar
  }
  // tienda. Una ayuda se usa en el mapa que esta a medias; si no hay ninguno, espera al siguiente
  const aplica = (m, k) => { if (k === 'fuego') m.fuego++; if (k === 'corazon') m.vida++; if (k === 'madera') m.madera += R.puente; };
  function sirve(p, k) { const m = p.m; return !m ? p.bolsa[k] < D.ayudas[k].tope : k === 'corazon' ? m.vida <= R.corazones : k === 'madera' ? m.madera < R.puente && !m.g.some(f => f.includes('H')) : m.fuego < D.ayudas.fuego.tope + 2; }
  const precio = k => D.ayudas[k] ? D.ayudas[k].precio : D.precios[D.premios[k].tipo];
  function comprar(p, k) { const c = precio(k); if (!(p.monedas >= c)) return false; if (D.ayudas[k]) { if (!sirve(p, k)) return false; p.m ? aplica(p.m, k) : p.bolsa[k]++; } else { if (p.premios.includes(k)) return false; p.premios.push(k); } p.monedas -= c; return true; }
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
    const monedas = D.monedas[d.jefe ? 'jefe' : 'rival']; p.monedas += monedas; const out = { gana: true, sube, jefe: d.jefe, monedas };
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
  // codigo para recuperar un perfil en otro movil: nombre, nivel, monedas, estrellas, premios y habilidades. No guarda un mapa a medias
  const LETRAS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', AT = ['regate', 'pase', 'tiro', 'defensa'], BO = ['fuego', 'corazon', 'madera'], VI = ['M', 'E', 'G', 'F', 'U'], HU = ['baile', 'espalda', 'cabeza', 'botas', 'estela', 'balon', 'equipacion'];
  const suma = b => { let c = 0xffff; for (const x of b) { c ^= x << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xffff : c << 1 & 0xffff; } return c; };
  const bits = (lista, si) => { const b = Array(Math.ceil(lista.length / 8)).fill(0); lista.forEach((k, i) => { if (si(k)) b[i >> 3] |= 1 << i % 8; }); return [b.length, ...b]; };
  function aCodigo(nombre, p) {
    const pr = Object.keys(D.premios), dos = n => [Math.min(65535, n) >> 8, Math.min(65535, n) & 255], n = [...new TextEncoder().encode(nombre)];
    const b = [1, D.personajes.findIndex(q => q[0] === p.personaje) + 1, p.h.nivel, ...dos(p.h.xp), p.h.puntos, ...AT.map(a => p.h.at[a]), ...dos(p.monedas), ...BO.map(k => p.bolsa[k]), (p.tutorial ? 1 : 0) | (p.aprendido ? 2 : 0), ...bits(VI, k => p.visto[k]), p.estrellas.length, ...p.estrellas, ...bits(pr, k => p.premios.includes(k)), ...HU.map(h => pr.indexOf(p.look[h]) + 1), ...bits(Object.keys(D.habilidades), k => p.hab.includes(k)), n.length, ...n];
    b.push(...dos(suma(b))); let t = '', v = 0, k = 0; for (const x of b) { v = v << 8 | x; k += 8; while (k >= 5) { k -= 5; t += LETRAS[v >> k & 31]; } v &= (1 << k) - 1; } if (k) t += LETRAS[v << 5 - k & 31];
    return t.match(/.{1,4}/g).join('-');
  }
  function deCodigo(txt) { // devuelve { nombre, p } o null si el codigo esta mal
    const t = txt.toUpperCase().replace(/[^A-Z0-9]/g, ''), b = []; let v = 0, k = 0; for (const c of t) { const q = LETRAS.indexOf(c); if (q < 0) return null; v = v << 5 | q; k += 5; if (k >= 8) { k -= 8; b.push(v >> k & 255); v &= (1 << k) - 1; } }
    if (b.length < 20 || b[0] !== 1 || suma(b.slice(0, -2)) !== (b[b.length - 2] << 8 | b[b.length - 1])) return null;
    let i = 1; const u = () => b[i++], dos = () => u() << 8 | u(), mascara = l => { const n = u(), m = b.slice(i, i += n); return l.filter((_, j) => m[j >> 3] >> j % 8 & 1); }, pr = Object.keys(D.premios), p = nueva();
    const per = u(); p.personaje = per ? D.personajes[per - 1]?.[0] || null : null; p.h.nivel = u(); p.h.xp = dos(); p.h.puntos = u(); for (const a of AT) p.h.at[a] = u(); p.monedas = dos(); for (const q of BO) p.bolsa[q] = u(); const f = u(); p.tutorial = !!(f & 1); p.aprendido = !!(f & 2); for (const q of mascara(VI)) p.visto[q] = 1;
    p.estrellas = Array.from({ length: u() }, () => Math.min(3, u())); p.premios = mascara(pr); for (const h of HU) { const q = pr[u() - 1]; if (q && p.premios.includes(q)) p.look[h] = q; } p.hab = mascara(Object.keys(D.habilidades)); const nombre = new TextDecoder().decode(new Uint8Array(b.slice(i + 1, i + 1 + b[i]))); return { nombre, p: alDia(p) };
  }
  return { sirve, precio, comprar, aCodigo, deCodigo, R, nueva, entrar, celda, solida, alDia, sortea, elegir, poner, filaTormenta, pasosParaAvance, camino, paso, puente, util, duelo, atributos, resultado, cerrar, mejorar, xpNivel, ponAzar: f => azar = f };
})(typeof DATOS !== 'undefined' ? DATOS : require('./datos.js'));
if (typeof module !== 'undefined') module.exports = Logica;
