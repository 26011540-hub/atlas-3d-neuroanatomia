/* ===== TELA CHEIA E BOTÕES FLUTUANTES =====
   Tela cheia: some tudo menos o modelo (usa a API do navegador quando existe; no iPhone, que não a tem, o app esconde os
   próprios controles). Botões redondos à direita: endireitar, centralizar e tela cheia em qualquer aparelho; no celular,
   também Bisturi, Vista inflada e a troca Realista / Esquemático, que saem da barra de cima para sobrar espaço. */
const TELA = { on: false };
function telaCheia(on) {
  TELA.on = on === undefined ? !TELA.on : !!on; const raiz = document.documentElement;
  document.body.classList.toggle('imersivo', TELA.on);
  try {
    if (TELA.on && raiz.requestFullscreen && !document.fullscreenElement) raiz.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    else if (!TELA.on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  } catch (e) {}
  document.querySelectorAll('[data-cheia]').forEach(b => { b.setAttribute('aria-pressed', TELA.on ? 'true' : 'false'); const s = b.querySelector('svg'); if (s) s.outerHTML = cascaIcone(TELA.on ? 'sair' : 'cheia'); const t = b.querySelector('span'); if (t) t.textContent = TELA.on ? 'Sair' : (b.classList.contains('flut-b') ? 'Cheia' : 'Tela cheia'); b.setAttribute('aria-label', TELA.on ? 'Sair da tela cheia' : 'Tela cheia'); });
  telaNome(); setTimeout(() => { resize(); if (state.bol.on) bolCamera(); if (MED.on) { medLayout(); medDesenha(); } marca(); }, 60);
}
// em tela cheia o painel some: o nome da estrutura escolhida aparece numa etiqueta embaixo
function telaNome() {
  const n = document.getElementById('telaNome'); if (!n) return; const id = TELA.on && !state.quiz ? state.sel : null;
  n.hidden = !id; if (id) n.innerHTML = '<i style="background:' + (META[id] && META[id].color || '#999') + '"></i>' + esc(nomeVisivel(id) ? nomeL(id) : '?');
}
const _selTela = select; select = function (id, opt) { _selTela(id, opt); telaNome(); };
function telaEndireitar() { camGoal.theta = Math.abs(Math.sin(cam.phi)) < 0.02 ? Math.PI / 2 : cam.theta; marca(); }   // escrever theta zera o giro
function telaCentro() { const c = state.sel && centerOf(state.sel); if (c && !state.bol.on && !MED.on) camGoal.target.copy(c); else if (state.bol.on) bolCamera(); else if (state.troncoIso) vistaTronco('ventral'); else { const v = document.querySelector('[data-view][aria-pressed="true"]'); setView(v ? v.dataset.view : 'lateral'); camGoal.dist = 40; } marca(); }
function telaMontar() {
  const f = document.createElement('div'); f.className = 'flut'; f.id = 'flut'; f.setAttribute('role', 'group'); f.setAttribute('aria-label', 'Ferramentas do modelo');
  const b = (id, ic, t, tit, cls) => '<button type="button" class="flut-b ' + (cls || '') + '" ' + id + ' title="' + tit + '" aria-label="' + tit + '">' + cascaIcone(ic) + '<span>' + t + '</span></button>';
  f.innerHTML = b('data-cheia', 'cheia', 'Cheia', 'Tela cheia') + b('id="flutCentro"', 'centro', 'Centro', 'Centralizar o modelo') + b('id="flutReto" hidden', 'reto', 'Endireitar', 'Deixar o modelo reto de novo') +
    b('id="flutModelo"', 'real', 'Realista', 'Trocar entre Realista e Esquemático', 'so-cel') + b('id="flutBist"', 'bisturi', 'Bisturi', 'Bisturi: toque numa estrutura para retirá-la', 'so-cel') + b('id="flutInfl"', 'inflar', 'Inflar', 'Vista inflada do córtex', 'so-cel');
  stageEl.appendChild(f);
  const nome = document.createElement('div'); nome.id = 'telaNome'; nome.className = 'tela-nome'; nome.hidden = true; stageEl.appendChild(nome);
  document.querySelectorAll('[data-cheia]').forEach(x => x.addEventListener('click', () => telaCheia()));
  f.querySelector('#flutCentro').addEventListener('click', telaCentro); f.querySelector('#flutReto').addEventListener('click', telaEndireitar);
  f.querySelector('#flutModelo').addEventListener('click', () => { const q = document.querySelector('[data-modelo="' + (MODELO.modo === 'realista' ? 'esquematico' : 'realista') + '"]'); if (q) q.click(); });
  [['flutBist', 'bisturiBtn'], ['flutInfl', 'btnInfl']].forEach(([a, o]) => {
    const x = f.querySelector('#' + a), y = document.getElementById(o), s = () => x.setAttribute('aria-pressed', y.getAttribute('aria-pressed')); x.addEventListener('click', () => y.click()); new MutationObserver(s).observe(y, { attributes: true, attributeFilter: ['aria-pressed'] }); s(); });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && TELA.on) telaCheia(false); });
  addEventListener('keydown', e => { if (/input|textarea|select/i.test(document.activeElement.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'f' || e.key === 'F') telaCheia(); else if (e.key === 'Escape' && TELA.on) telaCheia(false); });
  telaEstado();
}
// o que aparece depende do modo: cortes, medula e cerebelo não trocam de modelo nem usam bisturi
function telaEstado() {
  const f = document.getElementById('flut'); if (!f) return; const ex = !state.bol.on && !MED.on && !(typeof CBT !== 'undefined' && CBT.painel);
  f.classList.toggle('em-cima', state.bol.on || state.troncoIso || (typeof CBT !== 'undefined' && CBT.painel)); f.classList.toggle('na-medula', !!MED.on);
  f.querySelector('#flutModelo').hidden = !ex || state.troncoIso; f.querySelector('#flutInfl').hidden = !ex || state.troncoIso; f.querySelector('#flutBist').hidden = MED.on || state.bol.on;
  f.querySelector('#flutModelo span').textContent = MODELO.modo === 'realista' ? 'Realista' : 'Esquema';
}
const _visTela = applyVisibility; applyVisibility = function () { _visTela(); telaEstado(); };
// "Endireitar" só aparece quando o modelo está torto
const _pcTela = placeCamera; let telaTorto = null;
placeCamera = function () { _pcTela(); const t = Math.abs(cam.rol) > 0.06; if (t !== telaTorto) { const b = document.getElementById('flutReto'); if (b) { b.hidden = !t; telaTorto = t; } } };
