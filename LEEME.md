# El juego de Marcos

Juego de rol y fútbol, como web instalable (PWA). Versión del 2026-12-31: 8 mapas con su jefe, 48 duelos, 112 jugadas, 8 personajes con su baile, 45 premios, 4 habilidades, tienda, tutorial, perfiles y código para recuperarlos. Las versiones anteriores siguen en `Isla Gol`, `Isla Gol 3D` e `Isla Gol 3D v2`.

- `js/datos.js`: mapas, rivales, jefes, premios, precios, habilidades, tutorial y jugadas del mapa 1 (posiciones en metros). `js/jugadas.js`: jugadas de los mapas 2 a 8. Es lo que hay que editar para añadir contenido. En `duelos`, `f` regula la dificultad de cada rival, de -7 (muy fácil) a 8.
- `js/jugada.js`: física del balón, desmarques, fuera de juego, defensas y porteros.
- `js/personaje.js`: colores, animaciones, bailes (`BAILE`) y prendas (`PRENDA`). `js/modelos.js`: mallas, generadas por `pruebas/convierte_modelos.py`.
- `js/escena.js`: estadio, cámara y dibujo en 3D. Si el móvil va lento, baja sola la resolución y después quita las sombras.
- `js/logica.js`: reglas de la isla. `js/dibujo.js`: dibujo en 2D. `js/juego.js`: menú, perfiles, pantallas, dedo y guardado.
- `sw.js`: permite jugar sin conexión. Hay que subir `VERSION` cada vez que se cambie algo.
- `modelos_origen/`: modelos originales. No hacen falta para jugar.

## Jugadas de los mapas 2 a 8
`node pruebas/disena.js 3 mapa-3.json` mueve formaciones de fútbol hasta que el jugador simulado (`pruebas/nino.js`) acierta lo previsto para ese rival. `node pruebas/disena.js junta CARPETA` junta los siete ficheros en `js/jugadas.js`. Las paradas siguen una fórmula (`vuelo`): el balón tarda cada vez menos, nunca menos de 0,9 s, y lleva más efecto. `node pruebas/disena.js repasa 3 mapa-3.json` rehace las que se desvíen.

## Tienda y código
Precios y monedas en `js/datos.js`. El código de un perfil (`aCodigo` y `deCodigo` en `js/logica.js`) guarda los premios por su orden en la lista: los premios nuevos van siempre al final. Lleva un control de errores, pero no está cifrado.

## Dificultad de los jefes
`jefePorMapa` en `js/datos.js`: fuerza y segundos por toque de los mapas 1 a 8. `pruebas/reglas.js` falla si un jefe no es más difícil que el anterior.

## Instalar
Android: botón «Instalar» o menú de Chrome. iPhone: Safari, Compartir, «Añadir a pantalla de inicio».

## Objetos del mapa
3 troncos hacen el puente. El zumo devuelve 2 corazones. Cada balón dorado da un tiro de fuego que el portero no para (no vale contra el jefe); con los 2 se gana una estrella. Los cofres dan premios.

## Premios
Cada cofre da un premio que se ve (baile, espalda, cabeza, botas o estela). Al superar un mapa se elige 1 de 3, o 2 con tres estrellas. Al superar por primera vez los mapas 2, 4 y 6 se elige además 1 de 2 habilidades. Los puntos de nivel se reparten entre mapas.

## Usarlo fuera de Claude
Con GitHub Pages: en el repositorio, Settings > Pages > «Deploy from a branch», rama `main`, carpeta `/ (root)`. Cada cambio subido a `main` actualiza la web. Sin GitHub:
`python3 pruebas/empaqueta.py` crea `juego_marcos.zip`. El zip se sube tal cual, sin descomprimir, a un alojamiento de webs estáticas con HTTPS que lo admita. En el iPhone: abrir la dirección en Safari, Compartir, «Añadir a pantalla de inicio». Los perfiles se guardan en ese iPhone, no en internet.

## Probar en el ordenador
`python3 -m http.server 8000` en esta carpeta y abrir `http://localhost:8000`.

## Pruebas (Node y Playwright)
- `node pruebas/reglas.js`: en los 8 mapas se alcanza todo, la tormenta no castiga de más, la dificultad sube y no hay jugadas repetidas. `node pruebas/reglas.js m3 [n]` juega además las jugadas de un mapa n veces (`m3j`, solo las del jefe).
- `node pruebas/premios.js`: objetos, cofres, premios, habilidades, tienda, código y partidas antiguas.
- `node pruebas/pantallas.js [carpeta de capturas] [partes]`: gana los 6 duelos con trazos en un iPhone simulado, y prueba cámara, baile enfocado, perfiles, personaje, tutorial, potencia del tiro, encuadre, puente, abandono, fallos, derrota, reloj, tienda, código, instalación y uso sin conexión. Las partes `m2a`, `m2b`… `m8b` ganan los duelos de cada mapa nuevo y no se lanzan si no se piden.

## Terceros
Modelos de personajes: Quaternius, «Ultimate Modular Men» y «Ultimate Modular Women» (CC0 1.0), recoloreados y combinados. three.js 0.149.0 (MIT). Lilita One y Nunito (SIL Open Font License 1.1).
