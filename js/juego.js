{
  const D = DATOS, L = Logica, $ = i => document.getElementById(i), CLAVE = 'juego-marcos';
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // guardado: { v, activo, perfiles: [{ id, nombre, p }] }; p es la partida de cada perfil
  const MAX = 6, leer = () => { try { const c = JSON.parse(localStorage.getItem(CLAVE)); return c && c.v === 1 && Array.isArray(c.perfiles) ? c : null; } catch { return null; } };
  let guardaMal = false, caja = leer() || { v: 1, activo: null, perfiles: [] };
  const perfil = () => caja.perfiles.find(q => q.id === caja.activo);
  const guardar = () => { const q = perfil(); if (q) q.p = P; try { localStorage.setItem(CLAVE, JSON.stringify(caja)); } catch { guardaMal = true; } };
  let P = perfil() ? L.alDia(perfil().p) : L.nueva(), pantalla = 'inicio', duel = null, jug = null, vista = null, geo = null, ruta = [], avance = null, ocupado = false, previo = 0, resto = 0;

  // sonido sencillo generado al vuelo
  let ac; const pito = (fs, dur = .09, tipo = 'triangle') => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    fs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * dur; o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + dur * 1.6); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur * 1.7); }); } catch {} };
  const SON = { cofre: [523, 659, 784, 1047], gol: [392, 523, 659, 784], mal: [220, 175], bien: [523, 784], cosa: [660], rayo: [140, 90] };
  const corazon = l => `<svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 21C3 14 2 10 2 7.500A5.200 5.200 0 0 1 12 5.500 5.200 5.200 0 0 1 22 7.500C22 10 21 14 12 21Z" fill="${l ? '#ff4f7b' : '#6a4aa8'}"/></svg>`;
  const estrella = (l, n = 24) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24"><path d="M12 1.500l3.200 6.800 7.300 1-5.300 5.200 1.300 7.400L12 18.300 5.500 21.900l1.300-7.400L1.500 9.300l7.300-1z" fill="${l ? '#e8590c' : '#cfc6e3'}"/></svg>`;

  function ver(q) { pantalla = q; for (const s of ['inicio', 'perfiles', 'todos', 'mapa', 'duelo', 'vestuario', 'tienda']) $(s).hidden = s !== q; if (q === 'inicio') inicio(); if (q === 'mapa') barra(); }
  // ventana con titulo, contenido y botones [texto, accion, clase]
  function hoja(tit, html, bot, dib) {
    $('hoja').innerHTML = `${dib ? '<canvas id="dib"></canvas>' : ''}<h2>${tit}</h2>${html}${bot.map((b, i) => `<button data-b="${i}" class="${b[2] || ''}">${b[0]}</button>`).join('')}`;
    $('logro').hidden = true; $('velo').hidden = false; $('hoja').scrollTop = 0; $('hoja').focus({ preventScroll: true });
    if (dib) dib(...Dibujo.lienzo($('dib')));
    $('hoja').onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return; cerrar(); bot[+b.dataset.b][1]?.(); };
  }
  const cerrar = () => { $('velo').hidden = true; $('hoja').onclick = null; };
  const cara = id => (c, w, h) => Dibujo.persona(c, w / 2, h * .95, h * .56, id), yo = () => P.personaje || 'marea';

  const limpio = t => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), estrellas = p => p.estrellas.reduce((a, b) => a + b, 0);
  function inicio() {
    const q = perfil(); $('bPerfil').innerHTML = q ? `<span>Perfil: <b>${limpio(q.nombre)}</b></span><small>Nivel ${P.h.nivel} · Cambiar</small>` : '<span>Crear mi perfil</span>';
    for (const b of ['bPersonaje', 'bEquipo', 'bTutorial', 'bTienda']) $(b).disabled = !q;
    $('portada').style.height = $('bPerfil').offsetTop + $('menu').offsetTop - 4 + 'px';
    $('mapas').innerHTML = ficha(P.m ? P.m.i : P.abierto);
  }
  // boton de un mapa. En el inicio sale el que toca; en «Mapas», todos
  const nota = i => P.pend ? 'Tienes un premio por elegir' : i > P.abierto ? 'Gana el mapa anterior para abrirlo' : P.m && P.m.i === i ? 'Continuar donde lo dejaste' : P.estrellas[i] ? 'Volver a jugar' : 'Jugar';
  const tres = i => `<svg width="80" height="26" role="img" aria-label="${P.estrellas[i] || 0} de 3 estrellas">${[0, 1, 2].map(k => `<g transform="translate(${k * 27} 0)">${estrella(k < P.estrellas[i])}</g>`).join('')}</svg>`;
  const ficha = i => `<button data-m="${i}"><span><span class="nom">${D.mapas[i].nombre}</span><small>${nota(i)}</small></span>${tres(i)}</button>`;
  function todos() { ver('todos'); $('suma').textContent = `${estrellas(P)} de ${D.mapas.length * 3} estrellas`;
    const cuenta = (m, q) => m.plano.join('').split('').filter(c => q.includes(c)).length;
    $('islas').innerHTML = Array.from({ length: Math.max(D.previstos, D.mapas.length) }, (_, i) => { const m = D.mapas[i]; if (!m) return `<div class="isla falta"><span class="nom">Mapa ${i + 1}</span><small>Próximamente</small></div>`;
      return `<button class="isla" data-m="${i}" ${i <= P.abierto ? '' : 'disabled'}><canvas data-c="${i}" aria-hidden="true"></canvas><span><small>Mapa ${i + 1}</small><span class="nom">${m.nombre}</span>${tres(i)}<small>${cuenta(m, '123')} rivales y 1 jefe</small><small>${cuenta(m, 'C')} cofres y ${cuenta(m, 'G')} balones dorados</small><b>${nota(i)}</b></span></button>`; }).join('');
    $('islas').scrollTop = 0; for (const c of $('islas').querySelectorAll('canvas')) { const i = +c.dataset.c, otra = L.nueva(); L.entrar(otra, i); const m = P.m && P.m.i === i ? P.m : otra.m; Dibujo.mapa(c, m, { px: m.x, py: m.y, cam: null, torm: P.m === m ? L.filaTormenta(m) : 99, ruta: [], id: yo(), mira: 1 }, 200); } }
  $('bMapas').onclick = todos; $('bDeja').onclick = () => ver('inicio');
  $('mapas').onclick = $('islas').onclick = e => { const b = e.target.closest('[data-m]'); if (!b || b.disabled) return; const i = +b.dataset.m;
    if (!perfil()) return crear(() => vestuario(() => entrena(() => empezar(i))));
    if (P.pend) return premios();
    if (!P.personaje) return vestuario(() => entrena(() => empezar(i)));
    if (P.m && P.m.i === i) return abrir();
    if (P.m) return hoja('¿Cambiar de mapa?', `<p>Tienes a medias ${D.mapas[P.m.i].nombre}. Si cambias, ese mapa empezará de cero. Conservas tu nivel y tus premios.</p>`, [['Cambiar', () => empezar(i)], ['Volver', null, 'claro']]);
    empezar(i); };
  function empezar(i) { L.entrar(P, i); guardar(); abrir(); hoja(D.mapas[i].nombre, `<p>${D.mapas[i].intro}</p><p>Toca una casilla para caminar.</p>`, [['Empezar']], cara(D.mapas[i].jefe)); if (i) pito(SON.bien); }
  function abrir() { const m = P.m; vista = { id: yo(), px: m.x, py: m.y, mira: 1, cam: null, torm: L.filaTormenta(m), ruta: [], anda: false }; ruta = []; obra = null; tanda++; $('vuela').hidden = $('logro').hidden = true; avance = null; duel = null; jug = null; ocupado = false; aviso(''); ver('mapa'); }
  const aviso = t => { $('aviso').textContent = t; };
  function vidas(id) { const n = P.m.vida; $(id).innerHTML = Array.from({ length: Math.max(n, L.R.corazones) }, (_, i) => corazon(i < n)).join(''); $(id).setAttribute('aria-label', `${n} de ${Math.max(n, L.R.corazones)} corazones`); }
  function barra() {
    const m = P.m; if (!m) return; const n = L.pasosParaAvance(m), f = L.R.llaves - m.ganados;
    vidas('vida');
    const hecho = m.g.some(f => f.includes('H')); const listo = !hecho && m.madera >= L.R.puente; $('cPuente').classList.toggle('lista', listo); $('cPuente').lastChild.textContent = hecho ? 'Puente hecho' : listo ? '¡Haz el puente!' : `Puente: ${Math.min(m.madera, L.R.puente)} de ${L.R.puente}`; $('cFuego').lastChild.textContent = `Fuego: ${m.fuego}`;
    $('mision').textContent = `${f > 0 ? `Gana ${f} ${f > 1 ? 'duelos' : 'duelo'} más para abrir el estadio.` : 'El estadio está abierto: busca al jefe.'} ${n ? `La tormenta avanza en ${n} ${n > 1 ? 'pasos' : 'paso'}.` : 'La tormenta ya no avanza.'}`;
  }

  function ir(x, y) {
    if (pantalla !== 'mapa' || !$('velo').hidden || ocupado) return; const m = P.m;
    if (x === m.x && y === m.y && !avance) return;
    if (avance) { ruta = []; vista.ruta = []; return; } // tocar mientras camina: parar
    const c = L.celda(m, x, y);
    if (c === '~') return rio(x, y);
    const r = L.camino(m, x, y); if (!r) return aviso(c === 'G' || c === 'C' ? m.madera >= L.R.puente ? 'Necesitas un puente: toca el agua que brilla.' : `Necesitas un puente. Te ${L.R.puente - m.madera > 1 ? 'faltan ' + (L.R.puente - m.madera) + ' troncos' : 'falta 1 tronco'}.` : 'Por ahí no se puede pasar.');
    aviso(''); obra = null; ruta = r; vista.ruta = r.slice(); siguiente();
  }
  function rio(x, y) {
    const m = P.m; if (!L.util(m, x, y)) return aviso('Aquí no hace falta un puente.');
    const f = L.R.puente - m.madera; if (f > 0) return aviso(`Para el puente te ${f > 1 ? 'faltan ' + f + ' troncos' : 'falta 1 tronco'}.`);
    if (Math.abs(x - m.x) + Math.abs(y - m.y) !== 1) { // tocar el agua desde lejos: caminar hasta la orilla
      const r = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => L.celda(m, x + a, y + b) === '.' && L.camino(m, x + a, y + b)).filter(q => q && q.length).sort((a, b) => a.length - b.length)[0]; if (!r) return aviso('Por ahí no se puede pasar.');
      aviso(''); obra = [x, y]; ruta = r; vista.ruta = r.slice(); return siguiente(); }
    obra = null; hoja('¿Construir el puente?', '<p>Usas tus 3 troncos. Así llegas al otro lado del agua.</p>', [['Construir', () => { L.puente(P, x, y); guardar(); barra(); late('cPuente'); pito(SON.bien); grita('¡Puente hecho!'); aviso('Ya puedes cruzar.'); }], ['Ahora no', null, 'claro']]);
  }
  // tocar un contador explica para que sirve; con los 3 troncos, ensena donde va el puente
  function orilla() { const m = P.m, r = m.g.findIndex((f, y) => f.some((c, x) => L.util(m, x, y))); if (r < 0) return false; vista.ojo = r; return true; }
  $('cPuente').onclick = () => { if (ocupado || avance) return; const m = P.m, f = L.R.puente - m.madera;
    if (m.g.some(q => q.includes('H'))) return hoja('Puente hecho', '<p>Ya puedes cruzar el agua.</p>', [['¡Vale!']], () => Dibujo.objeto($('dib'), 'M'));
    if (f <= 0) { const n = ++tanda; aviso('Toca el agua que brilla para hacer el puente.'); if (orilla()) setTimeout(() => { if (n === tanda && vista) vista.ojo = undefined; }, 2200); return; }
    hoja('Los troncos', `<p>Con 3 troncos haces un puente hasta el balón dorado.</p><p>${f > 1 ? `Te faltan ${f}` : 'Te falta 1'}: ${f > 1 ? 'búscalos' : 'búscalo'} por el mapa.</p>`, [['¡Vale!']], () => Dibujo.objeto($('dib'), 'M')); };
  $('cFuego').onclick = () => { if (ocupado || avance) return; const n = P.m.fuego;
    hoja('Los tiros de fuego', `<p>${n ? `Tienes ${n}. Para usarlo` : 'No tienes ninguno. Cada balón dorado da uno. Para usarlo'}:</p>${PASOS}`, [['¡Vale!']], () => Dibujo.objeto($('dib'), 'G')); };
  const PASOS = '<ol><li>Entra en un duelo contra un rival.</li><li>Toca el botón «Fuego».</li><li>Tira a puerta: nadie lo para.</li></ol><p>Contra el jefe no vale.</p>';
  // recoger: el objeto vuela hasta su contador y sale en grande lo que da; la primera vez se explica antes
  const COGE = { madera: ['M', 'cPuente'], zumo: ['E', 'vida'], oro: ['G', 'cFuego'] }; let obra = null, tanda = 0;
  function late(id) { const e = $(id); e.classList.remove('late'); void e.offsetWidth; e.classList.add('late'); }
  function grita(t) { const g = $('logro'); g.textContent = t; g.hidden = false; g.classList.remove('sale'); void g.offsetWidth; g.classList.add('sale'); }
  function recoge(e) {
    const [ch, id] = COGE[e.t], m = P.m, n = ++tanda, sigue = f => () => { if (n === tanda && pantalla === 'mapa' && P.m === m) f(); }; ocupado = true; vista.anda = false;
    const listo = e.t === 'madera' && m.madera === L.R.puente, suelta = sigue(() => { vista.ojo = undefined; ocupado = false; siguiente(); });
    const vuela = () => { pito(e.t === 'oro' ? SON.cofre : e.t === 'zumo' ? SON.bien : SON.cosa);
      grita(e.t === 'madera' ? `Tronco ${Math.min(m.madera, 3)} de 3` : e.t === 'zumo' ? `+${e.n} ${e.n > 1 ? 'corazones' : 'corazón'}` : '+1 tiro de fuego');
      aviso(e.t === 'madera' ? (listo ? '¡Ya puedes hacer el puente! Toca el agua que brilla.' : 'Junta 3 troncos para hacer un puente.') : e.t === 'zumo' ? 'El zumo te devuelve corazones.' : `Úsalo en un partido con el botón «Fuego». Balones dorados: ${m.oro} de 2.`);
      const v = $('vuela'), a = $('app').getBoundingClientRect(), b = $('tablero').getBoundingClientRect(), d = $(id).getBoundingClientRect(), x = b.left - a.left + geo.ox + (e.x + .5) * geo.z, y = b.top - a.top + geo.oy + (e.y + .3) * geo.z, X = d.left - a.left + (id === 'vida' ? d.width / 2 : 20), Y = d.top - a.top + d.height / 2;
      const llega = sigue(() => { v.hidden = true; barra(); late(id); if (listo && orilla()) setTimeout(suelta, 1500); else setTimeout(suelta, 350); });
      Dibujo.objeto(v, ch); v.hidden = false; const p = (x, y, s) => `translate(${x - 48}px,${y - 48}px) scale(${s})`; if (quieto || !v.animate) return setTimeout(llega, 600);
      v.animate([{ transform: p(x, y, .5) }, { transform: p(x, y - 40, 1.25), offset: .35 }, { transform: p(x, y - 40, 1.25), offset: .55 }, { transform: p(X, Y, .3) }], { duration: 950, easing: 'ease-in-out', fill: 'forwards' }); setTimeout(llega, 950); };
    if (P.visto[ch]) return vuela(); P.visto[ch] = 1; guardar(); const o = D.objetos[ch]; hoja(o.nombre, `<p>${o.nota}</p>`, [['¡Vale!', vuela]], (c, w) => Dibujo.objeto($('dib'), ch)); pito(SON.cofre);
  }
  function siguiente() {
    if (ocupado) return;
    if (!ruta.length) { vista.anda = false; vista.ruta = []; if (obra) { const o = obra; obra = null; rio(...o); } return; }
    const m = P.m, [x, y] = ruta.shift(), ax = m.x, ay = m.y, ev = L.paso(P, x, y);
    if (x !== ax) vista.mira = x > ax ? 1 : -1;
    guardar();
    if (m.x === ax && m.y === ay) { vista.anda = false; vista.ruta = []; ruta = []; return sucesos(ev); }
    vista.anda = true; vista.ruta = ruta.slice(); if (!ev.some(e => COGE[e.t])) barra(); avance = { ax, ay, x, y, k: 0, ev };
  }
  function sucesos(ev) {
    for (const e of ev) {
      if (e.t === 'duelo') return retar(e);
      if (e.t === 'cerrada') aviso(`El estadio está cerrado. Te ${e.faltan > 1 ? 'faltan ' + e.faltan + ' duelos' : 'falta 1 duelo'}.`);
      if (e.t === 'puerta') { aviso('¡Se abre el estadio!'); pito(SON.gol); }
      if (e.t === 'lleno') { grita('Corazones al máximo'); aviso('El zumo se queda aquí: vuelve cuando te falten corazones.'); }
      if (e.t === 'rayo') { aviso('¡La tormenta te quita un corazón! Sube.'); pito(SON.rayo, .12, 'sawtooth'); }
      if (e.t === 'cofre') { ruta = []; vista.ruta = []; pito(SON.cofre); barra();
        const luego = ev.some(z => z.t === 'derrota') ? derrota : null; if (!e.o.k) { hoja('Cofre', '<p>Ya tienes todos los premios: te llevas un tiro de fuego.</p>', [['Seguir', luego]]); return; }
        const q = D.premios[e.o.k]; hoja(q.nombre, `<p>Los cofres dan premios. Este ${SITIO[q.tipo]}.</p><p>Si lo guardas, lo encontrarás en «Personaje», en el inicio.</p>`, [['Ponérmelo', () => { ponerse(e.o.k); vista.id = yo(); luego?.(); }], ['Guardarlo', luego, 'claro']], muestra(e.o.k)); return; }
      if (e.t === 'derrota') return derrota();
    }
    const c = ev.find(e => COGE[e.t]); if (c) return recoge(c);
    barra();
  }
  function ponerse(k) { L.poner(P, k); Escena.look = P.look; guardar(); pito(SON.bien); }
  // dibujo de un premio: el personaje con el puesto, o el balon con su estela
  const muestra = (k, id = yo(), base = P.look) => (c, w, h) => { const q = D.premios[k];
    if (q.tipo === 'balon') return Dibujo.balon(c, w / 2, h / 2, Math.min(w, h) * .36, .3, q.colores); if (q.tipo === 'equipacion') { const f = Escena.retrato('eq1', 'frente', { equipacion: k }), e = Math.min(w, h); if (f) c.drawImage(f, 50, 50, 200, 200, (w - e) / 2, (h - e) / 2, e, e); return; }
    if (q.tipo === 'estela') { for (let i = 11; i >= 0; i--) { const z = i / 12; c.fillStyle = q.colores[Math.min(q.colores.length - 1, Math.floor(z * q.colores.length))]; c.globalAlpha = .85; c.beginPath(); c.arc(w * (.74 - .56 * z), h * (.34 + .4 * z), h * .17 * (1 - z * .75), 0, 7); c.fill(); } c.globalAlpha = 1; return Dibujo.balon(c, w * .74, h * .34, h * .17, .3); }
    const f = Escena.retrato(id, { baile: 'baile', espalda: 'atras' }[q.tipo] || 'frente', { ...base, [q.tipo]: k }); if (!f) return; const [x, y, l] = { baile: [0, 0, 300], espalda: [25, 25, 250], cabeza: [85, 15, 130], botas: [80, 270, 130] }[q.tipo], e = Math.min(w, h); c.drawImage(f, x, y, l, l, (w - e) / 2, (h - e) / 2, e, e); };
  // tienda: ayudas para el mapa y premios que aun no se tienen. Solo monedas ganadas jugando
  let puesto = 'ayudas';
  const SITIO = { baile: 'es un baile', espalda: 'va en la espalda', cabeza: 'va en la cabeza', botas: 'son unas botas', estela: 'es el rastro que deja tu balón', balon: 'es un balón para tus partidos', equipacion: 'es la camiseta de tus compañeros' };
  const dibAyuda = k => (c, w, h) => { const e = Math.min(w, h); if (k === 'corazon') return Dibujo.corazon(c, w / 2, h / 2, e * .3); const t = document.createElement('canvas'); t.width = t.height = 180; Dibujo.objeto(t, { fuego: 'G', madera: 'M' }[k]); c.drawImage(t, (w - e) / 2, (h - e) / 2, e, e); };
  function tienda() { if (!Escena.lista()) return sin3D(); if (pantalla !== 'tienda') ver('tienda'); $('saldo').textContent = P.monedas; $('saldo').parentNode.setAttribute('aria-label', `Tienes ${P.monedas} monedas`); Dibujo.moneda($('mon').getContext('2d'), 48, 48, 42);
    $('puestos').innerHTML = Object.entries({ ayudas: 'Ayudas', ...D.huecos }).map(([k, n]) => `<button data-h="${k}" aria-pressed="${k === puesto}">${n}</button>`).join('');
    const ay = puesto === 'ayudas', ks = ay ? Object.keys(D.ayudas) : Object.keys(D.premios).filter(k => D.premios[k].tipo === puesto && !P.premios.includes(k));
    $('genero').innerHTML = (ay ? `<p>${P.m ? `Se usan en el mapa que tienes a medias: ${D.mapas[P.m.i].nombre}.` : 'Se usan en el próximo mapa que empieces.'}</p>` : '') + ks.map(k => { const c = L.precio(k), f = c - P.monedas, no = ay && !L.sirve(P, k), q = ay ? P.bolsa[k] : 0; return `<button data-k="${k}" ${no || f > 0 ? 'disabled' : ''}><canvas width="180" height="180" aria-hidden="true"></canvas><b>${(D.ayudas[k] || D.premios[k]).nombre}</b><span>${c} monedas</span><small>${no ? (q ? 'Ya lo tienes' : 'Ahora no hace falta') : f > 0 ? `Te faltan ${f}` : q ? `Tienes ${q}` : 'Comprar'}</small></button>`; }).join('') + (ks.length ? '' : '<p>Ya tienes todos los de esta sección.</p>');
    for (const b of $('genero').querySelectorAll('[data-k]')) (ay ? dibAyuda : muestra)(b.dataset.k)(b.firstChild.getContext('2d'), 180, 180); }
  $('puestos').onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; puesto = b.dataset.h; const x = $('puestos').scrollLeft; tienda(); $('genero').scrollTop = 0; $('puestos').scrollLeft = x; $('puestos').querySelector('[aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'center' }); };
  $('genero').onclick = e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) return; const k = b.dataset.k, a = D.ayudas[k], q = a || D.premios[k];
    hoja(q.nombre, `<p>${a ? a.nota : `Este premio ${SITIO[q.tipo]}.`}</p><p>Cuesta ${L.precio(k)} monedas y tienes ${P.monedas}.</p>`, [['Comprar', () => { if (!L.comprar(P, k)) return; guardar(); pito(SON.cofre); tienda(); if (!a) hoja(`Conseguido: ${q.nombre}`, '<p>Puedes cambiarlo cuando quieras en «Personaje».</p>', [['Ponérmelo', () => ponerse(k)], ['Guardarlo', null, 'claro']], muestra(k)); }], ['Ahora no', null, 'claro']], a ? dibAyuda(k) : muestra(k)); };
  $('bTienda').onclick = () => { puesto = 'ayudas'; tienda(); }; $('bCierra').onclick = () => ver('inicio');
  // premios tras superar un mapa: 1 de 3 (2 si hay tres estrellas) y, en los mapas 2, 4 y 6, una habilidad
  function premios() { const q = P.pend; if (!q) return;
    if (q.op.length) { hoja(q.n > 1 ? 'Elige 2 premios' : 'Elige un premio', `<div class="premios">${q.op.map(k => `<button data-k="${k}"><canvas width="180" height="180" aria-hidden="true"></canvas><b>${D.premios[k].nombre}</b><small>${D.huecos[D.premios[k].tipo]}</small></button>`).join('')}</div><p>Los que no elijas pueden volver a salir.</p>`, []); $('hoja').querySelectorAll('[data-k]').forEach(b => muestra(b.dataset.k)(b.firstChild.getContext('2d'), 180, 180)); }
    else hoja('Elige una habilidad', `<div class="habs">${q.hab.map(k => `<button data-k="${k}"><b>${D.habilidades[k].nombre}</b><small>${D.habilidades[k].nota}</small></button>`).join('')}</div>`, []);
    $('hoja').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; if (!L.elegir(P, k)) return; guardar(); cerrar(); pito(SON.cofre); inicio(); const sigue = () => P.pend ? premios() : P.h.puntos ? equipo() : null;
      if (D.premios[k]) hoja(`Conseguido: ${D.premios[k].nombre}`, '<p>Puedes cambiarlo cuando quieras en «Personaje».</p>', [['Ponérmelo', () => { ponerse(k); inicio(); sigue(); }], ['Guardarlo', sigue, 'claro']], muestra(k)); else hoja(`Has aprendido: ${D.habilidades[k].nombre}`, `<p>${D.habilidades[k].nota}</p>`, [['Seguir', sigue]]); }; }
  function derrota() { const i = P.m.i; P.m = null; ruta = []; L.entrar(P, i); guardar(); ocupado = false;
    hoja('Te has quedado sin corazones', '<p>El mapa vuelve a empezar, pero conservas tu nivel y tus premios.</p>', [['Intentarlo otra vez', () => abrir()], ['Ir al inicio', () => ver('inicio'), 'claro']]); }

  // perfiles: cada uno con su partida, su nivel y su personaje
  function perfiles() { ver('perfiles'); $('bCrear').disabled = caja.perfiles.length >= MAX; $('bUsar').disabled = caja.perfiles.length >= MAX; $('bCrear').textContent = caja.perfiles.length >= MAX ? `Máximo: ${MAX} perfiles` : 'Crear perfil';
    $('lista').innerHTML = caja.perfiles.map(q => `<div class="perfil${q.id === caja.activo ? ' activo' : ''}"><button data-u="${q.id}"><canvas width="96" height="96" aria-hidden="true"></canvas><span><b>${limpio(q.nombre)}</b><small>Nivel ${q.p.h.nivel} · ${estrellas(q.p)} de ${D.mapas.length * 3} estrellas</small></span></button><button class="mini" data-x="${q.id}" aria-label="Borrar el perfil ${limpio(q.nombre)}">Borrar</button><button class="mini" data-q="${q.id}" aria-label="Código del perfil ${limpio(q.nombre)}">Código</button></div>`).join('');
    if (Escena.lista()) caja.perfiles.forEach((q, i) => $('lista').children[i].querySelector('canvas').getContext('2d').drawImage(Escena.retrato(q.p.personaje || 'marea', 'frente', q.p.look || {}), 80, 20, 140, 140, 0, 0, 96, 96)); }
  function activa(q) { caja.activo = q ? q.id : null; P = q ? L.alDia(q.p) : L.nueva(); Escena.look = P.look; vista = null; duel = jug = null; guardar(); }
  function crear(luego) {
    hoja('Crear perfil', '<label for="nombre">¿Cómo te llamas?</label><input id="nombre" maxlength="12" autocomplete="off" autocapitalize="words" enterkeyhint="done"><p id="malo" role="alert" hidden></p>', [['Guardar', () => {}], ['Volver', null, 'claro']]);
    const campo = $('nombre'), base = $('hoja').onclick, fin = () => { const n = campo.value.trim().replace(/\s+/g, ' '), malo = !n ? 'Escribe un nombre.' : caja.perfiles.some(q => q.nombre.toLowerCase() === n.toLowerCase()) ? 'Ya hay un perfil con ese nombre.' : ''; if (malo) { $('malo').hidden = false; $('malo').textContent = malo; campo.focus(); return; }
      const q = { id: 'p' + Date.now().toString(36), nombre: n, p: L.nueva() }; caja.perfiles.push(q); campo.blur(); cerrar(); scrollTo(0, 0); activa(q); pito(SON.bien); luego ? luego() : vestuario(); };
    $('hoja').onclick = e => { if (e.target.closest('[data-b="0"]')) fin(); else base(e); }; campo.oninput = () => { $('malo').hidden = true; }; campo.onkeydown = e => { if (e.key === 'Enter') fin(); }; campo.focus();
  }
  // codigo para llevarse un perfil a otro movil o recuperarlo si se borra el juego
  function daCodigo(q) { if (q.p.pend) return hoja('Falta elegir el premio', '<p>Elige antes el premio que tienes pendiente. Después podrás crear el código.</p>', [['Entendido']]);
    const cod = L.aCodigo(q.nombre, q.p), manda = !!navigator.share; hoja(`Código de ${limpio(q.nombre)}`, `<p>Guárdalo en Notas o envíatelo. Sirve para recuperar el perfil en cualquier móvil.</p><textarea id="cod" readonly rows="6" aria-label="Código">${cod}</textarea><p id="malo" role="status"></p><p>Guarda el nivel, las monedas, las estrellas y los premios. No guarda un mapa a medias. Si sigues jugando, crea otro.</p>`, [['Copiar'], ...(manda ? [['Enviar']] : []), ['Cerrar', null, 'claro']]);
    const base = $('hoja').onclick; $('hoja').onclick = e => { const b = e.target.closest('[data-b]'), t = $('cod'); if (e.target === t) return t.select(); if (!b) return; if (b.dataset.b === '0') { const bien = () => { $('malo').textContent = 'Copiado. Ya puedes pegarlo.'; pito(SON.bien); }, mal = () => { t.focus(); t.select(); let si = false; try { si = document.execCommand('copy'); } catch {} si ? bien() : $('malo').textContent = 'Mantén pulsado el código y elige «Copiar».'; }; try { navigator.clipboard.writeText(cod).then(bien, mal); } catch { mal(); } return; } if (manda && b.dataset.b === '1') { navigator.share({ title: 'El juego de Marcos', text: cod }).catch(() => {}); return; } base(e); }; }
  function usaCodigo() { hoja('Recuperar un perfil', '<label for="cod">Pega aquí el código:</label><textarea id="cod" rows="4" autocomplete="off" autocapitalize="characters" spellcheck="false"></textarea><p id="malo" role="alert" hidden></p>', [['Recuperar'], ['Volver', null, 'claro']]);
    const base = $('hoja').onclick; $('cod').oninput = () => { $('malo').hidden = true; }; $('hoja').onclick = e => { if (!e.target.closest('[data-b="0"]')) return base(e); const x = L.deCodigo($('cod').value); if (!x) { $('malo').hidden = false; $('malo').textContent = 'El código no es correcto. Cópialo entero, sin cambiar nada.'; return; }
      let n = x.nombre.slice(0, 12) || 'Perfil', i = 2; while (caja.perfiles.some(q => q.nombre.toLowerCase() === n.toLowerCase())) n = `${x.nombre.slice(0, 10)} ${i++}`; const q = { id: 'p' + Date.now().toString(36), nombre: n, p: x.p }; caja.perfiles.push(q); $('cod').blur(); cerrar(); scrollTo(0, 0); activa(q); pito(SON.gol); perfiles(); hoja(`Hola de nuevo, ${limpio(n)}`, `<p>Nivel ${q.p.h.nivel}, ${estrellas(q.p)} estrellas y ${q.p.monedas} monedas recuperadas.</p>`, [['Seguir']], q.p.personaje ? cara(q.p.personaje) : null); }; }
  $('bUsar').onclick = usaCodigo;
  $('bPerfil').onclick = () => caja.perfiles.length ? perfiles() : bienvenida();
  const bienvenida = () => hoja('Tu perfil', '<p>Crea un perfil nuevo o recupera uno con su código.</p>', [['Crear perfil', () => crear()], ['Usar un código', usaCodigo, 'claro'], ['Volver', null, 'claro']]); $('bCrear').onclick = () => crear(); $('bVuelve').onclick = () => ver('inicio');
  $('lista').onclick = e => { const u = e.target.closest('[data-u]'), x = e.target.closest('[data-x]'), k = e.target.closest('[data-q]'); if (k) return daCodigo(caja.perfiles.find(q => q.id === k.dataset.q));
    if (u) { activa(caja.perfiles.find(q => q.id === u.dataset.u)); pito(SON.bien); ver('inicio'); }
    if (x) { const q = caja.perfiles.find(z => z.id === x.dataset.x); hoja(`¿Borrar a ${limpio(q.nombre)}?`, '<p>Se pierden su partida, su nivel y sus premios. No se puede deshacer.</p>', [['No borrar'], ['Borrar', () => { caja.perfiles = caja.perfiles.filter(z => z !== q); if (caja.activo === q.id) activa(caja.perfiles[0]); else guardar(); perfiles(); }, 'claro']]); } };

  // vestuario
  const TONOS = { marea: [392, 440, 523, 440], nova: [262, 262, 392, 330], cresta: [196, 233, 262, 294], bruma: [523, 659, 587, 784], cometa: [330, 494, 440, 659], chispa: [440, 440, 587, 523], rancho: [294, 370, 440, 370], sombra: [220, 262, 247, 208], canguro: [330, 440, 330, 494], aspas: [294, 392, 494, 587], pinguino: [349, 311, 349, 415], foco: [262, 330, 392, 523], robotito: [262, 262, 523, 262], helice: [392, 494, 587, 784], gallina: [523, 523, 587, 440], patin: [349, 440, 523, 440] };
  const musica = id => pito(TONOS[id].concat(TONOS[id], TONOS[id].slice().reverse(), TONOS[id][0]), .238, 'square');
  let prueba = 'marea', alElegir = null;
  let hueco = 'personaje', lk = {};
  function vestuario(luego) { if (!Escena.lista()) return sin3D(); prueba = yo(); lk = { ...P.look }; hueco = 'personaje'; alElegir = luego || null; ver('vestuario'); fichas(); }
  // pestanas: personaje y un hueco por tipo de premio; solo salen los premios conseguidos
  function fichas() { $('pestanas').innerHTML = Object.entries({ personaje: 'Personaje', ...D.huecos }).map(([k, n]) => `<button data-h="${k}" aria-pressed="${k === hueco}">${n}</button>`).join('');
    const tengo = P.premios.filter(k => D.premios[k].tipo === hueco), ops = hueco === 'personaje' ? D.personajes.map(([id, n]) => [id, n]) : [['', hueco === 'baile' ? D.personajes.find(p => p[0] === prueba)[2] : 'Ninguno'], ...tengo.map(k => [k, D.premios[k].nombre])];
    $('fichas').innerHTML = ops.map(([k, n]) => `<button role="radio" data-p="${k}" aria-label="${n}"><canvas width="150" height="130"></canvas></button>`).join('') + (hueco !== 'personaje' && tengo.length < 3 ? '<p>Consigue más en los cofres, en la tienda y al superar mapas.</p>' : '');
    for (const b of $('fichas').querySelectorAll('button')) { const c = b.firstChild.getContext('2d'), k = b.dataset.p; if (hueco === 'personaje') c.drawImage(Escena.retrato(k, 'frente', {}), 62, 18, 176, 152, 0, 0, 150, 130); else if (k) muestra(k, prueba, lk)(c, 150, 130); else if (hueco === 'baile') c.drawImage(Escena.retrato(prueba, 'baile', {}), 30, 60, 240, 208, 0, 0, 150, 130); else { c.strokeStyle = '#8a78b8'; c.lineWidth = 8; c.beginPath(); c.arc(75, 65, 32, 0, 7); c.moveTo(53, 88); c.lineTo(97, 42); c.stroke(); } }
    marcaPer(); }
  function marcaPer() { const q = D.personajes.find(p => p[0] === prueba), v = lk[hueco]; $('nomPer').textContent = hueco === 'personaje' ? q[1] : v ? D.premios[v].nombre : hueco === 'baile' ? q[2] : 'Ninguno'; $('bBaile').hidden = !['personaje', 'baile'].includes(hueco); $('bBaile').textContent = hueco === 'baile' ? 'Ver baile' : `Baile: ${lk.baile ? D.premios[lk.baile].nombre : q[2]}`; for (const b of $('fichas').querySelectorAll('button')) b.setAttribute('aria-checked', b.dataset.p === (hueco === 'personaje' ? prueba : v || '')); }
  $('pestanas').onclick = e => { const b = e.target.closest('[data-h]'); if (b) { hueco = b.dataset.h; const x = $('pestanas').scrollLeft; fichas(); $('pestanas').scrollLeft = x; $('pestanas').querySelector('[aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'center' }); } };
  $('fichas').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; if (hueco === 'personaje') prueba = b.dataset.p; else { lk = { ...lk }; if (b.dataset.p) lk[hueco] = b.dataset.p; else delete lk[hueco]; } pito(SON.cosa); marcaPer(); };
  $('bBaile').onclick = () => { Escena.baila(); musica(lk.baile || prueba); };
  $('bElegir').onclick = () => { P.personaje = prueba; P.look = lk; Escena.look = lk; guardar(); pito(SON.bien); const f = alElegir; alElegir = null; f ? f() : ver('inicio'); };
  $('bAtras').onclick = () => ver('inicio'); $('bPersonaje').onclick = () => vestuario(); $('bTutorial').onclick = () => entrena();
  const sin3D = () => hoja('No se puede mostrar el 3D', '<p>Este navegador no tiene activados los gráficos 3D (WebGL).</p>', [['Volver']]);

  // tutorial: cinco pasos sin coste; se repite cada uno hasta que sale
  let tut = null;
  function entrena(luego) { if (!Escena.lista()) return sin3D(); duel = null; tut = { n: 0, luego }; ver('duelo'); pasoTut(); }
  function pasoTut() { ponCam(false); toques.clear(); festejo = 0; const def = D.tutorial[tut.n]; jug = Jugada.crear(def, { regate: 3, pase: 3, tiro: 4, defensa: 4 }, 0, 'robot', 0); jug.def = def; tut.ok = false; Escena.monta(jug, yo()); $('vidaD').innerHTML = ''; $('cuenta').textContent = `Tutorial: ${tut.n + 1} de ${D.tutorial.length}`; $('bSigue').hidden = $('grito').hidden = $('reloj').hidden = true; $('bSaltar').hidden = false; $('fase').textContent = def.nombre; dicta(); }
  function miraTut() { const m = jug.def.meta, bien = Jugada.exito(jug) || (jug.fase === 'piensa' && ((m === 'recibe' && jug.con) || (m === 'regate' && !jug.reg)));
    if (!bien && (jug.fase !== 'fin')) { if (jug.fase === 'piensa' && jug.toques + (jug.reg ? 0 : 1) > 0 && !tut.ok) return repiteTut(); return; }
    if (!bien) return repiteTut(); tut.ok = true; dedo = null; pito(SON.gol); const g = $('grito'); g.hidden = false; g.textContent = '¡Bien!'; g.className = jug.tipo; $('bSaltar').hidden = true; $('pista').textContent = tut.n === D.tutorial.length - 1 ? 'Ya sabes lo básico. En los partidos los rivales se mueven y te marcan.' : 'Conseguido. Vamos con el siguiente.'; const b = $('bSigue'); b.hidden = false; b.textContent = 'Seguir'; b.onclick = () => { if (++tut.n >= D.tutorial.length) return finTut(); pasoTut(); }; }
  function repiteTut() { tut.ok = true; dedo = null; pito(SON.mal); $('pista').textContent = 'Casi. ' + jug.def.texto; const b = $('bSigue'); b.hidden = false; b.textContent = 'Probar otra vez'; b.onclick = pasoTut; }
  function finTut() { const f = tut.luego; tut = null; jug = null; P.tutorial = true; guardar(); $('bSaltar').hidden = true; f ? f() : ver('inicio'); }
  $('bSaltar').onclick = finTut;

  // duelos: cada uno son varias jugadas en 3D
  const FALLO = {
    corte: 'Un rival ha cortado el balón. Muévelo rápido: cuanto más tardas en combinar, mejor te marcan.', robo: 'Te han quitado el balón. Regatea hacia el espacio libre, no hacia el rival.',
    portero: 'El portero la ha parado. Busca una esquina, dale efecto o muévelo antes con un pase.', fuera: 'El balón se ha ido fuera.', perdido: 'Nadie ha llegado a ese balón.', angulo: 'Desde ahí no hay ángulo para tirar. Centra al área.',
    fuerajuego: 'Fuera de juego: tu compañero estaba por detrás del último defensa cuando pasaste.', lejos: 'Se ha quedado corto. Acércate antes con un pase.', tiempo: 'Se ha acabado el tiempo. Decide más deprisa.', encajado: 'Gol del rival. Fíjate en la curva del balón antes de lanzarte.' };
  const GRITO = { gol: '¡Gol!', parada: '¡Parada!', encajado: 'Gol rival', fuerajuego: 'Fuera de juego', portero: 'Paradón', corte: 'Cortado', robo: 'Robo', fuera: 'Fuera', tiempo: 'Tiempo' };
  function retar(e) { const d = L.duelo(P, e.c, e.x, e.y), n = d.js.length;
    hoja(d.r.nombre, `<p>${d.r.nota}</p><p>${n > 1 ? `Completa ${n} jugadas` : 'Completa 1 jugada'} para ganar. Tienes ${L.R.intentos} intentos por jugada; si los gastas, pierdes un corazón.</p>${!P.m.fuego ? '' : d.jefe ? '<p>Contra el jefe no puedes usar el tiro de fuego.</p>' : `<p>Puedes usar ${P.m.fuego > 1 ? 'tus tiros' : 'tu tiro'} de fuego.</p>`}`, [['Jugar', () => { if (!Escena.lista()) return sin3D(); duel = d; tut = null; ocupado = false; ver('duelo'); prepara(); }], ['Ahora no', null, 'claro']], cara(d.r.id)); }
  let festejo = 0; // ms hasta enfocar al protagonista tras ganar el duelo
  function prepara() {
    ponCam(false); toques.clear();
    const d = duel, def = D.jugadas[d.js[d.n]]; jug = Jugada.crear(def, L.atributos(P), d.f, d.r.id, d.r.reloj); jug.def = def; Escena.monta(jug, yo(), D.mapas[P.m.i]); vidas('vidaD'); $('cuenta').innerHTML = `Jugada ${d.n + 1} de ${d.js.length}<br>Intento ${d.it + 1} de ${L.R.intentos}`;
    $('bSigue').hidden = $('grito').hidden = $('bSaltar').hidden = true; $('reloj').hidden = !(d.r.reloj && def.tipo === 'ataque'); $('fase').textContent = def.nombre; dicta();
    if (tieneFuego() && !P.visto.F) { P.visto.F = 1; guardar(); hoja('Tienes un tiro de fuego', '<ol><li>Toca el botón «Fuego», arriba.</li><li>Traza hacia la portería.</li></ol><p>Nadie lo para. Si no marcas, no se gasta.</p>', [['¡Vale!']], () => Dibujo.objeto($('dib'), 'G')); }
  }
  function dicta() { const j = jug; $('pista').textContent = tut ? j.def.texto : j.fuego ? 'Tiro de fuego listo: traza hacia la portería. El portero no llega.' : tieneFuego() && !P.visto.U ? 'Tienes un tiro de fuego: toca «Fuego» y tira a puerta. O juega sin gastarlo.' : j.tipo === 'parada' && j.aro ? 'Eres el portero. Cuando chute, toca el círculo.' : j.tipo === 'parada' ? 'Eres el portero. Cuando chute, toca el punto de la portería adonde creas que irá.' : j.cab ? '¡Remate de cabeza! Traza hacia la portería.' : !j.toques && j.def.consejo ? j.def.consejo : Math.hypot(j.b.x, j.b.z) > 18 ? 'Desde tan lejos, el portero tiene tiempo de llegar. Acércate con un pase o un regate.' : j.toques ? 'Desde aquí ya puedes tirar.' : j.libre ? 'Traza un pase, un regate o un tiro.' : 'Traza un pase, un regate o un tiro. Cuidado con el fuera de juego: no pases a quien esté por detrás del último defensa.'; }
  // tiro de fuego: se enciende con el boton y solo se gasta si acaba en gol
  const tieneFuego = () => duel && !duel.jefe && P.m.fuego > 0 && jug.tipo === 'ataque', puedeFuego = () => tieneFuego() && puedeCam();
  $('bFuego').onclick = () => { if (!puedeFuego() || jug.fase !== 'piensa') return; jug.fuego = !jug.fuego; pito(jug.fuego ? SON.cofre : SON.cosa); dicta(); };
  function acabada() {
    const ardio = jug.fin === 'gol' && jug.tr && jug.tr.fuego; if (ardio) { P.m.fuego--; P.visto.U = 1; }
    const d = duel, bien = Jugada.exito(jug), r = L.resultado(P, d, bien); P.aprendido = true; guardar(); vidas('vidaD');
    pito(bien ? SON.gol : SON.mal); const g = $('grito'); g.hidden = false; g.textContent = ardio ? '¡Golazo!' : GRITO[jug.fin] || 'Fallo'; g.className = jug.tipo; const q = L.R.intentos - d.it;
    $('fase').textContent = bien ? 'Jugada conseguida' : r === 'repite' ? (q > 1 ? `Te quedan ${q} intentos` : 'Te queda 1 intento') : 'Pierdes un corazón'; $('pista').textContent = bien ? (r === 'gana' ? 'Has ganado el duelo.' : 'Vamos a por la siguiente jugada.') : FALLO[jug.fin];
    festejo = r === 'gana' ? (jug.tipo === 'parada' ? 1300 : 900) : 0; const b = $('bSigue'); b.hidden = false; b.textContent = bien || r === 'derrota' ? 'Seguir' : 'Repetir la jugada';
    b.onclick = () => { b.hidden = true; festejo = 0; if (r === 'gana') return final(d); if (r === 'derrota') { duel = jug = null; ver('mapa'); return derrota(); } prepara(); };
  }
  $('bRendir').onclick = () => { if (tut) return finTut(); if (!duel || !$('bSigue').hidden && $('bSigue').textContent !== 'Repetir la jugada') return; hoja('¿Dejar el duelo?', '<p>Puedes volver a retarle, pero empezarás desde la primera jugada.</p>', [['Seguir jugando'], ['Dejarlo', () => { duel = jug = null; vuelve(); }, 'claro']]); };
  function final(d) {
    const i = P.m.i, ab = P.abierto, f = L.cerrar(P, d); f.abre = P.abierto > ab; guardar(); duel = jug = null; const trasMapa = () => P.pend ? premios() : P.h.puntos ? equipo() : null;
    if (f.jefe) { ver('inicio');
      return hoja(i === D.mapas.length - 1 ? '¡Has ganado el juego!' : '¡Mapa superado!', `<div class="estrellas">${f.logros.map(l => estrella(l, 46)).join('')}</div><ul><li>Vencer al jefe: conseguido</li><li>Encontrar los 2 balones dorados: ${f.logros[1] ? 'conseguido' : 'pendiente'}</li><li>Ganar a los 5 rivales: ${f.logros[2] ? 'conseguido' : 'pendiente'}</li></ul><p>Ganas ${f.monedas} monedas. ${i === D.mapas.length - 1 ? 'La tormenta se ha ido: ¡has salvado la isla! Repite los mapas para conseguir todas las estrellas.' : f.abre ? `Se ha abierto ${D.mapas[i + 1].nombre}.` : ''}</p>`, [[P.pend ? 'Elegir premio' : 'Seguir', trasMapa]], cara(yo())); }
    vuelve(); hoja('¡Duelo ganado!', `<p>Ganas ${d.r.xp} puntos de experiencia y ${f.monedas} monedas.${f.sube ? ` Subes al nivel ${P.h.nivel}: al superar el mapa podrás mejorar.` : ''}</p>`, [['Seguir']], cara(yo()));
  }

  // trazo con el dedo: puntos de pantalla con su hora
  let dedo = null; const T3 = $('tres');
  // camara: dos dedos en cualquier momento de la jugada, o uno con el boton Camara activado
  const toques = new Map(); let modoCam = false;
  const puedeCam = () => jug && jug.tipo === 'ataque' && pantalla === 'duelo' && $('velo').hidden && jug.fase !== 'fin' && !(tut && tut.ok);
  function ponCam(si) { modoCam = si; $('bCamara').setAttribute('aria-pressed', si); $('bCamara').textContent = si ? 'Listo' : 'Cámara'; }
  const medio = () => { const a = [...toques.values()], x = a.reduce((s, q) => s + q.x, 0) / a.length, y = a.reduce((s, q) => s + q.y, 0) / a.length; return { x, y, l: a.length > 1 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) : 0 }; };
  T3.addEventListener('pointerdown', e => { toques.set(e.pointerId, pos(e)); if (toques.size > 1 || modoCam) { dedo = null; try { T3.setPointerCapture(e.pointerId); } catch {} } });
  T3.addEventListener('pointermove', e => { if (!toques.has(e.pointerId)) return; const a = medio(); toques.set(e.pointerId, pos(e)); if (!(toques.size > 1 || modoCam) || !puedeCam()) return; const b = medio(); Escena.mueve((b.x - a.x) / T3.clientWidth, (b.y - a.y) / T3.clientHeight, a.l > 20 && b.l > 20 ? b.l / a.l : 1); });
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) T3.addEventListener(k, e => { toques.delete(e.pointerId); });
  $('bCamara').onclick = () => ponCam(!modoCam); $('bCentra').onclick = () => { Escena.centra(); ponCam(false); };
  const pos = e => { const r = T3.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp }; };
  T3.addEventListener('pointerdown', e => { if (!jug || pantalla !== 'duelo' || !$('velo').hidden || dedo || modoCam || toques.size > 1 || (tut && tut.ok)) return; if (jug.tipo === 'ataque' ? jug.fase !== 'piensa' || !Escena.quieta() : jug.fase !== 'vuela') return; dedo = { id: e.pointerId, p: [pos(e)] }; try { T3.setPointerCapture(e.pointerId); } catch {} });
  T3.addEventListener('pointermove', e => { if (!dedo || e.pointerId !== dedo.id) return; for (const q of (e.getCoalescedEvents?.() || []).concat(e)) { const p = pos(q), u = dedo.p[dedo.p.length - 1]; if (Math.hypot(p.x - u.x, p.y - u.y) > 3) dedo.p.push(p); } });
  T3.addEventListener('pointercancel', () => { dedo = null; });
  T3.addEventListener('pointerup', e => { if (!dedo || e.pointerId !== dedo.id) return; const p = dedo.p; dedo = null; if (!jug) return; const u = pos(e);
    if (jug.tipo === 'parada') { const q = Escena.enPorteria(u.x, u.y); if (q && Jugada.saltar(jug, q.x, q.y)) pito(SON.cosa); return; }
    p.push(u); let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y); if (l < 25) return;
    const v = l / T3.clientHeight / Math.max(.03, (u.t - p[0].t) / 1000), f = Math.max(0, Math.min(1, (v - .25) / 1)); // rapidez: fraccion de pantalla por segundo
    const pts = p.map((q, i) => Escena.enCampo(q.x, q.y, i === p.length - 1)).filter(Boolean); if (Jugada.lanzar(jug, pts, f)) pito(SON.cosa); });
  function vuelve() { ver('mapa'); aviso(''); }

  function equipo() {
    const h = P.h, max = 16, da = h.puntos && !P.m;
    hoja(`Nivel ${h.nivel}`, `<p>Experiencia: ${h.xp} de ${L.xpNivel(h.nivel)}.${h.puntos ? ` Tienes ${h.puntos} ${h.puntos > 1 ? 'puntos' : 'punto'} para mejorar: ${da ? 'elige.' : 'podrás usarlos al superar el mapa.'}` : ''}</p>` + Object.keys(D.atributos).map(a => { const n = h.at[a];
      return `<div class="at"><span>${D.atributos[a]}</span><span class="barra"><i style="width:${Math.min(100, n / max * 100)}%"></i></span>${da ? `<button class="mini" data-a="${a}" aria-label="Mejorar ${D.atributos[a]}" style="background:#ffd43b">${n} +1</button>` : `<b>${n}</b>`}</div>`; }).join('') + (P.hab.length ? `<ul>${P.hab.map(k => `<li>${D.habilidades[k].nombre}: ${D.habilidades[k].nota}</li>`).join('')}</ul>` : '<p>Habilidades: las eliges al superar los mapas 2, 4 y 6.</p>'), [['Cerrar', null, 'claro']], cara(yo()));
    const antes = $('hoja').onclick; $('hoja').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return antes(e); if (L.mejorar(P, b.dataset.a)) { pito(SON.bien); guardar(); equipo(); } };
  }
  const ayuda = () => hoja('Cómo se juega', `<ul><li>Toca una casilla para caminar. La tormenta sube con tus pasos.</li><li>Gana 3 duelos para abrir el estadio y vence al jefe.</li><li>Troncos: con 3 haces un puente.</li><li>Zumo: devuelve 2 corazones.</li><li>Balón dorado: da un tiro de fuego que el portero no para. Enciéndelo con «Fuego» en un partido; contra el jefe no vale. Con los 2 ganas una estrella.</li><li>Los cofres dan bailes, ropa y estelas. Póntelos en «Personaje».</li><li>Cada duelo da monedas para la tienda. No se usa dinero de verdad.</li></ul><p>En las jugadas:</p><ul><li>Trazo rápido: fuerte. Trazo lento: flojo, y los pases van por alto.</li><li>Trazo en curva: balón con efecto.</li><li>Trazo corto sin compañeros cerca: regate. Solo uno cada vez que recibes.</li><li>Pase lento al área: centro para rematar de cabeza.</li><li>Fuera de juego: no puedes pasar a quien esté por detrás del último defensa. En los primeros duelos no se pita.</li><li>Para mover la cámara, arrastra con dos dedos; sepáralos para acercarte. También puedes tocar «Cámara» y usar uno.</li></ul><p>Tiro da fuerza y alcance; Pase, mejor control; Regate, más espacio; Defensa, un portero con más alcance.</p>`, [['Entendido']]);
  $('bEquipo').onclick = $('bHeroe').onclick = () => { if (!avance) equipo(); };
  $('bAyuda').onclick = ayuda;
  $('bSalir').onclick = () => { if (!avance) ver('inicio'); };
  $('tablero').addEventListener('click', e => { if (!geo) return; const r = $('tablero').getBoundingClientRect(); ir(Math.floor((e.clientX - r.left - geo.ox) / geo.z), Math.floor((e.clientY - r.top - geo.oy) / geo.z)); });
  addEventListener('keydown', e => { const q = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (q && pantalla === 'mapa' && !avance && $('velo').hidden) { e.preventDefault(); ir(P.m.x + q[0], P.m.y + q[1]); } });

  function cuadro(t) {
    const dt = Math.min(60, t - previo); previo = t; const tt = quieto ? 0 : t;
    if (pantalla === 'inicio') Dibujo.portada($('portada'), tt, yo());
    if (pantalla === 'vestuario') Escena.vitrina(hueco === 'equipacion' ? 'eq1' : prueba, lk, $('vitrina'), dt / 1000, t / 1000);
    if (pantalla === 'mapa' && P.m && vista) {
      if (avance) { const a = avance; a.k = Math.min(1, a.k + dt / 150); vista.px = a.ax + (a.x - a.ax) * a.k; vista.py = a.ay + (a.y - a.ay) * a.k;
        if (a.k >= 1) { avance = null; sucesos(a.ev); if ($('velo').hidden) siguiente(); else if (!ocupado) { ruta = []; vista.ruta = []; vista.anda = false; } } }
      vista.torm += (L.filaTormenta(P.m) - vista.torm) * .08;
      geo = Dibujo.mapa($('tablero'), P.m, vista, tt);
    }
    if (pantalla === 'duelo' && jug) {
      const para = !$('velo').hidden || (jug.tipo === 'ataque' && jug.fase === 'piensa' && !Escena.quieta()), nev = jug.nev || 0;
      if (!para && jug.fase !== 'fin') { resto = Math.min(.1, resto + dt / 1000); while (resto >= 1 / 60 && jug.fase !== 'fin') { Jugada.paso(jug, 1 / 60); resto -= 1 / 60; }
        if ((jug.nev || 0) !== nev) { const k = jug.ev[jug.ev.length - 1].k; if (['recibe', 'salta'].includes(k)) { pito(SON.bien); if (!tut) dicta(); } if (['palo', 'despeje', 'bloqueo'].includes(k)) pito(SON.mal); }
        if (tut) { if (!tut.ok) miraTut(); } else if (jug.fase === 'fin') { dedo = null; acabada(); } }
      if (!$('reloj').hidden) $('reloj').firstElementChild.style.width = Math.max(0, jug.queda / jug.reloj * 100) + '%';
      $('mandos').hidden = !puedeCam(); const fu = puedeFuego(); $('bFuego').hidden = !fu; $('bFuego').classList.toggle('llama', !!fu && !jug.fuego && !P.visto.U); if (fu) { $('bFuego').lastChild.textContent = jug.fuego ? 'Encendido' : `Fuego: ${P.m.fuego}`; $('bFuego').setAttribute('aria-pressed', !!jug.fuego); } $('bCentra').hidden = !Escena.movida();
      if (festejo && (festejo -= dt) <= 0) { festejo = 0; Escena.enfoca(jug); const g = $('grito'); g.className = 'arriba'; g.textContent = '¡Superado!'; musica(P.look.baile || yo()); }
      Escena.pinta(jug, dt / 1000, t / 1000, dedo && jug.tipo === 'ataque' ? dedo.p : null, tut ? !tut.ok && jug.def.guia : duel && !duel.it && jug.def.guia);
    }
    requestAnimationFrame(cuadro);
  }
  addEventListener('resize', () => { if (pantalla === 'inicio') inicio(); });
  // instalar fuera de Claude: en Android lo pide el propio navegador; en iPhone hay que explicarlo
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.standalone !== undefined, android = /Android/.test(navigator.userAgent); let pedir = null;
  const instalado = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches, cabe = () => !instalado() && (window.__prueba || !/claude|localhost/.test(location.hostname)) && /^https?:$/.test(location.protocol);
  const botonInstala = () => { $('bInstala').hidden = !(cabe() && (ios || android || pedir)); };
  function instala() {
    if (pedir) { const e = pedir; pedir = null; e.prompt(); e.userChoice.then(r => { if (r.outcome === 'accepted') $('bInstala').hidden = true; }).catch(() => {}); return; }
    const fin = '<p>Ábrelo siempre desde el icono nuevo. Funciona a pantalla completa y sin conexión.</p>';
    if (ios) hoja('Instálalo en el iPhone', `<ol><li>Abre esta página en Safari.</li><li>Toca el botón Compartir (un cuadrado con una flecha hacia arriba).</li><li>Elige «Añadir a pantalla de inicio».</li></ol>${fin}`, [['Entendido']]);
    else hoja('Instálalo en Android', `<ol><li>Abre esta página en Chrome.</li><li>Toca el menú de los tres puntos.</li><li>Elige «Instalar aplicación» o «Añadir a pantalla de inicio».</li></ol>${fin}`, [['Entendido']]);
  }
  function avisa() { if (!cabe()) return; let visto = 1; try { visto = localStorage.getItem('juego-marcos-instalar'); } catch {} if (visto || pantalla !== 'inicio' || !$('velo').hidden) return; try { localStorage.setItem('juego-marcos-instalar', '1'); } catch {} pedir ? hoja('Instala el juego', '<p>Tendrás un icono en el móvil y podrás jugar a pantalla completa y sin conexión.</p>', [['Instalar', instala], ['Ahora no', null, 'claro']]) : instala(); }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedir = e; botonInstala(); setTimeout(avisa, 300); }); addEventListener('appinstalled', () => { pedir = null; $('bInstala').hidden = true; });
  $('bInstala').onclick = instala; botonInstala(); if (ios) setTimeout(avisa, 600);
  Dibujo.objeto($('cPuente').firstChild, 'M'); Dibujo.objeto($('cFuego').firstChild, 'G'); Dibujo.objeto($('bFuego').firstChild, 'G');
  Escena.look = P.look; ver('inicio'); requestAnimationFrame(cuadro);
  guardar(); if (guardaMal) hoja('No se puede guardar', '<p>Este navegador no deja guardar la partida. Puedes jugar, pero al cerrar perderás el progreso.</p>', [['Entendido']]);
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {} }
  window.__juego = { get P() { return P; }, get geo() { return geo; }, get duel() { return duel; }, get jug() { return jug; }, get tut() { return tut; }, get caja() { return caja; }, get libre() { return !avance && !ocupado; } }; // para las pruebas
}
