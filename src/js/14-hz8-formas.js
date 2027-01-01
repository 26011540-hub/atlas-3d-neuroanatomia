/* ===== TRONCO, MEDULA, NERVOS E VIAS: ACABAMENTO =====
   - Medula junto ao bulbo: em vez do cilindro, a forma real do segmento C1 (medForma), com fissura e sulcos, saindo do contorno
     do próprio bulbo e com o H da substância cinzenta na face cortada.
   - Pedúnculos, braços dos colículos e medula com fibras finas (atributo "sombra", 14-i2-sombra-pecas.js: escurece sem mudar a cor).
   - Vias do HCP com luz: linha não tem face, então a luz vem da direção da fibra; as do fundo escurecem. */
(function () {
  const D = new THREE.Vector3(0, TRd[0], TRd[1]), E = new THREE.Vector3(0, -0.913, -0.408), NA = 120, v = new THREE.Vector3();
  const ms = ITEMS.medula.meshes; if (ms.length < 2) return;
  const c0 = new THREE.Vector3(...B(28, 0, 0.5)), sv = p => p.y * 0.913 + p.z * 0.408, s0 = sv(c0);
  // contorno do bulbo no nível 28, medido na malha
  const rb = new Float32Array(NA);
  ITEMS.bulbo.meshes.forEach(m => { m.updateMatrixWorld(true); const p = m.geometry.attributes.position, I = m.geometry.index.array; for (let i = 0; i < I.length; i++) { v.fromBufferAttribute(p, I[i]).applyMatrix4(m.matrixWorld); if (Math.abs(sv(v) - s0) > 0.1) continue; const x = v.x, y = (v.y - c0.y) * D.y + (v.z - c0.z) * D.z, k = Math.floor((Math.atan2(y, x) / (2 * Math.PI) + 1) * NA) % NA; rb[k] = Math.max(rb[k], Math.hypot(x, y)); } });
  for (let r = 0; r < 4; r++) { const T = rb.slice(); for (let k = 0; k < NA; k++) { const a = T[(k + NA - 1) % NA], b = T[(k + 1) % NA], m = (a + b) / 2; rb[k] = T[k] ? (T[k] + m) / 2 : m; } }
  // contorno da medula (C1) em coordenadas polares, na largura que ela já tinha no atlas
  const F = medF(0), ESC = 0.68 / F.a, polar = (P, k) => { const a = (k + 0.5) / NA * 2 * Math.PI, dx = Math.cos(a), dy = Math.sin(a); let m = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], de = dx * ey - dy * ex; if (Math.abs(de) < 1e-9) continue; const t = (p[0] * ey - p[1] * ex) / de, u = (p[0] * dy - p[1] * dx) / de; if (t > 0 && u >= 0 && u <= 1) m = Math.max(m, t); } return m * ESC; };
  const borda = medDuplo(F.borda), rc = Float32Array.from({ length: NA }, (_, k) => polar(borda, k));
  { const k = Math.round(NA * 0.75); [-1, 0].forEach(q => { rc[k + q] *= 0.72; }); [-2, 1].forEach(q => { rc[k + q] *= 0.9; }); const t = Math.round(NA * 0.25); [-1, 0].forEach(q => { rc[t + q] *= 0.93; }); }   // fissura mediana anterior e sulco mediano posterior
  const pos = [], som = [], idx = [], niv = lin(27.7, 36, 40);
  niv.forEach(i => { const c = BE(i, 0, 0.5 - 0.04 * smooth(28.6, 36, i)), k = smooth(28.1, 32, i); for (let j = 0; j <= NA; j++) { const q = j % NA, a = (q + 0.5) / NA * 2 * Math.PI, r = rb[q] * (i < 28.1 ? 0.97 : 0.995) * (1 - k) + rc[q] * k, y = Math.sin(a) * r; pos.push(Math.cos(a) * r, c[1] + D.y * y, c[2] + D.z * y); const fun = rc[q] / ((rc[(q + 4) % NA] + rc[(q + NA - 4) % NA]) / 2); som.push(clamp01((1 - fun) * 2.2) * k * 0.7 + (q % 3 === 0 ? 0.1 : 0)); } });
  for (let i = 0; i < niv.length - 1; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('sombra', new THREE.Float32BufferAttribute(som, 1)); g.setIndex(idx); g.computeVertexNormals();
  ms[0].geometry = g; ms[0].position.set(0, 0, 0); ms[0].rotation.set(0, 0, 0); ms[0].scale.set(1, 1, 1);
  // face cortada: substância branca, o H cinzento por cima (pela sombra, para a cor continuar a da peça) e o canal central
  const cf = BE(36, 0, 0.46), P = [], S = [], chapa = (L, h, s) => { const f = new THREE.ShapeGeometry(new THREE.Shape(L.map(q => new THREE.Vector2(q[0], q[1])))), a = f.attributes.position, i = f.index.array; for (let k = 0; k < i.length; k++) { const x = a.getX(i[k]), y = a.getY(i[k]); P.push(x, cf[1] + D.y * y + E.y * h, cf[2] + D.z * y + E.z * h); S.push(s); } };
  chapa(Array.from({ length: NA }, (_, k) => { const a = (k + 0.5) / NA * 2 * Math.PI; return [Math.cos(a) * rc[k], Math.sin(a) * rc[k]]; }), 0.001, 0);
  chapa(medDuplo(F.cinz).map(q => [q[0] * ESC, q[1] * ESC]), 0.006, 0.42); chapa(lin(0, 1 - 1 / 16, 16).map(u => [Math.cos(u * 2 * Math.PI) * 0.025, Math.sin(u * 2 * Math.PI) * 0.02]), 0.01, 0.9);
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); f.setAttribute('sombra', new THREE.Float32BufferAttribute(S, 1)); f.setIndex(P.map((_, k) => k).slice(0, P.length / 3)); f.computeVertexNormals();
  ms[1].geometry = f; ms[1].position.set(0, 0, 0); ms[1].rotation.set(0, 0, 0); ms[1].scale.set(1, 1, 1);
  ms.forEach(m => { m.updateMatrixWorld(true); sombraLiga(m); });
  META.medula.nota = 'Forma do segmento C1 desenhada pelo Mímir, saindo do contorno do bulbo da malha. As grandes vias terminam nela.';
  // fibras ao longo dos tubos (a fita tem 15 pontos por anel; o tubo, rad + 1)
  ['pedunc', 'pcs', 'pcm', 'pci', 'bracsup', 'bracinf'].forEach(id => (ITEMS[id] ? ITEMS[id].meshes : []).forEach(m => {
    const q = m.geometry, n = q.attributes.position.count, I = q.index && q.index.array; if (!I || q.attributes.sombra || m.userData.massp || m.userData.f5) return;
    const an = I[1]; if (!(an > 6 && an < 40) || n % an) return;   // só os tubos do atlas, montados em anéis
    q.setAttribute('sombra', new THREE.Float32BufferAttribute(Float32Array.from({ length: n }, (_, k) => { const j = k % an === an - 1 ? 0 : k % an; return j % 2 ? 0.2 : 0; }), 1)); sombraLiga(m);
    if (id !== 'pedunc') return;   // ponta de cima fechada: a face cortada do pedúnculo
    const p = q.attributes.position, b = n - an, P = Array.from(p.array), S = Array.from(q.attributes.sombra.array), J = Array.from(I), m3 = [0, 0, 0], c0 = P.length / 3; for (let j = 0; j < an - 1; j++) for (let d = 0; d < 3; d++) m3[d] += P[(b + j) * 3 + d] / (an - 1);
    for (let j = 0; j < an; j++) { P.push(P[(b + j) * 3], P[(b + j) * 3 + 1], P[(b + j) * 3 + 2]); S.push(0.05); } P.push(...m3); S.push(0.2); for (let j = 0; j < an - 1; j++) J.push(c0 + j, c0 + j + 1, c0 + an);
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g2.setAttribute('sombra', new THREE.Float32BufferAttribute(S, 1)); g2.setIndex(J); g2.computeVertexNormals(); m.geometry = g2;
  }));
})();
function sombraLiga(m) { const mt = m.material; m.userData.sombraOk = true; if (!mt || Object.prototype.hasOwnProperty.call(mt, 'onBeforeCompile')) return; mt.onBeforeCompile = sombraMaterial; mt.needsUpdate = true; }

/* ---- vias reais com luz ---- */
function hcpLuz(s) {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 tangente; varying vec3 vTg; varying vec3 vPv; varying float vFundo;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvTg = normalMatrix * tangente; vPv = mvPosition.xyz; vFundo = clamp( ( modelViewMatrix * vec4( 0.0, 0.5, -1.0, 1.0 ) ).z - mvPosition.z, -7.0, 7.0 ) / 7.0;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTg; varying vec3 vPv; varying float vFundo;')
    .replace('#include <color_fragment>', `#include <color_fragment>
  { vec3 T = normalize( vTg ), L = vec3( -0.5365, 0.6796, 0.5007 ), V = normalize( - vPv ); float lt = dot( L, T ), vt = dot( V, T );
    float dif = sqrt( max( 0.0, 1.0 - lt * lt ) ), esp = pow( max( 0.0, dif * sqrt( max( 0.0, 1.0 - vt * vt ) ) - lt * vt ), 22.0 );
    diffuseColor.rgb = diffuseColor.rgb * ( 0.34 + 0.72 * dif * dif ) * mix( 1.0, 0.42, smoothstep( -0.35, 0.9, vFundo ) ) + vec3( 1.0, 0.97, 0.9 ) * esp * 0.2; }`);
}
const _hcpCarrega = hcpCarregar;
hcpCarregar = function () {
  const novo = !HCP.carga, c = _hcpCarrega(); if (!novo) return c;
  return HCP.carga = c.then(r => { ALLMESH.forEach(m => { if (!m.userData.hcp || m.geometry.attributes.tangente) return;
    const P = m.geometry.attributes.position.array, T = new Int8Array(P.length); for (let i = 0; i < P.length; i += 6) { const x = P[i + 3] - P[i], y = P[i + 4] - P[i + 1], z = P[i + 5] - P[i + 2], l = 127 / (Math.hypot(x, y, z) || 1); T[i] = T[i + 3] = x * l; T[i + 1] = T[i + 4] = y * l; T[i + 2] = T[i + 5] = z * l; }
    m.geometry.setAttribute('tangente', new THREE.BufferAttribute(T, 3, true)); m.material.onBeforeCompile = hcpLuz; m.material.needsUpdate = true; }); return r; });
};

/* ---- nervos e vias à vista: os núcleos espalhados da ponte e a rede reticular atravessavam o tronco translúcido e viravam mancha ---- */
const FUNDO_TRONCO = new Set(['nupont', 'freticular', 'ctrap']);
const _visFundo = applyVisibility;
applyVisibility = function () { _visFundo(); if (state.troncoIso || (state.bol && state.bol.on) || !(state.groupOn.nc || state.groupOn.vias)) return; ALLMESH.forEach(m => { if (m.visible && FUNDO_TRONCO.has(m.userData.id) && !escolhido(m.userData.id)) m.visible = false; }); };

/* ---- bloco da medula: fibras ao longo das colunas ---- */
const _medBlocoFib = medMontarBloco;
medMontarBloco = function () {
  const antes = MED3.bloco, G = _medBlocoFib(); if (G === antes || G.userData.fibras) return G; G.userData.fibras = true;
  // cada ponto do contorno corre na vertical: o tom vem do lugar dele no plano, igual em toda a altura
  G.children.forEach(m => { const c = (MED_INFO[m.userData.id] || [])[2]; if (!m.userData.coluna || c === 'nuc') return; const p = m.geometry.attributes.position, n = p.count, S = new Float32Array(n), A = new Map(); let k = 0;
    for (let i = 0; i < n; i++) { const y = p.getY(i), h = Math.round((y / (MED_ALT * MED_K) + 0.5) * 4); let q = A.get(h); if (!q) A.set(h, q = { n: 0 }); k = q.n++; S[i] = [0, 0.16, 0.05, 0.2, 0.02, 0.13, 0.08][k % 7]; }
    m.geometry.setAttribute('sombra', new THREE.BufferAttribute(S, 1)); sombraLiga(m); });
  // raízes e nervo: fascículos
  G.children.forEach(m => { if (!/^me_(rpost|rant|nerv)$/.test(m.userData.id) || m.geometry.attributes.sombra) return; const n = m.geometry.attributes.position.count; m.geometry.setAttribute('sombra', new THREE.BufferAttribute(Float32Array.from({ length: n }, (_, i) => (i % 8 === 7 ? 0 : i % 8) % 2 ? 0.18 : 0), 1)); sombraLiga(m); });
  return G;
};
