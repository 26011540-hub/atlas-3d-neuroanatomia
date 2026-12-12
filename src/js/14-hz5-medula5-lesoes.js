/* ===== MEDULA ESPINAL, 5: lesões =====
   Cada síndrome diz só quais partes da medula atinge, de que lado e em que níveis. O déficit é calculado (medDeficit) a partir do
   caminho das vias: quem já cruzou, quem ainda vai cruzar e o que está no próprio segmento.
   Fontes: Machado, 4ª ed., cap. 19, p. 174-176; Duus, 5ª ed., cap. 3, p. 54-64 (figs. 3.8 a 3.23) e cap. 11, p. 363; dermátomos:
   Duus, fig. 2.6, p. 21, e Machado, figs. 9.10 e 9.11, p. 91-92. Consulta só: o corpo e as áreas são desenho próprio. */
const ML_T = MEDT;
// partes: f funículo posterior, c corticospinal lateral, e espinocerebelares, s espinotalâmicos, a coluna anterior, p coluna
// posterior, x comissura branca, i coluna lateral, v parassimpático sacral, rp e ra raízes posterior e anterior
const MED_LES = {
  hemi: { nome: 'Hemissecção (Brown-Séquard)', partes: 'fcesapxirpra', area: ['metade'], uni: true, t: 13, min: 0, max: 24, causa: 'Trauma e hérnia de disco cervical são as causas mais comuns. Costuma ser parcial.', chave: 'Do lado da lesão: força e posição. Do lado oposto: dor e temperatura.', fonte: 'Machado, 4ª ed., cap. 19, p. 175; Duus, 5ª ed., p. 58-59' },
  sir: { nome: 'Siringomielia', partes: 'x', area: ['central'], ext: [-3, 3], t: 6, min: 3, max: 17, grau: ['Cavidade pequena', 'Cavidade grande'], partes2: 'xac', area2: ['centralG'], causa: 'Cavidade com líquido no centro da medula, quase sempre cervical.', chave: 'Dissociação sensitiva: perde dor e temperatura dos dois lados, só nos segmentos da cavidade, e mantém tato e posição.', mais: 'Queimaduras sem dor nas mãos são uma queixa típica. Ao crescer, a cavidade atinge a coluna anterior (fraqueza flácida nos braços) e os tratos corticospinais (espasticidade nas pernas).', fonte: 'Machado, 4ª ed., cap. 19, p. 175-176; Duus, 5ª ed., p. 55-56' },
  aea: { nome: 'Artéria espinal anterior', partes: 'cesaxiv', area: ['anterolateral'], t: 17, min: 0, max: 30, esf: true, causa: 'Infarto no território da artéria espinal anterior. Começa de repente, em geral com dor.', chave: 'Perde força, dor e temperatura dos dois lados, e mantém posição e vibração: o funículo posterior é irrigado pelas artérias espinais posteriores.', fonte: 'Machado, 4ª ed., cap. 18, p. 168-169; Duus, 5ª ed., p. 64 e 363' },
  aep: { nome: 'Artérias espinais posteriores', partes: 'fprp', area: ['fpost', 'cpost'], t: 13, min: 0, max: 28, causa: 'Infarto raro, no território posterior.', chave: 'Perde posição e vibração abaixo da lesão, e toda a sensibilidade no segmento atingido. A força se mantém, a não ser que os tratos corticospinais também sejam atingidos.', fonte: 'Duus, 5ª ed., p. 363' },
  tab: { nome: 'Tabes dorsal', partes: 'f', area: ['fpost'], raiz: 'rp', t: 19, min: 8, max: 25, arref: true, causa: 'Neurossífilis: destrói as raízes posteriores, sobretudo a divisão medial, e com elas o funículo posterior.', chave: 'Ataxia sensitiva: perde posição, vibração e tato discriminativo, com sinal de Romberg e reflexos abolidos nas pernas.', fonte: 'Machado, 4ª ed., cap. 19, p. 174; Duus, 5ª ed., p. 55' },
  dcs: { nome: 'Degeneração combinada subaguda', partes: 'fc', area: ['fpost', 'csl'], t: 13, min: 3, max: 18, causa: 'Deficiência de vitamina B12.', chave: 'Funículo posterior e corticospinais juntos: ataxia sensitiva e Romberg, mais paraparesia espástica com Babinski. Dor e temperatura preservadas.', fonte: 'Duus, 5ª ed., p. 56, fig. 3.13' },
  fri: { nome: 'Ataxia de Friedreich', partes: 'fec', area: ['fpost', 'csl', 'periferia'], t: 13, min: 3, max: 20, arref: true, causa: 'Doença hereditária recessiva, que começa antes dos 25 anos.', chave: 'Ataxia grave, porque somam funículo posterior e tratos espinocerebelares. Reflexos abolidos nas pernas e, com o tempo, espasticidade.', fonte: 'Duus, 5ª ed., p. 58, fig. 3.17' },
  pol: { nome: 'Poliomielite', partes: 'a', area: ['cant'], ext: [-1, 1], lado: true, uni: true, t: 22, min: 4, max: 26, causa: 'O vírus destrói os neurônios motores da coluna anterior, sobretudo nas intumescências.', chave: 'Só neurônio motor inferior: paralisia flácida e atrofia nos músculos dos segmentos atingidos. Sensibilidade normal.', fonte: 'Machado, 4ª ed., cap. 19, p. 174; Duus, 5ª ed., p. 56-57' },
  ela: { nome: 'Esclerose lateral amiotrófica', partes: 'ac', area: ['cant', 'csl'], ext: [-2, 2], t: 6, min: 4, max: 24, causa: 'Degeneração dos neurônios motores superiores e inferiores.', chave: 'Fraqueza flácida e espástica ao mesmo tempo, com fasciculações e sensibilidade preservada.', mais: 'Na ELA, os reflexos podem continuar vivos mesmo no membro atrofiado.', fonte: 'Machado, 4ª ed., cap. 19, p. 174; Duus, 5ª ed., p. 57, fig. 3.15' },
  tra: { nome: 'Transecção completa', partes: 'fcesapxivrpra', area: ['tudo'], t: 17, min: 0, max: 24, esf: true, causa: 'Trauma, na maioria das vezes. Também mielite transversa.', chave: 'Perde tudo abaixo da lesão: força, todas as sensibilidades e o controle de bexiga, reto e função sexual.', mais: 'Choque medular: logo após a lesão a paralisia é flácida e os reflexos somem. Em dias ou semanas eles voltam, exagerados, com Babinski e esvaziamento reflexo da bexiga.', fonte: 'Machado, 4ª ed., cap. 19, p. 176; Duus, 5ª ed., p. 59-62' },
  epi: { nome: 'Epicone (L4 a S2)', partes: 'fesapxrpra', area: ['tudo'], fixo: [23, 26], t: 24, min: 23, max: 26, esf: true, causa: 'Lesão rara, da medula entre L4 e S2.', chave: 'Fraqueza no quadril, no tornozelo e nos dedos. Reflexo aquileu abolido e patelar preservado. Bexiga e intestino só se esvaziam de forma reflexa.', fonte: 'Duus, 5ª ed., p. 62' },
  con: { nome: 'Cone medular (S3 para baixo)', partes: 'fesapxvrpra', area: ['tudo'], fixo: [27, 30], t: 28, min: 27, max: 30, causa: 'Tumor, isquemia ou hérnia lombar maciça.', chave: 'Anestesia em sela, com bexiga e reto paralisados e impotência, e pernas fortes, com reflexo aquileu presente.', fonte: 'Duus, 5ª ed., p. 62' },
  cau: { nome: 'Cauda equina', partes: '', area: ['raizes'], raiz: 'rpra', fixo: [23, 30], t: 28, min: 26, max: 30, causa: 'Compressão das raízes abaixo do cone, por tumor ou hérnia.', chave: 'É lesão de raiz, não de medula: dor radicular, fraqueza flácida sem reflexos e perda de todas as sensibilidades nas pernas e na sela, muitas vezes assimétrica.', mais: 'Ao contrário do cone, atinge as pernas e progride devagar.', fonte: 'Duus, 5ª ed., p. 62-64; Machado, 4ª ed., cap. 4, p. 37' }
};
const MED_EFEITO = [
  ['f', 'me_fpost', 'Funículo posterior', 'Posição, vibração e tato discriminativo', 'mesmo', 'Abaixo da lesão. As fibras ainda não cruzaram: só cruzam no bulbo.'],
  ['c', 'me_csl', 'Trato corticospinal lateral', 'Força: fraqueza espástica, reflexos vivos e Babinski', 'mesmo', 'Abaixo da lesão. As fibras já cruzaram nas pirâmides.'],
  ['s', 'me_stl', 'Tratos espinotalâmicos', 'Dor e temperatura', 'oposto', 'Um ou dois dermátomos abaixo da lesão. As fibras já cruzaram na comissura branca.'],
  ['x', 'me_comb', 'Comissura branca', 'Dor e temperatura', 'dois', 'Só nos segmentos da lesão: são cortadas as fibras que cruzam ali.'],
  ['p', 'me_cpost', 'Coluna posterior', 'Dor e temperatura', 'mesmo', 'Só nos segmentos da lesão: é onde fica o neurônio II, antes de cruzar.'],
  ['a', 'me_cant', 'Coluna anterior', 'Força: fraqueza flácida, atrofia e perda do reflexo', 'mesmo', 'Só nos segmentos da lesão: neurônio motor inferior.'],
  ['e', 'me_ecp', 'Tratos espinocerebelares', 'Coordenação', 'mesmo', 'Incoordenação, muitas vezes encoberta pela fraqueza.'],
  ['i', 'me_iml', 'Coluna lateral', 'Simpático', 'mesmo', 'Em T1, síndrome de Horner.'],
  ['v', 'me_psac', 'Núcleo parassimpático sacral', 'Bexiga, reto e ereção', 'dois', 'Bexiga flácida, com retenção e gotejamento.'],
  ['rp', 'me_rpost', 'Raiz posterior', 'Todas as sensibilidades do dermátomo e o reflexo', 'mesmo', 'Só nos segmentos das raízes atingidas.'],
  ['ra', 'me_rant', 'Raiz anterior', 'Força: fraqueza flácida', 'mesmo', 'Só nos segmentos das raízes atingidas.']
];
MED.les = null; MED.lado = 1; MED.grau = 0; MED.costas = false; MED.qles = null;   // lado: 1 = esquerdo (x > 0), -1 = direito

const medLesPartes = (k, g) => { const L = MED_LES[k], s = (g && L.partes2 || L.partes) + (L.raiz || ''); const r = new Set(); let i = 0; while (i < s.length) { if (s[i] === 'r') { r.add(s.slice(i, i + 2)); i += 2; } else r.add(s[i++]); } return r; };
const medLesFaixa = (k, t) => { const L = MED_LES[k]; if (L.fixo) return L.fixo; const e = L.ext || [0, 0]; return [Math.max(0, t + e[0]), Math.min(30, t + e[1])]; };
// o que se perde em cada segmento e lado
function medDeficit(k, t, lado, grau) {
  const L = MED_LES[k], P = medLesPartes(k, grau), [a, b] = medLesFaixa(k, t), N = 31, z = () => [new Uint8Array(N), new Uint8Array(N)], D = { dor: z(), pos: z(), tato: z(), esp: z(), fla: z(), a, b }, S = L.uni ? [lado > 0 ? 0 : 1] : [0, 1];   // 0 = esquerdo, 1 = direito
  const poe = (M, s, i0, i1) => { for (let i = Math.max(0, i0); i <= Math.min(N - 1, i1); i++) M[s][i] = 1; };
  S.forEach(s => {
    if (P.has('f')) poe(D.pos, s, a, N - 1); if (P.has('s')) poe(D.dor, 1 - s, Math.min(a + (L.uni ? 2 : 1), 28), N - 1);
    if (P.has('p') || P.has('rp') && k !== 'tab') poe(D.dor, s, a, b); if (P.has('rp')) { poe(D.pos, s, a, b); if (k !== 'tab') poe(D.tato, s, a, b); }
    if (P.has('a') || P.has('ra')) poe(D.fla, s, a, b); if (P.has('c')) poe(D.esp, s, a, N - 1);
  });
  if (P.has('x')) [0, 1].forEach(s => { if (!L.uni) poe(D.dor, s, a, b); });
  [0, 1].forEach(s => { for (let i = 0; i < N; i++) { if (D.fla[s][i]) D.esp[s][i] = 0; if (P.has('f') && P.has('s') && D.pos[s][i] && (!L.uni && i >= a)) D.tato[s][i] = 1; } });
  const tem = (M, q) => q.some(i => M[0][i] || M[1][i]), cada = q => [0, 1].map(s => { const f = q.some(i => D.fla[s][i]) || (L.arref && q[0] >= 20) || (P.has('rp') && q.some(i => i >= a && i <= b) && (!L.uni || S[0] === s)), e = q.some(i => D.esp[s][i]); return k === 'ela' && f ? 'vivo ou abolido' : f ? 'abolido' : e ? 'vivo' : 'normal'; });
  D.reflexos = [['Bicipital', 'C5 e C6', cada([4, 5])], ['Tricipital', 'C6 e C7', cada([5, 6])], ['Patelar', 'L3 e L4', cada([22, 23])], ['Aquileu', 'S1 e S2', cada([25, 26])]];
  if (k === 'epi') D.reflexos[2][2] = ['normal', 'normal'];
  D.babinski = [0, 1].map(s => !!(D.esp[s][24] || D.esp[s][25])); if (k === 'epi' || k === 'con') D.babinski = [false, false];
  const psac = P.has('v') && b >= 26; D.bexiga = k === 'con' || k === 'cau' || psac && k === 'aea' ? 'flacida' : L.esf ? 'reflexa' : null;
  D.horner = P.has('i') && a <= 8 && b >= 8 ? S : null; D.partes = P; D.S = S; D.tem = tem; return D;
}

/* ---- área da lesão no corte: polígonos da metade esquerda ---- */
const MED_AREA = {
  metade: F => F.borda.concat([[0, F.cz[0][1]]]),
  fpost: F => lin(0, 0.97, 14).map(u => F.post(u, 1)).concat(lin(1, 0.06, 10).map(v => F.post(0.97, v)), lin(0.97, 0, 8).map(u => F.post(u, 0.03)), lin(0.1, 0.95, 8).map(v => F.post(0, v))),
  csl: F => F.p.me_csl || null,
  periferia: F => { const L = lin(0.04, 0.88, 20); return L.map(s => F.lat(s, 1)).concat(L.slice().reverse().map(s => F.lat(s, 0.8))); },
  cant: F => F.cinz.slice(44, 73), cpost: F => F.cinz.slice(8, 41),
  central: F => lin(-90, 90, 20).map(g => [Math.cos(g * Math.PI / 180) * 0.2 * F.a, -0.03 * F.b + Math.sin(g * Math.PI / 180) * 0.19 * F.b]),
  centralG: F => lin(-90, 90, 24).map(g => { const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180); return [c * 0.6 * F.a, -0.1 * F.b + s * (s > 0 ? 0.33 : 0.5) * F.b]; }),
  anterolateral: F => { let i = F.borda.findIndex(p => p[0] >= F.xp * 1.06); return F.borda.slice(i < 58 ? 46 : 46).filter((p, j, A) => p[0] >= F.xp * 1.05 || p[1] < 0).concat([[0, F.cz[0][1]]], F.cinz.slice(0, 5), F.cinz.slice(28, 42).reverse()); }
};
MED_AREA.tudo = MED_AREA.metade;
function medLesAreas(F) { const L = MED_LES[MED.les], A = (MED.grau && L.area2) || L.area; return A.filter(n => MED_AREA[n]).map(n => [n, MED_AREA[n](F)]).filter(q => q[1]); }
const medLesLados = () => MED_LES[MED.les].uni ? [MED.lado] : [1, -1];
function medLesSVG(F) {
  if (!MED.les || (MED.qles && !MED.qles.resp)) return ''; const L = MED_LES[MED.les], lados = medLesLados();
  let h = medLesAreas(F).map(([n, P]) => '<path class="area" d="' + lados.map(s => medD(P.map(p => [p[0] * s, p[1]]))).join('') + '"/>').join('');
  if (L.raiz || L.area[0] === 'raizes') h += lados.map(s => { const gx = F.a + 0.4, yp = F.liso.ySup(F.xp), ya = -F.liso.ySup(F.xa), X = p => (p[0] * 100 * s).toFixed(1) + ' ' + (-p[1] * 100).toFixed(1), r = []; if (L.raiz.indexOf('rp') >= 0) r.push([[F.xp + 0.04, yp], [F.xp + 0.12, yp + 0.015], [F.a + 0.12, 0.15], [gx - 0.12, 0.05]]); if (L.raiz.indexOf('ra') >= 0) r.push([[F.xa + 0.04, ya], [F.xa + 0.12, ya - 0.015], [F.a + 0.12, -0.2], [gx + 0.1, -0.13]]); return r.map(q => '<path class="araiz" d="M' + medCurva(q).map(X).join('L') + '"/>').join(''); }).join('');
  return '<g class="lesao">' + h + '</g>';
}
// estruturas com nome no corte durante a lesão
function medLesIds() { const P = medLesPartes(MED.les, MED.grau), m = { f: ['me_fgr', 'me_fcu'], c: ['me_csl'], e: ['me_ecp', 'me_eca'], s: ['me_stl', 'me_sta'], a: ['me_cant'], p: ['me_cpost'], x: ['me_comb'], i: ['me_clat'], v: ['me_psac'], rp: ['me_rpost'], ra: ['me_rant'] }; return new Set([].concat(...[...P].map(k => m[k] || []))); }
let medLesGrp = null;
function medLes3D() {
  if (medLesGrp) { medGrp.remove(medLesGrp); medLesGrp.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); medLesGrp = null; }
  if (!MED.on || MED.vista !== 'bloco' || !MED.les || (MED.qles && !MED.qles.resp)) return; const G = medLesGrp = new THREE.Group(), t = Math.round(MED.t), hs = [-0.35, -0.12, 0.12, MED_ALT / 2 + 0.012]; medGrp.add(G); const F0 = medF(t);
  medLesAreas(F0).forEach(([n, P]) => medLesLados().forEach(s => { const c = media2(P), an = hs.map((h, i) => P.map(p => { const k = i ? 1.004 : 0.8; return medB3((c[0] + (p[0] - c[0]) * k) * s, c[1] + (p[1] - c[1]) * k, h); })); const m = new THREE.Mesh(medLoft(an, n !== 'anterolateral'), new THREE.MeshBasicMaterial({ color: '#c3271c', transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false })); m.renderOrder = 9; m.userData = { id: null }; G.add(m); const S = new THREE.Shape(P.map(p => new THREE.Vector2(p[0] * s * MED_K, p[1] * MED_K))), g = new THREE.ShapeGeometry(S); g.rotateX(-Math.PI / 2); g.translate(0, (MED_ALT / 2 + 0.013) * MED_K, 0); const tp = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#b3231a', side: THREE.DoubleSide, transparent: true, opacity: 0.88 })); tp.renderOrder = 10; tp.userData = { id: null }; G.add(tp); }));
}

/* ---- corpo: metade do contorno e regiões de cada segmento (unidades próprias, y para baixo; x > 0 = para fora) ---- */
const MED_CORPO = [0, 6, 11, 9, 16, 20, 16.5, 34, 13, 46, 8.5, 54, 8.5, 64, 17, 71, 33, 77, 43, 86, 47, 104, 50, 130, 53, 152, 58, 182, 62, 204, 67, 216, 69, 232, 65, 241, 59, 240, 56, 224, 53.5, 206, 48, 182, 42.5, 154, 38.5, 130, 34, 106, 32.5, 122, 30, 146, 29, 160, 32, 182, 36, 204, 37.5, 226, 36, 254, 31, 290, 29.5, 308, 32, 332, 29, 366, 24, 398, 25, 408, 30, 418, 27, 424, 14, 424, 11.5, 414, 12.5, 398, 11.5, 366, 13.5, 332, 12, 308, 11, 290, 7, 254, 2.5, 226, 0, 222];
const medCorpoPts = (() => { const P = []; for (let i = 0; i < MED_CORPO.length; i += 2) P.push([MED_CORPO[i], MED_CORPO[i + 1]]); return medSuave(P, 5); })();
const MED_DERM = (function () {
  const D = { f: {}, c: {} }, faixa = (y0, y1, s0, s1, x) => [[0, y0 + s0], [x || 37, y0], [x || 37, y1], [0, y1 + s1]];
  const braco = { C5: [[29, 74], [60, 74], [62, 152], [47.5, 152], [44, 122], [39, 96]], C6: [[47.5, 152], [62, 152], [74, 204], [74, 226], [66, 226], [63, 208], [58, 206], [53, 180]], T2b: [[33, 100], [39, 96], [42.5, 124], [34, 124]], T1: [[34, 124], [42.5, 124], [47.5, 152], [53, 180], [58, 206], [50, 208], [40, 160]], C7: [[58, 206], [63, 208], [66, 226], [74, 226], [74, 246], [63, 246], [61.5, 226]], C8: [[50, 208], [58, 206], [61.5, 226], [63, 246], [50, 246]] };
  const base = { C3: [[0, 50], [12, 50], [12, 63], [0, 67]], C4: [[0, 67], [12, 61], [29, 74], [39, 96], [33, 92], [0, 88]] };
  const ys = [88, 96, 104, 112, 120, 128, 136, 144, 152, 160, 168, 177];
  [['f', 1], ['c', 0]].forEach(([v, frente]) => {
    const R = D[v]; Object.keys(braco).forEach(k => { const n = k === 'T2b' ? 'T2' : k; (R[n] || (R[n] = [])).push(braco[k]); }); R.C3 = [base.C3]; R.C4 = [base.C4]; if (frente) R.C2 = [[[0, 44], [14, 40], [12, 50], [0, 50]]]; else { R.C2 = [[[0, 0], [20, 0], [20, 46], [0, 50]]]; R.C3 = [[[0, 50], [20, 46], [12, 63], [0, 64]]]; R.C4 = [[[0, 64], [12, 61], [29, 74], [39, 96], [33, 86], [0, 80]]]; }
    for (let i = 0; i < 11; i++) { const d = frente ? 0 : -7, c = frente ? i * 0.9 : -1, y0 = i || frente ? ys[i] + d : 80; (R['T' + (i + 2)] || (R['T' + (i + 2)] = [])).push(faixa(y0 + (i ? 0 : frente ? 4 : 6), ys[i + 1] + d, i || frente ? c - (i ? 0 : 4) : -6, frente ? (i + 1) * 0.9 : -1)); }
  });
  Object.assign(D.f, { L1: [[[0, 187], [40, 177], [42, 190], [4, 214], [0, 212]]], L2: [[[4, 214], [42, 190], [42, 222], [4, 246]]], L3: [[[4, 246], [42, 222], [42, 262], [22, 296], [6, 290]]], L4: [[[6, 290], [22, 296], [42, 262], [36, 300], [23, 330], [20, 380], [17, 408], [12, 430], [8, 430], [8, 330]]], L5: [[[36, 300], [40, 300], [36, 340], [32, 398], [24, 412], [24, 430], [12, 430], [17, 408], [20, 380], [23, 330]]], S1: [[[32, 398], [38, 410], [38, 430], [24, 430], [24, 412]]], S3: [[[0, 212], [4, 214], [5, 224], [0, 226]]] });
  const gl = (r0, r1) => lin(-90, 90, 12).map(g => [Math.cos(g * Math.PI / 180) * r1 * 0.92, 214 + Math.sin(g * Math.PI / 180) * r1]).concat(r0 ? lin(90, -90, 12).map(g => [Math.cos(g * Math.PI / 180) * r0 * 0.92, 214 + Math.sin(g * Math.PI / 180) * r0]) : [[0, 214]]);
  Object.assign(D.c, { L1: [[[0, 169], [40, 170], [42, 180], [0, 176]]], L2: [[[0, 176], [42, 180], [42, 192], [0, 182]]], L3: [[[0, 182], [42, 192], [42, 250], [35, 250], [32, 206], [0, 188]]], L4: [[[35, 250], [42, 250], [40, 300], [30, 310], [31, 282]], [[8, 330], [14, 330], [14, 396], [8, 400]]], L5: [[[0, 188], [32, 206], [35, 250], [31, 282], [30, 310], [40, 300], [38, 400], [28, 404], [28, 340], [25, 290], [27, 236], [16, 198], [0, 193]]], S1: [[[16, 198], [27, 236], [25, 290], [28, 340], [28, 404], [38, 400], [38, 430], [18, 430], [20, 340], [19, 290], [20, 238], [15, 220]]], S2: [[[15, 222], [20, 238], [19, 290], [20, 340], [18, 430], [8, 430], [14, 396], [14, 330], [8, 330], [8, 290], [2, 236], [8, 232]]], S3: [gl(13, 21)], S4: [gl(7, 13)], S5: [gl(0, 7)] });
  return D;
})();
// grupos de músculos: [segmentos, regiões do corpo (frente e costas iguais)]
const MED_MUSC = [[[4, 5], [[[29, 74], [60, 74], [62, 120], [33, 120], [33, 100]]], 'ombro'], [[4, 5, 6], [[[33, 120], [62, 120], [64, 154], [40, 154]]], 'braço'], [[5, 6, 7], [[[40, 154], [64, 154], [74, 206], [50, 208]]], 'antebraço'], [[7, 8], [[[50, 208], [74, 206], [76, 246], [50, 246]]], 'mão']]
  .concat(lin(9, 18, 10).map(i => [[i], [[[0, 88 + (i - 9) * 9.2], [35, 88 + (i - 9) * 9.2], [35, 97.2 + (i - 9) * 9.2], [0, 97.2 + (i - 9) * 9.2]]], 'tronco']))
  .concat([[[1, 2, 3], [[[0, 52], [12, 52], [12, 62], [29, 74], [33, 88], [0, 88]]], 'pescoço e diafragma'], [[20, 21, 22], [[[0, 180], [42, 180], [42, 238], [2, 238]]], 'quadril'], [[21, 22, 23], [[[2, 238], [42, 238], [40, 304], [6, 304]]], 'coxa'], [[23, 24, 25], [[[6, 304], [40, 304], [40, 396], [6, 396]]], 'perna'], [[24, 25, 26], [[[6, 396], [40, 396], [40, 432], [6, 432]]], 'pé']]);
const medPoli = (P, s) => 'M' + P.map(p => (p[0] * s).toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
let medCorpoN = 0;
function medCorpo(D, tipo, titulo) {
  const id = 'mc' + (++medCorpoN), v = MED.costas ? 'c' : 'f', out = medCorpoPts.concat(medCorpoPts.slice().reverse().map(p => [-p[0], p[1]])); let h = '';
  // de frente, o lado esquerdo do corpo fica à direita do desenho; de costas, à esquerda
  [0, 1].forEach(s => { const sx = (s === 0 ? 1 : -1) * (MED.costas ? -1 : 1);
    if (tipo === 'forca') MED_MUSC.forEach(q => { const f = q[0].filter(i => D.fla[s][i]).length, e = q[0].filter(i => D.esp[s][i]).length, c = f >= Math.max(1, q[0].length / 2) ? 'fla' : f + e >= Math.max(1, q[0].length / 2) ? (e ? 'esp' : 'fla') : null; if (c) h += '<path class="' + c + '" d="' + q[1].map(P => medPoli(P, sx)).join('') + '"/>'; });
    else { const M = D[tipo], R = MED_DERM[v]; Object.keys(R).forEach(n => { const i = MEDT(n), on = n === 'S3' && v === 'f' ? M[s][27] || M[s][28] || M[s][29] : M[s][i]; if (on) h += '<path class="' + tipo + '" d="' + R[n].map(P => medPoli(P, sx)).join('') + '"/>'; }); } });
  const lados = MED.costas ? ['E', 'D'] : ['D', 'E'];
  return '<figure class="mcorpo"><svg viewBox="-80 0 160 432" role="img" aria-label="' + titulo + (h ? '' : ': normal') + '"><defs><clipPath id="' + id + '"><path d="' + medPoli(out, 1) + '"/></clipPath></defs><path class="pele" d="' + medPoli(out, 1) + '"/><g clip-path="url(#' + id + ')">' + h + '</g><path class="cont" d="' + medPoli(out, 1) + '"/><text x="-72" y="20">' + lados[0] + '</text><text x="72" y="20" text-anchor="end">' + lados[1] + '</text></svg><figcaption><b>' + titulo + '</b>' + (h ? '' : '<span>normal</span>') + '</figcaption></figure>';
}

/* ---- painel da lesão ---- */
const medNS = i => MED_SEG[Math.max(0, Math.min(30, i))], medLadoN = s => s === 0 ? 'esquerdo' : 'direito';
function medLesNivel(k, t) {
  if (k === 'tra' || k === 'aea') { if (t < 3) return k === 'tra' ? 'Acima de C4, para a respiração: o frênico e os intercostais ficam sem comando. Sem ventilação imediata, é fatal.' : 'Nível alto: pode comprometer a respiração.'; if (t < 9) return 'Nível cervical: os quatro membros são atingidos, e os músculos intercostais também. A respiração depende do diafragma.'; if (t < 14) return 'Torácica alta: os braços são poupados, mas a respiração fica mais fraca, pela perda dos intercostais.'; if (t < 20) return 'Torácica baixa: braços e respiração preservados.'; return 'Nível lombar: no trauma, costuma ser mais grave, porque pode lesar também a artéria radicular maior (de Adamkiewicz).'; }
  return '';
}
function medLesResumo(D) {
  const L = [], dois = v => v[0] && v[1], lado = (v, t) => dois(v) ? 'dos dois lados' : 'só do lado ' + medLadoN(v[0] ? 0 : 1), M = m => [0, 1].map(s => m[s].some(Boolean)), prim = (m, s) => m[s].indexOf(1), ult = (m, s) => m[s].lastIndexOf(1), fx = m => { const s = m[0].some(Boolean) ? 0 : 1, a = prim(m, s), b = ult(m, s); return b >= 29 ? (a === 0 ? 'no corpo todo' : 'de ' + medNS(a) + ' para baixo') : a === b ? 'em ' + medNS(a) : 'de ' + medNS(a) + ' a ' + medNS(b); };
  const faz = (m, nome) => { const v = M(m); if (v[0] || v[1]) { const igual = dois(v) && fx(m) === (() => { const s = 1, a = prim(m, s), b = ult(m, s); return b >= 29 ? (a === 0 ? 'no corpo todo' : 'de ' + medNS(a) + ' para baixo') : a === b ? 'em ' + medNS(a) : 'de ' + medNS(a) + ' a ' + medNS(b); })(); if (!dois(v) || igual) L.push('<b>' + nome + '</b> ' + fx(m) + ', ' + lado(v) + '.'); else [0, 1].forEach(s => { const q = [new Uint8Array(31), new Uint8Array(31)]; q[s] = m[s]; L.push('<b>' + nome + '</b> ' + fx(q) + ', do lado ' + medLadoN(s) + '.'); }); } };
  if (D.a >= 27) L.push('<b>Assoalho pélvico e esfíncteres</b> paralisados; pernas com força normal.'); else faz(D.fla, 'Fraqueza flácida'); faz(D.esp, 'Fraqueza espástica'); faz(D.dor, 'Sem dor nem temperatura'); faz(D.pos, 'Sem posição nem vibração'); faz(D.tato, 'Sem tato');
  if (D.horner) L.push('<b>Síndrome de Horner</b> ' + (D.horner.length > 1 ? 'dos dois lados' : 'do lado ' + medLadoN(D.horner[0])) + '.'); return L;
}
function medLesPainel() {
  const k = MED.les, L = MED_LES[k], t = Math.round(MED.t), D = medDeficit(k, t, MED.lado, MED.grau), P = D.partes, [a, b] = [D.a, D.b], q = MED.qles; let h = '';
  const corpos = '<div class="mcorpos">' + medCorpo(D, 'forca', 'Força') + medCorpo(D, 'dor', 'Dor e temperatura') + medCorpo(D, 'pos', 'Posição e vibração') + '</div><div class="mleg"><span><i class="fla"></i>flácida</span><span><i class="esp"></i>espástica</span><span><i class="dor"></i>dor e temperatura</span><span><i class="pos"></i>posição e vibração</span><button type="button" class="chipbtn" data-mlc="costas" aria-pressed="' + MED.costas + '">' + (MED.costas ? 'Ver de frente' : 'Ver de costas') + '</button></div>';
  const rx = D.reflexos, sinais = '<table class="mrefl"><thead><tr><th>Reflexo</th><th>Direito</th><th>Esquerdo</th></tr></thead><tbody>' + rx.map(r => '<tr><td>' + r[0] + ' <small>' + r[1] + '</small></td><td class="' + r[2][1].split(' ')[0] + '">' + r[2][1] + '</td><td class="' + r[2][0].split(' ')[0] + '">' + r[2][0] + '</td></tr>').join('') + '<tr><td>Sinal de Babinski</td>' + [1, 0].map(s => '<td class="' + (D.babinski[s] ? 'vivo' : '') + '">' + (D.babinski[s] ? 'presente' : 'ausente') + '</td>').join('') + '</tr></tbody></table>' + (D.bexiga ? '<p><b>Bexiga e intestino:</b> ' + (D.bexiga === 'reflexa' ? 'esvaziam de forma reflexa, sem controle da vontade.' : 'paralisados, com retenção, gotejamento e incontinência fecal.') + '</p>' : '<p><b>Bexiga e intestino:</b> ' + (k === 'hemi' ? 'costumam ser poupados, porque um lado basta.' : 'não são o sinal típico.') + '</p>');
  if (q) {
    h = '<p class="eyebrow">Teste de lesões</p><h2>Que lesão é esta?</h2>' + corpos + sinais + '<div class="mopc">' + q.opc.map(o => '<button type="button" class="btn' + (q.resp ? (o === q.k ? ' certa' : o === q.resp ? ' errada' : '') : '') + '" data-mlr="' + o + '"' + (q.resp ? ' disabled' : '') + '>' + esc(MED_LES[o].nome) + '</button>').join('') + '</div>';
    if (q.resp) h += '<p>' + (q.resp === q.k ? '<b>Certo.</b> ' : '<b>Não.</b> É ' + esc(L.nome) + '. ') + esc(L.chave) + ' Lesão no nível ' + medNS(t) + (L.uni ? ', lado ' + medLadoN(MED.lado > 0 ? 0 : 1) : '') + ', mostrada no corte.</p>'; h += '<p class="muted">Acertos: ' + q.ok + ' de ' + q.n + '</p><div class="btnrow"><button class="btn" type="button" data-mlc="prox">' + (q.resp ? 'Próxima' : 'Pular') + '</button> <button class="btn" type="button" data-mlc="sairteste">Sair do teste</button></div>'; return h;
  }
  h = '<p class="eyebrow">Lesão da medula · ' + (a === b ? medNS(a) : medNS(a) + ' a ' + medNS(b)) + '</p><h2>' + esc(L.nome) + '</h2><p class="mchave">' + esc(L.chave) + '</p>';
  if (L.uni) h += '<div class="mlados"><span>Lado da lesão</span><span class="seg"><button type="button" data-mll="-1" aria-pressed="' + (MED.lado < 0) + '">Direito</button><button type="button" data-mll="1" aria-pressed="' + (MED.lado > 0) + '">Esquerdo</button></span></div>';
  if (L.grau) h += '<div class="mlados"><span>Tamanho</span><span class="seg">' + L.grau.map((g, i) => '<button type="button" data-mlg="' + i + '" aria-pressed="' + (MED.grau === i) + '">' + g + '</button>').join('') + '</span></div>';
  h += corpos + '<ul class="mres">' + medLesResumo(D).map(x => '<li>' + x + '</li>').join('') + '</ul>';
  const nv = medLesNivel(k, t); if (nv) h += '<p class="conf">' + nv + '</p>'; h += sinais;
  h += '<h3>Por que acontece</h3><ul class="mporque">' + MED_EFEITO.filter(e => P.has(e[0]) && !(e[0] === 'i' && !(a <= 8 && b >= 8)) && !(e[0] === 'v' && b < 26)).map(e => '<li><button type="button" data-tid="' + e[1] + '"><i style="background:' + META[e[1]].color + '"></i>' + e[2] + '</button><span>' + e[3] + '. <b>' + (e[4] === 'mesmo' ? (L.uni ? 'Mesmo lado' : 'Dos dois lados') : e[4] === 'oposto' ? (L.uni ? 'Lado oposto' : 'Dos dois lados') : 'Dos dois lados') + '.</b> ' + e[5] + '</span></li>').join('') + '</ul>';
  h += '<h3>Causa</h3><p>' + esc(L.causa) + '</p>' + (L.mais ? '<p>' + esc(L.mais) + '</p>' : '') + (L.fixo ? '' : '<p class="muted">Mude o nível na régua ou nas setas: o corpo se atualiza.</p>');
  h += '<p class="fonte">Fonte: ' + esc(L.fonte) + '. Quadro típico, calculado pelas vias atingidas; no paciente, a lesão costuma ser parcial e os dermátomos se sobrepõem.</p><div class="btnrow"><button class="btn" type="button" data-mlc="teste">Testar lesões</button> <button class="btn" type="button" data-mlc="sair">Fechar a lesão</button></div>' + medLesChips(); return h;
}
function medLesChips() { return '<p class="onde-rot">Simular uma lesão</p><div class="onde-chips">' + Object.keys(MED_LES).map(k => '<button type="button" class="chipbtn" data-ml="' + k + '" aria-pressed="' + (MED.les === k && !MED.qles) + '">' + esc(MED_LES[k].nome) + '</button>').join('') + '</div>'; }
function medLesao(k) {
  MED.via = null; MED.quiz = null; state.sel = null; MED.qles = null; if (k && k !== MED.les) { MED.grau = 0; MED.t = MED_LES[k].t; } MED.les = k; if (k && MED.vista !== 'corte') { MED.vista = 'corte'; medLayout(); } medDesenha(); renderInfo(); if (k) infoEl.parentElement.scrollTop = 0; if (cascaCel() && k) cascaFolha('meia');
}
function medLesTeste() {
  const ks = Object.keys(MED_LES).filter(k => k !== 'aep' && (!MED.qles || k !== MED.qles.k)), k = ks[Math.floor(Math.random() * ks.length)], L = MED_LES[k], ant = MED.qles || { ok: 0, n: 0 }, perto = { hemi: ['tra', 'sir', 'aea'], sir: ['aea', 'ela', 'hemi'], aea: ['tra', 'dcs', 'ela'], tab: ['dcs', 'fri', 'cau'], dcs: ['tab', 'fri', 'ela'], fri: ['dcs', 'tab', 'ela'], pol: ['ela', 'cau', 'hemi'], ela: ['pol', 'sir', 'dcs'], tra: ['aea', 'hemi', 'epi'], epi: ['cau', 'con', 'tra'], con: ['cau', 'epi', 'tab'], cau: ['con', 'epi', 'pol'] }[k];
  MED.les = k; MED.grau = L.grau ? Math.round(Math.random()) : 0; MED.lado = Math.random() < 0.5 ? 1 : -1; MED.t = L.t + (L.fixo || k === 'tab' || k === 'fri' ? 0 : Math.round(Math.random() * 4 - 2)); MED.t = Math.max(L.min, Math.min(L.max, MED.t)); MED.via = null; MED.quiz = null; state.sel = null;
  MED.qles = { k, ok: ant.ok, n: ant.n, resp: null, opc: perto.concat([k]).sort(() => Math.random() - 0.5) }; medDesenha(); renderInfo(); infoEl.parentElement.scrollTop = 0;
}
function medLesLiga() {
  const on = (s, f) => infoEl.querySelectorAll(s).forEach(b => b.addEventListener('click', () => f(b)));
  on('[data-ml]', b => medLesao(b.dataset.ml)); on('[data-mll]', b => { MED.lado = +b.dataset.mll; medDesenha(); renderInfo(); }); on('[data-mlg]', b => { MED.grau = +b.dataset.mlg; medDesenha(); renderInfo(); });
  on('[data-mlr]', b => { const q = MED.qles; q.resp = b.dataset.mlr; q.n++; if (q.resp === q.k) q.ok++; medDesenha(); renderInfo(); });
  on('[data-mlc]', b => { const c = b.dataset.mlc; if (c === 'costas') { MED.costas = !MED.costas; renderInfo(); } else if (c === 'teste' || c === 'prox') medLesTeste(); else if (c === 'sairteste') { MED.qles = null; medDesenha(); renderInfo(); } else medLesao(null); });
}
// encaixe no painel, nas vias e no nível
const _painelMedL = medPainel;
medPainel = function () {
  if (MED.les && !MED.quiz && !MED.via) { infoEl.innerHTML = medLesPainel(); medLiga(infoEl); medLesLiga(); return; }
  _painelMedL(); if (MED.quiz) return; const v = infoEl.querySelector('.medvias'); if (v && !MED.via) { const d = document.createElement('div'); d.innerHTML = medLesChips(); v.after(d); medLesLiga(); }
};
const _viaMedL = medVia; medVia = function (k) { if (k) { MED.les = null; MED.qles = null; } _viaMedL(k); };
const _irMedL = medIr; medIr = function (t) { if (MED.les) { if (MED.qles && !MED.qles.resp) return; const L = MED_LES[MED.les]; t = Math.max(L.min, Math.min(L.max, Math.round(t))); } _irMedL(t); };
const _testeMedL = medTeste; medTeste = function (a) { if (a === 'vai') { MED.les = null; MED.qles = null; } _testeMedL(a); };
const _fecharMedL = medFechar; medFechar = function () { MED.les = null; MED.qles = null; _fecharMedL(); medLes3D(); };
const _pinta3MedL = medPinta3D; medPinta3D = function () { _pinta3MedL(); medLes3D(); };
if (window.medDebug) Object.assign(window.medDebug, { MED_LES, medDeficit, medLesao, medLesTeste, medLesResumo });
