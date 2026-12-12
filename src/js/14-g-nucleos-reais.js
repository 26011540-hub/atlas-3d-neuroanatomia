/* ===== NÚCLEOS DA BASE, LÍMBICO, TÁLAMO E HIPOTÁLAMO DE ATLAS ABERTOS (Fase 5) =====
   MASSP 2.0 (Bazin et al. 2024, CC BY 4.0): núcleos da base, amígdala, claustro, hipocampo e fórnice.
   Allen Human Reference Atlas 3D 2020 (CC BY 4.0): núcleos do tálamo e zona incerta.
   Neudorfer et al. 2020 (CC BY 4.0): núcleos do hipotálamo, corpos mamilares, trato mamilotalâmico.
   Malhas de scripts/process/fase5_nucleos.py, no espaço do atlas pela afim do MNI. Seletor "Núcleos profundos:
   Esquema | Atlas reais": no modo real, os esquemas dos mesmos itens saem. Cores do tálamo pela função:
   motores (VA, VL) quentes, sensitivos (VPL, VPM) azuis como as vias ascendentes, límbicos (anterior, MD) rosados. */
const F5_NOVOS = {
  // tálamo (grupo dien)
  tal_anterior: ['Núcleos anteriores do tálamo', 'dien', '#e58fb8', 'Grupo anterior, no tubérculo anterior do tálamo. Recebe o trato mamilotalâmico e projeta ao giro do cíngulo: faz parte do circuito de Papez.'],
  tal_ld: ['Núcleo lateral dorsal do tálamo', 'dien', '#d77fae', 'Núcleo do grupo lateral, parte dorsal; ligado ao sistema límbico e ao córtex do cíngulo.'],
  tal_md: ['Núcleo mediodorsal do tálamo', 'dien', '#c96a9c', 'Grande núcleo do grupo medial. Liga-se ao córtex pré-frontal e ao sistema límbico (amígdala).'],
  tal_reuniens: ['Núcleo reuniens (da linha média)', 'dien', '#f2c1d6', 'Núcleo da linha média, ventral; ligado ao hipocampo e ao córtex pré-frontal.'],
  tal_linha_media: ['Núcleos da linha média do tálamo', 'dien', '#f6d6e3', 'Pequenos núcleos junto à parede do III ventrículo e à aderência intertalâmica.'],
  tal_va: ['Núcleo ventral anterior do tálamo', 'dien', '#ef8a5c', 'Recebe do globo pálido e da substância negra e projeta ao córtex pré-motor: circuito motor dos núcleos da base.'],
  tal_vl: ['Núcleo ventral lateral do tálamo', 'dien', '#e0623f', 'Recebe do cerebelo (núcleo denteado, pelo pedúnculo cerebelar superior) e do pálido e projeta ao córtex motor.'],
  tal_vpl: ['Núcleo ventral posterolateral do tálamo', 'dien', '#3f8fe0', 'Relé da sensibilidade do corpo: recebe o lemnisco medial e o espinotalâmico e projeta ao giro pós-central.'],
  tal_vpm: ['Núcleo ventral posteromedial do tálamo', 'dien', '#7fb6ef', 'Relé da sensibilidade da cabeça: recebe os lemniscos trigeminais (e a gustação) e projeta ao giro pós-central.'],
  tal_lp: ['Núcleo lateral posterior do tálamo', 'dien', '#a47cc9', 'Núcleo do grupo lateral, parte dorsal posterior; ligado ao córtex parietal de associação.'],
  tal_pulvinar: ['Pulvinar', 'dien', '#8f6bc0', 'Maior núcleo do tálamo, na parte posterior; liga-se ao córtex de associação parietal, temporal e occipital.'],
  tal_cm: ['Núcleo centromediano do tálamo', 'dien', '#b9a3d9', 'Núcleo intralaminar, na lâmina medular interna; liga-se ao estriado e à formação reticular.'],
  tal_pf: ['Núcleo parafascicular do tálamo', 'dien', '#cdbbe4', 'Núcleo intralaminar, medial ao centromediano.'],
  zona_incerta: ['Zona incerta', 'dien', '#9aa3ad', 'Faixa de substância cinzenta do subtálamo, entre o fascículo talâmico e o fascículo lenticular.'],
  // hipotálamo (grupo dien)
  hip_preoptico: ['Núcleo pré-óptico medial', 'dien', '#f08aa0', 'Área pré-óptica, na parte mais anterior do hipotálamo.'],
  hip_paraventricular: ['Núcleo paraventricular do hipotálamo', 'dien', '#e5607e', 'Junto à parede do III ventrículo. Produz ocitocina e vasopressina (trato hipotálamo-hipofisário) e fatores de liberação.'],
  hip_supraoptico: ['Núcleo supraóptico', 'dien', '#d94f6e', 'Acima do trato óptico. Produz vasopressina e ocitocina, levadas à neuro-hipófise.'],
  hip_supraquiasmatico: ['Núcleo supraquiasmático', 'dien', '#f4a2b2', 'Acima do quiasma óptico: relógio biológico (ritmo circadiano), recebe fibras da retina.'],
  hip_anterior: ['Área hipotalâmica anterior', 'dien', '#ec7f95', 'Região anterior do hipotálamo, ligada à regulação da temperatura.'],
  hip_periventricular: ['Núcleos periventriculares do hipotálamo', 'dien', '#f7c3cc', 'Camada fina de neurônios junto à parede do III ventrículo.'],
  hip_ventromedial: ['Núcleo ventromedial do hipotálamo', 'dien', '#c9506c', 'Na região tuberal; ligado à saciedade.'],
  hip_dorsomedial: ['Núcleo dorsomedial do hipotálamo', 'dien', '#d86a83', 'Na região tuberal, acima do ventromedial.'],
  hip_arqueado: ['Núcleo arqueado (infundibular)', 'dien', '#b84462', 'Na base do infundíbulo; produz fatores que controlam a adeno-hipófise.'],
  hip_lateral: ['Área hipotalâmica lateral', 'dien', '#e88aa8', 'Parte lateral do hipotálamo, atravessada pelo feixe prosencefálico medial; ligada à fome.'],
  hip_tuberomamilar: ['Núcleo tuberomamilar', 'dien', '#c7708a', 'Na região mamilar; neurônios histaminérgicos ligados à vigília.'],
  hip_posterior: ['Núcleo posterior do hipotálamo', 'dien', '#a8586f', 'Na região mamilar, acima dos corpos mamilares.'],
  nleito_estria: ['Núcleo do leito da estria terminal', 'limbic', '#b07ad6', 'Núcleo ao longo da estria terminal, junto à comissura anterior; ligado à amígdala.'],
  // núcleos da base e límbico
  hip_ca1: ['Hipocampo: CA1', 'limbic', '#8f63c4', 'Campo CA1 do corno de Ammon, o mais vulnerável à falta de oxigênio; projeta ao subículo.'],
  hip_ca23: ['Hipocampo: CA2 e CA3', 'limbic', '#a37ad0', 'Campos CA2 e CA3 do corno de Ammon; recebem as fibras musgosas do giro denteado.'],
  presubiculo: ['Pré-subículo e parassubículo', 'limbic', '#b997dd', 'Transição entre o subículo e o córtex entorrinal.'],
  prosenc_colinergico: ['Núcleos colinérgicos do prosencéfalo basal', 'deep', '#7f8fd6', 'Neurônios colinérgicos do prosencéfalo basal (área septal, banda diagonal, núcleo basal de Meynert), que projetam ao córtex e ao hipocampo.'],
};
Object.entries(F5_NOVOS).forEach(([id, [nome, grp, cor, f]]) => M(id, nome, grp, cor, f, '', ''));
REF(Object.keys(F5_NOVOS).filter(id => /^tal_|^zona/.test(id)), 'Forma: Allen Human Reference Atlas 3D 2020 (CC BY 4.0). Texto: a conferir no Machado (cap. 25, tálamo).');
REF(Object.keys(F5_NOVOS).filter(id => /^hip_(pre|para|sup|ant|peri|ven|dor|arq|lat|tub|pos)|nleito/.test(id)), 'Forma: Neudorfer C et al., Sci Data 2020 (CC BY 4.0). Texto: a conferir no Machado (cap. 26, hipotálamo).');
REF(['hip_ca1', 'hip_ca23', 'presubiculo', 'prosenc_colinergico'], 'Forma: MASSP 2.0, Bazin PL et al. 2024 (CC BY 4.0). Texto: a conferir no Machado (cap. 27).');
M('trato_optico', 'Trato óptico', 'dien', '#f0d264', 'Vai do quiasma ao corpo geniculado lateral, contornando o pedúnculo cerebral. Leva as fibras da metade temporal da retina do mesmo lado e da metade nasal da retina do lado oposto.', '', 'Lesão: hemianopsia homônima do lado oposto.');
M('nucleos_septais', 'Núcleos septais', 'limbic', '#c08fe0', 'Grupos de neurônios abaixo do rostro do corpo caloso e adiante da comissura anterior, na área septal. Ligam-se ao hipocampo pelo fórnice e ao hipotálamo.', '', '');
REF(['trato_optico', 'nucleos_septais'], 'Forma: Allen Human Reference Atlas 3D 2020 (CC BY 4.0). Texto: a conferir no Machado (cap. 27 e 29).');
// peças vistas só quando escolhidas: partes que ficariam dentro (ou por cima) da peça inteira
const F5_SO_SEL = new Set(['capsext', 'capsextr', 'hip_ca1', 'hip_ca23', 'giroden', 'presubiculo', 'subiculo', 'prosenc_colinergico']);
// esquemas sem peça real correspondente que atravessariam as peças reais: saem, mas voltam quando escolhidos
const F5_ESCONDE = new Set(['alveo', 'subst_inom', 'meynert', 'aderencia', 'giroden', 'subiculo', 'unco', 'gsubcal']);
const F5 = { modo: 'esquema', carga: null, ids: new Set() };
// hipófise, quiasma, bulbo olfatório, pineal, comissuras e nervos I e II (scripts/process/base_real.py): servem às camadas
// do diencéfalo e dos pares cranianos, então a primeira que precisar carrega
let baseCarga = null;
const BASE_FONTE = { fimbria: 'faixa modelada pelo Mímir sobre a margem do hipocampo do Allen, até a perna do fórnice', plexo: 'franjas modeladas pelo Mímir na fissura corióidea e no teto do III e do IV ventrículo', nc2: 'Visible Korean, com o começo levado ao quiasma', bulbolf: 'trajeto do Allen Human Reference Atlas, apoiado no córtex do Mímir', quiasma: 'união do trato óptico (Allen) com o nervo óptico (Visible Korean), feita pelo Mímir' };
function baseCarregar() {
  if (baseCarga) return baseCarga;
  if (!cbsLoader) { cbsLoader = new THREE.GLTFLoader(); if (window.MeshoptDecoder) cbsLoader.setMeshoptDecoder(window.MeshoptDecoder); }
  const abre = url => new Promise((ok, falha) => cbsLoader.load(url, g => {
    g.scene.updateMatrixWorld(true);
    g.scene.traverse(o => {
      if (!o.isMesh) return;
      const nome = o.name.includes('__') ? o.name : ((o.parent && o.parent.name) || ''), [nid, lado] = nome.split('__'), id = nid.replace(/^plexo\d$/, 'plexo'); if (!META[id]) return;   // os plexos do III e do IV ventrículo são peças à parte do mesmo item
      const nervo = /^nc/.test(id), geo = cbsGeo(o);
      (lado === 'e' ? [1, -1] : [0]).forEach(sx => {
        const m = new THREE.Mesh(nervo && sx < 0 ? geo.clone() : geo, stdMat(nervo ? vkCor(id) : META[id].color, { roughness: nervo ? 0.45 : 0.55 })); if (sx < 0) m.scale.x = -1;
        m.userData.semBolacha = true; m.userData.f5 = true;
        const esq = ITEMS[id] && ITEMS[id].meshes.find(x => x.userData.pai); if (esq) { m.userData.pai = esq.userData.pai; itemOf(esq.userData.pai).meshes.push(m); }
        register(id, m, sx); if (nervo) m.userData.base = vkCor(id);
      });
      F5.ids.add(id);
      if (!/^plexo\d$/.test(nid)) META[id].nota = (META[id].nota ? META[id].nota + ' ' : '') + 'No modelo realista: ' + (BASE_FONTE[id] || 'forma modelada pelo Mímir com as proporções dos livros, presa às peças reais vizinhas') + '.';
    });
    ok();
  }, undefined, falha));
  baseCarga = Promise.all([abre('models/base_real.glb'), abre('models/fino_real.glb')]).catch(e => { baseCarga = null; throw e; });
  return baseCarga;
}
function f5Carregar() {
  if (F5.carga) return F5.carga;
  if (!cbsLoader) { cbsLoader = new THREE.GLTFLoader(); if (window.MeshoptDecoder) cbsLoader.setMeshoptDecoder(window.MeshoptDecoder); }
  F5.carga = new Promise((ok, falha) => cbsLoader.load('models/prosencefalo_real.glb', g => {
    g.scene.updateMatrixWorld(true);
    g.scene.traverse(o => {
      if (!o.isMesh) return;
      const nome = o.name.includes('__') ? o.name : ((o.parent && o.parent.name) || ''), [id, lado] = nome.split('__');
      if (!META[id]) return;
      const geo = cbsGeo(o);
      (lado === 'e' ? [1, -1] : [0]).forEach(sx => {           // o arquivo traz o lado esquerdo e a linha média; o direito é o espelho
        const m = new THREE.Mesh(geo, stdMat(META[id].color, { roughness: 0.6 })); if (sx < 0) m.scale.x = -1;
        m.userData.f5 = true; m.userData.semBolacha = true; if (/^(vlat_|v3$)/.test(id)) m.userData.op0 = 0.42;   // ventrículos translúcidos: deixam ver o plexo
        const esq = ITEMS[id] && ITEMS[id].meshes.find(x => x.userData.pai); if (esq) { m.userData.pai = esq.userData.pai; itemOf(esq.userData.pai).meshes.push(m); }   // parte de um item maior (hipocampo, corpo caloso, ventrículo lateral)
        register(id, m, sx);
      });
      if (!F5_NOVOS[id] && !F5.ids.has(id)) META[id].nota = (META[id].nota ? META[id].nota + ' ' : '') + 'No modelo realista, a forma vem de atlas abertos feitos com cérebros reais (ver Créditos), ajustada ao cérebro do Mímir.';
      F5.ids.add(id);
    });
    // trajetos finos que só existem como linha: estria terminal, sobre as peças reais
    const faz = f => { const n = ALLMESH.length; f(); for (let i = n; i < ALLMESH.length; i++) { ALLMESH[i].userData.f5 = true; ALLMESH[i].userData.semBolacha = true; F5.ids.add(ALLMESH[i].userData.id); } };
    fetch('models/fase5_curvas.json').then(r => r.json()).then(C => {
      faz(() => fita('fmonro', [[0.05, 0.33, 0.94], [0.2, 0.41, 1.0], [0.38, 0.5, 1.03]], 0.08, 0.11, { ponta: false }));   // forame interventricular, entre a coluna do fórnice e o tálamo
      faz(() => tube('estria_t', C.estria_t, 0.035, 0.03, { seg: 90, rad: 8 }));
      applyVisibility(); applyAppearance();
    }).catch(e => console.warn('curvas', e)).then(baseCarregar).then(ok, falha);
  }, undefined, falha));
  return F5.carga;
}
let f5SemLigar = false;   // o botão geral Realista não liga camadas
function setNucleosReais(modo) {
  F5.modo = modo; const semLigar = f5SemLigar;
document.querySelectorAll('[data-f5]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f5 === modo ? 'true' : 'false'));
  const st = document.getElementById('f5Status');
  if (modo === 'esquema') { if (st) st.textContent = ''; applyVisibility(); applyAppearance(); return; }
  if (st) st.textContent = 'Carregando os núcleos reais…';
  f5Carregar().then(() => { if (st) st.textContent = ''; if (!semLigar) { ['deep', 'limbic', 'dien'].forEach(k => state.groupOn[k] = true); syncLayerUI(); } applyVisibility(); applyAppearance(); })
    .catch(e => { if (st) st.textContent = 'Não foi possível carregar models/prosencefalo_real.glb.'; console.warn(e); setNucleosReais('esquema'); });
}
const _visF5 = applyVisibility;
applyVisibility = function () {
  _visF5();
  const real = F5.modo === 'real';
  ALLMESH.forEach(m => {
    const u = m.userData;
    if (u.f5 && !real) { m.visible = m.visible && state.sel === u.id && f5SoReal(u.id); return; }   // no esquemático, a peça que só existe real aparece quando escolhida
    if (u.f5 && /^nc[12]$/.test(u.id) && state.nervos !== 'inteiro') { m.visible = false; return; }
    if (u.f5) { m.visible = real && m.visible && (!F5_SO_SEL.has(u.id) || escolhido(u.id)) && !(F5_TAL.test(u.id) && !f5VeTalamo()) && !(F5_HIP.test(u.id) && !f5Ve(F5_HIP)); return; }
    if (!real || u.massp || u.hcp || u.vk || u.suit || !F5.ids.size) return;
    if (F5.ids.has(u.id) || (F5_ESCONDE.has(u.id) && !escolhido(u.id)) || u.tratoEsq) m.visible = false;   // o esquema do mesmo item sai
  });
};
// tálamo: inteiro ou, ao escolher um núcleo, transparente em volta dos núcleos
const F5_TAL = /^tal_/, F5_HIP = /^hip_(preoptico|paraventricular|periventricular|lateral|ventromedial|arqueado|dorsomedial|supraoptico|supraquiasmatico|tuberomamilar|posterior|anterior)$/;
const f5Ve = re => !!state.sel && (re.test(state.sel) || !!(state.realce && Object.keys(state.realce).some(k => re.test(k)))), f5VeTalamo = () => f5Ve(F5_TAL);
const _apF5 = applyAppearance;
applyAppearance = function () {
  _apF5(); if (F5.modo !== 'real') return; const t = f5VeTalamo(), h = f5Ve(F5_HIP); if (!t && !h) return;
  ALLMESH.forEach(m => { if ((t && m.userData.id === 'talamo') || (h && m.userData.id === 'hipotal')) { m.material.opacity = Math.min(m.material.opacity, 0.18); m.material.transparent = true; m.material.depthWrite = false; } });
};
const f5SoReal = id => !!ITEMS[id] && !ITEMS[id].meshes.some(m => !m.userData.f5);
const _selF5 = select; select = function (id, opt) {
  _selF5(id, opt); if (F5.modo === 'real') { applyVisibility(); return; }
  if (id && (F5_NOVOS[id] || id === 'trato_optico' || id === 'nucleos_septais')) f5Carregar().then(() => { if (state.sel !== id) return; _selF5(id, opt); applyVisibility(); applyAppearance(); });
  else if (F5.ids.size) applyVisibility();
};
document.querySelectorAll('[data-f5]').forEach(b => b.addEventListener('click', () => setNucleosReais(b.dataset.f5)));
