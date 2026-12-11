/* ===== CORTES DO TRONCO: NAVEGAÇÃO CONTÍNUA E VISTA DUPLA (Parte C, Etapa 2: fluidez) =====
   - Régua contínua do diencéfalo à decussação das pirâmides, com as 10 paradas clássicas marcadas (acrescenta istmo e
     bulbo médio aos 8 níveis que já existiam). Arrastar a régua, rolar o mouse sobre o corte, as setas do teclado ou a
     alça do plano no 3D movem o corte; clicar numa parada leva até ela com transição suave.
   - Vista dupla: à esquerda o tronco em 3D, cortado no plano, com a parte de cima em fantasma translúcido e o plano
     marcado; à direita a bolacha em 2D. Os dois andam juntos.
   - Fluidez: durante o movimento as faces são calculadas em resolução reduzida e guardadas (cache com limite), as
     vizinhas são preparadas quando o navegador está ocioso; a face em resolução cheia só é calculada quando o corte
     para. A RM usa uma pilha de cortes a cada 0,25 unidade do eixo (scripts/process/bolachas_tronco_pilha.py),
     carregando os vizinhos antes. */
// ---- duas paradas novas (posições no modelo a conferir: REVISAR.md)
TC_NIVEIS.splice(TC_NIVEIS.findIndex(q => q.k === 'ps'), 0, { k: 'is', nome: 'Istmo do encéfalo (transição mesencéfalo–ponte)', f: 4.0, fonte: 'Machado; posição no modelo a conferir', gab: ['pcs', 'veusup', 'nc4', 'colinf', 'locus', 'aqueduto', 'v4', 'v_lm', 'flm', 'pedunc', 'mesenc', 'ponte', 'freticular'].filter(id => META[id]) });
TC_NIVEIS.splice(TC_NIVEIS.findIndex(q => q.k === 'bf'), 0, { k: 'bm', nome: 'Bulbo médio', f: 26.5, fonte: 'Machado; posição no modelo a conferir', gab: ['nuoliva', 'oliva', 'piramide', 'nu12', 'nc12', 'nudx', 'nusol', 'nuamb', 'nuesp5', 'v_lm', 'flm', 'pci', 'v4', 'bulbo', 'freticular'].filter(id => META[id]) });
const TC_PARADAS = [['cs', 'Colículo superior'], ['ci', 'Colículo inferior'], ['is', 'Istmo'], ['ps', 'Ponte alta'], ['pm', 'Ponte média'], ['pi', 'Ponte baixa (VI–VII)'], ['ba', 'Bulbo alto (oliva)'], ['bm', 'Bulbo médio'], ['bf', 'Decussação dos lemniscos'], ['dp', 'Decussação das pirâmides']]
  .map(([k, curto]) => ({ k, curto, f: TC_NIVEIS.find(q => q.k === k).f }));
const TC_F0 = -1.5, TC_F1 = 31.5;   // do diencéfalo (acima do colículo superior) ao fim da decussação das pirâmides
const TC_LIVRE = { k: 'livre', nome: '', f: 0, fonte: 'modelo', gab: [] }; TC_NIVEIS.push(TC_LIVRE);

// ---- eixo do tronco com extrapolação nas pontas (eixoTronco para no primeiro e no último ponto do perfil)
const TC_PERF = MARCOS.tronco.perfil, TC_NP = TC_PERF.length - 1;
// Do diencéfalo à ponte alta a face ventral engana o eixo: ela recua na fossa interpeduncular, atrás da ponte, e o plano
// saía inclinado ao contrário (colículo superior e núcleo rubro nunca caíam no mesmo corte). Ali o plano tem inclinação
// fixa, a mesma dos cortes da RM (18 graus, eixo MNI 17:38 levado ao modelo), e desce pelos marcos do próprio modelo:
// f -> distância ao longo do eixo. Entre a ponte alta (5,5) e a média (13) ele se une, sem salto, ao eixo antigo.
const TC_INC = Math.atan2(0.31, 0.951), TC_ALT = [[-1.5, -0.5], [0.5, -1.15], [2.6, -1.75], [4, -2.1], [5.5, -2.5]], TC_JUNTA = 13;
const tcEixoAlto = f => {
  const n = [Math.cos(TC_INC), Math.sin(TC_INC)], L = TC_ALT, i = Math.max(0, Math.min(L.length - 2, L.findIndex(q => q[0] > f) < 0 ? L.length - 2 : L.findIndex(q => q[0] > f) - 1));
  const s = L[i][1] + (L[i + 1][1] - L[i][1]) * (f - L[i][0]) / (L[i + 1][0] - L[i][0]), t = -0.333;   // t: distância do centro à face ventral
  return { V: [0, n[0] * s + n[1] * t, n[1] * s - n[0] * t], ang: TC_INC };
};
function tcEixoF(f) {
  if (f < TC_JUNTA) {
    let e = tcEixoAlto(Math.min(f, 5.5)), V = e.V, ang = e.ang;
    if (f > 5.5) { const b = eixoTronco(TC_JUNTA), k = (f - 5.5) / (TC_JUNTA - 5.5), ab = Math.atan2(b.cr[2], b.cr[1]); V = [0, V[1] + (b.V[1] - V[1]) * k, V[2] + (b.V[2] - V[2]) * k]; ang += (ab - ang) * k; }
    return { V, cr: [0, Math.cos(ang), Math.sin(ang)], dor: [0, Math.sin(ang), -Math.cos(ang)] };
  }
  if (f <= TC_NP) return eixoTronco(f);
  const fim = f > TC_NP, e = eixoTronco(fim ? TC_NP : 0), a = TC_PERF[fim ? TC_NP : 0], b = TC_PERF[fim ? TC_NP - 1 : 1], L = Math.hypot(a[0] - b[0], a[1] - b[1]), d = fim ? -(f - TC_NP) : -f;
  return { V: [0, e.V[1] + e.cr[1] * d * L, e.V[2] + e.cr[2] * d * L], cr: e.cr, dor: e.dor };
}
tcPlano = function (N) {
  const e = tcEixoF(N.f), p = 0.9, O = [0, e.V[1] + e.dor[1] * p, e.V[2] + e.dor[2] * p];
  return { O, n: e.cr, u: [1, 0, 0], v: e.dor, X0: -6.5, X1: 6.5, Y0: -1.6, Y1: 6.2, RES: N.res || (BOL_TOQUE ? 0.012 : 0.008), filtro: m => TC_GR[META[m.userData.id].grp] && !/^(vlat|v_papez$|v_opt$|v_nb$|v_hip$|v_cereb$)/.test(m.userData.id) };   // os cornos dos ventrículos laterais passam atrás do mesencéfalo e não são do corte do tronco
};

// ---- faces: cache com limite; resolução reduzida (3x) para o movimento, cheia quando o corte para
const TCF = { cache: new Map(), MAX: 56, fila: [], agendado: false, on: false, arrasto: false, anim: null };
const tcChave = f => Math.round(f * 4) / 4;
function tcFaceF(f, baixa) {
  const fk = tcChave(f), k = fk + (baixa ? 'b' : 'a');
  let S = TCF.cache.get(k); if (S) { TCF.cache.delete(k); TCF.cache.set(k, S); return S; }
  S = { sec: bolSecao(0, tcPlano({ f: fk, res: baixa ? 0.04 : (BOL_TOQUE ? 0.012 : 0.008) })), f: fk, baixa };
  TCF.cache.set(k, S);
  { const cheias = [...TCF.cache.keys()].filter(q => /a$/.test(q)); while (cheias.length > 5) { const q = cheias.shift(), S0 = TCF.cache.get(q); if (S0 === TC_CACHE.livre || S0 === S) continue; if (S0.tex) S0.tex.dispose(); TCF.cache.delete(q); } }   // as faces em resolução cheia pesam: só as últimas ficam guardadas
  while (TCF.cache.size > TCF.MAX) { const [k0, S0] = TCF.cache.entries().next().value; if (S0 === TC_CACHE.livre) break; if (S0.tex) S0.tex.dispose(); TCF.cache.delete(k0); }
  return S;
}
function tcFaceTem(f, baixa) { return TCF.cache.has(tcChave(f) + (baixa ? 'b' : 'a')); }
// prepara as vizinhas quando o navegador está ocioso (uma por vez, para não travar)
const tcOcioso = window.requestIdleCallback ? (cb => requestIdleCallback(cb, { timeout: 400 })) : (cb => setTimeout(cb, 30));
function tcPreparar() {
  if (TCF.agendado || !TCF.on) return;
  const f0 = state.tc.f, alvo = [];
  for (let d = 0.25; d <= 3; d += 0.25) [f0 + d, f0 - d].forEach(f => { if (f >= TC_F0 && f <= TC_F1 && !tcFaceTem(f, true)) alvo.push(f); });
  if (!alvo.length) return;
  TCF.agendado = true;
  tcOcioso(() => { TCF.agendado = false; if (!TCF.on || TCF.arrasto) { if (TCF.on) setTimeout(tcPreparar, 120); return; } tcFaceF(alvo[0], true); tcPreparar(); });
}

// ---- nível mostrado: parada (resolução cheia, gabarito próprio) ou intermediário ("livre")
function tcParadaDe(f, tol) { return TC_PARADAS.find(p => Math.abs(p.f - f) <= tol); }
function tcNomeLivre(f) {
  const a = TC_PARADAS.filter(p => p.f <= f).pop(), b = TC_PARADAS.find(p => p.f > f);
  if (!a) return 'Acima do colículo superior (transição para o diencéfalo)';
  if (!b) return 'Abaixo da decussação das pirâmides (transição para a medula)';
  const m = t => t[0].toLowerCase() + t.slice(1);
  return 'Entre ' + m(a.curto) + ' e ' + m(b.curto);
}
function tcGabLivre(f) {
  const a = TC_PARADAS.filter(p => p.f <= f).pop(), b = TC_PARADAS.find(p => p.f > f), s = new Set();
  [a, b].forEach(p => p && TC_NIVEIS.find(q => q.k === p.k).gab.forEach(id => s.add(id)));
  return [...s];
}
function tcRefinar(f, N) {
  tcOcioso(() => {
    if (!TCF.on || TCF.arrasto || TCF.anim || Math.abs(state.tc.f - f) > 1e-6) return;
    if (N.k === 'livre') tcFaceF(f, false); else TC_CACHE[N.k] = { sec: bolSecao(0, tcPlano(N)) };
    tcMostrarF(f, true);
  });
}
// mostra o corte em f; final = o movimento parou (resolução cheia, lista e painel de informação)
function tcMostrarF(f, final) {
  f = Math.max(TC_F0, Math.min(TC_F1, f)); state.tc.f = f;
  const para = final ? tcParadaDe(f, 0.13) : null;
  let N;
  if (para) {   // parada: se a face cheia ainda não existe, mostra a reduzida agora e troca pela cheia quando o navegador estiver ocioso
    N = TC_NIVEIS.find(q => q.k === para.k); state.tc.nivel = N.k;
    if (!TC_CACHE[N.k] || TC_CACHE[N.k].baixa) { TC_CACHE[N.k] = tcFaceF(N.f, true); tcRefinar(f, N); }   // .baixa: quem passou rápido por aqui cancelou o refinamento; refaz
  }
  else {
    N = TC_LIVRE; N.f = f; N.nome = tcNomeLivre(f); N.gab = tcGabLivre(f).filter(id => META[id]); state.tc.nivel = 'livre';
    let S = null;
    if (final) { if (tcFaceTem(f, false)) S = tcFaceF(f, false); else { S = tcFaceF(f, true); tcRefinar(f, N); } }
    else if (tcFaceTem(f, true)) S = tcFaceF(f, true);
    else { // a pronta mais perto; se nenhuma estiver a menos de meia unidade, calcula a reduzida agora
      let bd = 1e9; TCF.cache.forEach(q => { const d = Math.abs(q.f - f); if (d < bd) { bd = d; S = q; } });
      if (!S || bd > 0.5) S = tcFaceF(f, true);
    }
    TC_CACHE.livre = S;
  }
  const S = tcFace(N);
  if (S._pint !== (state.sel || '') + '|' + state.bol.paleta + '|' + state.bol.numeros + '|' + (state.tc.quiz ? state.tc.quiz.alvo : '')) { tcPintar(N); S._pint = (state.sel || '') + '|' + state.bol.paleta + '|' + state.bol.numeros + '|' + (state.tc.quiz ? state.tc.quiz.alvo : ''); }
  tcAtualizar3D(N, S); tcRender2D(); tcRegua();
  if (final) { tcPreparar(); renderInfo(); document.querySelectorAll('[data-tc]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tc === state.tc.nivel ? 'true' : 'false')); }
  marca();
}

// ---- 3D: plano de recorte por material (a parte de cima aparece em fantasma), face no plano, plano marcado
const TCD = { fantasmas: [], plano: null, borda: null, alca: null, clipInv: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), cortados: new Set(), offset: 0 };
TCD.planos = [tcClip];          // planos das malhas cortadas (a Etapa 3 acrescenta o de baixo, para a fatia ter espessura)
TCD.fantPlanos = [TCD.clipInv]; // planos do fantasma (com clipIntersection: mostra o que está fora da fatia)
function tcFantasmas() {
  if (TCD.fantasmas.length) return;
  const mat = new THREE.MeshStandardMaterial({ color: '#e7d2bb', roughness: 0.8, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, clippingPlanes: TCD.fantPlanos, clipIntersection: true });
  ['mesenc', 'ponte', 'bulbo', 'medula', 'pedunc', 'colsup', 'colinf'].forEach(id => (ITEMS[id] ? ITEMS[id].meshes : []).forEach(m => {
    if (m.userData.secao || m.userData.cbiSag) return; m.updateMatrixWorld(true);
    const g = new THREE.Mesh(m.geometry, mat); g.matrixAutoUpdate = false; g.matrix.copy(m.matrixWorld); g.renderOrder = 6; g.userData.fonte = m; tcGrp.add(g); TCD.fantasmas.push(g);
  }));
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#38c6d4', transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
  pm.renderOrder = 7; tcGrp.add(pm); TCD.plano = pm;
  const bg = new THREE.BufferGeometry().setFromPoints([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5], [-0.5, -0.5]].map(q => new THREE.Vector3(q[0], q[1], 0)));
  TCD.borda = new THREE.Line(bg, new THREE.LineBasicMaterial({ color: '#38c6d4', transparent: true, opacity: 0.85 })); TCD.borda.renderOrder = 8; tcGrp.add(TCD.borda);
  TCD.alca = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), new THREE.MeshStandardMaterial({ color: '#38c6d4', emissive: '#0b5f68', roughness: 0.4 })); TCD.alca.renderOrder = 9; tcGrp.add(TCD.alca);
}
function tcAtualizar3D(N, S) {
  tcFantasmas();
  const G = tcPlano(N), n = new THREE.Vector3().fromArray(G.n), u = new THREE.Vector3().fromArray(G.u), v = new THREE.Vector3().fromArray(G.v), O = new THREE.Vector3().fromArray(G.O);
  tcClip.normal.copy(n).multiplyScalar(-1); tcClip.constant = n.dot(O); TCD.clipInv.normal.copy(n); TCD.clipInv.constant = -n.dot(O);
  renderer.clippingPlanes = [];   // recorte por material: o fantasma usa o plano oposto
  if (!tcCap || !tcCap.userData.continuo) { if (tcCap) tcGrp.remove(tcCap); tcCap = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); tcCap.userData = { continuo: true }; tcGrp.add(tcCap); }
  if (tcCap.material.map !== S.tex) { tcCap.material.map = S.tex; tcCap.material.needsUpdate = true; }
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, v, n));
  tcCap.quaternion.copy(q); tcCap.scale.set(G.X1 - G.X0, G.Y1 - G.Y0, 1);
  tcCap.position.copy(O).addScaledVector(u, (G.X0 + G.X1) / 2).addScaledVector(v, (G.Y0 + G.Y1) / 2).addScaledVector(n, -0.004); tcCap.userData.tc = N.k;
  const c = O.clone().addScaledVector(v, -0.6);   // centro do plano marcado: sobre o tronco
  [TCD.plano, TCD.borda].forEach(o => { o.quaternion.copy(q); o.position.copy(c).addScaledVector(n, 0.01); o.scale.set(5.2, 5.2, 1); });
  TCD.alca.position.copy(c).addScaledVector(u, 2.6).addScaledVector(v, 2.6);
  tcGrp.visible = true; TCD.O = O; TCD.c = c;
  // câmera acompanha a altura do corte, sem pular
  if (TCD.alvo0) camGoal.target.copy(TCD.alvo0).lerp(c, 0.45);
  tcAplicarClip();
}
function tcAplicarClip() {
  const fant = TCF.on && state.tc.fantasma !== false;
  TCD.fantasmas.forEach(g => { const m = g.userData.fonte; g.visible = TCF.on && fant && m.parent && m.parent.visible && !!state.groupOn.stem; });
  [TCD.plano, TCD.borda, TCD.alca].forEach(o => o && (o.visible = TCF.on));
  ALLMESH.forEach(m => { const g = META[m.userData.id] && META[m.userData.id].grp; if (!TC_GR[g] || !m.material) return; const quer = TCF.on ? TCD.planos : null; if (m.material.clippingPlanes !== quer) { m.material.clippingPlanes = quer; m.material.needsUpdate = true; } if (TCF.on) TCD.cortados.add(m); });
  if (!TCF.on) { TCD.cortados.forEach(m => { if (m.material.clippingPlanes) { m.material.clippingPlanes = null; m.material.needsUpdate = true; } }); TCD.cortados.clear(); }
}

// ---- vista dupla: o 3D à esquerda (deslocamento da projeção) e o corte 2D à direita
function tcDuplo(on) {
  stageEl.classList.toggle('tcduplo', !!on);
  if (on) { const w = stageEl.clientWidth, h = stageEl.clientHeight; TCD.offset = Math.round(w * (w > 760 ? 0.23 : 0)); if (TCD.offset) camera.setViewOffset(w, h, TCD.offset, 0, w, h); else camera.clearViewOffset(); }
  else { camera.clearViewOffset(); TCD.offset = 0; }
  camera.updateProjectionMatrix(); marca();
}
const _resizeTc = resize;
resize = function () { _resizeTc(); if (TCF.on) tcDuplo(true); };
function tcEntrar(f, anima) {
  const novo = !TCF.on; TCF.on = true; state.tc.fundo = state.tc.fundo || 'modelo';
  if (novo) {
    tcDuplo(true); state.sel = null; state.tc.quiz = null;
    const meio = tcEixoF(14).V; TCD.alvo0 = new THREE.Vector3(0, meio[1] + 0.4, meio[2] + 0.2);
    camGoal.theta = 0.9; camGoal.phi = Math.PI / 2 - 0.14; camGoal.dist = 27; camGoal.target.copy(TCD.alvo0);
    if (state.tc.f === undefined) state.tc.f = f;
  }
  if (anima && !novo) tcIrPara(f); else tcMostrarF(f, true);
}
function tcSair() {
  if (!TCF.on) return; TCF.on = false; if (TCF.anim) cancelAnimationFrame(TCF.anim); TCF.anim = null;
  tcAplicarClip(); tcDuplo(false); if (tcCap && tcCap.userData.continuo) { tcGrp.remove(tcCap); tcCap = null; }
}
// transição suave entre paradas (ease-in-out, 0,5 s), mostrando os cortes intermediários
function tcIrPara(fAlvo) {
  if (TCF.anim) cancelAnimationFrame(TCF.anim);
  const f0 = state.tc.f, t0 = performance.now(), dur = Math.min(700, 250 + Math.abs(fAlvo - f0) * 18);
  const passo = t => { const k = Math.min(1, (t - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; if (k < 1) { tcMostrarF(f0 + (fAlvo - f0) * e, false); TCF.anim = requestAnimationFrame(passo); } else { TCF.anim = null; tcMostrarF(fAlvo, true); } };
  TCF.anim = requestAnimationFrame(passo);
}
// as paradas (botões) passam a usar a navegação contínua; a medula continua como antes
const _setCorteC = setCorteTronco;
setCorteTronco = function (k) {
  const P = TC_PARADAS.find(p => p.k === k);
  if (P && state.troncoIso) { state.tc.quiz = null; tcEntrar(P.f, true); return; }
  tcSair(); _setCorteC(k);
};
const _montarC = tcMontar3D;
tcMontar3D = function () { if (TCF.on && state.tc.nivel && !(TC_NIVEIS.find(q => q.k === state.tc.nivel) || {}).medula) return; tcSair(); _montarC(); };
const _visC = applyVisibility;
applyVisibility = function () {
  _visC();
  // tronco isolado: o cerebelo real (Sereno), as fissuras, o corpo medular e os núcleos do SUIT também saem (não estavam na lista antiga, SEP_MESH)
  if (state.troncoIso) ALLMESH.forEach(m => { const u = m.userData; if (u.id === 'cb_sereno' || u.cbsFis || u.cbiBranca || u.suit || u.cbiSag || u.cbvia || (u.secao && /^(denteado|emboliforme|globoso|fastigial)$/.test(u.id))) m.visible = false; });
  if (TCF.on) tcAplicarClip();
};
const _setTIc = setTroncoIso;
setTroncoIso = function (on) {
  if (!on) tcSair(); _setTIc(on);
  if (!on) { ['stem', 'cereb', 'ped'].forEach(k => state.groupOn[k] = true); syncLayerUI(); applyVisibility(); applyAppearance(); }   // ao voltar a explorar: as camadas da abertura do atlas (antes ficavam só córtex e artérias)
};

// ---- régua vertical no painel do corte (cranial em cima) + rolar o mouse + teclado
function tcRegua() {
  const el = document.getElementById('tc2d'); if (!el) return;
  let R = el.querySelector('.tcregua');
  if (!R) {
    R = document.createElement('div'); R.className = 'tcregua'; R.setAttribute('role', 'slider'); R.setAttribute('aria-label', 'Altura do corte no tronco'); R.tabIndex = 0;
    R.innerHTML = '<div class="trilho"></div>' + TC_PARADAS.map(p => '<button type="button" class="parada" data-tcp="' + p.k + '" title="' + esc(TC_NIVEIS.find(q => q.k === p.k).nome) + '"><i></i><span>' + esc(p.curto) + '</span></button>').join('') + '<div class="cursor"></div><div class="ponta cima">Diencéfalo</div><div class="ponta baixo">Medula</div>';
    el.querySelector('.tcimg').before(R);
    const corpo = document.createElement('div'); corpo.className = 'tccorpo'; R.after(corpo); corpo.appendChild(R); ['.tcimg', '.tcrm'].forEach(s => { const x = el.querySelector(s); if (x) corpo.appendChild(x); });
    const fDe = ev => { const r = R.querySelector('.trilho').getBoundingClientRect(); return TC_F0 + (TC_F1 - TC_F0) * Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height)); };
    R.addEventListener('pointerdown', ev => { if (ev.target.closest('.parada')) return; ev.preventDefault(); try { R.setPointerCapture(ev.pointerId); } catch (e) {} TCF.arrasto = true; if (TCF.anim) cancelAnimationFrame(TCF.anim); tcEntrar(fDe(ev), false); tcMostrarF(fDe(ev), false); });
    R.addEventListener('pointermove', ev => { if (TCF.arrasto) tcMostrarF(fDe(ev), false); });
    const solta = ev => { if (!TCF.arrasto) return; TCF.arrasto = false; tcMostrarF(state.tc.f, true); };
    R.addEventListener('pointerup', solta); R.addEventListener('pointercancel', solta);
    R.querySelectorAll('[data-tcp]').forEach(b => b.addEventListener('click', ev => { ev.stopPropagation(); setCorteTronco(b.dataset.tcp); }));
    R.addEventListener('keydown', ev => tcTecla(ev));
    let tRoda = 0;
    el.addEventListener('wheel', ev => { if (!TCF.on) return; ev.preventDefault(); ev.stopPropagation(); if (TCF.anim) cancelAnimationFrame(TCF.anim); tcMostrarF(state.tc.f + Math.sign(ev.deltaY) * 0.25, false); clearTimeout(tRoda); tRoda = setTimeout(() => tcMostrarF(state.tc.f, true), 220); }, { passive: false });
  }
  const t = (state.tc.f - TC_F0) / (TC_F1 - TC_F0);
  R.querySelector('.cursor').style.top = (t * 100).toFixed(2) + '%';
  R.querySelectorAll('[data-tcp]').forEach(b => { const p = TC_PARADAS.find(q => q.k === b.dataset.tcp); b.style.top = ((p.f - TC_F0) / (TC_F1 - TC_F0) * 100).toFixed(2) + '%'; b.classList.toggle('on', state.tc.nivel === p.k); });
  R.setAttribute('aria-valuetext', (TC_NIVEIS.find(q => q.k === state.tc.nivel) || TC_LIVRE).nome);
  R.hidden = !TCF.on;
}
function tcTecla(ev) {
  if (!TCF.on) return;
  const P = TC_PARADAS, f = state.tc.f;
  if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') { ev.preventDefault(); tcMostrarF(f + (ev.key === 'ArrowUp' ? -0.25 : 0.25), true); }
  else if (ev.key === 'PageUp') { ev.preventDefault(); const p = P.filter(q => q.f < f - 0.05).pop(); if (p) setCorteTronco(p.k); }
  else if (ev.key === 'PageDown') { ev.preventDefault(); const p = P.find(q => q.f > f + 0.05); if (p) setCorteTronco(p.k); }
}
document.addEventListener('keydown', ev => { if (!TCF.on || /INPUT|TEXTAREA|SELECT/.test((ev.target.tagName || '')) || ev.target.closest('.tcregua')) return; if (/^(ArrowUp|ArrowDown|PageUp|PageDown)$/.test(ev.key)) tcTecla(ev); });

// ---- alça do plano no 3D: arrastar sobe ou desce o corte ao longo do eixo do tronco
(function () {
  let arr = null; const nd = new THREE.Vector2(), rc = new THREE.Raycaster(), proj = p => { const q = p.clone().project(camera), r = canvas.getBoundingClientRect(); return [(q.x + 1) / 2 * r.width, (1 - q.y) / 2 * r.height]; };
  stageEl.addEventListener('pointerdown', ev => {
    if (!TCF.on || !TCD.alca || ev.target !== canvas) return;
    const r = canvas.getBoundingClientRect(); nd.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); rc.setFromCamera(nd, camera);
    if (!rc.intersectObject(TCD.alca, false).length) return;
    ev.stopPropagation(); ev.preventDefault(); try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
    const a = proj(new THREE.Vector3(...tcPlano({ f: state.tc.f }).O)), b = proj(new THREE.Vector3(...tcPlano({ f: state.tc.f + 1 }).O)), d = [b[0] - a[0], b[1] - a[1]], L2 = d[0] * d[0] + d[1] * d[1] || 1;
    arr = { x: ev.clientX, y: ev.clientY, f: state.tc.f, d, L2 }; TCF.arrasto = true;
  }, true);
  stageEl.addEventListener('pointermove', ev => { if (!arr) return; ev.stopPropagation(); const dx = ev.clientX - arr.x, dy = ev.clientY - arr.y; tcMostrarF(arr.f + (dx * arr.d[0] + dy * arr.d[1]) / arr.L2, false); }, true);
  const fim = ev => { if (!arr) return; ev.stopPropagation(); arr = null; TCF.arrasto = false; tcMostrarF(state.tc.f, true); };
  stageEl.addEventListener('pointerup', fim, true); stageEl.addEventListener('pointercancel', fim, true);
})();

// ---- RM: pilha contínua (o corte mais próximo de f), com os vizinhos carregados antes
const TCP = { lista: null, cache: new Map(), pedido: 0 };
fetch('models/bolachas_tronco/pilha/pilha.json').then(r => r.json()).then(j => { TCP.lista = j.cortes; }).catch(() => {});
function tcPilhaItem(f) { if (!TCP.lista) return null; let b = TCP.lista[0], bd = 1e9; TCP.lista.forEach(q => { const d = Math.abs(q.f - f); if (d < bd) { bd = d; b = q; } }); return b; }
function tcPilhaCarregar(arq) {
  if (TCP.cache.has(arq)) return TCP.cache.get(arq);
  const img = u => new Promise((ok, falha) => { const i = new Image(); i.onload = () => ok(i); i.onerror = falha; i.src = u; });
  const p = Promise.all([img('models/bolachas_tronco/pilha/' + arq + '.webp'), img('models/bolachas_tronco/pilha/' + arq + '_r.png')]).then(([fundo, rot]) => {
    const n = rot.width, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.drawImage(rot, 0, 0);
    const d = g.getImageData(0, 0, n, n).data, lab = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) lab[i] = d[i * 4];
    return { fundo, lab, n, arq };
  });
  TCP.cache.set(arq, p); if (TCP.cache.size > 80) TCP.cache.delete(TCP.cache.keys().next().value);
  return p;
}
const _rmCarregarC = tcRmCarregar;
tcRmCarregar = function (nid) {
  // fora da navegação contínua, só as paradas sem corte fixo (istmo, bulbo médio, livre) vêm da pilha, pela altura da parada
  const sem = /^pilha_/.test(nid), P = sem ? TC_PARADAS.find(q => q.k === state.tc.nivel) : null;
  if ((!TCF.on && !sem) || !TCP.lista) return _rmCarregarC(nid);
  const it = tcPilhaItem(TCF.on || !P ? state.tc.f : P.f), meu = ++TCP.pedido, i = TCP.lista.indexOf(it);
  [-4, -3, -2, -1, 1, 2, 3, 4].forEach(d => { const q = TCP.lista[i + d]; if (q) tcPilhaCarregar(q.arq); });   // vizinhos antes
  return tcPilhaCarregar(it.arq).then(R => meu === TCP.pedido ? R : new Promise(() => {}));   // resposta atrasada de um corte antigo: descartada
};
// a RM vale em qualquer altura (a pilha cobre o tronco todo)
['cs', 'ci', 'is', 'ps', 'pm', 'pi', 'ba', 'bm', 'bf', 'dp', 'livre'].forEach(k => { if (!TC_RM[k]) TC_RM[k] = 'pilha_' + k; });
const _r2dC = tcRender2D;
tcRender2D = function () {
  // janela fixa em volta do tronco (6,4 cm): a escala não muda enquanto se percorre o tronco, como numa série de cortes
  if (TCF.on) { const N = TC_NIVEIS.find(q => q.k === state.tc.nivel); if (N && !N.medula) { const S = tcFace(N); if (S && S.sec && !S.caixa) { const res = 13 / S.sec.NX, c0 = Math.round((-3.2 + 6.5) / res), r0 = Math.round((6.2 - 4.0) / res), lado = Math.round(6.4 / res); S.caixa = { c0, r0, w: lado, h: lado }; S.vis = document.createElement('canvas'); } } }
  _r2dC();
  const el = document.getElementById('tc2d'); if (!el) return;
  if (TCF.on) { el.querySelector('.tcs').textContent = state.tc.fundo === 'rm' ? 'RM real: T1 de 7 T a 250 µm (Lüsebrink et al. 2021, CC0), cortes a cada 0,25 unidade do eixo; contornos do MASSP 2.0 (CC BY 4.0). Dorsal em cima; a direita do paciente fica à esquerda.' : 'Corte calculado no modelo, perpendicular ao eixo do tronco. Dorsal em cima. Arraste a régua, role o mouse sobre o corte ou use ↑ ↓ (PageUp e PageDown pulam de parada em parada).'; }
  tcRegua();
};
// o painel de informação só é refeito quando o movimento para
const _infoC = renderInfo;
renderInfo = function () { if (TCF.on && (TCF.arrasto || TCF.anim)) return; _infoC(); };
if (/debug/.test(location.hash)) window.tcDebug = { TCF, TCD, TCP, TC_PARADAS, tcMostrarF, tcIrPara, tcFaceF, tcEntrar, tcSair, bolSecao, tcPlano };
