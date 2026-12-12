/* ===== REFERÊNCIAS CONFERIDAS (12/12/2026) =====
   Cada ficha cita a fonte do texto com a página. O Machado foi pesquisado por inteiro (texto reconhecido da digitalização);
   o que ele não traz foi conferido no Prometheus ou em artigo de acesso livre. Ver docs/revisao_referencias.md.
   FONTE(ids, texto): fonte da ficha. LIMITE(ids, texto): o que é esquemático no desenho (não é pendência). */
const FONTE = (ids, t) => ids.forEach(id => { if (META[id]) META[id].ref = t; });
const LIMITE = (ids, t) => ids.forEach(id => { if (META[id]) META[id].lim = t; });
const _MA = t => 'Machado, Neuroanatomia Funcional, 4ª ed., ' + t;
const _PR = t => 'Prometheus, Cabeça e Neuroanatomia, p. ' + t;
const _NB = (titulo, n) => titulo + ', StatPearls, NCBI Bookshelf ' + n;
const _IRR = ' Irrigação: cap. 18, p. 163-166.';

// ---- córtex
Object.entries({
  gfs: 'cap. 7, p. 57; cap. 26, p. 239-241.', gfsm: 'cap. 7, p. 57 e 62; cap. 26, p. 239-240.', gfm: 'cap. 7, p. 57; cap. 26, p. 239-241; desvio do olhar: cap. 18, p. 165.',
  gfi_op: 'cap. 7, p. 57; cap. 26, p. 244-245.', gfi_tr: 'cap. 7, p. 57; cap. 26, p. 244-245.', gfi_or: 'cap. 7, p. 57.',
  gpre: 'cap. 7, p. 57; cap. 26, p. 239; cap. 18, p. 165.', gpos: 'cap. 7, p. 59; cap. 26, p. 235-236; cap. 18, p. 165.',
  gps: 'cap. 7, p. 59; cap. 26, p. 242.', gsm: 'cap. 7, p. 59-61; cap. 26, p. 240-242 e 245.', gang: 'cap. 7, p. 59; cap. 26, p. 242-245.',
  gts: 'cap. 7, p. 59; cap. 26, p. 238 e 244-245.', gtm: 'cap. 7, p. 59; cap. 26, p. 244.', gti: 'cap. 7, p. 59 e 62; cap. 26, p. 237.',
  gfus: 'cap. 7, p. 62; cap. 26, p. 237; cap. 18, p. 166.', gpt: 'cap. 7, p. 55-62.', gocc: 'cap. 7, p. 62; cap. 26, p. 236-237.',
  gcing: 'cap. 7, p. 62; cap. 27, p. 249-252.', gpara: 'cap. 7, p. 62; cap. 18, p. 165.', gprec: 'cap. 7, p. 61-62.', gcun: 'cap. 7, p. 62; cap. 29, p. 279-282.',
  gling: 'cap. 7, p. 62; cap. 29, p. 279-282.', gparahip: 'cap. 7, p. 62; cap. 28, p. 259.', greto: 'cap. 7, p. 62.', gsubc: 'cap. 7, p. 62; cap. 27, p. 253.',
  ginsula: 'cap. 7, p. 59-61; cap. 26, p. 242-243.', gtt: 'cap. 7, p. 59-61; cap. 26, p. 238; cap. 29, p. 276.', gcalc: 'cap. 7, p. 62; cap. 26, p. 236-237; cap. 29, p. 279-282.',
  gpolof: 'cap. 7, p. 55; cap. 26, p. 241.', gbsts: 'cap. 7, p. 59; cap. 26, p. 242.', cc_cut: 'cap. 7, p. 61.', dien_wall: 'cap. 6, p. 51-52.',
}).forEach(([id, t]) => FONTE([id], _MA(t + _IRR)));
if (META.gps) META.gps.c = 'Parte dele integra a área parietal posterior, ligada à percepção do espaço e do próprio corpo.';
if (META.gsm) META.gsm.c = 'Lesão à esquerda: apraxias e distúrbios de linguagem. Lesão do lobo parietal inferior à direita: síndrome de negligência (ignora o lado esquerdo do corpo e do espaço).';
if (META.gbsts) META.gbsts.f = 'Paredes da parte posterior do sulco temporal superior, entre os giros temporal superior e médio. Suas margens fazem parte da área parietal posterior, que integra visão, audição e tato.';

// ---- núcleos da base, substância branca, diencéfalo, límbico e ventrículos
Object.entries({
  caudado: 'cap. 7, p. 66; cap. 24, p. 223-227.', putame: 'cap. 7, p. 66; cap. 24, p. 223-227; cap. 18, p. 163.', gpe: 'cap. 24, p. 223-226.', gpi: 'cap. 24, p. 223-226.',
  accumbens: 'cap. 24, p. 223-225; cap. 27, p. 253-254.', capsint: 'cap. 7, p. 67; cap. 25, p. 230-231; cap. 18, p. 163.', cc: 'cap. 7, p. 61; cap. 25, p. 229-230.',
  comant: 'cap. 7, p. 61; cap. 25, p. 229-230.', compost: 'cap. 6, p. 52; cap. 17, p. 157.', laminaterm: 'cap. 6, p. 51; cap. 7, p. 61; cap. 18, p. 171.',
  amigdala: 'cap. 27, p. 250-252.', hipocampo: 'cap. 7, p. 65; cap. 28, p. 258-262.', fornice: 'cap. 7, p. 61 e 67; cap. 28, p. 259.', mamilar: 'cap. 6, p. 52; cap. 28, p. 259 e 262.',
  bulbolf: 'cap. 7, p. 62-65; cap. 29, p. 275-276.', talamo: 'cap. 6, p. 51-52; cap. 23, p. 215-218.', cgl: 'cap. 23, p. 217; cap. 29, p. 279-280.', cgm: 'cap. 23, p. 217; cap. 29, p. 276.',
  hipotal: 'cap. 21, p. 197-203.', subtal: 'cap. 23, p. 219; cap. 24, p. 225-227.', pineal: 'cap. 6, p. 52; cap. 23, p. 219-221.', hipofise: 'cap. 21, p. 201-202; artérias: Prometheus, p. 222-223.',
  quiasma: 'cap. 6, p. 52; cap. 29, p. 279-280.', mesenc: 'cap. 5, p. 47; cap. 16, p. 147-150.', ponte: 'cap. 5, p. 44-45; cap. 15, p. 141-146.', bulbo: 'cap. 5, p. 43-44; cap. 14, p. 133-139; cap. 19, p. 177.',
  pedunc: 'cap. 5, p. 47; cap. 16, p. 147-150.', colsup: 'cap. 5, p. 47; cap. 16, p. 148-149.', colinf: 'cap. 5, p. 47; cap. 16, p. 147-149; cap. 29, p. 276.', snegra: 'cap. 16, p. 149; cap. 24, p. 225-227.', rubro: 'cap. 16, p. 149.',
  cerebelo: 'cap. 5, p. 47-49; cap. 22, p. 208-214.', vermis: 'cap. 5, p. 47-49; cap. 22, p. 208-213.', vlat: 'cap. 7, p. 65.', v3: 'cap. 6, p. 51-52.', v4: 'cap. 5, p. 45-46.',
}).forEach(([id, t]) => FONTE([id], _MA(t + _IRR)));
FONTE(['claustro'], _MA('cap. 7, p. 66; cap. 24, p. 223. ') + _PR('209.'));
if (META.claustro) META.claustro.f = 'Estria de substância cinzenta lateral ao putame, entre as cápsulas externa e extrema. Tem conexões com quase todo o córtex e função ainda mal conhecida. O Machado o inclui entre os núcleos da base; o Prometheus conta só o caudado, o putame e o globo pálido.';
if (META.rubro) META.rubro.f = META.rubro.f.replace('rubroespinal', 'rubrospinal');
FONTE(['capsext', 'capsextr'], _MA('cap. 7, p. 66. ') + _PR('209.'));
FONTE(['aderencia'], _MA('cap. 6, p. 51 (pode faltar em 30% das pessoas); cap. 23, p. 217.'));
FONTE(['lobo_limb'], _MA('cap. 7, p. 62; cap. 27, p. 249.' + _IRR));
FONTE(['gsubcal'], _MA('cap. 7, p. 62; cap. 27, p. 253 (área septal).'));
FONTE(['pehipo'], _MA('cap. 7, p. 65; cap. 28, p. 259; ') + _NB('Neuroanatomy, Hippocampus', 'NBK482171') + '.');
FONTE(['hipo_corpo'], _MA('cap. 7, p. 65; cap. 28, p. 259-262.'));
FONTE(['alveo'], _NB('Neuroanatomy, Ventricular System', 'NBK532932') + '; The Anatomy of the Hippocampus, NCBI Bookshelf NBK575732.');
FONTE(['subiculo'], _MA('cap. 28, p. 261; ') + _PR('207; ') + _NB('Neuroanatomy, Hippocampus', 'NBK482171') + '.');
FONTE(['fimbria', 'giroden'], _MA('cap. 7, p. 65; cap. 28, p. 259. ') + _PR('207.'));
FONTE(['f_cingulo'], _MA('cap. 25, p. 229-230.'));
FONTE(['f_mamtal'], _MA('cap. 23, p. 216; cap. 28, p. 259.'));
FONTE(['estria_t'], _MA('cap. 7, p. 65; cap. 27, p. 251. ') + _PR('213.'));
FONTE(['subst_inom'], 'Practical microscopic neuroanatomy of the limbic system and basal forebrain identifiable on clinical 3T MRI, PMC10569190; núcleo basal de Meynert: Liu AKL et al., Acta Neuropathol 2015;129:527-540.');
FONTE(['meynert'], _MA('cap. 20, p. 194; cap. 28, p. 261-262; localização: Liu AKL et al., Acta Neuropathol 2015;129:527-540, doi:10.1007/s00401-015-1392-5.'));
FONTE(['trighab', 'comhab'], _MA('cap. 6, p. 52; cap. 23, p. 219. ') + _PR('224-225.'));
FONTE(['trato_optico'], 'Forma: Allen Human Reference Atlas 3D 2020 (CC BY 4.0). Texto: ' + _MA('cap. 6, p. 52; cap. 29, p. 279-280.'));
FONTE(['nucleos_septais'], 'Forma: Allen Human Reference Atlas 3D 2020 (CC BY 4.0). Texto: ' + _MA('cap. 27, p. 253.'));
FONTE(['zona_incerta'], 'Forma: Allen Human Reference Atlas 3D 2020 (CC BY 4.0). Texto: ' + _MA('cap. 23, p. 219. ') + _PR('224-225.'));

// ---- tálamo (cap. 23) e hipotálamo (cap. 21)
const _AL = 'Forma: Allen Human Reference Atlas 3D 2020 (CC BY 4.0). Texto: ', _NE = 'Forma: Neudorfer C et al., Sci Data 2020;7:305 (CC BY 4.0). Texto: ', _MS = 'Forma: MASSP 2.0, Bazin PL et al. 2024 (CC BY 4.0). Texto: ';
const _INTRA = 'Structural and functional organization of the midline and intralaminar nuclei of the thalamus, PMC9445584.';
FONTE(['tal_anterior'], _AL + _MA('cap. 23, p. 216.'));
FONTE(['tal_md', 'tal_va', 'tal_vl', 'tal_vpl', 'tal_vpm', 'tal_pulvinar'], _AL + _MA('cap. 23, p. 217.'));
FONTE(['tal_ld', 'tal_lp'], _AL + _MA('cap. 23, p. 217 (nota 1); ') + _NB('Neuroanatomy, Thalamic Nuclei', 'NBK549908') + '.');
FONTE(['tal_reuniens'], _AL + _INTRA); FONTE(['tal_linha_media'], _AL + _MA('cap. 23, p. 217 (grupo mediano).'));
FONTE(['tal_cm'], _AL + _MA('cap. 23, p. 217; ') + _INTRA); FONTE(['tal_pf'], _AL + _NB('Neuroanatomy, Thalamic Nuclei', 'NBK549908') + '.');
if (META.tal_md) { META.tal_md.name = 'Núcleo dorsomedial (mediodorsal) do tálamo'; META.tal_md.f = 'Grande núcleo do grupo medial. Recebe fibras principalmente da amígdala e tem conexões nos dois sentidos com a área pré-frontal.'; }
if (META.tal_ld) META.tal_ld.f = 'Núcleo do subgrupo dorsal do grupo lateral do tálamo.';
if (META.tal_lp) META.tal_lp.f = 'Núcleo do subgrupo dorsal do grupo lateral do tálamo, à frente do pulvinar.';
if (META.tal_vpm) META.tal_vpm.f = 'Relé da sensibilidade de parte da cabeça, pelo lemnisco trigeminal, e da gustação. Projeta a sensibilidade ao giro pós-central e a gustação à parte anterior da ínsula.';
if (META.tal_pulvinar) META.tal_pulvinar.f = 'Maior núcleo do tálamo, na parte posterior. Tem conexões nos dois sentidos com a área de associação temporoparietal (giros angular e supramarginal) e parece participar da atenção seletiva.';
FONTE(['hip_preoptico', 'hip_supraoptico', 'hip_paraventricular'], _NE + _MA('cap. 21, p. 197-202.'));
FONTE(['hip_supraquiasmatico'], _NE + _MA('cap. 21, p. 200 e 203.')); FONTE(['hip_anterior'], _NE + _MA('cap. 21, p. 197-201.'));
FONTE(['hip_periventricular', 'hip_dorsomedial', 'hip_posterior'], _NE + _MA('cap. 21, p. 197-198.'));
FONTE(['hip_ventromedial', 'hip_lateral'], _NE + _MA('cap. 21, p. 197 e 201.')); FONTE(['hip_arqueado'], _NE + _MA('cap. 21, p. 201-202.'));
FONTE(['hip_tuberomamilar'], _NE + _MA('cap. 20, p. 194; cap. 21, p. 197.')); FONTE(['nleito_estria'], _NE + _MA('cap. 21, p. 204 (núcleo da estria terminal); cap. 27, p. 251.'));
FONTE(['hip_ca1', 'hip_ca23'], _MS + _MA('cap. 28, p. 259-261; ') + _NB('Neuroanatomy, Hippocampus', 'NBK482171') + '.');
FONTE(['presubiculo'], _MS + 'The limbic system, PMC2917081.'); FONTE(['prosenc_colinergico'], _MS + _MA('cap. 20, p. 194; ') + 'Liu AKL et al., Acta Neuropathol 2015;129:527-540.');

// ---- tronco: a estrutura do bulbo é o cap. 14; a da ponte, o 15; a do mesencéfalo, o 16
Object.entries({
  nuoliva: 'cap. 14, p. 135; cap. 22, p. 212.', nugrac: 'cap. 5, p. 44; cap. 14, p. 134; cap. 29, p. 269.', nucun: 'cap. 5, p. 44; cap. 14, p. 134; cap. 29, p. 269.',
  nupont: 'cap. 15, p. 141; cap. 22, p. 210.', freticular: 'cap. 20, p. 183-188.', ctrap: 'cap. 15, p. 141-144; cap. 29, p. 276.', flm: 'cap. 15, p. 143; cap. 16, p. 149; cap. 19, p. 182.',
  nuolivam: 'cap. 14, p. 135.', nuolivad: 'cap. 14, p. 135.', nucunac: 'cap. 14, p. 135.', nuolivas: 'cap. 15, p. 142-144; cap. 29, p. 275-276.',
}).forEach(([id, t]) => FONTE([id], _MA(t + (/^nuoliva[mds]$|nucunac/.test(id) ? '' : ' Gabarito dos cortes: Unicamp, série axial.'))));
const _MSP = 'Forma e posição: MASSP 2.0, Bazin PL et al., 2024, doi:10.21942/uva.27291579.v2 (CC BY 4.0). Texto: ';
FONTE(['massp_atv'], _MSP + _MA('cap. 16, p. 149; cap. 20, p. 193.')); FONTE(['massp_scp'], _MSP + _MA('cap. 16, p. 149; cap. 29, p. 283.'));
FONTE(['massp_ppn'], _MSP + _MA('cap. 20, p. 185-186 e 194.')); FONTE(['massp_rafe_d', 'massp_rafe_m'], _MSP + _MA('cap. 15, p. 145; cap. 16, p. 149; cap. 20, p. 183 e 192.'));

// ---- grandes vias (fibras do HCP1065)
const _HC = 'Feixe: atlas HCP1065, Yeh FC, Nat Commun 2022;13:4933 (CC BY-SA 4.0), dados do Human Connectome Project. Texto: ';
Object.entries({
  hcp_corticopontino: _MA('cap. 15, p. 141; cap. 22, p. 210.'), hcp_reticular: _MA('cap. 30, p. 288.'), hcp_dentatorubrotalamico: _MA('cap. 22, p. 210-211; ') + 'fibras não cruzadas: Structural and functional connectivity of the nondecussating dentato-rubro-thalamic tract, PMC6002752.',
  hcp_pcs: _MA('cap. 15, p. 145; cap. 16, p. 149.'), hcp_pcm: _MA('cap. 15, p. 141; cap. 22, p. 210.'), hcp_pci: _MA('cap. 14, p. 137; cap. 22, p. 209-212.'),
  hcp_rad_talamica_ant: _MA('cap. 7, p. 67; cap. 23, p. 217; cap. 25, p. 231.'), hcp_rad_talamica_sup: _MA('cap. 23, p. 217; cap. 25, p. 231.'), hcp_rad_talamica_post: _MA('cap. 23, p. 217; cap. 25, p. 231.'),
  hcp_cc_forceps_menor: _MA('cap. 7, p. 61; ') + _NB('Neuroanatomy, Corpus Callosum', 'NBK448209') + '.', hcp_cc_forceps_maior: _MA('cap. 7, p. 61; ') + _NB('Neuroanatomy, Corpus Callosum', 'NBK448209') + '; ' + _PR('209.'),
  hcp_cc_corpo: _MA('cap. 25, p. 229-230.'), hcp_cc_tapete: _NB('Neuroanatomy, Ventricular System', 'NBK532932') + '.', hcp_com_anterior: _MA('cap. 7, p. 61; cap. 25, p. 229-230.'),
  hcp_fornix: _MA('cap. 7, p. 67; cap. 28, p. 259.'), hcp_cingulo: _MA('cap. 25, p. 229-230.'), hcp_fls: _MA('cap. 25, p. 229-230.') + ' ' + _PR('208.'), hcp_arqueado: _MA('cap. 25, p. 229-230; cap. 26, p. 244-245.'),
  hcp_fli: _MA('cap. 25, p. 229-230.'), hcp_uncinado: _MA('cap. 25, p. 229-230.'), hcp_flmedio: 'a mesma fonte do feixe (o Machado não o descreve).',
  hcp_ffoi: 'A narrative review of the anatomy and function of the white matter tracts in language production and comprehension, PMC10083342.', hcp_capsula_extrema: _MA('cap. 7, p. 66 (cápsula extrema); ') + 'PMC10083342.',
  hcp_fpm: _MA('cap. 21, p. 197; cap. 27, p. 253.'), hcp_corticoestriatal: _MA('cap. 24, p. 223-225; cap. 25, p. 231.'), hcp_alcas_nb: _PR('225. ') + _MA('cap. 24, p. 225.'),
}).forEach(([id, t]) => FONTE([id], _HC + t));
if (META.hcp_capsula_extrema) META.hcp_capsula_extrema.f = 'Fibras de associação que passam pela cápsula extrema, a lâmina branca entre o claustro e o córtex da ínsula.';

// ---- artérias, veias e seios
const CORTICAIS = ['a_fbl', 'a_fbm', 'a_cent', 'a_par', 'a_ang', 'a_temp', 'calmarg', 'a_calc', 'a_parocc', 'a_dorsalcc', 'a_tempinf', 'a_polfront', 'a_frontmed', 'a_prefront', 'a_tempant', 'a_tempmed', 'a_temppost', 'pericalosa'];
FONTE(CORTICAIS, 'Nomes e trajeto dos ramos: ' + _PR('249. ') + 'Territórios: ' + _MA('cap. 18, p. 164-166.'));
LIMITE(CORTICAIS, 'Os ramos finos são ilustrativos: mostram que a artéria se divide até a borda do território, não o número real de ramos. O trajeto se apoia na superfície do modelo.');
FONTE(['a_hipof'], _MA('cap. 18, fig. 18.3, p. 162. ') + _PR('60 e 222-223.'));
FONTE(['centrais_am', 'centrais_pl'], _MA('cap. 18, p. 163. ') + 'Divisão em grupos: Terminologia Anatomica (aa. centrales anteromediales, A12.2.07.024, e posterolaterales, A12.2.07.089). ' + _PR('251.'));
FONTE(['vertebral'], _MA('cap. 18, p. 163. ') + _PR('247 e 252.'));
FONTE(['lenticulo'], _MA('cap. 18, p. 163 e 165. ') + _PR('251.'));
FONTE(['acm2', 'acp1'], _PR('248 (segmentos). ') + _MA('cap. 18, p. 165-166.'));
const VPROF = ['v_talest', 'v_coroid', 'v_septo'], VBASE = ['v_profmed', 'v_cerant', 'basal'], VFOSSA = ['v_pontomes', 'v_amponte', 'v_alponte', 'v_ambulbo', 'v_recesso'], VCEREB = ['v_vermsup', 'v_verminf', 'v_cerebsup', 'v_cerebinf'];
FONTE(VPROF, _PR('258-260. ') + 'Sistema venoso profundo: ' + _MA('cap. 18, p. 168.')); FONTE(VBASE, _PR('259. ') + _MA('cap. 8, fig. 8.3, p. 72; cap. 18, p. 168.'));
FONTE(['trolard', 'labbe'], _PR('256 e 258-259.')); FONTE(['v_occint'], _PR('258.')); FONTE(['v_comunpost'], 'Cullen S et al., The Anastomotic Venous Circle of the Base of the Brain, Interv Neuroradiol 2005;11:325, doi:10.1177/159101990501100404.');
FONTE(['v_pontomes', 'v_amponte', 'v_alponte'], _PR('261.')); FONTE(['v_ambulbo'], 'Terminologia Anatomica A12.3.06.049; Cai M et al., Neuroradiology 2015;57:163-169, doi:10.1007/s00234-014-1450-z. Continuidade com as veias da medula: ' + _PR('261.'));
FONTE(['v_recesso'], 'Terminologia Anatomica A12.3.06.054; veias da fossa posterior: Matsushima T et al., J Neurosurg 1983;59:63-105, doi:10.3171/jns.1983.59.1.0063.');
FONTE(VCEREB, _PR('260. ') + 'Drenagem: Matsushima T et al., J Neurosurg 1983;59:63-105, doi:10.3171/jns.1983.59.1.0063.');
LIMITE([].concat(VPROF, VBASE, VFOSSA, VCEREB, ['trolard', 'labbe', 'v_occint', 'v_comunpost']), 'Trajeto esquemático. As veias do encéfalo variam muito de pessoa para pessoa.');
LIMITE(['a_oft', 'a_labir', 'a_pont', 'a_espant', 'acm2', 'acp1', 'a_hipof', 'centrais_am', 'centrais_pl', 'socc', 'sinterc', 'vertebral'], 'Trajeto esquemático: a origem e o destino seguem os livros; as curvas do modelo são aproximadas.');

// ---- nervos, crânio e vias
FONTE(['n_v1ramos', 'n_infraorb'], _PR('76.')); FONTE(['n_alvinf'], _PR('77.')); FONTE(['n7_ramos'], _PR('79.')); FONTE(['g_x'], _MA('cap. 10, p. 101.'));
FONTE(['n_oft', 'n_max', 'n_mand'], _MA('cap. 8, fig. 8.2, p. 71 (forames); cap. 10, p. 98. ') + _PR('74-77.'));
if (META.nc5) META.nc5.ref = _MA('cap. 10, p. 98; origem aparente: cap. 5, p. 44; lesões: cap. 19, p. 180; forames: cap. 8, fig. 8.2, p. 71. ') + _PR('74-77.');
LIMITE(['n_v1ramos', 'n_infraorb', 'n_alvinf', 'n7_ramos', 'g_x'], 'Trajeto esquemático depois da saída do crânio.');
const _VK = 'Forma: Visible Korean male head dataset, Kim CY e Park JS, 2026 (CC BY-NC 4.0, uso não comercial). Texto: ';
FONTE(['vk_coclea', 'vk_labirinto'], _VK + _MA('cap. 29, p. 276-277. ') + _PR('148-151.')); FONTE(['vk_ossiculos'], _VK + _PR('143-147.'));
FONTE(['vk_meato_int'], _VK + _MA('cap. 8, fig. 8.2, p. 71; cap. 10, p. 99; cap. 18, p. 163.'));
FONTE(['osso_esfenoide', 'osso_temporal', 'osso_occipital', 'osso_etmoide', 'osso_frontal'], _VK + _PR('10-27.'));
LIMITE(['v_hip'], 'O trajeto das fibras do hipotálamo até o tronco e a medula não foi desenhado, porque o Machado não o descreve em detalhe.');
LIMITE(['v_vest'], 'A via vestibular consciente não foi desenhada: o livro diz que o trajeto é controverso (p. 278).');
LIMITE(['v_papez'], 'A lesão dos corpos mamilares e dos núcleos anteriores do tálamo causa a síndrome de Korsakoff (cap. 28, p. 262).');
LIMITE(['nc4'], 'O trecho dentro do mesencéfalo, onde as fibras contornam a substância cinzenta central e cruzam com as do outro lado (cap. 16), não foi desenhado.');
LIMITE(['s_olfat'], 'Traçado pela borda entre duas regiões da parcelação, que só aproxima o sulco olfatório.');
LIMITE(['fimbria', 'giroden', 'gsubcal', 'alveo', 'subiculo', 'f_cingulo', 'f_mamtal', 'estria_t', 'subst_inom', 'meynert', 'trighab', 'comhab', 'bracsup', 'sullatmes'], 'Forma e tamanho aproximados, desenhados sobre as malhas reais.');
LIMITE(['arbvida'], 'O desenho das lâminas é esquemático; o nome "árvore da vida" está no Machado (cap. 5, p. 47).');
LIMITE(['cb_lingula', 'cb_central', 'cb_culmen', 'cb_declive', 'cb_folium', 'cb_tuber', 'cb_piramide', 'cb_uvula', 'cb_asa', 'cb_quadant', 'cb_quadpost', 'cb_semisup', 'cb_semiinf', 'cb_biventre'], 'Os limites dos lóbulos são aproximados. A correspondência entre verme e hemisfério segue o esquema do Machado (cap. 5, p. 49).');
LIMITE(['me_rub', 'me_ste', 'me_sol'], 'O limite inferior mostrado aqui é aproximado.');
FONTE(['me_ste'], 'Duus, 5ª ed., fig. 2.20, p. 36; ' + _PR('234.'));
FONTE(['obex'], _MA('cap. 5, fig. 5.2, p. 45; canal central: p. 44.')); FONTE(['fossarom'], _MA('cap. 5, p. 45-46. ') + 'O nome "fossa romboide" é do ' + _PR('227-228.'));
FONTE(['bracsup'], _MA('cap. 5, fig. 5.2, p. 45; cap. 16, p. 148-149; cap. 29, p. 279.'));
FONTE(['medula'], _MA('cap. 4, p. 35-37; limite com o bulbo: cap. 5, p. 43.'));
if (META.me_iml) META.me_iml.ref = _MA('cap. 11, p. 105; cap. 13, p. 124.'); if (META.me_nace) META.me_nace.ref = _MA('cap. 10, p. 101. ') + _PR('271.');
