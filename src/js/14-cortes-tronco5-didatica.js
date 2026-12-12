/* ===== CORTES DO TRONCO: DIDÁTICA (Parte C, Etapa 4) =====
   - Cores por sistema no corte (estilo de livro: tecido bege claro, contorno fino): núcleos dos nervos cranianos pelas
     6 colunas funcionais (Machado, cap. 17; legenda fixa, a mesma do resto do atlas, COLF), vias ascendentes em tons
     frios, descendentes em tons quentes, formação reticular pontilhada (como no Duus, figs. 4.52 e 4.53).
   - Camadas liga/desliga, rótulos em colunas com linhas de chamada ("essencial" e "completo"), realce ao passar o mouse,
     orientação (dorsal, ventral, direita e esquerda do paciente).
   - Ficha da estrutura com os níveis onde ela aparece (atalhos) e as síndromes em que entra; síndromes alternas
     (Weber, Benedikt, Millard-Gubler, Wallenberg) acendendo juntas as estruturas lesadas; "seguir a via";
     teste por clique. Textos das síndromes escritos pelo Mímir a partir do Machado (cap. 19). */
TC_GR.ped = 1;   // pedúnculos cerebelares também entram no corte
const TCD4 = { cam: { contorno: true, nucNC: true, nucOutros: true, tratos: true, nervos: true, vent: true, rotulos: true }, nivelRot: 'essencial', hover: null, via: null, sind: null, lado: 'E', quiz: null, onde: null };   // lado: o da lesão nas síndromes (E ou D do paciente)
// ---- cores do corte (estilo de livro)
const TCD4_BEGE = '#ead6bf';
const TCD4_COR = {
  // descendentes: quentes
  v_cs: '#d8402f', v_cn: '#ec7a2e', piramide: '#e0644a', pedunc: '#eda27c', decpir: '#d8402f',
  // ascendentes: frios
  v_lm: '#3a6fd8', v_st: '#2aa0c8', v_aud: '#6b62dc', fgrac: '#7f9fe0', fcun: '#6a8fe0', pcs: '#5f86c9', pcm: '#9db3d6', pci: '#7fb2e6', v_vest: '#38b3a6', v_cereb: '#8fa7c6',
  // fascículo longitudinal medial: cor própria
  flm: '#9a4fc0',
  // outros núcleos
  rubro: '#c8433a', snegra: '#3b302c', nuoliva: '#c9a04a', nupont: '#d9b9a0', nugrac: '#4d77c4', nucun: '#4d77c4', nuolivam: '#b98f3e', nuolivad: '#d8b45f', nucunac: '#7d9fe0', locus: '#3f5a8a',
  // tecido: bege claro (sem cinzenta e branca no modelo)
  mesenc: TCD4_BEGE, ponte: TCD4_BEGE, bulbo: TCD4_BEGE, medula: TCD4_BEGE, baseponte: '#e6cdb2', colsup: '#efdcc6', colinf: '#efdcc6', oliva: '#e8d0b4', fossarom: '#e4cdb4', freticular: '#dcc6ad' };
const TCD4_DESC = ['v_cs', 'v_cn', 'piramide', 'pedunc', 'decpir'], TCD4_ASC = ['v_lm', 'v_st', 'v_aud', 'fgrac', 'fcun', 'pcs', 'pcm', 'pci', 'v_vest'];
const TCD4_OUTROS = new Set(['rubro', 'snegra', 'nuoliva', 'nupont', 'nugrac', 'nucun', 'nuolivam', 'nuolivad', 'nucunac', 'locus', 'massp_scp', 'massp_atv', 'massp_ppn']);
function tcd4Cat(nm) {
  if (!nm) return null; const g = META[nm] && META[nm].grp;
  if (/^nu/.test(nm) && g === 'nc') return 'nucNC';
  if (TCD4_OUTROS.has(nm)) return 'nucOutros';
  if (g === 'vias' || g === 'ped' || TCD4_DESC.indexOf(nm) >= 0 || TCD4_ASC.indexOf(nm) >= 0 || nm === 'flm' || nm === 'ctrap') return 'tratos';
  if (g === 'nc') return 'nervos';
  if (g === 'vent') return 'vent';
  return 'tecido';
}
const tcd4Ativo = () => TCF.on && state.troncoIso;
// pintura própria do corte do tronco (por cima da pintura comum; antes do buraco do ventrículo)
const _bolPintarD = bolPintar;
bolPintar = function (S, opts) {
  _bolPintarD(S, opts);
  if (!tcd4Ativo() || !S.canvas) return;
  const sec = S.sec, NX = sec.NX, NY = sec.NY, id = sec.id, g = S.canvas.getContext('2d'), img = g.createImageData(NX, NY), D = img.data, c = new THREE.Color();
  const cache = {}, rgb = v => { let r = cache[v]; if (r) return r; const nm = BOL_IDS[v], cat = tcd4Cat(nm); let hex = TCD4_COR[nm] || (META[nm] ? META[nm].color : '#cccccc');
    if (cat === 'tecido' && !TCD4_COR[nm]) hex = META[nm] && META[nm].grp === 'stem' ? '#e2c8ad' : hex;   // sulcos e acidentes da superfície: bege um pouco mais escuro
    if (cat && cat !== 'tecido' && !TCD4.cam[cat]) hex = TCD4_BEGE;                                          // camada desligada: vira tecido
    c.set(hex); return (cache[v] = [c.r * 255, c.g * 255, c.b * 255, cat]); };
  const realce = new Set([opts.sel, TCD4.hover].filter(Boolean)), lesao = TCD4.sind ? new Set(TCD4.sind.ids) : null, via = TCD4.via;
  const casa = (nm, set) => set.has(nm) || bolPais(nm).some(p => set.has(p));
  const realca = realce.size && Object.keys(sec.pres).some(nm => sec.pres[nm] && sec.pres[nm].p && casa(nm, realce));   // escolhida fora deste corte: nada esmaece
  const partes = new Set(['mesenc', 'ponte', 'bulbo', 'medula'].map(n => BOL_IDS.indexOf(n)).filter(i => i > 0));
  for (let k = 0; k < id.length; k++) {
    const v = id[k]; if (!v) continue;
    const q = rgb(v), nm = BOL_IDS[v], x = k % NX, y = (k / NX) | 0; let r = q[0], gg = q[1], b = q[2];
    if (nm === 'freticular' && TCD4.cam.nucOutros && ((x % 5 === 0 && y % 5 === 0) || ((x + 2) % 5 === 0 && (y + 2) % 5 === 0))) { r *= 0.62; gg *= 0.6; b *= 0.58; }   // pontilhado
    const dif = w => w !== v && !(partes.has(v) && partes.has(w));   // a divisa mesencéfalo/ponte/bulbo é só separação das malhas: sem linha
    const viz = (x > 0 && dif(id[k - 1])) || (x < NX - 1 && dif(id[k + 1])) || (k >= NX && dif(id[k - NX])) || (k < id.length - NX && dif(id[k + NX]));
    if (viz) { const fora = (x > 0 && !id[k - 1]) || (x < NX - 1 && !id[k + 1]) || (k >= NX && !id[k - NX]) || (k < id.length - NX && !id[k + NX]);
      if (fora) { if (TCD4.cam.contorno) { r = 70; gg = 52; b = 40; } } else if (q[3] !== 'tecido' || TCD4.cam.contorno) { r *= 0.7; gg *= 0.7; b *= 0.7; } }
    if (lesao) {   // lesão de um lado só: o esquerdo do paciente fica à direita da tela
      const dir = TCD4.lado === 'D', noLado = dir ? x <= NX / 2 + 2 : x >= NX / 2 - 2; let pega = noLado && casa(nm, lesao);
      if (dir && noLado && !pega) { const me = BOL_IDS[id[y * NX + NX - 1 - x]]; pega = !!me && META[me] && META[me].grp === 'vias' && casa(me, lesao); }   // as vias só têm malha do lado esquerdo: na lesão à direita, espelhadas
      if (pega) { r = r * 0.35 + 200; gg = gg * 0.35 + 30; b = b * 0.35 + 40; } else { const l = (r + gg + b) / 3; r = r * 0.45 + l * 0.55; gg = gg * 0.45 + l * 0.55; b = b * 0.45 + l * 0.55; }
    }
    else if (via && nm === via) { r = r * 0.3 + 178; gg = gg * 0.3 + 150; b = b * 0.3 + 10; }
    else if (realca) {   // estrutura escolhida: cor viva e contorno amarelo em volta; o resto esmaece
      const perto = q => id[q] && casa(BOL_IDS[id[q]], realce);
      if (casa(nm, realce)) { if (!viz) { r = r * 0.92 + 20; gg = gg * 0.92 + 20; b = b * 0.92 + 12; } }
      else if ((x > 2 && (perto(k - 3) || perto(k - 1))) || (x < NX - 3 && (perto(k + 3) || perto(k + 1))) || (y > 2 && (perto(k - NX * 3) || perto(k - NX))) || (y < NY - 3 && (perto(k + NX * 3) || perto(k + NX)))) { r = 255; gg = 214; b = 40; }
      else { const l = (r * 0.3 + gg * 0.59 + b * 0.11) * 0.55 + 62; r = r * 0.16 + l * 0.84; gg = gg * 0.16 + l * 0.84; b = b * 0.16 + l * 0.86; }
    }
    if (opts.alvo && nm === opts.alvo) { r = r + (255 - r) * 0.55; gg = gg + (230 - gg) * 0.55; b *= 0.45; }
    D[k * 4] = r; D[k * 4 + 1] = gg; D[k * 4 + 2] = b; D[k * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0); if (S.tex) S.tex.needsUpdate = true;
};
// clique e dica: camada desligada não responde
const _picarD = tcPicar;
tcPicar = function (ev) { const id = _picarD(ev); if (!tcd4Ativo() || !id) return id; const cat = tcd4Cat(id); return cat && cat !== 'tecido' && !TCD4.cam[cat] ? null : id; };

// ---- rótulos em colunas com linhas de chamada, realce ao passar o mouse, orientação
const TCD4_ESSENCIAL = new Set(['v_cs', 'v_cn', 'piramide', 'pedunc', 'v_lm', 'v_st', 'v_aud', 'pcs', 'pcm', 'pci', 'flm', 'rubro', 'snegra', 'nuoliva', 'nugrac', 'nucun', 'aqueduto', 'v4', 'colsup', 'colinf', 'locus', 'freticular', 'decpir']);
function tcd4Rotulos() {
  const el = document.getElementById('tc2d'); if (!el) return;
  const box = el.querySelector('.tcimg'); let svg = box && box.querySelector('svg.tcrot'); const R = el.querySelector('.tcori');
  const on = tcd4Ativo() && state.tc.fundo !== 'rm' && !box.hidden;
  if (R) R.hidden = !tcd4Ativo();
  if (!on || !TCD4.cam.rotulos || TCD4.quiz) { if (svg) svg.innerHTML = ''; return; }
  const N = TC_NIVEIS.find(q => q.k === state.tc.nivel); if (!N || N.medula) return; const S = tcFace(N); if (!S.caixa || !S.vis) return;
  if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'tcrot'); box.appendChild(svg); }
  const W = box.clientWidth, H = box.clientHeight, cx = S.caixa, rc = S.vis.getBoundingClientRect(), rb = box.getBoundingClientRect(), lado = Math.min(rc.width, rc.height), ox = rc.left - rb.left + (rc.width - lado) / 2, oy = rc.top - rb.top + (rc.height - lado) / 2;   // a imagem desenhada (object-fit: contain)
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
  const pres = S.sec.pres, res = 13 / S.sec.NX, minA = 0.6 / (res * res * 100);   // ignora retalhos com menos de ~0,6 mm²
  const ids = Object.keys(pres).filter(nm => pres[nm] && pres[nm].p && pres[nm].area >= minA && META[nm] && tcd4Cat(nm) !== 'tecido' && (TCD4.cam[tcd4Cat(nm)] !== false) && (TCD4.nivelRot === 'completo' || TCD4_ESSENCIAL.has(nm) || /^nu/.test(nm)));
  const pts = ids.map(nm => { const p = pres[nm].p, x = ox + (p[0] - cx.c0) / cx.w * lado, y = oy + (p[1] - cx.r0) / cx.h * lado; return { nm, x, y }; }).filter(q => q.x > ox && q.x < ox + lado && q.y > oy && q.y < oy + lado);
  // a âncora de cada estrutura vem de um lado só (lado esquerdo do paciente); as bilaterais se alternam entre as duas colunas,
  // com a âncora espelhada para a outra metade do corte
  const meio = ox + lado / 2; pts.sort((a, b) => a.y - b.y);
  let alt = 0; pts.forEach(p => { if (Math.abs(p.x - meio) < lado * 0.02) { p.lado = p.x < meio ? 0 : 1; return; } p.lado = alt; if (alt === 0 && p.x > meio) p.x = 2 * meio - p.x; else if (alt === 1 && p.x < meio) p.x = 2 * meio - p.x; alt = 1 - alt; });
  const col = [pts.filter(q => q.lado === 0), pts.filter(q => q.lado === 1)], passo = 14, topo = 8, base = H - 8;
  let h = '';
  col.forEach((L, i) => {
    L.sort((a, b) => a.y - b.y); let y = topo; L.forEach(p => { p.ly = Math.max(y, Math.min(base, p.y)); y = p.ly + passo; });
    for (let k = L.length - 1, lim = base; k >= 0; k--) { L[k].ly = Math.min(L[k].ly, lim); lim = L[k].ly - passo; }
    L.forEach(p => {
      const nl = nomeL(p.nm).split(':')[0].replace(/^Núcleo d[oa]s? /, 'N. ').replace(/^Núcleos /, 'N. ').replace(/^Tratos? /, 'Tr. ').replace(/^Fascículo /, 'Fasc. ').replace(/^Pedúnculo cerebelar /, 'Ped. cerebelar '), nome = esc(nl.length > 26 ? nl.slice(0, 25) + '…' : nl), lx = i === 0 ? Math.max(4, ox - 8) : Math.min(W - 4, ox + lado + 8), cor = state.sel === p.nm || TCD4.hover === p.nm ? '#ffd23f' : '#cfe3e8';
      h += '<g class="rt" data-id="' + p.nm + '"><polyline points="' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ' ' + (i === 0 ? lx + 6 : lx - 6) + ',' + p.ly.toFixed(1) + ' ' + lx + ',' + p.ly.toFixed(1) + '" fill="none" stroke="' + cor + '" stroke-width="0.8" stroke-opacity=".8"/><circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="1.8" fill="' + cor + '"/>' +
        '<title>' + esc(META[p.nm].name) + '</title><text x="' + (i === 0 ? lx - 2 : lx + 2) + '" y="' + (p.ly + 3.5).toFixed(1) + '" text-anchor="' + (i === 0 ? 'end' : 'start') + '" fill="' + cor + '">' + nome + '</text></g>';
    });
  });
  svg.innerHTML = h;
  svg.querySelectorAll('.rt').forEach(g => { g.addEventListener('mouseenter', () => tcd4Hover(g.dataset.id)); g.addEventListener('mouseleave', () => tcd4Hover(null)); g.addEventListener('click', ev => { ev.stopPropagation(); tcd4Clique(g.dataset.id); }); });
}
function tcd4Hover(id) { if (TCD4.hover === id || TCF.arrasto || TCF.anim) return; TCD4.hover = id; const N = TC_NIVEIS.find(q => q.k === state.tc.nivel); if (N && tcd4Ativo()) { const S = tcFace(N); S._pint = null; tcMostrarF(state.tc.f, true); } }
function tcd4Orientacao() {
  const el = document.getElementById('tc2d'); if (!el || el.querySelector('.tcori')) return;
  const box = el.querySelector('.tcimg'); if (!box) return;
  const o = document.createElement('div'); o.className = 'tcori'; o.setAttribute('aria-hidden', 'true');
  o.innerHTML = '<span class="d">Dorsal</span><span class="v">Ventral</span><span class="e">D</span><span class="r">E</span>';
  o.title = 'Orientação: dorsal em cima; a direita do paciente (D) fica à esquerda da tela e a esquerda (E) à direita. A altura do corte está na régua.';
  box.appendChild(o);
}

// ---- legenda fixa, camadas e controles da didática (no painel do corte)
function tcd4Painel() {
  const el = document.getElementById('tc2d'); if (!el) return;
  let p = el.querySelector('.tcdid');
  if (!p) {
    p = document.createElement('div'); p.className = 'tcdid';
    const cam = [['contorno', 'Contorno'], ['nucNC', 'Núcleos dos nervos'], ['nucOutros', 'Outros núcleos'], ['tratos', 'Tratos'], ['nervos', 'Raízes dos nervos'], ['vent', 'Ventrículos'], ['rotulos', 'Rótulos']];
    p.innerHTML = '<details class="tcmais"><summary>Camadas, rótulos, vias, síndromes e teste</summary><div class="lin camadas">' + cam.map(([k, t]) => '<label><input type="checkbox" data-tcam="' + k + '" checked> ' + t + '</label>').join('') +
      '<label title="O modelo não separa substância cinzenta e branca; use o fundo RM real"><input type="checkbox" disabled> Cinzenta e branca</label><label title="Os vasos do tronco ainda não entram no corte"><input type="checkbox" disabled> Vasos</label></div>' +
      '<div class="lin">Rótulos: <span class="seg-d"><button type="button" data-tnr="essencial">Essencial</button><button type="button" data-tnr="completo">Completo</button></span>' +
      ' Seguir a via: <select data-tvia><option value="">—</option>' + ['v_cs', 'v_cn', 'v_lm', 'v_st', 'v_aud', 'v_vest'].filter(id => META[id]).map(id => '<option value="' + id + '">' + esc(META[id].name.split(':')[0]) + '</option>').join('') + '</select></div>' +
      '<div class="lin">Síndromes: ' + Object.keys(TCD4_SIND).map(k => '<button type="button" data-tsind="' + k + '">' + esc(TCD4_SIND[k].nome) + '</button>').join('') + ' Lado da lesão: <span class="seg-d"><button type="button" data-tlado="D">Direito</button><button type="button" data-tlado="E">Esquerdo</button></span> <button type="button" data-tquiz title="Esconde os rótulos e pede para clicar na estrutura">Teste por clique</button></div></details>' +
      '<div class="tcq" hidden></div><div class="leg"><b>Núcleos dos nervos cranianos (colunas):</b> ' + Object.values(COLF).map(q => '<span><i style="background:' + q[1] + '"></i>' + esc(q[0]) + '</span>').join('') +
      '<br><b>Vias:</b> <span><i style="background:' + TCD4_COR.v_lm + '"></i>ascendentes (frias)</span><span><i style="background:' + TCD4_COR.v_cs + '"></i>descendentes (quentes)</span><span><i style="background:' + TCD4_COR.flm + '"></i>fascículo longitudinal medial</span><span><i class="pont"></i>formação reticular</span><span><i style="background:#2f7ba8"></i>ventrículo (cavidade)</span></div>';
    el.querySelector('.tccorpo').after(p);
    p.querySelectorAll('[data-tcam]').forEach(cb => cb.addEventListener('change', () => { TCD4.cam[cb.dataset.tcam] = cb.checked; tcd4Repintar(); }));
    p.querySelectorAll('[data-tnr]').forEach(b => b.addEventListener('click', () => { TCD4.nivelRot = b.dataset.tnr; tcd4Painel(); tcd4Rotulos(); }));
    p.querySelector('[data-tvia]').addEventListener('change', ev => tcd4Via(ev.target.value || null));
    p.querySelectorAll('[data-tsind]').forEach(b => b.addEventListener('click', () => tcd4Sindrome(TCD4.sind && TCD4.sind.k === b.dataset.tsind ? null : b.dataset.tsind)));
    p.querySelectorAll('[data-tlado]').forEach(b => b.addEventListener('click', () => tcd4Lado(b.dataset.tlado)));
    p.querySelector('[data-tquiz]').addEventListener('click', () => tcd4Quiz(!TCD4.quiz));
  }
  p.hidden = !tcd4Ativo();
  p.querySelectorAll('[data-tnr]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tnr === TCD4.nivelRot ? 'true' : 'false'));
  p.querySelectorAll('[data-tsind]').forEach(b => b.setAttribute('aria-pressed', TCD4.sind && TCD4.sind.k === b.dataset.tsind ? 'true' : 'false'));
  p.querySelectorAll('[data-tlado]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tlado === TCD4.lado ? 'true' : 'false'));
  p.querySelector('[data-tquiz]').setAttribute('aria-pressed', TCD4.quiz ? 'true' : 'false');
  p.querySelector('[data-tvia]').value = TCD4.via || '';
}
function tcd4Repintar() { TCF.cache.forEach(S => { S._pint = null; S._pintE = null; }); Object.keys(TC_CACHE).forEach(k => { if (TC_CACHE[k]) TC_CACHE[k]._pint = null; }); if (TCE.S2) TCE.S2._pintE = null; tcMostrarF(state.tc.f, true); }

// ---- síndromes alternas do tronco (Machado, cap. 19; texto do Mímir)
const TCD4_SIND = {
  weber: { nome: 'Weber', pg: 'p. 180 e fig. 19.8 (p. 181)', nota: 'Vaso: Weber Syndrome, StatPearls, NBK559158.', nivel: 'cs', ids: ['pedunc', 'v_cs', 'v_cn', 'nc3'], lugar: 'base do pedúnculo cerebral (mesencéfalo)', vaso: 'ramos da artéria cerebral posterior para a base do pedúnculo',
    sinais: [['Fibras do nervo oculomotor (III)', 'paralisia do III do mesmo lado: ptose, midríase e olho desviado para fora'], ['Trato corticospinal (ainda não cruzado)', 'hemiparesia do lado oposto'], ['Trato corticonuclear', 'paralisia facial central e de outros músculos da cabeça do lado oposto']] },
  benedikt: { nome: 'Benedikt', pg: 'p. 180-181 e fig. 19.8', nota: 'Vaso: Benedikt Syndrome, StatPearls, NBK560509. O lemnisco trigeminal ainda não tem malha no modelo.', nivel: 'cs', ids: ['nc3', 'nu3', 'rubro', 'v_lm', 'v_st'], lugar: 'tegmento do mesencéfalo', vaso: 'ramos da artéria cerebral posterior para o tegmento',
    sinais: [['Fibras do nervo oculomotor (III)', 'paralisia do III do mesmo lado'], ['Núcleo rubro', 'tremores e movimentos anormais do lado oposto'], ['Lemniscos medial, espinal e trigeminal', 'anestesia da metade do corpo do lado oposto, inclusive da cabeça (esta pelo lemnisco trigeminal)']] },
  millard: { nome: 'Millard-Gubler', pg: 'p. 179 e fig. 19.5', nota: 'Vaso: Millard-Gubler Syndrome (NBK532907) e Brainstem Stroke (NBK560896), StatPearls.', nivel: 'pi', ids: ['v_cs', 'baseponte', 'nc6', 'nc7', 'nu7'], lugar: 'base da ponte, na sua parte inferior', vaso: 'ramos da artéria basilar para a base da ponte (paramedianos e circunferenciais curtos)',
    sinais: [['Trato corticospinal (ainda não cruzado)', 'hemiparesia do lado oposto'], ['Fibras do nervo abducente (VI)', 'paralisia do reto lateral do mesmo lado: estrabismo convergente e diplopia'], ['Fibras do nervo facial (VII), quando a lesão se estende para o lado', 'paralisia facial periférica do mesmo lado']] },
  wallenberg: { nome: 'Wallenberg', pg: 'p. 177 e fig. 19.3', nota: 'Sinais vestibulares: Lateral Medullary Syndrome, StatPearls, NBK551670.', nivel: 'ba', ids: ['nuesp5', 'v_st', 'nuamb', 'pci', 'nuvest'], lugar: 'parte dorsolateral do bulbo', vaso: 'artéria cerebelar inferior posterior, ramo da vertebral',
    sinais: [['Núcleo e trato espinal do trigêmeo', 'perda de dor e temperatura na face do mesmo lado'], ['Trato espinotalâmico lateral (já cruzado)', 'perda de dor e temperatura no corpo do lado oposto'], ['Núcleo ambíguo', 'disfagia e disfonia, por paralisia dos músculos da faringe e da laringe'], ['Pedúnculo cerebelar inferior', 'incoordenação dos movimentos (ataxia) na metade do corpo do mesmo lado'], ['Núcleos vestibulares', 'vertigem, náuseas e nistagmo'], ['Fibras simpáticas descendentes (sem malha no modelo)', 'pode aparecer síndrome de Horner do mesmo lado']] } };
// troca o lado da lesão: o corte acende do outro lado e a ficha diz de que lado fica cada sinal
function tcd4Lado(l) { TCD4.lado = l === 'D' ? 'D' : 'E'; tcd4Painel(); if (TCD4.sind) { tcd4Repintar(); renderInfo(); } }
function tcd4ComLado(t) {
  const m = TCD4.lado === 'D' ? 'direito' : 'esquerdo', o = TCD4.lado === 'D' ? 'esquerdo' : 'direito';
  return t.replace(/mesmo lado/g, 'mesmo lado (' + m + ')').replace(/lado oposto/g, 'lado oposto (' + o + ')');
}
function tcd4Sindrome(k) {
  TCD4.sind = k ? Object.assign({ k }, TCD4_SIND[k]) : null;
  if (k) { TCD4.via = null; state.sel = null; const nv = TCD4_SIND[k].nivel; if (typeof nv === 'number') tcEntrar(nv, true); else setCorteTronco(nv); }   // número: altura f onde as estruturas lesadas aparecem no modelo
  tcd4Painel(); tcd4Repintar(); renderInfo();
}
// ---- seguir a via: a via acende em todos os níveis; na régua, a faixa onde ela passa e a decussação
function tcd4FaixaVia(id) {
  const fs = [], dec = [], v = new THREE.Vector3(), eixo = []; for (let f = TC_F0; f <= TC_F1; f += 0.25) { const e = tcEixoF(f); eixo.push([f, e.V[1], e.V[2]]); }
  (ITEMS[id] ? ITEMS[id].meshes : []).forEach(m => { m.updateMatrixWorld(true); const p = m.geometry.attributes.position, passo = Math.max(1, Math.floor(p.count / 1500)); for (let i = 0; i < p.count; i += passo) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); let bf = null, bd = 1e9; eixo.forEach(q => { const d = (q[1] - v.y) ** 2 + (q[2] - v.z) ** 2; if (d < bd) { bd = d; bf = q[0]; } }); if (bd > 9 || Math.abs(v.x) > 2.5) continue; fs.push(bf); if (Math.abs(v.x) < 0.12) dec.push(bf); } });
  if (!fs.length) return null;
  fs.sort((a, b) => a - b); const a = fs[Math.floor(fs.length * 0.02)], b = fs[Math.floor(fs.length * 0.98)];
  return { a, b, dec: dec.length ? dec.sort((x, y) => x - y)[Math.floor(dec.length / 2)] : null };
}
function tcd4Via(id) {
  TCD4.via = id; TCD4.sind = null; TCD4.faixa = id ? tcd4FaixaVia(id) : null;
  if (id) select(id, { focus: false }); else if (state.sel && META[state.sel] && META[state.sel].grp === 'vias') select(null);
  tcd4Painel(); tcd4Repintar(); tcd4ReguaVia();
}
function tcd4ReguaVia() {
  const R = document.querySelector('#tc2d .tcregua'); if (!R) return; let b = R.querySelector('.faixa');
  if (!TCD4.faixa) { if (b) b.remove(); R.querySelectorAll('.dec').forEach(x => x.remove()); return; }
  if (!b) { b = document.createElement('div'); b.className = 'faixa'; R.querySelector('.trilho').after(b); }
  const pct = f => ((f - TC_F0) / (TC_F1 - TC_F0) * 100).toFixed(2) + '%';
  b.style.top = pct(TCD4.faixa.a); b.style.height = 'calc(' + pct(TCD4.faixa.b) + ' - ' + pct(TCD4.faixa.a) + ')'; b.style.background = TCD4_COR[TCD4.via] || META[TCD4.via].color;
  R.querySelectorAll('.dec').forEach(x => x.remove());
  if (TCD4.faixa.dec !== null) { const d = document.createElement('div'); d.className = 'dec'; d.style.top = pct(TCD4.faixa.dec); d.textContent = TCD4.faixa.dec >= TC_F1 - 0.6 ? '✕ cruza na medula espinal' : '✕ decussação'; R.appendChild(d); }
}

// ---- teste por clique: os rótulos somem e o painel pede uma estrutura do corte
function tcd4Quiz(on) {
  TCD4.quiz = on ? { ok: 0, feitas: 0, alvo: null, msg: '' } : null; if (on) { TCD4.sind = null; TCD4.via = null; }
  tcd4Painel(); tcd4Pergunta();
}
function tcd4Pergunta() {
  const q = TCD4.quiz, box = document.querySelector('#tc2d .tcq'); if (!box) return;
  if (!q) { box.hidden = true; tcd4Repintar(); return; }
  const N = TC_NIVEIS.find(x => x.k === state.tc.nivel), S = N && tcFace(N);
  const L = S ? Object.keys(S.sec.pres).filter(nm => META[nm] && S.sec.pres[nm].p && (TCD4_ESSENCIAL.has(nm) || /^nu/.test(nm)) && tcd4Cat(nm) !== 'tecido') : [];
  if (L.length < 2) { box.hidden = false; box.innerHTML = 'Poucas estruturas neste corte para o teste: mova a régua.'; return; }
  const resto = L.filter(x => x !== q.alvo); q.alvo = resto[Math.floor(Math.random() * resto.length)];
  box.hidden = false; box.innerHTML = '<b>Clique:</b> ' + esc(META[q.alvo].name) + ' <span class="muted">(' + q.ok + ' de ' + q.feitas + ')</span>' + (q.msg ? '<div class="fb">' + q.msg + '</div>' : '');
  tcd4Repintar();
}
function tcd4Clique(id) {
  const q = TCD4.quiz;
  if (q && q.alvo) {
    q.feitas++; const certo = id === q.alvo || bolPais(id).indexOf(q.alvo) >= 0, txt = (META[q.alvo].f || '').split('. ')[0]; progResposta(q.alvo, certo, 'tronco');
    if (certo) { q.ok++; q.msg = '<span class="ok">Certo.</span> ' + esc(txt) + '.'; }
    else q.msg = '<span class="erro">Não: você clicou em ' + esc(id ? META[id].name : 'nada') + '.</span> ' + esc(META[q.alvo].name) + ': ' + esc(txt) + '.';
    tcd4Pergunta(); return;
  }
  if (id) select(id, { focus: false });
}
// clique no corte 2D: no teste, responde; fora dele, seleciona (como antes)
(function () {
  const el = document.getElementById('tc2d'); if (!el) return;
  el.addEventListener('click', ev => { if (!tcd4Ativo() || !TCD4.quiz || ev.target.closest('.tcdid, .tcregua, .tcopc, .tcfundo')) return; ev.stopImmediatePropagation(); tcd4Clique(tcPicar(ev)); }, true);
  el.addEventListener('mousemove', ev => { if (!tcd4Ativo() || TCD4.quiz || !ev.target.closest('.tcimg')) return; const id = tcPicar(ev); if (id !== TCD4.hover) tcd4Hover(id); });
  el.addEventListener('mouseleave', () => { if (TCD4.hover) tcd4Hover(null); });
})();

// ---- ficha no painel de informação: níveis onde a estrutura aparece e síndromes
function tcd4Onde() {   // índice de presença por parada (preparado aos poucos)
  if (TCD4.onde) return TCD4.onde; TCD4.onde = {};
  let i = 0; const passo = () => { if (i >= TC_PARADAS.length) { TCD4.ondePronto = true; if (state.sel) renderInfo(); return; } const P = TC_PARADAS[i++], pres = bolSecao(0, tcPlano({ f: P.f, res: 0.021 })).pres; TCD4.onde[P.k] = new Set(Object.keys(pres).filter(nm => pres[nm] && pres[nm].p)); tcOcioso(passo); };   // resolução média: na do movimento, os tratos finos sumiam da ponte
  tcOcioso(passo); return TCD4.onde;
}
const _infoD = renderInfo;
renderInfo = function () {
  _infoD();
  if (!tcd4Ativo() || !infoEl) return;
  let h = '';
  if (TCD4.sind) {
    const s = TCD4.sind; h += '<div class="tcsind"><p class="eyebrow">Síndrome alterna do tronco</p><h3>Síndrome de ' + esc(s.nome) + '</h3><p><b>Lesão:</b> ' + esc(s.lugar) + '. <b>Vaso:</b> ' + esc(s.vaso) + '.</p><ul>' +
      s.sinais.map(q => '<li><b>' + esc(q[0]) + ':</b> ' + esc(tcd4ComLado(q[1])) + '</li>').join('') + '</ul><p class="tclado">Lado da lesão: <button type="button" class="chipmini" data-tladoi="D" aria-pressed="' + (TCD4.lado === 'D') + '">Direito</button> <button type="button" class="chipmini" data-tladoi="E" aria-pressed="' + (TCD4.lado === 'E') + '">Esquerdo</button></p><p class="muted">As estruturas lesadas estão acesas em vermelho no corte. ' + (TCD4.lado === 'D' ? 'A direita do paciente fica à esquerda da tela.' : 'A esquerda do paciente fica à direita da tela.') + ' ' + esc(s.nota) + ' Machado, Neuroanatomia Funcional, 4ª ed., cap. 19, ' + esc(s.pg) + '; texto do Mímir.</p></div>';
  } else if (state.sel && META[state.sel]) {
    const id = state.sel, onde = tcd4Onde(), em = TC_PARADAS.filter(P => onde[P.k] && (onde[P.k].has(id) || [...onde[P.k]].some(nm => bolPais(nm).indexOf(id) >= 0)));
    const nomes = typeof NOMES !== 'undefined' && NOMES[id] ? NOMES[id] : null;
    if (nomes && !infoEl.querySelector('.nomes')) h += '<p class="muted" style="font-size:12.5px"><b>Latim:</b> ' + esc(nomes[0]) + (nomes[1] ? ' · <b>inglês:</b> ' + esc(nomes[1]) : '') + '</p>';
    if (em.length) h += '<p style="font-size:12.5px"><b>Aparece também em:</b> ' + em.map(P => '<button type="button" class="chipmini" data-tir="' + P.k + '">' + esc(P.curto) + '</button>').join(' ') + '</p>';
    const ss = Object.keys(TCD4_SIND).filter(k => TCD4_SIND[k].ids.indexOf(id) >= 0);
    if (ss.length) h += '<p style="font-size:12.5px"><b>Entra nas síndromes:</b> ' + ss.map(k => '<button type="button" class="chipmini" data-tsi="' + k + '">' + esc(TCD4_SIND[k].nome) + '</button>').join(' ') + '</p>';
    if (META[id].col) h += '<p class="muted" style="font-size:12.5px"><b>Coluna funcional:</b> ' + esc(META[id].col) + ' (Machado, cap. 17).</p>';
  }
  if (!h) return;
  const d = document.createElement('div'); d.className = 'tcd4info'; d.innerHTML = h; infoEl.prepend(d);
  d.querySelectorAll('[data-tir]').forEach(b => b.addEventListener('click', () => setCorteTronco(b.dataset.tir)));
  d.querySelectorAll('[data-tladoi]').forEach(b => b.addEventListener('click', () => tcd4Lado(b.dataset.tladoi)));
  d.querySelectorAll('[data-tsi]').forEach(b => b.addEventListener('click', () => tcd4Sindrome(b.dataset.tsi)));
};

// ---- janela do corte que acompanha o tronco: caixa do próprio tronco (sem raízes de nervos e sem o pedúnculo
// cerebelar médio, que se abre para o cerebelo), com folga; a mudança entre alturas é suavizada
function tcd4Alvo(S) {
  if (S._alvo) return S._alvo;
  const sec = S.sec, NX = sec.NX, NY = sec.NY, res = 13 / NX; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  for (let y = 0; y < NY; y += 2) for (let x = 0; x < NX; x += 2) { const v = sec.id[y * NX + x]; if (!v) continue; const nm = BOL_IDS[v], g = META[nm] && META[nm].grp; if (g === 'nc' && !/^nu/.test(nm) || g === 'ped' || g === 'vias' || g === 'vent' || nm === 'cerebelo' || /^cb_/.test(nm)) continue; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return (S._alvo = { cx: 0, cy: 1.4, lado: 6.4 });
  const cx = -6.5 + (x0 + x1) / 2 * res, cy = 6.2 - (y0 + y1) / 2 * res, lado = Math.max(2.2, Math.min(6.4, Math.max(x1 - x0, y1 - y0) * res * 1.06));
  return (S._alvo = { cx: 0 * cx, cy, lado });   // centro horizontal na linha média (o corte é simétrico)
}
function tcd4Caixa(S, final) {
  const a = tcd4Alvo(S), c = TCD4.cx || (TCD4.cx = Object.assign({}, a)), k = final ? 1 : 0.35;
  c.cx += (a.cx - c.cx) * k; c.cy += (a.cy - c.cy) * k; c.lado += (a.lado - c.lado) * k;
  const res = 13 / S.sec.NX, l = Math.round(c.lado / res);
  S.caixa = { c0: Math.round((c.cx - c.lado / 2 + 6.5) / res), r0: Math.round((6.2 - (c.cy + c.lado / 2)) / res), w: l, h: l }; if (!S.vis) S.vis = document.createElement('canvas');
}
// ---- ligações: o painel e os rótulos acompanham cada desenho do corte
const _r2dD = tcRender2D;
tcRender2D = function () { if (tcd4Ativo()) { const N = TC_NIVEIS.find(q => q.k === state.tc.nivel); if (N && !N.medula) tcd4Caixa(tcFace(N), !(TCF.arrasto || TCF.anim)); } _r2dD(); tcd4Orientacao(); tcd4Painel(); tcd4Rotulos(); if (TCD4.faixa) tcd4ReguaVia(); };
const _sairD = tcSair;
tcSair = function () { TCD4.sind = null; TCD4.via = null; TCD4.faixa = null; TCD4.quiz = null; TCD4.hover = null; _sairD(); const p = document.querySelector('#tc2d .tcdid'); if (p) p.hidden = true; const o = document.querySelector('#tc2d .tcori'); if (o) o.hidden = true; };
// no teste, ao mudar de nível, uma pergunta nova
const _mostrarD = tcMostrarF;
tcMostrarF = function (f, final) { const k0 = state.tc.nivel; _mostrarD(f, final); if (final && TCD4.quiz && state.tc.nivel !== k0) tcd4Pergunta(); };
// as cores da legenda são as mesmas do 3D: as vias ganham as cores por sistema no atlas todo
['v_cs', 'v_cn', 'v_lm', 'v_st', 'v_aud', 'v_vest'].forEach(id => { if (META[id] && TCD4_COR[id]) META[id].color = TCD4_COR[id]; });
if (/debug/.test(location.hash)) window.tcd4Debug = { TCD4, tcd4Lado, tcd4Sindrome, tcd4Via, tcd4Quiz, tcd4Clique, tcd4Rotulos, TCD4_SIND };
