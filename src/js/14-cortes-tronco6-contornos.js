/* ===== CONTORNOS PRÓPRIOS DOS NÚCLEOS E TRATOS DO TRONCO (Parte C, Etapa 5: camada "Mímir, autoria própria") =====
   Editor de contornos sobre a RM (pilha do Lüsebrink, 0,125 mm por pixel), nas 10 paradas do tronco.
   - Proposta inicial: as malhas do modelo (núcleos dos nervos cranianos, olivar, grácil, cuneiforme, locus ceruleus,
     tratos) cortadas no plano da RM de cada parada. O plano vem do registro MNI -> Mímir (erro de 2 a 5 mm), então a
     proposta tem confiança "baixa" e precisa ser ajustada à RM. Estruturas que o MASSP já contorna (rubro, negra,
     colículos, cinzenta periaquedutal, área tegmentar ventral, pedunculopontino, rafe, IV ventrículo) não entram.
   - Cada contorno guarda fonte_de_referencia, nível, confiança e revisado_por_gustavo (false até a aprovação).
   - Edição: arrastar pontos, inserir ponto (duplo clique na borda), apagar ponto (clique direito), novo contorno,
     apagar contorno; salvar JSON (todos os níveis) e SVG (do nível); abrir JSON; imagem de fundo para decalcar
     (foto ou digitalização de desenho à mão), com vetorização simples (limiar + contorno + simplificação).
   - Referências abertas para conferir: Coulombe et al. 2021 (CC BY 4.0), Agostinelli et al. 2023 (CC BY 4.0), Harvard AAN
     v2.0 (Dryad). O Brainstem Navigator só pode ser consultado em particular: nada dele entra aqui. */
const TCC = { on: false, dados: null, sel: null, novo: null, img: null, imgOp: 0.5, arr: null, chave: 'mimir_contornos_tronco_v1' };
const TCC_IDS = () => Object.keys(META).filter(id => (/^nu/.test(id) && META[id].grp === 'nc') || ['nuoliva', 'nugrac', 'nucun', 'locus', 'nupont', 'v_lm', 'v_cs', 'v_cn', 'v_st', 'v_aud', 'pcs', 'pcm', 'pci', 'piramide', 'pedunc', 'ctrap', 'flm', 'fgrac', 'fcun'].indexOf(id) >= 0);
// ---- planos da RM em coordenadas do Mímir: centro interpolado em f entre os 8 níveis do bolachas_tronco.json
const TCC_FN = { colsup: 0.5, colinf: 2.6, ponte_alta: 5.5, ponte_media: 13, ponte_baixa: 20.5, bulbo_oliva: 25, dec_lemnisco: 28, dec_piramide: 30.5 };
let TCC_RM = null;
fetch('models/bolachas_tronco/bolachas_tronco.json').then(r => r.json()).then(j => { TCC_RM = { u: j.niveis[0].u_mimir, v: j.niveis[0].v_mimir, pts: j.niveis.map(n => [TCC_FN[n.id], n.centro_mimir]).sort((a, b) => a[0] - b[0]) }; }).catch(() => {});
function tccPlano(f) {
  const P = TCC_RM.pts; let i = 0; while (i < P.length - 2 && f > P[i + 1][0]) i++;
  const t = (f - P[i][0]) / (P[i + 1][0] - P[i][0]), c = P[i][1].map((x, k) => x + (P[i + 1][1][k] - x) * t);
  const u = new THREE.Vector3(...TCC_RM.u), v = new THREE.Vector3(...TCC_RM.v), n = u.clone().cross(v).normalize();
  return { c: new THREE.Vector3(...c), u, v, n, px: 0.125, N: 400 };   // u e v: cm do Mímir por mm da RM
}
// ponto do Mímir -> pixel da fatia (coluna, linha); linha 0 = dorsal
function tccPx(P, p) { const d = p.clone().sub(P.c), a = d.dot(P.u) / P.u.lengthSq(), b = d.dot(P.v) / P.v.lengthSq(), c0 = (P.N - 1) / 2; return [c0 + a / P.px, c0 - b / P.px]; }
// ---- proposta: interseção das malhas com o plano, em contornos fechados, simplificados
// contorno fechado: divide no ponto mais distante do primeiro e simplifica as duas metades
function tccSimplificaF(pts, tol) { if (pts.length < 5) return pts; let im = 0, dm = -1; pts.forEach((q, i) => { const d = Math.hypot(q[0] - pts[0][0], q[1] - pts[0][1]); if (d > dm) { dm = d; im = i; } }); const a = tccSimplifica(pts.slice(0, im + 1), tol), b = tccSimplifica(pts.slice(im).concat([pts[0]]), tol); return a.slice(0, -1).concat(b.slice(0, -1)); }
function tccSimplifica(pts, tol) {   // Ramer-Douglas-Peucker
  if (pts.length < 4) return pts; const d = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return Math.abs(dx * (a[1] - p[1]) - dy * (a[0] - p[0])) / L; };
  let im = 0, dm = 0; for (let i = 1; i < pts.length - 1; i++) { const x = d(pts[i], pts[0], pts[pts.length - 1]); if (x > dm) { dm = x; im = i; } }
  if (dm <= tol) return [pts[0], pts[pts.length - 1]];
  const a = tccSimplifica(pts.slice(0, im + 1), tol), b = tccSimplifica(pts.slice(im), tol); return a.slice(0, -1).concat(b);
}
// contorno de uma mancha num raster (rastreamento da borda de Moore), em coordenadas do raster
function tccBorda(M, NX, NY, ini) {
  const dx = [1, 1, 0, -1, -1, -1, 0, 1], dy = [0, 1, 1, 1, 0, -1, -1, -1], em = (x, y) => x >= 0 && y >= 0 && x < NX && y < NY && M[y * NX + x];
  let x = ini % NX, y = (ini / NX) | 0, d = 7; const pts = [[x, y]], x0 = x, y0 = y;
  for (let it = 0; it < 20000; it++) { let ok = false; for (let k = 0; k < 8; k++) { const dd = (d + 6 + k) % 8, nx = x + dx[dd], ny = y + dy[dd]; if (em(nx, ny)) { x = nx; y = ny; d = dd; ok = true; break; } } if (!ok || (x === x0 && y === y0)) break; pts.push([x, y]); }
  return pts;
}
// proposta de um nível: o corte do modelo na própria parada, levado à fatia da RM pela linha média e pela face ventral
// do tronco (achada na RM), na escala do registro (1 cm do modelo = cerca de 83 pixels de 0,125 mm)
async function tccProporNivel(k) {
  const Pd = TC_PARADAS.find(p => p.k === k), N = TC_NIVEIS.find(q => q.k === k), S = tcFace(N), sec = S.sec, NX = sec.NX, NY = sec.NY, res = 13 / NX;
  const it = tcPilhaItem(Pd.f), R = await tcPilhaCarregar(it.arq), n = R.n, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'); g.drawImage(R.fundo, 0, 0, n, n); const D = g.getImageData(0, 0, n, n).data;
  // face ventral na RM: subindo pela coluna do meio, o primeiro trecho claro (tecido) contínuo
  // o centro da fatia fica dentro do tronco (a janela foi centrada à frente do IV ventrículo); descendo pela coluna do meio,
  // a face ventral é onde o T1 cai para o tom do líquor (abaixo de 40 por 6 pixels seguidos)
  const c = (n - 1) / 2 | 0, lum = y => { let t = 0; for (let d = -3; d <= 3; d++) t += D[(y * n + c + d) * 4]; return t / 7; }; let yv = n - 1;
  for (let y = c; y < n - 7; y++) { let ok = true; for (let d = 0; d < 6; d++) if (lum(y + d) >= 40) { ok = false; break; } if (ok) { yv = y; break; } }
  const esc = 10 / (Math.hypot(...TCC_RM.u) * 10) / 0.125 * 0.1 * 10;   // pixels da RM por cm do modelo
  // face ventral no modelo: na coluna do meio, o pixel de tronco mais ventral (Y menor)
  const cm = Math.round(6.5 / res); let rv = 0; for (let r = NY - 1; r >= 0; r--) { const v = sec.id[r * NX + cm]; if (v && META[BOL_IDS[v]] && META[BOL_IDS[v]].grp === 'stem') { rv = r; break; } }
  const Yv = 6.2 - rv * res, map = (col, row) => [+(c + (-6.5 + col * res) * esc).toFixed(1), +(yv - ((6.2 - row * res) - Yv) * esc).toFixed(1)];
  const alvo = new Set(TCC_IDS()), saida = [], visto = new Uint8Array(NX * NY);
  for (let i = 0; i < NX * NY; i++) {
    const v = sec.id[i]; if (!v || visto[i]) continue; const id = BOL_IDS[v]; if (!alvo.has(id)) { visto[i] = 1; continue; }
    const M = new Uint8Array(NX * NY), fila = [i]; let area = 0; M[i] = 1; visto[i] = 1;
    while (fila.length) { const q = fila.pop(); area++; const x = q % NX; [x > 0 ? q - 1 : -1, x < NX - 1 ? q + 1 : -1, q - NX, q + NX].forEach(o => { if (o >= 0 && o < NX * NY && !M[o] && sec.id[o] === v) { M[o] = 1; visto[o] = 1; fila.push(o); } }); }
    if (area * res * res * 100 < 0.4) continue;   // menos de 0,4 mm² no modelo: retalho
    let sx = 0, sy = 0, nn = 0; for (let q = 0; q < M.length; q++) if (M[q]) { sx += q % NX; sy += (q / NX) | 0; nn++; } const cx = sx / nn, cy = sy / nn, B = 96, raio = new Float32Array(B);
    for (let q = 0; q < M.length; q++) if (M[q]) { const x = q % NX - cx, y = ((q / NX) | 0) - cy, a = Math.round((Math.atan2(y, x) + Math.PI) / (2 * Math.PI) * B) % B, r = Math.hypot(x, y) + 0.7; if (r > raio[a]) raio[a] = r; }
    for (let a = 0; a < B; a++) if (!raio[a]) raio[a] = Math.max(raio[(a + B - 1) % B], raio[(a + 1) % B]) || 0.7;
    let pts = Array.from(raio, (r, a) => { const t = a / B * 2 * Math.PI - Math.PI; return map(cx + Math.cos(t) * r, cy + Math.sin(t) * r); });
    pts = tccSimplificaF(pts, 0.9);
    if (pts.length >= 3 && pts.every(q => q[0] > 0 && q[1] > 0 && q[0] < n && q[1] < n)) saida.push({ id, nivel: k, pontos: pts, fonte_de_referencia: 'proposta automática: corte do modelo Mímir nesta parada, alinhado à RM pela linha média e pela face ventral do tronco; conferir em Coulombe 2021 e Agostinelli 2023', confianca: 'baixa', revisado_por_gustavo: false });
  }
  return saida;
}
// núcleos do Harvard Ascending Arousal Network Atlas v2.0 (Edlow e Kinney 2023, CC0), já amostrados nos planos da pilha
// por scripts/process/aan_pilha.py; o LC usa o id do atlas ('locus'), os outros ganham ids próprios
const TCC_AAN = {
  DR: { id: 'aan_dr', name: 'Núcleo dorsal da rafe', color: '#5fc9c4' }, MnR: { id: 'aan_mnr', name: 'Núcleo mediano da rafe', color: '#3fae5a' },
  PAG: { id: 'aan_pag', name: 'Substância cinzenta periaquedutal', color: '#8f8fd8' }, VTA: { id: 'aan_vta', name: 'Área tegmentar ventral', color: '#c04fc0' },
  LC: { id: 'locus', name: 'Locus ceruleus', color: '#3d5fd6' }, LDTg: { id: 'aan_ldtg', name: 'Núcleo tegmentar laterodorsal', color: '#e8862a' },
  mRt: { id: 'aan_mrt', name: 'Formação reticular do mesencéfalo', color: '#c94a4a' }, PBC: { id: 'aan_pbc', name: 'Complexo parabraquial', color: '#d6c22e' },
  PnO: { id: 'aan_pno', name: 'Núcleo reticular oral da ponte', color: '#3a86d6' }, PTg: { id: 'aan_ptg', name: 'Núcleo pedunculopontino', color: '#7d4fc9' }
};
const TCC_AAN_ID = {}; Object.values(TCC_AAN).forEach(a => { TCC_AAN_ID[a.id] = a; });
let TCC_AANJ = null;
const tccAanJson = () => TCC_AANJ || (TCC_AANJ = fetch('models/bolachas_tronco/pilha/aan.json').then(r => r.json()).catch(() => null));
async function tccProporAAN(k) {
  const J = await tccAanJson(), Pd = TC_PARADAS.find(p => p.k === k); if (!J || !Pd) return [];
  const it = tcPilhaItem(Pd.f), c = J.cortes.find(q => q.arq === it.arq + '_aan'); if (!c) return [];
  const img = await new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'models/bolachas_tronco/pilha/' + c.arq + '.png'; }); if (!img) return [];
  const n = img.width, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'); g.drawImage(img, 0, 0); const D = g.getImageData(0, 0, n, n).data, saida = [];
  c.indices.forEach(ix => {
    const T = J.tabela[ix], A = T && TCC_AAN[T.sigla]; if (!A) return; const visto = new Uint8Array(n * n);
    for (let i = 0; i < n * n; i++) {
      if (visto[i] || D[i * 4] !== ix) continue; const fila = [i], P = []; visto[i] = 1;
      while (fila.length) { const q = fila.pop(); P.push(q); const x = q % n; [x > 0 ? q - 1 : -1, x < n - 1 ? q + 1 : -1, q - n, q + n].forEach(o => { if (o >= 0 && o < n * n && !visto[o] && D[o * 4] === ix) { visto[o] = 1; fila.push(o); } }); }
      if (P.length * 0.015625 < 0.4) continue;   // menos de 0,4 mm²
      let sx = 0, sy = 0; P.forEach(q => { sx += q % n; sy += (q / n) | 0; }); const cx = sx / P.length, cy = sy / P.length, B = 96, raio = new Float32Array(B);
      P.forEach(q => { const x = q % n - cx, y = ((q / n) | 0) - cy, a = Math.round((Math.atan2(y, x) + Math.PI) / (2 * Math.PI) * B) % B, r = Math.hypot(x, y) + 0.7; if (r > raio[a]) raio[a] = r; });
      for (let a = 0; a < B; a++) if (!raio[a]) raio[a] = Math.max(raio[(a + B - 1) % B], raio[(a + 1) % B]) || 0.7;
      const pts = tccSimplificaF(Array.from(raio, (r, a) => { const t = a / B * 2 * Math.PI - Math.PI; return [+(cx + Math.cos(t) * r).toFixed(1), +(cy + Math.sin(t) * r).toFixed(1)]; }), 0.9);
      if (pts.length >= 3) saida.push({ id: A.id, nivel: k, pontos: pts, fonte_de_referencia: 'Harvard Ascending Arousal Network Atlas v2.0 (Edlow BL, Kinney HC, 2023, Dryad, doi 10.5061/dryad.zw3r228d2, CC0), núcleo ' + T.sigla + (T.lado !== 'M' ? ' ' + T.lado : '') + ', amostrado no plano da RM; moldes MNI152 e MNI2009b diferem em cerca de 1 a 2 mm', confianca: 'média', revisado_por_gustavo: false });
    }
  });
  return saida;
}
// junta os núcleos do AAN a um nível uma única vez; tira a proposta do modelo (baixa, não editada) da mesma estrutura
async function tccJuntarAAN(k) {
  const d = tccCarregar(); d.aan = d.aan || {}; if (d.aan[k]) return false; d.aan[k] = true;
  const A = await tccProporAAN(k), L = d.niveis[k] = d.niveis[k] || [], ids = new Set(A.map(c => c.id));
  for (let i = L.length - 1; i >= 0; i--) if (ids.has(L[i].id) && /^proposta automática/.test(L[i].fonte_de_referencia) && !/editado à mão/.test(L[i].fonte_de_referencia)) L.splice(i, 1);
  L.push(...A); tccGuardar(); return A.length > 0;
}
const tccNomeId = id => (META[id] ? META[id].name : (TCC_AAN_ID[id] ? TCC_AAN_ID[id].name : id));
function tccNovoConjunto() { const d = { versao: 1, sobre: 'Contornos Mímir, autoria própria, sobre a pilha do Lüsebrink (0,125 mm por pixel, 400 x 400, dorsal em cima, direita do paciente à esquerda). Coordenadas em pixels da fatia mais próxima da parada.', niveis: {} }; TC_PARADAS.forEach(p => { d.niveis[p.k] = []; }); return d; }
// propostas de um nível só quando ele é aberto no editor pela primeira vez (calcular o corte de todos de uma vez travaria)
const TCC_FEITOS = new Set();
async function tccGarantirNivel(k) {
  const d = tccCarregar(); if (TCC_FEITOS.has(k)) return; TCC_FEITOS.add(k);
  if (!(d.niveis[k] && d.niveis[k].length)) d.niveis[k] = await tccProporNivel(k);
  await tccJuntarAAN(k); tccGuardar(); tccDesenhar();
}
function tccGuardar() { try { localStorage.setItem(TCC.chave, JSON.stringify(TCC.dados)); } catch (e) {} }
function tccCarregar() {
  if (TCC.dados) return TCC.dados;
  try { const s = localStorage.getItem(TCC.chave); if (s) TCC.dados = JSON.parse(s); } catch (e) {}
  if (!TCC.dados) TCC.dados = tccNovoConjunto();
  return TCC.dados;
}
// ---- desenho e edição (SVG por cima da RM)
const tccCor = id => (typeof TCD4_COR !== 'undefined' && TCD4_COR[id]) || (TCC_AAN_ID[id] ? TCC_AAN_ID[id].color : (META[id] ? META[id].color : '#ffd23f'));
function tccSvg() {
  const rm = document.querySelector('#tc2d .tcrm'); if (!rm) return null;
  let s = rm.querySelector('svg.tccont'); if (!s) { s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'tccont'); s.setAttribute('viewBox', '0 0 400 400'); rm.appendChild(s); tccEventos(s); if (window.ResizeObserver) new ResizeObserver(() => { if (TCC.on) requestAnimationFrame(tccDesenhar); }).observe(rm.querySelector('canvas')); }
  const cv = rm.querySelector('canvas'), rc = cv.getBoundingClientRect(), rb = rm.getBoundingClientRect(), lado = Math.min(rc.width, rc.height);
  Object.assign(s.style, { left: (rc.left - rb.left + (rc.width - lado) / 2) + 'px', top: (rc.top - rb.top + (rc.height - lado) / 2) + 'px', width: lado + 'px', height: lado + 'px' });
  return s;
}
function tccNivel() { const p = TC_PARADAS.find(q => q.k === state.tc.nivel); return p ? p.k : null; }
function tccDesenhar() {
  const s = tccSvg(); if (!s) return;
  const esq = !TCC.on && state.tc.fundoRm === 'esquema'; if ((!TCC.on && !esq) || state.tc.fundo !== 'rm') { s.innerHTML = ''; s.style.display = 'none'; return; }
  s.style.pointerEvents = esq ? 'none' : '';
  s.style.display = ''; const k = tccNivel(), L = k ? tccCarregar().niveis[k] || [] : []; if (k && !TCC_FEITOS.has(k) && !TCC.propondo) { TCC.propondo = true; tccGarantirNivel(k).finally(() => { TCC.propondo = false; }); }
  let h = TCC.img ? '<image href="' + TCC.img.src + '" x="' + TCC.img.x + '" y="' + TCC.img.y + '" width="' + TCC.img.w + '" height="' + TCC.img.h + '" opacity="' + TCC.imgOp + '" preserveAspectRatio="none"/>' : '';
  L.forEach((c, i) => { const cor = tccCor(c.id), on = TCC.sel === i; h += '<polygon data-i="' + i + '" points="' + c.pontos.map(q => q.join(',')).join(' ') + '" fill="' + cor + '" fill-opacity="' + (on ? 0.35 : 0.2) + '" stroke="' + (on ? '#ffd23f' : cor) + '" stroke-width="' + (on ? 1.6 : 1.1) + '" stroke-dasharray="' + (c.revisado_por_gustavo || esq ? '' : '3 2') + '"><title>' + esc(tccNomeId(c.id)) + (/^Harvard/.test(c.fonte_de_referencia) ? ' (AAN v2.0)' : '') + ' · confiança ' + c.confianca + (c.revisado_por_gustavo ? ' · revisado' : ' · a revisar') + '</title></polygon>';
    if (on) c.pontos.forEach((q, j) => { h += '<circle data-i="' + i + '" data-j="' + j + '" cx="' + q[0] + '" cy="' + q[1] + '" r="2.6" class="v"/>'; }); });
  if (TCC.novo) h += '<polyline points="' + TCC.novo.pontos.map(q => q.join(',')).join(' ') + '" fill="none" stroke="#ffd23f" stroke-width="1.3"/>' + TCC.novo.pontos.map(q => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="2" fill="#ffd23f"/>').join('');
  s.innerHTML = h; tccBarra();
}
function tccXY(s, ev) { const r = s.getBoundingClientRect(); return [+((ev.clientX - r.left) / r.width * 400).toFixed(1), +((ev.clientY - r.top) / r.height * 400).toFixed(1)]; }
function tccEventos(s) {
  s.addEventListener('pointerdown', ev => {
    if (!TCC.on) return; ev.stopPropagation(); const k = tccNivel(); if (!k) return; const L = tccCarregar().niveis[k], t = ev.target, xy = tccXY(s, ev);
    if (TCC.novo) { TCC.novo.pontos.push(xy); tccDesenhar(); return; }
    if (ev.button === 2 && t.dataset.j !== undefined) { const c = L[+t.dataset.i]; if (c.pontos.length > 3) c.pontos.splice(+t.dataset.j, 1); tccMudou(c); return; }
    if (t.dataset.j !== undefined) { TCC.arr = { i: +t.dataset.i, j: +t.dataset.j }; try { s.setPointerCapture(ev.pointerId); } catch (e) {} return; }
    if (t.dataset.i !== undefined) { TCC.sel = +t.dataset.i; tccDesenhar(); return; }
    if (TCC.img && ev.shiftKey) { TCC.arr = { img: true, x: xy[0], y: xy[1], ix: TCC.img.x, iy: TCC.img.y }; try { s.setPointerCapture(ev.pointerId); } catch (e) {} return; }
    TCC.sel = null; tccDesenhar();
  });
  s.addEventListener('pointermove', ev => { if (!TCC.arr) return; const xy = tccXY(s, ev); if (TCC.arr.img) { TCC.img.x = TCC.arr.ix + xy[0] - TCC.arr.x; TCC.img.y = TCC.arr.iy + xy[1] - TCC.arr.y; tccDesenhar(); return; } const c = tccCarregar().niveis[tccNivel()][TCC.arr.i]; c.pontos[TCC.arr.j] = xy; tccDesenhar(); });
  s.addEventListener('pointerup', () => { if (!TCC.arr) return; const a = TCC.arr; TCC.arr = null; if (!a.img) tccMudou(tccCarregar().niveis[tccNivel()][a.i]); });
  s.addEventListener('dblclick', ev => {   // ponto novo na aresta mais próxima do contorno escolhido
    if (TCC.sel === null || TCC.novo) return; const c = tccCarregar().niveis[tccNivel()][TCC.sel], p = tccXY(s, ev); let bj = 0, bd = 1e9;
    c.pontos.forEach((a, j) => { const b = c.pontos[(j + 1) % c.pontos.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(a[0] + dx * t - p[0], a[1] + dy * t - p[1]); if (d < bd) { bd = d; bj = j; } });
    c.pontos.splice(bj + 1, 0, p); tccMudou(c);
  });
  s.addEventListener('contextmenu', ev => { if (TCC.on) ev.preventDefault(); });
}
// qualquer edição feita à mão: o contorno deixa de ser a proposta automática
function tccMudou(c) { if (c && !/editado à mão/.test(c.fonte_de_referencia)) c.fonte_de_referencia += '; editado à mão no editor do Mímir'; tccGuardar(); tccDesenhar(); }
document.addEventListener('keydown', ev => {
  if (!TCC.on || /INPUT|SELECT|TEXTAREA/.test(ev.target.tagName || '')) return; const k = tccNivel(); if (!k) return; const L = tccCarregar().niveis[k];
  if (ev.key === 'Enter' && TCC.novo) { if (TCC.novo.pontos.length >= 3) { L.push({ id: TCC.novo.id, nivel: k, pontos: TCC.novo.pontos, fonte_de_referencia: 'desenhado à mão no editor do Mímir sobre a RM', confianca: 'média', revisado_por_gustavo: false }); TCC.sel = L.length - 1; } TCC.novo = null; tccGuardar(); tccDesenhar(); ev.preventDefault(); }
  else if (ev.key === 'Escape') { TCC.novo = null; TCC.sel = null; tccDesenhar(); }
  else if ((ev.key === 'Delete' || ev.key === 'Backspace') && TCC.sel !== null) { L.splice(TCC.sel, 1); TCC.sel = null; tccGuardar(); tccDesenhar(); ev.preventDefault(); }
}, true);
// ---- barra do editor
function tccBarra() {
  const el = document.getElementById('tc2d'); if (!el) return; let b = el.querySelector('.tccbarra');
  if (!b) {
    b = document.createElement('div'); b.className = 'tccbarra';
    b.innerHTML = '<div class="lin"><b>Editor de contornos</b> <span class="st muted"></span></div>' +
      '<div class="lin"><select data-tcc="id"></select><button type="button" data-tcc="novo" title="Clique os pontos na RM; Enter fecha, Esc cancela">Novo contorno</button><button type="button" data-tcc="apagar" title="Apaga o contorno escolhido (ou tecla Delete)">Apagar</button>' +
      ' Confiança <select data-tcc="conf"><option>alta</option><option>média</option><option>baixa</option></select><label><input type="checkbox" data-tcc="rev"> Revisado por Gustavo</label></div>' +
      '<div class="lin"><button type="button" data-tcc="json">Salvar JSON</button><button type="button" data-tcc="svg">Salvar SVG do nível</button><button type="button" data-tcc="abrir">Abrir JSON</button><button type="button" data-tcc="propor" title="Refaz as propostas automáticas deste nível (os contornos editados se perdem)">Refazer proposta do nível</button></div>' +
      '<div class="lin"><button type="button" data-tcc="img">Imagem para decalcar</button> opacidade <input type="range" min="0.1" max="1" step="0.05" value="0.5" data-tcc="op"> <button type="button" data-tcc="vet" title="Transforma as manchas escuras da imagem em contornos (depois, escolha a estrutura de cada um)">Vetorizar imagem</button> <span class="muted">Shift + arrastar move a imagem; roda + Shift muda o tamanho.</span></div>' +
      '<div class="muted dica">Arraste os pontos; duplo clique na borda insere ponto; clique direito apaga ponto. Tracejado = ainda não revisado.</div>' +
      '<input type="file" accept="application/json" hidden data-tcc="arq"><input type="file" accept="image/*" hidden data-tcc="arqimg">';
    (el.querySelector('.tcdid') || el.querySelector('.tccorpo')).before(b);
    const sel = b.querySelector('[data-tcc="id"]'); sel.innerHTML = TCC_IDS().concat(['massp_scp', 'rubro', 'snegra']).filter(id => META[id]).concat(Object.keys(TCC_AAN_ID).filter(id => !META[id])).sort((a, c) => tccNomeId(a).localeCompare(tccNomeId(c))).map(id => '<option value="' + id + '">' + esc(tccNomeId(id)) + '</option>').join('');
    const atual = () => { const k = tccNivel(); return k && TCC.sel !== null ? tccCarregar().niveis[k][TCC.sel] : null; };
    b.querySelector('[data-tcc="novo"]').addEventListener('click', () => { TCC.novo = { id: sel.value, pontos: [] }; TCC.sel = null; tccDesenhar(); });
    b.querySelector('[data-tcc="apagar"]').addEventListener('click', () => { const k = tccNivel(); if (k && TCC.sel !== null) { tccCarregar().niveis[k].splice(TCC.sel, 1); TCC.sel = null; tccGuardar(); tccDesenhar(); } });
    b.querySelector('[data-tcc="conf"]').addEventListener('change', ev => { const c = atual(); if (c) { c.confianca = ev.target.value; tccGuardar(); tccDesenhar(); } });
    b.querySelector('[data-tcc="rev"]').addEventListener('change', ev => { const c = atual(); if (c) { c.revisado_por_gustavo = ev.target.checked; tccGuardar(); tccDesenhar(); } });
    sel.addEventListener('change', () => { const c = atual(); if (c) { c.id = sel.value; tccMudou(c); } });
    const baixar = (nome, texto, tipo) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: tipo })); a.download = nome; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
    b.querySelector('[data-tcc="json"]').addEventListener('click', () => baixar('contornos_tronco.json', JSON.stringify(tccCarregar(), null, 1), 'application/json'));
    b.querySelector('[data-tcc="svg"]').addEventListener('click', () => { const k = tccNivel(); if (!k) return; const L = tccCarregar().niveis[k]; baixar('contornos_' + k + '.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">' + L.map(c => '<polygon id="' + c.id + '" data-confianca="' + c.confianca + '" data-revisado="' + c.revisado_por_gustavo + '" points="' + c.pontos.map(q => q.join(',')).join(' ') + '" fill="' + tccCor(c.id) + '" fill-opacity="0.25" stroke="' + tccCor(c.id) + '"/>').join('') + '</svg>', 'image/svg+xml'); });
    const arq = b.querySelector('[data-tcc="arq"]'); b.querySelector('[data-tcc="abrir"]').addEventListener('click', () => arq.click());
    arq.addEventListener('change', () => { const f = arq.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (d && d.niveis) { TCC.dados = d; TCC.sel = null; tccGuardar(); tccDesenhar(); } } catch (e) { b.querySelector('.st').textContent = 'arquivo inválido'; } }); arq.value = ''; });
    b.querySelector('[data-tcc="propor"]').addEventListener('click', async () => { const k = tccNivel(); if (k) { const d = tccCarregar(); d.niveis[k] = await tccProporNivel(k); if (d.aan) delete d.aan[k]; await tccJuntarAAN(k); TCC.sel = null; tccGuardar(); tccDesenhar(); } });
    const ai = b.querySelector('[data-tcc="arqimg"]'); b.querySelector('[data-tcc="img"]').addEventListener('click', () => ai.click());
    ai.addEventListener('change', () => { const f = ai.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const s = 400 / Math.max(im.width, im.height); TCC.img = { src: r.result, el: im, x: (400 - im.width * s) / 2, y: (400 - im.height * s) / 2, w: im.width * s, h: im.height * s }; tccDesenhar(); }; im.src = r.result; }; r.readAsDataURL(f); ai.value = ''; });
    b.querySelector('[data-tcc="op"]').addEventListener('input', ev => { TCC.imgOp = +ev.target.value; tccDesenhar(); });
    b.querySelector('[data-tcc="vet"]').addEventListener('click', tccVetorizar);
  }
  b.hidden = !(TCC.on && state.tc.fundo === 'rm');
  const k = tccNivel(), L = k ? tccCarregar().niveis[k] || [] : [], c = TCC.sel !== null ? L[TCC.sel] : null;
  b.querySelector('.st').textContent = k ? (L.length + ' contornos neste nível · ' + L.filter(q => q.revisado_por_gustavo).length + ' revisados · ' + L.filter(q => /^Harvard/.test(q.fonte_de_referencia)).length + ' do AAN v2.0' + (TCC.novo ? ' · desenhando: ' + tccNomeId(TCC.novo.id) : '')) : 'vá até uma parada (os contornos ficam nas 10 paradas)';
  if (c) { b.querySelector('[data-tcc="id"]').value = c.id; b.querySelector('[data-tcc="conf"]').value = c.confianca; b.querySelector('[data-tcc="rev"]').checked = !!c.revisado_por_gustavo; }
}
// vetorização simples da imagem para decalcar: manchas escuras -> contornos (quadrados marchantes) -> simplificação
function tccVetorizar() {
  const k = tccNivel(); if (!TCC.img || !k) return;
  const N = 400, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, N, N); g.drawImage(TCC.img.el, TCC.img.x, TCC.img.y, TCC.img.w, TCC.img.h);
  const D = g.getImageData(0, 0, N, N).data, M = new Uint8Array(N * N); for (let i = 0; i < N * N; i++) M[i] = (D[i * 4] + D[i * 4 + 1] + D[i * 4 + 2]) / 3 < 110 ? 1 : 0;
  const lab = new Int32Array(N * N), novos = []; let n = 0;
  for (let i = 0; i < N * N; i++) { if (!M[i] || lab[i]) continue; n++; const fila = [i], pix = []; lab[i] = n; while (fila.length) { const q = fila.pop(); pix.push(q); const x = q % N; [x > 0 ? q - 1 : -1, x < N - 1 ? q + 1 : -1, q - N, q + N].forEach(o => { if (o >= 0 && o < N * N && M[o] && !lab[o]) { lab[o] = n; fila.push(o); } }); }
    if (pix.length < 25) continue;
    // contorno da mancha: borda externa percorrida pelo ângulo em volta do centro (bom para manchas compactas)
    let cx = 0, cy = 0; pix.forEach(q => { cx += q % N; cy += (q / N) | 0; }); cx /= pix.length; cy /= pix.length; const raios = new Array(72).fill(0);
    pix.forEach(q => { const x = q % N - cx, y = ((q / N) | 0) - cy, a = Math.round((Math.atan2(y, x) + Math.PI) / (2 * Math.PI) * 72) % 72, r = Math.hypot(x, y) + 0.7; if (r > raios[a]) raios[a] = r; });
    let pts = raios.map((r, a) => [+(cx + Math.cos(a / 72 * 2 * Math.PI - Math.PI) * r).toFixed(1), +(cy + Math.sin(a / 72 * 2 * Math.PI - Math.PI) * r).toFixed(1)]).filter((q, a) => raios[a] > 0);
    pts = tccSimplificaF(pts, 0.9);
    if (pts.length >= 3) novos.push({ id: document.querySelector('.tccbarra [data-tcc="id"]').value, nivel: k, pontos: pts, fonte_de_referencia: 'vetorizado de desenho à mão do Gustavo (imagem importada)', confianca: 'média', revisado_por_gustavo: false });
  }
  tccCarregar().niveis[k].push(...novos); tccGuardar(); tccDesenhar(); document.querySelector('.tccbarra .st').textContent = novos.length + ' contornos vetorizados: escolha cada um e defina a estrutura.';
}
// roda do mouse + Shift sobre a imagem importada muda o tamanho
document.addEventListener('wheel', ev => { if (!TCC.on || !TCC.img || !ev.shiftKey || !ev.target.closest || !ev.target.closest('svg.tccont')) return; ev.preventDefault(); ev.stopPropagation(); const k = Math.exp(-ev.deltaY * 0.001), cx = TCC.img.x + TCC.img.w / 2, cy = TCC.img.y + TCC.img.h / 2; TCC.img.w *= k; TCC.img.h *= k; TCC.img.x = cx - TCC.img.w / 2; TCC.img.y = cy - TCC.img.h / 2; tccDesenhar(); }, { passive: false, capture: true });
// ---- botão no painel do corte e ligações
function setEditorContornos(on) {
  TCC.on = !!on; if (on && state.tc.fundo !== 'rm') { state.tc.fundo = 'rm'; }
  if (on && !TC_PARADAS.find(p => p.k === state.tc.nivel)) { const p = TC_PARADAS.reduce((a, b) => Math.abs(b.f - state.tc.f) < Math.abs(a.f - state.tc.f) ? b : a); setCorteTronco(p.k); }
  tcRender2D();
}
const _r2dCont = tcRender2D;
tcRender2D = function () {
  _r2dCont();
  const el = document.getElementById('tc2d'); if (!el) return; const o = el.querySelector('.tcopc');
  if (o && !o.querySelector('[data-tcc-on]')) { const bt = document.createElement('button'); bt.type = 'button'; bt.dataset.tccOn = '1'; bt.textContent = 'Editor de contornos'; bt.title = 'Contornos dos núcleos e tratos (autoria própria) sobre a RM, para revisar e corrigir'; o.appendChild(bt); bt.addEventListener('click', () => setEditorContornos(!TCC.on)); }
  if (o) o.querySelector('[data-tcc-on]').setAttribute('aria-pressed', TCC.on ? 'true' : 'false');
  if (TCC_RM) requestAnimationFrame(tccDesenhar); else tccBarra();
};
// enquanto o editor está aberto, a régua não arrasta o corte para fora das paradas: soltar ajusta à parada mais próxima
const _sairCont = tcSair; tcSair = function () { TCC.on = false; _sairCont(); const b = document.querySelector('#tc2d .tccbarra'); if (b) b.hidden = true; tccDesenhar(); };
if (/debug/.test(location.hash)) window.tccDebug = { TCC, tccProporNivel, tccProporAAN, tccJuntarAAN, tccCarregar, setEditorContornos, tccNovoConjunto };
