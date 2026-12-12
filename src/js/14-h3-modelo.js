/* ===== MODELO REALISTA OU ESQUEMÁTICO (botão geral, abaixo de "Painel") =====
   Realista (padrão): cada sistema usa a forma real disponível (cerebelo do Sereno, núcleos e corpo caloso do Allen, MASSP
   e Neudorfer, vias do HCP1065). As artérias, as veias e os pares cranianos são sempre os do Mímir. Cada arquivo só é baixado
   quando a camada dele aparece. Esquemático: os desenhos do Mímir. Os seletores de "Avançado" continuam valendo por peça. */
const MODELO = { modo: 'realista', feito: {} };
try { if (localStorage.getItem('mimir-modelo') === 'esquematico') MODELO.modo = 'esquematico'; } catch (e) {}
const MODELO_PARTES = {
  f5: { grupos: ['deep', 'limbic', 'dien', 'vent', 'nc'], real: () => setNucleosReais('real'), esq: () => setNucleosReais('esquema'), ja: () => F5.modo === 'real' },
  msp: { grupos: ['stem'], real: () => setTroncoNucleos('massp'), esq: () => setTroncoNucleos('esquema'), ja: () => MSP.modo === 'massp' },
  hcp: { grupos: ['vias'], real: () => setViasModo('hcp'), esq: () => setViasModo('esquema'), ja: () => HCP.modo === 'hcp' },
};
// liga a forma real das camadas que estão à vista (uma vez por camada: depois vale o que o estudante escolher em Avançado)
let modeloFila = 0;
function modeloAplica() {
  if (modeloFila) return; modeloFila = setTimeout(() => {
    modeloFila = 0; if (MODELO.modo !== 'realista') return;
    if ((state.bol && state.bol.on) || state.troncoIso) return;   // os cortes usam as formas do gabarito; o Tronco, as esquemáticas
    f5SemLigar = true;
    try { Object.entries(MODELO_PARTES).forEach(([k, p]) => { if (MODELO.feito[k] || !p.grupos.some(g => state.groupOn[g])) return; MODELO.feito[k] = 1; if (!p.ja()) p.real(); }); }
    finally { f5SemLigar = false; }
  }, 0);
}
function setModelo(modo) {
  MODELO.modo = modo === 'esquematico' ? 'esquematico' : 'realista'; MODELO.feito = {};
  try { localStorage.setItem('mimir-modelo', MODELO.modo); } catch (e) {}
  if (MODELO.modo === 'realista') { modeloAplica(); if (CBS.modo === 'atlas') setCerebeloModo('folhas', true); }
  else { Object.values(MODELO_PARTES).forEach(p => { if (p.ja()) p.esq(); }); if (CBS.modo !== 'atlas') setCerebeloModo('atlas', true); }
  modeloBotao(); applyVisibility(); applyAppearance(); marca();
}
function modeloBotao() { document.querySelectorAll('[data-modelo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modelo === MODELO.modo ? 'true' : 'false')); }
// o modo Tronco é sempre esquemático (pedido do autor, 12/12/2026); ao sair, volta o modelo escolhido. Nos cortes do tronco a
// oliva pregueada e os núcleos novos continuam (tcReal, em 14-bolachas.js)
const _tiModelo = setTroncoIso;
setTroncoIso = function (on) {
  if (on && !state.troncoIso && MODELO.modo === 'realista') { ['msp'].forEach(k => { const p = MODELO_PARTES[k]; if (p.ja()) p.esq(); delete MODELO.feito[k]; }); msCarregar().then(() => { if (state.troncoIso) tcRefazFaces(); }).catch(() => {}); }
  _tiModelo(on); if (!on) modeloAplica();
};
const _visModelo = applyVisibility;
applyVisibility = function () { _visModelo(); if (state.bol && state.bol.on) ALLMESH.forEach(m => { const u = m.userData; if (u.f5 || u.massp || u.vk || u.hcp) m.visible = false; }); if (MODELO.modo === 'realista') modeloAplica(); };
