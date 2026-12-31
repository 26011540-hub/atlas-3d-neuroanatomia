/* ===== RASTREADOR DE MÃOS DO MÍMIR (roda fora da página, para o 3D não travar) =====
   Gerado na raiz por scripts/embutir_glb.mjs a partir de src/maos-worker.js. Usa o MediaPipe Hand Landmarker (Apache 2.0),
   servido de vendor/maos/: 21 pontos por mão. A imagem da câmera chega aqui, vira pontos e é descartada; nada sai do aparelho.
   Versão 0.10.18 de propósito: as versões 1.x da biblioteca mandam métricas de uso para o Google. */
let mod = null, um = null, dois = null, sonda = 0, ultN = 0, modelo = null, wasm = null, base = '', carga = '';
const PESO = 17321229;   // vision_wasm_internal.wasm + hand_landmarker.task
let lidos = 0;
async function baixar(arq) {
  const r = await fetch(base + arq); if (!r.ok) throw new Error('HTTP ' + r.status + ' em ' + arq);
  if (!r.body) return new Uint8Array(await r.arrayBuffer());
  const le = r.body.getReader(), partes = []; let n = 0;
  for (;;) { const { done, value } = await le.read(); if (done) break; partes.push(value); n += value.length; lidos += value.length; postMessage({ tipo: 'baixando', f: Math.min(1, lidos / PESO) }); }
  const u = new Uint8Array(n); let o = 0; partes.forEach(p => { u.set(p, o); o += p.length; }); return u;
}
async function criar(delegado) {
  const faz = n => mod.HandLandmarker.createFromOptions({ wasmLoaderPath: carga, wasmBinaryPath: wasm }, {
    baseOptions: { modelAssetBuffer: modelo.slice(), delegate: delegado }, runningMode: 'VIDEO', numHands: n,
    minHandDetectionConfidence: 0.55, minHandPresenceConfidence: 0.55, minTrackingConfidence: 0.55 });
  const b = await faz(2), a = await faz(1);
  [um, dois].forEach(d => { if (d) try { d.close(); } catch (e) {} }); um = a; dois = b; ultN = 0; return delegado;
}
/* Com uma mão só na imagem, o leitor de duas mãos procura a segunda em todo quadro, e essa busca custa mais que ler a mão.
   Por isso há dois leitores: o de uma mão segue a que já foi achada (metade do tempo) e o de duas confere de vez em quando se chegou outra. */
function ler(img, t) {
  const agora = performance.now(); let r;
  if (ultN === 1 && agora - sonda < 450) { r = um.detectForVideo(img, t); if (!r.landmarks.length) sonda = 0; else return r; }
  r = dois.detectForVideo(img, t); sonda = performance.now(); ultN = r.landmarks.length; return r;
}
async function iniciar(b, pecas, delegado) {
  const texto = s => URL.createObjectURL(new Blob([s], { type: 'text/javascript' }));
  base = b; carga = pecas ? texto(pecas.carga) : base + 'vision_wasm_internal.js'; self.exports = {}; importScripts(pecas ? texto(pecas.bundle) : base + 'vision_bundle.js'); mod = self.exports;
  const [m, w] = pecas ? [new Uint8Array(pecas.modelo), pecas.wasm] : await Promise.all([baixar('hand_landmarker.task'), baixar('vision_wasm_internal.wasm')]);
  modelo = m; wasm = URL.createObjectURL(new Blob([w], { type: 'application/wasm' })); postMessage({ tipo: 'preparando' });
  let d; try { d = await criar(delegado); } catch (e) { d = await criar(delegado === 'GPU' ? 'CPU' : 'GPU'); }
  postMessage({ tipo: 'pronto', delegado: d });
}
let tUlt = 0;
onmessage = async ev => {
  const q = ev.data;
  try {
    if (q.tipo === 'iniciar') await iniciar(q.base, q.pecas, q.delegado);
    else if (q.tipo === 'trocar') { let d = q.delegado; try { await criar(d); } catch (e) { d = q.delegado === 'CPU' ? 'GPU' : 'CPU'; } postMessage({ tipo: 'trocado', delegado: d }); }
    else if (q.tipo === 'quadro') {
      const t0 = performance.now(); tUlt = Math.max(tUlt + 1, q.t); let r = null;   // o rastreador exige tempo sempre crescente
      try { if (dois) r = ler(q.img, tUlt); } finally { q.img.close(); }
      const L = r && r.landmarks || [], hd = r && (r.handedness || r.handednesses) || [];
      postMessage({ tipo: 'maos', t: q.t, asp: q.asp, ms: performance.now() - t0, maos: L.map((lm, i) => ({ lm: lm.map(p => [p.x, p.y]), wl: r.worldLandmarks[i].map(p => [p.x, p.y, p.z]), lado: hd[i] && hd[i][0] ? hd[i][0].categoryName : '', nota: hd[i] && hd[i][0] ? hd[i][0].score : 1 })) });
    }
  } catch (e) { postMessage({ tipo: q.tipo === 'quadro' ? 'falhou' : 'erro', msg: String(e && e.message || e) }); }
};
