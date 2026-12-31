// Guarda el juego en el movil para jugar sin conexion. Al cambiar algo, sube el numero de version.
const VERSION = 'marcos-8';
const FICHEROS = ['./', 'index.html', 'estilo.css', 'manifest.json', 'js/jugadas.js', 'js/datos.js', 'js/logica.js', 'js/dibujo.js', 'js/three.min.js', 'js/jugada.js', 'js/modelos.js', 'js/personaje.js', 'js/escena.js', 'js/juego.js',
  'fonts/titulo.woff2', 'fonts/texto.woff2', 'fonts/texto-fuerte.woff2', 'icono-180.png', 'icono-192.png', 'icono-512.png', 'icono-mask-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHEROS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('marcos-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
