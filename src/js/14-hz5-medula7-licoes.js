/* ===== MEDULA ESPINAL, 7: lições guiadas =====
   Cada passo ajusta o palco (nível, vista, via, lesão, destaque) e traz um texto curto; alguns passos são perguntas, e o palco
   esconde o que entregaria a resposta. Conteúdo: o mesmo dos módulos da medula (Machado, caps. 4, 13, 18, 19 e 29; Duus, caps. 2
   e 3; Prometheus, p. 266-285). Textos próprios.
   Passo: h título, x texto, a ajuste do palco { t, v vista, via, les, lado, grau, f destaque, z aproximação, cam camadas },
   corpos (mostra os três corpos da lesão), pele (dermátomo no painel), q pergunta { o opções, c certa, e explicação }, cega */
const MED_LIC = [
  { n: 'Por fora: sulcos, raízes e o fim em L2', d: 'Forma, intumescências, cauda equina e a relação com a coluna.', p: [
    { h: 'Um cilindro com dois alargamentos', x: 'A medula tem cerca de 45 cm e 31 segmentos. As duas intumescências ficam onde saem as raízes dos membros: a cervical, para os braços, e a lombossacral, para as pernas.', a: { v: 'inteira', t: 6, sel: 'me_intc' } },
    { h: 'A intumescência lombossacral', x: 'Ela é lombar e sacral pelos segmentos, mas não pela coluna: fica na altura das últimas vértebras torácicas. A medula é mais curta que a coluna.', a: { v: 'inteira', t: 22, sel: 'me_intl', z: 30, cam: { vert: true } } },
    { h: 'Onde a medula acaba', x: 'No adulto, o cone medular termina em geral na vértebra L2. Abaixo dele só há raízes, a cauda equina, em volta do filamento terminal.', a: { v: 'inteira', t: 29, sel: 'me_cone', z: 22, cam: { vert: true } } },
    { q: { p: 'Por que a punção lombar é feita abaixo de L2?', o: ['Porque ali só há raízes, que se afastam da agulha', 'Porque o espaço subaracnóideo termina em L2', 'Porque abaixo de L2 não há líquor', 'Porque a dura-máter é mais fina'], c: 0, e: 'O espaço subaracnóideo continua abaixo da medula, com líquor e raízes, mas sem medula para lesar.' }, a: { v: 'inteira', t: 29, sel: 'me_cauda', z: 26, cam: { vert: true } } },
    { h: 'A regra das vértebras', x: 'Entre os processos espinhosos de C2 e T10, some 2 ao número da vértebra para achar o segmento que está embaixo dela. Os processos de T11 e T12 ficam sobre os cinco segmentos lombares, e o de L1, sobre os sacrais.', a: { v: 'inteira', t: 13, z: 30, cam: { vert: true } } },
    { q: { p: 'Que segmento está sob o processo espinhoso de T10?', o: ['T8', 'T10', 'T12', 'L2'], c: 2, e: 'T10 mais 2: segmento T12. Uma lesão da vértebra T12 já atinge a medula lombar.' }, a: { v: 'inteira', t: 19, z: 30, cam: { vert: true }, cega: true } },
    { h: 'Duas raízes, um nervo', x: 'A raiz posterior traz a sensibilidade e tem o gânglio espinal. A anterior leva o comando motor. Elas se unem depois do gânglio e formam o nervo espinal.', a: { v: 'corte', t: 6, f: ['me_rpost', 'me_gang', 'me_rant', 'me_nerv'] } }
  ] },
  { n: 'Por dentro: o H e os funículos', d: 'Substância cinzenta, substância branca e o que fica em cada parte.', p: [
    { h: 'Cinzenta por dentro, branca por fora', x: 'O contrário do cérebro. A cinzenta tem a forma de um H, e a branca se divide em três funículos de cada lado: anterior, lateral e posterior.', a: { v: 'corte', t: 6, f: ['me_cant', 'me_cpost', 'me_zint'] } },
    { h: 'Atrás, a sensibilidade', x: 'A coluna posterior recebe as fibras da raiz posterior. No ápice fica a substância gelatinosa, a sede do portão da dor.', a: { v: 'corte', t: 6, f: ['me_cpost', 'me_gel'] } },
    { h: 'Na frente, a motricidade', x: 'A coluna anterior tem os neurônios motores. Os do grupo medial movem o tronco e existem em toda a medula. Os do grupo lateral movem os membros e só aparecem nas intumescências.', a: { v: 'corte', t: 6, f: ['me_nmed', 'me_nlat'] } },
    { h: 'A coluna lateral', x: 'Só existe de T1 a L2. São os neurônios pré-ganglionares do simpático. O parassimpático sacral fica de S2 a S4.', a: { v: 'corte', t: 13, f: ['me_clat', 'me_iml'] } },
    { q: { p: 'Em que nível você NÃO espera ver a coluna lateral?', o: ['T1', 'T8', 'L1', 'C6'], c: 3, e: 'A coluna lateral vai de T1 a L2. Em C6 ela não existe.' }, a: { v: 'corte', t: 13, f: ['me_clat'] } },
    { h: 'Os funículos', x: 'O posterior leva posição e vibração. O lateral leva o comando motor, atrás, e dor e temperatura, na frente. O anterior leva tato leve e os tratos da postura.', a: { v: 'corte', t: 6, f: ['me_fgr', 'me_fcu', 'me_csl', 'me_stl', 'me_sta'] } },
    { h: 'A comissura branca', x: 'É uma faixa pequena na frente do canal central, mas decisiva: é onde cruzam as fibras de dor e temperatura.', a: { v: 'corte', t: 6, f: ['me_comb'] } }
  ] },
  { n: 'Reconhecer o nível pelo corte', d: 'Cervical, torácico, lombar ou sacral, só pela forma.', p: [
    { h: 'Duas perguntas resolvem', x: 'Quanta substância branca existe? Ela aumenta de baixo para cima, porque as fibras se somam. E a coluna anterior é larga? Se for, o corte é de uma intumescência.', a: { v: 'corte', t: 6 } },
    { h: 'Cervical', x: 'Corte largo e achatado, com muita substância branca. A coluna anterior é larga, e o funículo posterior se divide em dois: grácil e cuneiforme.', a: { v: 'corte', t: 6, f: ['me_fgr', 'me_fcu', 'me_cant'] } },
    { h: 'Torácico', x: 'Colunas finas, com a coluna lateral fazendo uma ponta para fora. Na base da coluna posterior aparece o núcleo torácico.', a: { v: 'corte', t: 14, f: ['me_clat', 'me_ntor', 'me_cant'] } },
    { h: 'Lombar', x: 'Mais redondo. As colunas anterior e posterior são volumosas, e atrás só há o fascículo grácil.', a: { v: 'corte', t: 23, f: ['me_cant', 'me_cpost', 'me_fgr'] } },
    { h: 'Sacral', x: 'Pequeno e quase todo cinzento, com uma casca fina de substância branca. Repare na barra de escala.', a: { v: 'corte', t: 27, f: ['me_cant', 'me_cpost'] } },
    { q: { p: 'De que região é este corte?', o: ['Cervical', 'Torácica', 'Lombar', 'Sacral'], c: 1, e: 'Colunas finas e coluna lateral presente: torácico (T5).' }, a: { v: 'corte', t: 12, cega: true, cam: { nomes: false } } },
    { q: { p: 'E este?', o: ['Cervical', 'Torácica', 'Lombar', 'Sacral'], c: 2, e: 'Coluna anterior larga, mas sem fascículo cuneiforme: lombar (L5).' }, a: { v: 'corte', t: 24, cega: true } },
    { q: { p: 'E este?', o: ['Cervical', 'Torácica', 'Lombar', 'Sacral'], c: 0, e: 'Largo, com muita branca e os dois fascículos atrás: cervical (C8).' }, a: { v: 'corte', t: 7, cega: true } }
  ] },
  { n: 'Três tratos e onde cada um cruza', d: 'A lição mais importante: dela sai o raciocínio das lesões.', p: [
    { h: 'A pergunta é sempre: onde cruza?', x: 'Três tratos resolvem quase tudo. O que muda entre eles é o ponto em que a fibra passa para o outro lado.', a: { v: 'corte', t: 6, f: ['me_fgr', 'me_fcu', 'me_csl', 'me_stl'] } },
    { h: '1. Posição e vibração: cruzam no bulbo', x: 'A fibra entra pela raiz posterior e sobe pelo funículo posterior do mesmo lado, sem fazer sinapse na medula. Só cruza no bulbo, depois dos núcleos grácil e cuneiforme.', a: { v: 'corte', t: 6, via: 'fpost' } },
    { h: '2. Dor e temperatura: cruzam na medula', x: 'A fibra faz sinapse logo na coluna posterior. O segundo neurônio cruza pela comissura branca e sobe do lado oposto, no trato espinotalâmico lateral.', a: { v: 'corte', t: 6, via: 'dor' } },
    { h: '3. Força: já desceu cruzada', x: 'O trato corticospinal cruzou nas pirâmides do bulbo. Na medula ele desce do mesmo lado do músculo que vai mover.', a: { v: 'corte', t: 6, via: 'csl' } },
    { q: { p: 'Na medula à esquerda passam fibras de dor de que lado do corpo?', o: ['Do esquerdo', 'Do direito', 'Dos dois', 'De nenhum'], c: 1, e: 'Elas já cruzaram na comissura branca ao entrar. O trato da esquerda leva a dor do lado direito.' }, a: { v: 'corte', t: 6, f: ['me_stl'] } },
    { q: { p: 'E as de posição e vibração?', o: ['Do esquerdo', 'Do direito', 'Dos dois', 'De nenhum'], c: 0, e: 'O funículo posterior ainda não cruzou: o da esquerda leva a posição do lado esquerdo.' }, a: { v: 'corte', t: 6, f: ['me_fgr', 'me_fcu'] } },
    { h: 'O resumo', x: 'Na medula, posição e força são do mesmo lado. Dor e temperatura são do lado oposto. Guarde isso: a próxima lição de lesões depende só disso.', a: { v: 'bloco', t: 6, f: ['me_fgr', 'me_fcu', 'me_csl', 'me_stl'] } }
  ] },
  { n: 'Achar a lesão pelos sinais', d: 'Dos sinais no corpo até a área no corte.', p: [
    { h: 'Três perguntas', x: 'O que se perdeu: força, dor ou posição? De que lado? A perda é só numa faixa ou de um nível para baixo? Faixa isolada aponta para o próprio segmento; perda para baixo aponta para um trato.', a: { v: 'corte', t: 13, f: ['me_fgr', 'me_csl', 'me_stl'] } },
    { h: 'Metade da medula', x: 'Na hemissecção, força e posição se perdem do lado da lesão. Dor e temperatura se perdem do lado oposto, um ou dois dermátomos abaixo. É a síndrome de Brown-Séquard.', corpos: true, a: { v: 'corte', t: 13, les: 'hemi', lado: 1 } },
    { h: 'O centro da medula', x: 'Na siringomielia, a cavidade corta as fibras que cruzam na comissura. Perde-se dor e temperatura dos dois lados, só nos segmentos dela. Posição e tato ficam.', corpos: true, a: { v: 'corte', t: 6, les: 'sir', grau: 0 } },
    { h: 'Só a parte de trás fica', x: 'No infarto da artéria espinal anterior, perdem-se força, dor e temperatura dos dois lados. A posição se mantém, porque o funículo posterior tem outra irrigação.', corpos: true, a: { v: 'corte', t: 17, les: 'aea' } },
    { q: { p: 'Que lesão produz este quadro?', o: ['Siringomielia', 'Hemissecção à direita', 'Hemissecção à esquerda', 'Artéria espinal anterior'], c: 1, e: 'Força e posição perdidas à direita e dor perdida à esquerda: lesão da metade direita.' }, corpos: true, a: { v: 'corte', t: 12, les: 'hemi', lado: -1, cega: true } },
    { q: { p: 'E este? A dor se perde nos braços, e o tato e a posição estão normais.', o: ['Tabes dorsal', 'Siringomielia', 'Transecção', 'Poliomielite'], c: 1, e: 'Dissociação sensitiva em faixa, dos dois lados: a lesão está no centro da medula, na comissura branca.' }, corpos: true, a: { v: 'corte', t: 6, les: 'sir', grau: 0, cega: true } },
    { q: { p: 'Agora só a posição se perde, e os reflexos das pernas sumiram.', o: ['Esclerose lateral amiotrófica', 'Artéria espinal anterior', 'Tabes dorsal', 'Hemissecção'], c: 2, e: 'Funículo posterior e raízes posteriores: tabes. A força é normal, mas o paciente cai de olhos fechados (Romberg).' }, corpos: true, a: { v: 'corte', t: 19, les: 'tab', cega: true } },
    { q: { p: 'Anestesia em sela, bexiga paralisada e pernas fortes. Onde está a lesão?', o: ['Cauda equina', 'Epicone', 'Cone medular', 'Medula torácica'], c: 2, e: 'No cone (S3 para baixo) as pernas são poupadas. Na cauda equina, elas costumam ficar fracas e sem reflexos.' }, corpos: true, costas: true, a: { v: 'corte', t: 28, les: 'con', cega: true } }
  ] },
  { n: 'As raízes mais cobradas', d: 'Faixa da pele, músculo-chave e reflexo de C5 a S1.', p: [
    { h: 'C5 e C6: ombro e bíceps', x: 'C5 abre o braço, pelo deltoide. C6 dobra o cotovelo, pelo bíceps e pelo braquiorradial, e sente o polegar. O reflexo bicipital testa as duas.', a: { v: 'corpo', t: 5 } },
    { h: 'C7: tríceps e dedo médio', x: 'Estende o cotovelo. O reflexo é o tricipital, e a pele é a do meio da mão.', a: { v: 'corpo', t: 6 } },
    { h: 'C8: a mão e o dedo mínimo', x: 'Enfraquece os músculos pequenos da mão. A pele é a do lado do dedo mínimo.', a: { v: 'corpo', t: 7 } },
    { q: { p: 'Dor no braço, dormência no polegar e reflexo bicipital fraco. Que raiz?', o: ['C5', 'C6', 'C7', 'C8'], c: 1, e: 'Polegar e bicipital juntos: C6. A hérnia típica é a do disco entre C5 e C6.' }, a: { v: 'corpo', t: 5, cega: true } },
    { h: 'L4: joelho', x: 'Estende o joelho, pelo quadríceps, e levanta o pé, pelo tibial anterior. O reflexo é o patelar, e a pele é a da face medial da perna.', a: { v: 'corpo', t: 23 } },
    { h: 'L5: hálux', x: 'Levanta o hálux. Sente a face lateral da perna e o dorso do pé. Não tem reflexo de rotina, e por isso a força do hálux é o sinal que conta.', a: { v: 'corpo', t: 24 } },
    { h: 'S1: ponta do pé', x: 'Põe o corpo na ponta do pé, pelo tríceps sural. O reflexo é o aquileu, e a pele é a da borda lateral do pé.', a: { v: 'corpo', t: 25 } },
    { q: { p: 'O paciente não consegue andar na ponta do pé, e o aquileu sumiu. Que raiz?', o: ['L3', 'L4', 'L5', 'S1'], c: 3, e: 'Flexão plantar e aquileu: S1. A hérnia típica é a do disco entre L5 e S1.' }, a: { v: 'corpo', t: 25, cega: true } },
    { q: { p: 'Não levanta o hálux, e os reflexos estão normais. Que raiz?', o: ['L3', 'L4', 'L5', 'S1'], c: 2, e: 'Hálux fraco com patelar e aquileu normais: L5. A hérnia típica é a do disco entre L4 e L5.' }, a: { v: 'corpo', t: 24, cega: true } },
    { h: 'O mapa na cabeça', x: 'Bicipital, C5 e C6. Tricipital, C6 e C7. Patelar, L2 a L4. Aquileu, sobretudo S1. Agora toque nas faixas do corpo e confira cada uma no painel, depois de sair da lição.', a: { v: 'corpo', t: 5 } }
  ] }
];
MED.lic = null; MED.foco = null;
const medLicFeita = i => { const p = progLer(); return !!(p.licoes && p.licoes['med-' + i]); };
const medLicPasso = () => MED.lic && MED_LIC[MED.lic.i].p[MED.lic.k];
const medLicCega = () => { const s = medLicPasso(); return !!(s && s.q && s.a.cega && MED.lic.resp[MED.lic.k] === undefined); };

function medLicao(i) { MED.lic = null; if (!MED.on) medAbrir(); MED.lic = { i, k: 0, resp: {}, cam: Object.assign({}, MED.cam) }; document.querySelector('.app').classList.remove('sem-painel'); medLicAplica(); if (cascaCel()) cascaFolha('meia'); }
function medLicAplica() {
  const L = MED.lic, s = medLicPasso(); if (!s) return medLicFim(); const a = s.a, cega = medLicCega(), v0 = MED.vista;
  MED.cam = Object.assign({}, L.cam, { tratos: true, nucleos: true, laminas: false, soma: false, raizes: true, env: false, nomes: false, dura: false, vert: false }, a.cam || {}); MED.quiz = null; MED.qseg = null; MED.aberto = false; state.sel = null;
  MED.via = a.via || null; MED.les = a.les || null; MED.lado = a.lado || 1; MED.grau = a.grau || 0; MED.costas = !!s.costas; MED.qles = a.les && cega ? { k: a.les, resp: null, opc: [], ok: 0, n: 0 } : null; MED.t = a.t; MED.foco = a.sel ? [a.sel] : a.f || null; MED.vista = a.v;
  document.getElementById('med').classList.toggle('cega', cega); document.getElementById('medbar').classList.toggle('cega', cega); document.getElementById('medbar').classList.add('em-licao');
  medLayout(); if (a.v !== v0 || a.v === 'inteira') medCamera(); if (a.z && a.v === 'inteira') { const p = medP3(0, 0, medS(a.t)); camGoal.target.set(p[0], p[1], p[2]); camGoal.dist = a.z; } medDesenha(); renderInfo(); infoEl.parentElement.scrollTop = 0;
}
function medLicAnda(d) { const L = MED.lic; L.k = Math.max(0, L.k + d); if (L.k >= MED_LIC[L.i].p.length) { progLicao('med', L.i); L.fim = true; } else L.fim = false; medLicAplica(); }
function medLicFim() { MED.foco = null; MED.les = null; MED.via = null; MED.qles = null; state.sel = null; MED.vista = 'corte'; ['med', 'medbar'].forEach(id => document.getElementById(id).classList.remove('cega')); medLayout(); medDesenha(); renderInfo(); infoEl.parentElement.scrollTop = 0; }
function medLicSai() { if (!MED.lic) return; MED.cam = Object.assign(MED.lic.cam); MED.lic = null; MED.foco = null; MED.les = null; MED.via = null; MED.qles = null; MED.costas = false; ['med', 'medbar'].forEach(id => document.getElementById(id).classList.remove('cega', 'em-licao')); }
function medLicPainel() {
  const L = MED.lic, T = MED_LIC[L.i], n = T.p.length, cab = '<p class="eyebrow">Medula · lição ' + (L.i + 1) + ' de ' + MED_LIC.length + '</p>'; let h;
  if (L.fim || L.k >= n) {
    const qs = T.p.map((s, k) => s.q ? k : -1).filter(k => k >= 0), ok = qs.filter(k => L.resp[k] === T.p[k].q.c).length; h = cab + '<h2>Lição concluída</h2><p><b>' + esc(T.n) + '.</b> Você acertou ' + ok + ' de ' + qs.length + (qs.length > 1 ? ' perguntas.' : ' pergunta.') + '</p>';
    const er = qs.filter(k => L.resp[k] !== T.p[k].q.c); if (er.length) h += '<h3>Para rever</h3><ul class="mres">' + er.map(k => '<li><button type="button" class="ligacao" data-mgk="' + k + '">' + esc(T.p[k].q.p) + '</button></li>').join('') + '</ul>';
    h += '<div class="btnrow">' + (L.i < MED_LIC.length - 1 ? '<button class="btn primary" type="button" data-mg="' + (L.i + 1) + '">Próxima: ' + esc(MED_LIC[L.i + 1].n) + '</button>' : '') + '</div><div class="btnrow"><button class="btn" type="button" data-mga="deNovo">Refazer</button> <button class="btn" type="button" data-mga="sai">Todas as lições</button></div><p class="fonte">Fonte: Machado, 4ª ed., caps. 4, 13, 18, 19 e 29; Duus, 5ª ed., caps. 2 e 3; Prometheus, Cabeça e Neuroanatomia, p. 266-285.</p>'; return h;
  }
  const s = T.p[L.k], r = L.resp[L.k]; h = cab + '<div class="mlprog" role="img" aria-label="Passo ' + (L.k + 1) + ' de ' + n + '">' + T.p.map((x, k) => '<i class="' + (k < L.k ? 'foi' : k === L.k ? 'aqui' : '') + (x.q ? ' per' : '') + '"></i>').join('') + '</div><h2>' + esc(s.q ? s.q.p : s.h) + '</h2>';
  if (s.x) h += '<p class="mltx">' + esc(s.x) + '</p>';
  if (s.corpos) { const D = medDeficit(s.a.les, s.a.t, MED.lado, MED.grau); h += '<div class="mcorpos">' + medCorpo(D, 'forca', 'Força') + medCorpo(D, 'dor', 'Dor e temperatura') + medCorpo(D, 'pos', 'Posição e vibração') + '</div><div class="mleg"><span><i class="fla"></i>flácida</span><span><i class="esp"></i>espástica</span><span><i class="dor"></i>dor e temperatura</span><span><i class="pos"></i>posição e vibração</span></div>'; }
  if (s.q) { h += '<div class="mopc">' + s.q.o.map((o, i) => '<button type="button" class="btn' + (r !== undefined ? (i === s.q.c ? ' certa' : i === r ? ' errada' : '') : '') + '" data-mgr="' + i + '"' + (r !== undefined ? ' disabled' : '') + '>' + esc(o) + '</button>').join('') + '</div>'; if (r !== undefined) h += '<p class="mltx"><b>' + (r === s.q.c ? 'Certo.' : 'Não.') + '</b> ' + esc(s.q.e) + '</p>'; }
  h += '<div class="btnrow mlnav"><button class="btn" type="button" data-mga="ant"' + (L.k ? '' : ' disabled') + '>Anterior</button> <button class="btn primary" type="button" data-mga="prox">' + (s.q && r === undefined ? 'Pular' : L.k === n - 1 ? 'Concluir' : 'Próximo') + '</button></div><div class="btnrow"><button class="btn" type="button" data-mga="sai">Sair da lição</button></div><p class="fonte">Fonte: Machado, 4ª ed., caps. 4, 13, 18, 19 e 29; Duus, 5ª ed., caps. 2 e 3; Prometheus, Cabeça e Neuroanatomia, p. 266-285.</p>'; return h;
}
function medLicLiga(el) {
  el.querySelectorAll('[data-mg]').forEach(b => b.addEventListener('click', () => medLicao(+b.dataset.mg)));
  el.querySelectorAll('[data-mgr]').forEach(b => b.addEventListener('click', () => { const L = MED.lic; L.resp[L.k] = +b.dataset.mgr; const c = infoEl.parentElement, y = c.scrollTop; medLicAplica(); c.scrollTop = y; }));
  el.querySelectorAll('[data-mgk]').forEach(b => b.addEventListener('click', () => { MED.lic.k = +b.dataset.mgk; MED.lic.fim = false; delete MED.lic.resp[MED.lic.k]; medLicAplica(); }));
  el.querySelectorAll('[data-mga]').forEach(b => b.addEventListener('click', () => { const a = b.dataset.mga; if (a === 'ant') medLicAnda(-1); else if (a === 'prox') medLicAnda(1); else if (a === 'deNovo') medLicao(MED.lic.i); else { medLicSai(); MED.vista = 'corte'; medLayout(); medDesenha(); renderInfo(); const x = infoEl.querySelector('.mlics'); if (x) x.scrollIntoView({ block: 'nearest' }); } }));
}
const medLicLista = () => '<div class="lic-lista mlics">' + MED_LIC.map((L, i) => '<button type="button" data-mg="' + i + '">' + (i + 1) + '. ' + esc(L.n) + (medLicFeita(i) ? ' <span class="feita">feita</span>' : '') + '<small>' + esc(L.d) + '</small></button>').join('') + '</div>';

// painel: a lição tem prioridade; fora dela, a lista aparece no painel do segmento
const _painelMedG = medPainel;
medPainel = function () {
  if (MED.lic) { infoEl.innerHTML = medLicPainel(); medLicLiga(infoEl); return; }
  _painelMedG(); if (MED.les || MED.via || MED.quiz || MED.qseg) return; const alvo = infoEl.querySelector('.msegs'); if (!alvo) return; const d = document.createElement('div'); d.innerHTML = '<details class="mlicbox"><summary>Lições guiadas de medula (' + MED_LIC.length + ')</summary>' + medLicLista() + '</details>'; alvo.parentNode.before(d); medLicLiga(d);
};
const _infoMedG = renderInfo;
renderInfo = function () { _infoMedG(); if (MED.on && MED.lic && state.sel) { const b = infoEl.querySelector('[data-tid=""]'); if (b) b.textContent = 'Voltar à lição'; } };
// aba Lições: um tópico a mais, com a mesma lista
const _renderLicMed = renderLicao;
renderLicao = function () { _renderLicMed(); if (state.licao) return; const el = document.getElementById('licP'); if (!el || el.querySelector('.mlics')) return; const L = typeof licEl !== 'undefined' && licEl ? licEl : el, d = document.createElement('div'); d.innerHTML = '<p class="lic-topico">Medula espinal (lições guiadas)</p>' + medLicLista(); L.appendChild(d); medLicLiga(d); };
// mexer em outra coisa sai da lição; mudar a vista ou o nível durante ela é livre
const _viaMedG = medVia; medVia = function (k) { medLicSai(); _viaMedG(k); };
const _lesMedG = medLesao; medLesao = function (k) { medLicSai(); _lesMedG(k); };
const _fechaMedG = medFechar; medFechar = function () { medLicSai(); _fechaMedG(); };
const _irMedG = medIr; medIr = function (t) { if (MED.lic && medLicCega()) return; _irMedG(t); };
const _genteG = medGente; medGente = function () { if (MED.lic && medLicCega() && MED.vista === 'corpo') { const d = document.querySelector('#med .medgente'); document.querySelector('#med .medsvg').style.display = 'none'; d.hidden = false; d.innerHTML = '<div class="gp semtit"><div>' + medSegCorpo(0, 'f', 'pele', { mudo: true }) + medSegCorpo(0, 'c', 'pele', { mudo: true }) + '</div><p></p></div>'; return; } _genteG(); };
if (window.medDebug) Object.assign(window.medDebug, { MED_LIC, medLicao, medLicAnda, medLicSai, medIr, medVia, medLesao });
