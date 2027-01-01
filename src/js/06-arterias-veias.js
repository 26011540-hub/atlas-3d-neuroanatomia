/* ===== ARTÉRIAS =====
   Uma árvore só, desenhada para este cérebro (dados em 01-arterias-dados.js): troncos da base por fora das estruturas,
   ramos da cerebral média saindo pelo sulco lateral, ramos corticais encostados na superfície e seguindo os sulcos.
   Trajetos e nomes: Machado, cap. 18; carótida em quatro partes: Prometheus, p. 246. */
const ART_FINO = new THREE.Color('#f58a78'), ART_GROSSO = new THREE.Color('#b3161c');
const VEIA_FINA = new THREE.Color('#8fb4f5'), VEIA_GROSSA = new THREE.Color('#2b52b0');
const artCor = (r, v) => (v ? VEIA_FINA : ART_FINO).clone().lerp(v ? VEIA_GROSSA : ART_GROSSO, Math.pow(clamp01((r - 0.014) / 0.13), 0.6));   // quanto mais grossa, mais escura
// tubo de calibre variável e pontas fechadas; os ramos de um item viram uma malha só
function artGeo(ramos, veia, corDe) {
  const pos = [], nor = [], cor = [], idx = [], T = new THREE.Vector3(), U = new THREE.Vector3(), W = new THREE.Vector3(), P = [], V = (x, y, z) => new THREE.Vector3(x, y, z);
  ramos.forEach(q => {
    P.length = 0; const R = []; for (let i = 0; i < q.length; i += 4) { P.push(V(q[i] / 200, q[i + 1] / 200, q[i + 2] / 200)); R.push(q[i + 3] / 2000); }
    const n = P.length, rm = Math.max(...R), lados = rm < 0.03 ? 5 : (rm < 0.07 ? 7 : (rm < 0.12 ? 10 : 14)), b0 = pos.length / 3;
    const anel = (p, r, t, k) => { const q0 = Math.max(r, R[Math.min(k, n - 1)]), c = corDe ? corDe(q0) : artCor(q0, veia); for (let j = 0; j < lados; j++) { const a = j / lados * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a), nx = x * U.x + y * W.x, ny = x * U.y + y * W.y, nz = x * U.z + y * W.z; pos.push(p.x + r * nx, p.y + r * ny, p.z + r * nz); nor.push(nx + t * T.x, ny + t * T.y, nz + t * T.z); const f = corDe && lados > 6 && j % 2 ? 0.84 : 1; cor.push(c.r * f, c.g * f, c.b * f); } };   // nervo: fascículos
    for (let i = 0; i < n; i++) {
      T.subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize();
      if (!i) U.set(Math.abs(T.y) < 0.9 ? 0 : 1, Math.abs(T.y) < 0.9 ? 1 : 0, 0);
      U.addScaledVector(T, -U.dot(T)).normalize(); W.crossVectors(T, U);
      if (!i) { anel(P[0], R[0] * 0.02, -3, 0); anel(V().copy(P[0]).addScaledVector(T, R[0] * 0.1), R[0] * 0.7, -1, 0); }
      anel(i ? P[i] : V().copy(P[0]).addScaledVector(T, R[0] * 0.35), R[i], 0, i);
      if (i === n - 1) { anel(V().copy(P[i]).addScaledVector(T, R[i] * 0.7), R[i] * 0.7, 1, i); anel(V().copy(P[i]).addScaledVector(T, R[i]), R[i] * 0.02, 3, i); }
    }
    const an = (pos.length / 3 - b0) / lados;
    for (let i = 0; i < an - 1; i++) for (let j = 0; j < lados; j++) { const a = b0 + i * lados + j, e = b0 + i * lados + (j + 1) % lados; idx.push(a, e, a + lados, e, e + lados, a + lados); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(idx); g.normalizeNormals(); return g;
}
Object.keys(ART_MIMIR).forEach(k => {
  const [id, l] = k.split('|'); if (META[id].grp === 'ven') return; const g = artGeo(ART_MIMIR[k], false);
  (l === '0' ? [0] : [1, -1]).forEach(sx => { const m = new THREE.Mesh(g, stdMat('#ffffff', { vertexColors: true })); if (sx < 0) m.scale.x = -1; m.userData.mimir = true; register(id, m, sx); });
});
[['aci', ['aci_cerv', 'aci_petr', 'aci_cav', 'aci_cer']], ['a_temp', ['a_tempant', 'a_tempmed', 'a_temppost']], ['a_fbm', ['a_polfront']]].forEach(q => q[1].forEach(id => ITEMS[id].meshes.forEach(m => { m.userData.pai = q[0]; itemOf(q[0]).meshes.push(m); })));
// apoios usados também pelas veias e pelas vias
// perfil ventral mediano do tronco (da malha real): a basilar corre sobre o ventre da ponte
const TR = MARCOS.tronco;
const ventral = (i, d) => [0, TR.perfil[i][0] - 0.408 * d, TR.perfil[i][1] + 0.913 * d];
const BAS_T = ventral(TR.iSup, 0.22), BAS_B = ventral(TR.iInf, 0.22);
const ACI_T = [1.2, -1.3, 1.5];       // término da carótida interna, lateral ao quiasma
const esp = (sx, p) => [p[0] * sx, p[1], p[2]];
// ACA
const arcoCaloso = (sx, a0, a1) => arco(bd(sx, 'caudalanteriorcingulate|unknown', 'rostralanteriorcingulate|unknown', 'posteriorcingulate|unknown', 'isthmuscingulate|unknown'), a0, a1, 14).map(p => fora(p, 0.12));
const arcoCingulo = (sx) => arco(bd(sx, 'caudalanteriorcingulate|superiorfrontal', 'rostralanteriorcingulate|superiorfrontal', 'posteriorcingulate|superiorfrontal', 'paracentral|posteriorcingulate'), 5, 130, 15);
// sistema vertebrobasilar
// ACP
const calc = sx => emOrdem(bd(sx, 'cuneus|pericalcarine', 'lingual|pericalcarine'), p => -p[2], 6);

/* ===== VEIAS E SEIOS =====
   Uma rede só (01-veias-dados.js, de scripts/process/veias_mimir.py): corre por fora do córtex, do tronco e do cerebelo, as
   tributárias nascem na linha do vaso que as recebe e o calibre cresce no sentido do sangue. Só o lado esquerdo e a linha
   mediana estão nos dados; o direito é espelho. */
Object.keys(VEIA_MIMIR).forEach(k => {
  const [id, l] = k.split('|'), g = artGeo(VEIA_MIMIR[k], true);
  (l === '0' ? [0] : [1, -1]).forEach(sx => { const m = new THREE.Mesh(g, stdMat('#ffffff', { vertexColors: true, roughness: 0.42 })); if (sx < 0) m.scale.x = -1; m.userData.mimir = true; register(id, m, sx); });
});
// apoios usados pela dura-máter, pelo líquor e pelos nervos: tirados da própria rede
const veiaPts = (k, r) => { const q = VEIA_MIMIR[k][r || 0], o = []; for (let i = 0; i < q.length; i += 4) o.push([q[i] / 200, q[i + 1] / 200, q[i + 2] / 200]); return o; };
const SSS0 = 12, SSS1 = 197, SSSP = veiaPts('sss|0');
const TORC = SSSP[SSSP.length - 1].slice();
blob('torcula', [TORC[0], TORC[1] - 0.02, TORC[2] + 0.04], [0.34, 0.25, 0.22], null, { mid: true, amp: 0.1, seed: 9, color: '#2f58b8', rough: 0.42 });   // confluência dos seios
const sssEm = z => SSSP.filter(p => p[1] > 0).reduce((b, p) => (!b || Math.abs(p[2] - z) < Math.abs(b[2] - z) ? p : b), null).slice();
const ST = (() => { const p = veiaPts('stransv|1'), n = p.length - 1; return [0, 0.22, 0.5, 0.75, 1].map(f => p[Math.round(f * n)].slice()); })();   // seio transverso (lado esquerdo)
const SIG0 = ST[ST.length - 1];
