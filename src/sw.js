/* ===== SERVICE WORKER DO MÍMIR (interface, etapa 2: aplicativo) =====
   Gerado por scripts/embutir_glb.mjs (a versão abaixo muda a cada build). Não editar o sw.js da raiz: editar src/sw.js.
   - Página (HTML): rede primeiro, para pegar a versão nova; sem internet, a guardada.
   - Núcleo (córtex, bibliotecas, ícones, modelos da abertura): guardado na instalação; o app abre sem internet.
   - Demais modelos (models/, dados_brainder/): guardados na primeira vez que são usados e atualizados em segundo plano.
   - Bibliotecas (vendor/) e letras (vendor/fontes/) são locais e entram no núcleo; nada vem de CDN. */
const VERSAO = '/*@@VERSAO@@*/';
const NUCLEO = 'mimir-nucleo-' + VERSAO, MODELOS = 'mimir-modelos', EXTERNOS = 'mimir-externos';
const LISTA_NUCLEO = [
  './', './atlas-3d-neuroanatomia.html', './index.html', './manifest.webmanifest',
  './icones/mimir.svg', './icones/mimir-180.png', './icones/mimir-192.png', './icones/mimir-512.png',
  './dados_brainder/cortex.glb', './vendor/three.min.js', './vendor/GLTFLoader.js', './vendor/meshopt_decoder.js', './vendor/fontes/bricolage-grotesque.woff2', './vendor/fontes/source-sans-3.woff2', './vendor/fontes/source-sans-3-italico.woff2', './icones/capa/destaque.webp', './icones/capa/explorar.webp', './icones/capa/cortes.webp', './icones/capa/tronco.webp', './icones/capa/medula.webp', './icones/capa/cerebelo.webp',
  './models/cerebelo_suit_nucleos.glb', './models/cerebelo_sereno_medio.glb', './models/cerebelo_sereno_medio.ao.bin', './models/cerebelo_sereno_toque.ao.bin', './models/cerebelo_sereno_estudo.ao.bin', './models/cerebelo_sereno_toque.glb', './models/cortes_coronais.bin', './models/cortes_coronais.json', './models/cerebelo_sereno_estudo.glb',
  './models/topbrain_vasos.glb', './models/topbrain_vasos.json',
  './models/bolachas_tronco/bolachas_tronco.json', './models/bolachas_tronco/pilha/pilha.json'
];
self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(NUCLEO).then(c => c.addAll(LISTA_NUCLEO)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mimir-nucleo-') && k !== NUCLEO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// guarda a resposta (só as boas ou as opacas de outro site) e devolve
const guarda = (cache, req, r) => { if (r && (r.ok || r.type === 'opaque')) { const copia = r.clone(); caches.open(cache).then(c => c.put(req, copia)).catch(() => {}); } return r; };
self.addEventListener('fetch', ev => {
  const req = ev.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) {   // CDN e fontes: cópia local primeiro
    ev.respondWith(caches.match(req).then(c => c || fetch(req).then(r => guarda(EXTERNOS, req, r))));
    return;
  }
  if (req.mode === 'navigate' || /\.html$/.test(url.pathname) || url.pathname.endsWith('/')) {   // página: rede primeiro
    ev.respondWith(fetch(req).then(r => guarda(NUCLEO, req, r)).catch(() => caches.match(req, { ignoreSearch: true }).then(c => c || caches.match('./atlas-3d-neuroanatomia.html'))));
    return;
  }
  // arquivos do app: cópia guardada na hora e atualização em segundo plano
  ev.respondWith(caches.match(req, { ignoreSearch: true }).then(c => {
    const rede = fetch(req).then(r => guarda(/\/(models|dados_brainder)\//.test(url.pathname) ? MODELOS : NUCLEO, req, r)).catch(() => c);
    return c || rede;
  }));
});
