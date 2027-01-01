/* ===== SOMBRA DAS PEÇAS, CALCULADA NO BLENDER =====
   Tronco, cápsulas, oliva, formação reticular, corpo trapezoide e hipotálamo: um tom por vértice (0 = aberto), gravado por
   scripts/process/oclusao_pecas.py. O córtex e o cerebelo já têm o seu (oclusao_blender.py). Vai num atributo próprio, e não na cor
   do vértice, porque os Cortes tratam de outro jeito as peças com cor por vértice. A peça é reconhecida pelo número de vértices
   e pelo centro da caixa: se a malha mudar, ela só fica sem a sombra. */
const SOMBRA = { idx: null, bin: null, feito: new WeakMap(), fila: 0 };
function sombraMaterial(s) {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float sombra; varying float vSombra;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSombra = sombra;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSombra;')
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n{ float ab = 1.0 - vSombra; reflectedLight.indirectDiffuse *= ab; reflectedLight.directDiffuse *= mix( 1.0, ab, 0.8 ); reflectedLight.directSpecular *= ab; reflectedLight.indirectSpecular *= ab; }');
}
function sombraDe(pos) {   // o mesmo conjunto de vértices serve a várias peças (as partes do tronco)
  if (SOMBRA.feito.has(pos.array)) return SOMBRA.feito.get(pos.array);
  let at = null; const cand = SOMBRA.idx.filter(q => q[1] === pos.count);
  if (cand.length) {
    const c = new THREE.Box3().setFromBufferAttribute(pos).getCenter(new THREE.Vector3()), q = cand.find(q => Math.abs(q[2] - c.x) + Math.abs(q[3] - c.y) + Math.abs(q[4] - c.z) < 0.05);
    if (q) at = new THREE.BufferAttribute(SOMBRA.bin.subarray(q[5], q[5] + q[1]), 1, true);
  }
  SOMBRA.feito.set(pos.array, at); return at;
}
function sombraAplica() {
  SOMBRA.fila = 0; if (!SOMBRA.idx) return; let n = 0;
  ALLMESH.forEach(m => {
    const g = m.geometry, mt = m.material, u = m.userData; if (u.sombraOk) return; u.sombraOk = true;
    if (!g || !g.attributes.position || !mt || !mt.isMeshStandardMaterial || u.cortex || u.sulcoSup || Object.prototype.hasOwnProperty.call(mt, 'onBeforeCompile')) return;
    const at = sombraDe(g.attributes.position); if (!at) return;
    g.setAttribute('sombra', at); mt.onBeforeCompile = sombraMaterial; mt.needsUpdate = true; n++;
  });
  if (n) marca();
}
const sombraAgenda = () => { if (!SOMBRA.fila) SOMBRA.fila = setTimeout(sombraAplica, 60); };
const _regSombra = register; register = function (id, mesh, side, grp) { _regSombra(id, mesh, side, grp); sombraAgenda(); };
Promise.all([fetch('models/sombra_pecas.json').then(r => r.ok ? r.json() : null), fetch('models/sombra_pecas.bin').then(r => r.ok ? r.arrayBuffer() : null)])
  .then(([i, b]) => { if (!i || !b) return; SOMBRA.idx = i; SOMBRA.bin = new Uint8Array(b); sombraAgenda(); }).catch(() => {});
