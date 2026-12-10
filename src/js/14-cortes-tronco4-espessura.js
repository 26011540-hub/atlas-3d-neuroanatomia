/* ===== CORTES DO TRONCO: ESPESSURA E VENTRÍCULOS VAZADOS (Parte C, Etapa 3: profundidade) =====
   - A bolacha tem espessura (1 a 6 mm, padrão 3 mm): dois planos de recorte, a face de cima e a face de baixo
     calculadas no modelo; as paredes da fatia são a própria superfície do tronco entre os dois planos.
   - Aqueduto, III e IV ventrículos ficam vazados: nas duas faces o ventrículo é um buraco, e por ele se vê o molde
     ventricular em 3D (azul translúcido, mais escuro no fundo e mais claro na borda) continuando acima e abaixo da
     fatia. No corte 2D a cavidade é pintada com gradiente (clara na borda, escura no centro), como um túnel.
     Molde: malhas do III ventrículo, do aqueduto e do IV ventrículo do atlas (Brain for Blender); na RM, o III e o IV
     ventrículos do MASSP 2.0.
   - "Bolacha em 3D": a câmera olha a fatia inclinada (10 a 30 graus), as paredes ficam translúcidas e os núcleos e
     tratos aparecem atravessando a fatia, cortados nos dois planos. */
state.tc.esp = 3; state.tc.molde = true; state.tc.b3d = false; state.tc.incl = 20;
const TCE_MOLDE_PL = [new THREE.Plane(), new THREE.Plane()];   // na bolacha em 3D o molde fica só num trecho em volta da fatia
const TCE = { clipBaixo: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), clipAbaixo: new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), capBaixo: null, moldes: [], f2: null, S2: null };
const TCE_VENT = new Set(['v4', 'aqueduto', 'v3', 'me_canal']);
const TCE_PAREDE = new Set(['mesenc', 'ponte', 'bulbo', 'medula', 'pedunc', 'colsup', 'colinf', 'baseponte']);

// ---- ventrículo na face: as malhas do atlas são metades abertas na linha média e o corte comum não as preenche;
// aqui a cavidade sai das duas metades juntas, por paridade: cada triângulo do lado cranial do plano, projetado no plano,
// inverte os pixels que cobre; ímpar = dentro do molde
function tceVentMask(S, f) {
  if (S._vent && S._ventF === f) return S._vent;
  const sec = S.sec, NX = sec.NX, NY = sec.NY, G = tcPlano({ f }), res = (G.X1 - G.X0) / NX, M = new Uint8Array(NX * NY), v = new THREE.Vector3();
  const O = G.O, n = G.n, u = G.u, w = G.v;
  ['aqueduto', 'v4'].forEach(id => (ITEMS[id] ? ITEMS[id].meshes : []).forEach(m => {   // o III ventrículo fica só no molde 3D: o plano inclinado do mesencéfalo pegaria o assoalho dele, fora do tronco
    if (m.userData.secao) return; m.updateMatrixWorld(true);
    const g = m.geometry, p = g.attributes.position, ix = g.index ? g.index.array : null, nt = ix ? ix.length : p.count, Q = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); const dx = v.x - O[0], dy = v.y - O[1], dz = v.z - O[2]; Q[i * 3] = ((dx * u[0] + dy * u[1] + dz * u[2]) - G.X0) / res; Q[i * 3 + 1] = (G.Y1 - (dx * w[0] + dy * w[1] + dz * w[2])) / res; Q[i * 3 + 2] = dx * n[0] + dy * n[1] + dz * n[2]; }
    for (let t = 0; t < nt; t += 3) {
      const a = ix ? ix[t] : t, b = ix ? ix[t + 1] : t + 1, c = ix ? ix[t + 2] : t + 2; if (Q[a * 3 + 2] + Q[b * 3 + 2] + Q[c * 3 + 2] <= 0) continue;
      const ax = Q[a * 3], ay = Q[a * 3 + 1], bx = Q[b * 3], by = Q[b * 3 + 1], cx = Q[c * 3], cy = Q[c * 3 + 1], ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(ar) < 1e-9) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(NX - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(NY - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) { const X = xx + 0.5, Y = yy + 0.5, w0 = ((bx - X) * (cy - Y) - (by - Y) * (cx - X)) / ar, w1 = ((cx - X) * (ay - Y) - (cy - Y) * (ax - X)) / ar; if (w0 >= 0 && w1 >= 0 && 1 - w0 - w1 > 0) M[yy * NX + xx] ^= 1; }
    }
  }));
  // costura das duas metades na linha média: fecha (pixel vazio entre dois cheios) e abre (tira pixel solto)
  for (let y = 1; y < NY - 1; y++) for (let x = 5; x < NX - 5; x++) { const k = y * NX + x; if (M[k]) continue; let e = 0, d = 0; for (let j = 1; j <= 5; j++) { if (M[k - j] === 1) e = 1; if (M[k + j] === 1) d = 1; } if (e && d) M[k] = 2; }
  for (let k = 0; k < M.length; k++) if (M[k] === 2) M[k] = 1;
  { const A = M.slice(); for (let y = 1; y < NY - 1; y++) for (let x = 1; x < NX - 1; x++) { const k = y * NX + x; if (A[k] && (A[k - 1] + A[k + 1] + A[k - NX] + A[k + NX]) < 2) M[k] = 0; }
    for (let k = 0; k < M.length; k++) if (M[k] && !(A[k - 1] && A[k + 1]) && !(A[k - NX] && A[k + NX]) && !(A[k - 1] && A[k - NX]) && !(A[k + 1] && A[k + NX])) M[k] = 0; }
  // o ventrículo também passa a valer no clique e na lista da face
  const cod = typeof bolCod === 'function' ? bolCod('v4') : 0;
  if (cod) for (let k = 0; k < M.length; k++) if (M[k] && !TCE_VENT.has(BOL_IDS[sec.id[k]])) { const atual = BOL_IDS[sec.id[k]]; if (!atual || META[atual] && (META[atual].grp === 'stem' || META[atual].grp === 'vent')) sec.id[k] = cod; else M[k] = 0; }
  S._vent = M; S._ventF = f; return M;
}
// ---- face com o ventrículo: gradiente no 2D (túnel) e buraco na textura da face 3D
function tceFurar(S, f) {
  const sec = S.sec, NX = sec.NX, NY = sec.NY, id = sec.id, cv = S.canvas; if (!cv) return;
  const M = f !== undefined ? tceVentMask(S, f).slice() : new Uint8Array(NX * NY); let tem = false;
  if (f === undefined) { for (let k = 0; k < id.length; k++) if (id[k] && TCE_VENT.has(BOL_IDS[id[k]])) M[k] = 1; }
  else {   // com a máscara: as linhas soltas do ventrículo (borda das metades na linha média) somem, com a cor e o id do vizinho
    const gx = cv.getContext('2d'), im0 = gx.getImageData(0, 0, NX, NY), E = im0.data; let mexeu = false;
    for (let k = 0; k < id.length; k++) { if (M[k] || !id[k] || !TCE_VENT.has(BOL_IDS[id[k]])) continue; let o = -1; for (const d of [-2, 2, -3, 3, -4, 4]) { const j = k + d; if (j >= 0 && j < id.length && !TCE_VENT.has(BOL_IDS[id[j]]) && !M[j]) { o = j; break; } } if (o < 0) continue; id[k] = id[o]; E[k * 4] = E[o * 4]; E[k * 4 + 1] = E[o * 4 + 1]; E[k * 4 + 2] = E[o * 4 + 2]; E[k * 4 + 3] = E[o * 4 + 3]; mexeu = true; }
    if (mexeu) gx.putImageData(im0, 0, 0);
  }
  for (let k = 0; k < M.length; k++) if (M[k]) { tem = true; break; }
  // textura da face 3D: cópia da pintura com o ventrículo transparente
  const cap = S.capCanvas || (S.capCanvas = document.createElement('canvas')); cap.width = NX; cap.height = NY;
  const g = cv.getContext('2d'), img = g.getImageData(0, 0, NX, NY), D = img.data;
  if (tem) {
    // distância à borda dentro da cavidade (chanfro em duas passadas), para o gradiente de profundidade
    const d = new Float32Array(NX * NY); for (let k = 0; k < d.length; k++) d[k] = M[k] ? 1e6 : 0;
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const k = y * NX + x; if (!M[k]) continue; let v = d[k]; if (x > 0) v = Math.min(v, d[k - 1] + 1); if (y > 0) v = Math.min(v, d[k - NX] + 1); if (x > 0 && y > 0) v = Math.min(v, d[k - NX - 1] + 1.414); if (x < NX - 1 && y > 0) v = Math.min(v, d[k - NX + 1] + 1.414); d[k] = v; }
    for (let y = NY - 1; y >= 0; y--) for (let x = NX - 1; x >= 0; x--) { const k = y * NX + x; if (!M[k]) continue; let v = d[k]; if (x < NX - 1) v = Math.min(v, d[k + 1] + 1); if (y < NY - 1) v = Math.min(v, d[k + NX] + 1); if (x < NX - 1 && y < NY - 1) v = Math.min(v, d[k + NX + 1] + 1.414); if (x > 0 && y < NY - 1) v = Math.min(v, d[k + NX - 1] + 1.414); d[k] = v; }
    const esc = 0.16 / (13 / NX);   // ~1,6 mm até o tom mais escuro
    for (let k = 0; k < d.length; k++) { if (!M[k]) continue; const t = Math.min(1, d[k] / esc), e = d[k] < 1.5;
      D[k * 4] = e ? 40 : 150 - 132 * t; D[k * 4 + 1] = e ? 90 : 214 - 158 * t; D[k * 4 + 2] = e ? 130 : 236 - 150 * t; D[k * 4 + 3] = 255; }
    g.putImageData(img, 0, 0);
  }
  const gc = cap.getContext('2d'); gc.drawImage(cv, 0, 0);
  if (tem) { const ci = gc.getImageData(0, 0, NX, NY), C = ci.data; for (let k = 0; k < M.length; k++) if (M[k]) C[k * 4 + 3] = 0; gc.putImageData(ci, 0, 0); }
  if (!S.texCap) { S.texCap = new THREE.CanvasTexture(cap); S.texCap.anisotropy = 4; if (renderer.outputEncoding) S.texCap.encoding = renderer.outputEncoding; }
  S.texCap.needsUpdate = true; if (S.tex) S.tex.needsUpdate = true;
}
const _pintarE = tcPintar;
tcPintar = function (N) { const S0 = tcFace(N); if (TCF.on && N.f !== undefined) tceVentMask(S0, N.f); const S = _pintarE(N); if (TCF.on) tceFurar(S, N.f); return S; };   // a máscara antes da pintura: a cavidade entra com a cor do ventrículo

// ---- molde ventricular (cópias das malhas do atlas, sem recorte, com sombreamento de cavidade)
const TCE_MOLDE_MAT = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, clipping: true,
  uniforms: { cA: { value: new THREE.Color('#a8e2f4') }, cB: { value: new THREE.Color('#0d3657') } },
  vertexShader: `#include <clipping_planes_pars_vertex>
varying vec3 vN; varying vec3 vV; void main(){ vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); vV = -mvPosition.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * mvPosition;
#include <clipping_planes_vertex>
}`,
  fragmentShader: `#include <clipping_planes_pars_fragment>
uniform vec3 cA; uniform vec3 cB; varying vec3 vN; varying vec3 vV; void main(){
#include <clipping_planes_fragment>
float c = abs(dot(normalize(vN), normalize(vV))); vec3 col = mix(cB, cA, pow(c, 0.7)); gl_FragColor = vec4(col, mix(0.9, 0.38, c)); }`
});
function tceMoldes() {
  if (TCE.moldes.length) return;
  ['v3', 'aqueduto', 'v4'].forEach(id => (ITEMS[id] ? ITEMS[id].meshes : []).forEach(m => {
    m.updateMatrixWorld(true); const g = new THREE.Mesh(m.geometry, TCE_MOLDE_MAT); g.matrixAutoUpdate = false; g.matrix.copy(m.matrixWorld); g.renderOrder = 10; g.userData.fonte = m; tcGrp.add(g); TCE.moldes.push(g);
  }));
}

// ---- a fatia: segundo plano, face de baixo e planos do fantasma
function tceDf(f) { const a = tcEixoF(f).V, b = tcEixoF(f + 1).V, L = Math.hypot(a[1] - b[1], a[2] - b[2]) || 0.25; return (state.tc.esp / 10) / L; }
const _at3dE = tcAtualizar3D;
tcAtualizar3D = function (N, S) {
  _at3dE(N, S);
  if (S.texCap && tcCap && tcCap.material.map !== S.texCap) { tcCap.material.map = S.texCap; tcCap.material.needsUpdate = true; }
  const esp = state.tc.esp > 0;
  // planos: a fatia vai de f (face de cima) a f2 (face de baixo)
  const nPl = esp ? 2 : 1; if (TCD.planos.length !== nPl || TCD.fantPlanos.length !== nPl) { TCD.planos.length = 1; TCD.fantPlanos.length = 1; if (esp) { TCD.planos.push(TCE.clipBaixo); TCD.fantPlanos.push(TCE.clipAbaixo); } ALLMESH.forEach(m => { if (m.material && m.material.clippingPlanes === TCD.planos) m.material.needsUpdate = true; }); if (TCD.fantasmas[0]) TCD.fantasmas[0].material.needsUpdate = true; }
  tceMoldes();
  if (!esp) { if (TCE.capBaixo) TCE.capBaixo.visible = false; tceVisMoldes(); return; }
  const f2 = Math.min(TC_F1 + 1, N.f + tceDf(N.f)), G2 = tcPlano({ f: f2 }), n2 = new THREE.Vector3().fromArray(G2.n), O2 = new THREE.Vector3().fromArray(G2.O), u2 = new THREE.Vector3().fromArray(G2.u), v2 = new THREE.Vector3().fromArray(G2.v);
  TCE.clipBaixo.normal.copy(n2); TCE.clipBaixo.constant = -n2.dot(O2);            // fica o que está acima do plano de baixo
  TCE.clipAbaixo.normal.copy(n2).multiplyScalar(-1); TCE.clipAbaixo.constant = n2.dot(O2);   // fantasma: o que está abaixo dele
  // face de baixo: resolução reduzida (vista quase sempre de lado), com o mesmo buraco
  const S2 = tcFaceF(f2, true), chave = (state.sel || '') + '|' + state.bol.paleta;
  if (S2._pintE !== chave) { tceVentMask(S2, f2); bolPintar(S2, { paleta: bolPaletaTronco(), numeros: false, lista: [], sel: state.sel }); tceFurar(S2, f2); S2._pintE = chave; }
  if (!TCE.capBaixo) { TCE.capBaixo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); tcGrp.add(TCE.capBaixo); }
  const cb = TCE.capBaixo; if (cb.material.map !== S2.texCap) { cb.material.map = S2.texCap; cb.material.needsUpdate = true; }
  cb.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u2, v2, n2)); cb.scale.set(G2.X1 - G2.X0, G2.Y1 - G2.Y0, 1);
  cb.position.copy(O2).addScaledVector(u2, (G2.X0 + G2.X1) / 2).addScaledVector(v2, (G2.Y0 + G2.Y1) / 2).addScaledVector(n2, 0.004); cb.visible = true;
  TCE.f2 = f2; TCE.S2 = S2;
  { const M = 1.1, O = new THREE.Vector3().fromArray(tcPlano(N).O), n = new THREE.Vector3().fromArray(tcPlano(N).n);
    TCE_MOLDE_PL[0].normal.copy(n).multiplyScalar(-1); TCE_MOLDE_PL[0].constant = n.dot(O.clone().addScaledVector(n, M));
    TCE_MOLDE_PL[1].normal.copy(n2); TCE_MOLDE_PL[1].constant = -n2.dot(O2.clone().addScaledVector(n2, -M));
    const quer = state.tc.b3d ? TCE_MOLDE_PL : null; if (TCE_MOLDE_MAT.clippingPlanes !== quer) { TCE_MOLDE_MAT.clippingPlanes = quer; TCE_MOLDE_MAT.needsUpdate = true; } }
  if (state.tc.b3d) tceCamera(true);
  tceVisMoldes();
};
function tceVisMoldes() { TCE.moldes.forEach(g => { g.visible = TCF.on && state.tc.molde && !!state.groupOn.stem; }); if (TCF.on && state.tc.b3d) [TCD.plano, TCD.borda].forEach(o => o && (o.visible = false)); }   // na bolacha em 3D o quadro do plano sai (a própria fatia marca a altura)
// o molde substitui os ventrículos do atlas (que seriam cortados) enquanto a navegação contínua está ligada
const _visE = applyVisibility;
applyVisibility = function () {
  _visE();
  if (TCF.on && state.tc.molde) ALLMESH.forEach(m => { if (TCE_VENT.has(m.userData.id)) m.visible = false; });
  tceVisMoldes(); if (TCE.capBaixo) TCE.capBaixo.visible = TCF.on && state.tc.esp > 0;
};
// bolacha em 3D: paredes translúcidas (núcleos e tratos aparecem atravessando a fatia) e fantasma escondido
const _apE = applyAppearance;
applyAppearance = function () {
  _apE();
  if (!(TCF.on && state.tc.b3d)) return;
  ALLMESH.forEach(m => { if (TCE_PAREDE.has(m.userData.id) && m.material && state.sel !== m.userData.id) { m.material.opacity = Math.min(m.material.opacity, 0.32); m.material.transparent = true; m.material.depthWrite = false; } });
};
function tceCamera(anima) {
  const G = tcPlano({ f: state.tc.f }), n = new THREE.Vector3().fromArray(G.n), v = new THREE.Vector3().fromArray(G.v), t = state.tc.incl * Math.PI / 180;
  // olha a face de cima, inclinada para o lado ventral: aparece a espessura da fatia
  const d = n.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, -Math.sin(t)).normalize();
  const c = TCD.c ? TCD.c.clone() : new THREE.Vector3().fromArray(G.O);
  if (TCE.f2 !== null) { const G2 = tcPlano({ f: TCE.f2 }); c.lerp(new THREE.Vector3().fromArray(G2.O).addScaledVector(v, -0.6), 0.5); }
  camGoal.target.copy(c); camGoal.dist = 14; camGoal.phi = Math.acos(Math.max(-1, Math.min(1, d.y))); camGoal.theta = Math.atan2(d.x, d.z);
  if (!anima) { cam.target.copy(camGoal.target); }
}
function setB3d(on) {
  state.tc.b3d = !!on; state.tc.fantasma = !on;
  if (on) { if (!state.tc.esp) state.tc.esp = 3; tceCamera(true); }
  else if (TCD.alvo0) { camGoal.theta = 0.9; camGoal.phi = Math.PI / 2 - 0.14; camGoal.dist = 27; camGoal.target.copy(TCD.alvo0); }
  tceOpcoes(); applyVisibility(); applyAppearance(); tcMostrarF(state.tc.f, true);
}

// ---- controles no painel do corte
function tceOpcoes() {
  const el = document.getElementById('tc2d'); if (!el) return;
  let o = el.querySelector('.tcopc');
  if (!o) {
    o = document.createElement('div'); o.className = 'tcopc';
    o.innerHTML = '<label>Espessura <input type="range" min="0" max="6" step="0.5" data-tce="esp"> <span class="v"></span></label>' +
      '<button type="button" data-tce="molde" title="Molde do III ventrículo, do aqueduto e do IV ventrículo em azul translúcido, passando pelo buraco da fatia">Molde ventricular</button>' +
      '<button type="button" data-tce="b3d" title="Olhar a fatia inclinada, com as paredes translúcidas: núcleos e tratos atravessando a fatia">Bolacha em 3D</button>' +
      '<label class="incl">Inclinação <input type="range" min="10" max="30" step="1" data-tce="incl"> <span class="vi"></span></label>';
    (el.querySelector('.tcfundo') || el.querySelector('.tct')).after(o);
    o.querySelector('[data-tce="esp"]').addEventListener('input', ev => { state.tc.esp = +ev.target.value; tceOpcoes(); applyVisibility(); tcMostrarF(state.tc.f, false); clearTimeout(TCE.tEsp); TCE.tEsp = setTimeout(() => tcMostrarF(state.tc.f, true), 200); });
    o.querySelector('[data-tce="incl"]').addEventListener('input', ev => { state.tc.incl = +ev.target.value; tceOpcoes(); tceCamera(true); marca(); });
    o.querySelector('[data-tce="molde"]').addEventListener('click', () => { state.tc.molde = !state.tc.molde; tceOpcoes(); applyVisibility(); marca(); });
    o.querySelector('[data-tce="b3d"]').addEventListener('click', () => setB3d(!state.tc.b3d));
  }
  o.hidden = !TCF.on;
  o.querySelector('[data-tce="esp"]').value = state.tc.esp; o.querySelector('.v').textContent = state.tc.esp ? state.tc.esp.toString().replace('.', ',') + ' mm' : 'plana';
  o.querySelector('[data-tce="incl"]').value = state.tc.incl; o.querySelector('.vi').textContent = state.tc.incl + '°'; o.querySelector('.incl').hidden = !state.tc.b3d;
  o.querySelector('[data-tce="molde"]').setAttribute('aria-pressed', state.tc.molde ? 'true' : 'false');
  o.querySelector('[data-tce="b3d"]').setAttribute('aria-pressed', state.tc.b3d ? 'true' : 'false');
}
const _r2dE = tcRender2D;
tcRender2D = function () { _r2dE(); tceOpcoes(); };
// ao sair da navegação contínua: desliga a bolacha em 3D
const _sairE = tcSair;
tcSair = function () { if (state.tc.b3d) { state.tc.b3d = false; state.tc.fantasma = true; } _sairE(); tceVisMoldes(); if (TCE.capBaixo) TCE.capBaixo.visible = false; };

// ---- RM: o III e o IV ventrículos do MASSP pintados como cavidade (gradiente), como no modelo
const TCE_RM_VENT = { 17: 1, 18: 1 };
const _rmDesE = tcRmDesenhar;
tcRmDesenhar = function (R, cv) {
  _rmDesE(R, cv);
  const n = R.n, L = R.lab, g = cv.getContext('2d'), im = g.getImageData(0, 0, n, n), D = im.data;
  const M = new Uint8Array(n * n); let tem = false; for (let i = 0; i < n * n; i++) if (TCE_RM_VENT[L[i]]) { M[i] = 1; tem = true; }
  if (!tem) return;
  const d = new Float32Array(n * n); for (let k = 0; k < d.length; k++) d[k] = M[k] ? 1e6 : 0;
  for (let y = 1; y < n; y++) for (let x = 1; x < n - 1; x++) { const k = y * n + x; if (M[k]) d[k] = Math.min(d[k], d[k - 1] + 1, d[k - n] + 1, d[k - n - 1] + 1.414, d[k - n + 1] + 1.414); }
  for (let y = n - 2; y >= 0; y--) for (let x = n - 2; x > 0; x--) { const k = y * n + x; if (M[k]) d[k] = Math.min(d[k], d[k + 1] + 1, d[k + n] + 1, d[k + n + 1] + 1.414, d[k + n - 1] + 1.414); }
  for (let k = 0; k < d.length; k++) { if (!M[k]) continue; const t = Math.min(1, d[k] / 14), a = 0.75; D[k * 4] = D[k * 4] * (1 - a) + (150 - 132 * t) * a; D[k * 4 + 1] = D[k * 4 + 1] * (1 - a) + (214 - 158 * t) * a; D[k * 4 + 2] = D[k * 4 + 2] * (1 - a) + (236 - 150 * t) * a; }
  g.putImageData(im, 0, 0);
};
if (/debug/.test(location.hash)) window.tceDebug = { TCE, setB3d, tceCamera, tceFurar, BOL_IDS, tceVentMask };
