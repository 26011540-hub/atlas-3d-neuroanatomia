/* ===== Parte C, Etapa 6: qualidade visual do corte do tronco =====
   - Fundo do corte em quatro opções: Modelo, RM T1 (Lüsebrink, CC0), Histologia (BigBrain, CC BY-NC-SA; o botão só liga
     quando pilha.json tiver "fundo_bigbrain": true) e Esquema limpo (fundo neutro de livro: o tronco
     em bege com contorno escuro, os núcleos do MASSP em cor clara e os contornos do Mímir por cima, em linha contínua).
   - Janela da RM com predefinições ("Padrão", "Realçar substância branca", "Realçar núcleos", "Contraste alto") e
     ajuste manual de brilho e contraste. As predefinições se adaptam a cada corte: partem dos percentis do tecido. */
state.tc.fundoRm = 't1';
state.tc.janela = 'padrao';
state.tc.jb = 0; state.tc.jc = 1;
const TCV_JANELAS = [
  ['padrao', 'Padrão', 'A RM como foi gerada (0,5 a 99,8 % da intensidade do volume)'],
  ['branca', 'Realçar substância branca', 'Escurece os tons médios do tecido: fibras e tratos ficam mais claros que os núcleos. No tronco o T1 tem pouco contraste entre branca e cinzenta; a granulação é ruído da RM'],
  ['nucleos', 'Realçar núcleos', 'Abre a parte escura do tecido, onde ficam os núcleos (cinzenta), e satura a branca. Funciona melhor no mesencéfalo (rubro e substância negra)'],
  ['tecido', 'Contraste alto', 'Janela do tecido inteiro (5 a 95 %): mais contraste geral, líquor preto']
];
const TCV_BB = { ok: null };   // cortes do BigBrain disponíveis?
// o script do BigBrain grava "fundo_bigbrain": true em pilha.json quando gerar os cortes (sem pedir um arquivo que ainda não existe)
fetch('models/bolachas_tronco/pilha/pilha.json').then(r => r.json()).then(j => { TCV_BB.ok = !!j.fundo_bigbrain; }).catch(() => { TCV_BB.ok = false; });
// percentis do tecido (pixels acima do tom do líquor) na região central do corte
function tcvPercentis(D, n) {
  const h = new Uint32Array(256); let t = 0; const a = n * 0.3 | 0, b = n * 0.75 | 0;
  for (let y = a; y < b; y++) for (let x = a; x < n - a; x++) { const v = D[(y * n + x) * 4]; if (v > 48) { h[v]++; t++; } }
  const p = q => { let s = 0; for (let v = 0; v < 256; v++) { s += h[v]; if (s >= q * t) return v; } return 255; };
  return t ? { p5: p(0.05), p25: p(0.25), p50: p(0.5), p75: p(0.75), p95: p(0.95) } : { p5: 60, p25: 85, p50: 95, p75: 105, p95: 115 };
}
function tcvLUT(P) {
  const j = state.tc.janela; let lo = 0, hi = 255, ga = 1;
  if (j === 'branca') { lo = P.p5 - 6; hi = P.p95 + 12; ga = 1.5; }
  else if (j === 'nucleos') { lo = P.p5 - 20; hi = P.p75 + 12; ga = 1; }
  else if (j === 'tecido') { lo = P.p5 - 10; hi = P.p95 + 10; }
  const L = new Uint8ClampedArray(256), c = state.tc.jc, b = state.tc.jb;
  for (let v = 0; v < 256; v++) { const t = Math.min(1, Math.max(0, (v - lo) / Math.max(1, hi - lo))); L[v] = (Math.pow(t, ga) * 255 - 128) * c + 128 + b; }
  return L;
}
// suavização leve (binomial 1-4-6-4-1, sigma de 0,25 mm, seja o corte fixo de 0,1 mm ou a pilha de 0,125 mm): a janela estreita
// amplificaria o ruído do T1
function tcvSuave(D, n) {
  let a = new Float32Array(n * n), b = new Float32Array(n * n); for (let i = 0; i < n * n; i++) a[i] = D[i * 4];
  const K = [1, 4, 6, 4, 1], cl = v => v < 0 ? 0 : v >= n ? n - 1 : v;
  const passes = Math.max(2, Math.round(Math.pow(0.25 / (50 / n), 2)));   // sigma de 0,25 mm (cada passada soma variância 1 pixel²)
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let t = -2; t <= 2; t++) s += K[t + 2] * a[y * n + cl(x + t)]; b[y * n + x] = s / 16; }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let t = -2; t <= 2; t++) s += K[t + 2] * b[cl(y + t) * n + x]; a[y * n + x] = s / 16; }
  }
  return a;
}
// fundo "esquema limpo": papel, tronco em bege com contorno, núcleos do MASSP em cor clara
const TCV_PAPEL = [246, 242, 233], TCV_TECIDO = [236, 226, 206], TCV_LINHA = [92, 74, 58];
function tcvEsquema(D, n, lab) {
  const g = new Float32Array(n * n), m = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) g[i] = D[i * 4];
  const r = 3;   // média móvel 7 x 7 (separável): tira o ruído do T1 antes do limiar
  for (let y = 0; y < n; y++) { let s = 0; for (let x = -r; x <= r; x++) s += g[y * n + Math.min(n - 1, Math.max(0, x))]; for (let x = 0; x < n; x++) { m[y * n + x] = s / (2 * r + 1); s += g[y * n + Math.min(n - 1, x + r + 1)] - g[y * n + Math.max(0, x - r)]; } }
  for (let x = 0; x < n; x++) { let s = 0; for (let y = -r; y <= r; y++) s += m[Math.min(n - 1, Math.max(0, y)) * n + x]; for (let y = 0; y < n; y++) { g[y * n + x] = s / (2 * r + 1); s += m[Math.min(n - 1, y + r + 1) * n + x] - m[Math.max(0, y - r) * n + x]; } }
  const T0 = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) T0[i] = g[i] > 52 || TCE_RM_VENT[lab[i]] ? 1 : 0;
  const T = tcvPeca(T0, n);
  const out = new Uint8ClampedArray(n * n * 4), cor = new THREE.Color();
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, k = i * 4; let c = T[i] ? TCV_TECIDO : TCV_PAPEL;
    const borda = T[i] && (x === 0 || y === 0 || x === n - 1 || y === n - 1 || !T[i - 1] || !T[i + 1] || !T[i - n] || !T[i + n]);
    if (borda) c = TCV_LINHA;
    out[k] = c[0]; out[k + 1] = c[1]; out[k + 2] = c[2]; out[k + 3] = 255;
    const id = TC_RM_ID[lab[i]];
    if (!borda && T[i] && id && !TCE_RM_VENT[lab[i]] && META[id]) { cor.set(META[id].color); const a = 0.3; out[k] = out[k] * (1 - a) + cor.r * 255 * a; out[k + 1] = out[k + 1] * (1 - a) + cor.g * 255 * a; out[k + 2] = out[k + 2] * (1 - a) + cor.b * 255 * a; }
  }
  return out;
}
// a peça do tronco: erosão de 3 px, componente que contém o centro (ou o pixel de tecido mais perto dele),
// dilatação de volta (só dentro da máscara original) e preenchimento dos buracos internos
function tcvPeca(M, n) {
  const R = 3, ero = new Uint8Array(n * n);
  for (let y = R; y < n - R; y++) for (let x = R; x < n - R; x++) { let ok = 1; for (let dy = -R; dy <= R && ok; dy++) for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy <= R * R && !M[(y + dy) * n + x + dx]) { ok = 0; break; } ero[y * n + x] = ok; }
  const c = n / 2 | 0; let seed = -1, bd = 1e9; for (let y = c - 60; y <= c + 60; y++) for (let x = c - 60; x <= c + 60; x++) if (ero[y * n + x]) { const d = (x - c) ** 2 + (y - c) ** 2; if (d < bd) { bd = d; seed = y * n + x; } }
  const P = new Uint8Array(n * n); if (seed < 0) return M;
  const fila = [seed]; P[seed] = 1; while (fila.length) { const q = fila.pop(), x = q % n; [x > 0 ? q - 1 : -1, x < n - 1 ? q + 1 : -1, q - n, q + n].forEach(o => { if (o >= 0 && o < n * n && ero[o] && !P[o]) { P[o] = 1; fila.push(o); } }); }
  const out = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; if (!M[i]) continue; let ok = 0; for (let dy = -R; dy <= R && !ok; dy++) for (let dx = -R; dx <= R; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && xx >= 0 && yy < n && xx < n && dx * dx + dy * dy <= R * R && P[yy * n + xx]) { ok = 1; break; } } out[i] = ok; }
  const fora = new Uint8Array(n * n), f2 = []; for (let i = 0; i < n; i++) [i, (n - 1) * n + i, i * n, i * n + n - 1].forEach(q => { if (!out[q] && !fora[q]) { fora[q] = 1; f2.push(q); } });
  while (f2.length) { const q = f2.pop(), x = q % n; [x > 0 ? q - 1 : -1, x < n - 1 ? q + 1 : -1, q - n, q + n].forEach(o => { if (o >= 0 && o < n * n && !out[o] && !fora[o]) { fora[o] = 1; f2.push(o); } }); }
  for (let i = 0; i < n * n; i++) if (!fora[i]) out[i] = 1;
  return out;
}
// fundo histológico: o corte do BigBrain no mesmo plano (f_*_bb.webp, gerado por scripts/process/bigbrain_pilha.py)
const TCV_BBIMG = {};
function tcvArq(R) {
  if (R.arq) return R.arq;
  const p = TC_PARADAS.find(q => q.k === state.tc.nivel), f = p ? p.f : state.tc.f;
  return typeof tcPilhaItem === 'function' && f !== undefined ? tcPilhaItem(f).arq : null;
}
function tcvBigBrain(R) {
  const arq = tcvArq(R), n = R.n; if (!arq) return null;
  let E = TCV_BBIMG[arq];
  if (!E) { E = TCV_BBIMG[arq] = { im: new Image(), ok: false }; E.im.onload = () => { E.ok = true; tcvRedesenhar(); }; E.im.onerror = () => { E.erro = true; }; E.im.src = 'models/bolachas_tronco/pilha/' + arq + '_bb.webp'; }
  const cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d');
  if (E.ok) g.drawImage(E.im, 0, 0, n, n); else { g.fillStyle = '#d9d2c6'; g.fillRect(0, 0, n, n); }
  return cv;
}
// fundo processado (janela ou esquema), guardado por corte e por ajuste
const TCV_CACHE = new WeakMap();
function tcvFundo(R) {
  if (state.tc.fundoRm === 'bigbrain') return tcvBigBrain(R) || R.fundo;
  const modo = state.tc.fundoRm === 'esquema' ? 'esquema' : 'j:' + state.tc.janela + ':' + state.tc.jb + ':' + state.tc.jc;
  if (modo === 'j:padrao:0:1') return R.fundo;
  let C = TCV_CACHE.get(R); if (!C) { C = {}; TCV_CACHE.set(R, C); }
  if (C[modo]) return C[modo];
  const n = R.n, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'); g.drawImage(R.fundo, 0, 0, n, n);
  const im = g.getImageData(0, 0, n, n), D = im.data;
  if (modo === 'esquema') D.set(tcvEsquema(D, n, R.lab));
  else { const L = tcvLUT(C.P || (C.P = tcvPercentis(D, n))), S = state.tc.janela === 'padrao' ? null : tcvSuave(D, n); for (let k = 0, i = 0; k < D.length; k += 4, i++) { const v = L[S ? Math.round(S[i]) : D[k]]; D[k] = D[k + 1] = D[k + 2] = v; } }
  g.putImageData(im, 0, 0); Object.keys(C).filter(q => q !== 'P' && q !== 'esquema').length > 6 && Object.keys(C).forEach(q => { if (q !== 'P' && q !== 'esquema') delete C[q]; });
  return (C[modo] = cv);
}
const _rmDesV = tcRmDesenhar;
tcRmDesenhar = function (R, cv) {
  const f = tcvFundo(R); if (f === R.fundo) return _rmDesV(R, cv);
  _rmDesV(Object.assign({}, R, { fundo: f }), cv);
  if (state.tc.fundoRm === 'esquema') tcvLinhasEsquema(R, cv);
};
// no esquema, as bordas do MASSP ficam mais escuras e finas (linha de livro) e não pintam o miolo
function tcvLinhasEsquema(R, cv) {
  const n = R.n, L = R.lab, g = cv.getContext('2d'), im = g.getImageData(0, 0, n, n), D = im.data, cor = new THREE.Color();
  for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
    const i = y * n + x, v = L[i], id = TC_RM_ID[v];
    if (TCE_RM_VENT[v]) { const k = i * 4, b = !TCE_RM_VENT[L[i - 1]] || !TCE_RM_VENT[L[i + 1]] || !TCE_RM_VENT[L[i - n]] || !TCE_RM_VENT[L[i + n]]; D[k] = b ? 58 : 196; D[k + 1] = b ? 110 : 226; D[k + 2] = b ? 146 : 240; continue; }
    if (!id) continue;
    if (L[i - 1] === v && L[i + 1] === v && L[i - n] === v && L[i + n] === v) continue;
    if (id === state.sel) continue;
    cor.set(META[id] ? META[id].color : '#555'); cor.multiplyScalar(0.62); const k = i * 4;
    D[k] = cor.r * 255; D[k + 1] = cor.g * 255; D[k + 2] = cor.b * 255;
  }
  g.putImageData(im, 0, 0);
}
function tcvRedesenhar() {
  const el = document.getElementById('tc2d'), cv = el && el.querySelector('.tcrm canvas');
  if (cv && cv._R) tcRmDesenhar(cv._R, cv); else tcRender2D();
}
// ---- controles: botões de fundo e linha de janela
const _r2dV = tcRender2D;
tcRender2D = function () {
  _r2dV();
  const el = document.getElementById('tc2d'); if (!el) return; const seg = el.querySelector('.tcfundo'); if (!seg) return;
  if (!seg.querySelector('[data-tcv]')) {
    const rmB = seg.querySelector('[data-tcf="rm"]'); rmB.textContent = 'RM T1';
    rmB.addEventListener('click', () => { state.tc.fundoRm = 't1'; }, true);
    const mk = (k, txt, tit) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.tcv = k; b.textContent = txt; b.title = tit; seg.appendChild(b);
      b.addEventListener('click', ev => { ev.stopPropagation(); if (b.disabled) return; state.tc.fundo = 'rm'; state.tc.fundoRm = k; tcRender2D(); tcvRedesenhar(); }); return b; };
    mk('bigbrain', 'Histologia', 'Aspecto histológico do BigBrain (Amunts et al. 2013, CC BY-NC-SA 4.0)');
    mk('esquema', 'Esquema', 'Esquema limpo, estilo livro: só os contornos coloridos sobre fundo neutro');
    seg.addEventListener('click', ev => { const b = ev.target.closest('[data-tcf="modelo"]'); if (b) state.tc.fundoRm = 't1'; }, true);
    const jl = document.createElement('div'); jl.className = 'tcjanela';
    jl.innerHTML = '<label>Janela <select data-tcj="pre">' + TCV_JANELAS.map(([k, t, d]) => '<option value="' + k + '" title="' + esc(d) + '">' + esc(t) + '</option>').join('') + '</select></label>' +
      '<label title="Brilho">☀ <input type="range" min="-60" max="60" step="2" value="0" data-tcj="b"></label>' +
      '<label title="Contraste">◐ <input type="range" min="0.5" max="2.5" step="0.05" value="1" data-tcj="c"></label>' +
      '<button type="button" data-tcj="zero" title="Volta à janela padrão">Zerar</button>';
    seg.after(jl);
    const pre = jl.querySelector('[data-tcj="pre"]'), rb = jl.querySelector('[data-tcj="b"]'), rc = jl.querySelector('[data-tcj="c"]');
    pre.addEventListener('change', () => { state.tc.janela = pre.value; tcvRedesenhar(); });
    let pend = 0; const ao = () => { state.tc.jb = +rb.value; state.tc.jc = +rc.value; if (!pend) pend = requestAnimationFrame(() => { pend = 0; tcvRedesenhar(); }); };
    rb.addEventListener('input', ao); rc.addEventListener('input', ao);
    jl.querySelector('[data-tcj="zero"]').addEventListener('click', () => { state.tc.janela = 'padrao'; state.tc.jb = 0; state.tc.jc = 1; pre.value = 'padrao'; rb.value = 0; rc.value = 1; tcvRedesenhar(); });
    ['pointerdown', 'click', 'wheel', 'keydown'].forEach(t => jl.addEventListener(t, ev => ev.stopPropagation()));
  }
  const rm = state.tc.fundo === 'rm' && !seg.hidden, fr = state.tc.fundoRm;
  seg.querySelector('[data-tcf="modelo"]').setAttribute('aria-pressed', rm ? 'false' : 'true');
  seg.querySelector('[data-tcf="rm"]').setAttribute('aria-pressed', rm && fr === 't1' ? 'true' : 'false');
  seg.querySelectorAll('[data-tcv]').forEach(b => b.setAttribute('aria-pressed', rm && fr === b.dataset.tcv ? 'true' : 'false'));
  const bb = seg.querySelector('[data-tcv="bigbrain"]'); bb.disabled = !TCV_BB.ok;
  bb.title = TCV_BB.ok ? 'Aspecto histológico do BigBrain (Amunts et al. 2013, CC BY-NC-SA 4.0)' : 'Histologia do BigBrain: os cortes ainda não foram gerados (o download do BigBrain espera autorização)';
  const jl = el.querySelector('.tcjanela'); jl.hidden = !(rm && fr === 't1');
  if (rm && fr === 'bigbrain') { const s = el.querySelector('.tcs'); if (s) s.textContent = 'Histologia: BigBrain (Amunts et al. 2013, BigBrain Release 2015, CC BY-NC-SA 4.0), coloração de corpos celulares a 200 µm no MNI2009b simétrico, cortado no mesmo plano da RM. É outro cérebro: os contornos do MASSP e do Mímir ficam aproximados. Dorsal em cima; a direita do paciente fica à esquerda.'; }
  if (rm && fr === 'esquema') { const s = el.querySelector('.tcs'); if (s) s.textContent = 'Esquema limpo: o tronco recortado da RM (Lüsebrink et al. 2021, CC0), núcleos do MASSP 2.0 (CC BY 4.0) e, nas paradas, os contornos do Mímir (autoria própria e AAN v2.0, CC0). Dorsal em cima; a direita do paciente fica à esquerda.'; }
};
// troca de seleção: o esquema também precisa redesenhar (o fundo do esquema fica em cache, só as linhas mudam)
if (/debug/.test(location.hash)) window.tcvDebug = { tcvFundo, tcvPercentis, tcvLUT, TCV_BB };
