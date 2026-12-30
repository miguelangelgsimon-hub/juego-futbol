// Contenido del juego. Para añadir o cambiar un mapa basta con editar este fichero.
// # roca  T arbol  ~ agua  . suelo  S salida  = puerta del estadio  B jefe
// 1 robot  2 ninja  3 gigante  C cofre  G balon dorado  E zumo  M madera
const DATOS = {
  // para que sirve cada objeto del mapa; sale la primera vez que se recoge
  objetos: {
    M: { nombre: 'Un tronco', nota: 'Junta 3 troncos y podrás construir un puente hasta el balón dorado.' },
    E: { nombre: 'Un zumo', nota: 'Te devuelve 2 corazones. Si los tienes todos, se queda en el mapa para después.' },
    G: { nombre: 'Un balón dorado', nota: 'Te da un tiro de fuego: en un partido, toca «Fuego» y tira a puerta. El portero no llega. Contra el jefe no vale. Con los 2 balones ganas además una estrella.' }
  },
  previstos: 8, // mapas que tendra el juego; los que aun no estan en la lista salen como «Proximamente»
  mapas: [
    { nombre: 'Playa Penalti', bioma: 'playa', tormenta: 8, jefe: 'nubarron',
      // rival de cada casilla 'columna,fila': f = fuerza (de -7, muy facil, a 8) y js = sus jugadas. De abajo arriba, cada vez mas dificil
      duelos: {
        '5,17': { f: -7, js: ['primero', 'dosuno'] }, '4,15': { f: -5, js: ['despeja', 'paredes'] }, '2,12': { f: -3, js: ['mano1', 'banda'] },
        '6,7': { f: -1, js: ['falta', 'triangulo'] }, '3,4': { f: 2, js: ['mano2', 'corner', 'zigzag'] }, '4,1': { js: ['canon1', 'asalto', 'trueno'] }
      },
      intro: 'La tormenta ha llegado a la isla y sube desde el mar. Gana 3 duelos de fútbol para abrir el estadio y vence al Capitán Nubarrón.',
      plano: [
        '#########',
        '#...B...#',
        '#.......#',
        '####=####',
        '#..1....#',
        '#.T..C.T#',
        '#...T...#',
        'T.....2.T',
        '#.~~~...#',
        '#.~G~.T.#',
        '#.~~~...#',
        'T...M.E.T',
        '#.1..T..#',
        '#..T..C.#',
        '#T....TG#',
        '#.M.1...#',
        '#...T.M.#',
        'T..C.1..T',
        '#...S...#',
        '~~~~~~~~~'] }
  ],
  // yo: [x, z, carrera x, carrera z]; el primero lleva el balon. z = metros hasta la porteria, x = lado (negativo, izquierda)
  // libre: sin fuera de juego; guia: trazo de ejemplo en el primer intento
  jugadas: {
    primero: { tipo: 'ataque', nombre: 'El primer gol', libre: true, consejo: 'Traza rápido desde el balón hasta una esquina de la portería.', guia: { a: [3, 1, 0], c: 0, s: .4 }, yo: [[0, 13], [-6, 11]], el: [] },
    dosuno: { tipo: 'ataque', nombre: 'Dos contra uno', libre: true, consejo: 'Pasa al compañero que está solo y tira a una esquina.', yo: [[2, 18], [-5, 12, [-4, 10]]], el: [[1.5, 12]] },
    despeja: { tipo: 'parada', nombre: 'La primera parada', aro: true, de: [0, 17], a: [[-2.4, .6], [2.4, .6], [-2, 1.8], [2, 1.8]], dura: 1.35 },
    paredes: { tipo: 'ataque', nombre: 'Tocar y moverse', libre: true, yo: [[0, 22], [-5, 17, [-5, 11]], [5, 15, [4, 9]]], el: [[0, 16], [-1, 10]] },
    banda: { tipo: 'ataque', nombre: 'Por la banda', consejo: 'Prueba un centro: un pase lento al área permite rematar de cabeza.', yo: [[6, 27], [1, 22, [4, 19]], [7, 19, [8, 9]], [-4, 17, [-2, 8]]], el: [[4, 21], [4, 14], [-3, 12], [0, 8]] },
    triangulo: { tipo: 'ataque', nombre: 'El triángulo', yo: [[-6, 26], [0, 21, [-3, 16]], [6, 18, [5, 11]], [-4, 15, [-1, 9]]], el: [[-3, 21], [3, 16], [-3, 11], [1, 10]] },
    falta: { tipo: 'ataque', nombre: 'Falta directa', consejo: 'Con la barrera delante, da efecto o busca a un compañero.', yo: [[-1, 19], [-7, 15, [-6, 10]], [6, 15, [6, 9]]], el: [[-2.3, 11], [-1.2, 11], [-.1, 11], [1, 11], [4.5, 11], [-4.8, 11]] },
    zigzag: { tipo: 'ataque', nombre: 'Zigzag', yo: [[6, 28], [-4, 24, [-6, 18]], [5, 20, [7, 13]], [-3, 15, [-2, 9]], [2, 14, [3, 9]]], el: [[2, 23], [4, 16], [-3, 12], [1, 11]] },
    corner: { tipo: 'ataque', nombre: 'Saque de esquina', consejo: 'Un trazo lento pone el balón en el área para rematar de cabeza.', yo: [[10, .8], [2, 10, [1, 6]], [-4, 11, [-3, 7]], [5, 9, [5, 6]], [0, 16]], el: [[1.5, 6.5], [-3, 6.5], [4, 6], [-1, 9], [6, 4], [0, 4.5]] },
    // jugadas del primer jefe; asedio, final y mano3 son mas dificiles y quedan para jefes de mapas posteriores
    canon1: { tipo: 'parada', nombre: 'El cañonazo', de: [2, 18], a: [[-2.8, .5], [2.8, .5], [-2.6, 2], [2.6, 2]], dura: 1.15, efecto: .8 },
    asalto: { tipo: 'ataque', nombre: 'El asalto', yo: [[0, 22], [-6, 17, [-6, 10]], [6, 17, [6, 10]], [2, 14, [2, 8]]], el: [[0, 17], [-3, 11], [3, 11]] },
    trueno: { tipo: 'ataque', nombre: 'El gol de la isla', yo: [[-5, 24], [1, 20, [-1, 15]], [-6, 16, [-6, 9]], [5, 16, [6, 9]]], el: [[-2, 19], [-4, 13], [3, 13]] },
    asedio: { tipo: 'ataque', nombre: 'El asedio', yo: [[0, 27], [-7, 21, [-7, 12]], [7, 21, [7, 12]], [-2, 15, [-3, 9]], [3, 14, [2, 8]]], el: [[0, 22], [-5, 15], [5, 15], [0, 11], [0, 7]] },
    final: { tipo: 'ataque', nombre: 'El gol de la isla', yo: [[-6, 29], [1, 25, [-1, 19]], [-7, 19, [-7, 11]], [6, 19, [7, 10]], [0, 14, [1, 8]]], el: [[-2, 24], [-5, 16], [4, 17], [0, 11], [3, 10], [-3, 9]] },
    mano1: { tipo: 'parada', nombre: 'Mano a mano', de: [0, 16], a: [[-2.6, .5], [2.6, .5], [-2.4, 1.9], [2.4, 1.9]], dura: 1.25 },
    mano2: { tipo: 'parada', nombre: 'Tiro con efecto', de: [-4, 17], a: [[-3.1, .7], [3, .7], [2.8, 2.1], [-2.8, 2.1]], dura: .9, efecto: 3 },
    mano3: { tipo: 'parada', nombre: 'El cañonazo', de: [2, 19], a: [[-3.3, .5], [3.3, .5], [-3.1, 2.2], [3.1, 2.2], [0, 2.2]], dura: .84, efecto: 1.5 }
  },
  // tutorial: meta es lo que hay que conseguir; guia es el trazo de ejemplo
  tutorial: [
    { tipo: 'ataque', nombre: 'El pase', meta: 'recibe', quieto: true, texto: 'Traza una línea con el dedo, del balón a tu compañero.', yo: [[0, 20], [-4, 13]], el: [], guia: { a: [-4, 0, 13], c: 0, s: .5 } },
    { tipo: 'ataque', nombre: 'El pase por alto', meta: 'recibe', quieto: true, texto: 'Hay un rival en medio. Traza despacio y el balón pasará por encima.', yo: [[0, 22], [0, 11.5]], el: [[0, 17]], guia: { a: [0, 0, 11.5], c: 0, s: 2 } },
    { tipo: 'ataque', nombre: 'El regate', meta: 'regate', quieto: true, texto: 'Un trazo corto, sin compañeros cerca, es un regate: sal hacia un lado.', yo: [[0, 18], [-6, 8]], el: [[-.4, 15.5]], guia: { a: [3, 0, 16.6], c: 0, s: .6 } },
    { tipo: 'ataque', nombre: 'El tiro con efecto', meta: 'gol', quieto: true, texto: 'Traza una curva rápida que rodee la barrera y acabe en una esquina.', yo: [[0, 14]], el: [[-.9, 8], [0, 8], [.9, 8]], guia: { a: [3, 1, 0], c: .17, s: .4 } },
    { tipo: 'parada', nombre: 'La parada', meta: 'parada', aro: true, texto: 'Ahora eres el portero. Cuando chute, toca el círculo. En los partidos no habrá círculo.', de: [0, 15], a: [[-2.5, .8], [2.5, .8]], dura: 1.5 }
  ],
  // vestuario: codigo, nombre y baile (los movimientos estan en personaje.js)
  personajes: [['marea', 'Marea', 'La ola'], ['nova', 'Nova', 'Cortocircuito'], ['cresta', 'Cresta', 'Guitarra de aire'], ['bruma', 'Bruma', 'El remolino'], ['cometa', 'Cometa', 'Gravedad cero'], ['chispa', 'Chispa', 'Pies de fuego'], ['rancho', 'Rancho', 'El lazo'], ['sombra', 'Sombra', 'Paso sigiloso']],
  rivales: {
    1: { id: 'robot', nombre: 'Robochut', xp: 10, nota: 'Defensas ordenados, pero no muy rápidos.' },
    2: { id: 'ninja', nombre: 'Ninja Finta', xp: 14, nota: 'Defensas muy rápidos.' },
    3: { id: 'gigante', nombre: 'Gigante Roca', xp: 15, nota: 'Lentos, pero ocupan mucho.' }
  },
  // fuerza del jefe y segundos por toque en los mapas 1 a 8: cada jefe es mas dificil que el anterior
  jefePorMapa: [{ f: 0, reloj: 15 }, { f: 1, reloj: 14 }, { f: 2, reloj: 13 }, { f: 3, reloj: 12 }, { f: 4, reloj: 11 }, { f: 5, reloj: 10 }, { f: 6, reloj: 9 }, { f: 7, reloj: 8 }],
  jefes: { nubarron: { id: 'nubarron', nombre: 'Capitán Nubarrón', xp: 30, nota: 'Jefe de la playa.' } },
  atributos: { regate: 'Regate', pase: 'Pase', tiro: 'Tiro', defensa: 'Defensa' },
  // premios que se ven: salen en los cofres y al superar un mapa. tipo = hueco donde se ponen
  huecos: { baile: 'Baile', espalda: 'Espalda', cabeza: 'Cabeza', botas: 'Botas', estela: 'Estela' },
  premios: {
    canguro: { tipo: 'baile', nombre: 'El canguro' }, aspas: { tipo: 'baile', nombre: 'Aspas locas' }, pinguino: { tipo: 'baile', nombre: 'El pingüino' }, foco: { tipo: 'baile', nombre: 'Bajo los focos' },
    capa: { tipo: 'espalda', nombre: 'Capa roja' }, alas: { tipo: 'espalda', nombre: 'Alas de trueno' }, mochila: { tipo: 'espalda', nombre: 'Mochila cohete' },
    halo: { tipo: 'cabeza', nombre: 'Aro dorado' }, gafas: { tipo: 'cabeza', nombre: 'Gafas de playa' }, antenas: { tipo: 'cabeza', nombre: 'Antenas' },
    oro: { tipo: 'botas', nombre: 'Botas de oro', color: '#ffc21a' }, neon: { tipo: 'botas', nombre: 'Botas de neón', color: '#35ff6b' }, rosas: { tipo: 'botas', nombre: 'Botas rosas', color: '#ff2f9a' },
    fuego: { tipo: 'estela', nombre: 'Estela de fuego', colores: ['#fff2a0', '#ffb020', '#ff5a1f', '#c21d1d'] }, hielo: { tipo: 'estela', nombre: 'Estela de hielo', colores: ['#ffffff', '#bff4ff', '#4fd2ff', '#2a7bff'] }, arcoiris: { tipo: 'estela', nombre: 'Estela arcoíris', colores: ['#ff3b3b', '#ffd43b', '#3bd66b', '#3b7bff', '#b04bff'] }
  },
  // habilidades: se elige 1 de 2 al superar los mapas 2, 4 y 6
  habilidades: {
    supertiro: { nombre: 'Supertiro', nota: 'Tus tiros salen un 15 % más rápidos.' }, manos: { nombre: 'Manos largas', nota: 'De portero, llegas más lejos.' },
    doble: { nombre: 'Doble regate', nota: 'Puedes regatear dos veces cada vez que recibes.' }, iman: { nombre: 'Pase imán', nota: 'Tus compañeros controlan balones que pasan más lejos.' }
  }
};
if (typeof module !== 'undefined') module.exports = DATOS;
