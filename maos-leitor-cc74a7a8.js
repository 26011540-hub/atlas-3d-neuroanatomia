/* ===== LEITOR DE MÃOS DO MÍMIR (roda fora da página, para o 3D não travar) =====
   Copiado para a raiz por scripts/embutir_glb.mjs, com a impressão digital no nome. Usa o MediaPipe Hand Landmarker (Apache 2.0),
   servido de vendor/maos/: 21 pontos por mão, com o modelo de pontos leve (metade do tempo do completo, 3% de diferença).
   A imagem da câmera chega aqui, vira pontos e é descartada; nada sai do aparelho.
   Versão 0.10.18 de propósito: as versões 1.x da biblioteca mandam métricas de uso para o Google.
   O mesmo arquivo faz dois papéis, cada um em seu processo:
     'leitor': transforma quadros em pontos. A página abre um ou dois, que se revezam quando um só não acompanha a câmera, e mais um
               ('procura') que só confere, de vez em quando, se há uma segunda mão. Essa busca custa o triplo da leitura.
     'camera': recebe os quadros direto da câmera e entrega cada um a um leitor livre, sem passar pela página. */
let mod = null, um = null, dois = null, modelo = null, wasm = null, base = '', carga = '', so2 = false;
let luzT = 0, luz = 1, tUlt = 0, lidos = 0; const PESO = 13913684;   // vision_wasm_internal.wasm + hand_landmarker_leve.task
const agora = () => performance.timeOrigin + performance.now();
async function baixar(arq) {
  const r = await fetch(base + arq); if (!r.ok) throw new Error('HTTP ' + r.status + ' em ' + arq);
  if (!r.body) return new Uint8Array(await r.arrayBuffer());
  const le = r.body.getReader(), partes = []; let n = 0;
  for (;;) { const { done, value } = await le.read(); if (done) break; partes.push(value); n += value.length; lidos += value.length; postMessage({ tipo: 'baixando', f: Math.min(1, lidos / PESO) }); }
  const u = new Uint8Array(n); let o = 0; partes.forEach(p => { u.set(p, o); o += p.length; }); return u;
}
const faz = (n, delegado) => mod.HandLandmarker.createFromOptions({ wasmLoaderPath: carga, wasmBinaryPath: wasm }, {
  baseOptions: { modelAssetBuffer: modelo.slice(), delegate: delegado }, runningMode: 'VIDEO', numHands: n,
  minHandDetectionConfidence: 0.55, minHandPresenceConfidence: 0.55, minTrackingConfidence: 0.55 });
async function criar(delegado) {
  const b = await faz(2, delegado), a = so2 ? null : await faz(1, delegado);
  [um, dois].forEach(d => { if (d) try { d.close(); } catch (e) {} }); um = a; dois = b; return delegado;
}
const texto = s => URL.createObjectURL(new Blob([s], { type: 'text/javascript' }));
async function iniciar(q) {
  const P = q.pecas || {}; base = q.base; so2 = !!q.so2; carga = P.carga ? texto(P.carga) : base + 'vision_wasm_internal.js';
  self.exports = {}; importScripts(P.bundle ? texto(P.bundle) : base + 'vision_bundle.js'); mod = self.exports;
  const [m, w] = P.modelo ? [new Uint8Array(P.modelo), new Uint8Array(P.wasm)] : await Promise.all([baixar('hand_landmarker_leve.task'), baixar('vision_wasm_internal.wasm')]);
  modelo = m; wasm = URL.createObjectURL(new Blob([w], { type: 'application/wasm' })); postMessage({ tipo: 'preparando' });
  let d; try { d = await criar(q.delegado); } catch (e) { d = await criar(q.delegado === 'GPU' ? 'CPU' : 'GPU'); }
  // os outros leitores aproveitam os arquivos já baixados
  postMessage({ tipo: 'pronto', delegado: d, pecas: q.reparte ? Object.assign({}, P, { modelo: m.buffer.slice(m.byteOffset, m.byteOffset + m.byteLength), wasm: w.buffer.slice(w.byteOffset, w.byteOffset + w.byteLength) }) : null });
}
let telinha = null;
function claridade(img) { try { if (!telinha) telinha = new OffscreenCanvas(16, 9).getContext('2d', { willReadFrequently: true }); telinha.drawImage(img, 0, 0, 16, 9); const d = telinha.getImageData(0, 0, 16, 9).data; let l = 0; for (let i = 0; i < d.length; i += 4) l += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; luz = l / 144 / 255; } catch (e) { luz = 1; } }
function quadro(q) {   // q.t: instante da imagem, em ms desde 1970; q.n: quantas mãos procurar
  const t0 = performance.now(); let r = null; tUlt = Math.max(tUlt + 1, q.t);   // o leitor exige tempo sempre crescente
  try { if (t0 - luzT > 2000) { luzT = t0; claridade(q.img); } if (dois) { if (q.n === 1 && um) r = um.detectForVideo(q.img, tUlt); if (!r || !r.landmarks.length) r = dois.detectForVideo(q.img, tUlt); } } finally { q.img.close(); }
  const L = r && r.landmarks || [], hd = r && (r.handedness || r.handednesses) || [];
  postMessage({ tipo: 'maos', t: q.t, n: q.n, asp: q.asp, cam: q.cam, luz, ms: performance.now() - t0, maos: L.map((lm, i) => ({ lm: lm.map(p => [p.x, p.y]), wl: r.worldLandmarks[i].map(p => [p.x, p.y, p.z]), lado: hd[i] && hd[i][0] ? hd[i][0].categoryName : '', nota: hd[i] && hd[i][0] ? hd[i][0].score : 1 })) });
}
/* ---- papel 'camera': fila de um lugar só. Quadro novo vai para quem estiver livre; se ninguém estiver, espera e toma o lugar do anterior */
let portas = [], vaga = null, nMaos = 2, vez = null, camT = 0, passos = [], camReal = 0, procura = null, procuraT = 0;
function entrega() {
  if (!vaga) return; const p = portas.find(x => x.livre); if (!p) return; const q = vaga; vaga = null; p.livre = false;
  if (nMaos === 1 && procura && procura.livre && performance.now() - procuraT > 300) { procuraT = performance.now(); procura.livre = false; createImageBitmap(q.img).then(c => procura.porta.postMessage({ tipo: 'quadro', img: c, t: q.t, asp: q.asp, n: 2 }, [c]), () => { procura.livre = true; }); }
  q.n = nMaos; q.cam = camReal; p.porta.postMessage(q, [q.img]);
}
// quadros que a câmera entrega de verdade por segundo (com pouca luz ela promete 30 e manda 15)
function ritmo(cap) { if (camT) { passos.push(cap - camT); if (passos.length > 40) passos.shift(); if (passos.length > 9) camReal = Math.round(1000 / passos.slice().sort((a, b) => a - b)[passos.length >> 1]); } camT = cap; }
async function seguir(leitura) {
  const minha = vez = {}, le = leitura.getReader(); let erros = 0, desl = Infinity; passos = []; camT = 0;
  for (;;) {
    const { done, value } = await le.read(); if (done) break; if (minha !== vez) { if (value) value.close(); le.cancel().catch(() => {}); break; }
    // a hora certa é a da câmera, não a de chegada (dois quadros podem chegar colados): acerta os dois relógios pela menor espera vista
    const cap = value.timestamp / 1000, d = agora() - cap; if (d < desl || d > desl + 1500) desl = d; else desl += 0.01;
    ritmo(cap); try { const asp = value.displayWidth / value.displayHeight, img = await createImageBitmap(value); value.close(); if (vaga) vaga.img.close(); vaga = { tipo: 'quadro', img, t: cap + desl, asp }; entrega(); erros = 0; }
    catch (e) { try { value.close(); } catch (x) {} if (++erros > 20) { postMessage({ tipo: 'semfluxo' }); le.cancel().catch(() => {}); break; } }
  }
}
function ligaPorta(porta, papel) { const p = { porta, livre: true }; porta.onmessage = () => { p.livre = true; if (papel !== 'procura') entrega(); }; if (papel === 'procura') procura = p; else portas.push(p); entrega(); }
let trocando = false;
async function mensagem(q) {
  try {
    if (q.tipo === 'iniciar') await iniciar(q);
    else if (q.tipo === 'quadro') { if (trocando) q.img.close(); else quadro(q); }
    else if (q.tipo === 'trocar') { trocando = true; let d = q.delegado; try { await criar(d); } catch (e) { d = d === 'CPU' ? 'GPU' : 'CPU'; } trocando = false; postMessage({ tipo: 'trocado', delegado: d }); }
    else if (q.tipo === 'fila') { const porta = q.porta; porta.onmessage = async ev => { await mensagem(ev.data); porta.postMessage(1); }; }   // leitor: recebe quadros da câmera por aqui
    else if (q.tipo === 'liga') ligaPorta(q.porta, q.papel);   // câmera: ganhou um leitor
    else if (q.tipo === 'fluxo') seguir(q.leitura);
    else if (q.tipo === 'n') nMaos = q.n;
    else if (q.tipo === 'parar') { vez = null; if (vaga) { vaga.img.close(); vaga = null; } }
  } catch (e) { postMessage({ tipo: q.tipo === 'quadro' ? 'falhou' : 'erro', msg: String(e && e.message || e) }); }
}
onmessage = ev => mensagem(ev.data);
