// Funciona sem internet: guarda o app inteiro na primeira visita. A versão muda sozinha com ferramentas/versao.mjs.
const VERSAO = '241f0aaa12';
const TUDO = ['./', 'estilo.css', 'apoio.css', 'jogos.css', 'apoio.mjs', 'mata.mjs', 'apoio-pix.mjs', 'jogos.mjs', 'jogos-base.mjs', 'jogos-novos.mjs', 'pix-folego.png', 'antigos.mjs', 'app.mjs', 'conteudo.mjs', 'caminho.mjs', 'icones.mjs', 'estado.mjs', 'cena.mjs', 'voo.mjs', 'condutor.mjs', 'som.mjs', 'vozes.mjs', 'galhos.mjs', 'manifest.webmanifest', 'icone.svg', 'icone-180.png', 'icone-192.png', 'icone-512.png', 'fontes/news-normal.woff2', 'fontes/manrope.woff2'];
addEventListener('install', a => a.waitUntil(caches.open('folego-' + VERSAO).then(c => c.addAll(TUDO.map(u => new Request(u, { cache: 'reload' }))).then(() => Promise.race([vozNova(c), new Promise(r => setTimeout(r, 20000))]).catch(() => { })))));
/** Quem já tem a voz guardada recebe a nova junto com a atualização: a próxima abertura pode ser sem internet. */
async function vozNova(c) { const v = await caches.open('folego-voz'), n = /voz-[0-9a-f]+\.bin/.exec(await (await c.match('vozes.mjs')).text())?.[0]; if (!n || !(await v.keys()).length || await v.match(n)) return; const r = await fetch(n); if (r.ok) await v.put(n, r); }
addEventListener('activate', a => a.waitUntil((async () => { const v = (await caches.keys()).filter(x => x.startsWith('folego-') && x !== 'folego-voz' && x !== 'folego-' + VERSAO); await Promise.all(v.map(x => caches.delete(x))); await clients.claim();  })()));
// O navegador ativa a atualização após a última aba fechar. Uma sessão nunca é recarregada à força.
addEventListener('fetch', a => { const u = new URL(a.request.url); if (a.request.method !== 'GET' || u.origin !== location.origin) return; a.respondWith(caches.open('folego-' + VERSAO).then(async c => (await c.match(a.request, { ignoreSearch: true })) ?? (a.request.mode === 'navigate' ? await c.match('./') : null) ?? fetch(a.request))); });

