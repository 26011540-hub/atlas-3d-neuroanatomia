// Servidor estatico minimo para abrir o atlas em http://localhost:8765/
// (faz o papel de "python -m http.server", que nao esta instalado nesta maquina).
// Uso: node servidor.mjs [porta]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..');
const PORTA = +(process.argv[2] || process.env.PORT || 8765);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.webp': 'image/webp', '.css': 'text/css', '.bin': 'application/octet-stream' };

http.createServer((req, res) => {
  // só para desenvolvimento: grava os ícones PNG gerados no navegador a partir de icones/mimir.svg (nada mais pode ser gravado)
  if (req.method === 'POST' && req.url.startsWith('/__icone/')) {
    const nome = req.url.slice(9).split('?')[0];
    if (!/^mimir-(180|192|512|maskable-512)\.png$/.test(nome)) { res.writeHead(400); res.end('nome invalido'); return; }
    const partes = []; req.on('data', c => partes.push(c)); req.on('end', () => { fs.writeFileSync(path.join(RAIZ, 'icones', nome), Buffer.concat(partes)); res.writeHead(200); res.end('ok'); });
    return;
  }
  // só para desenvolvimento: faces dos cortes coronais calculadas no navegador (bolDbg.bolExportar)
  if (req.method === 'POST' && /^\/__cortes\/cortes_coronais\.(json|bin)$/.test(req.url)) {
    const partes = []; req.on('data', c => partes.push(c)); req.on('end', () => { fs.writeFileSync(path.join(RAIZ, 'models', req.url.slice(10)), Buffer.concat(partes)); res.writeHead(200); res.end('ok'); });
    return;
  }
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/atlas-3d-neuroanatomia.html';
  const arq = path.join(RAIZ, path.normalize(p));
  if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); res.end('nao encontrado'); return; }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(arq).pipe(res);
}).listen(PORTA, '127.0.0.1', () => console.log('Atlas em http://localhost:' + PORTA + '/'));
