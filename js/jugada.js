// Fisica e inteligencia de las jugadas, sin pantalla. Metros y segundos. Porteria rival en z=0; se ataca hacia z negativas.
const Jugada = (() => {
  const G = { medio: 4, alto: 2.7, ancho: 11, fondo: 34 }, g = 9.8, PREP = .16;
  const lim = (x, a, b) => Math.max(a, Math.min(b, x)), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const CLASE = { robot: { v: 0, r: .05 }, ninja: { v: .6, r: 0 }, gigante: { v: -.6, r: .3 }, nubarron: { v: .4, r: .05 },
    zarza: { v: 0, r: .22 }, duna: { v: .25, r: .1 }, escarcha: { v: .6, r: 0 }, voltaje: { v: .7, r: 0 }, colmillo: { v: .3, r: .15 }, magma: { v: 0, r: .3 }, tormenta: { v: .5, r: .1 } };

  function crear(def, at, fuerza, clase, reloj, azar = Math.random) {
    const e = { tipo: def.tipo, at, fuerza, clase, reloj: reloj || 0, queda: reloj || 0, t: 0, fin: null, toques: 0, ev: [] };
    if (def.tipo === 'parada') { const [x, y] = def.a[Math.floor(azar() * def.a.length)];
      return Object.assign(e, { fase: 'carrera', de: { x: def.de[0], z: def.de[1] }, hacia: { x, y }, efecto: (def.efecto || 0) * (azar() < .5 ? -1 : 1), dura: def.dura, aro: !!def.aro, por: { x: 0, y: 1, tx: 0, ty: 1, salta: false }, b: { x: def.de[0], y: .2, z: def.de[1] } }); }
    return Object.assign(e, { fase: 'piensa', con: 0, reg: (at.hab || []).includes('doble') ? 2 : 1, cab: 0, quieto: !!def.quieto, libre: !!def.libre, yo: def.yo.map(([x, z, ...w]) => ({ x, z, w })), el: def.el.map(([x, z]) => ({ x, z, no: 0 })), por: { x: def.yo[0][0] * .12, y: 1, z: 1, va: 0 }, b: { x: def.yo[0][0], y: .2, z: def.yo[0][1] }, tr: null, v: null });
  }
  const tiene = (e, h) => (e.at.hab || []).includes(h), regates = e => tiene(e, 'doble') ? 2 : 1;
  const alcance = e => 13.5 + .3 * e.at.pase,  radioCompa = e => .95 + .06 * e.at.pase + (tiene(e, 'iman') ? .5 : 0);
  const radioRival = e => lim(.85 + .04 * (e.fuerza - e.at.regate) + CLASE[e.clase].r, .55, 1.3);
  const largoRegate = e => 3.2 + .25 * e.at.regate, radioMano = e => .85 + .07 * e.at.defensa + (tiene(e, 'manos') ? .35 : 0);
  const suceso = (e, k, i) => { e.ev.push({ k, i }); if (e.ev.length > 12) e.ev.shift(); e.nev = (e.nev || 0) + 1; };
  // linea de fuera de juego: penultimo rival (contando al portero) o el balon
  const linea = e => Math.min(e.b.z, [...e.el.map(d => d.z), e.por.z].sort((a, b) => a - b)[1]);

  // pts: trazo llevado al campo [{x,y,z}]; f: rapidez del trazo, 0 (lento, por alto) a 1 (raso y fuerte)
  function lanzar(e, pts, f) {
    if (e.fase !== 'piensa' || !pts.length) return false;
    const S = { x: e.b.x, z: e.b.z, y: e.cab ? 1.9 : .2 }; let E = { ...pts[pts.length - 1] }; if (dist(S, E) < 1.2) return false;
    const cerca = e.yo.some((j, i) => i !== e.con && dist(j, E) < 2.4); let tiro = E.z <= .05;
    if (!tiro && !cerca && E.z < 3 && Math.abs(E.x) < G.medio + 1 && S.z > E.z + 1) { const k = S.z / (S.z - E.z); E = { x: S.x + (E.x - S.x) * k, y: .3, z: 0 }; tiro = true; }
    let L = dist(S, E);
    if (!tiro && !cerca && !e.cab && e.reg > 0 && L < largoRegate(e) + 1) { const k = Math.min(1, largoRegate(e) / L); e.reg--; e.cd = { x: lim(S.x + (E.x - S.x) * k, -10, 10), z: S.z + (E.z - S.z) * k }; e.fase = 'conduce'; e.t = 0; suceso(e, 'regate', e.con); return true; }
    const max = tiro ? 99 : alcance(e), // un tiro llega siempre; de lejos, el portero tiene mas tiempo
      corto = L > max, nx = -(E.z - S.z) / L, nz = (E.x - S.x) / L; let m = 0;
    for (const p of pts) { const q = (p.x - S.x) * nx + (p.z - S.z) * nz; if (Math.abs(q) > Math.abs(m)) m = q; }
    m = lim(m, -.25 * L, .25 * L); if (Math.abs(m) < .03 * L) m = 0;
    if (corto) { const k = max / L; E = { x: S.x + (E.x - S.x) * k, y: 0, z: S.z + (E.z - S.z) * k }; m *= k; L = max; tiro = false; }
    const sin = tiro && Math.abs(S.x) > G.medio && S.z < (Math.abs(S.x) - G.medio) * .45; if (sin) E.x = Math.sign(S.x) * (G.medio + .9); // sin angulo: se va a la red lateral
    const fuego = !!(tiro && e.fuego && !sin); // tiro de fuego: nadie lo para y corrige un poco la punteria
    if (fuego) { if (Math.abs(E.x) < G.medio + 1.2) E.x = lim(E.x, -G.medio + .5, G.medio - .5); E.y = lim(E.y || .3, .2, G.alto - .5); f = 1; m *= .6; L = dist(S, E); }
    if (tiro) f = .4 + .6 * f;
    const v = (tiro && tiene(e, 'supertiro') ? 1.15 : 1) * (e.cab ? 12 + 4 * f + .25 * e.at.tiro : tiro ? 13.5 + 10 * f + .4 * e.at.tiro : 7.5 + 10.5 * f + .2 * e.at.pase);
    const T = L * (1 + .8 * (m / L) ** 2) / v, centro = !tiro && f < .5 && L > 7 && E.z < 12 && Math.abs(E.x) < 8; if (centro) E.y = 1.8;
    const ln = linea(e);
    e.tr = { S, C: { x: (S.x + E.x) / 2 + nx * 2 * m, z: (S.z + E.z) / 2 + nz * 2 * m }, E, L, T, tiro, corto, centro, f, h: g * T * T / 8 * (tiro ? .85 : 1.5 * lim((.62 - f) / .3, 0, 1)), pasa: e.con, para: -1, fj: [], paso: false, sin, fuego };
    let mejor = 1e9; e.yo.forEach((j, i) => { if (i === e.con) return; if (!e.quieto && !e.libre && j.z < ln - .2 && j.z < S.z) e.tr.fj.push(i); const d = dist(j, E); if (!tiro && d < mejor) { mejor = d; e.tr.para = i; } });
    suceso(e, e.cab ? 'cabezazo' : tiro ? 'tiro' : 'pase', e.con); e.cab = 0; e.fase = 'vuela'; e.t = -PREP; e.toques++; return true;
  }
  function punto(r, s) { const a = lim(s, 0, 1), q = 1 - a; return { x: q * q * r.S.x + 2 * q * a * r.C.x + a * a * r.E.x, z: q * q * r.S.z + 2 * q * a * r.C.z + a * a * r.E.z, y: r.S.y + (Math.max(.2, r.E.y || 0) - r.S.y) * a + 4 * r.h * a * q }; }
  const mover = (j, x, z, d) => { const l = Math.hypot(x - j.x, z - j.z); if (l < 1e-6) return; const k = Math.min(1, d / l); j.x += (x - j.x) * k; j.z += (z - j.z) * k; };
  const acaba = (e, fin, i) => { e.fin = fin; e.fase = 'fin'; suceso(e, fin, i); };
  const suelta = (e, vx, vy, vz) => { e.fase = 'suelto'; e.t = 0; e.v = { x: vx, y: vy, z: vz }; };

  // desmarques de los companeros: siguen su carrera sin caer en fuera de juego
  function companeros(e, dt, menos) { const ln = linea(e); e.yo.forEach((j, i) => { if (i === menos || (e.fase === 'vuela' && i === e.tr.para) || i === e.con && e.fase !== 'suelto' && e.t < .5) return; const w = j.w[Math.min(j.w.length, Math.max(1, e.toques)) - 1]; if (w) mover(j, w[0], Math.max(w[1], ln + .35), 4.6 * dt); }); }
  // defensa: uno va al balon y el resto marca por dentro a los atacantes mas peligrosos, tapando el pase
  function defensas(e, dt, foco, ocupados = []) {
    if (e.quieto) return; // tutorial
    const vd = 4.6 + .22 * e.fuerza + CLASE[e.clase].v, lib = e.el.map((_, i) => i).filter(i => !ocupados.includes(i) && e.el[i].no <= 0);
    const toma = p => { let m = -1; for (const i of lib) if (m < 0 || dist(e.el[i], p) < dist(e.el[m], p)) m = i; if (m >= 0) lib.splice(lib.indexOf(m), 1); return m; };
    const a = foco ? toma(foco) : -1; if (a >= 0) { const l = Math.hypot(foco.x, foco.z) || 1, k = e.fase === 'conduce' || e.fase === 'suelto' ? 0 : 1; mover(e.el[a], foco.x - foco.x / l * k, foco.z - foco.z / l * k, vd * dt); }
    const at = e.yo.map((j, i) => ({ j, i })).filter(q => !foco || dist(q.j, foco) > 1.5).sort((p, q) => p.j.z - q.j.z);
    for (const { j } of at) { const d = toma(j); if (d < 0) break; const l = Math.hypot(j.x, j.z) || 1, q = dist(j, e.b) || 1; mover(e.el[d], j.x - j.x / l * 1.1 + (e.b.x - j.x) / q * .7, j.z - j.z / l * 1.1 + (e.b.z - j.z) / q * .7, vd * .9 * dt); }
    for (const i of lib) mover(e.el[i], e.b.x * .45, e.b.z * .5, vd * .6 * dt);
    for (const d of e.el) d.no -= dt;
  }
  function portero(e, dt, ob) { const P = e.por, l = Math.hypot(e.b.x, e.b.z) || 1, s = lim(.7 + l * .06, .8, 1.9); if (!ob) ob = { x: e.b.x / l * s * 1.6, z: Math.max(.5, e.b.z / l * s) }; mover(P, lim(ob.x, -3.4, 3.4), ob.z, 3.4 * dt); P.y += lim(1 - P.y, -3 * dt, 3 * dt); }

  function paso(e, dt) {
    if (e.fase === 'fin') return; if (e.tipo === 'parada') return pasoParada(e, dt);
    if (e.fase === 'piensa') { if (e.cab && (e.cab -= dt) <= 0) { e.cab = 0; e.b.y = .2; } if (e.reloj && (e.queda -= dt) <= 0) acaba(e, 'tiempo'); return; }
    e.t += dt; const b = e.b, P = e.por, rr = radioRival(e);
    if (e.fase === 'conduce') {
      const j = e.yo[e.con], ax = j.x, az = j.z; mover(j, e.cd.x, e.cd.z, (5.2 + .12 * e.at.regate) * dt); b.x = j.x + (e.cd.x - ax) * .12; b.z = j.z + (e.cd.z - az) * .12;
      companeros(e, dt, e.con); defensas(e, dt, b); portero(e, dt); for (const d of e.el) if (dist(d, b) < rr - .1) return acaba(e, 'robo', e.el.indexOf(d));
      if (dist(j, e.cd) < .05) { e.fase = 'piensa'; Object.assign(b, { x: j.x, z: j.z }); aire(e, j); } return; }
    if (e.fase === 'suelto') return pasoSuelto(e, dt);
    if (e.t < 0) return;
    const r = e.tr, ant = { ...b }, s = e.t / r.T; Object.assign(b, punto(r, s)); const vx = (b.x - ant.x) / dt, vz = (b.z - ant.z) / dt, vy = (b.y - ant.y) / dt;
    if (r.para >= 0) mover(e.yo[r.para], r.E.x, r.E.z, 6 * dt); companeros(e, dt, r.para);
    const ocup = [], vd = 4.6 + .25 * e.fuerza + CLASE[e.clase].v;
    if (e.t > .2 && !e.quieto && !r.fuego) e.el.forEach((d, i) => { if (d.no > 0) return; for (let q = Math.max(s, 0); q <= 1.0001; q += .07) { const p = punto(r, q); if (p.y < 2.2 && dist(p, d) - rr <= vd * (q - s) * r.T) { mover(d, p.x, p.z, vd * dt); ocup.push(i); return; } } });
    if (e.t > .1) defensas(e, dt, r.tiro ? null : r.E, ocup);
    for (let i = 0; i < e.el.length; i++) { const d = e.el[i]; if (r.fuego || d.no > 0 || e.t < .05 || b.y > 2.2 || dist(b, d) > rr) continue;
      if (!r.tiro) return acaba(e, 'corte', i); // un tiro que da en un defensa sale rebotado
      const l = dist(b, d) || 1, nx = (b.x - d.x) / l, nz = Math.max(.35, (b.z - d.z) / l); d.no = .6; suceso(e, 'bloqueo', i); return suelta(e, nx * 6 + vx * .15, 2.5, nz * 6); }
    if (r.tiro) {
      const ob = vz < 0 ? b.x + vx * (b.z - P.z) / -vz : P.x, vp = r.fuego ? 1.2 : 4 + .35 * e.fuerza;
      if (e.t > .15) { const f = lim(ob, -3.6, 3.6); P.x += lim(f - P.x, -vp * dt, vp * dt); P.y += lim(lim(r.E.y, .4, 2.2) - P.y, -2.8 * dt, 2.8 * dt); if (!P.va && Math.abs(f - P.x) > .35) P.va = Math.sign(f - P.x); }
      if (!r.fuego && s < 1 && b.y < 2.4 && Math.hypot(b.x - P.x, b.z - P.z) < .8) return acaba(e, 'portero');
      if (!r.fuego && !r.paso && b.z <= P.z) { r.paso = true; const q = Math.hypot((b.x - P.x) / 1.2, (b.y - P.y) / 1.1); if (q < .8) return acaba(e, 'portero'); if (q < 1) { suceso(e, 'despeje'); return suelta(e, (Math.sign(b.x - P.x) || 1) * 5, 2.5, 5.5); } }
      if (s >= 1) { const ax = Math.abs(b.x); if (ax < G.medio - .1 && b.y < G.alto - .08) { e.v = { x: vx, y: vy, z: vz }; return acaba(e, 'gol'); }
        if (ax < G.medio + .16 && b.y < G.alto + .16) { suceso(e, 'palo'); r.palo = true; return suelta(e, ax < G.medio - .1 ? vx * .3 : -vx * .5 - Math.sign(b.x) * 2, 1.5, -vz * .45); }
        e.v = { x: vx, y: vy, z: vz }; return acaba(e, r.sin ? 'angulo' : 'fuera'); } return; }
    portero(e, dt); if (Math.hypot(b.x - P.x, b.z - P.z) < 1.35 && b.y < 2.5) return acaba(e, 'portero');
    const rc = radioCompa(e); for (let i = 0; i < e.yo.length; i++) if (i !== r.pasa && e.t > .12 && dist(b, e.yo[i]) < rc && (b.y < 1.5 || (r.centro && i === r.para && s > .9))) return recibe(e, i);
    if (Math.abs(b.x) > G.ancho || b.z > G.fondo) return acaba(e, 'fuera');
    if (s >= 1) suelta(e, vx * .6, Math.max(1, -vy * .5), vz * .6);
  }
  function pasoSuelto(e, dt) {
    const b = e.b, v = e.v; b.x += v.x * dt; b.z += v.z * dt; b.y += v.y * dt; v.y -= g * dt; if (b.y < .2) { b.y = .2; v.y = v.y < -1.2 ? -v.y * .5 : 0; v.x *= .9; v.z *= .9; } if (!v.y) { const k = 1 - .9 * dt; v.x *= k; v.z *= k; }
    const q = { x: b.x + v.x * .3, z: Math.max(.3, b.z + v.z * .3) }, r = e.tr; let c = -1; e.yo.forEach((j, i) => { if (i === r.pasa && e.t < .4) return; if (c < 0 || dist(j, q) < dist(e.yo[c], q)) c = i; }); if (c >= 0) mover(e.yo[c], q.x, q.z, 6 * dt); companeros(e, dt, c);
    defensas(e, dt, q); if (Math.hypot(q.x, q.z) < 4) portero(e, dt, q); else portero(e, dt);
    if (b.y < 2.4 && Math.hypot(b.x - e.por.x, b.z - e.por.z) < .85) return acaba(e, 'portero');
    if (b.y < 1.6) { for (let i = 0; i < e.el.length; i++) if (e.el[i].no <= 0 && dist(e.el[i], b) < .8) return acaba(e, 'corte', i); for (let i = 0; i < e.yo.length; i++) if (e.t > .08 && dist(e.yo[i], b) < .95 && !(i === r.pasa && e.t < .4)) return recibe(e, i); }
    if (b.z < 0) return acaba(e, Math.abs(b.x) < G.medio && b.y < G.alto ? 'gol' : 'fuera'); if (Math.abs(b.x) > G.ancho || b.z > G.fondo) return acaba(e, 'fuera'); if (e.t > 2.2) acaba(e, r.corto ? 'lejos' : 'perdido');
  }
  function aire(e, j) { const a = 1.25 + .05 * e.at.regate; for (const d of e.el) { const l = dist(d, j); if (l < a) { const ux = l > .01 ? (d.x - j.x) / l : 0, uz = l > .01 ? (d.z - j.z) / l : -1; d.x = j.x + ux * a; d.z = j.z + uz * a; } } }
  function recibe(e, i) {
    if (e.tr.fj.includes(i)) return acaba(e, 'fuerajuego', i);
    const j = e.yo[i], alto = e.b.y > 1.4 && e.tr.centro; e.con = i; e.fase = 'piensa'; e.t = 0; e.reg = regates(e); e.queda = e.reloj; e.cab = alto ? 4 : 0; e.por.va = 0; j.x = lim(j.x, -10.5, 10.5); Object.assign(e.b, { x: j.x, y: alto ? 1.9 : .2, z: j.z }); e.tr = null; e.v = null; aire(e, j); suceso(e, alto ? 'salta' : 'recibe', i);
  }
  function pasoParada(e, dt) {
    e.t += dt; const b = e.b, P = e.por; if (e.fase === 'carrera') { if (e.t > 1.4) { e.fase = 'vuela'; e.t = 0; suceso(e, 'tiro'); } return; }
    const s = Math.min(1, e.t / e.dura), q = 1 - s, cx = (e.de.x + e.hacia.x) / 2 + e.efecto, h = g * e.dura * e.dura / 8;
    b.x = q * q * e.de.x + 2 * q * s * cx + s * s * e.hacia.x; b.z = e.de.z * q; b.y = .2 + (e.hacia.y - .2) * s + 4 * h * s * q;
    if (P.salta) { const dx = P.tx - P.x, dy = P.ty - P.y, l = Math.hypot(dx, dy), k = l ? Math.min(1, 8 * dt / l) : 0; P.x += dx * k; P.y += dy * k; }
    if (s >= 1) acaba(e, Math.hypot(b.x - P.x, b.y - P.y) < radioMano(e) ? 'parada' : 'encajado');
  }
  function saltar(e, x, y) { if (e.tipo !== 'parada' || e.fase !== 'vuela' || e.por.salta) return false; Object.assign(e.por, { salta: true, tx: lim(x, -4, 4), ty: lim(y, .35, 2.4) }); suceso(e, 'estirada'); return true; }
  return { G, crear, lanzar, paso, saltar, punto, linea, exito: e => e.fin === 'gol' || e.fin === 'parada' };
})();
if (typeof module !== 'undefined') module.exports = Jugada;
