/* ===== MODELO REALISTA OU ESQUEMÁTICO (botão geral, abaixo de "Painel") =====
   Realista (padrão): cada sistema usa a forma real disponível (cerebelo do Sereno, núcleos e corpo caloso do Allen, MASSP
   e Neudorfer, nervos do Visible Korean, vias do HCP1065). As artérias são sempre as do Mímir. Cada arquivo só é baixado
   quando a camada dele aparece. Esquemático: os desenhos do Mímir. Os seletores de "Avançado" continuam valendo por peça. */
const MODELO = { modo: 'realista', feito: {} };
try { if (localStorage.getItem('mimir-modelo') === 'esquematico') MODELO.modo = 'esquematico'; } catch (e) {}
const MODELO_PARTES = {
  f5: { grupos: ['deep', 'limbic', 'dien', 'vent'], real: () => setNucleosReais('real'), esq: () => setNucleosReais('esquema'), ja: () => F5.modo === 'real' },
  msp: { grupos: ['stem'], real: () => setTroncoNucleos('massp'), esq: () => setTroncoNucleos('esquema'), ja: () => MSP.modo === 'massp' },
  vk: { grupos: ['nc'], real: () => setNervosModo('nervos'), esq: () => setNervosModo('esquema'), ja: () => VK.modo !== 'esquema' },
  hcp: { grupos: ['vias'], real: () => setViasModo('hcp'), esq: () => setViasModo('esquema'), ja: () => HCP.modo === 'hcp' },
};
// liga a forma real das camadas que estão à vista (uma vez por camada: depois vale o que o estudante escolher em Avançado)
let modeloFila = 0;
function modeloAplica() {
  if (modeloFila) return; modeloFila = setTimeout(() => {
    modeloFila = 0; if (MODELO.modo !== 'realista') return;
    if (state.bol && state.bol.on) return;                       // os cortes usam as formas do gabarito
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
const _visModelo = applyVisibility;
applyVisibility = function () { _visModelo(); if (state.bol && state.bol.on) ALLMESH.forEach(m => { const u = m.userData; if (u.f5 || u.massp || u.vk || u.hcp) m.visible = false; }); if (MODELO.modo === 'realista') modeloAplica(); };
