// Funciona sem internet: guarda o app inteiro na primeira visita. A versão muda sozinha com ferramentas/versao.mjs.
const VERSAO = 'da0634617b';
const TUDO = ['./', 'estilo.css', 'antigos.mjs', 'app.mjs', 'conteudo.mjs', 'caminho.mjs', 'icones.mjs', 'estado.mjs', 'cena.mjs', 'voo.mjs', 'condutor.mjs', 'som.mjs', 'galhos.mjs', 'manifest.webmanifest', 'icone.svg', 'icone-180.png', 'icone-192.png', 'icone-512.png', 'fontes/news-normal.woff2', 'fontes/manrope.woff2'];
addEventListener('install', a => a.waitUntil(caches.open('folego-' + VERSAO).then(c => c.addAll(TUDO.map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', a => a.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('folego-') && x !== 'folego-' + VERSAO).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', a => { const u = new URL(a.request.url); if (a.request.method !== 'GET' || u.origin !== location.origin) return; a.respondWith(caches.open('folego-' + VERSAO).then(async c => (await c.match(a.request, { ignoreSearch: true })) ?? (a.request.mode === 'navigate' ? await c.match('./') : null) ?? fetch(a.request))); });
