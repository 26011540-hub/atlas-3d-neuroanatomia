/* ===== TRONCO E MEDULA: leitura e espaço (visual, 12/2026) =====
   - O corte ocupa o palco; embaixo, uma barra fina (corte anterior e próximo, medula, opções). Em palco largo (1250 px ou
     mais) o 3D continua ao lado; em palco menor, "Ver em 3D" volta a ele.
   - Espessura, fundo da RM, camadas, vias, síndromes e editor ficam numa gaveta, fechada por padrão.
   - Nomes em colunas medidas (ou números, em tela estreita), em tamanho fixo, na cor da estrutura; a lista ao lado é
     agrupada por tipo, com as mesmas cores e números.
   - Escolher uma estrutura acende e esmaece o resto (a pintura fica em 14-cortes-tronco5-didatica.js). */
const TCL = { aberto: false };
const TCL_SEQ = TC_PARADAS.map(p => p.k).concat(['mc', 'mt', 'ml']);
const tclNivel = () => TC_NIVEIS.find(q => q.k === state.tc.nivel) || null;
const tclEstreito = () => stageEl.clientWidth < 620;
const tclDuplo = () => stageEl.clientWidth >= 1250;

// ---- grupos da lista
const TCL_GRUPOS = { nucNC: 'Núcleos dos nervos cranianos', nucOutros: 'Outros núcleos', asc: 'Vias ascendentes', desc: 'Vias descendentes', fib: 'Outras fibras e pedúnculos', nervos: 'Raízes dos nervos', vent: 'Ventrículos', cinz: 'Substância cinzenta', fun: 'Funículos e comissura', partes: 'Partes e relevos', vasos: 'Vasos' };
const TCL_MED = { me_cant: 'cinz', me_cpost: 'cinz', me_clat: 'cinz', me_zint: 'cinz', me_canal: 'cinz', me_fgr: 'asc', me_fcu: 'asc', me_stl: 'asc', me_sta: 'asc', me_ecp: 'asc', me_eca: 'asc', me_csl: 'desc', me_csa: 'desc', me_fant: 'fun', me_flat: 'fun', me_fpost: 'fun', me_comb: 'fun', me_fma: 'partes' };
function tclGrupo(id) {
  if (TCL_MED[id]) return TCL_MED[id]; const g = META[id] ? META[id].grp : '';
  if (g === 'art' || g === 'ven') return 'vasos';
  const c = tcd4Cat(id); if (c === 'nucNC' || c === 'nucOutros' || c === 'nervos' || c === 'vent') return c;
  if (id === 'pcs' || id === 'pcm' || id === 'pci' || id === 'flm' || id === 'ctrap') return 'fib';
  if (TCD4_DESC.indexOf(id) >= 0) return 'desc'; if (TCD4_ASC.indexOf(id) >= 0) return 'asc';
  return 'partes';
}
function tclCor(id) { return TCD4_COR[id] || (META[id] ? META[id].color : '#cccccc'); }
// estruturas do corte: as do gabarito do nível e os núcleos e tratos que o plano atravessa, em ordem de grupo
function tclLista(N) {
  if (!N) return []; const S = tcFace(N); if (!S || !S.sec) return []; if (S._lista) return S._lista;
  let L = tcLista(N).filter(id => id !== 'cerebelo' && id !== 'vermis');
  if (!N.medula) { const res = 13 / S.sec.NX, minA = 0.6 / (res * res * 100), P = S.sec.pres; Object.keys(P).forEach(nm => { if (L.indexOf(nm) >= 0 || !META[nm] || !P[nm].p || P[nm].area < minA) return; const c = tcd4Cat(nm); if (c === 'nucNC' || c === 'nucOutros' || TCD4_ESSENCIAL.has(nm)) L.push(nm); }); }
  const ord = Object.keys(TCL_GRUPOS); L = L.map((id, i) => [ord.indexOf(tclGrupo(id)), i, id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(q => q[2]);
  return S.baixa ? L : (S._lista = L);
}
const _infoTcl = renderTcInfo;
renderTcInfo = function () {
  if (state.tc.quiz) return _infoTcl();
  const N = tclNivel(); if (!N) return _infoTcl(); const lista = tclLista(N), G = {}; lista.forEach((id, i) => { const q = tclGrupo(id); (G[q] || (G[q] = [])).push([id, i + 1]); });
  let h = '<p class="eyebrow">' + (N.medula ? 'Medula espinal' : 'Tronco encefálico') + '</p><h2>' + esc(N.nome) + '</h2><p class="muted">Toque numa estrutura, no corte ou aqui: ela acende e o resto esmaece.</p><div class="bolsis">' +
    Object.keys(TCL_GRUPOS).filter(q => G[q]).map(q => '<section><h4>' + TCL_GRUPOS[q] + '</h4>' + G[q].map(([id, n]) => '<button type="button" data-tid="' + id + '"><i style="background:' + tclCor(id) + '"></i><span class="n">' + n + '</span>' + esc(bolNome(id)) + '</button>').join('') + '</section>').join('') + '</div>';
  if (!N.medula) h += '<p class="onde-rot">Síndromes alternas</p><div class="onde-chips">' + Object.keys(TCD4_SIND).map(k => '<button type="button" class="chipbtn" data-tsl="' + k + '">' + esc(TCD4_SIND[k].nome) + '</button>').join('') + '</div>';
  h += '<div class="btnrow"><button class="btn" type="button" id="tcTeste">Testar este corte</button></div>';
  if (!N.medula) { const fora = N.gab.filter(id => META[id] && lista.indexOf(id) < 0 && id !== 'cerebelo' && id !== 'vermis'); if (fora.length) h += '<p class="muted" style="font-size:12.5px">Costumam ser pedidas neste nível, mas ficam fora deste plano no modelo: ' + fora.map(bolNome).map(esc).join(', ') + '.</p>'; h += '<p class="muted" style="font-size:12.5px">Peças reais: <a href="https://anatpat.unicamp.br/bineucerebelotronco.html" target="_blank" rel="noopener">série axial de cerebelo e tronco, Unicamp ↗</a></p>'; }
  else h += '<p class="muted" style="font-size:12.5px">Esquema idealizado (Machado, caps. 4 e 13; Notas, p. 18). Posterior em cima.</p>';
  infoEl.innerHTML = h;
  infoEl.querySelectorAll('[data-tid]').forEach(b => b.addEventListener('click', () => select(b.dataset.tid, { focus: false })));
  infoEl.querySelectorAll('[data-tsl]').forEach(b => b.addEventListener('click', () => tcd4Sindrome(b.dataset.tsl)));
  infoEl.querySelector('#tcTeste').addEventListener('click', () => { state.tc.quiz = { ok: 0, feitas: 0, alvo: null }; tcPergunta(); });
};

// ---- barra de baixo: o painel antigo vira uma linha
function tclBarra() {
  const p = document.getElementById('tipainel'); if (!p || p.dataset.tcl) return; p.dataset.tcl = '1';
  const L = p.querySelectorAll(':scope > .lin'), por = s => [...L].find(l => l.querySelector(s));
  const partes = por('[data-tip]'), vista = por('[data-tiv]'), nervos = por('[data-nm]'), cortes = por('[data-tc="cs"]'), med = por('[data-tc="mc"]');
  partes.classList.add('tcl-extra'); cortes.classList.add('tcl-extra'); vista.classList.add('tcl-a'); nervos.classList.add('tcl-a'); med.classList.add('tcl-m');
  const sem = med.querySelector('[data-tc=""]'); sem.classList.add('hud-oculto');
  const abre = document.createElement('div'); abre.className = 'lin tcl-a'; abre.innerHTML = '<button type="button" id="tclAbrir" class="forte">Ver os cortes</button>'; vista.before(abre);
  const nav = document.createElement('div'); nav.className = 'lin tcl-b tcl-nav'; nav.innerHTML = '<button type="button" id="tclAnt" aria-label="Corte acima">▲</button><button type="button" id="tclProx" aria-label="Corte abaixo">▼</button><b id="tclNome"></b><input type="range" id="tclFaixa" min="' + TC_F0 + '" max="' + TC_F1 + '" step="0.25" aria-label="Altura do corte no tronco">'; abre.before(nav);
  const fim = document.createElement('div'); fim.className = 'lin tcl-fim'; fim.innerHTML = '<button type="button" id="tclMed" class="tcl-b" title="Cortes da medula: cervical, torácica e lombar">Medula</button><button type="button" id="tcl3d" class="tcl-b" title="Alterna entre o corte e o mesmo corte no modelo">Ver em 3D</button><button type="button" id="tclInt" class="tcl-b" title="Fecha o corte e volta ao tronco em 3D">Tronco inteiro</button><button type="button" id="tclOp" aria-expanded="false">Opções ▸</button>'; p.appendChild(fim);
  const $t = s => p.querySelector(s);
  $t('#tclAbrir').addEventListener('click', () => setCorteTronco(TCL.ultimo || 'cs'));
  $t('#tcl3d').addEventListener('click', () => { TCL.ver3d = !TCL.ver3d; tclLayout(); marca(); });
  $t('#tclInt').addEventListener('click', () => { TCL.ver3d = false; setCorteTronco(''); });
  $t('#tclMed').addEventListener('click', () => { TCL.ver3d = false; setCorteTronco((tclNivel() || {}).medula ? (TCL.tronco || 'cs') : 'mc'); });
  const passo = d => { const N = state.tc.nivel; let i = TCL_SEQ.indexOf(N); if (i < 0) { const f = state.tc.f; i = d > 0 ? TC_PARADAS.findIndex(q => q.f > f + 0.05) : TC_PARADAS.filter(q => q.f < f - 0.05).length - 1; if (i < 0) i = d > 0 ? 10 : 0; } else i = Math.max(0, Math.min(TCL_SEQ.length - 1, i + d)); setCorteTronco(TCL_SEQ[i]); };
  $t('#tclAnt').addEventListener('click', () => passo(-1)); $t('#tclProx').addEventListener('click', () => passo(1));
  const fx = $t('#tclFaixa'); fx.addEventListener('input', () => { TCF.arrasto = true; if (TCF.anim) cancelAnimationFrame(TCF.anim); if (!TCF.on) tcEntrar(+fx.value, false); tcMostrarF(+fx.value, false); }); fx.addEventListener('change', () => { TCF.arrasto = false; tcMostrarF(+fx.value, true); });
  $t('#tclOp').addEventListener('click', () => { if (state.tc.nivel) TCL.aberto = !TCL.aberto; else p.classList.toggle('compacto'); tclLayout(); });
  p.classList.add('compacto');
}
// ---- gaveta de ajustes dentro do painel do corte
function tclGaveta() {
  const el = document.getElementById('tc2d'); if (!el) return; let g = el.querySelector('.tcgaveta');
  if (!g) {
    g = document.createElement('div'); g.className = 'tcgaveta'; g.setAttribute('role', 'region'); g.setAttribute('aria-label', 'Opções do corte'); el.appendChild(g);
    const c = document.createElement('div'); c.className = 'tccab'; el.prepend(c); c.appendChild(el.querySelector('.tct'));
  }
  const s0 = el.querySelector('.tcs'); if (s0 && g.previousElementSibling !== el.querySelector('.tccorpo')) { const c0 = el.querySelector('.tccorpo'); if (c0) c0.after(g); }
  const cab = el.querySelector('.tccab'), seg = el.querySelector('.tcfundo'), corpo = el.querySelector('.tccorpo');
  if (seg && seg.parentNode !== cab) cab.appendChild(seg);
  ['.tcopc', '.tcjanela', '.tccbarra', '.tcdid'].forEach(s => { const x = el.querySelector(s); if (x && x.parentNode !== g) g.appendChild(x); });
  const q = el.querySelector('.tcq'); if (q && q.parentNode !== el) cab.after(q);
  const d = g.querySelector('details.tcmais'); if (d && !d.open) d.open = true;
  [...el.children].filter(x => x.tagName === 'BUTTON').forEach(x => g.prepend(x));
  if (corpo && corpo.nextElementSibling !== el.querySelector('.tcdica')) corpo.after(el.querySelector('.tcdica'));
}
// ---- medidas: painel do corte entre a barra de cima e a de baixo; peça do maior tamanho que couber com os nomes
function tclLayout() {
  const p = document.getElementById('tipainel'), el = document.getElementById('tc2d'); if (!p || !el) return;
  const N = state.troncoIso ? tclNivel() : null; stageEl.classList.toggle('em-corte', !!N); const v3 = !!N && !N.medula && !tclDuplo() && !!TCL.ver3d; stageEl.classList.toggle('so-corte', !!N && !v3 && (!tclDuplo() || !!N.medula)); stageEl.classList.toggle('corte-3d', v3); stageEl.classList.toggle('em-medula', !!N && !!N.medula); stageEl.classList.toggle('em-tronco', !!state.troncoIso);
  if (N) { p.classList.add('compacto'); if (TCL_SEQ.indexOf(N.k) >= 0) { TCL.ultimo = N.k; if (!N.medula) TCL.tronco = N.k; } const b3 = p.querySelector('#tcl3d'); b3.textContent = v3 ? 'Ver o corte' : 'Ver em 3D'; b3.hidden = tclDuplo() || !!N.medula; p.querySelector('#tclMed').setAttribute('aria-pressed', N.medula ? 'true' : 'false'); }
  const op = p.querySelector('#tclOp'); if (op) { const ab = N ? TCL.aberto : !p.classList.contains('compacto'); op.textContent = ab ? 'Opções ▾' : 'Opções ▸'; op.setAttribute('aria-expanded', ab ? 'true' : 'false'); }
  if (!N) { el.removeAttribute('style'); return; }
  tclGaveta(); el.classList.toggle('aberta', TCL.aberto);
  const nm = p.querySelector('#tclNome'); if (nm) nm.textContent = (TC_PARADAS.find(q => q.k === N.k) || {}).curto || { mc: 'Medula cervical', mt: 'Medula torácica', ml: 'Medula lombar' }[N.k] || N.nome;
  const fx = p.querySelector('#tclFaixa'); if (fx) { fx.disabled = !!N.medula; if (!N.medula && document.activeElement !== fx) fx.value = state.tc.f; }
  const i = TCL_SEQ.indexOf(N.k); p.querySelector('#tclAnt').disabled = i === 0; p.querySelector('#tclProx').disabled = i === TCL_SEQ.length - 1;
  const rs = stageEl.getBoundingClientRect(), rp = p.getBoundingClientRect(), sd = document.querySelector('.side'); let base = rp.height ? rs.bottom - rp.top + 8 : 10;
  if (sd && sd.dataset.folha === 'meia' && window.innerWidth < 900) base = rs.bottom - (window.innerHeight * 0.48 - 60);   // celular com a ficha aberta: o corte cabe acima dela
  el.style.top = (window.innerWidth < 900 ? 8 : bolTopo() + 4) + 'px'; el.style.bottom = Math.max(8, base) + 'px'; el.style.right = window.innerWidth < 900 ? '6px' : '10px';
  el.style.left = tclDuplo() && !N.medula ? Math.round(stageEl.clientWidth * 0.3) + 'px' : el.style.right; el.style.width = 'auto'; el.style.height = 'auto'; if (v3) el.style.top = 'auto';
  if (v3) return;
  tclPeca(N); tcd4Rotulos();
}
const tclNomeCurto = nm => { const t = nomeL(nm).split(':')[0].replace(/^Núcleo d[oa]s? /, 'N. ').replace(/^Núcleos? /, 'N. ').replace(/^Tratos? /, 'Tr. ').replace(/^Fascículo /, 'Fasc. ').replace(/^Pedúnculo cerebelar /, 'Ped. cerebelar ').replace(/^Substância cinzenta /, 'Cinzenta ').replace(/ \(corno\)/, ''); return t.length > 27 ? t.slice(0, 26) + '…' : t; };
// espaço que sobra para a peça com as duas colunas de nomes; se for pouco, entram os números
function tclLivre(N) { const b = document.querySelector('#tc2d .tcimg'), m = Math.max(60, ...tclIds(N).map(id => bolMede(tclNomeCurto(id)))); return (b ? b.clientWidth : 0) - 2 * (m + 30); }
const tclNumeros = () => { const N = tclNivel(); return tclEstreito() && stageEl.clientWidth < 560 || !N || tclLivre(N) < 260; };
function tclIds(N) { const L = tclLista(N); if (N.medula) return L; return L.filter(nm => { const c = tcd4Cat(nm); return (c === 'tecido' ? TCD4_ESSENCIAL.has(nm) : TCD4.cam[c] !== false) && (TCD4.nivelRot === 'completo' || TCD4_ESSENCIAL.has(nm) || /^nu/.test(nm) || c === 'nervos'); }); }
function tclPeca(N) {
  const el = document.getElementById('tc2d'), box = el.querySelector('.tcimg'), rm = el.querySelector('.tcrm');
  [box, rm].forEach(b => { if (!b || b.hidden) return; const cv = b.querySelector('canvas'); if (!cv) return; const W = b.clientWidth, H = b.clientHeight - 26; if (W < 20 || H < 20) return;
    let livre = W - 8; if (b === box && !tclNumeros() && TCD4.cam.rotulos && !TCD4.quiz && !state.tc.quiz) livre = tclLivre(N);
    const lado = Math.max(120, Math.min(livre, H)); cv.style.width = cv.style.height = lado + 'px'; cv.style.maxHeight = 'none'; cv.style.margin = 'auto'; cv.style.flex = 'none'; });
}
// ---- nomes ou números por cima do corte, em tamanho fixo
tcd4Rotulos = function () {
  const el = document.getElementById('tc2d'); if (!el) return; const box = el.querySelector('.tcimg'); if (!box) return; let svg = box.querySelector('svg.tcrot'); const ori = el.querySelector('.tcori'), N = tclNivel();
  if (ori) ori.hidden = !N;
  if (!N || box.hidden || !TCD4.cam.rotulos || TCD4.quiz || state.tc.quiz) { if (svg) svg.innerHTML = ''; if (!N || box.hidden) return; }
  const S = tcFace(N); if (!S.caixa || !S.vis || !S.vis.isConnected) return;
  if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'tcrot'); box.appendChild(svg); svg.addEventListener('click', ev => { const g = ev.target.closest('.rt'); if (g) { ev.stopPropagation(); tcd4Clique(g.dataset.id); } }); svg.addEventListener('mouseover', ev => { const g = ev.target.closest('.rt'); if (tcd4Ativo()) tcd4Hover(g ? g.dataset.id : null); }); svg.addEventListener('mouseleave', () => { if (tcd4Ativo()) tcd4Hover(null); }); }
  const W = box.clientWidth, H = box.clientHeight, cx = S.caixa, rc = S.vis.getBoundingClientRect(), rb = box.getBoundingClientRect(), lado = Math.min(rc.width, rc.height), ox = rc.left - rb.left + (rc.width - lado) / 2, oy = rc.top - rb.top + (rc.height - lado) / 2, sec = S.sec;
  if (ori) { const s = { d: [ox + lado / 2, oy - 2], v: [ox + lado / 2, oy + lado + 10], e: [ox + 8, oy + 12], r: [ox + lado - 8, oy + 12] }; Object.keys(s).forEach(k => { const q = ori.querySelector('.' + k); if (q) q.style.cssText = 'left:' + s[k][0] + 'px;top:' + s[k][1] + 'px;right:auto;bottom:auto;transform:translate(-50%,-50%)'; }); if (N.medula) { ori.querySelector('.d').textContent = 'Posterior'; ori.querySelector('.v').textContent = 'Anterior'; } else { ori.querySelector('.d').textContent = 'Dorsal'; ori.querySelector('.v').textContent = 'Ventral'; } }
  if (!TCD4.cam.rotulos || TCD4.quiz || state.tc.quiz) return;
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
  const num = {}; tclLista(N).forEach((id, i) => { num[id] = i + 1; });
  const meio = ox + lado / 2, pts = []; tclIds(N).forEach(nm => { const q = sec.pres[nm]; if (!q || !q.p) return; pts.push({ nm, c: q.p[0], r: q.p[1] }); }); pts.sort((a, b) => a.r - b.r);
  const tem = (nm, c, r) => { const v = sec.id[r * sec.NX + c]; if (!v) return false; const q = BOL_IDS[v]; return q === nm || bolPais(q).indexOf(nm) >= 0; };
  let alt = 0; pts.forEach(p => { const central = Math.abs(p.c - sec.NX / 2) < sec.NX * 0.006; if (!central && !tclNumeros()) { const l = p.c < sec.NX / 2 ? 0 : 1; if (l !== alt) { const m = sec.NX - 1 - p.c; if (tem(p.nm, m, p.r)) p.c = m; } } alt = 1 - alt; p.x = ox + (p.c + 0.5 - cx.c0) / cx.w * lado; p.y = oy + (p.r + 0.5 - cx.r0) / cx.h * lado; p.lado = central ? alt : (p.x < meio ? 0 : 1); });
  const L = pts.filter(p => p.x > ox && p.x < ox + lado && p.y > oy && p.y < oy + lado), aceso = nm => state.sel === nm || TCD4.hover === nm; let h = '', f = '';
  if (tclNumeros()) {
    const R = 9.5, po = [];
    L.forEach(p => { let x = p.x, y = p.y, d = 0; for (let t = 0; t < 70 && (po.some(q => Math.hypot(q[0] - x, q[1] - y) < R * 2.08) || x < R + 1 || x > W - R - 1); t++) { d = R * (1.3 + t * 0.17); x = p.x + Math.cos(t * 2.4) * d; y = p.y + Math.sin(t * 2.4) * d; } po.push([x, y]); const on = aceso(p.nm), cor = on ? '#ffd23f' : bolCorClara(tclCor(p.nm)), ln = 'x1="' + p.x.toFixed(1) + '" y1="' + p.y.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"';
      if (d) h += '<line ' + ln + ' stroke="#10181b" stroke-width="2.8"/><line ' + ln + ' stroke="' + cor + '" stroke-width="1.4"/><circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="2.2" fill="' + cor + '" stroke="#10181b" stroke-width=".8"/>';
      f += '<g class="rt num' + (on ? ' on' : '') + '" data-id="' + p.nm + '"><title>' + esc(bolNome(p.nm)) + '</title><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + R + '" fill="' + (on ? '#ffd23f' : '#10181b') + '" stroke="' + cor + '" stroke-width="2"/><text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle" fill="' + (on ? '#10181b' : '#fff') + '">' + num[p.nm] + '</text></g>'; });
  } else {
    const passo = Math.min(18, (H - 16) / Math.max(1, Math.ceil(L.length / 2)));
    [0, 1].forEach(i => { const C = L.filter(p => p.lado === i).sort((a, b) => a.y - b.y); let y = 12; C.forEach(p => { p.ly = Math.max(y, Math.min(H - 10, p.y)); y = p.ly + passo; }); for (let k = C.length - 1, lim = H - 10; k >= 0; k--) { C[k].ly = Math.min(C[k].ly, lim); lim = C[k].ly - passo; }
      const lx = i ? ox + lado + 6 : ox - 6;
      C.forEach(p => { const on = aceso(p.nm), cor = on ? '#ffd23f' : bolCorClara(tclCor(p.nm)), t = tclNomeCurto(p.nm), w = bolMede(t), sx = i ? lx + 4 : lx - 4, pl = p.x.toFixed(1) + ',' + p.y.toFixed(1) + ' ' + (i ? lx - 8 : lx + 8) + ',' + p.ly.toFixed(1) + ' ' + lx + ',' + p.ly.toFixed(1);
        h += '<g class="rt' + (on ? ' on' : '') + '" data-id="' + p.nm + '"><title>' + esc(bolNome(p.nm)) + '</title><polyline points="' + pl + '" class="sob"/><polyline points="' + pl + '" fill="none" stroke="' + cor + '" stroke-width="' + (on ? 2 : 1.3) + '"/><circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="2.8" fill="' + cor + '" stroke="#10181b" stroke-width="1"/><rect class="fundo" x="' + (i ? sx - 6 : sx - 12 - w).toFixed(1) + '" y="' + (p.ly - 8).toFixed(1) + '" width="' + (w + 18).toFixed(1) + '" height="16" rx="5"/><rect x="' + (sx - 4) + '" y="' + (p.ly - 4).toFixed(1) + '" width="8" height="8" rx="2" fill="' + cor + '"/><text x="' + (i ? sx + 8 : sx - 8) + '" y="' + (p.ly + 4).toFixed(1) + '" text-anchor="' + (i ? 'start' : 'end') + '" fill="' + (on ? '#ffd23f' : '#eaf4f6') + '">' + esc(t) + '</text></g>'; }); });
  }
  svg.innerHTML = h + f;
};
// ---- ligações
tcDuplo = function (on) {
  stageEl.classList.toggle('tcduplo', !!on); const w = stageEl.clientWidth, h = stageEl.clientHeight; TCD.offset = on && tclDuplo() ? Math.round(w * 0.35) : 0;
  if (TCD.offset) camera.setViewOffset(w, h, TCD.offset, 0, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix(); marca();
};
const _r2dTcl = tcRender2D;
tcRender2D = function () { _r2dTcl(); if (state.tc.nivel) { if (!tcd4Ativo()) { tcd4Orientacao(); } tclLayout(); } };
const _corteTcl = setCorteTronco;
setCorteTronco = function (k) { _corteTcl(k); tclLayout(); };
const _isoTcl = setTroncoIso;
setTroncoIso = function (on) { _isoTcl(on); tclLayout(); };
document.querySelectorAll('[data-tc]').forEach(b => b.addEventListener('click', () => requestAnimationFrame(tclLayout)));
tclBarra();
if (window.ResizeObserver) { let t = 0; new ResizeObserver(() => { if (!state.troncoIso) return; clearTimeout(t); t = setTimeout(() => { if (!state.troncoIso) return; if (TCF.on) tcDuplo(true); tclLayout(); }, 120); }).observe(stageEl); }
if (/debug/.test(location.hash)) window.tclDebug = { TCL, tclLayout, tclLista };
