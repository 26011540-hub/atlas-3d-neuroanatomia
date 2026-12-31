// Gera as imagens da capa (icones/capa/*.webp) fotografando o próprio atlas, sem a interface por cima.
// Uso: node scripts/gerar_capa.mjs [nome,nome]   (requer o servidor do atlas em http://localhost:8765)
// As imagens derivam dos modelos e seguem as licenças deles (data/sources.yaml).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { RAIZ, BASE, espera, abrirNavegador } from './navegador_cdp.mjs';

const PY = path.join(process.env.LOCALAPPDATA || '', 'Programs/Python/Python312/python.exe');
const SAI = path.join(RAIZ, 'icones/capa');
// só o painel lateral sai, para o palco ocupar a janela; a foto é o próprio quadro do 3D (sem botões nem rótulos por cima).
// Na medula, que é desenho 2D, a foto é o recorte do desenho, sem os rótulos.
const SEM_UI = `.side { display: none !important; } .app { grid-template-columns: 1fr !important; } #med .medrot, #med .medsvg .nomes, #med .medsvg .ori, #med .medsvg .esc { display: none !important; }`;
const IMAGENS = {
  destaque: { w: 1200, h: 800, porta: 'explorar', passos: `clica('[data-view="lateral"]'); await w(1500); A.camGoal.dist *= .86;` },
  explorar: { w: 640, h: 480, porta: 'explorar', passos: `clica('[data-view="lateral"]'); await w(1500); A.camGoal.dist *= .9;` },
  cortes: { w: 640, h: 480, porta: 'cortes', passos: `await w(1500);` },   // vista padrão (corte 3); clicar a face já ligada apaga o corte
  tronco: { w: 640, h: 480, porta: 'tronco', passos: `clica('[data-tiv="ventral"]'); await w(800); clica('[data-nm="curto"]'); await w(1500);` },
  medula: { w: 640, h: 480, porta: 'medula', passos: `await w(1500);` },
  cerebelo: { w: 640, h: 480, porta: 'cerebelo', passos: `clica('[data-cbv="dorsal"]'); await w(800); clica('[data-cbrot="nenhum"]'); await w(1500);` }
};

const so = process.argv[2] ? process.argv[2].split(',') : Object.keys(IMAGENS);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mimir-capa-'));
fs.mkdirSync(SAI, { recursive: true });
const p = await abrirNavegador();
try {
  for (const nome of so) {
    const q = IMAGENS[nome];
    const lw = 1500, lh = Math.round(lw * q.h / q.w);   // janela com a proporção da imagem: o palco ocupa tudo
    await p.abrir({ url: BASE + '?lang=pt#debug', largura: lw, altura: lh });
    await p.js(`const w = t => new Promise(r => setTimeout(r, t)), A = atlasDebug, clica = s => { const b = document.querySelector(s); if (b) b.click(); };
      document.querySelector('[data-porta="${q.porta}"]').click(); await w(${q.porta === 'cerebelo' || q.porta === 'cortes' ? 9000 : 3500});
      document.querySelectorAll('.tour button').forEach(b => /Pular/.test(b.textContent) && b.click());
      const st = document.createElement('style'); st.textContent = ${JSON.stringify(SEM_UI)}; document.head.appendChild(st); dispatchEvent(new Event('resize')); await w(800);
      ${q.passos} await w(2500);`);
    const fontes = await p.js(`const f = document.querySelector('.fontesbar .fl'); return f ? f.textContent.replace(/\\s+/g, ' ').trim() : '';`);
    let png;
    if (nome === 'medula') {
      const r = await p.js(`const r = document.querySelector('#med .medimg').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height };`);
      png = await p.foto(nome, tmp, r);
    } else {
      const d = await p.js(`const A = atlasDebug; A.renderer.render(A.scene, A.camera); return A.renderer.domElement.toDataURL('image/png');`);
      png = path.join(tmp, nome + '.png'); fs.writeFileSync(png, Buffer.from(d.split(',')[1], 'base64'));
    }
    if (process.env.CAPA_DBG) fs.copyFileSync(png, path.join(process.env.CAPA_DBG, nome + '_cru.png'));
    const out = path.join(SAI, nome + '.webp');
    const py = spawnSync(PY, ['-I', '-c', `import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); im = Image.alpha_composite(Image.new('RGBA', im.size, (15, 23, 29, 255)), im).convert('RGB'); W, H = int(sys.argv[3]), int(sys.argv[4]); w, h = im.size; a = W / H
if w / h > a: nw = int(h * a); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
else: nh = int(w / a); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
im.resize((W, H), Image.LANCZOS).save(sys.argv[2], 'WEBP', quality=80, method=6)`, png, out, String(q.w), String(q.h)], { encoding: 'utf8' });
    if (py.status !== 0) throw new Error(py.stderr);
    console.log(nome, Math.round(fs.statSync(out).size / 1024) + ' KB | fontes na tela: ' + fontes);
  }
} finally { await p.fechar(); }
