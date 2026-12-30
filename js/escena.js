// Vista 3D con three.js. Solo dibuja: las reglas estan en jugada.js y las animaciones en personaje.js
const Escena = (() => {
  const X = window.THREE, G = Jugada.G, $ = i => document.getElementById(i), C = h => Personaje.col(h);
  let R, S, cam, fija, sol, V, camV, enV, giroV = 0, fig = [], balon, aro, marca, meta = null, asent = 0, ctx, red, conf, sello, nivel = 0, lentos = 0, vistos = 0, off = { x: 0, y: 0, z: 0 }, libre = null, onda = 9, cola, rastro = [], publico = [], tapan = [], lados = []; // gradas que se ocultan si la camara queda detras
  const M = {}, mat = c => M[c] || (M[c] = new X.MeshLambertMaterial({ color: C(c) }));
  const pon = (g, ge, c, x, y, z) => { const m = new X.Mesh(ge, typeof c === 'string' ? mat(c) : c); m.position.set(x, y, z); g.add(m); return m; };
  const tela = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d')); const t = new X.CanvasTexture(cv); t.encoding = X.sRGBEncoding; t.anisotropy = 8; return t; };

  function lista() {
    if (R) return true; if (!X) return false; try { R = new X.WebGLRenderer({ canvas: $('tres'), antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return false; }
    R.outputEncoding = X.sRGBEncoding; R.toneMapping = X.ACESFilmicToneMapping; R.toneMappingExposure = .82; R.shadowMap.enabled = true; R.shadowMap.type = X.PCFSoftShadowMap; ctx = $('trazo').getContext('2d');
    S = new X.Scene(); S.background = tela(4, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#2f86d8'); g.addColorStop(.55, '#9fd8f2'); g.addColorStop(1, '#e8f4ec'); c.fillStyle = g; c.fillRect(0, 0, 4, 256); }); S.fog = new X.Fog(C('#c4e4ee'), 60, 150);
    S.add(new X.HemisphereLight(C('#dff0ff'), C('#8a9a5a'), .8)); sol = new X.DirectionalLight(C('#fff0d0'), 1.75); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -15, right: 15, top: 17, bottom: -17, near: 5, far: 60 }); sol.shadow.bias = -.0008; sol.shadow.normalBias = .03; S.add(sol, sol.target);
    cam = new X.PerspectiveCamera(42, 1, .5, 260); fija = cam.clone(); estadio();
    V = new X.Scene(); V.add(new X.HemisphereLight(C('#ffffff'), C('#8a70c0'), 1.1)); const l = new X.DirectionalLight(C('#fff0d8'), 1.9); l.position.set(-2.5, 4, 4); V.add(l); camV = new X.PerspectiveCamera(28, 1, .1, 30);
    return true;
  }
  function estadio() {
    const suelo = (w, h, m, y, z, x = 0) => { const p = new X.Mesh(new X.PlaneGeometry(w, h), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); S.add(p); return p; };
    suelo(500, 500, mat('#1b9fc0'), -.6, 0); const isla = new X.Mesh(new X.CircleGeometry(52, 48), mat('#ecd08a')); isla.rotation.x = -Math.PI / 2; isla.position.set(0, -.06, 14); S.add(isla);
    // cesped: franjas de siega, grano y lineas
    const W = 1024, L = 1536, ex = W / 26, ez = L / 39, Q = x => (x + 13) * ex, Z = z => (z + 2) * ez;
    const t = tela(W, L, c => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#4d9a3c' : '#428a34'; c.fillRect(0, i * 3 * ez, W, 3 * ez + 1); } for (let i = 0; i < 52000; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(20,60,15,.13)' : 'rgba(190,225,120,.11)'; c.fillRect(Math.random() * W, Math.random() * L, 1.5, 4); }
      for (const [x, z, r] of [[0, 2, 3.2], [0, 11, 1.4], [-3, 5, 2]]) { const g = c.createRadialGradient(Q(x), Z(z), 0, Q(x), Z(z), r * ex); g.addColorStop(0, 'rgba(150,130,70,.22)'); g.addColorStop(1, 'rgba(150,130,70,0)'); c.fillStyle = g; c.fillRect(0, 0, W, L); }
      c.strokeStyle = 'rgba(255,255,255,.88)'; c.lineWidth = 4.5; c.strokeRect(Q(-11), Z(0), 22 * ex, 36 * ez); c.strokeRect(Q(-8.5), Z(0), 17 * ex, 13 * ez); c.strokeRect(Q(-5.6), Z(0), 11.2 * ex, 4.6 * ez); c.fillStyle = '#fff'; c.beginPath(); c.arc(Q(0), Z(9), 5, 0, 7); c.fill(); c.beginPath(); c.arc(Q(0), Z(9), 5 * ex, .93, Math.PI - .93); c.stroke(); for (const x of [-11, 11]) { c.beginPath(); c.arc(Q(x), Z(0), .8 * ex, 0, 7); c.save(); c.beginPath(); c.rect(Q(-11), Z(0), 22 * ex, 40 * ez); c.clip(); c.beginPath(); c.arc(Q(x), Z(0), .8 * ex, 0, 7); c.stroke(); c.restore(); } });
    const cesped = suelo(26, 39, new X.MeshLambertMaterial({ map: t }), 0, 17.5); cesped.receiveShadow = true;
    // porteria con red
    const blanco = new X.MeshStandardMaterial({ color: '#ffffff', roughness: .35 }), palo = (x, y, z, l, eje, r = .07) => { const p = pon(S, new X.CylinderGeometry(r, r, l, 12), blanco, x, y, z); if (eje === 'x') p.rotation.z = Math.PI / 2; p.castShadow = true; return p; };
    palo(-G.medio, G.alto / 2, 0, G.alto); palo(G.medio, G.alto / 2, 0, G.alto); palo(0, G.alto, 0, G.medio * 2 + .14, 'x'); for (const x of [-G.medio, G.medio]) palo(x, .05, -1, 2, 'z', .04).rotation.x = Math.PI / 2;
    const p = [], a = G.medio, fondo = y => -2 + .9 * (y / G.alto) ** 1.6, ny = 13, nx = 38, cu = i => i / ny * G.alto; for (let i = 0; i <= nx; i++) { const x = -a + i * 2 * a / nx; for (let j = 0; j < ny; j++) p.push(x, cu(j), fondo(cu(j)), x, cu(j + 1), fondo(cu(j + 1))); p.push(x, G.alto, 0, x, G.alto, fondo(G.alto)); }
    for (let j = 0; j <= ny; j++) { p.push(-a, cu(j), fondo(cu(j)), a, cu(j), fondo(cu(j))); for (const x of [-a, a]) p.push(x, cu(j), 0, x, cu(j), fondo(cu(j))); } for (let k = 1; k < 9; k++) for (const x of [-a, a]) { const z = -2 * k / 9; p.push(x, 0, z, x, G.alto * Math.min(1, z > -1.1 ? 1 : (z + 2) / .9), z); } for (let k = 1; k < 5; k++) p.push(-a, G.alto, -1.1 * k / 5, a, G.alto, -1.1 * k / 5);
    red = new X.LineSegments(new X.BufferGeometry().setAttribute('position', new X.Float32BufferAttribute(p, 3)), new X.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5 })); S.add(red);
    // vallas, gradas con publico, focos y banderines
    const val = tela(2048, 64, c => { const T = [['¡VAMOS, EQUIPO!', '#3b1a78', '#ffd43b'], ['ZUMO TROPICAL', '#d9308f', '#ffffff'], ['PLAYA PENALTI', '#0f8fa8', '#ffffff'], ['BOTAS COMETA', '#ffd43b', '#24104f']]; for (let i = 0; i < 8; i++) { const [s, f, q] = T[i % 4]; c.fillStyle = f; c.fillRect(i * 256, 0, 256, 64); c.fillStyle = q; c.font = '30px Titulo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, i * 256 + 128, 34); } }), mv = new X.MeshLambertMaterial({ map: val });
    const valla = (x, z, w, g) => { const m = pon(S, new X.PlaneGeometry(w, .9), mv, x, .45, z); m.rotation.y = g; return m; }; tapan.push(valla(0, -2.9, 27, 0)); valla(-13.4, 16, 38, Math.PI / 2); valla(13.4, 16, 38, -Math.PI / 2); valla(0, 37.5, 27, Math.PI);
    const cuerpo = new X.CapsuleGeometry(.23, .36, 1, 5), cara = new X.SphereGeometry(.17, 5, 4), ropa = ['#f7c21c', '#1f49c9', '#ffffff', '#d9308f', '#e8edf2', '#17a2b8', '#f4623a', '#33363f'].map(C), piel = ['#e8b48c', '#8d5a3a', '#c98a5a', '#6b4027', '#f0c4a0'].map(C);
    const grada = (x, z, w, g, filas) => { const o = new X.Group(); for (let i = 0; i < filas; i++) pon(o, new X.BoxGeometry(w, .75 + i * .62, 1.05), i % 2 ? '#a9a3b8' : '#b9b3c6', 0, (.75 + i * .62) / 2, -i * 1.05); const por = Math.floor(w / .72), n = por * filas, A = new X.InstancedMesh(cuerpo, new X.MeshLambertMaterial(), n), B = new X.InstancedMesh(cara, new X.MeshLambertMaterial(), n), m = new X.Matrix4(); let k = 0;
      for (let i = 0; i < filas; i++) for (let j = 0; j < por; j++) { const v = Math.random() < .13, px = -w / 2 + .4 + j * .72 + Math.random() * .16, py = 1.1 + i * .62, pz = -i * 1.05 + Math.random() * .2; m.makeTranslation(px, v ? -9 : py, pz); A.setMatrixAt(k, m); A.setColorAt(k, ropa[Math.random() * 8 | 0]); m.makeTranslation(px, v ? -9 : py + .52, pz); B.setMatrixAt(k, m); B.setColorAt(k, piel[Math.random() * 5 | 0]); k++; }
      const gente = new X.Group(); gente.add(A, B); o.add(gente); publico.push(gente); const te = pon(o, new X.BoxGeometry(w + 1, .16, filas * 1.05 + 1), '#ffffff', 0, filas * .62 + 3.6, -filas * .5); te.rotation.x = .1; for (let q = -1; q <= 1; q++) pon(o, new X.CylinderGeometry(.1, .1, filas * .62 + 3.6, 6), '#e8edf2', q * w * .46, (filas * .62 + 3.6) / 2, -filas * 1.05 - .3); o.position.set(x, 0, z); o.rotation.y = g; S.add(o); return o; };
    tapan.push(grada(0, -4.6, 26, 0, 7)); lados.push([grada(-15.2, 16, 36, Math.PI / 2, 6), () => cam.position.x > -13], [grada(15.2, 16, 36, -Math.PI / 2, 6), () => cam.position.x < 13], [grada(0, 40, 26, Math.PI, 6), () => cam.position.z < 38]);
    for (const [x, z] of [[-17, -8], [17, -8]]) { pon(S, new X.CylinderGeometry(.18, .28, 15, 8), '#c9ced6', x, 7.5, z); const f = pon(S, new X.BoxGeometry(3.4, 1.8, .3), '#2c313b', x, 15.4, z); f.lookAt(0, 0, 12); const lu = new X.MeshBasicMaterial({ color: '#fff8e0' }); for (let i = 0; i < 8; i++) pon(f, new X.CircleGeometry(.32, 12), lu, -1.2 + (i % 4) * .8, i < 4 ? .42 : -.42, .17); }
    for (const x of [-11, 11]) { pon(S, new X.CylinderGeometry(.025, .025, 1.5, 6), '#f4f4f4', x, .75, 0); const b = pon(S, new X.PlaneGeometry(.45, .3), new X.MeshLambertMaterial({ color: C('#d9308f'), side: X.DoubleSide }), x + .22, 1.34, 0); b.castShadow = true; }
    const hoja = new X.SphereGeometry(1, 8, 5); for (const [x, z, h] of [[-21, -9, 9], [22, -11, 10], [-25, -3, 8], [9, -16, 11], [-8, -17, 10], [26, 2, 9]]) { const g = new X.Group(); const q = pon(g, new X.CylinderGeometry(.18, .34, h, 7), '#8f6a42', 0, h / 2, 0); q.rotation.z = .07; for (let i = 0; i < 8; i++) { const r = new X.Group(); r.position.set(-h * .035, h, 0); r.rotation.y = i * .785; const l = pon(r, hoja, i % 2 ? '#2c8a4a' : '#3fa558', 1.5, -.35, 0); l.scale.set(1.75, .09, .4); l.rotation.z = -.38; g.add(r); } g.position.set(x, 0, z); S.add(g); }
    pon(S, new X.CylinderGeometry(5, 34, 34, 22), '#6f6a86', 34, 15, -105); pon(S, new X.CylinderGeometry(4.6, 5.4, 2.2, 22), '#ff7a2e', 34, 31.6, -105); pon(S, new X.ConeGeometry(30, 18, 18), '#5d8a5a', -42, 7, -95);
    const bt = tela(256, 128, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#20222c'; for (const [x, y] of [[0, 64], [51, 34], [51, 98], [102, 64], [154, 34], [154, 98], [205, 64], [256, 64], [128, 2], [128, 126]]) { c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(x + Math.sin(i * 1.257) * 15, y - Math.cos(i * 1.257) * 13); c.fill(); } });
    balon = new X.Mesh(new X.SphereGeometry(.2, 20, 14), new X.MeshStandardMaterial({ map: bt, roughness: .45 })); balon.castShadow = true; S.add(balon);
    aro = new X.Mesh(new X.TorusGeometry(1, .06, 8, 36), new X.MeshBasicMaterial({ color: C('#ffd43b'), toneMapped: false })); marca = new X.Mesh(new X.RingGeometry(.62, .78, 32), new X.MeshBasicMaterial({ color: C('#ffd43b'), toneMapped: false, transparent: true, opacity: .95, depthWrite: false })); marca.rotation.x = -Math.PI / 2; S.add(aro, marca);
    conf = new X.InstancedMesh(new X.PlaneGeometry(.18, .11), new X.MeshBasicMaterial({ side: X.DoubleSide }), 110); const co = ['#ffd43b', '#ff4fb0', '#5fd6de', '#ffffff'].map(C); for (let i = 0; i < 110; i++) conf.setColorAt(i, co[i % 4]); conf.frustumCulled = false; conf.visible = false; S.add(conf);
    cola = new X.InstancedMesh(new X.SphereGeometry(.2, 8, 6), new X.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: .75, depthWrite: false }), 26); cola.frustumCulled = false; cola.visible = false; S.add(cola);
  }
  function talla() { const cv = $('tres'), w = cv.clientWidth, h = cv.clientHeight, d = Math.min([2, 1.5, 1.25][nivel], devicePixelRatio || 1), k = `${w},${h},${d}`; if (k === sello || !w || !h) return; sello = k; R.setPixelRatio(d); R.setSize(w, h, false); const t = $('trazo'), q = Math.min(2, devicePixelRatio || 1); t.width = w * q; t.height = h * q; for (const c of [cam, fija, camV]) { c.aspect = w / h; c.updateProjectionMatrix(); } meta = null; }
  // si el movil no llega, baja primero la resolucion y despues quita las sombras
  function vigila(dt) { if (api.ahorro || nivel > 1) return; lentos = Math.max(0, lentos + (dt > .024 ? 1 : -1)); if (lentos > 50) { nivel++; lentos = 0; if (nivel === 2) { R.shadowMap.enabled = false; sol.castShadow = false; S.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); } } }

  function monta(e, heroe) {
    lista(); if ($('tres').parentNode !== $('campo')) $('campo').prepend($('tres')); for (const f of fig) S.remove(f.G); fig = []; rastro = []; meta = null; foco = null; mira = { giro: 0, alza: 0, zoom: 1 }; conf.position.set(0, 0, 0); asent = 0; vistos = e.nev || 0; libre = null; onda = 9; for (const o of tapan) o.visible = e.tipo !== 'parada'; conf.visible = false; for (const g of publico) g.position.y = 0;
    const mete = (id, q, yaw, rol, o = {}) => { const f = Personaje.crea(id, o); f.q = q; f.rol = rol; f.id0 = fig.length; f.x = q.x; f.z = q.z; f.yaw = f.yaw0 = yaw; f.portero = rol === 'por' || rol === 'mio'; f.G.position.set(q.x, 0, q.z); f.G.rotation.y = yaw; S.add(f.G); fig.push(f); };
    if (e.tipo === 'parada') { mete(heroe, { x: 0, z: .4 }, 0, 'mio', { guantes: '#ff7a1a', look }); mete(e.clase, { x: e.de.x - .4, z: e.de.z + 3.4 }, Math.PI, 'chuta', { escala: e.clase === 'nubarron' ? 1.4 : 1.25 }); }
    else { e.yo.forEach((j, i) => mete(i ? 'eq' + i : heroe, j, Math.PI, 'yo', i ? {} : { look })); e.el.forEach(j => mete(e.clase, j, 0, 'el')); mete(e.clase, e.por, 0, 'por', { guantes: '#ff7a1a', escala: e.clase === 'nubarron' ? 1.4 : 1.25 }); }
  }
  let mira = { giro: 0, alza: 0, zoom: 1 }, foco = null, girada = false;
  const rumbo = (az, el) => new X.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const coloca = () => { const a = foco || { ob: meta.ob.clone().lerp(meta.ba, Math.max(0, 1 - mira.zoom) * 1.5), dir: rumbo(meta.az + mira.giro, meta.el + mira.alza), d: meta.d * mira.zoom }; fija.position.copy(a.ob).addScaledVector(a.dir, a.d); fija.lookAt(a.ob); return { p: fija.position, q: fija.quaternion }; };
  // dedos: fracciones de pantalla recorridas y factor de zoom
  function mueve(dx, dy, z = 1) { if (!meta || foco) return; const l = (x, a, b) => Math.max(a, Math.min(b, x)); mira.giro = l(mira.giro - dx * 2.4, -1.3, 1.3); mira.alza = l(mira.alza + dy * 1.8, -.2, .75); mira.zoom = l(mira.zoom / z, .45, 1.5); girada = true; }
  const centra = () => { mira = { giro: 0, alza: 0, zoom: 1 }; if (meta) { meta = null; } }, movida = () => !!(mira.giro || mira.alza || mira.zoom !== 1);
  // acerca la camara al protagonista para ver su baile
  function enfoca(e) { const f = fig[0], az = e.tipo === 'parada' ? 0 : Math.atan2(cam.position.x - f.x, cam.position.z - f.z), dir = rumbo(az, .1), ob = new X.Vector3(f.x, 1.15, f.z); foco = { ob, dir, d: 6.2 / Math.min(1, cam.aspect * 1.1) }; asent = 0; for (const o of tapan) o.visible = true; conf.position.set(f.x, 0, f.z - 1.8); f.yaw = az; f.mirando = az;
    for (const g of fig) if (g !== f) { const x = g.x - f.x, z = g.z - f.z, k = x * dir.x + z * dir.z; if (k > -1 && Math.abs(x * dir.z - z * dir.x) < 1.6) g.G.visible = false; } }
  // aleja la camara hasta que entren balon, companeros y porteria
  function encuadra(e) {
    let P, ob, az, el; const v = (x, y, z) => new X.Vector3(x, y, z), por = [v(-4.4, 0, 0), v(4.4, 0, 0), v(-4.4, 3, 0), v(4.4, 3, 0)];
    if (e.tipo === 'parada') { P = [...por, v(e.de.x, 2.4, e.de.z)]; ob = v(0, 1.5, 3); az = Math.PI; el = Math.atan(.27); }
    else { const b = e.b; P = [...por, v(b.x, 0, b.z), ...e.yo.map(j => v(j.x, 1.2, j.z))]; az = Math.atan2(b.x, b.z + 6) * .55 + mira.giro; el = .537 + mira.alza; ob = v(b.x * .4, .5, b.z * .42); }
    const dir = rumbo(az, el), ob0 = ob.clone(), ca = Math.cos(az), sa = Math.sin(az), c1 = q => Math.max(-1, Math.min(1, q));
    for (let d = 14; d < 75; d += .5) { let cabe; ob.copy(ob0);
      for (let k = 0; k < 8; k++) { fija.position.copy(ob).addScaledVector(dir, d); fija.lookAt(ob); fija.updateMatrixWorld();
        const n = P.map(p => p.clone().project(fija)), xs = n.map(q => q.x), ys = n.map(q => q.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        cabe = n.every(q => q.z < 1) && x0 > -.88 && x1 < .88 && y0 > -.8 && y1 < .72; if (cabe || n.some(q => q.z >= 1)) break;
        const ex = c1((x0 + x1) / 2) * d * .18; if (e.tipo === 'parada') { ob.x -= ex; ob.y += c1((y0 + y1 + .42) / 2) * d * .26; } else { const ey = c1((y0 + y1 + .08) / 2) * d * .36; ob.x += ex * ca - ey * sa; ob.z -= ex * sa + ey * ca; } }
      if (cabe) break; }
    const d = fija.position.distanceTo(ob); return { ob, ba: new X.Vector3(e.b.x, .5, e.b.z), az: az - mira.giro, el: el - mira.alza, d };
  }
  const quieta = () => !!meta && asent >= 1;
  const rayo = (x, y) => { const cv = $('tres'), r = new X.Raycaster(); r.setFromCamera(new X.Vector2(x / cv.clientWidth * 2 - 1, 1 - y / cv.clientHeight * 2), cam); return r.ray; };
  const corta = (r, eje, val) => { const d = r.direction[eje]; if (Math.abs(d) < 1e-6) return null; const t = (val - r.origin[eje]) / d; return t > 0 ? r.origin.clone().addScaledVector(r.direction, t) : null; };
  // punto de pantalla -> cesped o, mas alla de la linea de gol, plano de la porteria
  function enCampo(x, y, ultimo) { const r = rayo(x, y), s = corta(r, 'y', 0); if (s && s.z > 0) return { x: s.x, y: 0, z: s.z }; const g = corta(r, 'z', 0); return g ? { x: g.x, y: ultimo ? Math.max(0, g.y) : 0, z: 0 } : null; }
  const enPorteria = (x, y) => { const p = corta(rayo(x, y), 'z', 0); return p && { x: p.x, y: p.y }; };
  const aPantalla = p => { const cv = $('tres'), n = new X.Vector3(p.x, p.y || 0, p.z).project(cam); return { x: (n.x + 1) / 2 * cv.clientWidth, y: (1 - n.y) / 2 * cv.clientHeight }; };

  function sucesos(e) {
    const n = (e.nev || 0) - vistos; vistos = e.nev || 0; const A = Personaje.accion, yo = i => fig[i], el = i => fig[e.yo.length + i], por = fig.find(f => f.rol === 'por'), mio = fig.find(f => f.rol === 'mio');
    for (const { k, i } of n > 0 ? e.ev.slice(-n) : []) {
      if (k === 'pase') A(yo(i), 'pasa'); if (k === 'tiro') A(e.tipo === 'parada' ? fig[1] : yo(i), 'chuta'); if (k === 'cabezazo') A(yo(i), 'cabezazo'); if (k === 'recibe') A(yo(i), 'control'); if (k === 'salta') A(yo(i), 'salta', { fijo: true });
      if (['bloqueo', 'corte', 'robo'].includes(k) && i != null) A(el(i), e.b.y > 1.2 ? 'salta' : 'entrada');
      if (k === 'estirada') { const dx = e.por.tx, dy = e.por.ty, s = Math.sign(dx) || 1; A(mio, 'estira', { lado: -s, dx: Math.abs(dx) < .7 ? 0 : dx, alto: Math.max(.35, dy) / mio.escala, sigue: true }); }
      if (k === 'gol' || k === 'parada') { onda = 0; if (k === 'gol') { libre = { ...e.b, vx: e.v?.x * .5 || 0, vy: e.v?.y * .5 || 0, vz: e.v?.z || -8 }; fig.forEach(f => { if (f.rol === 'yo') A(f, f === fig[0] ? 'baile' : 'celebra'); if (f.rol === 'el') A(f, 'lamenta'); }); } else setTimeout(() => { if (fig.includes(mio)) { mio.portero = false; A(mio, 'baile'); } }, 900); }
      if (['fuera', 'angulo'].includes(k)) libre = { ...e.b, vx: e.v?.x || 0, vy: e.v?.y || 0, vz: e.v?.z || -8 }; if (k === 'encajado') libre = { ...e.b, vx: 0, vy: 0, vz: -9 };
      if (['corte', 'robo', 'portero', 'fuera', 'perdido', 'lejos', 'fuerajuego', 'angulo', 'tiempo'].includes(k)) fig.forEach(f => { if (f.rol === 'yo' && !f.an) A(f, 'lamenta'); }); if (k === 'encajado') A(fig[1], 'celebra'); }
    if (e.tr?.tiro && por && por.an?.k !== 'estira' && e.t > .15 && (e.por.va || 0)) { const s = Math.sign(e.por.va); A(por, 'estira', { lado: -s, dx: s * 2.6, alto: Math.max(.45, Math.min(1.9, e.tr.E.y)) / por.escala }); }
    if (por && por.an?.k === 'estira' && ['piensa', 'conduce'].includes(e.fase)) por.an = null;
  }
  let con = -1, tq = -1, finT = 0;
  const gira = (f, a, k) => { f.yaw += Math.atan2(Math.sin(a - f.yaw), Math.cos(a - f.yaw)) * k; };
  function pinta(e, dt, t, dedo, guia) {
    talla(); vigila(dt); if (!meta || (e.tipo === 'ataque' && e.fase === 'piensa' && (e.con !== con || (e.nev || 0) !== tq))) { const nueva = !meta; mira.zoom = 1; meta = encuadra(e); con = e.con; tq = e.nev || 0; asent = 0; if (nueva) { const c = coloca(); cam.position.copy(c.p); cam.quaternion.copy(c.q); asent = 1; } }
    if (girada) { girada = false; if (!foco) { if (e.fase === 'piensa') meta = encuadra(e); const c = coloca(); cam.position.lerp(c.p, .6); cam.quaternion.slerp(c.q, .6); asent = Math.min(asent, .8); } } // al girar, balon, companeros y porteria siguen a la vista
    if (asent < 1) { asent = Math.min(1, asent + dt / (foco ? 1.4 : .5)); const c = coloca(), k = asent === 1 ? 1 : 1 - Math.exp(-dt * (foco ? 4.5 : 9)); cam.position.lerp(c.p, k); cam.quaternion.slerp(c.q, k); }
    for (const [g, dentro] of lados) g.visible = dentro();
    cam.updateMatrixWorld(); sucesos(e); finT = e.fase === 'fin' ? finT + dt : 0; const bien = Jugada.exito(e), piensa = e.tipo === 'ataque' && e.fase === 'piensa', b = e.b;
    for (const f of fig) { let x = f.q.x, z = f.q.z;
      if (f.rol === 'chuta') { const k = e.fase === 'carrera' ? Math.max(0, 1 - e.t / 1.4) : 0; x = e.de.x - .4; z = e.de.z + .35 + k * 3; }
      if (f.rol === 'mio' || (f.rol === 'por' && f.an?.k === 'estira')) { const s = f.rol === 'mio' ? e.por.tx : e.por.va * 9, l = f.an?.k === 'estira' ? Math.min(1, f.an.t / .3) * Math.min(1, Math.abs(f.an.dx) / 1.6) : 0; x = f.an?.k === 'baile' ? f.x : e.por.x - Math.sign(s) * l * 1.25; } // las manos llegan al balon, no los pies
      const dx = x - f.x, dz = z - f.z, v = dt > 0 ? Math.min(9, Math.hypot(dx, dz) / dt) : 0; f.v += (v - f.v) * Math.min(1, dt * 14); f.x = x; f.z = z;
      if (f.portero) { if (f.rol === 'por' && f.an?.k !== 'estira') gira(f, Math.atan2(b.x - x, Math.max(1, b.z - z)), Math.min(1, dt * 6)); else gira(f, 0, Math.min(1, dt * 10)); }
      else if (f.v > 1 && Math.hypot(dx, dz) > .001 && !f.an) gira(f, Math.atan2(dx, dz), Math.min(1, dt * 11));
      else if (e.fase !== 'fin' && f.rol !== 'chuta') { const m = e.yo?.[e.con] === f.q && f.rol === 'yo'; const o = m ? (e.tr && e.tr.E) || e.cd || { x: 0, z: 0 } : b; if (Math.hypot(o.x - x, o.z - z) > .3) gira(f, Math.atan2(o.x - x, o.z - z), Math.min(1, dt * 9)); }
      else if (e.fin === 'gol' && f.rol === 'yo' && f.mirando == null) gira(f, Math.atan2(cam.position.x - x, cam.position.z - z), Math.min(1, dt * 5));
      if (f.an?.k === 'salta' && f.an.fijo && !(piensa && e.cab)) f.an.fijo = false; Personaje.anima(f, dt, t); f.G.position.set(x, 0, z); f.G.rotation.y = f.yaw; }
    // balon: en los pies de quien lo lleva, en vuelo o suelto tras la jugada
    const ob = { x: 0, y: 0, z: 0 }; if ((piensa || e.fase === 'conduce' || (e.fase === 'vuela' && e.t < 0)) && e.tipo === 'ataque') { const f = fig[e.con]; ob.x = Math.sin(f.yaw) * .5 + Math.cos(f.yaw) * -.2; ob.z = Math.cos(f.yaw) * .5 - Math.sin(f.yaw) * -.2; if (b.y > 1.2) { ob.y = .45; ob.x *= .8; ob.z *= .8; } }
    const ko = Math.min(1, dt * 16); for (const k of 'xyz') off[k] += (ob[k] - off[k]) * ko; let P = { x: b.x + off.x, y: Math.max(.2, b.y + off.y), z: b.z + off.z };
    if (libre) { libre.vy -= 9.8 * dt; for (const k of 'xyz') libre[k] += libre['v' + k] * dt; if (libre.y < .2) { libre.y = .2; libre.vy *= -.45; libre.vx *= .8; libre.vz *= .8; } if (e.fin !== 'fuera' && e.fin !== 'angulo' && libre.z < -1.55) { libre.z = -1.55; libre.vz = .4; libre.vx *= .3; } P = libre; }
    if (e.fin === 'parada' && (finT > .9 || foco)) P = { x: e.por.x + .9, y: .2, z: e.por.z || .6 };
    else if (e.fin === 'portero' || e.fin === 'parada') { const f = fig.find(q => q.rol === 'por' || q.rol === 'mio'), h = new X.Vector3(), q = new X.Vector3(); f.G.updateMatrixWorld(true); f.hs[9].getWorldPosition(h); f.hs[13].getWorldPosition(q); h.add(q).multiplyScalar(.5); P = { x: h.x, y: Math.max(.2, h.y), z: h.z + (e.tipo === 'parada' ? .15 : .15) }; }
    const dx = P.x - balon.position.x, dz = P.z - balon.position.z; balon.position.set(P.x, P.y, P.z); if (Math.hypot(dx, dz) < 3) { balon.rotateOnWorldAxis(new X.Vector3(1, 0, 0), dz * 4); balon.rotateOnWorldAxis(new X.Vector3(0, 0, 1), -dx * 4); }
    // estela del balon: puntos por los que ha pasado, cada vez mas pequenos
    const ll = e.fuego || e.tr?.fuego; balon.material.color.set(ll ? '#ff9a3a' : '#ffffff'); balon.material.emissive.set(ll ? '#a02800' : '#000000'); const es = e.tr?.fuego ? 'fuego' : look.estela;
    if (es && e.tipo === 'ataque') { if ((e.fase === 'vuela' && e.t > 0) || (libre && e.fin === 'gol' && finT < .4)) { if (!rastro.length) rastro.push({ x: P.x, y: P.y, z: P.z }); const u = rastro[0], n = Math.min(12, Math.floor(Math.hypot(P.x - u.x, P.y - u.y, P.z - u.z) / .28)); for (let i = 1; i <= n; i++) rastro.unshift({ x: u.x + (P.x - u.x) * i / n, y: u.y + (P.y - u.y) * i / n, z: u.z + (P.z - u.z) * i / n }); } else rastro.pop(), rastro.pop(); if (rastro.length > 26) rastro.length = 26;
      cola.visible = rastro.length > 1; if (cola.visible) { const m = new X.Matrix4(), co = DATOS.premios[es].colores.map(C); for (let i = 0; i < 26; i++) { const q = rastro[i]; if (q) { const k = (e.tr?.fuego ? 1.9 : 1.15) * (1 - i / 27); m.makeScale(k, k, k).setPosition(q.x, q.y, q.z); } else m.makeScale(0, 0, 0); cola.setMatrixAt(i, m); cola.setColorAt(i, co[Math.min(co.length - 1, Math.floor(i / 26 * co.length))]); } cola.instanceMatrix.needsUpdate = true; cola.instanceColor.needsUpdate = true; } } else cola.visible = false;
    if (onda < 1) { onda += dt; red.scale.z = 1 + Math.sin(onda * 22) * .12 * Math.max(0, 1 - onda); red.position.z = 0; } if (bien) for (const g of publico) g.position.y = Math.abs(Math.sin(finT * 8 + g.id)) * .22 * Math.max(0, 1 - finT / 4);
    aro.visible = !!e.aro && e.fase === 'vuela'; if (aro.visible) { aro.position.set(e.hacia.x, e.hacia.y, 0); aro.scale.setScalar(.5 + .9 * (1 - e.t / e.dura)); }
    marca.visible = piensa; if (piensa) { marca.position.set(fig[e.con].x, .03, fig[e.con].z); marca.scale.setScalar(1 + Math.sin(t * 5) * .06); }
    if (finT && bien) { conf.visible = true; const m = new X.Object3D(); for (let i = 0; i < 110; i++) { const a = i * 2.4, r = 1 + (i % 9) * .55; m.position.set(Math.cos(a) * r * Math.min(1.5, finT * 2), Math.max(.04, 3 + (i % 7) * .5 + finT * 5 - finT * finT * 3.4), 1.8 + Math.sin(a) * r * .5); m.rotation.set(finT * 5 + i, i, finT * 3); m.updateMatrix(); conf.setMatrixAt(i, m.matrix); } conf.instanceMatrix.needsUpdate = true; }
    const cz = e.tipo === 'parada' ? 7 : Math.min(17, Math.max(8, b.z * .55)); sol.target.position.set(b.x * .3, 0, cz); sol.position.set(b.x * .3 - 11, 26, cz + 9);
    if (!api.ahorro) R.render(S, cam); // ahorro: solo para las pruebas
    const cv = $('trazo'), d = cv.width / cv.clientWidth || 1; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, cv.clientWidth, cv.clientHeight); ctx.lineCap = ctx.lineJoin = 'round';
    const linea = (ps, w, c, gu) => { ctx.setLineDash(gu || []); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ps.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); ctx.setLineDash([]); };
    if (dedo && dedo.length > 1) { linea(dedo, 11, 'rgba(36,16,79,.45)'); linea(dedo, 6, '#ffd43b'); }
    else if (guia && piensa && quieta()) { const A = balon.position, [gx, gy, gz] = guia.a, L = Math.hypot(gx - A.x, gz - A.z), nx = -(gz - A.z) / L, nz = (gx - A.x) / L, ps = Array.from({ length: 21 }, (_, i) => { const s = i / 20, w = 4 * s * (1 - s) * guia.c * L; return aPantalla({ x: A.x + (gx - A.x) * s + nx * w, y: .1 + gy * s, z: A.z + (gz - A.z) * s + nz * w }); }); linea(ps, 5, 'rgba(255,255,255,.95)', [2, 12]); const k = Math.min(1, (t % (guia.s + .7)) / guia.s) * 20, i = Math.min(19, Math.floor(k)), r = k - i, q = { x: ps[i].x + (ps[i + 1].x - ps[i].x) * r, y: ps[i].y + (ps[i + 1].y - ps[i].y) * r }; ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.strokeStyle = '#24104f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(q.x, q.y, 14, 0, 7); ctx.fill(); ctx.stroke(); }
  }
  // vestuario: el mismo lienzo, con un solo personaje que gira
  let look = {}; // premios puestos por el perfil activo
  function vitrina(id, lk, caja, dt, t) { const cl = id + JSON.stringify(lk); lista(); const cv = $('tres'); if (cv.parentNode !== caja) { caja.prepend(cv); sello = ''; } talla(); if (enV?.cl !== cl) { if (enV) V.remove(enV.f.G); enV = { cl, f: Personaje.crea(id, { escala: 1, look: lk }) }; V.add(enV.f.G); giroV = -.2; Personaje.accion(enV.f, 'baile'); } giroV = Math.sin(t * .5) * .45; enV.f.G.rotation.y = giroV; Personaje.anima(enV.f, dt, t); camV.position.set(0, 1.25, 4.9 / Math.min(1, camV.aspect * 1.15)); camV.lookAt(0, .98, 0); if (!api.ahorro) { R.setClearColor(0, 0); R.render(V, camV); } }
  const baila = () => { if (enV) Personaje.accion(enV.f, 'baile'); };
  // retrato fijo sobre fondo transparente, para el mapa y las ventanas
  const fotos = {}; let nf = 0; function retrato(id, pose = 'frente', lk = DATOS.personajes.some(p => p[0] === id) ? look : {}) {
    const k = id + pose + JSON.stringify({ ...lk, estela: 0, baile: pose === 'baile' ? lk.baile : 0 }); if (fotos[k]) return fotos[k]; if (!lista()) return null; const w = 300, h = 400, f = Personaje.crea(id, { escala: 1, look: lk }); if (enV) V.remove(enV.f.G); V.add(f.G); f.G.rotation.y = { frente: -.35, atras: 2.6, baile: -.2 }[pose] ?? .95; if (pose === 'baile') { Personaje.accion(f, 'baile'); f.an.t = 1.55; } else if (pose.startsWith('corre')) { f.v = 5; f.fase = pose === 'corre1' ? 1.2 : 4.3; } Personaje.anima(f, 0, 1, 1); if (enV) V.add(enV.f.G), enV.f.G.visible = false;
    const c = new X.PerspectiveCamera(24, w / h, .1, 30); c.position.set(0, 1.2, 5.3); c.lookAt(0, 1, 0); R.setPixelRatio(1); R.setSize(w, h, false); R.setClearColor(0, 0); R.render(V, c); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage($('tres'), 0, 0); V.remove(f.G); if (enV) enV.f.G.visible = true; sello = ''; if (++nf > 90) { nf = 0; for (const z in fotos) delete fotos[z]; } return fotos[k] = cv;
  }
  const api = { get estela() { return cola && cola.visible ? rastro.length : 0; }, set look(l) { look = l || {}; }, baila, mueve, centra, movida, enfoca, get heroe() { const v = new X.Vector3(fig[0].x, 1.1, fig[0].z); return { x: v.x, z: v.z, ...(p => ({ px: p.x, py: p.y }))(aPantalla(v)) }; }, get enfocada() { return !!foco && asent >= 1; }, lista, monta, pinta, vitrina, retrato, quieta, enCampo, enPorteria, aPantalla, ahorro: false, get nivel() { return nivel; }, get carga() { return { ...R.info.render }; } }; return api;
})();
