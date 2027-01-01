/* ===== MODO MÃOS, PARTE 2: CÂMERA, TELA E MODELO =====
   Tela cheia em que o atlas é navegado com as mãos, pela câmera. Os gestos vêm de 14-hz7-maos1-gestos.js:
     segurar (pinça ou punho) e mover: gira, sem nunca inclinar, com um ímã leve para o movimento reto
     segurar com as duas: só aproxima e afasta · mão aberta para cima e para baixo: troca o corte, em Cortes
     apontar por um instante: escolhe a estrutura ou aperta o botão
   A leitura das mãos roda em outro processo (maos-leitor.js) e só recebe um quadro quando terminou o anterior: o 3D não espera por ela.
   Mouse e toque continuam valendo o tempo todo. */
const MAOS_TEM = !!window.Worker && (!window.MIMIR_ARQUIVO_UNICO || !!window.MIMIR_ARQ['maos-leitor-cc74a7a8.js']);   // o arquivo único só leva o rastreador (14 MB) quando gerado com --maos
const MAOS = { on: false, viva: false, vez: 0, motor: maosMotor(), fluxo: null, leitores: [], sonda: null, camera: null, pecas: null, n: 2, pronto: false, falta: false, asp: 16 / 9, ms: 0, qps: 0, tAnt: 0, pend: null, alvo: null, treino: -1, dentro: null, visto: 0, luz: 1, lista: [], f3d: 16 };
const MAOS_GIRO = [2.6, 5.6];   // radianos por altura de imagem percorrida: devagar (ajuste fino) e depressa
const MAOS_ESPERA = 0.95;       // segundos apontando para escolher
let maosEl = null, maosVideo = null, maosTinta = null, maosG = null;
const maosQ = s => maosEl.querySelector(s);
const maosTxt = () => EN_LIGADO ? {
  tit: 'Navigate with your hands', sub: 'The camera reads your hands and the model follows. The image is processed on this device and is not recorded or sent.', ligar: 'Turn on camera', volta: 'Back',
  g: [['Hold and move', 'Turns the model any way. Nearly straight moves come out straight'], ['Hold with both hands', 'Pull apart to zoom in, bring together to zoom out'], ['Point and wait', 'Picks a structure or presses a button'], ['Open hand, up or down', 'Changes the slice, in Slices']],
  semPlaca: 'This browser is running without graphics acceleration, so everything will be slow. In Chrome, turn it on in chrome://settings/system and restart.',
  amb: 'Best with light on your face and hands about 50 to 80 cm from the camera.', pede: 'Allow the camera in the browser prompt.', baixa: p => 'Downloading the hand tracker: ' + p + '% of 14 MB. Only the first time.', prepara: 'Preparing the tracker. This can take a few seconds.',
  mod: { explorar: 'Brain', cortes: 'Slices', tronco: 'Brainstem', cerebelo: 'Cerebellum' }, dentro: 'Inside', mais: 'Closer', menos: 'Farther', centro: 'Center', sair: 'Exit', treino: 'Practice', pular: 'Skip practice', maos: n => n + (n === 1 ? ' hand' : ' hands'), qps: ' reads/s', placa: 'graphics card', proc: 'processor', corte: n => 'Slice ' + n + ' of 12',
  passos: ['Show one open hand to the camera', 'Pinch, thumb on index finger, and hold', 'Still pinching, move your hand: the brain turns', 'Pinch with both hands and pull them apart', 'Point at a structure and wait for the ring to close'], feito: 'Ready. The brain is in your hands.',
  sem: 'Bring your hands into view', perto: 'Move your hands back a little', longe: 'Come a little closer', escuro: 'Too dark: turn on a light in front of you', lento: 'The tracker is slow here: move a bit more slowly', camLenta: 'The camera is slow, usually for lack of light: light up the front', cortar: 'Open hand, up or down, to change the slice', abrindo: 'Opening',
  erro: { NotAllowedError: 'The camera was not allowed. Click the camera icon in the address bar, allow it and try again.', NotFoundError: 'No camera found on this device.', NotReadableError: 'The camera is in use by another program. Close it and try again.', inseguro: 'The camera only works on the published site (https), in Chrome, Edge, Firefox or Safari.', rastreador: 'The hand tracker did not load. Check your connection and try again.', caiu: 'The camera was disconnected.' }
} : {
  tit: 'Navegue com as mãos', sub: 'A câmera lê suas mãos e o modelo acompanha. A imagem é processada neste aparelho e não é gravada nem enviada.', ligar: 'Ligar a câmera', volta: 'Voltar',
  g: [['Segure e mova', 'Gira para qualquer lado. Movimento quase reto sai reto'], ['Segure com as duas', 'Afaste para aproximar, junte para distanciar'], ['Aponte e espere', 'Escolhe a estrutura ou aperta o botão'], ['Mão aberta, sobe e desce', 'Troca o corte, em Cortes']],
  semPlaca: 'Este navegador está sem aceleração gráfica, e tudo vai ficar lento. No Chrome, ligue em chrome://settings/system e reinicie.',
  amb: 'Funciona melhor com luz de frente e as mãos a uns 50 a 80 cm da câmera.', pede: 'Permita a câmera no aviso do navegador.', baixa: p => 'Baixando o leitor de mãos: ' + p + '% de 14 MB. Só na primeira vez.', prepara: 'Preparando o leitor de mãos. Pode levar alguns segundos.',
  mod: { explorar: 'Encéfalo', cortes: 'Cortes', tronco: 'Tronco', cerebelo: 'Cerebelo' }, dentro: 'Por dentro', mais: 'Aproximar', menos: 'Afastar', centro: 'Centralizar', sair: 'Sair', treino: 'Treino', pular: 'Pular o treino', maos: n => n + (n === 1 ? ' mão' : ' mãos'), qps: ' leituras/s', placa: 'placa de vídeo', proc: 'processador', corte: n => 'Corte ' + n + ' de 12',
  passos: ['Mostre uma mão aberta para a câmera', 'Faça uma pinça, polegar no indicador, e segure', 'Com a pinça fechada, mova a mão: o encéfalo gira', 'Faça pinça com as duas mãos e afaste uma da outra', 'Aponte para uma estrutura e espere o anel fechar'], feito: 'Pronto. O encéfalo está nas suas mãos.',
  sem: 'Traga as mãos para a frente da câmera', perto: 'Afaste um pouco as mãos', longe: 'Chegue um pouco mais perto', escuro: 'Pouca luz: acenda uma luz de frente para você', lento: 'A leitura está lenta neste aparelho: mova a mão mais devagar', camLenta: 'A câmera está lenta, em geral por falta de luz: ilumine de frente', cortar: 'Mão aberta, para cima ou para baixo, troca o corte', abrindo: 'Abrindo',
  erro: { NotAllowedError: 'A câmera não foi liberada. Clique no ícone de câmera na barra de endereço, permita e tente de novo.', NotFoundError: 'Nenhuma câmera encontrada neste aparelho.', NotReadableError: 'A câmera está em uso por outro programa. Feche-o e tente de novo.', inseguro: 'A câmera só funciona no site publicado (https), no Chrome, Edge, Firefox ou Safari.', rastreador: 'O leitor de mãos não carregou. Confira a internet e tente de novo.', caiu: 'A câmera foi desconectada.' }
};
function maosGuardado() { try { return JSON.parse(localStorage.getItem('mimir-maos')) || {}; } catch (e) { return {}; } }
function maosGuardar(o) { try { localStorage.setItem('mimir-maos', JSON.stringify(Object.assign(maosGuardado(), o))); } catch (e) {} }

// ---- montagem (uma vez, na primeira abertura)
function maosMontar() {
  if (maosEl) return; const T = maosTxt(), bt = (k, ic, t) => '<button type="button" class="maos-b" data-m="' + k + '">' + cascaIcone(ic) + '<span>' + t + '</span></button>';
  maosVideo = document.createElement('video'); maosVideo.className = 'maos-video'; maosVideo.muted = true; maosVideo.playsInline = true; maosVideo.setAttribute('aria-hidden', 'true'); stageEl.insertBefore(maosVideo, stageEl.firstChild);
  maosEl = document.createElement('div'); maosEl.id = 'maos'; maosEl.className = 'maos'; maosEl.setAttribute('translate', 'no');
  maosEl.innerHTML = '<div class="maos-topo" role="toolbar" aria-label="' + T.tit + '">' + ['explorar', 'cortes', 'tronco', 'cerebelo'].map(k => bt(k, k, T.mod[k])).join('') + '<i class="maos-sep"></i>' + bt('mais', 'mais', T.mais) + bt('menos', 'menos', T.menos) + bt('dentro', 'real', T.dentro) + bt('centro', 'centro', T.centro) + bt('sair', 'sair', T.sair) + '</div>' +
    '<canvas class="maos-tinta" aria-hidden="true"></canvas><div class="maos-alvo" hidden></div><div class="maos-ficha" hidden><b></b><p></p></div>' +
    '<div class="maos-dica" role="status" aria-live="polite" hidden><ol class="maos-pontos" aria-hidden="true"></ol><p></p><button type="button" data-p="pular">' + T.pular + '</button></div>' +
    '<div class="maos-canto"><span class="maos-med"></span><span class="maos-diag"></span><button type="button" data-p="treino">' + T.treino + '</button></div>' +
    '<div class="maos-porta"><div class="maos-caixa"><h2>' + T.tit + '</h2><p class="maos-sub">' + T.sub + '</p><ul class="maos-gestos">' + T.g.map((g, i) => '<li><canvas width="300" height="300" data-g="' + i + '" aria-hidden="true"></canvas><b>' + g[0] + '</b><small>' + g[1] + '</small></li>').join('') + '</ul>' +
    '<div class="maos-acoes"><button type="button" class="maos-ligar" data-p="ligar">' + T.ligar + '</button><button type="button" class="maos-volta" data-p="volta">' + T.volta + '</button></div><p class="maos-estado" role="status" aria-live="polite">' + T.amb + '</p><div class="maos-barra" hidden><i></i></div><p class="maos-placa"></p></div></div>';
  stageEl.appendChild(maosEl); maosTinta = maosQ('.maos-tinta'); maosG = maosTinta.getContext('2d');
  maosEl.addEventListener('click', ev => {
    const m = ev.target.closest('[data-m]'), p = ev.target.closest('[data-p]'); if (m) maosBotao(m.dataset.m); if (!p) return;
    ({ ligar: maosLigar, volta: maosSair, pular: () => maosTreino(-1), treino: () => maosTreino(0) })[p.dataset.p]();
  });
  document.addEventListener('visibilitychange', () => { if (MAOS.viva && !document.hidden) { MAOS.motor.zera(); if (!MAOS.direto) maosAlimenta(); } });
}

// ---- abrir e sair
function maosAbrir() {
  if (MAOS.on || !MAOS_TEM) return; maosMontar(); cascaInicio(false);
  const g = maosGuardado(); if (g.cal2 && g.cal2.abre > g.cal2.fecha) MAOS.motor.cal = g.cal2;
  if (MED.on) document.getElementById('modoExplorar').click();   // a medula é desenho 2D: o modo Mãos começa pelo encéfalo
  if (state.quiz) endQuiz(); if (state.licao) sairLicao(); if (state.bisturi) document.getElementById('bisturiBtn').click(); auto = false; syncAuto();
  MAOS.escAntes = qEsc; qEsc = Math.min(qEsc, 1.15 / PR0);   // em movimento, nitidez de tela comum: em tablet, um quarto dos pontos
  camGoal.theta = camGoal.theta;   // endireita, se o mouse deixou torto
  MAOS.on = true; MAOS.dentro = null; maosFolha(); document.body.classList.add('com-maos', 'imersivo'); maosEl.classList.remove('viva'); maosQ('.maos-porta').hidden = false; maosEstado(maosPlaca().sem ? maosTxt().semPlaca : maosTxt().amb); maosQ('.maos-placa').textContent = maosPlaca().nome.replace(/^ANGLE \((.*)\)$/, '$1').slice(0, 90); maosQ('[data-p=ligar]').disabled = false;
  maosModuloMarca(); setTimeout(() => { resize(); if (state.bol.on) bolCamera(); marca(); }, 60); maosQ('[data-p=ligar]').focus({ preventScroll: true }); maosDemos();
}
function maosSair() {
  if (!MAOS.on) return; MAOS.vez++; maosParar(); if (MAOS.dentro) maosDentro(false);
  maosIndice(false); MAOS.fina = false; MAOS.on = false; qEsc = MAOS.escAntes; document.body.classList.remove('com-maos'); maosEl.classList.remove('viva'); tip.hidden = true;
  _telaMaos(false); clearTimeout(MAOS.fim); MAOS.fim = setTimeout(() => { if (!MAOS.on) maosEncerra(); }, 60000);   // devolve a memória se a pessoa não voltar
}
function maosParar() { MAOS.viva = false; if (MAOS.camera) MAOS.camera.postMessage({ tipo: 'parar' }); MAOS.motor.zera(); MAOS.pend = null; MAOS.alvo = null; if (MAOS.fluxo) MAOS.fluxo.getTracks().forEach(t => { t.onended = null; t.stop(); }); MAOS.fluxo = null; if (maosVideo) maosVideo.srcObject = null; }
// tela cheia: F liga e desliga a do navegador; sair dela (Esc) sai do modo Mãos
const _telaMaos = telaCheia;
telaCheia = function (on) {
  if (!MAOS.on) return _telaMaos(on);
  if (on === false) return maosSair();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else maosTelaReal();
};
function maosTelaReal() { TELA.on = true; try { const r = document.documentElement; if (r.requestFullscreen) r.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } catch (e) {} setTimeout(() => { if (!MAOS.on) return; resize(); if (state.bol.on) bolCamera(); marca(); }, 250); }
addEventListener('keydown', e => { if (e.key === 'Escape' && MAOS.on) maosSair(); });
function maosEstado(t, f) { maosQ('.maos-estado').textContent = t; const b = maosQ('.maos-barra'); b.hidden = f === undefined; if (f !== undefined) b.firstChild.style.width = Math.round(f * 100) + '%'; }
function maosErro(k) { maosParar(); MAOS.vez++; const E = maosTxt().erro; maosEl.classList.remove('viva'); maosQ('.maos-porta').hidden = false; maosQ('[data-p=ligar]').disabled = false; maosEstado(E[k] || E.rastreador); maosDemos(); }

// ---- câmera e leitor
async function maosLigar() {
  const vez = ++MAOS.vez, T = maosTxt(); maosQ('[data-p=ligar]').disabled = true; clearTimeout(MAOS.fim);
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return maosErro('inseguro');
  maosEstado(T.pede); let fluxo;
  try {
    const pede = v => navigator.mediaDevices.getUserMedia({ audio: false, video: Object.assign({ facingMode: 'user', width: { ideal: 640 }, height: { ideal: 360 } }, v) });
    try { fluxo = await pede({ frameRate: { min: 50, ideal: 60 } }); } catch (e) { if (e.name !== 'OverconstrainedError') throw e; fluxo = await pede({ frameRate: { ideal: 60 } }); }   // só há câmera de 30: serve
  }
  catch (e) { console.warn(e); if (vez === MAOS.vez) maosErro(e.name === 'OverconstrainedError' ? 'NotFoundError' : maosTxt().erro[e.name] ? e.name : 'NotReadableError'); return; }
  if (vez !== MAOS.vez) { fluxo.getTracks().forEach(t => t.stop()); return; }
  MAOS.fluxo = fluxo; fluxo.getVideoTracks()[0].onended = () => maosErro('caiu'); maosTelaReal();
  try { await maosLeitor(); } catch (e) { console.warn(e); if (vez === MAOS.vez) maosErro('rastreador'); return; }
  if (vez !== MAOS.vez) return;
  maosQ('.maos-porta').hidden = true; maosEl.classList.add('viva'); MAOS.viva = true; maosPendZera(); MAOS.visto = performance.now(); MAOS.qps = MAOS.ms = MAOS.tAnt = 0; MAOS.motor.zera(); maosFichaPor(null); marca();
  maosTreino(maosGuardado().v4 ? -1 : 0); maosFonte();
}
function maosPendZera() { MAOS.pend = { g: maosMola(2, 17), gc: [0, 0], z: maosMola(1, 14), zc: 0, e: null, seg: 0, tri: false }; MAOS.pend.g.poe([0, 0]); MAOS.pend.z.poe([0]); }
// de preferência a câmera fala direto com os leitores (Chrome e Edge); nos outros, a página repassa os quadros de um vídeo escondido
async function maosFonte(semDireto) {
  const f = MAOS.fluxo.getVideoTracks()[0]; MAOS.direto = false; MAOS.cam = Math.round((f.getSettings && f.getSettings().frameRate) || 0); MAOS.camReal = 0; MAOS.n = 2; MAOS.duasT = MAOS.t0 = performance.now(); MAOS.exp = null;
  if (!MAOS.sonda && !maosPlaca().sem) maosExtra('procura');
  if (!semDireto && window.MediaStreamTrackProcessor) try {
    const p = new MediaStreamTrackProcessor({ track: f, maxBufferSize: 1 });
    if (!MAOS.camera) { MAOS.camera = maosProcesso(); MAOS.camera.onmessage = ev => { if (ev.data.tipo === 'semfluxo' && MAOS.viva) maosFonte(true); }; MAOS.camera.onerror = () => { if (MAOS.viva && MAOS.direto) maosFonte(true); }; MAOS.leitores.concat(MAOS.sonda || []).forEach(l => { if (l.livre) maosLigaCamera(l); }); }
    MAOS.camera.postMessage({ tipo: 'n', n: 2 }); MAOS.camera.postMessage({ tipo: 'fluxo', leitura: p.readable }, [p.readable]); MAOS.direto = true; return;
  } catch (e) { console.warn(e); }
  if (MAOS.camera) { MAOS.camera.terminate(); MAOS.camera = null; }
  try { maosVideo.srcObject = MAOS.fluxo; await maosVideo.play(); maosAlimenta(); } catch (e) { console.warn(e); maosErro('rastreador'); }
}
/* Com pouca luz a câmera deixa cada quadro mais tempo aberto e cai de 30 para 20 ou 15 por segundo. Onde o aparelho deixa, limita esse
   tempo e compensa com sensibilidade. Se escurecer demais ou não adiantar, devolve o automático. */
async function maosExposicao() {
  const f = MAOS.fluxo && MAOS.fluxo.getVideoTracks()[0]; if (!f || !f.getCapabilities) { MAOS.exp = 'nao'; return; } const c = f.getCapabilities(), a = f.getSettings();
  if (!c.exposureTime || !(c.exposureMode || []).includes('manual')) { MAOS.exp = 'nao'; return; }
  const quer = Math.max(c.exposureTime.min, Math.min(c.exposureTime.max, 200)), x = { exposureMode: 'manual', exposureTime: quer }; if (c.iso) x.iso = Math.min(c.iso.max, Math.max(a.iso || c.iso.min, (a.iso || c.iso.max / 4) * 2)); if (c.exposureCompensation) x.exposureCompensation = c.exposureCompensation.max * 0.5;   // 200 = 20 ms
  MAOS.exp = 'testa'; const antes = MAOS.camReal, luz = MAOS.luz;
  try { await f.applyConstraints({ advanced: [x] }); } catch (e) { MAOS.exp = 'nao'; return; }
  setTimeout(() => { if (!MAOS.viva || MAOS.fluxo.getVideoTracks()[0] !== f) return; if (MAOS.luz < 0.1 || MAOS.luz < luz * 0.35 || MAOS.camReal < antes * 1.15) { MAOS.exp = 'nao'; f.applyConstraints({ advanced: [{ exposureMode: 'continuous' }] }).catch(() => {}); } else MAOS.exp = 'sim'; }, 4500);
}
// placa de vídeo dedicada (ou de celular e tablet) lê as mãos bem; a integrada já está ocupada com o 3D, e aí o processador é muito mais rápido
function maosPlaca() {
  if (MAOS.placa) return MAOS.placa; let n = ''; try { const g = renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); n = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch (e) {}
  return (MAOS.placa = { nome: n, forte: /nvidia|geforce|radeon (rx|pro)|apple|adreno|mali|xclipse|immortalis/i.test(n), sem: /swiftshader|basic render|llvmpipe|software/i.test(n) });
}
/* Processos: MAOS.leitores (um; dois quando um só não acompanha a câmera), MAOS.sonda (procura a segunda mão) e MAOS.camera (recebe os
   quadros e reparte). O primeiro leitor baixa os arquivos e os outros recebem cópias. */
function maosProcesso() { return new Worker(MAOS.url); }
function maosLeitor() {
  if (MAOS.pronto) return Promise.resolve();
  maosEncerra(); const U = window.MIMIR_ARQUIVO_UNICO, peca = f => fetch('vendor/maos/' + f);
  // no arquivo único as peças já estão na página: vão prontas para o leitor, que não precisa de rede
  const junto = U ? Promise.all([fetch('maos-leitor-cc74a7a8.js').then(r => r.blob()), peca('vision_bundle.js').then(r => r.text()), peca('vision_wasm_internal.js').then(r => r.text()), peca('vision_wasm_internal.wasm').then(r => r.arrayBuffer()), peca('hand_landmarker_leve.task').then(r => r.arrayBuffer())]) : Promise.resolve(null);
  return junto.then(J => new Promise((ok, falha) => {
    const T = maosTxt(); MAOS.url = J ? URL.createObjectURL(new Blob([J[0]], { type: 'text/javascript' })) : 'maos-leitor-cc74a7a8.js'; MAOS.lat = []; MAOS.troca = null;
    maosAbreLeitor(J ? { bundle: J[1], carga: J[2], wasm: J[3], modelo: J[4] } : null, 'leitor', falha, ok, T);
  }));
}
function maosAbreLeitor(pecas, papel, falha, ok, T) {
  const w = maosProcesso(), L = { w, papel, livre: false }; if (papel === 'procura') MAOS.sonda = L; else MAOS.leitores.push(L); const primeiro = !!ok;
  w.onerror = e => { if (primeiro) { maosEncerra(); falha(e); if (MAOS.viva) maosErro('rastreador'); } else { console.warn('leitor extra', e.message || e); MAOS.semExtra = true; w.terminate(); if (MAOS.sonda === L) MAOS.sonda = null; MAOS.leitores = MAOS.leitores.filter(x => x !== L); } };
  w.onmessage = ev => {
    const q = ev.data;
    if (q.tipo === 'baixando') { if (primeiro) maosEstado(T.baixa(Math.round(q.f * 100)), q.f); } else if (q.tipo === 'preparando') { if (primeiro) maosEstado(T.prepara, 1); }
    else if (q.tipo === 'pronto') { L.livre = true; if (primeiro) { MAOS.pronto = true; MAOS.delegado = q.delegado; MAOS.pecas = q.pecas; ok(); } if (MAOS.camera) maosLigaCamera(L); else maosDespacha(); }
    else if (q.tipo === 'trocado') { MAOS.delegado = q.delegado; L.livre = true; MAOS.lat = []; maosDespacha(); }
    else if (q.tipo === 'erro') w.onerror(new Error(q.msg));
    else if (q.tipo === 'maos') { L.livre = true; maosChegou(q, L); maosDespacha(); }
    else if (q.tipo === 'falhou') { L.livre = true; console.warn('mãos:', q.msg); MAOS.falhas = (MAOS.falhas || 0) + 1; if (MAOS.falhas > 20) { MAOS.falhas = 0; if (primeiro) w.onerror(new Error(q.msg)); } }
  };
  const P = pecas && { bundle: pecas.bundle, carga: pecas.carga, wasm: pecas.wasm, modelo: pecas.modelo };
  w.postMessage({ tipo: 'iniciar', base: new URL('vendor/maos/', document.baseURI).href, pecas: P, so2: papel === 'procura', reparte: primeiro, delegado: primeiro && maosPlaca().forte ? 'GPU' : 'CPU' });
}
function maosExtra(papel) { if (!MAOS.pecas || !MAOS.viva) return; maosAbreLeitor(MAOS.pecas, papel); }
function maosEncerra() { (MAOS.leitores || []).concat(MAOS.sonda || [], MAOS.camera ? { w: MAOS.camera } : []).forEach(l => l.w.terminate()); MAOS.leitores = []; MAOS.sonda = MAOS.camera = MAOS.pecas = null; MAOS.pronto = MAOS.direto = false; }
function maosLigaCamera(L) { const c = new MessageChannel(); L.w.postMessage({ tipo: 'fila', porta: c.port1 }, [c.port1]); MAOS.camera.postMessage({ tipo: 'liga', porta: c.port2, papel: L.papel }, [c.port2]); }
function maosQuantas(n) { if (n === MAOS.n) return; MAOS.n = n; if (MAOS.camera) MAOS.camera.postMessage({ tipo: 'n', n }); }
// Caminho sem acesso direto à câmera. Se um quadro chega com os leitores ocupados, vai o mais novo assim que um responder.
let maosUltTempo = -1, maosOuvindo = 0;
function maosAlimenta() {
  if (!MAOS.viva || MAOS.direto) return; const vez = MAOS.vez; if (maosOuvindo === vez) return; maosOuvindo = vez; let tA = 0;
  const novo = () => { if (!MAOS.viva || vez !== MAOS.vez || MAOS.direto) { if (maosOuvindo === vez) maosOuvindo = 0; return; } if (maosVideo.currentTime !== maosUltTempo) { const t = performance.now(); if (tA) MAOS.camReal = Math.round((MAOS.camReal || 30) * 0.9 + 100 / Math.max(8, t - tA)); tA = t; MAOS.falta = true; maosDespacha(); } ouve(); };
  const ouve = () => { if (!maosVideo.requestVideoFrameCallback) { requestAnimationFrame(novo); return; } let foi = false; const um = () => { if (!foi) { foi = true; novo(); } }; maosVideo.requestVideoFrameCallback(um); setTimeout(um, 200); };
  ouve();
}
async function maosDespacha() {
  if (!MAOS.viva || MAOS.direto || !MAOS.falta || document.hidden || maosVideo.readyState < 2) return; const L = MAOS.leitores.find(l => l.livre); if (!L) return;
  MAOS.falta = false; L.livre = false; maosUltTempo = maosVideo.currentTime; const vez = MAOS.vez, t = performance.timeOrigin + performance.now(), S = MAOS.sonda, sonda = MAOS.n === 1 && S && S.livre && performance.now() - (MAOS.sondaT || 0) > 300;
  try {
    const img = await createImageBitmap(maosVideo), asp = img.width / img.height; if (vez !== MAOS.vez) { img.close(); L.livre = true; return; }
    if (sonda) { MAOS.sondaT = performance.now(); S.livre = false; const c = await createImageBitmap(img); S.w.postMessage({ tipo: 'quadro', img: c, t, asp, n: 2 }, [c]); }
    L.w.postMessage({ tipo: 'quadro', img, t, asp, n: MAOS.n }, [img]);
  } catch (e) { L.livre = true; }
}
function maosChegou(q, L) {
  if (!MAOS.viva) return; const p = performance.now(); q.t -= performance.timeOrigin;
  if (L.papel === 'procura') { if (q.maos.length === 2 && maosD2(q.maos[0].lm[9], q.maos[1].lm[9]) > 0.12) { maosQuantas(2); MAOS.duasT = p; } return; }
  MAOS.asp = q.asp; MAOS.falhas = 0; MAOS.luz = q.luz; if (q.cam) MAOS.camReal = q.cam;
  // uma mão só na imagem por um tempo: passa a ler só ela, que é três vezes mais rápido; a sonda avisa quando a outra chegar
  if (q.n === 2) { if (q.maos.length === 2) MAOS.duasT = p; else if (q.maos.length === 1 && p - MAOS.duasT > 400 && (MAOS.sonda && MAOS.sonda.livre || MAOS.direto && MAOS.sonda)) maosQuantas(1); else if (!q.maos.length) MAOS.duasT = p - 250; } else if (!q.maos.length) maosQuantas(2);
  if (q.t <= MAOS.tAnt) return;   // com dois leitores, uma resposta atrasada já não serve
  if (MAOS.tAnt) MAOS.qps += (1000 / Math.max(4, q.t - MAOS.tAnt) - MAOS.qps) * 0.08; MAOS.tAnt = q.t; MAOS.ms += (q.ms - MAOS.ms) * (MAOS.ms ? 0.1 : 1);
  if (q.maos.length) maosMede(q.ms); maosEquipe(p);
  maosRecebe(q.maos.map(m => ({ lm: m.lm.map(p => [(1 - p[0]) * q.asp, p[1]]), wl: m.wl.map(p => [-p[0], p[1], p[2]]), lado: m.lado, nota: m.nota })), q.t / 1000);
}
let maosEqT = 0;
function maosEquipe(p) {   // a cada segundo: falta braço ou falta luz?
  if (p - maosEqT < 1000 || p - MAOS.t0 < 3000) return; maosEqT = p;
  if (MAOS.leitores.length < 2 && !MAOS.semExtra && MAOS.camReal && MAOS.qps < MAOS.camReal * 0.88 && (navigator.hardwareConcurrency || 2) >= 4 && !maosPlaca().sem) maosExtra('leitor');
  if (!MAOS.exp && MAOS.camReal && MAOS.camReal < 27 && p - MAOS.t0 > 4000) maosExposicao();
}
function maosMede(ms) {
  if (MAOS.leitores.length > 1) return; const L = MAOS.lat, R = MAOS.troca; if (R && R.fim) { if (L.length < 45) L.push(ms); return; }
  L.push(ms); const u = L.slice(2).sort((a, b) => a - b), md = u[u.length >> 1]; if (u.length < 4 || (u.length < 30 && md < 150)) return;   // os dois primeiros incluem o preparo; aparelho muito lento é decidido logo
  const troca = d => { MAOS.lat = []; const L = MAOS.leitores[0]; L.w.postMessage({ tipo: 'trocar', delegado: d }); }, outro = MAOS.delegado === 'GPU' ? 'CPU' : 'GPU';
  if (!R) { if (md > (MAOS.delegado === 'GPU' ? 40 : 90) && !maosPlaca().sem) { MAOS.troca = { md, fim: false }; troca(outro); } else MAOS.troca = { md, fim: true }; } else { R.fim = true; if (R.md * 0.9 < md) troca(outro); }
}
function maosRecebe(dets, t) {   // daqui para baixo vale também para as mãos simuladas dos testes
  const s = MAOS.motor.quadro(dets, t), P = MAOS.pend; MAOS.s = s; if (!P) return; const agora = performance.now();
  if (MAOS.motor.maos.some(h => h.ativa)) MAOS.visto = agora;
  if (s.segurando) { P.e = null; if (MAOS.alvo) MAOS.alvo = null; }
  if (s.giro) { P.gc[0] += s.giro[0]; P.gc[1] += s.giro[1]; }
  // enquanto segura, toda leitura conta, também a que não andou: é ela que diz à previsão que a mão parou
  const um = s.segurando === 1; if (um) { if (!P.seg) { P.g.poe(P.gc); P.g.t = t; } else P.g.le(P.gc, t); }
  else if (P.seg) { P.g.para(); P.gc = P.g.x.slice(); if (s.solta) { const v = Math.hypot(...s.solta), k = Math.min(1, 1.6 / v); P.e = [s.solta[0] * k, s.solta[1] * k]; } P.encaixa = !s.segurando; }
  P.seg = um ? 1 : 0;
  const tri = s.segurando === 2; if (tri) { P.zc += s.zoom; if (!P.tri) { P.z.poe([P.zc]); P.z.t = t; } else P.z.le([P.zc], t); } else if (P.tri) { P.z.para(); P.zc = P.z.x[0]; } P.tri = tri;
  if (s.corte && state.bol.on && state.bol.foco) maosCorte(s.corte);
  maosTreinoPasso(s, t);
}
function maosCorte(d) {   // troca o corte sem perder o ângulo e a aproximação que a pessoa escolheu
  const n = Math.max(1, Math.min(12, state.bol.n + d)); if (n === state.bol.n) return;
  const g = { th: camGoal.theta, ph: camGoal.phi, r: camGoal.rol, d: camGoal.dist }, quis = MAOS.mexeu; bolIr(n);
  if (quis) { camGoal.theta = g.th; camGoal.phi = g.ph; camGoal.rol = g.r; camGoal.dist = g.d; }
  maosFichaPor(null); MAOS.cortou = true; marca();
}

// ---- botões (mouse, toque ou dedo parado sobre eles)
const MAOS_MOD = { explorar: 'modoExplorar', cortes: 'bolBtn', tronco: 'tiBtn', cerebelo: 'cbBtn' };
const maosPerto = d => Math.max(11, Math.min(70, d));   // não entra dentro do modelo nem o perde de vista
function maosBotao(k) {
  if (k === 'mais' || k === 'menos') { camGoal.dist = maosPerto(camGoal.dist * (k === 'mais' ? 0.9 : 1.11)); MAOS.mexeu = true; marca(); return; }
  if (k === 'sair') return maosSair(); if (k === 'dentro') return maosDentro(!MAOS.dentro);
  if (k === 'centro') { MAOS.mexeu = false; if (state.sel) select(null); telaCentro(); maosFichaPor(null); return; }
  const b = document.getElementById(MAOS_MOD[k]); if (b.getAttribute('aria-pressed') === 'true') return;
  maosFichaPor(null); maosAvisa(maosTxt().abrindo + ': ' + maosTxt().mod[k], 1500); MAOS.mexeu = false; MAOS.alvo = null;
  setTimeout(() => { if (!MAOS.on) return; if (MAOS.dentro) maosDentro(false); b.click(); if (k !== 'cortes') camGoal.dist *= k === 'explorar' ? 1 : 1.18; maosModuloMarca(); marca(); }, 40);   // o aviso aparece antes do trabalho pesado
}
function maosModuloMarca() { Object.keys(MAOS_MOD).forEach(k => { const b = document.getElementById(MAOS_MOD[k]); maosQ('[data-m=' + k + ']').setAttribute('aria-pressed', b && b.getAttribute('aria-pressed') === 'true' ? 'true' : 'false'); }); const d = maosQ('[data-m=dentro]'); d.hidden = !!(state.bol.on || state.troncoIso || CBT.painel); d.setAttribute('aria-pressed', MAOS.dentro ? 'true' : 'false'); }
function maosDentro(on) {   // tira o córtex e os vasos e mostra o que está por baixo
  if (on) { MAOS.dentro = Object.assign({}, state.groupOn); Object.keys(GROUPS).forEach(k => { state.groupOn[k] = /^(deep|limbic|dien|vent|stem|cereb|ped)$/.test(k); }); }
  else if (MAOS.dentro) { Object.assign(state.groupOn, MAOS.dentro); MAOS.dentro = null; }
  state.sel = null; syncLayerUI(); applyVisibility(); applyAppearance(); renderInfo(); maosFichaPor(null); maosModuloMarca(); marca();
}
// as granulações aracnóideas flutuariam sozinhas no vazio sem o córtex
const _visMaos = applyVisibility; applyVisibility = function () { _visMaos(); if (MAOS.dentro && ITEMS.granul) ITEMS.granul.meshes.forEach(m => { m.visible = false; }); };
// nos cortes, a fatia cabe entre os botões e o rodapé do modo Mãos
const _topoMaos = bolTopo; bolTopo = function () { if (!MAOS.on || !maosEl) return _topoMaos(); return maosQ('.maos-topo').getBoundingClientRect().bottom - stageEl.getBoundingClientRect().top + 6; };
function maosFichaPor(id) {
  const f = maosQ('.maos-ficha'); f.hidden = !id; if (!id) return; const m = META[id]; f.querySelector('b').textContent = nomeVisivel(id) ? nomeL(id) : '?';
  const x = String(m && m.f || '').split(/(?<=[.;])\s+(?=[A-ZÀ-Ý])/); let t = x.shift() || ''; while (x.length && (t + ' ' + x[0]).length < 170) t += ' ' + x.shift(); f.querySelector('p').textContent = t;
}
let maosAvT = 0; function maosAvisa(t, ms) { maosAvT = performance.now() + ms; const d = maosQ('.maos-dica'); d.hidden = false; d.classList.remove('treino'); d.querySelector('p').textContent = t; }

// ---- treino: ensina os gestos e, de quebra, aprende a pinça de quem está usando
function maosTreino(i) {
  MAOS.treino = i; MAOS.tr = { d: null, a: [], p: [], n: 0 }; if (i < 0) { maosGuardar({ v4: 1 }); maosQ('.maos-dica').hidden = true; maosAvT = 0; return; }
  if (i === 2 || i === 4) { if (state.bol.on || state.troncoIso || CBT.painel) maosBotao('explorar'); }
  maosTreinoCartao();
}
function maosTreinoCartao() {
  const i = MAOS.treino; const d = maosQ('.maos-dica'); d.hidden = false; d.classList.add('treino'); d.querySelector('p').textContent = maosTxt().passos[i]; d.querySelector('ol').innerHTML = maosTxt().passos.map((x, j) => '<li' + (j < i ? ' class="foi"' : j === i ? ' class="aqui"' : '') + '></li>').join('');
}
function maosTreinoPasso(s, t) {
  const i = MAOS.treino, R = MAOS.tr; if (i < 0 || !R) return; const h = MAOS.motor.maos.find(q => q.ativa && q.m); let passou = false;
  const segura = c => { if (!c) R.d = null; else if (R.d === null) R.d = t; return R.d !== null && t - R.d > 0.7; };
  if (i === 0) { const c = h && h.pose === 'aberta'; if (c) R.a.push(h.m.pinca); if (segura(c)) { MAOS.trA = R.a.slice().sort((a, b) => a - b)[R.a.length >> 1]; passou = true; } }
  else if (i === 1) {
    const c = h && h.m.pinca < Math.min(0.55, (MAOS.trA || 1.1) * 0.55); if (c) R.p.push(h.m.pinca); else R.p = [];
    if (segura(c)) { const p = R.p.slice().sort((a, b) => a - b)[Math.floor(R.p.length * 0.7)], A = Math.min(1.3, MAOS.trA || 1.1), fecha = Math.max(0.26, Math.min(0.46, p + (A - p) * 0.17)); MAOS.motor.cal = { fecha, abre: Math.max(fecha + 0.11, Math.min(0.64, p + (A - p) * 0.32)) }; maosGuardar({ cal2: MAOS.motor.cal }); passou = true; }
  }
  else if (i === 2) { if (s.giro) R.n += Math.hypot(...s.giro); passou = R.n > 0.25; }
  else if (i === 3) { R.n += Math.abs(s.zoom); passou = R.n > 0.25; }
  else if (i === 4) passou = !!MAOS.escolheu;
  if (i === 3 || i < 2) MAOS.escolheu = false;
  if (passou) { if (i < 4) maosTreino(i + 1); else { maosTreino(-1); maosAvisa(maosTxt().feito, 3500); } }
}
function maosAjuda(agora) {   // o que atrapalha a leitura agora, uma coisa por vez
  if (agora < maosAvT) return; if (MAOS.treino >= 0) { const d = maosQ('.maos-dica'); if (d.hidden || !d.classList.contains('treino')) maosTreinoCartao(); return; } const T = maosTxt(), H = MAOS.motor.maos.filter(h => h.ativa); let x = '';
  if (MAOS.luz < 0.13) x = T.escuro; else if (!H.length) x = agora - MAOS.visto > 3500 ? T.sem : ''; else if (H.some(h => h.S > 0.62)) x = T.perto; else if (H.every(h => h.S < 0.075)) x = T.longe; else if (MAOS.camReal && MAOS.camReal < 22) x = T.camLenta; else if (MAOS.qps && MAOS.qps < 9 && MAOS.lat.length >= 45) x = T.lento; else if (state.bol.on && state.bol.foco && !MAOS.cortou) x = T.cortar;
  const d = maosQ('.maos-dica'); if (d.hidden !== !x) d.hidden = !x; if (x) { d.classList.remove('treino'); const p = d.querySelector('p'); if (p.textContent !== x) p.textContent = x; }
}

// ---- modelo leve durante o movimento: a mesma malha com menos triângulos (vértices vizinhos se juntam; as bordas entre as peças
// ficam como são, para não abrir frestas). O modelo inteiro volta assim que as mãos param. Nada muda nos arquivos nem nas formas do atlas.
const MAOS_CEL = 0.32;   // cm: tamanho do agrupamento
function maosLeve(m) {
  const g = m.geometry, ix = g.index, p = g.attributes.position; g.userData.leve = null; if (m.userData.id === 'cb_sereno' || !ix || ix.count < 1500 || g.groups.length > 1 || g.drawRange.count < ix.count || p.isInterleavedBufferAttribute && !p.data) return;
  const a = ix.array, n = p.count, es = m.matrixWorld.getMaxScaleOnAxis(), k = es / MAOS_CEL, borda = new Uint8Array(n), viz = new Map();
  // vértices repetidos (mesma posição, normais diferentes) contam como um só para achar a borda
  const pos = new Map(), un = new Uint32Array(n), cel = new Int32Array(n * 3);
  for (let i = 0; i < n; i++) { const x = p.getX(i) * k, y = p.getY(i) * k, z = p.getZ(i) * k, q = Math.round(x * 512) * 73856093 ^ Math.round(y * 512) * 19349663 ^ Math.round(z * 512) * 83492791, v = pos.get(q); if (v === undefined) { pos.set(q, i); un[i] = i; } else un[i] = v; cel[i * 3] = Math.floor(x); cel[i * 3 + 1] = Math.floor(y); cel[i * 3 + 2] = Math.floor(z); }
  for (let t = 0; t < a.length; t += 3) for (let e = 0; e < 3; e++) { const u = un[a[t + e]], v = un[a[t + (e + 1) % 3]], c = u < v ? u * n + v : v * n + u; viz.set(c, (viz.get(c) || 0) + 1); }
  viz.forEach((q, c) => { if (q === 1) { borda[Math.floor(c / n)] = 1; borda[c % n] = 1; } });
  const nr = g.attributes.normal, rep = new Map(), r = new Uint32Array(n);
  for (let i = 0; i < n; i++) { const u = un[i]; if (borda[u]) { r[i] = u; continue; } const s = nr ? (nr.getX(u) > 0 ? 1 : 0) + (nr.getY(u) > 0 ? 2 : 0) + (nr.getZ(u) > 0 ? 4 : 0) : 0, c = ((cel[u * 3] + 512) * 1024 + cel[u * 3 + 1] + 512) * 8192 + (cel[u * 3 + 2] + 512) * 8 + s, v = rep.get(c); if (v === undefined) { rep.set(c, u); r[i] = u; } else r[i] = v; }   // o lado para onde a superfície olha separa as duas paredes de um sulco
  const s = []; for (let t = 0; t < a.length; t += 3) { const x = r[a[t]], y = r[a[t + 1]], z = r[a[t + 2]]; if (x !== y && y !== z && x !== z) s.push(x, y, z); }
  if (s.length < a.length * 0.8) g.userData.leve = { leve: new THREE.BufferAttribute(n > 65535 ? new Uint32Array(s) : new Uint16Array(s), 1), cheia: ix };
}
let maosFila = [], maosVistas = 0;
function maosLeves() {   // prepara aos poucos, só as peças à vista
  if (!maosFila.length) { if (performance.now() - maosVistas < 700) return; maosVistas = performance.now(); maosFila = ALLMESH.filter(m => m.visible && m.parent && m.parent.visible && m.geometry.userData.leve === undefined); if (!maosFila.length) return; }
  const t = performance.now(); while (maosFila.length && performance.now() - t < 9) { const m = maosFila.pop(); if (m.geometry.userData.leve === undefined) maosLeve(m); }
}
let maosUsaLeve = false;
function maosIndice(leve) { if (leve === maosUsaLeve && !leve) return; maosUsaLeve = leve; for (const m of ALLMESH) { const l = m.geometry.userData.leve; if (l) { const q = leve ? l.leve : l.cheia; if (m.geometry.index !== q) m.geometry.index = q; } } }
const _renderMaos = renderer.render.bind(renderer);
renderer.render = function (c, k) {
  if (!MAOS.on || c !== scene) return _renderMaos(c, k);
  const fina = MAOS.fina; maosIndice(!fina);
  // a pintura dos sulcos (200 peças transparentes por cima do córtex) só entra em movimento se o sulco estiver escolhido
  const some = []; if (!fina) for (const m of ALLMESH) if (m.userData.sulcoSup && m.visible && !escolhido(m.userData.id)) { m.visible = false; some.push(m); }
  _renderMaos(c, k); some.forEach(m => { m.visible = true; }); if (fina) maosIndice(true);   // fora do quadro fino fica a leve: procurar a peça sob o dedo também fica mais rápido
  MAOS.grossa = !fina;
};
function maosNitidez(agora) {   // parou: um quadro com o modelo inteiro
  const mexe = (MAOS.s && MAOS.s.segurando) || agora - qMov < 260; if (mexe) { MAOS.fina = false; return; }
  if (MAOS.grossa && !MAOS.fina) { MAOS.fina = true; sujo = Math.max(sujo, 1); }
}
// ---- a cada quadro do 3D: aplica o que as mãos pediram, com a leitura (30 por segundo) alisada para os quadros da tela
const maosK = () => Math.max(stageEl.clientWidth / MAOS.asp, stageEl.clientHeight);   // altura da câmera em pixels, igual ao object-fit: cover do vídeo
const maosPx = p => { const k = maosK(); return [stageEl.clientWidth / 2 + (p[0] - MAOS.asp / 2) * k, stageEl.clientHeight / 2 + (p[1] - 0.5) * k]; };
// Giro de mesa giratória: para o lado, roda em torno do eixo vertical; para cima e para baixo, inclina até as vistas de cima e de baixo.
// O modelo nunca fica torto na tela. Devagar anda pouco (ajuste fino); depressa, anda mais.
function maosGira(dx, dy, v) {
  const u = Math.max(0, Math.min(1, (v - 0.08) / 0.55)), G = MAOS_GIRO[0] + (MAOS_GIRO[1] - MAOS_GIRO[0]) * u * u * (3 - 2 * u);
  const th = cam.theta - dx * G, ph = Math.max(0.12, Math.min(Math.PI - 0.12, cam.phi - dy * G)); camGoal.theta = cam.theta = th; camGoal.phi = cam.phi = ph; MAOS.mexeu = true;
}
function maosEncaixa() {   // soltou perto de uma vista reta (lateral, anterior, superior...): termina nela
  if (state.bol.on) return; const M = Math.PI / 2, a = Math.round(cam.theta / M) * M, perto = [0.12, M - 0.05, Math.PI - 0.12].find(p => Math.abs(p - cam.phi) < 0.13);
  if (Math.abs(a - cam.theta) < 0.13) camGoal.theta = a; if (perto !== undefined) camGoal.phi = perto; marca();
}
function maosPasso(dt) {
  if (!MAOS.viva) return; MAOS.f3d += (dt * 1000 - MAOS.f3d) * 0.05; const P = MAOS.pend, agora = performance.now();
  const T = agora / 1000, h = Math.min(0.1, dt); let g = [0, 0];
  if (P.seg || Math.hypot(...P.g.v) > 0.004) g = P.g.passo(h, T);
  if (P.e) { g = [g[0] + P.e[0] * h, g[1] + P.e[1] * h]; const q = Math.exp(-h / 0.2); P.e = [P.e[0] * q, P.e[1] * q]; if (Math.hypot(...P.e) < 0.03) P.e = null; }
  if (Math.hypot(...g) > 2e-5) maosGira(g[0], g[1], Math.hypot(...g) / h);
  if (P.encaixa && !P.seg && !P.e && Math.hypot(...P.g.v) < 0.05) { P.encaixa = false; maosEncaixa(); }
  if (P.tri || Math.abs(P.z.v[0]) > 0.004) { const d = P.z.passo(h, T)[0]; if (Math.abs(d) > 2e-5) { camGoal.dist = maosPerto(camGoal.dist * Math.exp(-d * 1.25)); cam.dist = camGoal.dist; MAOS.mexeu = true; } }
  maosLeves(); maosNitidez(agora); maosMira(dt, agora); maosDesenha(dt); maosAjuda(agora);
  if (agora - (MAOS.medT || 0) > 500) { MAOS.medT = agora; const T = maosTxt(), n = MAOS.motor.maos.filter(h => h.ativa).length; maosQ('.maos-med').textContent = (state.bol.on && state.bol.foco ? T.corte(state.bol.n) + ' · ' : '') + T.maos(n) + ' · ' + Math.round(MAOS.qps) + T.qps; maosQ('.maos-diag').textContent = Math.round(MAOS.ms) + ' ms · ' + (MAOS.delegado === 'GPU' ? T.placa : T.proc) + ' · 3D ' + Math.round(1000 / MAOS.f3d) + '/s' + (MAOS.camReal || MAOS.cam ? ' · câmera ' + (MAOS.camReal || MAOS.cam) + '/s' : '') + (MAOS.leitores.length > 1 ? ' · 2 leitores' : '') + (MAOS.exp === 'sim' ? ' · exposição curta' : ''); maosModuloMarca(); }
}
const _stepMaos = stepCamera; stepCamera = function (dt) { if (MAOS.on) maosPasso(dt); _stepMaos(dt); };

// ---- apontar: o anel fecha enquanto o dedo fica na mesma peça; uma leitura errada no meio não zera, só atrasa
let maosRaioT = 0, maosNome = null;
function maosSob(x, y, agora) {   // o que está sob o dedo
  const r = stageEl.getBoundingClientRect(); let perto = null;
  maosEl.querySelectorAll('.maos-b').forEach(b => { if (b.hidden) return; const q = b.getBoundingClientRect(), m = 12; if (x > q.left - r.left - m && x < q.right - r.left + m && y > q.top - r.top - m && y < q.bottom - r.top + m) { const d = Math.hypot(x - (q.left + q.right) / 2 + r.left, y - (q.top + q.bottom) / 2 + r.top); if (!perto || d < perto.d) perto = { d, b }; } });
  if (perto) return { k: 'b:' + perto.b.dataset.m, b: perto.b, nome: '' };
  if (x < 0 || y < 0 || x > r.width || y > r.height) return null;
  if (agora > maosRaioT && agora - qMov > 160) {   // procurar a peça custa caro: espaça conforme o custo, como no mouse
    tip.hidden = true; lastHover = 0; hover({ clientX: x + r.left, clientY: y + r.top }); maosNome = tip.hidden ? null : tip.textContent; tip.hidden = true; const c = performance.now() - agora; maosRaioT = agora + Math.max(60, Math.min(400, c * 4)); lastHover = 0;
  }
  return maosNome ? { k: 's:' + maosNome, nome: maosNome } : null;
}
function maosMira(dt, agora) {
  const ap = MAOS.s && MAOS.s.aponta, el = maosQ('.maos-alvo'), some = () => { if (!el.hidden) el.hidden = true; maosEl.querySelectorAll('.maos-b.sob').forEach(b => b.classList.remove('sob')); };
  if (!ap) { MAOS.alvo = null; maosNome = null; some(); return; }
  if (agora - MAOS.tAnt > 500 && !MAOS.simula) return;
  const p = maosPx(ap.p), A = MAOS.alvo && MAOS.alvo.id === ap.id ? MAOS.alvo : (MAOS.alvo = { id: ap.id, x: p[0], y: p[1], k: null, f: 0, trava: null, m: maosMola(2, 20) });
  if (MAOS.motor.t !== A.lido) { A.lido = MAOS.motor.t; A.m.le(ap.p, MAOS.motor.t); } A.m.passo(Math.min(0.1, dt), agora / 1000); { const q = maosPx(A.m.x); A.x = q[0]; A.y = q[1]; }
  if (A.trava) { if (Math.hypot(A.x - A.trava[0], A.y - A.trava[1]) < 0.09 * Math.min(stageEl.clientWidth, stageEl.clientHeight)) { some(); return; } A.trava = null; maosNome = null; }
  const o = maosSob(A.x, A.y, agora), parado = ap.v < 0.35;
  if (o && o.k === A.k) { if (parado) A.f += dt / (o.k === 'b:sair' ? 1.5 : /^b:(mais|menos)$/.test(o.k) ? 0.45 : MAOS_ESPERA); } else { A.f -= dt * 3; if (A.f <= 0 || !A.k) { A.f = 0; A.k = o ? o.k : null; A.nome = o ? o.nome : ''; A.b = o && o.b; } }
  maosEl.querySelectorAll('.maos-b').forEach(b => { const s = b === A.b; if (b.classList.contains('sob') !== s) b.classList.toggle('sob', s); if (s) b.style.setProperty('--f', Math.min(1, A.f).toFixed(3)); });
  el.hidden = !A.nome; if (A.nome) { if (el.textContent !== A.nome) el.textContent = A.nome; el.style.transform = 'translate(' + Math.round(Math.max(90, Math.min(stageEl.clientWidth - 90, A.x))) + 'px,' + Math.round(A.y - 44) + 'px) translate(-50%,-100%)'; }
  if (A.f >= 1 && A.b && /^(mais|menos)$/.test(A.b.dataset.m)) { A.f = 0.25; maosBotao(A.b.dataset.m); return; }   // aproximar e afastar repetem enquanto o dedo fica
  if (A.f >= 1) {
    const b = A.b; A.trava = [A.x, A.y]; A.f = 0; A.k = null; A.nome = ''; A.b = null; some();
    if (b) maosBotao(b.dataset.m); else maosEscolhe(A.x, A.y);
  }
}
function maosFolha() { CASCA.folha = 'baixa'; const s = document.querySelector('.side'); if (s) s.dataset.folha = 'baixa'; }
function maosEscolhe(x, y) {
  const r = stageEl.getBoundingClientRect(), g = { th: camGoal.theta, ph: camGoal.phi, r: camGoal.rol, d: camGoal.dist, t: camGoal.target.clone() }, foco = state.bol.on && state.bol.foco, antes = state.sel;
  pick({ clientX: x + r.left, clientY: y + r.top });
  if (CASCA.folha !== 'baixa') maosFolha();   // no celular, escolher abriria a ficha do atlas, que aqui não aparece e roubaria espaço
  if (!state.bol.on || foco) { camGoal.theta = g.th; camGoal.phi = g.ph; camGoal.rol = g.r; camGoal.dist = g.d; camGoal.target.copy(g.t); }   // a câmera não foge debaixo do dedo
  if (state.sel) { maosFichaPor(state.sel); MAOS.escolheu = true; } else if (antes) maosFichaPor(null); marca();
}

// ---- desenho: as mãos em um traço só, por cima do modelo
function maosTraco(g, P, S, o) {   // P em pixels, S = tamanho da mão em pixels: uma luva de contorno, vazada para não tapar a anatomia
  // tudo num caminho só: dedos e palma (raios do punho às juntas, com duas travessas) viram uma forma única, sem emendas
  const c = new Path2D(), e = S * 0.2, l = Math.max(3, Math.min(7, S * 0.035)), p0 = P[0], ent = (q, f) => [p0[0] + (q[0] - p0[0]) * f, p0[1] + (q[1] - p0[1]) * f], meio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], base = [P[2], meio(P[2], P[5]), P[5], meio(P[5], P[9]), P[9], meio(P[9], P[13]), P[13], meio(P[13], P[17]), P[17]];
  [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]].forEach(d => { c.moveTo(...p0); d.forEach(i => c.lineTo(...P[i])); });
  base.forEach(q => { c.moveTo(...p0); c.lineTo(...q); }); [0.3, 0.45, 0.6, 0.73, 0.86, 1].forEach(f => base.forEach((q, k) => { const x = ent(q, f); k ? c.lineTo(...x) : c.moveTo(...x); }));
  const pinta = (w, cor) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = cor; g.lineWidth = Math.max(1, w); g.stroke(c); };
  g.save(); g.globalAlpha = o.a; pinta(e + 3, '#0b1316'); pinta(e, o.cor); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; pinta(e - 2 * l, '#000');
  g.globalCompositeOperation = 'destination-over'; g.globalAlpha = o.a * (o.cheia ? 0.36 : 0.1); pinta(e - 1, o.cor); g.restore();
}
const MAOS_COR = { osso: '#f1e9db', ativa: '#52c6d6' };
function maosAnel(g, x, y, r, f) { g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = 'rgba(11,19,22,.6)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineWidth = 3; g.strokeStyle = MAOS_COR.osso; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); if (f > 0) { g.lineWidth = 7; g.strokeStyle = MAOS_COR.ativa; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.min(1, f) * Math.PI * 2); g.stroke(); } }
function maosDesenha(dt) {
  const w = stageEl.clientWidth, h = stageEl.clientHeight, pr = 1, g = maosG, H = MAOS.motor.maos.filter(m => m.ativa && m.pts);
  if (maosTinta.width !== Math.round(w * pr) || maosTinta.height !== Math.round(h * pr)) { maosTinta.width = Math.round(w * pr); maosTinta.height = Math.round(h * pr); }
  if (!H.length && MAOS.limpo) return; MAOS.limpo = !H.length; g.setTransform(pr, 0, 0, pr, 0, 0); g.clearRect(0, 0, w, h);
  const f = 1 - Math.exp(-dt / 0.03), seg = [], some = performance.now() / 1000;
  H.forEach(m => {
    if (!m.mola) { m.mola = maosMola(2, 22); m.tela = null; } if (m.lido !== m.visto) { if (m.lido && m.visto - m.lido > 0.2) m.mola.vivo = false; m.lido = m.visto; m.mola.le(m.p, m.visto); } m.mola.passo(Math.min(0.1, dt), performance.now() / 1000);
    if (!m.tela) m.tela = m.pts.map(q => [q[0] - m.p[0], q[1] - m.p[1]]); else m.tela.forEach((q, i) => { q[0] += (m.pts[i][0] - m.p[0] - q[0]) * f; q[1] += (m.pts[i][1] - m.p[1] - q[1]) * f; });
    const P = m.tela.map(q => maosPx([q[0] + m.mola.x[0], q[1] + m.mola.x[1]])), S = m.S * maosK(), pega = m.pose === 'segura', a = (MAOS.simula ? 1 : Math.max(0.15, 1 - Math.max(0, MAOS.motor.t - m.visto) * 3)) * (m.pose === 'nada' ? 0.5 : 0.95);
    maosTraco(g, P, S, { a, cor: pega ? MAOS_COR.ativa : MAOS_COR.osso, cheia: pega }); if (pega) seg.push([...maosPx(m.mola.x), S]);
  });
  if (seg.length === 2) { g.setLineDash([2, 12]); g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = MAOS_COR.ativa; g.beginPath(); g.moveTo(seg[0][0], seg[0][1]); g.lineTo(seg[1][0], seg[1][1]); g.stroke(); g.setLineDash([]); }
  if (seg.length === 1 && MAOS.s && /^[xy]$/.test(MAOS.s.eixo || '')) {   // o eixo em que o giro está travado
    const [x, y, S] = seg[0], v = MAOS.s.eixo === 'y', a = S * 1.15, b = a + 34, p = 9; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = MAOS_COR.ativa; g.beginPath();
    [-1, 1].forEach(k => { const P = (u, w) => v ? [x + w, y + u * k] : [x + u * k, y + w]; g.moveTo(...P(a, 0)); g.lineTo(...P(b, 0)); g.moveTo(...P(b - p, -p)); g.lineTo(...P(b, 0)); g.lineTo(...P(b - p, p)); }); g.stroke();
  }
  const A = MAOS.alvo; if (A && !A.trava) maosAnel(g, A.x, A.y, 20, A.f);
  const s = MAOS.s;
  if (s && s.trilho !== null && state.bol.on && state.bol.foco) {   // trilho dos 12 cortes, ao lado da mão aberta
    const m = H.find(q => q.pose === 'aberta'); if (m) { const c = maosPx(m.p), x = Math.max(24, Math.min(w - 24, c[0] + m.S * maosK() * (c[0] < w / 2 ? -1.25 : 1.25))), n = state.bol.n, passo = 17, y0 = Math.max(90, Math.min(h - 40 - 11 * passo, c[1] - 5.5 * passo)); for (let i = 1; i <= 12; i++) { g.beginPath(); g.lineCap = 'round'; g.lineWidth = i === n ? 8 : 4; g.strokeStyle = i === n ? MAOS_COR.ativa : 'rgba(241,233,219,.7)'; const l = i === n ? 17 : 9; g.moveTo(x - l, y0 + (i - 1) * passo); g.lineTo(x + l, y0 + (i - 1) * passo); g.stroke(); } }
  }
}
// os gestos da entrada, animados com a mesma mão que aparece depois
function maosDemos() {
  if (!MAOS.on || maosQ('.maos-porta').hidden) return; const parado = matchMedia('(prefers-reduced-motion: reduce)').matches, t = parado ? 0.8 : performance.now() / 1000;
  maosEl.querySelectorAll('[data-g]').forEach(cv => {
    const g = cv.getContext('2d'), i = +cv.dataset.g, o = Math.sin(t * 1.9), S = 108; g.clearRect(0, 0, 300, 300);
    const mao = (pose, x, y, e, r, T) => { const b = maosBoneco(pose, { x, y, S: T || S, esq: e, rol: r || 0 }); maosTraco(g, b.lm, T || S, { a: 1, cor: pose === 'segura' ? MAOS_COR.ativa : MAOS_COR.osso, cheia: pose === 'segura' }); return b; };
    if (i === 0) mao('segura', 150 + o * 60, 190 - Math.cos(t * 1.9) * 12);
    else if (i === 1) { const d = 74 + o * 22; mao('segura', 150 - d, 175, true, 0, 78); mao('segura', 150 + d, 175, false, 0, 78); }
    else if (i === 2) { const b = mao('aponta', 150, 206), f = parado ? 0.7 : (t * 0.55) % 1.35; maosAnel(g, b.lm[8][0], b.lm[8][1], 24, f); }
    else mao('aberta', 150, 172 + o * 26);
  });
  if (!parado) requestAnimationFrame(maosDemos);
}
if (/debug/.test(location.hash)) window.maosDebug = { MAOS, maosLeve, maosRecebe, maosBoneco, maosAbrir, maosSair, simula() { MAOS.on || maosAbrir(); maosQ('.maos-porta').hidden = true; maosEl.classList.add('viva'); MAOS.simula = MAOS.viva = true; MAOS.lat = []; MAOS.luz = 1; maosPendZera(); }, gira: maosGira, encaixa: maosEncaixa, treino: maosTreino, px: maosPx, desenha: maosDesenha };
