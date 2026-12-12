/* ===== PARES CRANIANOS REDESENHADOS =====
   Como as artérias: uma árvore lisa por par, de calibre que afina (01-nervos-dados.js, de scripts/process/nervos_mimir.py).
   O trajeto é o dos nervos reais do Visible Korean; a origem, o ponto de emergência no tronco deste atlas. Uma cor por par,
   mais escura onde o nervo é grosso. As fibras dentro do tronco (do núcleo à emergência) continuam as de 07-nervos.js. */
const NERVO_COR = { nc1: '#f2c94c', nc2: '#f2994a', nc3: '#eb5757', nc4: '#bb6bd9', nc5: '#3f8cf0', nc6: '#56ccf2', nc7: '#34b866', nc8: '#7fd8a6', nc9: '#e67ec0', nc10: '#e0823a', nc11: '#b09a8f', nc12: '#12c2a9' };
const NERVO_PAR = { g_trig: 'nc5', n_oft: 'nc5', n_v1ramos: 'nc5', n_max: 'nc5', n_infraorb: 'nc5', n_mand: 'nc5', n_alvinf: 'nc5', n_lingual: 'nc5', n_auriculo: 'nc5', g_genic: 'nc7', n_petmaior: 'nc7', n_corda: 'nc7', n7_ramos: 'nc7',
  g_ix: 'nc9', n_timp: 'nc9', g_x: 'nc10', g_ciliar: 'nc3', g_pterig: 'nc5', g_otico: 'nc5', g_submand: 'nc5' };
const nervoCor = id => NERVO_COR[id] || NERVO_COR[NERVO_PAR[id]] || '#e3c044';
{
  const tira = m => { if (m.parent) m.parent.remove(m); const k = ALLMESH.indexOf(m); if (k >= 0) ALLMESH.splice(k, 1); };
  const ids = new Set(Object.keys(NERVO_MIMIR).map(k => k.split('|')[0]));
  // os tubos antigos saem; ficam só as fibras de dentro do tronco (as duas primeiras malhas do III, VI e VII)
  ids.forEach(id => { if (!ITEMS[id]) return; const dentro = /^nc[367]$/.test(id) ? ITEMS[id].meshes.slice(0, 2) : []; ITEMS[id].meshes.filter(m => dentro.indexOf(m) < 0).forEach(tira); ITEMS[id].meshes = dentro; dentro.forEach(m => m.material.color.set(nervoCor(id))); });
  const par = id => NERVO_PAR[id];
  const poe = (id, g, sx, pos) => { const m = new THREE.Mesh(g, stdMat('#ffffff', { vertexColors: true, roughness: 0.4 })); if (sx < 0) m.scale.x = -1; if (pos) pos(m); m.userData.mimir = true; m.userData.nervoM = true; m.userData.base = '#ffffff'; if (par(id)) { m.userData.pai = par(id); itemOf(par(id)).meshes.push(m); } register(id, m, sx); };
  const grupos = id => { const c = new THREE.Color(nervoCor(id)), claro = c.clone().lerp(new THREE.Color('#ffffff'), 0.3), escuro = c.clone().multiplyScalar(0.78); return r => claro.clone().lerp(escuro, Math.pow(clamp01((r - 0.014) / 0.12), 0.7)); };
  Object.keys(NERVO_MIMIR).forEach(k => { const id = k.split('|')[0], g = artGeo(NERVO_MIMIR[k], false, grupos(id)); [1, -1].forEach(sx => poe(id, g, sx)); });
  // gânglios: o do trigêmeo e o geniculado têm forma e eixos do modelo real; os outros são pequenas dilatações apoiadas no nervo
  const gang = (id, c, r, E) => {
    const g = blobGeo(r, { amp: 0.07, seed: id.length * 3 }), p = g.attributes.position, cor = new THREE.Color(nervoCor(id)).multiplyScalar(0.9), C = [], v = new THREE.Vector3(); if (E) { const M4 = new THREE.Matrix4().makeBasis(new THREE.Vector3(...E[0]), new THREE.Vector3(...E[1]), new THREE.Vector3(...E[2])); g.applyMatrix4(M4); }
    g.translate(c[0], c[1], c[2]); for (let i = 0; i < p.count; i++) C.push(cor.r, cor.g, cor.b); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); [1, -1].forEach(sx => poe(id, g, sx)); };
  Object.keys(NERVO_GANG).forEach(id => { const q = NERVO_GANG[id]; gang(id, q.c, q.r.map((x, i) => Math.max(x * (id === 'g_trig' ? 0.95 : 0.8), i === 2 ? 0.06 : 0.07)), q.e); });
  const linha = id => { const o = []; (NERVO_MIMIR[id + '|1'] || []).forEach(q => { for (let i = 0; i < q.length; i += 4) o.push([q[i] / 200, q[i + 1] / 200, q[i + 2] / 200]); }); return o; };
  // [gânglio, nervo, posição aproximada, raios]
  [['g_ciliar', 'nc3', [2.1, -2.75, 4.2], [0.07, 0.06, 0.1]], ['g_pterig', 'n_max', [2.1, -3.9, 2.6], [0.1, 0.1, 0.12]], ['g_otico', 'n_mand', [2.75, -4.3, 0.3], [0.09, 0.1, 0.08]], ['g_submand', 'n_lingual', [3.2, -9.6, 1.6], [0.1, 0.09, 0.12]],
    ['g_ix', 'nc9', [2.6, -4.9, -2.3], [0.07, 0.09, 0.07]], ['g_ix', 'nc9', [2.95, -5.7, -2.2], [0.08, 0.12, 0.08]], ['g_x', 'nc10', [2.7, -5.0, -2.5], [0.09, 0.11, 0.09]], ['g_x', 'nc10', [3.2, -6.4, -2.5], [0.1, 0.24, 0.1]]].forEach(([id, n, alvo, r], k, L) => {
    if (ITEMS[id] && !ITEMS[id]._novo) { ITEMS[id].meshes.forEach(tira); ITEMS[id].meshes = []; ITEMS[id]._novo = true; }
    let c = null, bd = 1e9; linha(n).forEach(p => { const d = (p[0] - alvo[0]) ** 2 + (p[1] - alvo[1]) ** 2 + (p[2] - alvo[2]) ** 2; if (d < bd) { bd = d; c = p; } }); if (c) gang(id, c, r); });
  // o auriculotemporal e o timpânico, que o modelo real não traz, saem do nervo novo
  const perto = (n, q) => linha(n).reduce((b, p) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); return !b || d < b[0] ? [d, p] : b; }, null)[1];
  const cola = (id, n, pts, r) => { ITEMS[id].meshes.forEach(tira); ITEMS[id].meshes = []; const a = perto(n, pts[0]), cv = new THREE.CatmullRomCurve3([a, ...pts.slice(1)].map(p => new THREE.Vector3(...p))).getSpacedPoints(26), q = []; cv.forEach((p, i) => q.push(p.x * 200, p.y * 200, p.z * 200, 2000 * r * (1 - 0.4 * i / 26))); const g = artGeo([q], false, grupos(id)); [1, -1].forEach(sx => poe(id, g, sx)); };
  cola('n_auriculo', 'n_mand', [[2.8, -4.4, 0.1], [3.6, -4.5, -0.6], [4.6, -4.2, -1.2], [5.4, -3.3, -1.3], [5.7, -2.2, -1.1]], 0.032);
  cola('n_timp', 'nc9', [[2.75, -5.2, -2.3], [3.3, -4.6, -2.0], [3.6, -3.9, -1.2], [3.2, -3.7, -0.4], [2.85, -4.1, 0.2]], 0.02);
  [...ids, 'g_ciliar', 'g_pterig', 'g_otico', 'g_submand', 'g_ix', 'g_x'].forEach(id => { if (META[id]) META[id].nota = 'Redesenhado pelo Mímir: trajeto tirado dos nervos reais do Visible Korean e origem no tronco deste atlas.' + (/^g_/.test(id) && !NERVO_GANG[id] ? ' O gânglio é uma dilatação apoiada no nervo; posição aproximada.' : ''); META[id] && (META[id].color = nervoCor(id)); });
  ['nc1', 'nc2'].forEach(id => { META[id].color = nervoCor(id); ITEMS[id].meshes.forEach(m => m.material.color.set(nervoCor(id))); });
}
