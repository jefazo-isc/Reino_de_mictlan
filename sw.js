const CACHE_NAME = 'mictlan-pwa-v2';

const CORE_ASSETS = [
    './',
    'index.html',
    'style.css',
    'manifest.webmanifest',
    'icons/icon-192.png',
    'icons/icon-512.png',
    'icons/apple-touch-icon.png',
    'assets/fonts/font.css',
    'assets/fonts/Mayan.ttf',
    'assets/fonts/Viva_Mexico_cabrones.ttf',
    'vendor/phaser.min.js',
    'vendor/sweetalert2.all.min.js',
    'js/MobileSupport.js',
    'js/GameHelpers.js',
    'js/Presentacion.js',
    'js/MainMenu.js',
    'js/Usuario.js',
    'js/Records.js',
    'js/Instrucciones.js',
    'js/Creditos.js',
    'js/Seleccionpersonaje.js',
    'js/Historia1.js',
    'js/Historia2.js',
    'js/Level1.js',
    'js/Puente.js',
    'js/FinalLevel.js',
    'js/GameOver.js',
    'js/Victoria.js',
    'js/Vidas.js',
    'js/config.js',
    'assets/sky.webp',
    'assets/atlas/char_p1.webp',
    'assets/atlas/char_p1.json',
    'assets/atlas/char_p2.webp',
    'assets/atlas/char_p2.json',
    'assets/sonido/menuMusica.mp3'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(CORE_ASSETS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    if (req.mode === 'navigate') {
        event.respondWith(
            fetch(req)
                .then((res) => {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
                    return res;
                })
                .catch(() => caches.match('index.html'))
        );
        return;
    }

    event.respondWith(
        caches.match(req).then((cached) => {
            const networkFetch = fetch(req).then((res) => {
                if (res && res.status === 200) {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
                }
                return res;
            });
            return cached || networkFetch;
        })
    );
});
