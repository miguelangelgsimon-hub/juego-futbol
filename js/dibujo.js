// Todos los dibujos son originales y se generan aqui, sin imagenes externas.
const Dibujo = (() => {
  const BIOMA = {
    playa: { a: '#f5dc94', b: '#efd182', agua: '#25b7c9', agua2: '#5fd6de', roca: '#c58f56', roca2: '#e3b277', copa: '#1f9d63', copa2: '#4cc47f', arbol: 'palma', fondo: '#25b7c9' },
    bosque: { a: '#7ccb5a', b: '#70be50', agua: '#2f86d6', agua2: '#6db5ee', roca: '#6f6a86', roca2: '#9a95b2', copa: '#1d7a4a', copa2: '#38a565', arbol: 'copa' },
    volcan: { a: '#7a5068', b: '#6f475f', agua: '#ff6a1f', agua2: '#ffc13d', roca: '#3a2442', roca2: '#5f3f66', copa: '#8c2f39', copa2: '#c04a3f', arbol: 'quemado' },
    desierto: { a: '#f0c078', b: '#e9b56a', agua: '#2fb4c4', agua2: '#8ae6e6', roca: '#b8693a', roca2: '#dc9458', copa: '#2f8a4a', copa2: '#57b565', arbol: 'cactus' },
    nieve: { a: '#eaf4fb', b: '#dcebf6', agua: '#3f9fdc', agua2: '#a8e0ff', roca: '#7f9fc0', roca2: '#b9d3ea', copa: '#1f6b5a', copa2: '#f4fbff', arbol: 'pino' },
    ciudad: { a: '#59618a', b: '#525a82', agua: '#12b5c9', agua2: '#9ffaff', roca: '#23264a', roca2: '#3d4380', copa: '#ff4fb0', copa2: '#ffd43b', arbol: 'farola' },
    castillo: { a: '#8f93a8', b: '#868a9f', agua: '#2f5a8c', agua2: '#6f9fd0', roca: '#454963', roca2: '#6d728f', copa: '#24513f', copa2: '#3c7a5a', arbol: 'cipres' },
    tormenta: { a: '#6a57a0', b: '#614e96', agua: '#2a1550', agua2: '#ff4fb0', roca: '#2f2160', roca2: '#54409a', copa: '#8fe6ff', copa2: '#d9f7ff', arbol: 'cristal' } };
  const HEROE = { piel: '#e9ad7c', pelo: '#5a2c16', kit: '#ffd43b', kit2: '#e8590c', pant: '#2a3fb8', bota: '#d9308f' };
  const ASPECTO = {
    robot: { tipo: 'robot', piel: '#b9c7d6', kit: '#3fa7c9', kit2: '#1f6f91', pant: '#4a5a6c', bota: '#2b3644' },
    ninja: { tipo: 'ninja', piel: '#f0c19a', kit: '#d43a4f', kit2: '#8f1c30', pant: '#2c2440', bota: '#1a142b' },
    gigante: { tipo: 'gigante', piel: '#a98f7a', kit: '#7a614f', kit2: '#58432f', pant: '#4d5b3a', bota: '#33291f', g: 1.22 },
    nubarron: { tipo: 'nube', piel: '#cfd8ee', kit: '#3a5ccc', kit2: '#22388c', pant: '#1f2a55', bota: '#ffd43b', g: 1.18, corona: 1 },
    zarza: { tipo: 'zarza', piel: '#b7d98a', kit: '#1d7a4a', kit2: '#d9308f', pant: '#14532f', bota: '#d9308f', g: 1.18, corona: 1 },
    tormenta: { tipo: 'rayo', piel: '#9a7be0', kit: '#24104f', kit2: '#ff4fb0', pant: '#120726', bota: '#ff4fb0', g: 1.32, corona: 1 } };
  const el = (c, x, y, rx, ry, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  const caja = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const poli = (c, ps, f) => { c.fillStyle = f; c.beginPath(); ps.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
  const azar = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return n - Math.floor(n); };

  // Personaje: (x,y) son los pies y s la altura. mira: 1 derecha, -1 izquierda
  function figura(c, x, y, s, o, { t = 0, mira = 1, pose = '' } = {}) {
    s *= o.g || 1; const u = s / 100, b = Math.sin(t / 260) * 1.5;
    c.save(); c.translate(x, y); el(c, 0, 0, 27 * u, 7 * u, 'rgba(36,16,79,.28)');
    c.scale(u * mira, u);
    if (pose === 'lanza') { c.translate(-8, -4); c.rotate(-.75); }
    if (pose === 'corre') c.rotate(.16);
    const pies = pose === 'pies' ? Math.sin(t / 45) * 9 : 0, atras = pose === 'pierna' ? 1 : 0;
    // piernas
    c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = o.piel;
    const P = [[-9, -12 - pies, 0], [9, 12 - pies, 0]];
    if (atras) P[0] = [-9, -30, -13]; if (pose === 'corre') { P[0][1] = -22; P[0][2] = -8; P[1][1] = 20; }
    for (const [a, q, z] of P) { c.beginPath(); c.moveTo(a, -26); c.lineTo(q, -6 + z); c.stroke(); caja(c, q - 6, -9 + z, 17, 9, 4, o.bota); }
    c.translate(0, b);
    if (o.corona) poli(c, [[-16, -50], [16, -50], [-4, -8], [-36, -10]], o.kit2);
    caja(c, -17, -34, 34, 13, 5, o.pant);
    // brazos y camiseta
    c.lineWidth = 8; c.strokeStyle = o.piel; c.beginPath(); c.moveTo(-15, -47); c.lineTo(-25, -33);
    c.moveTo(15, -47); c.lineTo(pose === 'mira' ? 30 : 25, pose === 'mira' ? -62 : -33); c.stroke();
    caja(c, -18, -54, 36, 26, 8, o.kit); c.save(); c.beginPath(); c.roundRect(-18, -54, 36, 26, 8); c.clip();
    c.fillStyle = o.kit2; c.fillRect(-5, -54, 10, 26); c.fillStyle = 'rgba(36,16,79,.16)'; c.fillRect(-18, -54, 10, 26); c.restore();
    // cabeza
    const T = o.tipo, vx = pose === 'mira' ? -5 : 4;
    if (T === 'robot') { caja(c, -21, -95, 42, 38, 8, o.piel); caja(c, -21, -95, 11, 38, 8, '#93a5b8'); caja(c, -15, -86, 32, 17, 6, '#1c2b3a');
      el(c, vx - 5, -78, 4, 4, '#5cf0ff'); el(c, vx + 8, -78, 4, 4, '#5cf0ff'); c.lineWidth = 3; c.strokeStyle = '#4a5a6c'; c.beginPath(); c.moveTo(0, -95); c.lineTo(0, -104); c.stroke(); el(c, 0, -105, 4, 4, '#ff5a5a'); }
    else {
      if (T === 'nube') for (const [a, d, r] of [[-20, -80, 12], [20, -80, 12], [-12, -94, 13], [10, -96, 14]]) el(c, a, d, r, r, '#eef2ff');
      if (T === 'zarza') for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; el(c, Math.cos(a) * 24, -76 + Math.sin(a) * 23, 8, 8, i % 2 ? '#d9308f' : '#1d7a4a'); }
      if (T === 'rayo') poli(c, [[-24, -74], [-31, -102], [-14, -92], [-3, -112], [7, -93], [27, -106], [23, -74]], '#ff4fb0');
      el(c, 0, -76, 22, 20, o.piel);
      if (!T) { c.fillStyle = o.pelo; c.beginPath(); c.moveTo(-23, -72); c.quadraticCurveTo(-28, -100, 0, -101); c.quadraticCurveTo(26, -101, 22, -80); c.quadraticCurveTo(8, -82, 2, -91); c.quadraticCurveTo(-8, -82, -17, -82); c.closePath(); c.fill();
        c.fillStyle = '#d9308f'; c.beginPath(); c.moveTo(-22, -84); c.quadraticCurveTo(0, -92, 22, -84); c.lineTo(22, -79); c.quadraticCurveTo(0, -87, -23, -78); c.fill(); }
      if (T === 'ninja') { c.save(); c.beginPath(); c.ellipse(0, -76, 23, 21, 0, 0, 7); c.clip(); c.fillStyle = '#2c2440'; c.fillRect(-25, -100, 50, 17); c.fillRect(-25, -70, 50, 20); c.restore(); poli(c, [[-20, -86], [-37, -92], [-33, -80]], '#d43a4f'); }
      if (T === 'gigante') { caja(c, -24, -98, 48, 42, 12, o.piel); caja(c, -24, -98, 13, 42, 12, '#8d7462'); caja(c, -14, -86, 34, 6, 3, '#58432f'); el(c, -13, -98, 10, 5, '#6da34d'); }
      el(c, vx - 5, -76, 5, 5.5, '#fff'); el(c, vx + 9, -76, 5, 5.5, '#fff');
      const m = pose === 'mira' ? -2 : 1.5; el(c, vx - 5 + m, -75, 2.6, 3.2, '#24104f'); el(c, vx + 9 + m, -75, 2.6, 3.2, '#24104f');
      if (T && T !== 'ninja') { c.lineWidth = 3; c.strokeStyle = '#24104f'; c.beginPath(); c.moveTo(vx - 12, -86); c.lineTo(vx - 1, -82); c.moveTo(vx + 15, -86); c.lineTo(vx + 5, -82); c.stroke(); }
      if (T !== 'ninja') { c.lineWidth = 2.5; c.strokeStyle = '#6b2430'; c.beginPath(); T ? c.arc(vx + 2, -59, 5, Math.PI * 1.15, Math.PI * 1.85) : c.arc(vx + 2, -67, 5, .3, Math.PI - .3); c.stroke(); }
      if (o.corona && T !== 'rayo') poli(c, [[-13, -96], [-16, -112], [-6, -104], [0, -115], [6, -104], [16, -112], [13, -96]], '#ffd43b');
    }
    c.restore();
  }
  // colores: [balon, manchas]
  function balon(c, x, y, r, giro = 0, colores) {
    if (colores === 1) colores = ['#ffd43b', '#e07a00']; const [base, f] = colores || ['#fff', '#24104f']; el(c, x, y, r, r, base); c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.translate(x, y); c.rotate(giro);
    const pent = (a, b, q) => poli(c, [0, 1, 2, 3, 4].map(i => [a + Math.sin(i * 1.257) * q, b - Math.cos(i * 1.257) * q]), f);
    pent(0, 0, r * .42); for (let i = 0; i < 5; i++) pent(Math.sin(i * 1.257 + .63) * r, -Math.cos(i * 1.257 + .63) * r, r * .34);
    c.restore(); c.lineWidth = Math.max(1, r * .1); c.strokeStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  }
  // personaje del mapa: retrato 3D; si no hay WebGL, el dibujo plano
  function persona(c, x, y, s, id, { t = 0, mira = 1, anda = false } = {}) {
    const f = Escena.retrato(id, anda ? (t % 300 < 150 ? 'corre1' : 'corre2') : 'frente'); if (!f) return figura(c, x, y, s, ASPECTO[id] || HEROE, { t, mira });
    const h = s * 1.75, w = h * .75; el(c, x, y, s * .3, s * .09, 'rgba(36,16,79,.3)'); c.save(); c.translate(x, y + h * .045); c.scale(mira, 1); c.drawImage(f, -w / 2, -h, w, h); c.restore();
  }
  const arbol = (c, x, y, z, B) => { const A = B.arbol, X = a => x + z * a, Y = a => y + z * a;
    el(c, X(.5), Y(.9), z * .34, z * .1, 'rgba(36,16,79,.22)');
    if (A === 'palma') { c.strokeStyle = '#a06a35'; c.lineWidth = z * .13; c.beginPath(); c.moveTo(X(.45), Y(.88)); c.quadraticCurveTo(X(.4), Y(.5), X(.55), Y(.25)); c.stroke();
      for (let i = 0; i < 6; i++) { c.save(); c.translate(X(.55), Y(.22)); c.rotate(i * 1.047 + .3); el(c, z * .25, 0, z * .27, z * .09, i % 2 ? B.copa : B.copa2); c.restore(); } return; }
    if (A === 'cactus') { caja(c, X(.38), Y(.08), z * .24, z * .82, z * .12, B.copa); caja(c, X(.1), Y(.4), z * .36, z * .14, z * .07, B.copa); caja(c, X(.1), Y(.22), z * .14, z * .3, z * .07, B.copa); caja(c, X(.54), Y(.5), z * .36, z * .14, z * .07, B.copa); caja(c, X(.76), Y(.3), z * .14, z * .32, z * .07, B.copa); caja(c, X(.45), Y(.16), z * .05, z * .6, z * .02, B.copa2); el(c, X(.5), Y(.08), z * .1, z * .07, '#ff5f9a'); return; }
    if (A === 'pino') { caja(c, X(.44), Y(.7), z * .12, z * .2, 2, '#6a4326'); for (const [a, b, w] of [[.74, .36, .4], [.54, .16, .32], [.34, -.04, .23]]) { poli(c, [[X(.5 - w), Y(a)], [X(.5), Y(b)], [X(.5 + w), Y(a)]], B.copa); poli(c, [[X(.5 - w * .42), Y(b + (a - b) * .42)], [X(.5), Y(b)], [X(.5 + w * .42), Y(b + (a - b) * .42)]], B.copa2); } return; }
    if (A === 'farola') { caja(c, X(.45), Y(.2), z * .1, z * .7, 2, '#1c1f3d'); el(c, X(.5), Y(.2), z * .32, z * .3, 'rgba(255,212,59,.25)'); el(c, X(.5), Y(.2), z * .17, z * .16, B.copa2); caja(c, X(.3), Y(.44), z * .4, z * .2, 3, B.copa); return; }
    if (A === 'cipres') { caja(c, X(.45), Y(.74), z * .1, z * .16, 2, '#4a3626'); el(c, X(.5), Y(.4), z * .23, z * .46, B.copa); el(c, X(.55), Y(.32), z * .11, z * .3, B.copa2); return; }
    if (A === 'quemado') { c.strokeStyle = '#2b1826'; c.lineCap = 'round'; for (const [w, ...p] of [[.13, .5, .88, .5, .3], [.08, .5, .55, .22, .28], [.08, .5, .45, .78, .2], [.05, .3, .36, .3, .12], [.05, .7, .27, .88, .3]]) { c.lineWidth = z * w; c.beginPath(); c.moveTo(X(p[0]), Y(p[1])); c.lineTo(X(p[2]), Y(p[3])); c.stroke(); } el(c, X(.5), Y(.84), z * .16, z * .05, '#ff7a2e'); return; }
    if (A === 'cristal') { poli(c, [[X(.32), Y(.9)], [X(.24), Y(.4)], [X(.46), Y(.02)], [X(.66), Y(.36)], [X(.62), Y(.9)]], B.copa); poli(c, [[X(.46), Y(.02)], [X(.66), Y(.36)], [X(.62), Y(.9)], [X(.48), Y(.9)]], '#5fb0f0'); poli(c, [[X(.62), Y(.9)], [X(.68), Y(.52)], [X(.8), Y(.36)], [X(.88), Y(.9)]], B.copa2); return; }
    caja(c, X(.42), Y(.6), z * .16, z * .3, 3, '#7a4a28'); el(c, X(.5), Y(.4), z * .42, z * .4, B.copa); el(c, X(.58), Y(.3), z * .26, z * .23, B.copa2);
  };
  function porteria(c, x, y, w, h, abierta) {
    c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,.75)'; c.beginPath();
    for (let i = 1; i < 8; i++) { c.moveTo(x + w * i / 8, y); c.lineTo(x + w * i / 8, y + h); }
    for (let i = 1; i < 6; i++) { c.moveTo(x, y + h * i / 6); c.lineTo(x + w, y + h * i / 6); } c.stroke();
    c.lineWidth = Math.max(3, w * .07); c.lineCap = 'round'; c.strokeStyle = abierta ? '#ffd43b' : '#fff'; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); c.stroke();
  }
  // objetos que se recogen: C cofre, G balon dorado, E zumo, M tronco
  function cosa(c, ch, x, y, z, s, t) {
    if (ch === 'C') { caja(c, x + z * .14, y + z * .38, z * .72, z * .46, 4, '#8a4a1c'); caja(c, x + z * .14, y + z * .22, z * .72, z * .28, 7, '#c4722b'); c.fillStyle = '#ffd43b'; c.fillRect(x + z * .14, y + z * .46, z * .72, z * .07); caja(c, x + z * .42, y + z * .4, z * .16, z * .2, 3, '#ffd43b'); }
    if (ch === 'G') { el(c, x + z * .5, y + z * .84, z * .24, z * .07, 'rgba(36,16,79,.25)'); balon(c, x + z * .5, y + z * .48 + s, z * .29, t / 1200, 1); }
    if (ch === 'E') { caja(c, x + z * .32, y + z * .3 + s, z * .36, z * .52, 5, '#d43a4f'); caja(c, x + z * .32, y + z * .46 + s, z * .36, z * .18, 0, '#fff'); caja(c, x + z * .4, y + z * .16 + s, z * .2, z * .16, 3, '#5b3aa6'); }
    if (ch === 'M') for (const [a, b] of [[.12, .56], [.34, .56], [.23, .34]]) { caja(c, x + z * a, y + z * b, z * .52, z * .22, z * .1, '#a4622d'); el(c, x + z * (a + .5), y + z * (b + .11), z * .08, z * .11, '#efc48b'); }
  }
  function objeto(cv, ch) { const c = cv.getContext('2d'), n = cv.width; c.clearRect(0, 0, n, n); cosa(c, ch, 0, 0, n, 0, 0); }
  function casilla(c, ch, x, y, z, B, k, r, t, m) {
    c.fillStyle = (k + r) % 2 ? B.a : B.b; c.fillRect(x, y, z + 1, z + 1);
    if (r < 3 && ch !== '#' && ch !== 'T') { c.fillStyle = k % 2 ? '#45b35a' : '#3aa650'; c.fillRect(x, y, z + 1, z + 1); }
    else if (ch === '.' && azar(k, r) > .72) { c.fillStyle = 'rgba(36,16,79,.09)'; c.beginPath(); c.ellipse(x + z * (.3 + azar(r, k) * .4), y + z * .6, z * .1, z * .05, 0, 0, 7); c.fill(); }
    if (ch === '~' || ch === 'H') { c.fillStyle = B.agua; c.fillRect(x, y, z + 1, z + 1); c.strokeStyle = B.agua2; c.lineWidth = z * .06; c.lineCap = 'round'; const d = Math.sin(t / 700 + k + r) * z * .06;
      c.beginPath(); c.moveTo(x + z * .2 + d, y + z * .35); c.quadraticCurveTo(x + z * .35 + d, y + z * .25, x + z * .5 + d, y + z * .35); c.moveTo(x + z * .5 - d, y + z * .7); c.quadraticCurveTo(x + z * .65 - d, y + z * .6, x + z * .8 - d, y + z * .7); c.stroke(); }
    if (ch === '~' && m.madera >= Logica.R.puente && Logica.util(m, k, r)) { const a = .5 + .5 * Math.sin(t / 220); c.fillStyle = `rgba(255,212,59,${.3 + .4 * a})`; c.fillRect(x, y, z, z); c.strokeStyle = '#fff'; c.lineWidth = z * .07; c.strokeRect(x + z * .08, y + z * .08, z * .84, z * .84); }
    if (ch === 'H') for (let i = 0; i < 4; i++) caja(c, x + z * .06, y + z * (.05 + i * .24), z * .88, z * .18, 2, i % 2 ? '#b9773b' : '#cf8d4c');
    if (ch === '#') { caja(c, x + 1, y + z * .12, z - 2, z * .86, z * .2, B.roca); caja(c, x + 1, y + z * .02, z - 2, z * .68, z * .2, B.roca2); }
    if (ch === 'T') arbol(c, x, y, z, B);
    const s = Math.sin(t / 400 + k) * z * .03;
    cosa(c, ch, x, y, z, s, t);
    if (ch === '=') { porteria(c, x + z * .08, y + z * .12, z * .84, z * .8, m.ganados >= Logica.R.llaves); if (m.ganados < Logica.R.llaves) { caja(c, x + z * .3, y + z * .45, z * .4, z * .34, 4, '#d9308f'); c.strokeStyle = '#d9308f'; c.lineWidth = z * .07; c.beginPath(); c.arc(x + z * .5, y + z * .45, z * .12, Math.PI, 0); c.stroke(); } }
  }
  const lienzo = cv => { const d = Math.min(3, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return [c, w, h]; };

  // vista: {px,py,cam,torm,ruta}; devuelve la geometria para traducir toques
  function mapa(cv, m, v, t) {
    const [c, w, h] = lienzo(cv), M = DATOS.mapas[m.i], B = BIOMA[M.bioma], z = Math.min(w / 9, 62), ox = (w - z * 9) / 2, alto = z * 20;
    const obj = alto <= h ? (alto - h) / 2 : Math.max(0, Math.min(alto - h, ((v.ojo ?? v.py) + .5) * z - h * .56));
    v.cam = v.cam === null ? obj : v.cam + (obj - v.cam) * .14; const oy = -v.cam;
    c.fillStyle = B.fondo || B.roca; c.fillRect(0, 0, w, h);
    m.g.forEach((f, r) => { const y = oy + r * z; if (y > -z && y < h) f.forEach((ch, k) => casilla(c, ch, ox + k * z, y, z, B, k, r, t, m)); });
    (v.ruta || []).forEach(([a, b]) => el(c, ox + (a + .5) * z, oy + (b + .5) * z, z * .09, z * .09, '#fff'));
    for (let r = 0; r < 20; r++) { m.g[r].forEach((ch, k) => { const id = { 1: 'robot', 2: 'ninja', 3: 'gigante', B: M.jefe }[ch]; if (id) persona(c, ox + (k + .5) * z, oy + (r + .9) * z, z * (ch === 'B' ? 1.15 : .95), id, { mira: v.px >= k ? 1 : -1 }); });
      if (Math.round(v.py) === r) persona(c, ox + (v.px + .5) * z, oy + (v.py + .9) * z, z, v.id, { t, mira: v.mira, anda: v.anda }); }
    const ys = oy + v.torm * z;
    if (ys < h) { const onda = p => Math.sin(p / 28 + t / 420) * 5; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, ys + onda(x)); c.lineTo(w, h); c.closePath(); c.fillStyle = 'rgba(92,28,176,.56)'; c.fill();
      c.lineWidth = 5; c.strokeStyle = '#ff4fb0'; c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, ys + onda(x)); c.stroke();
      if (t % 1900 < 130) { const x = azar(Math.floor(t / 1900), 3) * w; c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(x, ys + 8); c.lineTo(x - 12, ys + 34); c.lineTo(x + 5, ys + 36); c.lineTo(x - 8, ys + 72); c.stroke(); } }
    return { z, ox, oy };
  }
  // monedas de la tienda y corazon de las ayudas
  function moneda(c, x, y, r) { el(c, x, y, r, r, '#c98f00'); el(c, x, y - r * .08, r * .9, r * .88, '#ffd43b'); c.save(); c.translate(x, y); const u = r / 12; c.fillStyle = '#c98f00'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .628, q = (i % 2 ? 3 : 7) * u; c.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } c.fill(); c.restore(); }
  function corazon(c, x, y, r) { c.fillStyle = '#ff4f7b'; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * .1, x - r * .9, y - r * 1.3, x, y - r * .4); c.bezierCurveTo(x + r * .9, y - r * 1.3, x + r * 1.7, y - r * .1, x, y + r); c.fill(); }
  function portada(cv, t, id) {
    const [c, w, h] = lienzo(cv), B = BIOMA.playa, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a1fb0'); g.addColorStop(.75, '#ff6fae'); g.addColorStop(1, '#ffb46b'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (const [a, b, r] of [[.02, .1, .2], [.2, .02, .17], [.42, -.03, .16], [.66, 0, .19], [.9, .06, .22]]) el(c, w * a, h * b, w * r, h * .13, '#4a1795');
    c.fillStyle = '#25b7c9'; c.fillRect(0, h * .8, w, h * .2); c.fillStyle = '#5fd6de'; c.fillRect(0, h * .8, w, 4);
    c.fillStyle = '#8a4a8f'; c.beginPath(); c.moveTo(w * .52, h * .84); c.quadraticCurveTo(w * .68, h * .76, w * .74, h * .43); c.lineTo(w * .83, h * .43); c.quadraticCurveTo(w * .88, h * .76, w * 1.05, h * .84); c.fill(); poli(c, [[w * .74, h * .43], [w * .83, h * .43], [w * .81, h * .53], [w * .785, h * .48], [w * .76, h * .56]], '#ff6a1f');
    el(c, w * .5, h * .93, w * .56, h * .14, '#d9b45f'); el(c, w * .5, h * .91, w * .56, h * .13, '#f5dc94');
    arbol(c, w * .0, h * .5, h * .36, B); porteria(c, w * .58, h * .68, w * .24, h * .17);
    const s = Math.min(h * .44, w * .46); persona(c, w * .36, h * .95, Math.min(h * .33, w * .5), id); balon(c, w * .36 + s * .5, h * .93 - s * .1 - Math.abs(Math.sin(t / 400)) * 8, s * .12, t / 500);
  }
  function icono(cv) { const c = cv.getContext('2d'), n = cv.width; const g = c.createLinearGradient(0, 0, 0, n); g.addColorStop(0, '#5a1fb0'); g.addColorStop(1, '#ff6fae'); c.fillStyle = g; c.fillRect(0, 0, n, n); el(c, n * .5, n * 1.02, n * .75, n * .28, '#45b35a'); figura(c, n * .42, n * .9, n * .72, HEROE, { pose: 'corre' }); balon(c, n * .77, n * .8, n * .12, .3); }
  return { moneda, corazon, BIOMA, mapa, objeto, persona, portada, icono, figura, balon, HEROE, ASPECTO, lienzo };
})();
