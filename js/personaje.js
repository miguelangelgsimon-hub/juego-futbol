// Personajes 3D: mallas de Quaternius (CC0) y animaciones propias calculadas hueso a hueso.
const Personaje = (() => {
  const X = window.THREE, H = MODELOS.huesos, I = Object.fromEntries(H.map((h, i) => [h, i])), col = h => new X.Color(h).convertSRGBToLinear();
  const comun = { Skin: '#d99a6c', Eyebrows: '#3a241a', Eye: '#1d1410', Hair: '#4a2c1a', Hair_Black: '#1d1a24', Hair_Brown: '#4a2c1a', Hair_Blond: '#d8a63f', Brown: '#4a3020', White: '#f2f2f2', Black: '#26262e', Grey: '#7d8490', Gold: '#f0b429', Metal: '#c3cad4', Earrings: '#e0b050' };
  const equipo = (kit, corto, media, bota, piel, pelo) => ({ 'Body:LightBrown': kit, 'Body:White': kit, 'Legs:LightBlue': corto, 'Legs:Gold': corto, 'Legs:Brown_02': corto, 'Legs:Brown2': media, 'Legs:Purple': bota, 'Legs:White': '#ffffff', Skin: piel, Hair: pelo, Hair_Brown: pelo, Hair_Blond: pelo, Red: pelo, Brown: '#2a1c14' });
  const KIT = ['#f7c21c', '#1f49c9', '#1f49c9', '#f4f4f4'];
  const FICHA = {
    marea: ['marea', { LightBrown: '#12b3c7', Red_Dark: '#f4623a', Earrings: '#7a4a2a' }],
    cresta: ['cresta', { Red_Dark: '#e0245e', Red: '#ff3d7a', LightBlue: '#3565b0', Black: '#24242c', Skin: '#c98658' }],
    cometa: ['cometa', { SciFi_Light: '#f3f3f6', SciFi_MainDark: '#2a2f3c', SciFi_Light_Accent: '#ff7a1a', SciFi_Main: '#c4cbd8', Grey: '#5d6675' }],
    rancho: ['rancho', { LightBlue: '#3a72bd', Brown: '#8a5a30', Beige: '#d8432f', Brown2: '#6a4526', Red: '#c43a3a', Skin: '#8d5a3a' }],
    nova: ['nova', { Black: '#20222c', LightBlue: '#27cdf5', Metal: '#dfe5ee', Blue: '#1a49cf', Hair_Black: '#181822' }],
    bruma: ['bruma', { Purple: '#6a35c9', Gold: '#ffc93d', Brown2: '#5a3a86', Hair_Black: '#d9308f', Brown: '#3a2350' }],
    chispa: ['chispa', { Pink: '#ff3f9b', Black: '#23232b', Grey: '#9aa1ad', Hair_Brown: '#3a1f4a', Skin: '#7a4a30' }],
    sombra: ['sombra', { Black: '#2d3350', LightBrown: '#b08a5a', DarkBrown: '#4a3a6a', Gold: '#f0b429', White: '#e6ebf5', Brown: '#3a3050' }],
    eq0: ['eq5', equipo(...KIT, '#a86d45', '#1c1512')], eq1: ['eq1', equipo(...KIT, '#e8b48c', '#3a2214')], eq2: ['eq2', equipo(...KIT, '#6b4027', '#17120f')], eq3: ['eq3', equipo(...KIT, '#f0c4a0', '#c98a2b')], eq4: ['eq4', equipo(...KIT, '#c98a5a', '#7a2f1a')], eq5: ['eq5', equipo(...KIT, '#8d5a3a', '#1a1412')],
    robot: ['cometa', { SciFi_Light: '#8fa3b5', SciFi_MainDark: '#1c2b3a', SciFi_Light_Accent: '#28e0ff', SciFi_Main: '#4d6679', Grey: '#33414f' }],
    ninja: ['ninja', { Swat_Black: '#b3202f', Swat: '#22202c', Visor: '#0d0d12' }],
    gigante: ['ninja', { Swat_Black: '#7a614f', Swat: '#4d5b3a', Visor: '#1a1510' }],
    nubarron: ['nubarron', { Blue: '#22388c', Metal: '#aebbe0', Beige: '#4a63c4', Metal_Dark: '#3a4675', Hair_White: '#f4f6ff', Gold: '#ffd43b', DarkBrown: '#2a2348', Skin: '#b9c3e6' }] };
  const cache = {};
  function malla(id, guantes, botas) {
    const k = id + (guantes || '') + (botas || ''); if (cache[k]) return cache[k]; const [mod, pal] = FICHA[id], m = MODELOS.lista[mod], bin = atob(m.d), u = new Uint8Array(bin.length); for (let i = 0; i < u.length; i++) u[i] = bin.charCodeAt(i);
    let o = 0; const b = u.buffer, P = new Int16Array(b, 0, m.v * 3); o = m.v * 6; const ix = new Uint16Array(b, o, m.i); o += m.i * 2; const N = new Int8Array(b, o, m.v * 3); o += m.v * 3; const J = new Uint8Array(b, o, m.v * 4); o += m.v * 4; const W = new Uint8Array(b, o, m.v * 4); o += m.v * 4; const M = new Uint8Array(b, o, m.v);
    const tinta = m.m.map(n => { const c = n.split(':').pop(); return col(pal[n] || pal[c] || comun[c] || '#999999'); }), gu = guantes && col(guantes), bo = botas && col(botas), C = new Float32Array(m.v * 3);
    for (let i = 0; i < m.v; i++) (gu && H[J[i * 4]].startsWith('Hand') ? gu : bo && H[J[i * 4]].startsWith('Foot') ? bo : tinta[M[i]]).toArray(C, i * 3);
    const g = new X.BufferGeometry(); g.setAttribute('position', new X.Float32BufferAttribute(Float32Array.from(P, x => x / 8000), 3)); g.setAttribute('normal', new X.BufferAttribute(N, 3, true)); g.setAttribute('color', new X.BufferAttribute(C, 3)); g.setAttribute('skinIndex', new X.Uint8BufferAttribute(J, 4)); g.setAttribute('skinWeight', new X.BufferAttribute(W, 4, true)); g.setIndex(new X.BufferAttribute(ix, 1));
    // medidas de la cabeza y la espalda para colocar complementos
    const cab = I.Head, oj = m.m.findIndex(n => n.split(':').pop() === 'Eye'), md = { alto: 0, frente: 0, ojo: 0, n: 0, atras: 0 };
    for (let i = 0; i < m.v; i++) { const y = P[i * 3 + 1] / 8000, z = P[i * 3 + 2] / 8000, q = J[i * 4]; if (q === cab) { md.alto = Math.max(md.alto, y); if (Math.abs(P[i * 3] / 8000) < .06 && y < m.h[cab][1] + .16) md.frente = Math.max(md.frente, z); } if (M[i] === oj) { md.ojo += y; md.n++; } if (/^(Torso|Chest)$/.test(H[q]) && Math.abs(P[i * 3] / 8000) < .1) md.atras = Math.min(md.atras, z); }
    md.ojo = md.n ? md.ojo / md.n : m.h[cab][1] + .1;
    return cache[k] = { g, h: m.h, md };
  }
  let mat; const material = () => mat || (mat = new X.MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: .04 }));
  // hueso en reposo sin giro: los angulos van en ejes del personaje (x: flexion, y: giro, z: inclinacion). Mira hacia +z
  // complementos hechos con piezas sencillas, colgados de un hueso
  const liso = (c, o = {}) => new X.MeshStandardMaterial({ color: col(c), roughness: .5, side: X.DoubleSide, ...o });
  const PRENDA = {
    capa: g => { const q = new X.PlaneGeometry(.62, 1, 6, 6), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const k = .5 - p.getY(i); p.setXYZ(i, p.getX(i) * (.62 + .5 * k), -k, -.05 - .05 * Math.cos(p.getX(i) * 9) * (.3 + k)); } q.computeVertexNormals(); const m = new X.Mesh(q, liso('#d81e2c')); const c = new X.Mesh(new X.BoxGeometry(.42, .05, .06), liso('#ffc21a')); g.add(m, c); return m; },
    alas: g => { const s = new X.Shape(); [[0, .02], [.2, .34], [.78, .5], [.56, .24], [.7, .12], [.44, .02], [.5, -.16], [.22, -.1], [0, -.12]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const q = new X.ExtrudeGeometry(s, { depth: .035, bevelEnabled: false }), a = [1, -1].map(k => { const n = new X.Group(), m = new X.Mesh(q, liso('#ffd02e', { emissive: col('#5a3a00') })); n.add(m); n.scale.x = k; n.position.set(k * .05, 0, -.05); g.add(n); return n; }); return a; },
    mochila: g => { for (const k of [1, -1]) { const x = k * .1, a = new X.Mesh(new X.CylinderGeometry(.085, .085, .36, 12), liso('#e9edf4')), b = new X.Mesh(new X.ConeGeometry(.085, .13, 12), liso('#e8303a')), c = new X.Mesh(new X.ConeGeometry(.06, .2, 10), new X.MeshBasicMaterial({ color: col('#ff9a1f'), toneMapped: false })); a.position.set(x, -.12, -.11); b.position.set(x, .125, -.11); c.position.set(x, -.41, -.11); c.rotation.x = Math.PI; g.add(a, b, c); } const d = new X.Mesh(new X.BoxGeometry(.16, .22, .08), liso('#3a4152')); d.position.set(0, -.12, -.06); g.add(d); },
    halo: g => { const m = new X.Mesh(new X.TorusGeometry(.15, .025, 8, 28), new X.MeshBasicMaterial({ color: col('#ffd43b'), toneMapped: false })); m.rotation.x = Math.PI / 2; m.position.y = .11; g.add(m); return m; },
    antenas: g => { for (const k of [1, -1]) { const a = new X.Mesh(new X.CylinderGeometry(.009, .009, .2, 6), liso('#2a2a36')), b = new X.Mesh(new X.SphereGeometry(.045, 10, 8), liso('#35ff6b', { emissive: col('#0a5a20') })); a.position.set(k * .07, .06, 0); a.rotation.z = -k * .3; b.position.set(k * .1, .17, 0); g.add(a, b); } },
    gafas: g => { const v = liso('#14141c', { roughness: .15 }), p = liso('#ff2f9a'); for (const k of [1, -1]) { const a = new X.Mesh(new X.CylinderGeometry(.044, .044, .02, 16), p), b = new X.Mesh(new X.CylinderGeometry(.035, .035, .026, 16), v), c = new X.Mesh(new X.BoxGeometry(.012, .014, .15), p); a.rotation.x = b.rotation.x = Math.PI / 2; a.position.x = b.position.x = k * .048; c.position.set(k * .092, 0, -.07); g.add(a, b, c); } } };
  function cuelga(f, k, hueso, pos) { const g = new X.Group(); g.position.set(...pos); const m = PRENDA[k](g); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); f.hs[I[hueso]].add(g); return m; }
  // look: { baile, espalda, cabeza, botas, estela } con codigos de DATOS.premios
  function crea(id, { guantes, escala = 1.25, look = {} } = {}) {
    const { g, h, md } = malla(id, guantes, look.botas && DATOS.premios[look.botas].color), hs = H.map((n, i) => { const q = new X.Bone(), p = MODELOS.padres[i]; q.position.set(...h[i].map((v, k) => v - (p < 0 ? 0 : h[p][k]))); return q; });
    hs.forEach((q, i) => { const p = MODELOS.padres[i]; if (p >= 0) hs[p].add(q); });
    const s = new X.SkinnedMesh(g, material()); s.add(hs[0]); s.updateMatrixWorld(true); s.bind(new X.Skeleton(hs, h.map(v => new X.Matrix4().makeTranslation(-v[0], -v[1], -v[2]))), new X.Matrix4()); s.frustumCulled = false; s.castShadow = true;
    const G = new X.Group(); G.add(s); G.scale.setScalar(escala); const f = { id, baile: look.baile || id, G, hs, base: hs[0].position.clone(), a: new Float32Array(H.length * 3), d: [0, 0, 0], fase: Math.random() * 6, an: null, v: 0, x: 0, z: 0, yaw: 0, escala };
    const he = h[I.Head], pe = h[I.Chest]; if (look.cabeza) cuelga(f, look.cabeza, 'Head', look.cabeza === 'gafas' ? [0, md.ojo - he[1], md.frente - he[2] - .005] : [0, Math.min(md.alto, md.ojo + (look.cabeza === 'antenas' ? .13 : .3)) - he[1], -.01]);
    if (look.espalda) { const m = cuelga(f, look.espalda, 'Chest', [0, h[I['UpperArm.L']][1] - pe[1] + (look.espalda === 'capa' ? .05 : 0), md.atras - pe[2] - .01]); f[look.espalda] = m; }
    anima(f, 0, 0, 1); return f;
  }
  const lim = (x, a, b) => Math.max(a, Math.min(b, x)), sua = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
  // un baile propio por personaje. b = tiempos de musica; s, c = vaiven de un tiempo por lado
  const TAU = Math.PI * 2, BAILE = {
    canguro: (b, on, d, br) => { const g = Math.abs(Math.sin(b * Math.PI)), l = Math.floor(b / 4) % 2 ? 1 : -1; br(-.95, 1.15, 1.7, -.95, 1.15, 1.7); on('Torso', .12, .3 * l, 0); on('Head', -.1, -.2 * l, .12 * Math.sin(b * TAU)); d[1] = .42 * g - .12; d[0] = .2 * Math.sin(b * Math.PI / 4); rodillas(on, 1.25 - 1.05 * g, 0); },
    aspas: (b, on, d, br) => { const a = b * Math.PI; br(0, 1.25 * Math.sin(a), .05, 0, 1.25 * Math.sin(a + Math.PI * .5), .05); on('Hips', 0, 0, .1 * Math.sin(a)); on('Torso', 0, .5 * Math.sin(a / 2), 0); on('Head', 0, -.3 * Math.sin(a / 2), 0); on('UpperLeg.L', 0, 0, .3 * Math.max(0, Math.sin(a))); on('UpperLeg.R', 0, 0, -.3 * Math.max(0, -Math.sin(a))); on('LowerLeg.L', .15); on('LowerLeg.R', .15); d[1] = .08 * Math.abs(Math.sin(a)); },
    pinguino: (b, on, d, br) => { const s = Math.sin(b * Math.PI); br(.1, 1.0, .05, .1, 1.0, .05); on('Hand.L', 0, 0, 1.1); on('Hand.R', 0, 0, -1.1); on('Hips', 0, .2 * s, .2 * s); on('Torso', -.05, 0, -.1 * s); on('Head', -.1, .5 * Math.sin(b * Math.PI / 4), .1 * s); rodillas(on, .12, 0); on('LowerLeg.L', .12 + .45 * Math.max(0, s)); on('LowerLeg.R', .12 + .45 * Math.max(0, -s)); d[0] = .1 * s; d[1] = -.02; },
    foco: (b, on, d, br) => { const k = Math.floor(b / 2) % 2 ? 1 : -1, g = Math.abs(Math.sin(b * Math.PI)); if (k > 0) br(-.2, .95, 1.8, -.3, -.8 - .15 * g, .1); else br(-.3, -.8 - .15 * g, .1, -.2, .95, 1.8); on('Hips', 0, .25 * k, .16 * k * g); on('Torso', 0, .15 * k, -.12 * k); on('Head', -.22, .35 * k, 0); on('UpperLeg.L', k > 0 ? -.1 : -.5 * g, 0, .2); on('LowerLeg.L', k > 0 ? .2 : .9 * g + .1); on('UpperLeg.R', k < 0 ? -.1 : -.5 * g, 0, -.2); on('LowerLeg.R', k < 0 ? .2 : .9 * g + .1); d[1] = -.05; },
    marea: (b, on, d, br) => { const w = k => Math.sin(b * Math.PI - k); br(-.2, .5 * w(0) - .1, .25 + .35 * w(.8), -.2, -.5 * w(2.4) - .1, .25 - .35 * w(3)); on('Hand.L', 0, 0, .7 * w(1.4)); on('Hand.R', 0, 0, .7 * w(3.6)); on('Hips', 0, 0, .14 * w(1.2)); on('Torso', 0, .25 * w(1), -.22 * w(1.6)); on('Head', 0, 0, .18 * w(2)); d[0] = .1 * w(1); d[1] = -.1 + .04 * Math.cos(b * TAU); rodillas(on, .45, .1 * w(1)); },
    nova: (b, on, d, br) => { const q = Math.floor(b) % 4, p = [[-1.2, .9, 1.4, .1, 1.3, .2, .5], [.1, 1.3, .2, -1.2, .9, 1.4, -.5], [-.1, -.1, 1.5, -.1, -.1, 1.5, 0], [-.2, -.9, 1.2, -.2, 1.2, 1.4, .35]][q]; br(...p.slice(0, 6)); on('Torso', 0, p[6], 0); on('Head', 0, -p[6] * 1.3, q === 2 ? .3 : 0); on('Hips', 0, 0, q % 2 ? .1 : -.1); d[1] = b % 1 < .25 ? -.13 : -.06; rodillas(on, b % 1 < .25 ? .6 : .35, 0); },
    cresta: (b, on, d, br) => { const g = Math.abs(Math.sin(b * Math.PI)), r = Math.sin(b * TAU * 2), salto = b % 8 > 6 ? Math.sin((b % 1) * Math.PI) : 0; br(-.75, .75, .9, -.55 + .25 * r, 1.05, 1.5); on('Torso', .1 + .25 * g, .15, 0); on('Head', .55 * g - .1, 0, 0); on('Hips', 0, 0, .08 * r); d[1] = .4 * salto - .07 * g; rodillas(on, .35 + .3 * g + .7 * salto, 0); },
    bruma: (b, on, d, br) => { const k = b % 8, v = k < 4 ? sua(k / 4) * 2 * TAU : 0, s = Math.sin(b * Math.PI), al = k < 4 ? 1 : 0; br(-.1, al ? -.75 : .3 - .5 * s, .35, -.1, al ? -.75 : .3 + .5 * s, .35); on('Hips', 0, v, .05 * s); on('Torso', 0, al ? 0 : .35 * s, .12 * s); on('Head', -.12, 0, .15 * s); d[1] = al ? .03 * Math.abs(s) : -.08 * Math.abs(s); rodillas(on, al ? .15 : .4, 0); if (al) on('UpperLeg.R', -.6, 0, -.1), on('LowerLeg.R', 1.4); },
    cometa: (b, on, d, br) => { const s = Math.sin(b * Math.PI / 2), c = Math.cos(b * Math.PI / 2); br(-.5 * s, -.1 - .35 * c, .3, .5 * s, -.1 + .35 * c, .3); on('Hips', .12 * c, 0, .16 * s); on('Torso', -.1, .3 * c, -.12 * s); on('Head', -.2, .25 * c, 0); on('UpperLeg.L', -.75 * Math.max(0, s), 0, .16); on('LowerLeg.L', .95 * Math.max(0, s) + .1); on('UpperLeg.R', -.75 * Math.max(0, -s), 0, -.16); on('LowerLeg.R', .95 * Math.max(0, -s) + .1); d[1] = .14 + .12 * Math.sin(b * Math.PI / 4) ** 2; d[0] = .16 * s; },
    chispa: (b, on, d, br) => { const s = Math.sin(b * TAU), l = Math.sin(b * Math.PI / 2) > 0 ? 1 : -1, k = Math.max(0, s), j = Math.max(0, -s); br(-.95 * k - .2, 1.05, 1.5, -.95 * j - .2, 1.05, 1.5); on('UpperLeg.L', -.85 * k, 0, .12); on('LowerLeg.L', 1.25 * k + .15); on('UpperLeg.R', -.85 * j, 0, -.12); on('LowerLeg.R', 1.25 * j + .15); on('Hips', 0, .3 * l, 0); on('Torso', .12, .2 * s, 0); on('Head', 0, -.3 * l, .08 * s); d[0] = .22 * Math.sin(b * Math.PI / 2); d[1] = .06 * Math.abs(s) - .03; },
    rancho: (b, on, d, br) => { const a = b * TAU, g = Math.abs(Math.sin(b * Math.PI)); br(.25, .8, 1.75, -.35 * Math.cos(a) - .2, -1.05 + .3 * Math.sin(a), .55); on('Torso', .08, .15 * Math.sin(a), .08); on('Head', -.05, 0, -.1); on('UpperLeg.L', -.55 * g, 0, .22); on('LowerLeg.L', .9 * g + .1); on('UpperLeg.R', -.2, 0, -.22); on('LowerLeg.R', .4 - .2 * g); on('Hips', 0, .25 * Math.sin(b * Math.PI / 2), 0); d[1] = -.06 + .1 * g; },
    sombra: (b, on, d, br) => { const s = Math.sin(b * Math.PI / 2), k = Math.floor(b / 2) % 2 ? 1 : -1, g = Math.abs(Math.sin(b * Math.PI)); br(-1.25, .75 + .25 * k, 1.35, -1.25, .75 - .25 * k, 1.35); on('Hips', .12, .45 * k, 0); on('Torso', .22, -.2 * k, 0); on('Head', -.2, -.65 * k, 0); d[0] = .26 * s; d[1] = -.2 - .05 * g; on('UpperLeg.L', -.95 + .25 * g, 0, .26); on('LowerLeg.L', 1.3 - .2 * g); on('Foot.L', -.35); on('UpperLeg.R', -.7 - .25 * g, 0, -.26); on('LowerLeg.R', 1.1 + .2 * g); on('Foot.R', -.35); } };
  const rodillas = (on, k, z) => { on('UpperLeg.L', -k * .5, 0, .1 - z); on('UpperLeg.R', -k * .5, 0, -.1 - z); on('LowerLeg.L', k); on('LowerLeg.R', k); on('Foot.L', -k * .5); on('Foot.R', -k * .5); };
  // pose de reposo o carrera segun la velocidad, y encima la accion en curso
  function objetivo(f, t, vel) {
    const p = {}, d = [0, 0, 0], on = (h, x = 0, y = 0, z = 0) => { p[h] = [x, y, z]; }, m = Math.min(1, vel / 5), q = 1 - m, s = Math.sin(f.fase), c = Math.cos(f.fase), r = Math.sin(t * 2.2 + f.id0 || 0);
    const brazos = (lx, lz, le, rx = lx, rz = lz, re = le) => { on('UpperArm.L', lx, 0, -lz); on('LowerArm.L', 0, -le, 0); on('UpperArm.R', rx, 0, rz); on('LowerArm.R', 0, re, 0); };
    on('UpperLeg.L', -.12 * q - m * (.3 + .85 * s), 0, .06); on('UpperLeg.R', -.12 * q - m * (.3 - .85 * s), 0, -.06);
    on('LowerLeg.L', .22 * q + m * (.3 + 1.15 * Math.max(0, c))); on('LowerLeg.R', .22 * q + m * (.3 + 1.15 * Math.max(0, -c)));
    on('Foot.L', -.1 * q + m * .35 * Math.max(0, -s)); on('Foot.R', -.1 * q + m * .35 * Math.max(0, s));
    brazos(m * .85 * s + .05, 1.25 - .05 * r, .35 + 1.15 * m, -m * .85 * s + .05, 1.25 - .05 * r, .35 + 1.15 * m);
    on('Abdomen', .06 + .12 * m, .12 * m * s); on('Torso', .04 + .06 * m + .015 * r, .1 * m * s); on('Head', -.08 * m, -.15 * m * s); d[1] = -.03 * q - m * (.05 - .06 * Math.abs(c));
    const A = f.an; if (A) { const k = A.t / A.dur;
      if (A.k === 'baile') { ['Abdomen', 'Torso', 'Head'].forEach(h => on(h)); BAILE[f.baile](A.t * 2.1, on, d, (lx, lz, le, rx, rz, re) => brazos(lx, lz, le, rx, rz, re)); }
      if (A.k === 'chuta' || A.k === 'pasa') { const F = A.k === 'chuta' ? 1 : .6, u = sua(k / .28), w = sua((k - .28) / .2), z = sua((k - .62) / .38), pi = (.75 * u - 2 * w) * F * (1 - z);
        on('UpperLeg.R', pi, 0, -.1); on('LowerLeg.R', (1.35 * u - 1.2 * w) * F * (1 - z) + .15); on('Foot.R', .5 * w * (1 - z)); on('UpperLeg.L', .1 - .2 * u); on('LowerLeg.L', .35); on('Abdomen', .1 + .15 * w * F, -.35 * u * F + .5 * w * F * (1 - z)); brazos(-.9 * w * F, .7, .4, .7 * u * F, .8, .4); }
      if (A.k === 'control') { const u = Math.sin(Math.min(1, k) * Math.PI); on('UpperLeg.R', -.55 * u, 0, -.25 * u); on('LowerLeg.R', .5 * u + .2); brazos(.1, 1.25 - .5 * u, .5); }
      if (A.k === 'salta') { const u = A.fijo ? 1 : Math.sin(Math.min(1, k) * Math.PI); d[1] += .42 * u; on('UpperLeg.L', -.2 * u); on('UpperLeg.R', .25 * u); on('LowerLeg.L', .9 * u); on('LowerLeg.R', 1.1 * u); on('Abdomen', -.22 * u); on('Torso', -.18 * u); on('Head', -.15 * u); brazos(-.5 * u, .55, 1.1); }
      if (A.k === 'cabezazo') { const u = sua(k / .25), z = sua((k - .55) / .45); d[1] += .42 * (1 - z); on('Abdomen', .5 * u * (1 - z)); on('Torso', .35 * u * (1 - z)); on('Head', .35 * u * (1 - z)); on('LowerLeg.L', .8 * (1 - z) + .2); on('LowerLeg.R', .9 * (1 - z) + .2); brazos(.7 * u, .7, .8); }
      if (A.k === 'entrada') { const u = sua(k / .22) * (1 - sua((k - .8) / .2)); d[1] -= .72 * u; d[2] += .3 * u; on('Hips', -.75 * u); on('UpperLeg.R', -.75 * u, 0, -.1); on('LowerLeg.R', .1); on('UpperLeg.L', -.9 * u); on('LowerLeg.L', 1.7 * u); on('Abdomen', .35 * u); brazos(.6 * u, .6, .3); }
      if (A.k === 'estira') { const u = sua(k / .4), g = A.lado * lim(Math.abs(A.dx) * .55, 0, 1.45) * u; on('Hips', 0, 0, g); d[1] += (A.alto - f.base.y) * Math.min(1, Math.abs(g)) * u; on('UpperArm.L', -.25, 0, 1.45 * u - .3 * (1 - u)); on('UpperArm.R', -.25, 0, -1.45 * u + .3 * (1 - u)); on('LowerArm.L', 0, -.15); on('LowerArm.R', 0, .15); on('UpperLeg.L', -.25 * u, 0, .1); on('UpperLeg.R', .1 * u, 0, -.1); on('LowerLeg.L', .7 * u); on('LowerLeg.R', .35 * u); on('Abdomen'); on('Torso'); }
      if (A.k === 'celebra') { const u = Math.abs(Math.sin(A.t * 6 + f.fase)); d[1] += .28 * u; brazos(-.2, -1.05 - .2 * u, .35); on('LowerLeg.L', .7 * u + .1); on('LowerLeg.R', .7 * u + .1); on('UpperLeg.L', -.35 * u); on('UpperLeg.R', -.35 * u); on('Head', -.2); }
      if (A.k === 'lamenta') { const u = sua(k * 2); brazos(-.9 * u, 1.2 - 1.5 * u, .35 + 1.9 * u); on('Abdomen', .22 * u); on('Head', .35 * u); } }
    if (f.portero && !A) { on('UpperLeg.L', -.5, 0, .2); on('UpperLeg.R', -.5, 0, -.2); on('LowerLeg.L', .85 + .05 * r); on('LowerLeg.R', .85 + .05 * r); on('Foot.L', -.35); on('Foot.R', -.35); on('Abdomen', .3); on('Head', -.25); brazos(-.35, .55, .75); d[1] = -.13 + .015 * r; }
    return [p, d];
  }
  function anima(f, dt, t, forzar) {
    f.fase += dt * (1.2 + f.v * 2.15); if (f.an) { f.an.t += dt; if (f.an.t > f.an.dur && !f.an.fijo && !f.an.sigue) f.an = null; }
    const [p, d] = objetivo(f, t, f.v), k = forzar ? 1 : 1 - Math.exp(-dt * (f.an ? 26 : 14));
    H.forEach((h, i) => { const q = p[h] || [0, 0, 0]; for (let j = 0; j < 3; j++) { let r = q[j] - f.a[i * 3 + j]; if (j === 1 && !i) r = Math.atan2(Math.sin(r), Math.cos(r)); f.a[i * 3 + j] += r * k; } f.hs[i].rotation.set(f.a[i * 3], f.a[i * 3 + 1], f.a[i * 3 + 2]); });
    if (f.capa) f.capa.rotation.x += (.1 + Math.min(.95, f.v * .16) + .05 * Math.sin(t * 5) - f.capa.rotation.x) * Math.min(1, dt * 7); if (f.alas) f.alas.forEach((a, i) => { a.rotation.y = (i ? -1 : 1) * (.35 + .25 * Math.sin(t * 4)); });
    for (let j = 0; j < 3; j++) f.d[j] += (d[j] - f.d[j]) * k; f.hs[0].position.set(f.base.x + f.d[0], f.base.y + f.d[1], f.base.z + f.d[2]);
  }
  const DUR = { chuta: .5, pasa: .42, control: .4, salta: .6, cabezazo: .6, entrada: 1.1, estira: .5, celebra: 9, lamenta: 9, baile: 99 };
  const accion = (f, k, o = {}) => { f.an = { k, t: 0, dur: DUR[k], sigue: ['estira', 'celebra', 'lamenta', 'baile'].includes(k), ...o }; };
  return { crea, anima, accion, FICHA, col };
})();
