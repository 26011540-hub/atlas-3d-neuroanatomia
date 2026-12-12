/* ===== MEDULA ESPINAL, 6: o segmento no corpo =====
   Pele, músculos e reflexos de cada segmento, com o corpo tocável: tocar numa faixa da pele leva ao segmento dela.
   Músculos, nervos e segmentos: Duus, 5ª ed., tabela 3.1, p. 79-82. Músculos indicadores de raiz: Duus, p. 69-71 (figs. 3.27 e
   3.29). Reflexos: Duus, fig. 2.13, p. 28; Prometheus, p. 272; Porto, Semiologia Médica, 8ª ed., quadro 172.2. Dermátomos:
   Duus, fig. 2.6, p. 21; Machado, figs. 9.10 e 9.11, p. 91-92. Textos e desenho próprios. */
// [músculo, primeiro segmento, último, nervo, movimento, regiões no corpo]
const MED_MUS = [
  ['Músculos profundos do pescoço', 'C1', 'C4', 'nervos cervicais', 'mover o pescoço', 'pescoco'],
  ['Escalenos', 'C3', 'C5', 'nervos cervicais', 'elevar as primeiras costelas', 'pescoco'],
  ['Diafragma', 'C3', 'C5', 'nervo frênico', 'inspirar', 'diafragma'],
  ['Elevador da escápula e romboides', 'C4', 'C5', 'nervo dorsal da escápula', 'elevar e aproximar a escápula da coluna', 'escapula'],
  ['Supraespinal', 'C4', 'C6', 'nervo supraescapular', 'iniciar a abdução do braço', 'escapula'],
  ['Infraespinal', 'C4', 'C6', 'nervo supraescapular', 'rodar o braço para fora', 'escapula'],
  ['Redondo menor', 'C4', 'C5', 'nervo axilar', 'rodar o braço para fora', 'escapula'],
  ['Deltoide', 'C5', 'C6', 'nervo axilar', 'abduzir o braço até a horizontal', 'ombro'],
  ['Bíceps braquial', 'C5', 'C6', 'nervo musculocutâneo', 'fletir o cotovelo e supinar', 'bracoA'],
  ['Braquial', 'C5', 'C6', 'nervo musculocutâneo', 'fletir o cotovelo', 'bracoA'],
  ['Coracobraquial', 'C5', 'C7', 'nervo musculocutâneo', 'elevar e aduzir o braço', 'bracoA'],
  ['Braquiorradial', 'C5', 'C6', 'nervo radial', 'fletir o cotovelo', 'antA'],
  ['Serrátil anterior', 'C5', 'C7', 'nervo torácico longo', 'fixar a escápula ao elevar o braço', 'costela'],
  ['Supinador', 'C5', 'C7', 'nervo radial', 'supinar', 'antP'],
  ['Latíssimo do dorso, redondo maior e subescapular', 'C5', 'C8', 'nervo toracodorsal e fascículo posterior do plexo', 'rodar o braço para dentro e aduzir', 'dorso'],
  ['Peitorais maior e menor', 'C5', 'T1', 'nervos peitorais', 'aduzir e rodar o braço para dentro', 'peito'],
  ['Flexor radial do carpo', 'C6', 'C7', 'nervo mediano', 'fletir a mão para o lado do polegar', 'antA'],
  ['Pronador redondo', 'C6', 'C7', 'nervo mediano', 'pronar', 'antA'],
  ['Abdutor longo do polegar', 'C6', 'C7', 'nervo radial', 'abduzir o polegar', 'antP'],
  ['Tríceps braquial', 'C6', 'C8', 'nervo radial', 'estender o cotovelo', 'bracoP'],
  ['Extensores radial e ulnar do carpo', 'C6', 'C8', 'nervo radial', 'estender o punho', 'antP'],
  ['Extensor dos dedos', 'C6', 'C8', 'nervo radial', 'estender os dedos', 'antP'],
  ['Flexor longo do polegar', 'C6', 'C8', 'nervo mediano', 'fletir a ponta do polegar', 'antA'],
  ['Extensores curto e longo do polegar', 'C7', 'C8', 'nervo radial', 'estender o polegar', 'antP'],
  ['Flexores superficial e profundo dos dedos', 'C7', 'T1', 'nervos mediano e ulnar', 'fletir os dedos', 'antA'],
  ['Flexor ulnar do carpo', 'C7', 'T1', 'nervo ulnar', 'fletir a mão para o lado do dedo mínimo', 'antA'],
  ['Músculos tenares (abdutor e flexor curtos do polegar)', 'C7', 'T1', 'nervo mediano', 'abduzir e fletir o polegar', 'mao'],
  ['Músculos hipotenares', 'C7', 'T1', 'nervo ulnar', 'mover o dedo mínimo', 'mao'],
  ['Interósseos e lumbricais', 'C8', 'T1', 'nervos ulnar e mediano', 'abrir, fechar e estender os dedos', 'mao'],
  ['Adutor do polegar', 'C8', 'T1', 'nervo ulnar', 'aduzir o polegar', 'mao'],
  ['Músculos intercostais e abdominais', 'T1', 'T12', 'nervos intercostais', 'respirar, tossir e fletir o tronco', 'tronco'],
  ['Iliopsoas', 'L1', 'L3', 'nervo femoral', 'fletir o quadril', 'quadrilA'],
  ['Sartório', 'L2', 'L3', 'nervo femoral', 'fletir e rodar o quadril para fora', 'coxaA'],
  ['Quadríceps femoral', 'L2', 'L4', 'nervo femoral', 'estender o joelho', 'coxaA'],
  ['Adutores da coxa e grácil', 'L2', 'L4', 'nervo obturatório', 'aduzir a coxa', 'coxaM'],
  ['Tibial anterior', 'L4', 'L5', 'nervo fibular profundo', 'levantar o pé (dorsiflexão)', 'pernaA'],
  ['Tibial posterior', 'L4', 'L5', 'nervo tibial', 'virar a planta do pé para dentro', 'pernaP'],
  ['Tensor da fáscia lata', 'L4', 'L5', 'nervo glúteo superior', 'fletir e abduzir a coxa', 'quadrilA'],
  ['Glúteos médio e mínimo', 'L4', 'S1', 'nervo glúteo superior', 'abduzir a coxa e firmar a pelve', 'gluteo'],
  ['Extensores longos dos dedos e do hálux', 'L4', 'S1', 'nervo fibular profundo', 'estender os dedos e o hálux', 'pernaA'],
  ['Extensores curtos dos dedos e do hálux', 'L4', 'S1', 'nervo fibular profundo', 'estender os dedos', 'pe'],
  ['Semitendíneo e semimembranoso', 'L4', 'S1', 'nervo isquiático', 'fletir o joelho', 'coxaP'],
  ['Glúteo máximo', 'L4', 'S2', 'nervo glúteo inferior', 'estender o quadril', 'gluteo'],
  ['Bíceps femoral', 'L4', 'S2', 'nervo isquiático', 'fletir o joelho', 'coxaP'],
  ['Fibulares longo e curto', 'L5', 'S1', 'nervo fibular superficial', 'virar a planta do pé para fora', 'pernaL'],
  ['Tríceps sural (gastrocnêmio e sóleo)', 'L5', 'S2', 'nervo tibial', 'ficar na ponta do pé (flexão plantar)', 'pernaP'],
  ['Flexores longos dos dedos e do hálux', 'L5', 'S2', 'nervo tibial', 'fletir os dedos do pé', 'pernaP'],
  ['Músculos da planta do pé', 'S1', 'S3', 'nervo tibial', 'fletir e abrir os dedos', 'pe'],
  ['Esfíncteres da bexiga e do ânus', 'S2', 'S4', 'nervo pudendo', 'segurar a urina e as fezes', 'perineo']
].map(q => ({ n: q[0], a: MEDT(q[1]), b: MEDT(q[2]), nervo: q[3], mov: q[4], reg: q[5], faixa: q[1] === q[2] ? q[1] : q[1] + ' a ' + q[2] }));
// músculos que mais mostram a lesão da raiz, com a prova (Duus, p. 69-71)
const MED_IND = {
  C5: ['Deltoide', 'O paciente abre o braço até a horizontal e você empurra para baixo.'], C6: ['Bíceps braquial', 'Flexão do cotovelo, com a palma para cima, contra resistência.', 'Braquiorradial'], C7: ['Tríceps braquial', 'Extensão do cotovelo contra resistência.', 'Pronador redondo'], C8: ['Músculos hipotenares', 'Abrir o dedo mínimo contra resistência.'],
  L3: ['Quadríceps femoral', 'Extensão do joelho contra resistência.'], L4: ['Quadríceps femoral', 'Extensão do joelho contra resistência; e andar sobre os calcanhares, para o tibial anterior.', 'Tibial anterior'], L5: ['Extensores longos dos dedos e do hálux', 'Levantar o hálux contra resistência.', 'Extensores curtos dos dedos e do hálux'], S1: ['Tríceps sural (gastrocnêmio e sóleo)', 'Andar na ponta dos pés.', 'Fibulares longo e curto']
};
// [nome, primeiro, último, onde bater, resposta, ponto no corpo [x, y, vista], observação]
const MED_REF = [
  ['Bicipital', 'C5', 'C6', 'tendão do bíceps, na dobra do cotovelo', 'flexão do antebraço', [46, 148, 'f']],
  ['Supinador (braquiorradial)', 'C5', 'C6', 'processo estiloide do rádio', 'flexão do antebraço', [63, 198, 'f']],
  ['Tricipital', 'C6', 'C7', 'tendão do tríceps, acima do olécrano', 'extensão do antebraço', [48, 142, 'c'], 'O Porto inclui C8.'],
  ['Pronador', 'C6', 'T1', 'processo estiloide da ulna', 'pronação', [55, 200, 'c']],
  ['Flexor dos dedos', 'C7', 'T1', 'face anterior do punho', 'flexão dos dedos', [58, 206, 'f']],
  ['Patelar', 'L2', 'L4', 'tendão da patela', 'extensão da perna', [21, 302, 'f'], 'O Prometheus dá L3 e L4.'],
  ['Aquileu', 'L5', 'S2', 'tendão do calcâneo', 'flexão plantar', [19, 396, 'c'], 'S1 é o principal. O Prometheus dá S1 e S2; o Porto, L5 e S1.'],
  ['Anal', 'S2', 'S4', 'pele em volta do ânus', 'contração do esfíncter', [0, 214, 'c'], 'Abolido na lesão do cone (Duus, p. 62).']
].map(q => ({ n: q[0], a: MEDT(q[1]), b: MEDT(q[2]), onde: q[3], resp: q[4], p: q[5], obs: q[6] || '', faixa: q[1] + ' a ' + q[2] }));
const MED_PELE = { C1: null, C2: 'parte de trás da cabeça', C3: 'pescoço', C4: 'altura da clavícula e alto do ombro', C5: 'face lateral do braço', C6: 'face lateral do antebraço e polegar', C7: 'meio da mão e dedo médio', C8: 'lado do dedo mínimo na mão', T1: 'face medial do antebraço', T2: 'face medial do braço e alto do tórax', T3: 'tórax, acima do mamilo', T4: 'altura do mamilo', T5: 'logo abaixo do mamilo', T6: 'parte baixa do esterno', T7: 'alto do abdome', T8: 'abdome, acima do umbigo', T9: 'abdome, logo acima do umbigo', T10: 'altura do umbigo', T11: 'abaixo do umbigo', T12: 'baixo-ventre, acima da virilha', L1: 'virilha', L2: 'parte alta e anterior da coxa', L3: 'frente da coxa até o joelho', L4: 'joelho e face medial da perna', L5: 'face lateral da perna, dorso do pé e hálux', S1: 'borda lateral do pé e faixa posterior da perna', S2: 'face posterior da coxa e da perna', S3: 'nádega, em volta da sela', S4: 'sela: períneo e nádega interna', S5: 'em volta do ânus', Co: 'sobre o cóccix' };
const MED_HERNIA = { C6: 'C5 e C6', C7: 'C6 e C7', C8: 'C7 e T1', L4: 'L3 e L4', L5: 'L4 e L5', S1: 'L5 e S1' };
// regiões dos músculos no corpo: [vistas, polígono]
const MED_MREG = { pescoco: ['fc', [[0, 48], [14, 48], [13, 62], [30, 73], [0, 75]]], diafragma: ['f', [[0, 118], [34, 124], [33, 134], [0, 126]]], escapula: ['c', [[3, 78], [34, 82], [34, 124], [4, 120]]], ombro: ['fc', [[24, 69], [60, 72], [60, 110], [34, 108], [30, 84]]], costela: ['f', [[20, 108], [36, 106], [34, 142], [22, 138]]], dorso: ['c', [[3, 120], [34, 124], [32, 168], [5, 176]]], peito: ['f', [[0, 82], [35, 84], [34, 114], [0, 116]]], bracoA: ['f', [[33, 108], [62, 108], [64, 154], [40, 154]]], bracoP: ['c', [[33, 108], [62, 108], [64, 154], [40, 154]]], antA: ['f', [[40, 154], [66, 154], [74, 208], [48, 208]]], antP: ['c', [[40, 154], [66, 154], [74, 208], [48, 208]]], mao: ['fc', [[46, 208], [80, 206], [80, 246], [46, 246]]], tronco: ['f', null], quadrilA: ['f', [[2, 186], [40, 182], [41, 222], [4, 224]]], gluteo: ['c', [[0, 186], [40, 182], [42, 238], [2, 236]]], coxaA: ['f', [[15, 222], [42, 220], [40, 294], [12, 294]]], coxaM: ['f', [[2, 224], [15, 222], [12, 286], [4, 286]]], coxaP: ['c', [[2, 238], [42, 238], [40, 298], [5, 298]]], pernaA: ['f', [[8, 306], [40, 306], [36, 400], [9, 400]]], pernaL: ['f', [[26, 306], [42, 306], [38, 400], [24, 400]]], pernaP: ['c', [[6, 306], [42, 306], [38, 400], [8, 400]]], pe: ['fc', [[4, 400], [42, 400], [42, 432], [4, 432]]], perineo: ['c', [[0, 206], [9, 208], [9, 222], [0, 224]]] };
const MED_RCOR = t => t < 8 ? '#e3c25a' : t < 20 ? '#d98a7c' : t < 25 ? '#78aede' : '#7cc08f';
const medMusDe = t => MED_MUS.filter(m => t >= m.a && t <= m.b), medRefDe = t => MED_REF.filter(r => t >= r.a && t <= r.b);

let medSegN = 0;
// tipo 'pele': todas as faixas, com a do segmento acesa; 'mus': regiões dos músculos do segmento
function medSegCorpo(t, v, tipo, o) {
  o = o || {}; const id = 'ms' + (++medSegN), out = medCorpoPts.concat(medCorpoPts.slice().reverse().map(p => [-p[0], p[1]])); let h = '', pts = '';
  if (tipo === 'pele') { const R = MED_DERM[v], ks = Object.keys(R).sort((a, b) => (MEDT(a) === t) - (MEDT(b) === t)); ks.forEach(n => { const i = MEDT(n), on = i === t && !o.mudo; h += '<path class="dz' + (on ? ' on' : '') + '" data-ms="' + i + '" style="--c:' + MED_RCOR(i) + '" d="' + [1, -1].map(s => R[n].map(P => medPoli(P, s)).join('')).join('') + '">' + (o.mudo || (MED.qseg && !MED.qseg.resp) ? '' : '<title>' + n + ': ' + (MED_PELE[n] || '') + '</title>') + '</path>'; }); }
  else {
    const ind = MED_IND[MED_SEG[t]], regs = new Map(); medMusDe(t).forEach(m => { const f = ind && (ind[0] === m.n || ind[2] === m.n); regs.set(m.reg, (regs.get(m.reg) || f)); });
    regs.forEach((f, r) => { const q = MED_MREG[r]; if (q[0].indexOf(v) < 0) return; const P = q[1] || [[0, 88 + (t - 9) * 9.2], [36, 88 + (t - 9) * 9.2], [36, 98 + (t - 9) * 9.2], [0, 98 + (t - 9) * 9.2]]; h += '<path class="mz' + (f || !ind ? ' forte' : '') + '" d="' + [1, -1].map(s => medPoli(P, s)).join('') + '"/>'; });
    medRefDe(t).forEach(r => { if (r.p[2] === v) pts += (r.p[0] ? [1, -1] : [1]).map(s => '<g class="rz" transform="translate(' + r.p[0] * s + ' ' + r.p[1] + ')"><title>Reflexo ' + r.n.toLowerCase() + '</title><circle r="6.5"/><circle r="2.4"/></g>').join(''); });
  }
  // nomes das faixas, só na vista grande
  if (o.nomes) Object.keys(MED_DERM[v]).forEach(n => { const P = MED_DERM[v][n][0], c = { C5: [43, 93], T2: [38.5, 116], T1: [42.5, 146], L3: v === 'f' ? [24, 262] : [37, 220], L4: v === 'f' ? [16, 345] : [36, 284], L5: v === 'f' ? [28, 350] : [30, 248], S1: v === 'f' ? [30, 420] : [23, 310], S2: [14, 300], C8: [58, 236], C7: [63, 221], C6: [56, 188], S3: v === 'f' ? [0, 221] : [0, 231], S4: [0, 222.8], S5: [0, 214], C2: v === 'f' ? [5, 49] : [0, 26], C3: [0, 60], C4: [10, 80] }[n] || [media2(P)[0] * (P[0][0] === 0 ? 0.35 : 1), media2(P)[1] + (P[0][0] === 0 ? 1.5 : 0)]; pts += '<text class="dn' + (MEDT(n) === t ? ' on' : '') + '" x="' + c[0].toFixed(1) + '" y="' + (c[1] + 2).toFixed(1) + '">' + n + '</text>'; });
  const L = v === 'c' ? ['E', 'D'] : ['D', 'E'];
  return '<figure class="mcorpo"><svg viewBox="-80 0 160 432" role="img" aria-label="' + (tipo === 'pele' ? 'Dermátomo' : 'Músculos e reflexos') + (o.mudo ? '' : ' de ' + MED_SEG[t]) + ', ' + (v === 'c' ? 'de costas' : 'de frente') + '"><defs><clipPath id="' + id + '"><path d="' + medPoli(out, 1) + '"/></clipPath></defs><path class="pele" d="' + medPoli(out, 1) + '"/><g clip-path="url(#' + id + ')">' + h + '</g><path class="cont" d="' + medPoli(out, 1) + '"/>' + pts + '<text x="-72" y="20">' + L[0] + '</text><text x="72" y="20" text-anchor="end">' + L[1] + '</text></svg></figure>';
}
function medSegBloco(t) {
  const n = MED_SEG[t], M = medMusDe(t), R = medRefDe(t), I = MED_IND[n]; let h = '<section class="msegs"><h3>No corpo</h3><div class="mpares"><div><div class="mduo">' + medSegCorpo(t, 'f', 'pele') + medSegCorpo(t, 'c', 'pele') + '</div><p><b>Pele</b> toque numa faixa</p></div><div><div class="mduo">' + medSegCorpo(t, 'f', 'mus') + medSegCorpo(t, 'c', 'mus') + '</div><p><b>Músculos</b> e reflexos</p></div></div>';
  h += '<dl class="mdados"><div><dt>Sensibilidade</dt><dd>' + (n === 'C1' ? 'C1 não tem dermátomo: a raiz é essencialmente motora (Machado, p. 89).' : (MED_PELE[n].charAt(0).toUpperCase() + MED_PELE[n].slice(1)) + '.') + '</dd></div>';
  if (I) h += '<div><dt>Músculo-chave</dt><dd><b>' + I[0] + '</b>' + (I[2] ? ' e ' + I[2].charAt(0).toLowerCase() + I[2].slice(1) : '') + '. ' + I[1] + '</dd></div>';
  h += '<div><dt>Reflexo</dt><dd>' + (R.length ? R.map(r => '<b>' + r.n + '</b> (' + r.faixa + '): bater no ' + r.onde.replace(/^pele/, 'na pele').replace(/^face/, 'na face') + '; resposta: ' + r.resp + '.' + (r.obs ? ' <small>' + r.obs + '</small>' : '')).join('<br>').replace(/bater no na /g, 'estimular a ') : 'Nenhum reflexo profundo de rotina.') + '</dd></div>';
  if (MED_HERNIA[n]) h += '<div><dt>Hérnia típica</dt><dd>Disco entre ' + MED_HERNIA[n] + ': dor irradiada, perda de sensibilidade nesta faixa, fraqueza do músculo-chave' + (R.length ? ' e reflexo diminuído' : '') + '.</dd></div>';
  if (t >= 8 && t <= 21 || t >= 26 && t <= 28) h += '<div><dt>Autônomo</dt><dd>' + (t <= 21 ? 'Neurônios pré-ganglionares simpáticos' + (t === 8 ? '; a lesão aqui causa síndrome de Horner' : '') + '.' : 'Neurônios pré-ganglionares parassimpáticos: bexiga, reto e ereção.') + '</dd></div>';
  h += '</dl>'; if (M.length) h += '<details class="mmus"' + (M.length < 7 ? ' open' : '') + '><summary>Músculos de ' + n + ' (' + M.length + ')</summary><ul>' + M.map(m => '<li' + (I && (I[0] === m.n || I[2] === m.n) ? ' class="chave"' : '') + '><b>' + m.n + '</b> <span>' + m.faixa + '</span><em>' + m.nervo.charAt(0).toUpperCase() + m.nervo.slice(1) + ': ' + m.mov + '.</em></li>').join('') + '</ul></details>';
  return h + '<p class="fonte">Fonte: Duus, 5ª ed., tabela 3.1, p. 79-82, p. 69-71 e figs. 2.6 e 2.13; Prometheus, p. 272; Porto, Semiologia Médica, 8ª ed., quadro 172.2. Os dermátomos se sobrepõem e variam entre as pessoas e entre os livros.</p><div class="btnrow"><button class="btn" type="button" data-mts="vai">Testar pele, músculos e reflexos</button></div></section>';
}

/* ---- vista "Corpo" no palco: as faixas grandes, com nome, e os músculos do segmento ---- */
(function () {
  const seg = document.querySelector('#med .medcab .seg'), b = document.createElement('button'); b.type = 'button'; b.dataset.mvis = 'corpo'; b.textContent = 'Corpo'; seg.appendChild(b); b.addEventListener('click', () => { MED.via = null; MED.les = null; MED.qles = null; MED.quiz = null; state.sel = null; medVista('corpo'); });
  const d = document.createElement('div'); d.className = 'medgente'; document.querySelector('#med .medimg').appendChild(d);
  d.addEventListener('click', ev => { const z = ev.target.closest('[data-ms]'); if (!z) return; if (MED.qseg) { if (MED.qseg.tipo === 'toque') medSegResponde(MED_SEG[+z.dataset.ms]); return; } medIr(+z.dataset.ms); });
})();
function medGente() {
  const d = document.querySelector('#med .medgente'), on = MED.vista === 'corpo'; document.querySelector('#med .medsvg').style.display = on ? 'none' : ''; d.hidden = !on; if (!on) { d.innerHTML = ''; return; }
  const q = MED.qseg; if (q && !q.resp) { const m = q.tipo !== 'pele', x = q.r ? q.r.a : q.t; d.innerHTML = '<div class="gp semtit"><div' + (q.tipo === 'pele' ? ' class="semnome"' : '') + '>' + medSegCorpo(x, 'f', 'pele', { mudo: m }) + medSegCorpo(x, 'c', 'pele', { mudo: m }) + '</div><p>' + (q.tipo === 'toque' ? 'Toque na faixa pedida' : '') + '</p></div>'; return; }   // no teste, o mapa não entrega a resposta
  const t = Math.round(q ? (q.r ? q.r.a : q.t) : MED.t), o = { nomes: true }; d.innerHTML = '<div class="gp"><div>' + medSegCorpo(t, 'f', 'pele', o) + medSegCorpo(t, 'c', 'pele', o) + '</div><p><b>Pele:</b> ' + (MED_PELE[MED_SEG[t]] || 'sem dermátomo') + '</p></div><div class="gm"><div>' + medSegCorpo(t, 'f', 'mus') + medSegCorpo(t, 'c', 'mus') + '</div><p><b>Músculos</b> de ' + MED_SEG[t] + '; círculo: onde bater o martelo</p></div>';
}
const _desMedS = medDesenha;
medDesenha = function () { if (MED.on && MED.vista === 'corpo' && (state.sel || MED.via || MED.les || MED.quiz)) { MED.vista = 'corte'; medLayout(); } _desMedS(); if (MED.on) medGente(); };

/* ---- teste ---- */
MED.qseg = null;
function medSegTeste() {
  const ant = MED.qseg || { ok: 0, n: 0, ult: [] }, sorte = L => L[Math.floor(Math.random() * L.length)], q = { ok: ant.ok, n: ant.n, resp: null, ult: (ant.ult || []).slice(-6) }; let k = 0;
  do { q.tipo = sorte(['pele', 'pele', 'toque', 'chave', 'reflexo']); q.t = q.tipo === 'chave' ? MEDT(sorte(Object.keys(MED_IND))) : q.tipo === 'reflexo' ? 0 : sorte([2, 3, 4, 5, 6, 7, 8, 9, 11, 14, 17, 20, 21, 22, 23, 24, 25, 26, 27]); if (q.tipo === 'reflexo') q.r = sorte(MED_REF.filter(r => r.n !== 'Pronador' && r.n !== 'Flexor dos dedos')); q.id = q.tipo + (q.r ? q.r.n : q.t); } while (q.ult.indexOf(q.id) >= 0 && k++ < 20); q.ult.push(q.id);
  const mist = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  if (q.tipo === 'reflexo') { q.certa = q.r.faixa; q.opc = mist([...new Set([q.certa].concat(mist(MED_REF.map(r => r.faixa).filter(f => f !== q.certa))))].slice(0, 4)); q.pede = 'Que segmentos o reflexo ' + q.r.n.toLowerCase() + ' testa?'; }
  else if (q.tipo === 'chave') { q.certa = MED_SEG[q.t]; const m = MED_IND[q.certa]; q.opc = mist([q.certa].concat(mist(Object.keys(MED_IND).filter(x => x !== q.certa && MED_IND[x][0] !== m[0])).slice(0, 3))); q.pede = 'Fraqueza de ' + m[0].charAt(0).toLowerCase() + m[0].slice(1) + (m[2] ? ' e ' + m[2].charAt(0).toLowerCase() + m[2].slice(1) : '') + ' aponta para que raiz?'; }
  else if (q.tipo === 'toque') { q.certa = MED_SEG[q.t]; q.pede = 'Toque no dermátomo de ' + q.certa + '.'; }
  else { q.certa = MED_SEG[q.t]; q.opc = mist([q.certa].concat(mist([-3, -2, -1, 1, 2, 3].map(d => q.t + d).filter(i => i > 0 && i < 30).map(i => MED_SEG[i])).slice(0, 3))); q.pede = 'De que segmento é a faixa acesa?'; }
  MED.qseg = q; MED.les = null; MED.qles = null; MED.via = null; MED.quiz = null; state.sel = null; renderInfo(); medGente(); infoEl.parentElement.scrollTop = 0;
}
function medSegResponde(x) { const q = MED.qseg; if (!q || q.resp) return; q.resp = x; q.n++; if (x === q.certa) q.ok++; renderInfo(); medGente(); }
function medSegTestePainel() {
  const q = MED.qseg, par = (t, mudo) => '<div class="mduo grande">' + medSegCorpo(t, 'f', 'pele', { mudo }) + medSegCorpo(t, 'c', 'pele', { mudo }) + '</div>'; let h = '<p class="eyebrow">Teste de segmentos</p><h2>' + q.pede + '</h2>';
  if (q.tipo === 'pele') h += '<div class="semnome">' + par(q.t) + '</div>'; else if (q.tipo === 'toque') h += par(q.t, !q.resp); else if (q.resp) h += par(q.tipo === 'chave' ? q.t : q.r.a);
  if (q.opc) h += '<div class="mopc">' + q.opc.map(o => '<button type="button" class="btn' + (q.resp ? (o === q.certa ? ' certa' : o === q.resp ? ' errada' : '') : '') + '" data-mtr="' + o + '"' + (q.resp ? ' disabled' : '') + '>' + o + '</button>').join('') + '</div>';
  if (q.resp) { const t = q.r ? q.r.a : q.t, n = MED_SEG[t]; h += '<p>' + (q.resp === q.certa ? '<b>Certo.</b> ' : '<b>Não.</b> ' + (q.tipo === 'toque' ? 'Você tocou em ' + q.resp + '. ' : 'É ' + q.certa + '. ')) + (q.r ? 'Bate-se em: ' + q.r.onde + '. Resposta: ' + q.r.resp + '.' : n + ': ' + MED_PELE[n] + '.' + (MED_IND[n] ? ' Músculo-chave: ' + MED_IND[n][0].charAt(0).toLowerCase() + MED_IND[n][0].slice(1) + '.' : '')) + '</p>'; }
  return h + '<p class="muted">Acertos: ' + q.ok + ' de ' + q.n + '</p><div class="btnrow"><button class="btn" type="button" data-mts="prox">' + (q.resp ? 'Próxima' : 'Pular') + '</button> <button class="btn" type="button" data-mts="sai">Sair do teste</button></div>';
}
function medSegLiga() {
  infoEl.querySelectorAll('[data-ms]').forEach(b => b.addEventListener('click', () => { if (MED.qseg) { if (MED.qseg.tipo === 'toque') medSegResponde(MED_SEG[+b.dataset.ms]); return; } medIr(+b.dataset.ms); }));
  infoEl.querySelectorAll('[data-mtr]').forEach(b => b.addEventListener('click', () => medSegResponde(b.dataset.mtr)));
  infoEl.querySelectorAll('[data-mts]').forEach(b => b.addEventListener('click', () => { if (b.dataset.mts === 'sai') { MED.qseg = null; renderInfo(); medGente(); } else medSegTeste(); }));
}
const _painelMedS = medPainel;
medPainel = function () {
  if (MED.qseg) { infoEl.innerHTML = medSegTestePainel(); medSegLiga(); return; }
  _painelMedS(); if (MED.les || MED.via || MED.quiz) return; const r = infoEl.querySelector('.onde-rot'); if (!r) return; const d = document.createElement('div'); d.innerHTML = medSegBloco(Math.round(MED.t)); d.classList.toggle('sem-corpo', MED.vista === 'corpo'); r.before(d); medSegLiga();
};
// sair do teste ao escolher outra coisa; no resto do painel o rolar se mantém ao tocar no corpo
const _viaMedS = medVia; medVia = function (k) { MED.qseg = null; _viaMedS(k); };
const _lesMedS = medLesao; medLesao = function (k) { MED.qseg = null; _lesMedS(k); };
const _irMedS = medIr; medIr = function (t) { MED.qseg = null; const c = infoEl.parentElement, y = c.scrollTop; _irMedS(t); c.scrollTop = y; };
const _testeMedS = medTeste; medTeste = function (a) { MED.qseg = null; _testeMedS(a); };
const _fechaMedS = medFechar; medFechar = function () { MED.qseg = null; _fechaMedS(); };
if (window.medDebug) Object.assign(window.medDebug, { MED_MUS, MED_REF, medMusDe, medRefDe, medSegTeste });
