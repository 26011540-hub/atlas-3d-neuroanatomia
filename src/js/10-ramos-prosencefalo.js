/* ===== RAMOS DOS NERVOS CRANIANOS E GÂNGLIOS (Machado, cap. 10 e 17) ===== */
const GG = (id, p, r) => ell(id, p, r || [0.13, 0.11, 0.15], null);
// trigêmeo: ramos além dos forames
const V1F = desl(ORB, 0.1, -0.05, 0), V2F = [2.3, -2.75, 2.7], V3F = [2.75, -3.7, 0.9];
nv('n_v1ramos', [V1F, [1.65, -1.75, 4.3], [1.45, -1.45, 5.3]], 0.045, { seg: 24, rad: 6 });   // frontal
nv('n_v1ramos', [V1F, [2.3, -1.85, 4.2], [2.65, -1.9, 4.9]], 0.035, { seg: 24, rad: 6 });     // lacrimal
nv('n_v1ramos', [V1F, [1.3, -2.2, 4.2], [0.95, -2.3, 5.0]], 0.035, { seg: 24, rad: 6 });      // nasociliar
nv('n_infraorb', [V2F, [2.3, -2.95, 3.9], [2.2, -3.25, 4.9]], 0.05, { seg: 24, rad: 6 });
nv('n_alvinf', [V3F, [2.95, -4.8, 1.0], [3.05, -5.9, 1.6], [2.9, -6.6, 2.6]], 0.05, { seg: 30, rad: 6 });
nv('n_lingual', [V3F, [2.7, -4.6, 1.3], [2.55, -5.5, 2.0], [2.25, -6.1, 2.9]], 0.05, { seg: 30, rad: 6 });
nv('n_auriculo', [V3F, [3.25, -3.95, 0.4], [3.9, -3.85, -0.35], [4.35, -3.05, -0.55]], 0.04, { seg: 30, rad: 6 });
GG('g_otico', [2.5, -3.55, 0.75]);
GG('g_submand', [2.45, -5.95, 2.4]);
// oculomotor: gânglio ciliar perto do ápice da órbita
GG('g_ciliar', [1.75, -2.35, 3.55], [0.1, 0.09, 0.12]);
nv('nc3', [desl(ORB, -0.05, 0.08, 0), [1.75, -2.3, 3.5]], 0.04, { seg: 10, rad: 6 });
// facial: gânglio geniculado, petroso maior até o gânglio pterigopalatino, corda do tímpano até o lingual, ramos terminais
const GEN = [3.9, -3.75, -1.8], PTG = [2.15, -3.15, 2.35], EST = [4.3, -6.4, -1.3];
GG('g_genic', GEN, [0.12, 0.12, 0.12]);
GG('g_pterig', PTG, [0.14, 0.13, 0.15]);
nv('n_petmaior', [GEN, [3.5, -3.45, -0.9], [2.9, -3.2, 0.4], [2.4, -3.15, 1.6], PTG], 0.035, { seg: 40, rad: 6 });
nv('n_corda', [[4.1, -5.6, -2.4], [3.7, -5.35, -1.0], [3.1, -5.0, 0.5], [2.65, -5.0, 1.65]], 0.03, { seg: 40, rad: 6 });
[[4.6, -2.6, 1.6], [4.65, -4.2, 2.6], [4.45, -5.6, 3.0], [4.05, -7.2, 2.4], [3.6, -8.6, 0.8]].forEach(q => nv('n7_ramos', [EST, [4.5, -6.2, -0.2], q], 0.04, { seg: 24, rad: 6 }));
// glossofaríngeo e vago: gânglios junto ao forame jugular; timpânico e petroso menor até o gânglio ótico
GG('g_ix', desl(FJ, -0.12, 0.12, 0.15), [0.1, 0.12, 0.1]);
GG('g_ix', [3.0, -6.2, -1.75], [0.11, 0.14, 0.11]);
GG('g_x', FJ, [0.13, 0.14, 0.13]);
GG('g_x', [3.0, -6.9, -2.1], [0.15, 0.3, 0.15]);
nv('n_timp', [[3.0, -6.2, -1.75], [3.25, -5.1, -1.55], [3.45, -4.35, -1.05], [3.1, -3.85, -0.1], [2.5, -3.55, 0.75]], 0.03, { seg: 40, rad: 6 });
// vínculos: o item do nervo acende os ramos e gânglios
[['nc5', ['g_trig', 'n_oft', 'n_max', 'n_mand', 'n_v1ramos', 'n_infraorb', 'n_alvinf', 'n_lingual', 'n_auriculo']], ['nc7', ['g_genic', 'n_petmaior', 'n_corda', 'n7_ramos']], ['nc9', ['g_ix', 'n_timp']], ['nc10', ['g_x']]].forEach(q => q[1].forEach(id => ITEMS[id].meshes.forEach(m => { m.userData.pai = q[0]; itemOf(q[0]).meshes.push(m); })));

/* ===== PROSENCÉFALO E ENVOLTÓRIOS (Machado, cap. 7 e 8) ===== */
// sulcos: a própria superfície do sulco (paredes e fundo), na malha do córtex. Cada pedaço usa as posições e normais da região
// (acompanha a vista inflada) e tem só os seus triângulos; a transparência da cor vai da borda, invisível, ao fundo, escuro.
const sulSombra = sh => {   // opacidade por vértice (o three r128 não tem cor com alfa)
  sh.vertexShader = 'attribute float peso; varying float vPeso;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPeso = peso;');
  sh.fragmentShader = 'varying float vPeso;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= 0.8 * smoothstep(0.0, 0.75, vPeso); if (diffuseColor.a < 0.02) discard;');
};
(function () {
  cortexMeshes.forEach(m => {
    const t = SUL_V[m.userData.dk]; if (!t) return;
    const g = m.geometry, n = g.attributes.position.count, b = atob(t.slice(1)), cod = new Uint8Array(n);
    if (!g.userData.sulcos) {
      if (t[0] === 'r') { let k = 0; for (let i = 0; i < b.length; i += 2) { const v = b.charCodeAt(i), r = b.charCodeAt(i + 1) + 1; cod.fill(v, k, k + r); k += r; } } else for (let i = 0; i < n; i++) cod[i] = b.charCodeAt(i);
      const I = g.index.array, tri = {}; g.userData.sulcos = [];
      for (let i = 0; i < I.length; i += 3) { const a = cod[I[i]] >> 3, c = cod[I[i + 1]] >> 3, d = cod[I[i + 2]] >> 3, k = a && (a === c || a === d) ? a : (c && c === d ? c : 0); if (k) (tri[k] || (tri[k] = [])).push(I[i], I[i + 1], I[i + 2]); }
      const p = g.attributes.position, v = new THREE.Vector3();
      Object.keys(tri).forEach(k => {
        const s = new THREE.BufferGeometry(), peso = new Float32Array(n);
        for (let i = 0; i < n; i++) peso[i] = (cod[i] >> 3) === +k ? (cod[i] & 7) / 7 : 0;
        s.setAttribute('position', p); s.setAttribute('normal', g.attributes.normal); s.setAttribute('peso', new THREE.BufferAttribute(peso, 1)); s.setIndex(tri[k]);
        s.boundingBox = new THREE.Box3(); tri[k].forEach(i => s.boundingBox.expandByPoint(v.fromBufferAttribute(p, i)));
        g.computeBoundingSphere(); s.boundingSphere = g.boundingSphere.clone(); s.boundingSphere.radius *= 1.6;
        g.userData.sulcos.push([SUL_IDS[k - 1], s]);
      });
    }
    g.userData.sulcos.forEach(([id, s]) => {
      const q = new THREE.Mesh(s, new THREE.MeshStandardMaterial({ color: META[id].color, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
      q.material.onBeforeCompile = sulSombra;
      q.matrixAutoUpdate = false; q.matrix.copy(m.matrix); q.renderOrder = 3; q.frustumCulled = false;
      q.userData = { sulco: true, fis: true, sulcoSup: true };
      register(id, q, m.userData.side, 'cortex');
    });
  });
})();
// septo pelúcido: lâmina mediana entre o corpo caloso e o fórnice
(function () {
  const top = lin(0.02, 0.62, 24).map(u => CCC.getPointAt(u)), baixo = [[-0.6, 1.62], [-0.1, 1.6], [0.4, 1.53], [0.8, 1.36], [1.05, 1.06], [1.17, 0.72], [1.4, 0.48], [2.0, 0.41], [2.6, 0.43]];
  const shp = new THREE.Shape(top.map(v => new THREE.Vector2(v.z, v.y)).reverse().concat(baixo.map(q => new THREE.Vector2(q[0], q[1]))));
  const g = new THREE.ShapeGeometry(shp, 24);
  [0.03, -0.03].forEach(x => { const m = new THREE.Mesh(g, stdMat(META.septo.color, { roughness: 0.7 })); m.rotation.y = -Math.PI / 2; m.position.x = x; m.userData.op0 = 0.9; register('septo', m, 0); });   // duas lâminas, com a cavidade do septo entre elas
})();
// aderência intertalâmica
ell('aderencia', [0, TAL[1] + 0.05, TAL[2] + 0.25], [0.24, 0.17, 0.26], null, { mid: true });
// hipocampo: fímbria (margem dorsomedial), giro denteado e unco
const HIPO = (function () { const v = new THREE.Vector3(), best = {}, m = ITEMS.hipocampo.meshes.find(q => q.userData.side === 1), p = m.geometry.attributes.position; for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).applyMatrix4(m.matrix); const b = Math.round(v.z / 0.3), sc = v.y * 0.8 - v.x * 0.6; if (!best[b] || sc > best[b][3]) best[b] = [v.x, v.y, v.z, sc]; } return Object.keys(best).map(Number).sort((a, b) => b - a).map(b => best[b].slice(0, 3)); })();
tube('fimbria', HIPO.slice(0, -1).map(q => desl(q, -0.02, 0.06, 0)).concat([[2.05, 0.05, -2.95]]), 0.06, 0.08, { seg: 50, rad: 8 });
tube('giroden', HIPO.slice(0, -1).map(q => desl(q, -0.12, -0.12, 0)), 0.05, 0.05, { seg: 50, rad: 8 });
ell('unco', sx => { const c = cen(sx, 'entorhinal'); return [sx * Math.max(1.3, Math.abs(c[0]) - 0.35), c[1] + 0.15, c[2] - 0.15]; }, [0.32, 0.28, 0.38], null);
// ventrículo lateral por partes (malha real: corpo e corno inferior vêm em malhas separadas)
(function () {
  const ms = ITEMS.vlat.meshes.slice(), v = new THREE.Vector3();
  const parte = q => q[1] < 0.15 && q[2] > -2.9 ? 'vlat_inf' : (q[2] < -2.55 ? 'vlat_post' : (q[2] > 1.0 ? 'vlat_ant' : 'vlat_cent'));
  ms.forEach(m => { if (m.parent) m.parent.remove(m); const k = ALLMESH.indexOf(m); if (k >= 0) ALLMESH.splice(k, 1); });
  ITEMS.vlat.meshes = [];
  const porGeo = new Map(); ms.forEach(m => { if (!porGeo.has(m.geometry)) porGeo.set(m.geometry, []); porGeo.get(m.geometry).push(m); });
  porGeo.forEach((lista, g) => {
    const m1 = lista.find(m => m.userData.side === 1) || lista[0], p = g.attributes.position, W = [];
    for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).applyMatrix4(m1.matrix); W.push([v.x, v.y, v.z]); }
    const I = g.index.array, grupos = {};
    for (let t = 0; t < I.length; t += 3) { const A = W[I[t]], B2 = W[I[t + 1]], C = W[I[t + 2]], q = [(A[0] + B2[0] + C[0]) / 3, (A[1] + B2[1] + C[1]) / 3, (A[2] + B2[2] + C[2]) / 3], id = parte(q); (grupos[id] = grupos[id] || []).push(I[t], I[t + 1], I[t + 2]); }
    Object.keys(grupos).forEach(id => {
      const sub = new THREE.BufferGeometry(); Object.keys(g.attributes).forEach(k => sub.setAttribute(k, g.attributes[k]));
      sub.setIndex(new THREE.BufferAttribute(new Uint32Array(grupos[id]), 1)); sub.computeBoundingSphere(); sub.computeBoundingBox();
      lista.forEach(src => { const m = new THREE.Mesh(sub, stdMat(META[id].color, { roughness: 0.62 })); m.matrixAutoUpdate = false; m.matrix.copy(src.matrix); register(id, m, src.userData.side); m.userData.op0 = 0.5; m.userData.pai = 'vlat'; itemOf('vlat').meshes.push(m); });
    });
  });
})();
// pregas da dura-máter (Machado, cap. 8, p. 69-71)
function laminaSag(id, pts) {   // lâmina no plano mediano, pts em (z, y)
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(q[0], q[1]))));
  const m = new THREE.Mesh(g, stdMat(META[id].color, { roughness: 0.75 })); m.rotation.y = -Math.PI / 2; m.position.x = 0.002; m.userData.op0 = 0.45; register(id, m, 0); return m;
}
{
  // as bordas são os próprios seios: presa no sagital superior e no reto, livre no sagital inferior
  const zy = p => [p[2], p[1]], sag = SSSP.map(zy), ret = veiaPts('sreto|0').map(zy).reverse(), inf = veiaPts('sinf|0').map(zy).reverse();
  laminaSag('foice', sag.concat(ret.slice(1), inf.slice(1)));
  const occ = veiaPts('socc|0').map(zy), n = occ.length;   // foice do cerebelo: do seio occipital para dentro, estreitando até o forame magno
  laminaSag('foicecb', occ.concat(occ.map((q, k) => { const t = k / (n - 1), w = 0.75 * Math.sin(Math.PI * Math.min(1, 0.12 + 0.8 * t)); return [q[0] + w * 0.85, q[1] + w * 0.5]; }).reverse()));
}
(function () {   // tentório: faixa entre a borda presa (seios transverso e petroso superior) e a incisura
  const N = 28;
  const petr = veiaPts('spsup|1').reverse(), passo = L => L.filter((q, k) => k % 4 === 0 || k === L.length - 1);
  const borda = sx => passo(veiaPts('stransv|1')).concat(passo(petr).slice(1)).map(p => esp(sx, p));
  const JG = veiaPts('sreto|0')[0], incisura = sx => [JG, [sx * 1.0, 0.25, -3.05], [sx * 1.85, -0.5, -2.4], [sx * 2.15, -1.15, -1.3], [sx * 1.95, -1.85, -0.1], [sx * 1.3, -2.6, 0.5]];
  [1, -1].forEach(sx => {
    const A = new THREE.CatmullRomCurve3(borda(sx).map(p => new THREE.Vector3(p[0], p[1], p[2]))).getSpacedPoints(N), Bv = new THREE.CatmullRomCurve3(incisura(sx).map(p => new THREE.Vector3(p[0], p[1], p[2]))).getSpacedPoints(N);
    const pos = [], idx = []; for (let i = 0; i <= N; i++) { pos.push(A[i].x, A[i].y, A[i].z, Bv[i].x, Bv[i].y, Bv[i].z); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, stdMat(META.tentorio.color, { roughness: 0.75 })); m.userData.op0 = 0.45; register('tentorio', m, sx);
  });
})();
(function () { const g = new THREE.RingGeometry(0.12, 0.6, 32); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, stdMat(META.diafragma.color, { roughness: 0.75 })); m.position.set(0, -1.88, 1.35); m.userData.op0 = 0.6; register('diafragma', m, 0); })();
// medula espinal, parte cervical (continua o bulbo da malha)
tube('medula', [B(28.6, 0, 0.5), BE(30.5, 0, 0.5), BE(33, 0, 0.48), BE(36, 0, 0.46)], 0.62, 0.52, { mid: true, sx: 1.2, seg: 30, rad: 18 });
// ponta da medula fechada com um disco liso (o corte em H volta com os cortes da medula, no modo de fatias)
(function () {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 48), stdMat(META.medula.color, { roughness: 0.85 }));
  const a = BE(35.6, 0, 0.46), b = BE(36.4, 0, 0.46), d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  m.position.set(b[0] - d.x * 0.02, b[1] - d.y * 0.02, b[2] - d.z * 0.02); m.up.set(0, 0, 1); m.lookAt(new THREE.Vector3(b[0] + d.x, b[1] + d.y, b[2] + d.z));
  m.scale.set(0.62, 0.52, 1); register('medula', m, 0);
})();

