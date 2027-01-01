/* ===== DIDÁTICA (interface, etapa 4) =====
   - Ficha: "Onde mais aparece" (faces das bolachas pelo gabarito da Unicamp, níveis do corte
     do tronco, modo cerebelo e lições que usam a estrutura, com atalhos).
   - Glossário: termos de posição, de componentes funcionais e clínicos marcados na ficha (toque ou passe o mouse) e
     lista completa no início da aba Lições. Definições escritas pelo Mímir.
   - Revisão: teste "Clique na estrutura" só com as que você mais erra (progresso guardado no aparelho).
   - Volta guiada na primeira visita (4 a 5 passos, pode pular) e dicas que somem depois de usadas. */

// ---- glossário (texto próprio do Mímir; nomenclatura conforme Machado, Neuroanatomia Funcional, 4ª ed.)
const GLOSSARIO = [   // termo, definição, onde foi conferida
  ['rostral', 'Na direção da parte da frente do encéfalo (o polo frontal). No tronco encefálico e na medula, quer dizer "mais para cima", em direção ao cérebro.', 'Prometheus, Cabeça e Neuroanatomia, p. 185'],
  ['caudal', 'O oposto de rostral. No tronco encefálico e na medula, quer dizer "mais para baixo"; no cérebro, "mais para trás".', 'Prometheus, Cabeça e Neuroanatomia, p. 185'],
  ['dorsal', 'No tronco encefálico e na medula, o lado de trás (posterior). No cérebro, por causa da curvatura do eixo do sistema nervoso, quer dizer o lado de cima.', 'Prometheus, p. 185; Machado, cap. 5, p. 43'],
  ['ventral', 'No tronco encefálico e na medula, o lado da frente (anterior). No cérebro, quer dizer o lado de baixo, a base.', 'Prometheus, p. 185; Machado, cap. 5, p. 43'],
  ['ipsilateral', 'Do mesmo lado. Uma lesão com sinal ipsilateral mostra o sinal no mesmo lado da lesão.', 'Machado, cap. 13, p. 126'],
  ['contralateral', 'Do lado oposto. Por causa das decussações, muitas lesões do encéfalo dão sinais do lado contrário ao da lesão.', 'Machado, cap. 13, p. 126'],
  ['aferente', 'Que chega: fibra ou via que leva informação para o sistema nervoso central ou para a estrutura de que se fala.', 'Machado, cap. 2, p. 12'],
  ['eferente', 'Que sai: fibra ou via que leva o comando do sistema nervoso central (ou da estrutura de que se fala) para fora.', 'Machado, cap. 2, p. 12'],
  ['somático', 'Ligado à "parede" do corpo: pele, músculos esqueléticos, articulações. Somática é a forma feminina.', 'Machado, cap. 2, p. 13'],
  ['visceral', 'Ligado às vísceras, aos vasos e às glândulas. No componente "visceral especial" entram também a gustação, a olfação e os músculos que vêm dos arcos branquiais.', 'Machado, cap. 2, p. 13, e cap. 10, p. 96'],
  ['decussação', 'Cruzamento oblíquo: fibras que passam para o lado oposto e seguem mais ou menos na mesma direção (por exemplo, a decussação das pirâmides).', 'Machado, cap. 13, p. 123'],
  ['comissura', 'Cruzamento em ângulo reto com o plano mediano: fibras que ligam os dois lados e, por isso, correm em direções opostas (por exemplo, o corpo caloso e as comissuras anterior e posterior).', 'Machado, cap. 13, p. 123'],
  ['lemnisco', 'O nome significa fita: feixes de fibras sensitivas que levam impulsos ao tálamo (lemniscos medial, lateral, espinal e trigeminal).', 'Machado, cap. 13, p. 123'],
  ['pedúnculo', 'Feixe grosso que liga duas partes do encéfalo, como um "cabo" (pedúnculos cerebrais e pedúnculos cerebelares).', 'Machado, cap. 5, p. 44 e 47'],
  ['hemiplegia', 'Paralisia de metade do corpo, direita ou esquerda.', 'Machado, cap. 19, p. 173'],
  ['hemiparesia', 'Fraqueza (paralisia parcial) de metade do corpo.', 'Machado, cap. 19, p. 173'],
  ['hemianopsia', 'Perda da visão em metade do campo visual.', 'Machado, cap. 29, p. 280'],
  ['ataxia', 'Falta de coordenação dos movimentos voluntários: erram a força, a extensão e a direção.', 'Machado, cap. 22, p. 211'],
  ['disartria', 'Dificuldade de articular as palavras por alteração motora; a linguagem em si está preservada.', 'Porto, Semiologia Médica, 8ª ed., cap. 172'],
  ['afasia', 'Distúrbio da linguagem por lesão das áreas corticais da linguagem, sem que as vias motoras ou sensitivas da fonação expliquem o quadro.', 'Machado, cap. 26, p. 244-245'],
  ['diplopia', 'Visão dupla.', 'Machado, cap. 19, p. 179'],
  ['ptose', 'Queda da pálpebra superior.', 'Machado, cap. 19, p. 180'],
  ['anosmia', 'Perda do olfato.', 'Porto, Semiologia Médica, 8ª ed., cap. 6'],
  ['nistagmo', 'Movimento oscilatório dos olhos, de vaivém. Pode aparecer em lesões vestibulares ou cerebelares.', 'Machado, cap. 17, p. 156']
];
const GLOS_REF = 'Definições escritas pelo Mímir, conferidas na fonte indicada em cada termo. Machado: Neuroanatomia Funcional, 4ª ed.; Prometheus: Atlas de Anatomia, Cabeça e Neuroanatomia.';
// formas que contam na marcação: plural e feminino
const GLOS_RE = GLOSSARIO.map(([t, d]) => {
  const raiz = t.replace(/o$/, '[oa]').replace(/ão$/, '(ão|ões)');
  return { t, d, re: new RegExp('(^|[^\\p{L}])(' + raiz + 's?)(?![\\p{L}])', 'iu') };
});
function glosMarcar(raiz) {
  const usados = new Set();
  raiz.querySelectorAll('p:not(.eyebrow):not(.fonte):not(.nomes)').forEach(p => {
    if (p.closest('.fonte')) return;   // o pé de referências (footer.ficha-pe.fonte) não leva glossário
    const andar = no => {
      if (no.nodeType === 1) { if (!/^(ABBR|BUTTON|A)$/.test(no.tagName)) [...no.childNodes].forEach(andar); return; }
      if (no.nodeType !== 3) return;
      // marca, em ordem, cada termo ainda não usado neste texto; o resto do texto continua sendo examinado
      let atual = no;
      while (atual) {
        let melhor = null;
        for (const g of GLOS_RE) { if (usados.has(g.t)) continue; const m = g.re.exec(atual.nodeValue); if (m && (!melhor || m.index < melhor.m.index)) melhor = { g, m }; }
        if (!melhor) break;
        const { g, m } = melhor; usados.add(g.t);
        const ini = m.index + m[1].length, termo = atual.splitText(ini), resto = termo.splitText(m[2].length);
        const ab = document.createElement('abbr'); ab.className = 'termo'; ab.tabIndex = 0; ab.dataset.def = g.d; ab.setAttribute('aria-description', g.d); ab.textContent = termo.nodeValue;
        termo.replaceWith(ab); atual = resto;
      }
    };
    [...p.childNodes].forEach(andar);
  });
}

// ---- "Onde mais aparece"
function ondeMaisAparece(id) {
  const ids = new Set([id]); if (typeof bolPais === 'function') { /* o próprio item; peças de um item-pai contam pelo pai */ }
  const faces = []; (typeof GAB !== 'undefined' ? GAB : []).forEach((c, i) => ['a', 'b'].forEach(f => { if ((c[f] || []).indexOf(id) >= 0) faces.push([i + 1, f]); }));
  const lic = []; LICOES.forEach((T, ti) => T.l.forEach((L, li) => { if (L.i.indexOf(id) >= 0) lic.push([ti, li, T.t, L.n]); }));
  return { faces, lic, tronco: ondeTronco(id), cereb: ondeCerebelo(id) };
}
// níveis do tronco: a estrutura precisa estar no corte do modelo e fazer parte do gabarito do nível (ou ser núcleo de nervo
// craniano ou via longa); assim não entram ramos de nervo que só passam por fora. A presença vem do índice do modo tronco.
const ONDE_LONGAS = new Set(['v_cs', 'v_cn', 'v_lm', 'v_st', 'flm', 'freticular']), ONDE_GR = new Set(['stem', 'nc', 'vias', 'vent', 'ped']);
function ondeTronco(id) {
  if (!META[id] || !ONDE_GR.has(META[id].grp) || tcd4Ativo()) return [];
  const onde = tcd4Onde(), nuc = /^nu/.test(id) || ONDE_LONGAS.has(id);
  return TC_PARADAS.filter(P => onde[P.k] && (nuc || TC_NIVEIS.find(q => q.k === P.k).gab.indexOf(id) >= 0) && (onde[P.k].has(id) || [...onde[P.k]].some(nm => bolPais(nm).indexOf(id) >= 0)));
}
// modo cerebelo: a vista em que a estrutura fica de frente; no verme e nos núcleos, também o corte sagital
const ONDE_CB_VENTRAL = /^(cb_nodulo|cb_uvula|cb_tonsila|cb_floculo|cb_fn|cb_lingula|f_postlat|f_pospir|pcs|pcm|pci|pica|aica)$/, ONDE_CB_SUP = /^(cb_ant|cb_central|cb_asa|cb_culmen|cb_quadant|cb_quadpost|cb_declive|f_prima|f_precent|f_preculm|sca|v_vermsup|v_cerebsup)$/;
const ONDE_CB_SAG = /^(vermis|arbvida|cb_cbm|cb_lingula|cb_central|cb_culmen|cb_declive|cb_folium|cb_tuber|cb_piramide|cb_uvula|cb_nodulo|f_prima)$/;
function ondeCerebelo(id) {
  const m = META[id]; if (!m || CBT.painel || !ITEMS[id] || !ITEMS[id].meshes.length) return [];
  const eh = m.grp === 'cereb' || m.grp === 'ped' || ['pica', 'aica', 'sca', 'v_vermsup', 'v_verminf', 'v_cerebsup', 'v_cerebinf'].indexOf(id) >= 0; if (!eh) return [];
  const v = ONDE_CB_VENTRAL.test(id) ? ['ventral', 'Vista ventral'] : (ONDE_CB_SUP.test(id) ? ['superior', 'Vista superior'] : ['dorsal', 'Vista dorsal']);
  return ONDE_CB_SAG.test(id) ? [v, ['sagital', 'Corte sagital']] : [v];
}
function ondeHtml(id) {
  const o = ondeMaisAparece(id); if (!o.faces.length && !o.lic.length && !o.tronco.length && !o.cereb.length) return '';
  let h = '<h3>Onde mais aparece</h3><div class="onde">';
  if (o.faces.length) h += '<p class="onde-rot">Cortes coronais</p><div class="onde-chips">' + o.faces.slice(0, 12).map(([n, f]) => '<button type="button" class="chipbtn" data-onde-corte="' + n + '" data-onde-face="' + f + '" title="Abrir a fatia ' + n + ', face ' + (f === 'a' ? 'anterior' : 'posterior') + '">' + n + f + '</button>').join('') + '</div>';
  if (o.tronco.length) h += '<p class="onde-rot">Cortes do tronco</p><div class="onde-chips">' + o.tronco.map(P => '<button type="button" class="chipbtn" data-onde-tronco="' + P.k + '" title="Abrir o tronco neste corte">' + esc(P.curto) + '</button>').join('') + '</div>';
  if (o.cereb.length) h += '<p class="onde-rot">Modo cerebelo</p><div class="onde-chips">' + o.cereb.map(([v, t]) => '<button type="button" class="chipbtn" data-onde-cb="' + v + '">' + t + '</button>').join('') + '</div>';
  if (o.lic.length) h += '<p class="onde-rot">Lições</p><div class="onde-chips">' + o.lic.slice(0, 6).map(([ti, li, t, n]) => '<button type="button" class="chipbtn" data-onde-lic="' + ti + '-' + li + '" title="' + esc(t) + '">' + esc(n) + '</button>').join('') + '</div>';
  return h + '</div>';
}
function ondeLigar(raiz, id) {
  raiz.querySelectorAll('[data-onde-corte]').forEach(b => b.addEventListener('click', () => {
    if (state.troncoIso) document.getElementById('modoExplorar').click();
    const n = +b.dataset.ondeCorte; state.bol.face = b.dataset.ondeFace === 'b' && n < 12 ? 'b' : 'a';
    if (!state.bol.on) setBolachas(true);
    bolIr(n, { foco: true }); setTimeout(() => { select(id, { focus: false }); }, 50);
  }));
  raiz.querySelectorAll('[data-onde-tronco]').forEach(b => b.addEventListener('click', () => {
    if (state.bol.on) setBolachas(false); if (CBT.painel) setCbPainel(false);
    if (!state.troncoIso) document.getElementById('tiBtn').click();
    setCorteTronco(b.dataset.ondeTronco); setTimeout(() => select(id, { focus: false }), 60);
  }));
  raiz.querySelectorAll('[data-onde-cb]').forEach(b => b.addEventListener('click', () => {
    if (state.bol.on) setBolachas(false);
    if (!CBT.painel) document.getElementById('cbBtn').click();
    if (b.dataset.ondeCb === 'sagital') setSagital(true); else { cbtVista(b.dataset.ondeCb); const g = META[id].grp; if (!state.groupOn[g]) { state.groupOn[g] = true; syncLayerUI(); applyVisibility(); } }
    setTimeout(() => select(id, { focus: false }), 60);
  }));
  raiz.querySelectorAll('[data-onde-lic]').forEach(b => b.addEventListener('click', () => {
    const [ti, li] = b.dataset.ondeLic.split('-').map(Number); if (state.bol.on) setBolachas(false); if (state.troncoIso) document.getElementById('modoExplorar').click();
    const t = document.querySelector('[data-panel=licP]'); if (t) t.click(); abrirLicao(ti, li);
  }));
}
// a ficha ganha "Onde mais aparece" e os termos do glossário (só quando mostra uma estrutura e não está em teste)
const _infoDid = renderInfo;
renderInfo = function () {
  _infoDid();
  const id = state.sel && typeof selId === 'function' ? selId(state.sel) : state.sel;
  if (!id || !META[id] || (state.quiz && !state.quiz.revealed) || (state.bol && state.bol.quiz)) return;
  if (state.ocultar && typeof REVELADO !== 'undefined' && !REVELADO[state.sel]) return;
  const fonte = infoEl.querySelector('.fonte'), html = ondeHtml(id);
  if (html) { const div = document.createElement('div'); div.innerHTML = html; if (fonte) infoEl.insertBefore(div, fonte); else infoEl.appendChild(div); ondeLigar(div, id); }
  glosMarcar(infoEl);
};

// ---- glossário na aba Lições
function glosLista() {
  const lp = document.getElementById('licP'); if (!lp || lp.querySelector('.glos')) return;
  const d = document.createElement('details'); d.className = 'glos';
  d.innerHTML = '<summary>Glossário de termos (' + GLOSSARIO.length + ')</summary><dl>' + GLOSSARIO.map(([t, def, ref]) => '<dt>' + esc(t) + '</dt><dd>' + esc(def) + ' <small class="glos-ref">' + esc(ref) + '</small></dd>').join('') + '</dl><p class="fonte">' + GLOS_REF + '</p>';
  lp.prepend(d);
}

// ---- revisão: o teste de clique só com as estruturas que você mais erra
function revisaoIniciar() {
  const L = typeof progMaisErradas === 'function' ? progMaisErradas(20).map(x => x.id).filter(id => ITEMS[id] && ITEMS[id].meshes.length) : [];
  if (!L.length) return false;
  if (state.bol && state.bol.on) setBolachas(false);
  state.qRevisao = L; state.qmodo = 'clique'; state.licao = null;
  const t = document.querySelector('[data-panel=quizP]'); if (state.quiz) endQuiz();
  if (t) t.click(); if (!state.quiz) startQuiz();
  return true;
}
const _rqDid = renderQuiz;
renderQuiz = function () {
  _rqDid();
  const body = document.getElementById('quizBody'); if (!body || !state.quiz) return;
  const n = typeof progMaisErradas === 'function' ? progMaisErradas(20).length : 0, box = document.createElement('div'); box.className = 'revisao';
  if (state.qRevisao && state.qRevisao.length) box.innerHTML = '<p class="rev-on">Revisão: ' + (state.qRevisao.length > 1 ? 'só as ' + state.qRevisao.length + ' estruturas que você mais errou' : 'só a estrutura que você mais errou') + '.</p><button type="button" class="btn" id="revSair">Voltar ao teste completo</button>';
  else if (n) box.innerHTML = '<button type="button" class="btn primary" id="revIr">Revisar o que mais erro (' + n + ')</button>';
  else return;
  body.prepend(box);
  const ir = box.querySelector('#revIr'), sair = box.querySelector('#revSair');
  if (ir) ir.addEventListener('click', revisaoIniciar);
  if (sair) sair.addEventListener('click', () => { state.qRevisao = null; endQuiz(); startQuiz(); renderQuiz(); });
};
const _eqDid = endQuiz;
endQuiz = function () { _eqDid(); if (!document.querySelector('[data-panel=quizP][aria-selected="true"]')) state.qRevisao = null; };

// ---- volta guiada (primeira visita) e dicas que somem
const TOUR_COMPUTADOR = [
  ['#gl', 'Gire e aproxime', 'Arraste para girar o encéfalo, use a rodinha para aproximar e o botão direito (ou Shift) para mover.'],
  ['.side .info', 'A ficha', 'Clique em qualquer estrutura: a ficha mostra função, irrigação, clínica e onde mais ela aparece. Termos sublinhados têm explicação.'],
  ['[data-panel=layersP]', 'O que ver', 'Na aba Camadas você liga grupos, usa atalhos prontos (Willis, seio cavernoso, vias) e as ferramentas de estudo.'],
  ['#cascaBuscar', 'Buscar', 'Procure qualquer estrutura pelo nome, em português, latim ou inglês. Atalho: tecla /.'],
  ['.views [aria-label="Modo"]', 'Modos', 'Troque entre o encéfalo inteiro, os cortes coronais, o tronco e o cerebelo. A casa volta à tela de início.']
];
const TOUR_CELULAR = [
  ['#gl', 'Gire e aproxime', 'Arraste com um dedo para girar e use dois dedos para aproximar.'],
  ['.alca', 'A ficha', 'Toque numa estrutura e a ficha sobe daqui. Puxe a alça para abrir mais ou recolher.'],
  ['.navbar [data-nav="cortes"]', 'Cortes', 'As 12 bolachas coronais, com o gabarito da Unicamp.'],
  ['.navbar [data-nav="estudar"]', 'Estudar', 'Lições, teste e a revisão do que você mais erra.'],
  ['.navbar [data-nav="buscar"]', 'Buscar', 'Procure qualquer estrutura pelo nome.']
];
function tourIniciar(forcar) {
  if (!forcar && (EN_LIGADO || MAOS.on)) return;   // a volta guiada só existe em português
  let feito = false; try { feito = localStorage.getItem('mimir-tour') === 'feito'; } catch (e) {}
  if (feito && !forcar) return;
  const passos = (cascaCel() ? TOUR_CELULAR : TOUR_COMPUTADOR).filter(p => { const e = document.querySelector(p[0]); return e && e.getClientRects().length; });
  if (!passos.length) return;
  let i = 0; const v = document.createElement('div'); v.className = 'tour'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Volta guiada');
  v.innerHTML = '<div class="tour-foco"></div><div class="tour-caixa"><p class="tour-n"></p><h3></h3><p class="tour-txt"></p><div class="tour-bts"><button type="button" class="btn" data-t="pular">Pular</button><button type="button" class="btn primary" data-t="prox">Próximo</button></div></div>';
  document.body.appendChild(v);
  const foco = v.querySelector('.tour-foco'), cx = v.querySelector('.tour-caixa');
  const fim = () => { v.remove(); try { localStorage.setItem('mimir-tour', 'feito'); } catch (e) {} };
  const mostra = () => {
    const [sel, tit, txt] = passos[i], e = document.querySelector(sel), r = e.getBoundingClientRect(), m = 6;
    foco.style.cssText = 'left:' + (r.left - m) + 'px;top:' + (r.top - m) + 'px;width:' + (r.width + 2 * m) + 'px;height:' + (r.height + 2 * m) + 'px';
    v.querySelector('.tour-n').textContent = (i + 1) + ' de ' + passos.length; v.querySelector('h3').textContent = tit; v.querySelector('.tour-txt').textContent = txt;
    v.querySelector('[data-t=prox]').textContent = i === passos.length - 1 ? 'Começar' : 'Próximo';
    // a caixa fica onde houver espaço: abaixo, acima ou no meio
    const W = innerWidth, H = innerHeight, cw = Math.min(340, W - 24); cx.style.width = cw + 'px';
    const ch = cx.offsetHeight || 160; let top = r.bottom + 14; if (top + ch > H - 12) top = r.top - ch - 14; if (top < 12) top = Math.max(12, (H - ch) / 2);
    cx.style.left = Math.max(12, Math.min(W - cw - 12, r.left + r.width / 2 - cw / 2)) + 'px'; cx.style.top = top + 'px';
  };
  v.addEventListener('click', ev => { const b = ev.target.closest('[data-t]'); if (!b) return; if (b.dataset.t === 'pular' || i === passos.length - 1) return fim(); i++; mostra(); });
  addEventListener('keydown', function esc(ev) { if (ev.key === 'Escape' && v.isConnected) { fim(); removeEventListener('keydown', esc); } });
  mostra(); setTimeout(mostra, 50);
}
// a dica "arraste para girar" some depois do primeiro giro
function dicasSomem() {
  let girou = false; try { girou = localStorage.getItem('mimir-girou') === 'sim'; } catch (e) {}
  const h = document.querySelector('.hint'); if (girou && h) h.hidden = true;
  const gl = document.getElementById('gl'); if (!gl) return; let x0 = null;
  gl.addEventListener('pointerdown', e => { x0 = [e.clientX, e.clientY]; });
  gl.addEventListener('pointerup', e => { if (!x0) return; if (Math.hypot(e.clientX - x0[0], e.clientY - x0[1]) > 30) { try { localStorage.setItem('mimir-girou', 'sim'); } catch (x) {} if (h) h.hidden = true; } x0 = null; });
}
// liga tudo depois da casca: a volta guiada começa quando a tela de início fecha (na primeira visita)
setTimeout(() => {
  try {
    glosLista(); dicasSomem();
    const ini = document.getElementById('inicio');
    const rev = ini && ini.querySelector('.ini-rev'); if (rev) { rev.classList.add('ini-rev-bt'); rev.setAttribute('role', 'button'); rev.tabIndex = 0; rev.textContent += ' Revisar agora ›'; rev.addEventListener('click', () => { cascaInicio(false); if (!revisaoIniciar()) return; if (cascaCel()) cascaFolha('cheia'); }); }
    // se a capa fechou para abrir a busca, o tour espera a busca fechar (senão cobre os resultados)
    const quandoLivre = f => { const b = document.getElementById('busca'); if (b && !b.hidden) new MutationObserver((m, o) => { if (b.hidden) { o.disconnect(); setTimeout(f, 400); } }).observe(b, { attributes: true, attributeFilter: ['hidden'] }); else f(); };
    if (ini && !ini.hidden) new MutationObserver((ms, ob) => { if (ini.hidden) { ob.disconnect(); setTimeout(() => quandoLivre(() => tourIniciar(false)), 400); } }).observe(ini, { attributes: true, attributeFilter: ['hidden'] });
    else setTimeout(() => tourIniciar(false), 800);
  } catch (e) { console.error('didática', e); }
}, 0);
if (/debug/.test(location.hash)) window.didDebug = { tourIniciar, revisaoIniciar, ondeMaisAparece, GLOSSARIO };
