/* ===== LEITOR DE MÃOS DO MÍMIR (roda fora da página, para o 3D não travar) =====
   Copiado para a raiz por scripts/embutir_glb.mjs a partir de src/maos-leitor.js. Usa o MediaPipe Hand Landmarker (Apache 2.0),
   servido de vendor/maos/: 21 pontos por mão, com o modelo de pontos leve (metade do tempo do completo, 3% de diferença).
   A imagem da câmera chega aqui, vira pontos e é descartada; nada sai do aparelho.
   Versão 0.10.18 de propósito: as versões 1.x da biblioteca mandam métricas de uso para o Google.
   Três papéis: 'leitor' lê todo quadro; 'sonda' é um segundo processo que, com uma mão só na imagem, procura a outra algumas vezes
   por segundo. Essa busca custa três vezes a leitura e, feita no próprio leitor, dava um soluço no movimento. */
let mod = null, um = null, dois = null, modelo = null, wasm = null, base = '', carga = '', papel = 'leitor';
let sonda = null, sondaLivre = false, sondaT = 0, nMaos = 0, caiuT = 0, luzT = 0, luz = 1, tUlt = 0, fluxo = null;
const PESO = 13913684;   // vision_wasm_internal.wasm + hand_landmarker_leve.task
let lidos = 0;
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
  const b = await faz(2, delegado), a = papel === 'leitor' ? await faz(1, delegado) : null;
  [um, dois].forEach(d => { if (d) try { d.close(); } catch (e) {} }); um = a; dois = b; nMaos = 0; return delegado;
}
const texto = s => URL.createObjectURL(new Blob([s], { type: 'text/javascript' }));
async function iniciar(q) {
  const P = q.pecas; papel = q.papel || 'leitor'; base = q.base; carga = P ? texto(P.carga) : base + 'vision_wasm_internal.js';
  self.exports = {}; importScripts(P ? texto(P.bundle) : base + 'vision_bundle.js'); mod = self.exports;
  const [m, w] = P ? [new Uint8Array(P.modelo), P.wasm] : await Promise.all([baixar('hand_landmarker_leve.task'), baixar('vision_wasm_internal.wasm')]);
  modelo = m; wasm = URL.createObjectURL(new Blob([w], { type: 'application/wasm' }));
  if (papel === 'sonda') { await criar('CPU'); postMessage({ tipo: 'livre' }); return; }
  postMessage({ tipo: 'preparando' });
  let d; try { d = await criar(q.delegado); } catch (e) { d = await criar(q.delegado === 'GPU' ? 'CPU' : 'GPU'); }
  postMessage({ tipo: 'pronto', delegado: d });
  try {   // a sonda usa os mesmos arquivos, já baixados
    const s = new Worker(self.location.href);
    s.onmessage = ev => { sondaLivre = true; if (ev.data.n === 2 && nMaos === 1) { nMaos = 2; caiuT = performance.now(); } };
    s.onerror = () => { sonda = null; }; sonda = s;
    const peca = P || { bundle: await (await fetch(base + 'vision_bundle.js')).text(), carga: await (await fetch(base + 'vision_wasm_internal.js')).text() };
    s.postMessage({ tipo: 'iniciar', papel: 'sonda', base, pecas: { bundle: peca.bundle, carga: peca.carga, wasm: w.buffer || w, modelo: m.buffer.slice(m.byteOffset, m.byteOffset + m.byteLength) } });
  } catch (e) { sonda = null; }
}
function ler(img, t) {
  const p = performance.now();
  if (nMaos === 1 && um) {
    if (p - sondaT > (sonda ? 300 : 900)) {
      sondaT = p;
      if (!sonda) { const r = dois.detectForVideo(img, t); if (r.landmarks.length > 1) nMaos = 2; if (r.landmarks.length) return r; }
      else if (sondaLivre) { sondaLivre = false; const manda = c => sonda && sonda.postMessage({ tipo: 'procura', img: c, t }, [c]); if (img.clone) manda(img.clone()); else createImageBitmap(img).then(manda, () => { sondaLivre = true; }); }
    }
    const r = um.detectForVideo(img, t); if (r.landmarks.length) return r;
  }
  const r = dois.detectForVideo(img, t), n = r.landmarks.length;
  if (n === 2 || n < 1) { nMaos = n; caiuT = p; } else if (nMaos !== 2 || p - caiuT > 350) nMaos = 1;   // uma das duas sumiu: espera um pouco antes de deixar de procurá-la
  return r;
}
let telinha = null;
function claridade(img) { try { if (!telinha) telinha = new OffscreenCanvas(16, 9).getContext('2d', { willReadFrequently: true }); telinha.drawImage(img, 0, 0, 16, 9); const d = telinha.getImageData(0, 0, 16, 9).data; let l = 0; for (let i = 0; i < d.length; i += 4) l += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; luz = l / 144 / 255; } catch (e) { luz = 1; } }
function quadro(img, t, asp) {   // t: instante da imagem, em ms desde 1970
  const t0 = performance.now(); let r = null; tUlt = Math.max(tUlt + 1, t);   // o leitor exige tempo sempre crescente
  try { if (t0 - luzT > 2000) { luzT = t0; claridade(img); } if (dois) r = ler(img, tUlt); } finally { img.close(); }
  const L = r && r.landmarks || [], hd = r && (r.handedness || r.handednesses) || [];
  postMessage({ tipo: 'maos', t, asp, luz, ms: performance.now() - t0, maos: L.map((lm, i) => ({ lm: lm.map(p => [p.x, p.y]), wl: r.worldLandmarks[i].map(p => [p.x, p.y, p.z]), lado: hd[i] && hd[i][0] ? hd[i][0].categoryName : '', nota: hd[i] && hd[i][0] ? hd[i][0].score : 1 })) });
}
async function seguir(leitura) {   // a câmera entrega os quadros direto aqui, sem passar pela página
  const vez = fluxo = {}, le = leitura.getReader(); let erros = 0, desl = Infinity;
  for (;;) {
    const { done, value } = await le.read(); if (done) break; if (vez !== fluxo) { if (value) value.close(); le.cancel().catch(() => {}); break; }
    // a hora certa é a da câmera, não a de chegada (dois quadros podem chegar colados): acerta os dois relógios pela menor espera vista
    const cap = value.timestamp / 1000, d = agora() - cap; if (d < desl || d > desl + 1500) desl = d; else desl += 0.01;
    try { const asp = value.displayWidth / value.displayHeight, img = await createImageBitmap(value); value.close(); quadro(img, cap + desl, asp); erros = 0; } catch (e) { if (++erros > 20) { postMessage({ tipo: 'semfluxo' }); le.cancel().catch(() => {}); break; } }
    if (troca) { const d = troca; troca = null; await trocar(d); }
    await new Promise(r => setTimeout(r, 0));   // deixa entrar as mensagens da página
  }
}
let troca = null;
async function trocar(d) { try { await criar(d); } catch (e) { d = d === 'CPU' ? 'GPU' : 'CPU'; } postMessage({ tipo: 'trocado', delegado: d }); }
onmessage = async ev => {
  const q = ev.data;
  try {
    if (q.tipo === 'iniciar') await iniciar(q);
    else if (q.tipo === 'procura') { let n = 0; try { n = dois.detectForVideo(q.img, tUlt = Math.max(tUlt + 1, q.t)).landmarks.length; } finally { q.img.close(); } postMessage({ tipo: 'livre', n }); }
    else if (q.tipo === 'fluxo') seguir(q.leitura);
    else if (q.tipo === 'parar') fluxo = null;
    else if (q.tipo === 'trocar') { if (fluxo) troca = q.delegado; else await trocar(q.delegado); }
    else if (q.tipo === 'quadro') quadro(q.img, q.t, q.asp);
  } catch (e) { postMessage({ tipo: q.tipo === 'quadro' ? 'falhou' : q.tipo === 'procura' ? 'livre' : 'erro', msg: String(e && e.message || e) }); }
};
