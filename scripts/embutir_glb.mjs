// Monta ../atlas-3d-neuroanatomia.html a partir das partes em ../src/
// (cabeca.html, estilo.css, corpo.html, js/*.js em ordem numérica, fim.html),
// confere a sintaxe do JavaScript e embute dados_brainder/marcos.json. O córtex (dados_brainder/cortex.glb) é carregado à parte pelo app.
// Uso: node scripts/embutir_glb.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const RAIZ = path.resolve(import.meta.dirname, '..');
const SRC = path.join(RAIZ, 'src');
const ler = f => fs.readFileSync(path.join(SRC, f), 'utf8').replace(/\r\n/g, '\n');
// 14-interface.js fecha o escopo principal do atlas: um arquivo 14-* que ordene depois dele ficaria fora do escopo e quebraria a carga
const lista = fs.readdirSync(path.join(SRC, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const depois = lista.filter(f => f > '14-interface.js' && f < '15');
if (depois.length) { console.error('erro: estes arquivos ordenam depois de 14-interface.js e ficariam fora do escopo principal:', depois.join(', ')); process.exit(1); }
// registro das estruturas do cerebelo (data/registro_cerebelo.json): embutido como constante antes dos módulos
const REG = JSON.parse(fs.readFileSync(path.join(RAIZ, 'data', 'registro_cerebelo.json'), 'utf8'));
const js = 'const REG_CEREBELO = ' + JSON.stringify(REG) + ';\n' + lista.map(f => ler('js/' + f)).join('');

// sintaxe: falha aqui, antes de gerar um atlas quebrado
const tmp = path.join(os.tmpdir(), 'mimir-chk.js');
fs.writeFileSync(tmp, js);
try { execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }); }
catch (e) { console.error(String(e.stderr || e.message)); process.exit(1); }

const modelo = ler('cabeca.html') + '<style>\n' + ler('estilo.css') + '</style>\n' + ler('corpo.html') + '<script>\n' + js + '</script>\n' + ler('fim.html');
const marcos = fs.readFileSync(path.join(RAIZ, 'dados_brainder', 'marcos.json'), 'utf8').replace(/</g, '\\u003c');
for (const m of ['/*@@MARCOS@@*/']) if (!modelo.includes(m)) throw new Error('marcador ausente no modelo: ' + m);
const html = modelo.replace('/*@@MARCOS@@*/', () => marcos);
const saida = path.join(RAIZ, 'atlas-3d-neuroanatomia.html');
fs.writeFileSync(saida, html);
// service worker: versão = impressão digital da página e dos arquivos do núcleo (muda a cada build que muda algo)
import('node:crypto').then(({ createHash }) => {
  const h = createHash('sha256').update(html);
  ['manifest.webmanifest', 'dados_brainder/cortex.glb'].forEach(f => { const a = path.join(RAIZ, f); if (fs.existsSync(a)) h.update(fs.readFileSync(a)); });
  const versao = h.digest('hex').slice(0, 12), sw = ler('sw.js');
  if (!sw.includes('/*@@VERSAO@@*/')) throw new Error('marcador ausente em src/sw.js');
  fs.writeFileSync(path.join(RAIZ, 'sw.js'), sw.replace('/*@@VERSAO@@*/', versao));
  // lista de tudo o que o app pode usar, usada pelo arquivo único (scripts/arquivo_unico.mjs)
  const todos = [], anda = d => fs.readdirSync(path.join(RAIZ, d), { withFileTypes: true }).forEach(e => { const r = d + '/' + e.name; if (e.isDirectory()) anda(r); else todos.push('./' + r); });
  anda('models'); todos.push('./dados_brainder/cortex.glb');
  const bytes = todos.reduce((s, f) => s + fs.statSync(path.join(RAIZ, f)).size, 0);
  fs.writeFileSync(path.join(RAIZ, 'offline.json'), JSON.stringify({ versao, bytes, arquivos: todos }));
  console.log('offline.json', todos.length, 'arquivos,', (bytes / 1048576).toFixed(1), 'MB');
  console.log('sw.js versão', versao);
});
console.log(saida, (html.length / 1048576).toFixed(2), 'MB');
