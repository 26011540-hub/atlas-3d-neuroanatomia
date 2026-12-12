/* ===== MEDULA ESPINAL, 3: modelo 3D =====
   Duas cenas, feitas com os mesmos contornos do corte (medForma):
   - inteira: a medula em tamanho real, presa ao bulbo do atlas, com raízes, gânglios, cone, filamento terminal, cauda equina,
     saco dural e corpos vertebrais (esquema);
   - bloco: um trecho ampliado em volta do segmento escolhido, com a face de corte em cima e cada trato como uma coluna. */
const MED = { on: false, vista: 'corte', t: 6, via: null, cam: { tratos: true, nucleos: true, laminas: false, soma: false, raizes: true, env: false, nomes: false, dura: false, vert: false }, aberto: false, quiz: null, num: {} };
const medGrp = new THREE.Group(); medGrp.visible = false; scene.add(medGrp);
const MED3 = { todo: null, bloco: null, chaveBloco: '', ancoras: [] };
const MED_K = 5, MED_ALT = 1.15;   // ampliação do bloco e a sua altura (cm de medula)

// tubo fechado que passa pelos contornos: aneis = lista de listas de vetores (mesmo número de pontos)
function medLoft(aneis, tampa) {
  const n = aneis[0].length, pos = [], idx = []; aneis.forEach(A => A.forEach(p => pos.push(p[0], p[1], p[2])));
  for (let i = 0; i < aneis.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
  const g = new THREE.BufferGeometry();
  if (tampa) [0, aneis.length - 1].forEach(i => { const c = pos.length / 3, A = aneis[i], m = [0, 1, 2].map(d => A.reduce((s, p) => s + p[d], 0) / n); pos.push(m[0], m[1], m[2]); for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; if (i) idx.push(a, b, c); else idx.push(b, a, c); } });
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const medMat = (cor, o) => new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.6, metalness: 0.02, side: THREE.DoubleSide }, o || {}));
function medMalha(g, id, cor, grupo, o) { const m = new THREE.Mesh(g, medMat(cor, o)); m.userData = { id, med: true, cor }; grupo.add(m); return m; }
// contorno inteiro (os dois lados) a partir da metade
const medDuplo = P => P.concat(P.slice().reverse().map(q => [-q[0], q[1]]));
// vários tubos numa malha só
function medJunta(gs) { const pos = [], nor = [], idx = []; let b = 0; gs.forEach(g => { const p = g.attributes.position.array, n = g.attributes.normal.array, i = g.index.array; for (let k = 0; k < p.length; k++) { pos.push(p[k]); nor.push(n[k]); } for (let k = 0; k < i.length; k++) idx.push(i[k] + b); b += p.length / 3; }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g; }

/* ---- eixo da medula no espaço do atlas: continua o bulbo e fica vertical em 5 cm ---- */
const MEDX = (function () {
  const C = [B(29.2, 0, 0.52)], D = [], h = 0.25; let an = Math.atan2(0.408, 0.913);   // inclinação do bulbo
  for (let s = -0.6, i = 0; s < 80; s += h, i++) { const k = 1 - smooth(0, 6, s), a = an * k, d = [0, -Math.cos(a), -Math.sin(a)]; D.push(d); const c = C[i]; C.push([0, c[1] + d[1] * h, c[2] + d[2] * h]); }
  return { C, D, h };
})();
function medP3(x, y, s) { const u = Math.max(0, (s + 0.6) / MEDX.h), i = Math.min(MEDX.D.length - 2, Math.floor(u)), f = u - i, c = mix(MEDX.C[i], MEDX.C[i + 1], f), d = mix(MEDX.D[i], MEDX.D[i + 1], f); return [x, c[1] - d[2] * y, c[2] + d[1] * y]; }   // dorsal = perpendicular ao eixo, para trás

function medMontarTodo() {
  if (MED3.todo) return MED3.todo;
  const G = new THREE.Group(); MED3.todo = G; G.userData = {}; medGrp.add(G);
  // superfície: do bulbo à ponta do cone
  const ss = [-0.6]; for (let s = -0.3; s < MED_FIM; s += 0.28) ss.push(s); ss.push(MED_FIM, MED_FIM + 0.35, MED_FIM + 0.6);
  const an = ss.map(s => { const k = s <= MED_FIM ? 1 : s < MED_FIM + 0.5 ? 0.55 : 0.22; return medDuplo(medF(Math.max(0, medT(Math.max(0, Math.min(MED_FIM, s))))).borda).map(p => medP3(p[0] * k, p[1] * k, s)); });
  const g = medLoft(an), n = an[0].length, cor = new Float32Array(g.attributes.position.count * 3); g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  G.userData.casca = medMalha(g, 'me_casca', '#ffffff', G, { vertexColors: true, transparent: true, roughness: 0.72 }); G.userData.ss = ss; G.userData.n = n;
  // filamento terminal
  const fim = MED_VERT[MED_VERT.length - 1][2];
  medMalha(tubeGeo(lin(MED_FIM + 0.5, fim, 14).map(s => medP3(0, 0, s)), 0.05, 0.03, 60, 7), 'me_filum', '#b9ad95', G);
  // raízes: filamentos que convergem para o forame; abaixo de L1 descem como cauda equina
  const T = { me_rpost: [], me_rant: [], me_gang: [], me_nerv: [], me_cauda: [] };
  MED_SEG.forEach((nm, i) => {
    const F = medF(i), s0 = MED_S[i], L = MED_LEN[i], sf = Math.max(medForame(i), s0 + L * 0.5), xf = i < 8 ? 1.5 : i < 20 ? 1.25 : i < 25 ? 1.5 : 1.1 - (i - 25) * 0.12, cauda = i >= 21, des = sf - (s0 + L / 2);
    [1, -1].forEach(sx => {
      const ligar = (x0, y0, yf, q, id, r) => {   // feixe de filamentos -> raiz
        const N = i < 20 ? 5 : 3, conv = s0 + L * 0.5 + Math.min(des * 0.5, 0.9), pc = [x0 + (xf - x0) * (cauda ? 0.18 : 0.42), yf * 0.55 + y0 * 0.45, conv];
        for (let k = 0; k < N; k++) { const s = s0 + L * (0.14 + 0.72 * k / (N - 1)); T[id].push(tubeGeo([[x0, y0, s], [x0 + (pc[0] - x0) * 0.45, y0 + (pc[1] - y0) * 0.35, s + (pc[2] - s) * 0.5 + 0.05], pc].map(p => medP3(p[0] * sx, p[1], p[2])), r * 0.6, r * 0.6, 8, 5)); }
        const meio = cauda ? [[pc[0] + 0.1 + 0.09 * ((i * 7) % 4) * (1 - (i - 21) / 12), yf * 0.5 + 0.05 * ((i % 3) - 1), pc[2] + (sf - pc[2]) * 0.3], [pc[0] + 0.16 + 0.1 * ((i * 5) % 3) * (1 - (i - 21) / 12), yf * 0.5, pc[2] + (sf - pc[2]) * 0.78]] : [[pc[0] + (xf - pc[0]) * 0.5, (pc[1] + yf) / 2, pc[2] + (sf - pc[2]) * 0.62]];
        T[cauda ? 'me_cauda' : id].push(tubeGeo([pc].concat(meio, [[xf, yf, sf]]).map(p => medP3(p[0] * sx, p[1], p[2])), r * 1.5, r * 1.5, cauda ? 26 : 12, 6));
      };
      if (i > 0) ligar(F.xp * 0.99, F.liso.ySup(F.xp) * 0.96, -0.1, 0, 'me_rpost', i < 8 || i >= 20 ? 0.04 : 0.03);
      ligar(F.xa, -F.liso.ySup(F.xa) * 0.98, -0.24, 0, 'me_rant', i < 8 || i >= 20 ? 0.035 : 0.026);
      if (i > 0) { const q = new THREE.SphereGeometry(1, 12, 9), c = medP3((xf + 0.12) * sx, -0.1, sf + 0.03), e = i < 8 || i >= 20 ? 0.13 : 0.1; q.scale(e * 1.7, e * 0.95, e); q.translate(c[0], c[1], c[2]); T.me_gang.push(q); }
      T.me_nerv.push(tubeGeo([[xf + 0.22, -0.16, sf + 0.06], [xf + 0.5, -0.2, sf + 0.22], [xf + 0.85, -0.22, sf + 0.5]].map(p => medP3(p[0] * sx, p[1], p[2])), i < 8 || i >= 20 ? 0.1 : 0.075, 0.07, 10, 8));
    });
  });
  Object.keys(T).forEach(id => medMalha(medJunta(T[id]), id, META[id].color, G, { transparent: true }));
  // saco dural: até S2
  const fd = MED_VERT.find(q => q[0] === 'S2')[2], ds = lin(-0.5, fd, 60);
  medMalha(medLoft(ds.map(s => { const u = s / fd, k = s > fd - 2.5 ? Math.sqrt(Math.max(0.01, (fd - s) / 2.5)) : 1, rx = (s < 13 ? 1.12 : s < 38 ? 0.9 : 1.0) * k, ry = (s < 13 ? 0.82 : 0.78) * k; return lin(0, 1 - 1 / 28, 28).map(q => medP3(Math.cos(q * 2 * Math.PI) * rx, Math.sin(q * 2 * Math.PI) * ry, s)); })), 'me_dura', '#b9ad95', G, { transparent: true, opacity: 0.2, depthWrite: false }).renderOrder = 5;
  // corpos vertebrais (esquema), à frente do saco dural
  const V = []; MED_VERT.forEach((q, i) => { if (q[0] === 'Co') return; const w = i < 7 ? 1.15 : i < 19 ? 1.25 + 0.05 * (i - 7) : i < 24 ? 2.1 : 2.1 - 0.28 * (i - 23), d = i < 7 ? 0.85 : i < 19 ? 1.1 + 0.05 * (i - 7) : 1.5, h = q[2] - q[1], yc = -0.95 - d; V.push(medLoft([0.1, 0.16, 0.5, 0.84, 0.9].map((u, k) => lin(0, 1 - 1 / 24, 24).map(g => { const c = [0.86, 1, 0.92, 1, 0.86][k], an2 = g * 2 * Math.PI; return medP3(Math.sign(Math.cos(an2)) * Math.pow(Math.abs(Math.cos(an2)), 0.7) * w * c, yc + Math.sign(Math.sin(an2)) * Math.pow(Math.abs(Math.sin(an2)), 0.7) * d * c, q[1] + h * u); })), true)); });
  const mv = medMalha(medJunta(V), 'me_vert', '#d9cfb8', G, { transparent: true, opacity: 0.5 }); mv.userData.semClique = true;
  G.userData.faixas = {};
  medTinta(); return G;
}
// cor da superfície: bege, com a região escolhida acesa e o segmento em uso marcado
function medTinta() {
  const G = MED3.todo; if (!G) return; const c = G.userData.casca, a = c.geometry.attributes.color.array, n = G.userData.n, ss = G.userData.ss, sl = state.sel || (MED.lic && MED.foco && MED.foco[0]), q = MED_INFO[sl], reg = q && q[2] === 'reg' && sl !== 'me_filum' && sl !== 'me_cauda' ? q : null, tS = Math.round(MED.t);
  const base = new THREE.Color('#cdbb98'), alt = new THREE.Color('#bfab86'), on = new THREE.Color('#ffcf4a'), seg = new THREE.Color('#37c3cf'), k = new THREE.Color();
  ss.forEach((s, i) => { const t = medT(Math.max(0, Math.min(MED_FIM, s))), j = Math.round(t); k.copy(j % 2 ? alt : base); if (reg && j >= reg[0] && j <= reg[1]) k.copy(on); if (MED.les && !(MED.qles && !MED.qles.resp)) { const f = medLesFaixa(MED.les, tS); if (j >= f[0] && j <= f[1] && s >= 0) { k.set('#c3271c'); } } else if (j === tS && s >= 0 && s <= MED_FIM) k.lerp(seg, 0.75); for (let m = 0; m < n; m++) { const o = (i * n + m) * 3; a[o] = k.r; a[o + 1] = k.g; a[o + 2] = k.b; } });
  c.geometry.attributes.color.needsUpdate = true; marca();
}
// coluna de uma estrutura ao longo da medula (vista inteira) ou linha de um sulco
function medFaixa(id) {
  const G = MED3.todo, R = G.userData.faixas; if (R[id]) return R[id]; const q = MED_INFO[id]; if (!q) return null; const s0 = MED_S[q[0]], s1 = MED_S[q[1] + 1], gs = [], ss = lin(s0 + 0.02, s1 - 0.02, Math.max(3, Math.round((s1 - s0) / 0.5)));
  const sulco = { me_smp: F => [0, F.b * 0.94], me_sip: F => [F.xi, F.liso.ySup(F.xi)], me_slp: F => [F.xp, F.liso.ySup(F.xp)], me_sla: F => [F.xa, -F.liso.ySup(F.xa)], me_fma: F => [0, -F.b * 0.97] }[id];
  if (sulco) { (id === 'me_smp' || id === 'me_fma' ? [1] : [1, -1]).forEach(sx => gs.push(tubeGeo(ss.map(s => { const p = sulco(medF(medT(s))); return medP3(p[0] * sx, p[1], s); }), 0.035, 0.035, ss.length * 2, 6))); }
  else {
    const pega = t => { const F = medF(t); return F.p[id] || (F.l[id] ? medElipse(F.l[id][0], 14) : null); };
    if (id === 'me_canal') gs.push(tubeGeo(ss.map(s => medP3(0, -0.02, s)), 0.025, 0.025, ss.length, 6));
    else { const an = ss.map(s => [s, pega(medT(s))]).filter(p => p[1]); if (an.length < 2) return null; const m = an[0][1].length; [1, -1].forEach(sx => gs.push(medLoft(an.filter(p => p[1].length === m).map(p => p[1].map(v => medP3(v[0] * sx, v[1], p[0]))), true))); }
  }
  const m = medMalha(medJunta(gs), id, sulco ? '#ffd23f' : META[id].color, G, { emissive: sulco ? '#ffb000' : META[id].color, emissiveIntensity: sulco ? 0.6 : 0.25 }); m.userData.faixa = true; R[id] = m; return m;
}

/* ---- bloco ampliado ---- */
const medB3 = (x, y, h) => [x * MED_K, h * MED_K, -y * MED_K];   // h: altura para cima, a partir do meio do bloco; posterior = -z
function medMontarBloco() {
  const t = Math.round(MED.t), ch = t + '|' + MED.cam.raizes; if (MED3.chaveBloco === ch && MED3.bloco) return MED3.bloco;
  if (MED3.bloco) { medGrp.remove(MED3.bloco); MED3.bloco.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
  const G = new THREE.Group(); MED3.bloco = G; MED3.chaveBloco = ch; medGrp.add(G);
  const hs = lin(-MED_ALT / 2, MED_ALT / 2, 5), FT = hs.map(h => medF(Math.max(0, Math.min(30, t - h * 0.35 / MED_LEN[t])))), topo = FT[4], H = MED_ALT / 2;
  const anel = (f, sx) => FT.map((F, i) => f(F).map(p => medB3(p[0] * sx, p[1], hs[i])));
  const casca = medMalha(medLoft(FT.map((F, i) => medDuplo(F.borda).map(p => medB3(p[0], p[1], hs[i])))), 'me_casca', '#d8cbb0', G, { transparent: true, opacity: 0.16, depthWrite: false }); casca.renderOrder = 6; casca.userData.casca = true;
  medMalha(medLoft(FT.map((F, i) => medDuplo(F.cinz).map(p => medB3(p[0], p[1], hs[i])))), 'me_cinz', '#c9a08a', G, { transparent: true, opacity: 0.55 });
  const N = {}; Object.keys(topo.p).forEach(id => { if (id !== 'me_comb' && FT.every(F => F.p[id] && F.p[id].length === topo.p[id].length)) N[id] = [1, -1].map(sx => medLoft(anel(F => F.p[id], sx))); });
  topo.e.me_pro.forEach((_, j) => { N.me_pro = (N.me_pro || []).concat([1, -1].map(sx => medLoft(anel(F => F.e.me_pro[j], sx)))); });
  Object.keys(topo.l).forEach(id => topo.l[id].forEach((_, j) => { if (FT.every(F => F.l[id] && F.l[id][j])) N[id] = (N[id] || []).concat((id === 'me_canal' ? [1] : [1, -1]).map(sx => medLoft(anel(F => medElipse(F.l[id][j], 16), sx)))); }));
  Object.keys(N).forEach(id => { const m = medMalha(medJunta(N[id]), id, META[id].color, G, { transparent: true }); m.userData.coluna = true; });
  // face de cima: camadas planas
  const chapa = (P, id, cor, z, o) => { const S = P.map(L => new THREE.Shape(L.map(p => new THREE.Vector2(p[0] * MED_K, p[1] * MED_K)))), g = new THREE.ShapeGeometry(S); g.rotateX(-Math.PI / 2); g.translate(0, H * MED_K + z, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cor, side: THREE.DoubleSide })); m.userData = { id, med: true, cor, topo: true }; G.add(m); return m; };   // sem luz: as cores da face são as mesmas do corte
  const esp = L => L.map(p => [-p[0], p[1]]);
  chapa([medDuplo(topo.borda)], 'me_flat', '#f2e9d6', 0.002);
  Object.keys(topo.p).forEach(id => { if (id !== 'me_gel' && id !== 'me_comb') chapa([topo.p[id], esp(topo.p[id])], id, META[id].color, id === 'me_sch' ? 0.016 : 0.01); });
  topo.e.me_pro.forEach(L => chapa([L, esp(L)], 'me_pro', META.me_pro.color, 0.008));
  chapa([medDuplo(topo.cinz)], 'me_cinz', '#c99d86', 0.02); chapa([topo.p.me_gel, esp(topo.p.me_gel)], 'me_gel', META.me_gel.color, 0.026);
  Object.keys(topo.l).forEach(id => topo.l[id].forEach(e => { const L = medElipse(e, 20); chapa(id === 'me_canal' ? [L] : [L, esp(L)], id, META[id].color, 0.03); }));
  // raízes do segmento
  if (MED.cam.raizes) {
    const R = { me_rpost: [], me_rant: [], me_gang: [], me_nerv: [] }, F = medF(t), gx = F.a + 0.5;
    [1, -1].forEach(sx => {
      const tb = (L, r0, r1, id) => R[id].push(tubeGeo(L.map(p => medB3(p[0] * sx, p[1], p[2])), r0 * MED_K, r1 * MED_K, 14, 7));
      lin(-0.36, 0.36, 5).forEach(h => { if (t > 0) tb([[F.xp, F.liso.ySup(F.xp) * 0.97, h], [F.xp + 0.16, F.liso.ySup(F.xp) * 0.98, h * 0.6 - 0.04], [F.a + 0.1, 0.12, -0.1]], 0.017, 0.02, 'me_rpost'); tb([[F.xa, -F.liso.ySup(F.xa) * 0.97, h], [F.xa + 0.2, -F.liso.ySup(F.xa) * 0.98, h * 0.6 - 0.04], [F.a + 0.12, -0.2, -0.1]], 0.015, 0.018, 'me_rant'); });
      if (t > 0) { tb([[F.a + 0.1, 0.12, -0.1], [F.a + 0.3, 0.02, -0.15], [gx, -0.04, -0.2]], 0.045, 0.045, 'me_rpost'); const q = new THREE.SphereGeometry(1, 18, 14), c = medB3((gx + 0.06) * sx, -0.05, -0.21); q.scale(0.15 * MED_K, 0.085 * MED_K, 0.09 * MED_K); q.translate(c[0], c[1], c[2]); R.me_gang.push(q); }
      tb([[F.a + 0.12, -0.2, -0.1], [F.a + 0.35, -0.2, -0.17], [gx + 0.24, -0.12, -0.25]], 0.038, 0.038, 'me_rant'); tb([[gx + 0.15, -0.08, -0.23], [gx + 0.36, -0.12, -0.29], [gx + 0.62, -0.15, -0.36]], 0.06, 0.055, 'me_nerv');
    });
    Object.keys(R).forEach(id => { if (R[id].length) medMalha(medJunta(R[id]), id, META[id].color, G, { transparent: true }); });
  }
  return G;
}
// fibras da via escolhida dentro do bloco
let medViaGrp = null;
function medVia3D() {
  if (medViaGrp) { medGrp.remove(medViaGrp); medViaGrp.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); medViaGrp = null; }
  if (!MED.on || MED.vista !== 'bloco' || !MED.via) return; const G = medViaGrp = new THREE.Group(); medGrp.add(G);
  medCaminho(MED.via, Math.round(MED.t)).forEach(c => {
    const P = c.pts.map(p => [p[0], p[1], -0.05]), asc = c.vert === 'sobe', des = c.vert === 'desce'; if (c.vert) { const v = asc ? P[P.length - 1] : P[0], L = lin(0, 1, 6).map(u => [v[0], v[1], -0.05 + (MED_ALT / 2 + 0.28 + 0.05) * u]); if (asc) L.slice(1).forEach(p => P.push(p)); else L.slice(1).forEach(p => P.unshift(p)); }
    const cv = P.map(p => medB3(p[0], p[1], p[2])), m = new THREE.Mesh(tubeGeo(cv, 0.065, 0.065, 90, 8), new THREE.MeshBasicMaterial({ color: c.cor, transparent: !!c.parte, opacity: c.parte ? 0.55 : 1 })); m.renderOrder = 8; m.userData = { id: c.id, med: true }; G.add(m);
    const pt = new THREE.Vector3(), pf = new THREE.Vector3(); if (c.vert) { const A = cv[asc ? cv.length - 1 : 2], cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 14), new THREE.MeshBasicMaterial({ color: c.cor })); cone.position.set(A[0], A[1] + (asc ? 0.2 : 0), A[2]); if (des) { cone.rotation.x = Math.PI; } cone.userData = { id: c.id, med: true }; G.add(cone); }
    (c.sin || []).forEach(p => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' })); const q = medB3(p[0], p[1], -0.05); s.position.set(q[0], q[1], q[2]); s.userData = { id: c.id, med: true }; G.add(s); });
  });
}

/* ---- aparência: o que acende e o que esmaece ---- */
function medPinta3D() {
  if (!MED.on) return; const sel = state.sel, via = MED.via ? MED_VIAS[MED.via] : null, acesos = new Set(via ? via.ids : sel && MED_INFO[sel] ? [sel] : MED.lic && MED.foco || []), tem = acesos.size > 0;
  if (MED.vista === 'inteira') {
    const G = medMontarTodo(); Object.values(G.userData.faixas).forEach(m => { m.visible = false; }); let dentro = false;
    acesos.forEach(id => { const c = (MED_INFO[id] || [])[2]; if (['sup', 'cinz', 'nuc', 'asc', 'desc', 'prop', 'fun'].indexOf(c) >= 0) { const m = medFaixa(id); if (m) { m.visible = true; if (c !== 'sup') dentro = true; } } });
    G.children.forEach(m => { const id = m.userData.id, M2 = m.material; if (m.userData.faixa) return;
      if (id === 'me_casca') { M2.opacity = dentro ? 0.24 : 1; M2.transparent = dentro; M2.depthWrite = !dentro; M2.needsUpdate = true; m.renderOrder = dentro ? 4 : 0; return; }
      if (id === 'me_dura') { m.visible = MED.cam.dura || sel === 'me_dura'; M2.opacity = sel === 'me_dura' ? 0.4 : 0.2; return; } if (id === 'me_vert') { m.visible = MED.cam.vert; return; }
      m.visible = id === 'me_filum' || id === 'me_cauda' || MED.cam.raizes; const on = acesos.has(id); M2.color.set(m.userData.cor); M2.emissive.set(on ? m.userData.cor : '#000000'); M2.emissiveIntensity = on ? 0.45 : 0; M2.opacity = tem && !on && !acesos.has('me_intc') && !acesos.has('me_intl') && !acesos.has('me_cone') ? 0.35 : 1; }); medTinta();
  } else if (MED.vista === 'bloco') {
    const G = medMontarBloco(); G.children.forEach(m => { const id = m.userData.id, M2 = m.material, c = (MED_INFO[id] || [])[2], on = acesos.has(id) || (id === 'me_cinz' && ['me_cant', 'me_cpost', 'me_clat', 'me_zint'].indexOf(sel) >= 0);
      if (m.userData.casca) { m.visible = true; M2.opacity = tem ? 0.1 : 0.16; return; }
      const trato = c === 'asc' || c === 'desc' || c === 'prop', nuc = c === 'nuc' || id === 'me_canal'; m.visible = on || (tem && m.userData.coluna ? false : trato ? MED.cam.tratos : nuc ? MED.cam.nucleos : true);   // com algo escolhido, as outras colunas saem (ficam só na face de cima)
      M2.color.set(m.userData.cor); if (m.userData.topo) { if (tem && !on && id !== 'me_flat') M2.color.lerp(new THREE.Color('#d9ccb6'), 0.7); return; }
      M2.emissive.set(on ? m.userData.cor : '#000000'); M2.emissiveIntensity = on ? 0.4 : 0;
      const op = id === 'me_cinz' ? (tem ? 0.28 : 0.5) : tem && !on ? 0.1 : 1; M2.opacity = op; M2.depthWrite = op > 0.95; m.renderOrder = op > 0.95 ? 1 : 3; });
    medVia3D();
  }
  marca();
}
