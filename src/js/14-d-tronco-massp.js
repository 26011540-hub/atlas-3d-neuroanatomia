/* ===== NÚCLEOS DO TRONCO DO MASSP 2.0 =====
   Bazin PL, Forstmann BU, Alkemade A, Miletic S. MASSP 2.0 Lifespan Probabilistic Atlas, 2024 (CC BY 4.0):
   compartimento mais provável em 97 pessoas de 18 a 80 anos, levado do MNI2009b ao espaço do atlas por
   scripts/process/mni_para_mimir.py (afim pelas estruturas subcorticais) e scripts/process/massp_nucleos.py.
   Modo "MASSP": as malhas reais substituem os esquemas do Mímir dos mesmos núcleos; os núcleos novos
   (área tegmentar ventral, substância cinzenta periaquedutal, pedunculopontino, rafe) só existem nele.
   Os núcleos dos nervos cranianos continuam sendo esquemas do Mímir (o MASSP não os tem). */
M('massp_atv', 'Área tegmentar ventral', 'stem', '#e0b33c', 'Grupo de neurônios dopaminérgicos no tegmento do mesencéfalo, medial à substância negra. É a origem das vias dopaminérgicas mesolímbica e mesocortical.', '', '');
M('massp_scp', 'Substância cinzenta periaquedutal', 'stem', '#7fb6d8', 'Substância cinzenta que envolve o aqueduto do mesencéfalo. Participa da modulação da dor (via descendente analgésica) e de respostas de defesa.', '', '');
M('massp_ppn', 'Núcleo pedunculopontino', 'stem', '#a77fd6', 'Núcleo do tegmento na transição entre o mesencéfalo e a ponte, junto ao pedúnculo cerebelar superior. Tem neurônios colinérgicos e participa do controle da marcha e do sono.', '', '');
M('massp_rafe_d', 'Núcleo dorsal da rafe', 'stem', '#f2f2f2', 'Núcleo serotoninérgico na linha média do tegmento do mesencéfalo, abaixo do aqueduto.', '', '');
M('massp_rafe_m', 'Núcleo mediano da rafe', 'stem', '#f0a0d8', 'Núcleo serotoninérgico na linha média da parte alta da ponte, ventral ao dorsal da rafe.', '', '');
M('nuolivam', 'Núcleo olivar acessório medial', 'stem', '#b98f3e', 'Lâmina de substância cinzenta medial ao núcleo olivar inferior, junto ao lemnisco medial. Faz parte do complexo olivar inferior, que envia fibras olivocerebelares ao cerebelo.', '', '');
M('nuolivad', 'Núcleo olivar acessório dorsal', 'stem', '#dbb765', 'Lâmina de substância cinzenta dorsal ao núcleo olivar inferior. Faz parte do complexo olivar inferior, que envia fibras olivocerebelares ao cerebelo.', '', '');
M('nucunac', 'Núcleo cuneiforme acessório', 'stem', '#79a3e2', 'Pequeno núcleo lateral ao núcleo cuneiforme. Dele partem fibras cuneocerebelares, que levam ao cerebelo a propriocepção inconsciente do membro superior e do pescoço.', '', '');
M('nuolivas', 'Complexo olivar superior', 'stem', '#c58bd9', 'Grupo de núcleos no tegmento da ponte inferior, dorsal ao corpo trapezoide. Recebe fibras dos núcleos cocleares dos dois lados e participa da localização do som; dele partem fibras para o lemnisco lateral.', '', '');
REF(['nuolivam', 'nuolivad', 'nucunac', 'nuolivas'], 'Machado, Neuroanatomia Funcional, 4ª ed., cap. 16 (estrutura do bulbo); página a confirmar.');
CONF(['nuolivam', 'nuolivad', 'nucunac', 'nuolivas'], 'Página do Machado a confirmar.');
['nuolivam', 'nuolivad', 'nucunac', 'nuolivas'].forEach(id => NOTA(id, 'Só no modelo realista. Forma modelada pelo Mímir; posição pelas regiões reais da superfície do tronco.'));
const MASSP_IDS = ['snegra', 'rubro', 'subtal', 'colinf', 'colsup', 'cgl', 'cgm', 'massp_atv', 'massp_scp', 'massp_ppn', 'massp_rafe_d', 'massp_rafe_m'];
REF(MASSP_IDS.filter(id => /^massp_/.test(id)), 'Forma e posição: MASSP 2.0, Bazin PL et al., 2024, doi:10.21942/uva.27291579.v2 (CC BY 4.0). Texto: a confirmar no Machado (REVISAR.md).');
MASSP_IDS.filter(id => /^massp_/.test(id)).forEach(id => NOTA(id, 'Só no modo MASSP dos núcleos do tronco (média de 97 pessoas, posição levada ao atlas por uma afim com erro de 3 a 5 mm no tronco).'));
const escolhido = id => state.sel === id || !!(state.licao && state.licao.set && state.licao.set[id]) || !!(state.quiz && state.quiz.target === id);   // peça pedida pelo estudante, pela lição ou pelo teste
const MSP_SO_SEL = new Set(['massp_ppn', 'massp_atv', 'massp_rafe_d', 'massp_rafe_m']);   // núcleos do tegmento: aparecem quando escolhidos
const _selMsp = select; select = function (id, opt) { _selMsp(id, opt); if (MSP.modo === 'massp') { applyVisibility(); return; }
  if (id && /^(massp_|nuoliva[mds]$|nucunac$)/.test(id)) msCarregar().then(() => { if (state.sel !== id) return; _selMsp(id, opt); applyVisibility(); applyAppearance(); }); else if (MSP.ids.size) applyVisibility(); };
const MSP = { modo: 'esquema', carga: null, ids: new Set() };
function msCarregar() {
  if (MSP.carga) return MSP.carga;
  if (!cbsLoader) { cbsLoader = new THREE.GLTFLoader(); if (window.MeshoptDecoder) cbsLoader.setMeshoptDecoder(window.MeshoptDecoder); }
  const monta = g => {
    g.scene.updateMatrixWorld(true);
    g.scene.traverse(o => {
      if (!o.isMesh) return;
      const nome = o.name.includes('__') ? o.name : (o.parent && o.parent.name) || '', id = nome.split('__')[0], lado = nome.split('__')[1];
      if (!META[id]) return;
      const geo = cbsGeo(o); MSP.ids.add(id);
      (lado === 'e' ? [1, -1] : [0]).forEach(sx => { const m = new THREE.Mesh(geo, stdMat(META[id].color, { roughness: 0.55 })); if (sx < 0) m.scale.x = -1; m.userData.massp = true; m.userData.semBolacha = true; if (id === 'freticular') m.userData.op0 = 0.45; register(id, m, sx); });
      if (/^(nu(oliva|grac|cun|pont)|freticular|ctrap)$/.test(id)) META[id].nota = 'Forma modelada pelo Mímir pela descrição dos livros; posição tirada das regiões reais da superfície do tronco (oliva, tubérculos, base da ponte).' + (id === 'freticular' ? ' A malha aberta representa a rede de neurônios e fibras; não é um contorno real.' : '');
    });
  };
  const glb = url => new Promise((ok, falha) => cbsLoader.load(url, g => { monta(g); ok(); }, undefined, falha));
  MSP.carga = Promise.all([glb('models/mesencefalo_real.glb'), glb('models/tronco_interno_real.glb')]).then(() =>
    // braços dos colículos, do colículo ao corpo geniculado, pela superfície (scripts/process/prosencefalo_real.py)
      fetch('models/fase5_curvas.json').then(r => r.json())).then(C => {
      ['bracsup', 'bracinf'].forEach(id => { const n = ALLMESH.length; fita(id, C[id], 0.1, 0.045, { up: [0.3, 0.4, -0.85] }); for (let i = n; i < ALLMESH.length; i++) { ALLMESH[i].userData.massp = true; ALLMESH[i].userData.semBolacha = true; } MSP.ids.add(id); });
    });
  return MSP.carga;
}
// as faces já cortadas do tronco valem para um modelo só: ao trocar (ou quando as peças chegam), refaz
function tcRefazFaces() {
  Object.keys(TC_CACHE).forEach(k => delete TC_CACHE[k]); TCF.cache.forEach(S => { if (S.tex) S.tex.dispose(); }); TCF.cache.clear();
  if (TCF.on && state.troncoIso && state.tc && typeof state.tc.f === 'number') tcMostrarF(state.tc.f, true);
}
function setTroncoNucleos(modo) {
  const mudou = MSP.modo !== modo; MSP.modo = modo; const semLigar = f5SemLigar;
  document.querySelectorAll('[data-msp]').forEach(b => b.setAttribute('aria-pressed', b.dataset.msp === modo ? 'true' : 'false'));
  const st = document.getElementById('mspStatus');
  if (modo === 'esquema') { if (mudou) tcRefazFaces(); if (st) st.textContent = ''; applyVisibility(); applyAppearance(); return; }
  if (st) st.textContent = 'Carregando os núcleos do MASSP…';
  msCarregar().then(() => { if (mudou && MSP.modo === 'massp') tcRefazFaces(); if (st) st.textContent = ''; if (!semLigar && !state.groupOn.stem) { state.groupOn.stem = true; syncLayerUI(); } applyVisibility(); applyAppearance(); })
    .catch(e => { if (st) st.textContent = 'Não foi possível carregar models/mesencefalo_real.glb.'; console.warn(e); setTroncoNucleos('esquema'); });
}
const _visMsp = applyVisibility;
applyVisibility = function () {
  _visMsp();
  const real = MSP.modo === 'massp';
  ALLMESH.forEach(m => {
    const u = m.userData;
    if (u.massp && !real) { m.visible = m.visible && state.sel === u.id && !ITEMS[u.id].meshes.some(x => !x.userData.massp); return; }   // no esquemático, a peça que só existe real aparece quando escolhida
    if (u.massp) { m.visible = real && m.visible && (!MSP_SO_SEL.has(u.id) || (escolhido(u.id) && !state.troncoIso)); return; }
    if (real && MSP.ids.has(u.id) && !u.f5) m.visible = false;                 // os esquemas dos mesmos núcleos saem
  });
};
BOL_FORA.massp_atv = BOL_FORA.massp_scp = BOL_FORA.massp_ppn = BOL_FORA.massp_rafe_d = BOL_FORA.massp_rafe_m = 1;
document.querySelectorAll('[data-msp]').forEach(b => b.addEventListener('click', () => setTroncoNucleos(b.dataset.msp)));
