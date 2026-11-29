const CACHE_NAME = 'mictlan-pwa-v3';

const BOSS_IDLE_ASSETS = Array.from(
    { length: 19 },
    (_, i) => `assets/caminarp1/boss/${i}.webp`
);

const BOSS_ATK_ASSETS = Array.from(
    { length: 17 },
    (_, i) => `assets/caminarp1/boss/atk_${i}.webp`
);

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
    'assets/Historia1.webp',
    'assets/Historia2.webp',
    'assets/Puente.webp',
    'assets/a.webp',
    'assets/lose.webp',
    'assets/victoria.webp',
    'assets/vidas.webp',
    'assets/flor.webp',
    'assets/piso.webp',
    'assets/piso2.webp',
    'assets/plat1.webp',
    'assets/plat2.webp',
    'assets/plat3.webp',
    'assets/plat4.webp',
    'assets/Lanza.webp',
    'assets/Lanzad.webp',
    'assets/Lanzai.webp',
    'assets/powerup.webp',
    'assets/Bfuego/Bola(1).webp',
    'assets/Bfuego/Bola(2).webp',
    'assets/Bfuego/Bola(3).webp',
    'assets/Bfuego/Bola(4).webp',
    'assets/atlas/char_p1.webp',
    'assets/atlas/char_p1.json',
    'assets/atlas/char_p2.webp',
    'assets/atlas/char_p2.json',
    'assets/credits/carlos.webp',
    'assets/credits/saul.webp',
    'assets/credits/yahir.webp',
    ...BOSS_IDLE_ASSETS,
    ...BOSS_ATK_ASSETS,
    'assets/sonido/menuMusica.mp3',
    'assets/sonido/MusicaAzteca.mp3',
    'assets/sonido/battle.mp3',
    'assets/sonido/collect.mp3',
    'assets/sonido/fire_ball.mp3',
    'assets/sonido/hurt1.mp3',
    'assets/sonido/hurt_male.mp3',
    'assets/sonido/lanza.mp3',
    'assets/sonido/lose_music.m4a',
    'assets/sonido/yay.mp3',
    'assets/sonido/you_lose.mp3',
    'assets/sonido/youwin.mp3'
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

function isAppCodeRequest(req, url) {
    if (req.mode === 'navigate' || url.pathname.endsWith('/')) {
        return true;
    }
    if (url.pathname.includes('/vendor/')) {
        return false;
    }
    return /\.(?:html|js|css|json|webmanifest)$/i.test(url.pathname);
}

async function networkFirst(event, req) {
    const cache = await caches.open(CACHE_NAME);
    try {
        const res = await fetch(req);
        if (res && res.status === 200) {
            event.waitUntil(cache.put(req, res.clone()).catch(() => {}));
        }
        return res;
    } catch (_) {
        const cached = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
        if (cached) return cached;
        if (req.mode === 'navigate') {
            return (await cache.match('index.html'))
                || (await cache.match('./'))
                || Response.error();
        }
        return Response.error();
    }
}

async function cacheFirst(event, req) {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req);
    if (cached) return cached;

    try {
        const res = await fetch(req);
        if (res && res.status === 200) {
            event.waitUntil(cache.put(req, res.clone()).catch(() => {}));
        }
        return res;
    } catch (_) {
        return Response.error();
    }
}

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    if (isAppCodeRequest(req, url)) {
        event.respondWith(networkFirst(event, req));
    } else {
        event.respondWith(cacheFirst(event, req));
    }
});
