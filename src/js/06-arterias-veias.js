/* ===== ARTÉRIAS =====
   Uma árvore só, desenhada para este cérebro (dados em 01-arterias-dados.js): troncos da base por fora das estruturas,
   ramos da cerebral média saindo pelo sulco lateral, ramos corticais encostados na superfície e seguindo os sulcos.
   Trajetos e nomes: Machado, cap. 18; carótida em quatro partes: Prometheus, p. 246. */
const ART_FINO = new THREE.Color('#f58a78'), ART_GROSSO = new THREE.Color('#b3161c');
const VEIA_FINA = new THREE.Color('#8fb4f5'), VEIA_GROSSA = new THREE.Color('#2b52b0');
const artCor = (r, v) => (v ? VEIA_FINA : ART_FINO).clone().lerp(v ? VEIA_GROSSA : ART_GROSSO, Math.pow(clamp01((r - 0.014) / 0.13), 0.6));   // quanto mais grossa, mais escura
// tubo de calibre variável e pontas fechadas; os ramos de um item viram uma malha só
function artGeo(ramos, veia) {
  const pos = [], nor = [], cor = [], idx = [], T = new THREE.Vector3(), U = new THREE.Vector3(), W = new THREE.Vector3(), P = [], V = (x, y, z) => new THREE.Vector3(x, y, z);
  ramos.forEach(q => {
    P.length = 0; const R = []; for (let i = 0; i < q.length; i += 4) { P.push(V(q[i] / 200, q[i + 1] / 200, q[i + 2] / 200)); R.push(q[i + 3] / 2000); }
    const n = P.length, rm = Math.max(...R), lados = rm < 0.03 ? 5 : (rm < 0.07 ? 7 : (rm < 0.12 ? 10 : 14)), b0 = pos.length / 3;
    const anel = (p, r, t, k) => { const c = artCor(Math.max(r, R[Math.min(k, n - 1)]), veia); for (let j = 0; j < lados; j++) { const a = j / lados * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a), nx = x * U.x + y * W.x, ny = x * U.y + y * W.y, nz = x * U.z + y * W.z; pos.push(p.x + r * nx, p.y + r * ny, p.z + r * nz); nor.push(nx + t * T.x, ny + t * T.y, nz + t * T.z); cor.push(c.r, c.g, c.b); } };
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
  const [id, l] = k.split('|'), g = artGeo(ART_MIMIR[k], META[id].grp === 'ven');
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

/* ===== VEIAS E SEIOS ===== */
const SSS0 = 12, SSS1 = 197;
const TORC = CONT.pt(SSS1, 0.1);
const sssEm = z => { let b = null; for (let a = 30; a <= 150; a += 2) { const p = CONT.pt(a, 0.1); if (!b || Math.abs(p[2] - z) < Math.abs(b[2] - z)) b = p; } return b; };
const ST = [[0, 0, 0], [1.8, -0.1, 0.35], [3.6, -0.45, 1.4], [4.9, -0.9, 3.0], [5.5, -1.35, 4.6]].map(d => desl(TORC, d[0], d[1], d[2]));   // seio transverso (lado esquerdo)
const SIG0 = ST[ST.length - 1];
tube('sss', lin(SSS0, SSS1, 48).map(a => CONT.pt(a, 0.1)), 0.2, 0.2, { mid: true, seg: 140, rad: 8 });
tube('sinf', [[0, 1.95, 4.35], [0, 2.9, 2.6], [0, 3.15, 0.7], [0, 2.95, -1.0], [0, 2.4, -2.3], [0, 1.5, -3.0], [0, 0.85, -3.2]], 0.08, 0.1, { mid: true });
tube('galeno', [[0, 0.55, -1.95], [0, 0.4, -2.6], [0, 0.8, -3.2]], 0.2, 0.16, { mid: true });
// seio reto: acompanha a margem inferomedial dos lobos occipitais (inserção da foice na tenda)
const tenda = z => Math.min(ENV[1].inf(0.5, z), ENV[-1].inf(0.5, z)) - 0.12;
tube('sreto', [[0, 0.8, -3.2], [0, Math.min(0.3, tenda(-4.6)), -4.6], [0, tenda(-6.4), -6.4], TORC], 0.15, 0.18, { mid: true });
ell('torcula', TORC, [0.3, 0.3, 0.3], null, { mid: true });
tube('stransv', ST, 0.2, 0.2);
tube('socc', [TORC, desl(TORC, 0, -1.2, 0.55), desl(TORC, 0, -2.3, 1.6)], 0.08, 0.06, { mid: true, seg: 24, rad: 7 });
tube('sinterc', [[-0.75, -2.2, 1.65], [0, -2.25, 1.8], [0.75, -2.2, 1.65]], 0.08, 0.08, { mid: true, seg: 16, rad: 7 });
tube('sinterc', [[-0.75, -2.2, 0.95], [0, -2.25, 0.88], [0.75, -2.2, 0.95]], 0.08, 0.08, { mid: true, seg: 16, rad: 7 });
tube('ssigm', [SIG0, [5.3, SIG0[1] - 1.3, SIG0[2] + 0.6], [4.4, -4.9, -2.9], [3.4, -5.7, -2.5]], 0.2, 0.22);
tube('jugular', [[3.4, -5.7, -2.5], [3.2, -6.7, -2.2], [3.0, -8.2, -1.9]], 0.3, 0.3);
ell('scav', [1.0, -2.2, 1.3], [0.45, 0.4, 0.9], null);
ITEMS.scav.meshes.forEach(m => { m.userData.op0 = 0.4; });   // translúcido: deixa ver o sifão carótico dentro do seio
tube('spsup', sx => [[sx * 1.3, -2.35, 0.5]].concat(infP(sx, [[2.6, -0.9], [3.9, -2.3]], 0.25), [esp(sx, mix(SIG0, [5.3, SIG0[1] - 1.3, SIG0[2] + 0.6], 0.3))]), 0.09, 0.09);
tube('spinf', [[1.1, -2.6, 0.4], [1.9, -4.2, -1.2], [3.3, -5.6, -2.45]], 0.09, 0.09);
tube('vint', [[0.25, 1.0, 0.95], [0.22, 1.25, -0.3], [0.2, 1.1, -1.3], [0.1, 0.65, -1.9]], 0.07, 0.08);
tube('basal', [[1.3, -1.25, 1.2], [1.9, -1.2, 0.0], [2.1, -0.9, -1.3], [1.6, -0.2, -2.2], [0.6, 0.4, -2.3], [0.1, 0.5, -2.15]], 0.07, 0.09, { seg: 50 });
// veias superficiais (silv, trolard, labbe, vsup, vinf): na árvore de 01-arterias-dados.js

