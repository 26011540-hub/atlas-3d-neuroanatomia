// Gera dist/mimir-arquivo-unico.html: o Mímir inteiro num HTML só, que abre com duplo clique, sem servidor e sem internet.
// Embute: three.js r128, GLTFLoader e meshopt_decoder (vendor/, MIT), o córtex (dados_brainder/cortex.glb) e todos os
// arquivos de models/ (os mesmos de offline.json), em base64. Um adaptador no início da página serve cada arquivo pedido
// pelo app (fetch, carregador de modelos e imagens) a partir da cópia embutida.
// Rodar depois de scripts/embutir_glb.mjs:  node scripts/arquivo_unico.mjs
// O resultado (~26 MB) fica em dist/, fora do git: é para distribuir à parte (por exemplo, como anexo de uma release).
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..');
const ler = f => fs.readFileSync(path.join(RAIZ, f));
let html = ler('atlas-3d-neuroanatomia.html').toString('utf8');

// 1. bibliotecas: troca as tags de CDN pelo código local
const LIBS = [
  ['vendor/three.min.js', 'vendor/three.min.js'],
  ['vendor/GLTFLoader.js', 'vendor/GLTFLoader.js'],
  ['vendor/meshopt_decoder.js', 'vendor/meshopt_decoder.js']
];
for (const [url, arq] of LIBS) {
  const tag = '<script src="' + url + '"></script>';
  if (!html.includes(tag)) throw new Error('tag ausente: ' + url);
  html = html.replace(tag, () => '<script>/* ' + arq + ' (MIT) */\n' + ler(arq).toString('utf8').replace(/<\/script/gi, '<\\/script') + '\n</script>');
}

// 1a. letras (vendor/fontes/, OFL): o @font-face aponta para o arquivo; no arquivo único viram data URI
for (const arq of ['bricolage-grotesque.woff2', 'source-sans-3.woff2', 'source-sans-3-italico.woff2']) {
  const u = 'url("vendor/fontes/' + arq + '")';
  if (!html.includes(u)) throw new Error('letra ausente: ' + arq);
  html = html.split(u).join('url("data:font/woff2;base64,' + ler('vendor/fontes/' + arq).toString('base64') + '")');
}

// 1b. ícones referidos direto no HTML (<img>, <link>): o navegador os busca antes do adaptador, então viram data URI
for (const [arq, tipo] of [...['destaque', 'explorar', 'cortes', 'tronco', 'medula', 'cerebelo', 'maos'].map(n => ['icones/capa/' + n + '.webp', 'image/webp']), ['icones/mimir.svg', 'image/svg+xml'], ['icones/mimir-192.png', 'image/png'], ['icones/mimir-180.png', 'image/png']]) {
  html = html.split('"' + arq + '"').join('"data:' + tipo + ';base64,' + ler(arq).toString('base64') + '"');
}

// 2. arquivos: córtex e tudo de models/
const lista = JSON.parse(ler('offline.json').toString('utf8')).arquivos.map(f => f.replace(/^\.\//, '')).concat(['icones/mimir.svg']);
const mapa = {}; let bytes = 0;
for (const f of lista) { const b = ler(f); bytes += b.length; mapa[f] = b.toString('base64'); }

// 3. adaptador: precisa vir depois do GLTFLoader e antes do código do app
const adaptador = `<script>
/* ===== ARQUIVO ÚNICO: os arquivos do app vêm daqui, não da rede ===== */
(function () {
  const ARQ = window.MIMIR_ARQ, TIPO = { glb: 'model/gltf-binary', json: 'application/json', bin: 'application/octet-stream', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml' };
  const base = location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '');
  const chave = u => { try { const a = new URL(u, location.href).href.replace(/[#?].*$/, ''); return a.startsWith(base) ? decodeURIComponent(a.slice(base.length)) : null; } catch (e) { return null; } };
  const cache = {};
  const bytesDe = k => { if (!cache[k]) { const s = atob(ARQ[k]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); cache[k] = u; } return cache[k]; };
  const tipo = k => TIPO[k.split('.').pop()] || 'application/octet-stream';
  window.MIMIR_ARQUIVO_UNICO = true;
  const _fetch = window.fetch.bind(window);
  window.fetch = function (u, o) { const k = chave(typeof u === 'string' ? u : u.url); if (k && ARQ[k]) { const b = bytesDe(k); return Promise.resolve(new Response(b, { status: 200, headers: { 'content-type': tipo(k), 'content-length': String(b.length) } })); } return _fetch(u, o); };
  const _load = THREE.GLTFLoader.prototype.load;
  THREE.GLTFLoader.prototype.load = function (u, ok, prog, falha) { const k = chave(u); if (k && ARQ[k]) { const b = bytesDe(k); try { this.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '', ok, falha); } catch (e) { if (falha) falha(e); } return; } return _load.call(this, u, ok, prog, falha); };
  const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'), urls = {};
  Object.defineProperty(HTMLImageElement.prototype, 'src', { get: function () { return d.get.call(this); }, set: function (v) { const k = chave(v); if (k && ARQ[k]) { if (!urls[k]) urls[k] = URL.createObjectURL(new Blob([bytesDe(k)], { type: tipo(k) })); v = urls[k]; } d.set.call(this, v); }, configurable: true });
})();
</script>`;
const dados = '<script>window.MIMIR_ARQ = ' + JSON.stringify(mapa) + ';</script>';
const marca = '<script>/* vendor/meshopt_decoder.js (MIT) */';
const i = html.indexOf(marca), fim = html.indexOf('</script>', i) + '</script>'.length;
html = html.slice(0, fim) + '\n' + dados + '\n' + adaptador + html.slice(fim);

// 4. no arquivo único não há service worker nem manifesto (não se aplicam a file://)
html = html.replace('<link rel="manifest" href="manifest.webmanifest">', '');
const SW = "if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol))";
if (!html.includes(SW)) throw new Error('registro do service worker não encontrado');
html = html.replace(SW, 'if (false)');
// sem o botão "Instalar o app": o arquivo único já é a cópia completa
html = html.replace('</head>', '<style>#instalarApp,#instalarDica{display:none!important}</style>\n</head>');

fs.mkdirSync(path.join(RAIZ, 'dist'), { recursive: true });
const saida = path.join(RAIZ, 'dist', 'mimir-arquivo-unico.html');
fs.writeFileSync(saida, html);
console.log(saida, (html.length / 1048576).toFixed(1), 'MB;', lista.length, 'arquivos embutidos (' + (bytes / 1048576).toFixed(1) + ' MB)');
