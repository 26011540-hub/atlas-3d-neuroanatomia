/* ===== SERVICE WORKER DO MÍMIR (interface, etapa 2: aplicativo) =====
   Gerado por scripts/embutir_glb.mjs (a versão abaixo muda a cada build). Não editar o sw.js da raiz: editar src/sw.js.
   - Página (HTML): rede primeiro, para pegar a versão nova; sem internet, a guardada.
   - Núcleo (córtex, bibliotecas, ícones, modelos da abertura): guardado na instalação; o app abre sem internet.
   - Demais modelos (models/, dados_brainder/): guardados na primeira vez que são usados e atualizados em segundo plano.
   - three.js e fontes (CDN): guardados na primeira visita, cópia local daí em diante. */
const VERSAO = '/*@@VERSAO@@*/';
const NUCLEO = 'mimir-nucleo-' + VERSAO, MODELOS = 'mimir-modelos', EXTERNOS = 'mimir-externos';
const LISTA_NUCLEO = [
  './', './atlas-3d-neuroanatomia.html', './index.html', './manifest.webmanifest',
  './icones/mimir.svg', './icones/mimir-180.png', './icones/mimir-192.png', './icones/mimir-512.png',
  './dados_brainder/cortex.glb',
  './models/cerebelo_suit_nucleos.glb', './models/cerebelo_sereno_leve.glb', './models/cerebelo_sereno_estudo.glb',
  './models/topbrain_vasos.glb', './models/topbrain_vasos.json',
  './models/bolachas_tronco/bolachas_tronco.json', './models/bolachas_tronco/pilha/pilha.json'
];
const LISTA_EXTERNOS = [
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js',
  'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/meshopt_decoder.js'
];
self.addEventListener('install', ev => {
  ev.waitUntil(Promise.all([
    caches.open(NUCLEO).then(c => c.addAll(LISTA_NUCLEO)),
    caches.open(EXTERNOS).then(c => Promise.all(LISTA_EXTERNOS.map(u => fetch(u, { mode: 'no-cors' }).then(r => c.put(u, r)).catch(() => {}))))
  ]).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mimir-nucleo-') && k !== NUCLEO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// guarda a resposta (só as boas ou as opacas de outro site) e devolve
const guarda = (cache, req, r) => { if (r && (r.ok || r.type === 'opaque')) caches.open(cache).then(c => c.put(req, r.clone())); return r; };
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
// a página pode pedir para guardar tudo para estudar sem internet (etapa de interface)
self.addEventListener('message', ev => {
  if (!ev.data || ev.data.tipo !== 'guardar' || !Array.isArray(ev.data.urls)) return;
  ev.waitUntil(caches.open(MODELOS).then(c => Promise.all(ev.data.urls.map(u => c.match(u).then(h => h || c.add(u).catch(() => {}))))).then(() => ev.source && ev.source.postMessage({ tipo: 'guardado', n: ev.data.urls.length })));
});
