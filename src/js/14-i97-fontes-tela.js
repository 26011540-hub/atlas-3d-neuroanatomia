/* ===== FONTES À VISTA =====
   Barra embaixo do modelo, em todos os modos, com a fonte do que está na tela (artigo e dados, a um toque); a lista completa
   abre em "Todas as fontes". Cada ficha também diz de onde veio o modelo 3D da estrutura, e os DOI das referências viram links.
   Pedido do Prof. Martin Sereno ao autorizar o arquivo no Zenodo (17/12/2026): artigo original e link dos dados visíveis. */
const FONTES_3D = {
  sereno: { parte: 'cerebelo', curto: 'Sereno et al., PNAS 2020', nome: 'Sereno MI, Diedrichsen J, Tachrount M, Testa-Silva G, d\'Arceuil H, De Zeeuw C. The human cerebellum has almost 80% of the surface area of the neocortex. PNAS 2020;117:19538-19543. Usado com permissão do autor.', artigo: 'https://doi.org/10.1073/pnas.2002896117', dados: 'https://mri.sdsu.edu/sereno/cereb/data' },
  bfb: { parte: 'córtex e tronco', curto: 'Brain for Blender (Winkler)', nome: 'Winkler AM. Brain for Blender. CC BY-SA 3.0.', dados: 'https://brainder.org/brain-for-blender/' },
  allen: { parte: 'núcleos e tratos profundos', curto: 'Allen Human Reference Atlas 3D, 2020', nome: 'Ding SL, Royall JJ, Sunkin SM, et al. Allen Human Reference Atlas – 3D, 2020. Allen Institute for Brain Science. CC BY 4.0.', dados: 'https://community.brain-map.org/t/allen-human-reference-atlas-3d-2020-new/405' },
  neudorfer: { parte: 'hipotálamo', curto: 'Neudorfer et al., Sci Data 2020', nome: 'Neudorfer C, Germann J, Elias GJB, et al. A high-resolution in vivo magnetic resonance imaging atlas of the human hypothalamic region. Sci Data 2020;7:305. CC BY 4.0.', artigo: 'https://doi.org/10.1038/s41597-020-00644-6', dados: 'https://doi.org/10.5281/zenodo.3942115' },
  massp: { parte: 'núcleos do tronco e hipocampo', curto: 'MASSP 2.0 (Bazin et al., 2024)', nome: 'Bazin PL, Forstmann BU, Alkemade A, Miletic S. MASSP 2.0 Lifespan Probabilistic Atlas. University of Amsterdam, 2024. CC BY 4.0.', dados: 'https://doi.org/10.21942/uva.27291579' },
  suit: { parte: 'núcleos do cerebelo', curto: 'Diedrichsen et al., NeuroImage 2011', nome: 'Diedrichsen J, Maderwald S, Küper M, et al. Imaging the deep cerebellar nuclei: a probabilistic atlas and normalization procedure. NeuroImage 2011;54:1786-1794.', artigo: 'https://doi.org/10.1016/j.neuroimage.2010.10.035', dados: 'https://github.com/DiedrichsenLab/cerebellar_atlases' },
  vk: { parte: 'nervos e crânio', curto: 'Visible Korean (Kim e Park, 2026)', nome: 'Kim CY, Park JS. Visible Korean male head dataset. Zenodo, 2026. CC BY-NC 4.0.', dados: 'https://doi.org/10.5281/zenodo.22759852' },
  topbrain: { parte: 'artérias', curto: 'TopBrain, 2026', nome: 'TopBrain Challenge Data Release. Zenodo, 2026. Uso não comercial, com citação.', dados: 'https://doi.org/10.5281/zenodo.21972006' },
  hcp: { parte: 'grandes vias', curto: 'Yeh, Nat Commun 2022 (HCP1065)', nome: 'Yeh FC. Population-based tract-to-region connectome of the human brain and its hierarchical topology. Nat Commun 2022;13:4933. CC BY-SA 4.0. Dados do Human Connectome Project.', artigo: 'https://doi.org/10.1038/s41467-022-32595-4', dados: 'https://github.com/data-others/tract' },
  jhu: { parte: 'territórios arteriais', curto: 'Liu et al., Sci Data 2023', nome: 'Liu CF, Hsu J, Xu X, et al. Digital 3D Brain MRI Arterial Territories Atlas. Sci Data 2023;10:74.', artigo: 'https://doi.org/10.1038/s41597-022-01923-0', dados: 'https://www.nitrc.org/projects/arterialatlas/' },
  lusebrink: { parte: 'ressonância do tronco', curto: 'Lüsebrink et al., Sci Data 2021', nome: 'Lüsebrink F, Mattern H, Yakupov R, et al. Comprehensive ultrahigh resolution whole brain in vivo MRI dataset as a human phantom. Sci Data 2021;8:138. CC0.', artigo: 'https://doi.org/10.1038/s41597-021-00923-w', dados: 'https://openneuro.org/datasets/ds003563' },
  bigbrain: { parte: 'histologia do tronco', curto: 'BigBrain (Amunts et al., Science 2013)', nome: 'Amunts K, Lepage C, Borgeat L, et al. BigBrain: an ultrahigh-resolution 3D human brain model. Science 2013;340:1472-1475. CC BY-NC-SA 4.0.', artigo: 'https://doi.org/10.1126/science.1235381', dados: 'https://bigbrainproject.org' },
  aan: { parte: 'rede do despertar', curto: 'Edlow e Kinney, 2023', nome: 'Edlow BL, Kinney HC. Harvard Ascending Arousal Network Atlas, version 2.0. Dryad, 2023. CC0.', dados: 'https://doi.org/10.5061/dryad.zw3r228d2' },
  unicamp: { parte: 'gabarito dos cortes', curto: 'Neupatimagem, FCM-Unicamp', nome: 'Neupatimagem, Departamento de Anatomia Patológica, FCM-Unicamp. Só os nomes das estruturas de cada corte.', dados: 'https://anatpat.unicamp.br/bineucerebrocoronalindice.html' },
  mimir: { parte: 'desenho esquemático', curto: 'Mímir', nome: 'Moreira GC. Mímir: formas esquemáticas próprias, a partir de Machado, Neuroanatomia Funcional, 4ª ed., Prometheus e Duus.', artigo: MIMIR_DOI, dados: 'https://github.com/26011540-hub/atlas-3d-neuroanatomia' },
};
const FONTE_BFB = /^(v3|v4|accumbens|amigdala|caudado|gpe|gpi|putame|talamo|hipocampo|mesenc|ponte|bulbo|vlat|vlat_.*|cb_(?!cbm|sereno).*|cerebelo|vermis)$/;
// de onde veio a malha (o que foi marcado ao carregar cada arquivo; ver data/sources.yaml)
function fonteDaMalha(m) {
  const u = m.userData, id = u.id || '';
  if (u.cortex) return 'bfb'; if (u.cbsNivel || u.cbiBranca || u.cbiSag || u.cbsFis) return 'sereno'; if (u.suit) return 'suit';
  if (u.vk) return 'vk'; if (u.tb) return 'topbrain'; if (u.hcp) return 'hcp';
  if (u.massp) return /^massp_/.test(id) ? 'massp' : (/^(snegra|rubro|colsup|colinf|pedunc|brac)/.test(id) ? 'allen' : 'mimir');
  if (u.f5) return /^hip_(?!ca)|^hipotal$|^mamilar$/.test(id) ? 'neudorfer' : /^hip_ca|^(presubiculo|prosenc_colinergico|pehipo|hipo_corpo|subiculo)$/.test(id) ? 'massp' : /^f_cingulo$/.test(id) ? 'hcp' : /^nc2$/.test(id) ? 'vk' : /^(hipofise|adeno|neurohip|pineal|nc1|compost|comhab|laminaterm|capsint|capsext|capsextr|septo|fimbria|plexo)$/.test(id) ? 'mimir' : 'allen';
  return FONTE_BFB.test(id) ? 'bfb' : 'mimir';
}
const fonteMalhaVisivel = m => { if (!m.layers.mask) return false; for (let o = m; o; o = o.parent) if (!o.visible) return false; return m.material && m.material.opacity > 0.03; };
function fontesNaTela() {
  if (MED.on) return ['mimir'];
  const s = new Set();
  if (state.bol && state.bol.on) return ['sereno', 'bfb', 'allen', 'neudorfer', 'massp', 'unicamp'];
  if (state.troncoIso && TCF.on) return ['bfb', 'lusebrink', 'massp', 'bigbrain', 'aan', 'unicamp'];
  for (const m of ALLMESH) if (fonteMalhaVisivel(m)) s.add(fonteDaMalha(m));
  if (state.territ && JHU.fonte === 'jhu') s.add('jhu');
  return Object.keys(FONTES_3D).filter(k => s.has(k));
}
const fonteA = (url, t) => '<a href="' + url + '" target="_blank" rel="noopener">' + t + '</a>';
const fonteItem = k => { const f = FONTES_3D[k]; return '<span class="fi"><span class="fp">' + f.parte + ':</span> ' + fonteA(f.artigo || f.dados, f.curto) + (f.artigo ? ' (' + fonteA(f.dados, 'dados') + ')' : '') + '</span>'; };
// DOI, PubMed Central, NCBI Bookshelf e endereços dentro de um texto já escapado
function fonteLinks(t) {
  return t.replace(/doi:(10\.\d{4,9}\/[^\s;,()<]*[^\s;,.()<])/g, (m, d) => fonteA('https://doi.org/' + d, 'doi:' + d))
    .replace(/\b(PMC\d{6,})\b/g, (m, c) => fonteA('https://pmc.ncbi.nlm.nih.gov/articles/' + c + '/', c)).replace(/\b(NBK\d{5,})\b/g, (m, c) => fonteA('https://www.ncbi.nlm.nih.gov/books/' + c + '/', c));
}
// linha "Modelo 3D" da ficha: a fonte das malhas daquela estrutura que estão em uso
function fonteDaFicha(id) {
  const it = ITEMS[id]; if (!it) return ''; const s = new Set(); it.meshes.forEach(m => { if (fonteMalhaVisivel(m)) s.add(fonteDaMalha(m)); });
  if (typeof REG_CB !== 'undefined' && REG_CB[id] && !/^(denteado|emboliforme|globoso|fastigial|interposito)$/.test(id) && ITEMS.cb_sereno && ITEMS.cb_sereno.meshes.some(fonteMalhaVisivel)) { s.delete('bfb'); s.add('sereno'); }
  s.delete('mimir'); if (!s.size) return '';
  return '<p class="fonte">Modelo 3D: ' + [...s].map(k => { const f = FONTES_3D[k]; return fonteA(f.artigo || f.dados, f.curto) + (f.artigo ? ' (' + fonteA(f.dados, 'dados') + ')' : ''); }).join('; ') + '</p>';
}
const FTE = { el: null, lista: null, chave: '' };
function fontesMontar() {
  const el = document.createElement('div'); el.className = 'fontesbar'; el.setAttribute('role', 'contentinfo'); el.setAttribute('aria-label', 'Fontes dos modelos na tela');
  el.innerHTML = '<span class="ft">Fontes</span><span class="fl"></span><button type="button" class="fb" aria-expanded="false">Todas as fontes</button>';
  const lista = document.createElement('div'); lista.className = 'fontespop'; lista.hidden = true; lista.setAttribute('role', 'dialog'); lista.setAttribute('aria-label', 'Fontes');
  stageEl.insertAdjacentElement('afterend', el); document.body.appendChild(lista); FTE.el = el; FTE.lista = lista;
  const b = el.querySelector('.fb'), fechar = () => { lista.hidden = true; b.setAttribute('aria-expanded', 'false'); };
  b.addEventListener('click', () => { if (!lista.hidden) return fechar(); fontesLista(); lista.hidden = false; b.setAttribute('aria-expanded', 'true'); lista.querySelector('.x').focus(); });
  lista.addEventListener('click', e => { if (e.target.closest('.x')) { fechar(); b.focus(); } if (e.target.closest('.fcred')) { fechar(); document.getElementById('iniCred').click(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lista.hidden) { fechar(); b.focus(); } });
  document.addEventListener('pointerdown', e => { if (!lista.hidden && !lista.contains(e.target) && !el.contains(e.target)) fechar(); });
  fontesAtualizar(); setInterval(() => { if (!document.hidden) fontesAtualizar(); }, 1000);
}
function fontesAtualizar() {
  const k = fontesNaTela(), c = k.join(); if (c === FTE.chave || !FTE.el) return; FTE.chave = c;
  FTE.el.querySelector('.fl').innerHTML = k.map(fonteItem).join(''); if (!FTE.lista.hidden) fontesLista();
}
function fontesLista() {
  const na = FTE.chave ? FTE.chave.split(',') : [], resto = Object.keys(FONTES_3D).filter(k => !na.includes(k));
  const li = k => { const f = FONTES_3D[k]; return '<li><b>' + f.parte + '</b><span>' + f.nome + '</span><span class="fk">' + (f.artigo ? fonteA(f.artigo, 'Artigo') + ' ' : '') + fonteA(f.dados, 'Dados') + '</span></li>'; };
  FTE.lista.innerHTML = '<div class="fcab"><h2>Fontes</h2><button type="button" class="x chipbtn" aria-label="Fechar">×</button></div><h3>Na tela agora</h3><ul>' + na.map(li).join('') + '</ul><h3>Outras fontes do atlas</h3><ul>' + resto.map(li).join('') +
    '</ul><h3>Textos</h3><p>Machado e Haertel, Neuroanatomia Funcional, 4ª ed.; Prometheus, Cabeça e Neuroanatomia; Duus, 5ª ed. Cada ficha cita a página.</p><button type="button" class="chipbtn fcred">Créditos completos e licenças</button>';
}
if (EN_LIGADO) { const tr = k => FONTES_3D[k].nome; EN_TEXTO[tr('sereno')] = tr('sereno').replace('Usado com permissão do autor.', 'Used with the author\'s permission.'); EN_TEXTO[tr('topbrain')] = tr('topbrain').replace('Uso não comercial, com citação.', 'Non-commercial use, with citation.');
  EN_TEXTO[tr('hcp')] = tr('hcp').replace('Dados do', 'Data from the'); EN_TEXTO[tr('mimir')] = 'Moreira GC. Mímir: original schematic shapes, based on Machado (Neuroanatomia Funcional, 4th ed.), Prometheus and Duus.'; EN_TEXTO[tr('unicamp')] = 'Neupatimagem, Department of Pathology, FCM-Unicamp. Only the names of the structures in each slice.'; }
setTimeout(fontesMontar, 250);
