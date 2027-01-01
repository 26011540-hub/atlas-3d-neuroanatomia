/* ===== CASCA DO APLICATIVO (interface, etapa 3: nova estrutura) =====
   - Tela de início com as "portas" (Explorar, Cortes, Tronco, Cerebelo, Lições, Teste) e "Continuar de onde parei".
   - Celular (< 900 px): o 3D ocupa a tela, barra inferior (Início, Explorar, Cortes, Estudar, Buscar) e o painel vira
     uma ficha que sobe de baixo (baixa, meia, cheia).
   - Computador: botões Início, Buscar e Painel (recolhe o painel lateral) na barra do modelo.
   - Camadas reorganizadas em linguagem de estudante: O que ver · Atalhos · Para estudar · Avançado (fonte dos modelos).
   - Busca em qualquer modo: nome em português, latim ou inglês, sem precisar de acento.
   Os controles existentes são só movidos (os eventos continuam valendo); a casca roda depois que o atlas monta. */
const CASCA = { folha: 'baixa' };
const cascaCel = () => window.matchMedia('(max-width: 899px)').matches;
// ícones próprios do Mímir, no traço geométrico da marca (cantos vivos, linhas retas)
const CASCA_ICONES = {
  inicio: '<path d="M3 11 12 4l9 7M5.5 9.5V20h13V9.5M10 20v-5h4v5M12 4 9.5 1.8M12 4l2.5-2.2"/>',
  explorar: '<path d="M11 4.5H7.5L4 8v8l3.5 3.5H11zM13 4.5h3.5L20 8v8l-3.5 3.5H13zM8 8.5v3.5h2M16 8.5v3.5h-2M7.5 15.5H10M16.5 15.5H14"/>',
  cortes: '<path d="M4 7.5 7.5 4H20l-3.5 3.5zM4 13.5 7.5 10H20l-3.5 3.5zM4 19.5 7.5 16H20l-3.5 3.5z"/>',
  tronco: '<path d="M9.5 3h5v3l2 2v4l-2 2v7h-5v-7l-2-2V8l2-2zM7.5 8h9M7.5 12h9"/>',
  medula: '<path d="M12 2.5 18 4.5 21 10l-2.5 7L12 20.5 5.5 17 3 10l3-5.5zM12 2.5v4M8 7.500l2.5 4h3l2.5-4M8.5 16l2-4.5M15.5 16l-2-4.5M12 20.5v-4"/>',
  cerebelo: '<path d="M3 10l3-4h12l3 4v3l-4 5h-3l-2-2-2 2H7l-4-5zM12 6v10M5 10h4.5M14.5 10H19M6 13.5h3.5M14.5 13.5H18"/>',
  estudar: '<path d="M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 7v14"/>',
  teste: '<path d="M12 3l8 3v7l-8 8-8-8V6zM8.5 12l2.5 2.5 4.5-5"/>',
  buscar: '<path d="M9 4h4l3 3v4l-3 3H9l-3-3V7zM15 14l5 5"/>',
  painel: '<path d="M3 5h18v14H3zM15 5v14"/>',
  cheia: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  sair: '<path d="M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5"/>',
  reto: '<path d="M12 3v18M8 7l4-4 4 4M4 21h16"/>',
  centro: '<path d="M12 2v5M12 17v5M2 12h5M17 12h5M9 9h6v6H9z"/>',
  real: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',
  maos: '<path d="M7 13V6.500l2-1 1 1V4l2-1 2 1v2.500l1-1 2 1V14l1.500-2 1.500 1-3 6.500L15 21h-4l-3-2-4-5.500 1.500-1z"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  menos: '<path d="M5 12h14"/>',
  bisturi: '<path d="M4 20 15 9l3 3L8 20zM15 9l4-4 1 1-2 6"/>',
  inflar: '<path d="M8.5 6.5h7l2 2v7l-2 2h-7l-2-2v-7zM3 3l3 3M21 3l-3 3M3 21l3-3M21 21l-3-3"/>'
};
const cascaIcone = k => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" stroke-miterlimit="6">' + CASCA_ICONES[k] + '</svg>';
const CASCA_PORTAS = [
  { k: 'explorar', t: 'Explorar o encéfalo', d: 'Gire, aproxime e toque em giros, núcleos, vasos e nervos.' },
  { k: 'cortes', t: 'Cortes coronais', d: 'As 12 bolachas do gabarito da Unicamp, com uma cor para cada sistema.' },
  { k: 'cerebelo', t: 'Cerebelo', d: 'Lóbulos, fissuras, núcleos, vias e síndromes.' },
  { k: 'tronco', t: 'Tronco encefálico', d: 'Cortes do mesencéfalo ao bulbo, com núcleos, vias e síndromes.' },
  { k: 'medula', t: 'Medula espinal', d: 'Corte em cada segmento, tratos, núcleos, raízes e vias.' },
  { k: 'estudar', t: 'Lições', d: 'Roteiros curtos, um tema por vez' },
  { k: 'teste', t: 'Teste rápido', d: 'Toque na estrutura pedida' }
];
// a tela de início é uma biblioteca de módulos: barra com busca, destaque com a foto do próprio modelo e um cartão por modo.
// As imagens (icones/capa/) são fotos do atlas tiradas por scripts/gerar_capa.mjs.
const CAPA_TXT = () => EN_LIGADO ? {
  tit: 'The brain in 3D, with a source for every piece.', apoio: n => n + ' structures from open anatomical data, with function, blood supply, clinical correlation and the reference for each one.',
  busca: 'Search structure, pathway or syndrome', explorar: 'Explore the brain', foto: 'Lateral view of the brain in Mímir', mods: 'Modules', estudo: 'Study',
  m: { explorar: ['Explore the brain', 'Gyri, nuclei, vessels and nerves'], cortes: ['Coronal slices', 'The 12 Unicamp slices'], tronco: ['Brainstem', 'From midbrain to medulla'], medula: ['Spinal cord', 'Tracts, segments and lesions'], cerebelo: ['Cerebellum', 'Lobules, fissures and pathways'], maos: ['With your hands', 'Webcam gestures, full screen'] }
} : {
  tit: 'O encéfalo em 3D, com fonte em cada peça.', apoio: n => n + ' estruturas de dados anatômicos abertos, com função, irrigação, correlação clínica e a referência de cada uma.',
  busca: 'Buscar estrutura, via ou síndrome', explorar: 'Explorar o encéfalo', foto: 'Vista lateral do encéfalo no Mímir', mods: 'Módulos', estudo: 'Estudar',
  m: { explorar: ['Explorar o encéfalo', 'Giros, núcleos, vasos e nervos'], cortes: ['Cortes coronais', 'As 12 bolachas da Unicamp'], tronco: ['Tronco encefálico', 'Do mesencéfalo ao bulbo'], medula: ['Medula espinal', 'Tratos, segmentos e lesões'], cerebelo: ['Cerebelo', 'Lóbulos, fissuras e vias'], maos: ['Com as mãos', 'Gestos pela câmera, em tela cheia'] }
};
// endereços por extenso, entre aspas duplas: o arquivo único (scripts/arquivo_unico.mjs) os troca pela imagem embutida
const CAPA_IMG = { explorar: "icones/capa/explorar.webp", cortes: "icones/capa/cortes.webp", tronco: "icones/capa/tronco.webp", medula: "icones/capa/medula.webp", cerebelo: "icones/capa/cerebelo.webp", maos: "icones/capa/maos.webp" };
// a lista de lições some enquanto uma lição está aberta: guarda o maior número já visto
let CAPA_NLIC = 0;
function capaNLicoes() { const n = document.querySelectorAll('[data-ti][data-li]').length; if (n > CAPA_NLIC) CAPA_NLIC = n; return CAPA_NLIC; }
const CASCA_MODO = { explorar: 'modoExplorar', cortes: 'bolBtn', tronco: 'tiBtn', medula: 'medBtn', cerebelo: 'cbBtn' };

// ---- ir para uma porta
function cascaIr(k) {
  if (k === 'maos') { maosAbrir(); return; }   // 14-hz7-maos2-tela.js
  cascaInicio(false);
  if (CASCA_MODO[k]) { const b = document.getElementById(CASCA_MODO[k]); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); try { localStorage.setItem('mimir-ultimo', k); } catch (e) {} if (cascaCel()) cascaFolha(k === 'explorar' ? 'baixa' : 'baixa'); return; }
  const aba = k === 'teste' ? 'quizP' : 'licP', t = document.querySelector('[data-panel=' + aba + ']');
  const ex = document.getElementById('modoExplorar'); if (ex && ex.getAttribute('aria-pressed') !== 'true') ex.click();
  if (t) t.click(); if (cascaCel()) cascaFolha('cheia'); else { document.querySelector('.app').classList.remove('sem-painel'); t && t.scrollIntoView({ block: 'nearest' }); }
}

// ---- autoria: referência pronta (ABNT NBR 6023) e assinatura na borda do modelo, em todos os modos
const AUTOR = 'Gustavo de Castro Moreira', MIMIR_URL = 'https://26011540-hub.github.io/atlas-3d-neuroanatomia/', MIMIR_DOI = 'https://doi.org/10.5281/zenodo.25331068';   // DOI de todas as versões (sempre leva à mais nova)
function citacaoMimir() { const d = new Date(), m = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'][d.getMonth()]; return 'MOREIRA, Gustavo de Castro. Mímir: atlas 3D de neuroanatomia. Versão 1.0.0. [S. l.]: Zenodo, 2026. Aplicativo web. DOI: ' + MIMIR_DOI + '. Disponível em: ' + MIMIR_URL + '. Acesso em: ' + d.getDate() + ' ' + m + ' ' + d.getFullYear() + '.'; }
function citacaoMostrar(el) {
  const t = citacaoMimir(); el.innerHTML = '<p></p><button type="button" class="chipbtn">Copiar</button>'; el.firstChild.textContent = t; el.hidden = false;
  const b = el.querySelector('button'); b.addEventListener('click', () => { const ok = () => { b.textContent = 'Copiado'; setTimeout(() => { b.textContent = 'Copiar'; }, 1800); }; const sel = () => { const r = document.createRange(); r.selectNodeContents(el.querySelector('p')); const g = getSelection(); g.removeAllRanges(); g.addRange(r); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, sel); else sel(); });
}
{ const a = document.createElement('div'); a.className = 'assina'; a.textContent = 'Mímir © 2026 ' + AUTOR; document.getElementById('stage').appendChild(a); const c = document.getElementById('citaMimir'); if (c) citacaoMostrar(c); }

// ---- tela de início
function cascaMontarInicio() {
  const el = document.createElement('div'); el.id = 'inicio'; el.className = 'inicio'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Início do Mímir');
  let ult = null; try { ult = localStorage.getItem('mimir-ultimo'); } catch (e) {}
  const p = typeof progLer === 'function' ? progLer() : null, nErr = typeof progMaisErradas === 'function' ? progMaisErradas(50).length : 0;
  const T = CAPA_TXT(), porta = k => { const q = CASCA_PORTAS.find(x => x.k === k); return '<button type="button" class="ini-acao" data-porta="' + k + '">' + cascaIcone(k) + '<span><b>' + q.t + (k === 'estudar' ? ' <span class="ini-n"></span>' : '') + '</b><small>' + q.d + '</small></span></button>'; };
  const mod = k => '<button type="button" class="ini-mod" data-porta="' + k + '"><span class="ini-mini"><img src="' + CAPA_IMG[k] + '" alt="" width="640" height="480" decoding="async"></span><b>' + T.m[k][0] + '</b><small>' + T.m[k][1] + '</small></button>';
  const cont = ult && CASCA_MODO[ult] ? '<button type="button" class="ini-continuar" data-porta="' + ult + '">' + cascaIcone(ult) + '<span><b>Continuar em ' + { explorar: 'Explorar', cortes: 'Cortes', tronco: 'Tronco', medula: 'Medula', cerebelo: 'Cerebelo' }[ult] + '</b>' + (p && p.testes ? '<small>' + p.testes + (p.testes > 1 ? ' respostas' : ' resposta') + ' no teste até agora</small>' : '') + '</span></button>' : '';
  el.innerHTML = '<div class="ini-corpo">' +
    '<header class="ini-barra"><span class="ini-logo"><svg class="ini-marca-p" viewBox="88 62 336 440" aria-hidden="true">' + MARCA_PARTES + '</svg><span class="ini-nome"><b>Mímir<i>.</i></b><small>Atlas 3D de neuroanatomia</small></span></span>' +
    '<label class="ini-busca">' + cascaIcone('buscar') + '<input id="iniBusca" type="search" autocomplete="off" placeholder="' + T.busca + '" aria-label="' + T.busca + '"></label>' +
    '<nav class="ini-links"><button type="button" class="ini-link" id="iniIdioma" lang="' + (EN_LIGADO ? 'pt-BR">Português' : 'en">English') + '</button><button type="button" class="ini-link" id="iniCitar" aria-expanded="false" aria-controls="iniCita">Como citar</button><button type="button" class="ini-link" id="iniCred">Créditos e fontes</button></nav></header>' +
    '<section class="ini-destaque"><div class="ini-dtx"><h1>' + T.tit + '</h1><p class="ini-apoio">' + T.apoio(Object.keys(META).length) + '</p>' +
    '<div class="ini-bts">' + (cont ? cont + '<button type="button" class="ini-sec" data-porta="explorar">' + T.explorar + '</button>' : '<button type="button" class="ini-principal" data-porta="explorar">' + T.explorar + '</button>') + '</div></div>' +
    '<img class="ini-foto" src="icones/capa/destaque.webp" alt="' + T.foto + '" width="1200" height="800" decoding="async"></section>' +
    '<section class="ini-mods" aria-label="' + T.mods + '">' + ['explorar', 'cortes', 'tronco', 'medula', 'cerebelo'].concat(MAOS_TEM ? 'maos' : []).map(mod).join('') + '</section>' +
    '<section class="ini-estudo" aria-label="' + T.estudo + '"><div class="ini-acoes">' + porta('estudar') + porta('teste') + '<div class="ini-app" id="iniApp"></div></div>' +
    (nErr ? '<p class="ini-rev">Você tem ' + nErr + ' estrutura' + (nErr > 1 ? 's' : '') + ' para revisar no teste.</p>' : '') + '</section>' +
    '<footer class="ini-pe"><span class="ini-autor">Mímir © 2026 <b>' + AUTOR + '</b> · <a href="' + MIMIR_DOI + '" target="_blank" rel="noopener">DOI</a></span><div class="ini-cita" id="iniCita" hidden></div><p class="ini-fontes">Modelos 3D de dados abertos. Cerebelo: <a href="https://doi.org/10.1073/pnas.2002896117" target="_blank" rel="noopener">Sereno et al., PNAS 2020</a> (<a href="https://mri.sdsu.edu/sereno/cereb/data" target="_blank" rel="noopener">dados</a>). Córtex: <a href="https://brainder.org/brain-for-blender/" target="_blank" rel="noopener">Brain for Blender</a>.</p></footer></div>';
  document.body.appendChild(el);
  el.addEventListener('click', ev => { const b = ev.target.closest('[data-porta]'); if (b) cascaIr(b.dataset.porta); });
  // busca da capa: tocar ou focar o campo já abre a busca do atlas, antes da primeira letra (acento e teclado do celular
  // compõem a letra no campo onde ela começa); se algo for escrito antes disso (preenchimento automático), o texto vai junto
  const ib = el.querySelector('#iniBusca'); ib.addEventListener('focus', () => { cascaBusca(true); const t = document.querySelector('#busca input'); if (t) t.focus(); });   // foco na hora: a capa some e a tecla seguinte não pode cair no vazio
  ib.addEventListener('input', ev => { if (ev.isComposing) return; const v = ib.value; ib.value = ''; cascaBusca(true); const t = document.querySelector('#busca input'); if (t) { t.value = v; t.dispatchEvent(new Event('input', { bubbles: true })); t.focus(); } });
  // no celular os links da barra descem para o pé (um nó só)
  const lk = el.querySelector('.ini-links'), barra = el.querySelector('.ini-barra'), pe = el.querySelector('.ini-pe'), mq = matchMedia('(max-width: 700px)'), mover = () => { if (mq.matches) pe.prepend(lk); else barra.appendChild(lk); };
  mq.addEventListener('change', mover); mover();
  setTimeout(() => { const n = el.querySelector('.ini-n'); if (n) n.textContent = capaNLicoes(); }, 0);
  // o botão de instalar passa a morar aqui
  const app = el.querySelector('#iniApp'); ['instalarApp', 'instalarDica'].forEach(id => { const n = document.getElementById(id); if (n) app.appendChild(n); });
  el.querySelector('#iniIdioma').addEventListener('click', () => idiomaTrocar(EN_LIGADO ? 'pt' : 'en'));
  el.querySelector('#iniCitar').addEventListener('click', ev => { const q = el.querySelector('#iniCita'), ab = q.hidden; if (ab) { citacaoMostrar(q); q.scrollIntoView({ block: 'nearest' }); } else q.hidden = true; ev.currentTarget.setAttribute('aria-expanded', ab); });
  el.querySelector('#iniCred').addEventListener('click', () => { cascaInicio(false); const t = document.querySelector('[data-panel=credP]'); if (t) t.click(); if (cascaCel()) cascaFolha('cheia'); else document.querySelector('.app').classList.remove('sem-painel'); });
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && !el.hidden) cascaInicio(false); });
  el.style.animation = 'none'; cascaInicio(true);   // na abertura, sem transição: ela deixava ver o atlas por trás
}
function cascaInicio(on) { const el = document.getElementById('inicio'); if (!el) return; if (!on) el.style.animation = ''; el.hidden = !on; document.body.classList.toggle('com-inicio', !!on); if (on) { const n = el.querySelector('.ini-n'); if (n) n.textContent = capaNLicoes(); const b = el.querySelector('.ini-continuar') || el.querySelector('.ini-principal'); if (b) b.focus({ preventScroll: true }); } marca(); }

// ---- barra inferior (celular) e botões da barra do modelo (computador)
function cascaMontarNav() {
  const nav = document.createElement('nav'); nav.className = 'navbar'; nav.setAttribute('aria-label', 'Navegação principal');
  const itens = [['inicio', 'Início'], ['explorar', 'Explorar'], ['cortes', 'Cortes'], ['estudar', 'Estudar'], ['buscar', 'Buscar']];
  nav.innerHTML = itens.map(([k, t]) => '<button type="button" data-nav="' + k + '">' + cascaIcone(k) + '<span>' + t + '</span></button>').join('');
  document.body.appendChild(nav);
  nav.addEventListener('click', ev => { const b = ev.target.closest('[data-nav]'); if (!b) return; const k = b.dataset.nav;
    if (k === 'inicio') cascaInicio(true); else if (k === 'buscar') cascaBusca(true); else cascaIr(k); });
  // computador: Início e Buscar no começo da barra; Painel no fim
  const views = document.querySelector('.views'), modo = views && views.querySelector('[aria-label="Modo"]');
  if (modo) {
    const ini = document.createElement('button'); ini.type = 'button'; ini.className = 'chipbtn ic'; ini.title = 'Início'; ini.setAttribute('aria-label', 'Início'); ini.innerHTML = cascaIcone('inicio'); ini.addEventListener('click', () => cascaInicio(true)); modo.prepend(ini);
  }
  const g = document.createElement('div'); g.className = 'grupo casca-dir'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Busca e painel');
  g.innerHTML = '<button type="button" class="chipbtn" id="cascaBuscar" title="Buscar estrutura (tecla /)">' + cascaIcone('buscar') + '<span>Buscar</span></button><button type="button" class="chipbtn" id="cascaPainel" aria-pressed="true" title="Mostrar ou recolher o painel">' + cascaIcone('painel') + '<span>Painel</span></button><button type="button" class="chipbtn" data-cheia title="Tela cheia (tecla F)">' + cascaIcone('cheia') + '<span>Tela cheia</span></button>' + (MAOS_TEM ? '<button type="button" class="chipbtn" id="maosBtn" title="Controlar o modelo com as mãos, pela câmera">' + cascaIcone('maos') + '<span>Mãos</span></button>' : '');
  // à direita: Buscar e Painel; embaixo, a forma do modelo (14-h3-modelo.js)
  const col = document.createElement('div'); col.className = 'casca-col'; col.appendChild(g);
  const mo = document.createElement('div'); mo.className = 'grupo casca-modelo'; mo.setAttribute('role', 'group'); mo.setAttribute('aria-label', 'Forma do modelo');
  mo.innerHTML = '<button type="button" class="chipbtn" data-modelo="realista" title="Formas reais, de atlas abertos feitos com cérebros de verdade">Realista</button><button type="button" class="chipbtn" data-modelo="esquematico" title="Desenhos simplificados do Mímir">Esquemático</button>';
  mo.addEventListener('click', e => { const b = e.target.closest('[data-modelo]'); if (b) setModelo(b.dataset.modelo); });
  col.appendChild(mo); views.appendChild(col); modeloBotao();
  // só em Explorar: cortes, tronco e medula têm desenho próprio, e o cerebelo tem o seu tema
  const verMo = () => { mo.hidden = ['bolBtn', 'tiBtn', 'medBtn', 'cbBtn'].some(id => { const b = document.getElementById(id); return b && b.getAttribute('aria-pressed') === 'true'; }); };
  ['modoExplorar', 'bolBtn', 'tiBtn', 'medBtn', 'cbBtn'].forEach(id => { const b = document.getElementById(id); if (b) new MutationObserver(verMo).observe(b, { attributes: true, attributeFilter: ['aria-pressed'] }); }); verMo();
  if (MODELO.modo === 'esquematico') setModelo('esquematico');
  if (MAOS_TEM) g.querySelector('#maosBtn').addEventListener('click', () => cascaIr('maos'));
  g.querySelector('#cascaBuscar').addEventListener('click', () => cascaBusca(true));
  g.querySelector('#cascaPainel').addEventListener('click', e => { const app = document.querySelector('.app'), sem = !app.classList.toggle('sem-painel'); e.currentTarget.setAttribute('aria-pressed', sem ? 'true' : 'false'); setTimeout(marca, 50); });
  // o botão de navegação acompanha o modo ativo
  const marcaNav = () => { const ativo = { modoExplorar: 'explorar', bolBtn: 'cortes' }; let k = null; Object.keys(ativo).forEach(id => { const b = document.getElementById(id); if (b && b.getAttribute('aria-pressed') === 'true') k = ativo[id]; }); nav.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('on', b.dataset.nav === k)); };
  ['modoExplorar', 'bolBtn', 'tiBtn', 'cbBtn'].forEach(id => { const b = document.getElementById(id); if (b) new MutationObserver(marcaNav).observe(b, { attributes: true, attributeFilter: ['aria-pressed'] }); });
  ['modoExplorar', 'bolBtn', 'tiBtn', 'cbBtn'].forEach(id => { const b = document.getElementById(id); if (b) b.addEventListener('click', () => { const k = { modoExplorar: 'explorar', bolBtn: 'cortes', tiBtn: 'tronco', cbBtn: 'cerebelo' }[id]; try { localStorage.setItem('mimir-ultimo', k); } catch (e) {} }); });
  marcaNav();
}

// ---- ficha que sobe de baixo (celular)
function cascaMontarFolha() {
  const side = document.querySelector('.side'); if (!side) return;
  const alca = document.createElement('button'); alca.type = 'button'; alca.className = 'alca'; alca.setAttribute('aria-label', 'Abrir ou recolher o painel'); alca.innerHTML = '<span></span>';
  side.prepend(alca);
  alca.addEventListener('click', () => cascaFolha(CASCA.folha === 'baixa' ? 'meia' : (CASCA.folha === 'meia' ? 'cheia' : 'baixa')));
  // arrastar a alça para cima ou para baixo
  let y0 = null;
  alca.addEventListener('pointerdown', e => { y0 = e.clientY; alca.setPointerCapture(e.pointerId); });
  alca.addEventListener('pointerup', e => { if (y0 === null) return; const dy = e.clientY - y0; y0 = null; if (Math.abs(dy) < 25) return; const ordem = ['baixa', 'meia', 'cheia'], i = ordem.indexOf(CASCA.folha); cascaFolha(ordem[Math.max(0, Math.min(2, i + (dy < 0 ? 1 : -1)))]); e.preventDefault(); });
  cascaFolha('baixa');
}
function cascaFolha(f) { if (MED.on) requestAnimationFrame(() => { medLayout(); medDesenha(); }); CASCA.folha = f; const side = document.querySelector('.side'); if (side) { side.dataset.folha = f; if (f === 'baixa') side.scrollTop = 0; } if (state.bol && state.bol.on && state.bol.foco && cascaCel()) bolCamera(); if (state.troncoIso && state.tc.nivel && typeof tclLayout === 'function') tclLayout(); marca(); }
// escolher uma estrutura no celular abre a ficha pela metade
const _selCasca = select;
select = function (id, opt) { _selCasca(id, opt); if (id && cascaCel() && CASCA.folha === 'baixa' && document.querySelector('.side')) cascaFolha('meia'); };

// ---- busca em qualquer modo
const cascaNorm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
// siglas e nomes antigos que ainda aparecem em aula e prova: só ajudam a achar, não mudam o nome da ficha
const BUSCA_SIN = { aca1: 'ACA', acp: 'ACP', sca: 'ACS SCA', aica: 'AICA', pica: 'PICA', aqueduto: 'Sylvius', s_lateral: 'fissura de Sylvius', s_central: 'Rolando', fmonro: 'Monro', abmed: 'Magendie', ablat: 'Luschka',
  galeno: 'veia de Galeno', basal: 'veia de Rosenthal', torcula: 'Herófilo', heubner: 'Heubner', lenticulo: 'lentículo-estriadas', meynert: 'Meynert', gfi_op: 'área de Broca', gfi_tr: 'área de Broca', subtal: 'corpo de Luys', nuew: 'Edinger-Westphal',
  me_ntor: 'coluna de Clarke', me_fgr: 'Goll', me_fcu: 'Burdach', me_csl: 'trato piramidal lateral', me_csa: 'trato piramidal direto', me_gang: 'gânglio da raiz dorsal', me_cant: 'corno anterior', me_cpost: 'corno posterior', me_clat: 'corno lateral', me_nlat: 'neurônio motor inferior motoneurônio', pineal: 'epífise', hipofise: 'pituitária', amigdala: 'tonsila', putame: 'putâmen', cc: 'CC', v_cs: 'trato piramidal', nc1: 'I par', nc2: 'II par', nc3: 'III par', nc4: 'IV par', nc5: 'V par', nc6: 'VI par', nc7: 'VII par', nc8: 'VIII par', nc9: 'IX par', nc10: 'X par vago', nc11: 'XI par', nc12: 'XII par' };
function cascaMontarBusca() {
  const el = document.createElement('div'); el.id = 'busca'; el.className = 'busca'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Buscar estrutura');
  el.innerHTML = '<div class="busca-caixa"><div class="busca-topo">' + cascaIcone('buscar') + '<input type="search" id="buscaTxt" placeholder="Buscar: putame, ACM, nervo facial, pons…" autocomplete="off" aria-label="Nome da estrutura"><button type="button" class="busca-fechar" aria-label="Fechar">✕</button></div><ol class="busca-res" id="buscaRes"></ol><p class="busca-dica">Português, latim ou inglês. Enter abre o primeiro resultado.</p></div>';
  document.body.appendChild(el);
  const txt = el.querySelector('#buscaTxt'), res = el.querySelector('#buscaRes');
  const achar = q => {
    q = cascaNorm(q).trim(); if (q.length < 2) return [];
    const out = [];
    Object.keys(META).forEach(id => {
      if (!MED_INFO[id] && (!ITEMS[id] || !ITEMS[id].meshes.length)) return;   // a medula é desenhada no seu próprio modo
      const n = typeof NOMES !== 'undefined' && NOMES[id] ? NOMES[id] : null, alvos = [META[id].name, n && n[0], n && n[1], BUSCA_SIN[id]].filter(Boolean).map(cascaNorm);
      let s = -1; alvos.forEach(a => { const i = a.indexOf(q); if (i >= 0) { const v = (i === 0 ? 3 : (a[i - 1] === ' ' ? 2 : 1)) - a.length / 200; if (v > s) s = v; } });
      if (s < 0 && q.indexOf(' ') > 0) { const pal = q.split(/\s+/), junto = ' ' + alvos.join(' '); if (pal.every(w => junto.indexOf(' ' + w) >= 0)) s = 0.5 - alvos[0].length / 200; }   // todas as palavras, em qualquer ordem
      if (s >= 0) out.push([s, id]);
    });
    return out.sort((a, b) => b[0] - a[0]).slice(0, 30).map(x => x[1]);
  };
  const mostra = () => { const L = achar(txt.value); res.innerHTML = L.map(id => { const g = GROUPS[META[id].grp]; return '<li><button type="button" data-id="' + id + '"><i style="background:' + (META[id].color || '#999') + '"></i><b>' + esc(META[id].name) + '</b><small>' + esc(MED_INFO[id] ? 'Medula espinal' : g ? g.name : '') + '</small></button></li>'; }).join('') || (txt.value.trim().length >= 2 ? '<li class="vazio">Nada encontrado.</li>' : ''); };
  txt.addEventListener('input', mostra);
  txt.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = res.querySelector('button[data-id]'); if (b) b.click(); } if (e.key === 'Escape') cascaBusca(false); });
  res.addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) cascaAbrirEstrutura(b.dataset.id); });
  el.querySelector('.busca-fechar').addEventListener('click', () => cascaBusca(false));
  el.addEventListener('click', e => { if (e.target === el) cascaBusca(false); });
  addEventListener('keydown', e => { if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); cascaBusca(true); } });
}
function cascaBusca(on) { const el = document.getElementById('busca'); if (!el) return; el.hidden = !on; if (on) { cascaInicio(false); const t = el.querySelector('input'); t.value = ''; el.querySelector('#buscaRes').innerHTML = ''; setTimeout(() => t.focus(), 30); } }
function cascaAbrirEstrutura(id) {
  cascaBusca(false);
  const ex = document.getElementById('modoExplorar'); if (ex && ex.getAttribute('aria-pressed') !== 'true') ex.click();
  const g = META[id] && META[id].grp; if (g && !state.groupOn[g]) { state.groupOn[g] = true; syncLayerUI(); applyVisibility(); }
  select(id, { focus: true });
  if (cascaCel()) cascaFolha('meia'); else document.querySelector('.app').classList.remove('sem-painel');
}

// ---- Camadas em linguagem de estudante
function cascaCamadas() {
  const L = document.getElementById('layers'); if (!L || L.dataset.casca) return; L.dataset.casca = '1';
  const linha = el => el && (el.closest('.row') || el.closest('.btnrow') || el.closest('.slider') || el);
  const pega = sel => { const e = typeof sel === 'string' ? L.querySelector(sel) : sel; return e ? linha(e) : null; };
  const secao = (titulo, sub) => { const s = document.createElement('section'); s.className = 'cam-sec'; s.innerHTML = '<h4>' + titulo + '</h4>' + (sub ? '<p class="cam-sub">' + sub + '</p>' : ''); return s; };
  // 1. o que ver
  const ver = secao('O que ver', 'Ligue e desligue os grupos de estruturas.');
  [L.querySelector('.layer-groups'), pega('#allOn')].forEach(n => n && ver.appendChild(n));
  // 2. atalhos: cada um monta uma vista pronta
  const at = secao('Atalhos', 'Vistas prontas para temas que caem muito.'), grade = document.createElement('div'); grade.className = 'cam-atalhos'; at.appendChild(grade);
  [['#willis', 'Polígono de Willis'], ['#nervos', 'Tronco, nervos e núcleos'], ['#tiBtn2', 'Tronco encefálico'], ['#cavernoso', 'Seio cavernoso'], ['#verVias', 'Grandes vias'], ['#sepBtn', 'Separar o cerebelo']].forEach(([s, t]) => { const b = L.querySelector(s); if (b) { b.classList.add('atalho'); b.textContent = t; grade.appendChild(b); } });
  const liq = pega('#fluxo'); if (liq) at.appendChild(liq); const passos = L.querySelector('#passos'); if (passos) at.appendChild(passos);
  // 3. para estudar
  const est = secao('Para estudar');
  ['#territ', '#legenda', '#avc', '#lesao', '#cirSeg', '#nervSeg', '#legendaNC', '#hideL', '#hideR', '#op', '#iso', '#auto', '#linguaSeg', '#sulcosOn', '#rotOn', '#rotOcultar'].forEach(s => { const n = s === '#legenda' || s === '#legendaNC' ? L.querySelector(s) : pega(s); if (n && n !== L) est.appendChild(n); });
  const opRot = document.createElement('div'); opRot.className = 'cam-rot'; opRot.textContent = 'Transparência do córtex'; const sl = est.querySelector('.slider'); if (sl) est.insertBefore(opRot, sl);
  const bist = L.querySelector('#bistLista'); if (bist) est.appendChild(bist);
  // 4. avançado: de onde vem cada modelo (desenho do Mímir ou dados reais)
  const av = document.createElement('details'); av.className = 'cam-sec cam-av'; av.innerHTML = '<summary><h4>Avançado: fonte dos modelos</h4></summary><p class="cam-sub">Cada parte pode vir do desenho didático do Mímir ou de dados reais de pesquisa (RM, histologia, tratografia). A fonte de cada um está em Créditos.</p>';
  const nomes = { massp: 'RM real (MASSP)', hcp: 'Fibras reais (HCP)', real: 'Atlas reais', jhu: 'Atlas (JHU)' };
  ['#cbmSeg', '#mspSeg', '#vkSeg', '#hcpSeg', '#hcpTipos', '#f5Seg', '[data-tb]', '[data-jhu]'].forEach(s => { const n = s === '#hcpTipos' ? L.querySelector(s) : pega(s); if (n) av.appendChild(n); });   // hcpTipos: filtro dos tipos de fibra, junto da fonte das vias
  av.querySelectorAll('[data-msp="massp"]').forEach(b => b.textContent = nomes.massp);
  av.querySelectorAll('[data-hcp="hcp"]').forEach(b => b.textContent = nomes.hcp);
  av.querySelectorAll('[data-jhu="jhu"]').forEach(b => b.textContent = nomes.jhu);
  av.querySelectorAll('[data-tb="real"]').forEach(b => b.textContent = 'Angio-RM real');
  av.querySelectorAll('[data-msp="esquema"], [data-hcp="esquema"], [data-f5="esquema"], [data-vkn="esquema"], [data-jhu="esquema"]').forEach(b => b.textContent = 'Desenho');
  // o que sobrou fica em "Mais", sem perder nada; os títulos antigos saem
  const resto = [...L.children].filter(n => !n.classList.contains('sect') && n.textContent.trim());   // linhas vazias (o que se moveu delas) saem
  [...L.children].filter(n => !n.classList.contains('sect') && !n.textContent.trim() && !n.querySelector('input, button, svg')).forEach(n => n.remove());
  L.querySelectorAll(':scope > .sect').forEach(n => n.remove());
  [ver, at, est, av].forEach(s => L.appendChild(s));
  if (resto.length) { const mais = secao('Mais'); resto.forEach(n => mais.appendChild(n)); if (mais.children.length > 1) L.appendChild(mais); }
}

// ---- bolachas no celular: com tela estreita, as colunas de nomes deixam o corte minúsculo; abre em "Números" (a lista
// numerada já está na ficha de baixo) até o estudante escolher outro modo de rótulo
function cascaRotulosCel() {
  document.querySelectorAll('[data-br]').forEach(b => b.addEventListener('click', ev => { if (ev.isTrusted) try { localStorage.setItem('mimir-rot', b.dataset.br); } catch (e) {} }));
  const bb = document.getElementById('bolBtn'); if (!bb) return;
  bb.addEventListener('click', () => setTimeout(() => {
    let esc = null; try { esc = localStorage.getItem('mimir-rot'); } catch (e) {}
    const alvo = esc || (cascaCel() ? 'numeros' : null), b = alvo && document.querySelector('[data-br="' + alvo + '"]');
    if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
  }, 0));
}
// ---- monta tudo depois que o atlas terminou de montar
setTimeout(() => {
  try { cascaMontarNav(); cascaMontarFolha(); cascaMontarBusca(); cascaCamadas(); cascaRotulosCel(); cascaMontarInicio(); } catch (e) { console.error('casca', e); }
  document.body.classList.add('casca'); telaMontar(); requestAnimationFrame(() => { loadEl.hidden = true; });
}, 0);
if (/debug/.test(location.hash)) window.cascaDebug = { cascaIr, cascaInicio, cascaBusca, cascaFolha, CASCA };
