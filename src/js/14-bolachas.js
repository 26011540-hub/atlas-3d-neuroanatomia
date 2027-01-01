/* ===== BOLACHAS: cortes coronais em 3D (remodelagem 3, fase 3) =====
   Gabarito e modelo: atlas de cortes coronais da Unicamp (12 cortes, face anterior "a" e posterior "b"); nenhuma imagem copiada.
   A face de cada corte é calculada aqui: a interseção de cada malha com o plano dá segmentos; o interior é preenchido
   linha a linha (par-ímpar); no córtex e no cerebelo, a faixa junto da superfície vira substância cinzenta e o resto, branca.
   Os planos foram escolhidos para passar pelas mesmas estruturas-chave de cada corte da Unicamp (ver GABARITO.md). */
// Planos inclinados (12/2026): as peças da Unicamp são cortadas com o alto do plano mais para a frente que no eixo z do
// modelo; com os planos retos, os cortes 4 a 9 do modelo não pegavam, juntos, putame/cápsula interna e núcleo rubro.
// Inclinação de -23 graus e posições tiradas das linhas de corte que a Unicamp desenhou sobre a peça, com ajuste fino
// pelo gabarito (ver docs/coronais_planos_24.md); todos os planos paralelos.
// As bolachas vivem num referencial próprio: x igual ao mundo, y ao longo do plano e z ao longo da normal.
const BOL_INCL = -23 * Math.PI / 180, BOL_YC = 0.5, BOL_S = Math.sin(BOL_INCL), BOL_C = Math.cos(BOL_INCL);
const BOL_N = [0, BOL_S, BOL_C], BOL_V = [0, BOL_C, -BOL_S];
const bolMundoDe = (x, y, z) => [x, BOL_YC + y * BOL_C + z * BOL_S, -y * BOL_S + z * BOL_C];   // referencial das bolachas -> mundo
const bolLocalY = (Y, Z) => (Y - BOL_YC) * BOL_C - Z * BOL_S, bolLocalZ = (Y, Z) => (Y - BOL_YC) * BOL_S + Z * BOL_C;
const BOL_Z = [4.18, 3.1, 2.14, 1.3, -0.5, -0.74, -1.16, -1.76, -2.36, -3.2, -3.86, -4.76];   // plano k (z do referencial) = face "a" do corte k+1 e face "b" do corte k
const BOL_POLO = [7.9, -8.5];   // polos frontal e occipital (fim das fatias da ponta)
const BOL_X0 = -7.3, BOL_X1 = 7.3, BOL_Y0 = -8.6, BOL_Y1 = 8.5;
const BOL_TOQUE = window.matchMedia && matchMedia('(pointer: coarse)').matches;
const BOL_RES = BOL_TOQUE ? 0.026 : 0.02, BOL_NX = Math.round((BOL_X1 - BOL_X0) / BOL_RES), BOL_NY = Math.round((BOL_Y1 - BOL_Y0) / BOL_RES);
const BOL_CINZA = 0.25, BOL_CINZA_CB = 0.13;   // espessura da faixa cinzenta: córtex cerebral e cerebelar (cm)
// itens-lâmina (superfícies abertas): no corte viram traços, não áreas
const BOL_LAMINA = { septo: 0.05, capsint: 0.12, capsext: 0.05, claustro: 0.06, capsextr: 0.05, foice: 0.05, tentorio: 0.05, foicecb: 0.04, diafragma: 0.04, alveo: 0.03 };
const BOL_FORA = { arbvida: 1 };   // o corte sagital do verme não entra
const BOL_TRONCO = { mesenc: 1, ponte: 1, bulbo: 1 };
const BOL_VIAS_OK = new Set(['v_cs', 'v_opt']);   // as vias são tubos esquemáticos, quase todas só do lado esquerdo: no corte coronal viravam manchas soltas; ficam as do gabarito
M('cbm', 'Centro branco medular do cérebro', 'cortex', '#efe7da', 'Substância branca dos hemisférios, sob o córtex: fibras de projeção (coroa radiada), de associação e comissurais. Também chamado centro semioval.', 'Ramos corticais (fibras longas) e centrais.', '');
M('cb_cbm', 'Corpo medular do cerebelo', 'stem', '#efe4d2', 'Substância branca do cerebelo, sob o córtex cerebelar; no verme, em corte sagital, forma a árvore da vida. Contém os núcleos centrais.', 'Artérias cerebelares.', '');
M('cx_cinza', 'Córtex cerebral (substância cinzenta)', 'cortex', '#a08f86', 'Camada de substância cinzenta, de 2 a 4 mm, que reveste os giros e acompanha o fundo dos sulcos. No corte, é a faixa mais escura por fora da substância branca.', 'Ramos corticais das artérias cerebrais.', '');
REF(['cbm', 'cb_cbm', 'cx_cinza'], 'Machado, Neuroanatomia Funcional, 4ª ed., cap. 7, p. 66-67; cap. 25, p. 229-232; cerebelo: cap. 5, p. 47. Gabarito: Unicamp, cortes coronais.');
const BOL_BRANCAS = /^(cc|cc_|capsint|capsext|capsextr|fornice|fimbria|alveo|comant|compost|f_|estria_t|cbm|cb_cbm|quiasma|nc\d|v_|pedunc|pcs|pcm|pci|veusup|piramide|laminaterm)/;
const bolNome = id => (META[id] ? META[id].name : id);
// um id e os seus "pais" (lobo, item que reúne partes): o lobo frontal está presente se um giro frontal estiver
const BOL_PAIS = {};
const BOL_VERME = new Set(['cb_lingula', 'cb_central', 'cb_culmen', 'cb_declive', 'cb_folium', 'cb_tuber', 'cb_piramide', 'cb_uvula', 'cb_nodulo']);
function bolPais(id) { let r = BOL_PAIS[id]; if (r) return r; r = [id]; const it = ITEMS[id], m = it && it.meshes.find(q => q.userData.id === id); if (m) { if (m.userData.lobo && META[m.userData.lobo]) r.push(m.userData.lobo); if (m.userData.pai && META[m.userData.pai] && r.indexOf(m.userData.pai) < 0) r.push(BOL_VERME.has(id) ? 'vermis' : m.userData.pai); /* lóbulo do verme pertence ao verme, não ao hemisfério */ } return (BOL_PAIS[id] = r); }

// ---- posições do mundo de cada malha, guardadas uma vez
const BOL_W = new Map();
function bolMundo(m) {
  let w = BOL_W.get(m); if (w) return w;
  m.updateMatrixWorld(true);
  const g = m.geometry, p = m.userData.cortex && m.userData.p0 ? m.userData.p0 : g.attributes.position.array, n = p.length / 3, e = m.matrixWorld.elements, P = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; P[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
  let zmin = Infinity, zmax = -Infinity; for (let i = 2; i < P.length; i += 3) { const zl = bolLocalZ(P[i - 1], P[i]); if (zl < zmin) zmin = zl; if (zl > zmax) zmax = zl; }   // ao longo da normal dos planos
  let cx = 0, cy = 0, cz = 0; for (let i = 0; i < P.length; i += 3) { cx += P[i]; cy += P[i + 1]; cz += P[i + 2]; } cx /= n; cy /= n; cz /= n;
  let r2 = 0; for (let i = 0; i < P.length; i += 3) { const d = (P[i] - cx) ** 2 + (P[i + 1] - cy) ** 2 + (P[i + 2] - cz) ** 2; if (d > r2) r2 = d; }
  w = { P, zmin, zmax, c: [cx, cy, cz], r: Math.sqrt(r2) }; BOL_W.set(m, w); return w;
}
// grupo de preenchimento: superfícies divididas em partes são preenchidas juntas
function bolChave(m) {
  const u = m.userData, s = u.side || 0;
  if (u.cortex) return 'CX' + s;
  if (u.pai === 'cerebelo' || u.pai === 'vermis') return 'CB' + u.pai + s;
  if (BOL_TRONCO[u.id] || (u.pai && BOL_TRONCO[u.pai])) return 'TE';
  if (u.pai && ITEMS[u.pai] && !ITEMS[u.pai].meshes.some(q => q.userData.id === u.pai)) return 'U' + u.pai + s;
  return 'M' + m.id;
}
// cortes do tronco no modelo realista: a oliva pregueada, o grácil, o cuneiforme e os pontinos novos no lugar dos esquemas.
// true = entra, false = sai, null = a regra comum decide
const TC_REAL = /^nu(oliva[md]?|grac|cun(ac)?|pont)$/;
function tcReal(m) { const u = m.userData; return TC_REAL.test(u.id) && MODELO.modo === 'realista' && MSP.ids.has(u.id) ? !!u.massp : null; }
function bolEntra(m) {
  const u = m.userData, id = u.id;
  if (!META[id] || BOL_FORA[id] || u.les !== undefined || u.corte || u.cortePed || u.semBolacha) return false;   // semBolacha: linhas e malhas carregadas à parte (sem triângulos para cortar)
  if (u.pai && BOL_TRONCO[u.pai]) return true;   // regiões da superfície do tronco: fazem parte do contorno do tronco
  if (u.fis || u.sulco && !/^s_/.test(id)) return false;
  if (m.geometry.type === 'CircleGeometry' || m.geometry.type === 'RingGeometry') return false;
  return true;
}

// ---- uma face: segmentos -> preenchimento -> substância cinzenta e branca
const BOL_IDS = [], BOL_IDX = {};
const bolCod = id => { if (BOL_IDX[id] === undefined) { BOL_IDX[id] = BOL_IDS.length; BOL_IDS.push(id); } return BOL_IDX[id]; };
bolCod('');   // 0 = vazio
// plano coronal padrão (as bolachas); outros planos (tronco) passam G
function bolPlanoCoronal(z) { return { O: bolMundoDe(0, 0, z), n: BOL_N, u: [1, 0, 0], v: BOL_V, X0: BOL_X0, X1: BOL_X1, Y0: BOL_Y0, Y1: BOL_Y1, RES: BOL_RES }; }
function bolSecao(z, G) {
  G = G || bolPlanoCoronal(z);
  const O = G.O, N = G.n, U = G.u, V = G.v, Ox = O[0], Oy = O[1], Oz = O[2], nx = N[0], ny = N[1], nz = N[2];
  const grupos = new Map(), laminas = [], real = G.filtro ? null : bolCbReal();
  ALLMESH.forEach(m => {
    if (G.filtro && tcReal(m) !== null ? !tcReal(m) : !bolEntra(m)) return; if (G.filtro && !G.filtro(m)) return; if (real && (m.userData.pai === 'cerebelo' || m.userData.pai === 'vermis')) return;
    if (!G.filtro && META[m.userData.id].grp === 'vias' && !BOL_VIAS_OK.has(m.userData.id)) return;
    const w = bolMundo(m); if (Math.abs((w.c[0] - Ox) * nx + (w.c[1] - Oy) * ny + (w.c[2] - Oz) * nz) > w.r) return;
    const P = w.P, I = m.geometry.index.array, own = bolCod(m.userData.id), seg = [];
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, za = (P[a] - Ox) * nx + (P[a + 1] - Oy) * ny + (P[a + 2] - Oz) * nz, zb = (P[b] - Ox) * nx + (P[b + 1] - Oy) * ny + (P[b + 2] - Oz) * nz, zc = (P[c] - Ox) * nx + (P[c + 1] - Oy) * ny + (P[c + 2] - Oz) * nz;
      if ((za > 0 && zb > 0 && zc > 0) || (za <= 0 && zb <= 0 && zc <= 0)) continue;
      const pts = [];
      const ed = (i, j, zi, zj) => { if ((zi > 0) !== (zj > 0)) { const f = zi / (zi - zj), qx = P[i] + (P[j] - P[i]) * f - Ox, qy = P[i + 1] + (P[j + 1] - P[i + 1]) * f - Oy, qz = P[i + 2] + (P[j + 2] - P[i + 2]) * f - Oz; pts.push(qx * U[0] + qy * U[1] + qz * U[2], qx * V[0] + qy * V[1] + qz * V[2]); } };
      ed(a, b, za, zb); ed(b, c, zb, zc); ed(c, a, zc, za);
      if (pts.length === 4) seg.push(pts[0], pts[1], pts[2], pts[3], own);
    }
    if (!seg.length) return;
    const lam = BOL_LAMINA[m.userData.id];
    if (lam !== undefined) { laminas.push({ seg, own, w: lam, dura: META[m.userData.id].grp === 'men' }); return; }
    const k = bolChave(m); let g = grupos.get(k); if (!g) { g = { k, seg: [], cortex: /^CX/.test(k) ? 1 : (/^CB/.test(k) ? 2 : 0), envelope: k === 'TE' || /^CB/.test(k) }; grupos.set(k, g); }
    for (let i = 0; i < seg.length; i++) g.seg.push(seg[i]);
  });
  const NX = Math.round((G.X1 - G.X0) / G.RES), NY = Math.round((G.Y1 - G.Y0) / G.RES), id = new Uint16Array(NX * NY), tipo = new Uint8Array(NX * NY);   // tipo: 1 cinzenta cerebral, 2 branca cerebral, 3 cinzenta cerebelar, 4 branca cerebelar
  const px = x => (x - G.X0) / G.RES, py = y => (G.Y1 - y) / G.RES;
  // preenche um grupo; devolve a área em pixels (para ordenar: grandes primeiro)
  // tronco: contorno desenhado, inundação por fora e o resto preenchido com a parte mais próxima (robusto a cortes de raspão e a metades abertas)
  function inunda(g) {
    const S = g.seg, borda = new Int32Array(NX * NY), fora = new Uint8Array(NX * NY);
    for (let i = 0; i < S.length; i += 5) { const x1 = px(S[i]), y1 = py(S[i + 1]), x2 = px(S[i + 2]), y2 = py(S[i + 3]), n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 2)); for (let k = 0; k <= n; k++) { const cx = x1 + (x2 - x1) * k / n, cy = y1 + (y2 - y1) * k / n; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const c = Math.floor(cx) + dc, rr = Math.floor(cy) + dr; if (c >= 0 && rr >= 0 && c < NX && rr < NY) borda[rr * NX + c] = S[i + 4] + 1; } } }
    const fila = new Int32Array(NX * NY); let h = 0, t = 0;
    for (let c = 0; c < NX; c++) { [c, (NY - 1) * NX + c].forEach(k => { if (!borda[k] && !fora[k]) { fora[k] = 1; fila[t++] = k; } }); }
    for (let rr = 0; rr < NY; rr++) { [rr * NX, rr * NX + NX - 1].forEach(k => { if (!borda[k] && !fora[k]) { fora[k] = 1; fila[t++] = k; } }); }
    while (h < t) { const k = fila[h++], c = k % NX; const viz = [c > 0 ? k - 1 : -1, c < NX - 1 ? k + 1 : -1, k - NX, k + NX]; for (let j = 0; j < 4; j++) { const q = viz[j]; if (q >= 0 && q < NX * NY && !fora[q] && !borda[q]) { fora[q] = 1; fila[t++] = q; } } }
    // dono de cada pixel de dentro: a borda mais próxima (busca em largura a partir da borda)
    const dono = new Int32Array(NX * NY), dist = new Uint16Array(NX * NY); h = 0; t = 0;
    for (let k = 0; k < NX * NY; k++) if (borda[k]) { dono[k] = borda[k]; fila[t++] = k; }
    while (h < t) { const k = fila[h++], c = k % NX; const viz = [c > 0 ? k - 1 : -1, c < NX - 1 ? k + 1 : -1, k - NX, k + NX]; for (let j = 0; j < 4; j++) { const q = viz[j]; if (q >= 0 && q < NX * NY && !fora[q] && !dono[q]) { dono[q] = dono[k]; dist[q] = dist[k] + 1; fila[t++] = q; } } }
    const faixa = Math.max(2, Math.round(0.05 / G.RES)), paiDe = {};
    for (let k = 0; k < NX * NY; k++) { const o = dono[k]; if (!o || fora[k] || dist[k] <= faixa) continue; let p = paiDe[o]; if (p === undefined) { const nm = BOL_IDS[o - 1], it = ITEMS[nm], m = it && it.meshes.find(q => q.userData.id === nm), pai = m && m.userData.pai; p = paiDe[o] = pai && BOL_TRONCO[pai] ? bolCod(pai) + 1 : o; } dono[k] = p; }
    const out = []; let area = 0;
    for (let rr = 0; rr < NY; rr++) { let c = 0; while (c < NX) { const k = rr * NX + c; if (fora[k] || !dono[k]) { c++; continue; } const o = dono[k]; let c1 = c; while (c1 + 1 < NX && !fora[rr * NX + c1 + 1] && dono[rr * NX + c1 + 1] === o) c1++; out.push(rr, c, c1, o - 1); area += c1 - c + 1; c = c1 + 1; } }
    g.spans = out; g.area = area;
  }
  // fecha contornos abertos (a malha do tronco é aberta onde foi separada do diencéfalo): liga as pontas soltas de cada cadeia
  function fecha(S) {
    const q = v => Math.round(v * 2000), chave = (x, y) => q(x) + ',' + q(y), ends = new Map();
    const conta = k => ends.set(k, (ends.get(k) || 0) + 1);
    for (let i = 0; i < S.length; i += 5) { conta(chave(S[i], S[i + 1])); conta(chave(S[i + 2], S[i + 3])); }
    // pontas soltas: aparecem uma vez só; liga-as aos pares, cada uma à mais próxima ainda livre
    const soltas = []; const vistos = new Set();
    for (let i = 0; i < S.length; i += 5) [[S[i], S[i + 1]], [S[i + 2], S[i + 3]]].forEach(p => { const k = chave(p[0], p[1]); if (ends.get(k) === 1 && !vistos.has(k)) { vistos.add(k); soltas.push([p[0], p[1], S[i + 4]]); } });
    const usada = new Uint8Array(soltas.length);
    for (let a = 0; a < soltas.length; a++) { if (usada[a]) continue; let b = -1, bd = Infinity; for (let j = 0; j < soltas.length; j++) if (j !== a && !usada[j]) { const d = Math.hypot(soltas[j][0] - soltas[a][0], soltas[j][1] - soltas[a][1]); if (d < bd) { bd = d; b = j; } } if (b < 0) break; usada[a] = usada[b] = 1; S.push(soltas[a][0], soltas[a][1], soltas[b][0], soltas[b][1], soltas[a][2]); }
  }
  function spans(g) {
    if (g.envelope) { fecha(g.seg); return inunda(g); }   // tronco e cerebelo: contornos abertos e com muitos pedaços
    const S = g.seg, rows = new Map();
    for (let i = 0; i < S.length; i += 5) {
      const y1 = py(S[i + 1]), y2 = py(S[i + 3]); if (y1 === y2) continue;
      const r0 = Math.max(0, Math.ceil(Math.min(y1, y2) - 0.5)), r1 = Math.min(NY - 1, Math.ceil(Math.max(y1, y2) - 0.5) - 1);
      for (let r = r0; r <= r1; r++) { let L = rows.get(r); if (!L) { L = []; rows.set(r, L); } L.push(i); }
    }
    const out = []; let area = 0;
    rows.forEach((L, r) => {
      const yc = r + 0.5, xs = [];
      L.forEach(i => { const x1 = px(S[i]), y1 = py(S[i + 1]), x2 = px(S[i + 2]), y2 = py(S[i + 3]); xs.push([x1 + (yc - y1) * (x2 - x1) / (y2 - y1), S[i + 4]]); });
      xs.sort((p, q) => p[0] - q[0]);
      for (let j = 0; j + 1 < xs.length; j += 2) { const c0 = Math.max(0, Math.ceil(xs[j][0] - 0.5)), c1 = Math.min(NX - 1, Math.floor(xs[j + 1][0] - 0.5)); if (c1 >= c0) { out.push(r, c0, c1, xs[j][1]); area += c1 - c0 + 1; } }
    });
    g.spans = out; g.area = area;
  }
  const lista = [...grupos.values()]; lista.forEach(spans);
  lista.sort((p, q) => (q.cortex ? 1e12 : q.area) - (p.cortex ? 1e12 : p.area));   // córtex e cerebelo primeiro, depois do maior para o menor
  let cbFeito = !real; const cbVez = () => { if (!cbFeito) { cbFeito = true; bolCbPinta(real, G, NX, NY, id, tipo); } };   // logo depois do córtex cerebral, antes do tronco e dos núcleos
  lista.forEach(g => { if (!g.cortex) cbVez(); const O = g.spans; for (let i = 0; i < O.length; i += 4) { const base = O[i] * NX; for (let c = O[i + 1]; c <= O[i + 2]; c++) { id[base + c] = O[i + 3]; tipo[base + c] = g.cortex === 1 ? 2 : (g.cortex === 2 ? 4 : 0); } } });
  cbVez();
  // faixa cinzenta: distância até a superfície (chanfro 3-4) e o rótulo da região mais próxima
  { const INF = 1e9, d = new Float32Array(NX * NY).fill(INF), lab = new Uint16Array(NX * NY);
    const semCortex = { [bolCod('cc_cut')]: 1, [bolCod('dien_wall')]: 1 };   // a parede medial cortada não tem córtex
    lista.forEach(g => { if (!g.cortex) return; const S = g.seg; for (let i = 0; i < S.length; i += 5) { if (semCortex[S[i + 4]]) continue; const x1 = px(S[i]), y1 = py(S[i + 1]), x2 = px(S[i + 2]), y2 = py(S[i + 3]), n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1))); for (let k = 0; k <= n; k++) { const c = Math.floor(x1 + (x2 - x1) * k / n), r = Math.floor(y1 + (y2 - y1) * k / n); if (c >= 0 && c < NX && r >= 0 && r < NY) { d[r * NX + c] = 0; lab[r * NX + c] = S[i + 4]; } } } });
    for (let r = 0; r < NY; r++) for (let c = 0; c < NX; c++) { const k = r * NX + c; let v = d[k], l = lab[k];
      if (c > 0 && d[k - 1] + 3 < v) { v = d[k - 1] + 3; l = lab[k - 1]; } if (r > 0) { if (d[k - NX] + 3 < v) { v = d[k - NX] + 3; l = lab[k - NX]; } if (c > 0 && d[k - NX - 1] + 4 < v) { v = d[k - NX - 1] + 4; l = lab[k - NX - 1]; } if (c < NX - 1 && d[k - NX + 1] + 4 < v) { v = d[k - NX + 1] + 4; l = lab[k - NX + 1]; } } d[k] = v; lab[k] = l; }
    for (let r = NY - 1; r >= 0; r--) for (let c = NX - 1; c >= 0; c--) { const k = r * NX + c; let v = d[k], l = lab[k];
      if (c < NX - 1 && d[k + 1] + 3 < v) { v = d[k + 1] + 3; l = lab[k + 1]; } if (r < NY - 1) { if (d[k + NX] + 3 < v) { v = d[k + NX] + 3; l = lab[k + NX]; } if (c < NX - 1 && d[k + NX + 1] + 4 < v) { v = d[k + NX + 1] + 4; l = lab[k + NX + 1]; } if (c > 0 && d[k + NX - 1] + 4 < v) { v = d[k + NX - 1] + 4; l = lab[k + NX - 1]; } } d[k] = v; lab[k] = l; }
    const gC = BOL_CINZA / G.RES * 3, gB = BOL_CINZA_CB / G.RES * 3, cbm = bolCod('cbm'), cbb = bolCod('cb_cbm');
    for (let k = 0; k < id.length; k++) {
      if (tipo[k] === 2) { if (d[k] <= gC) { tipo[k] = 1; id[k] = lab[k]; } else id[k] = cbm; }
      else if (tipo[k] === 4) { if (d[k] <= gB) { tipo[k] = 3; id[k] = lab[k]; } else id[k] = cbb; }
      else if (tipo[k] === 5) tipo[k] = 4;
    }
  }
  // lâminas: traços com espessura
  laminas.forEach(L => { const S = L.seg, rr = Math.max(1, L.w / G.RES / 2); for (let i = 0; i < S.length; i += 5) { const x1 = px(S[i]), y1 = py(S[i + 1]), x2 = px(S[i + 2]), y2 = py(S[i + 3]), n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1))); for (let k = 0; k <= n; k++) { const cx = x1 + (x2 - x1) * k / n, cy = y1 + (y2 - y1) * k / n; for (let r = Math.floor(cy - rr); r <= cy + rr; r++) for (let c = Math.floor(cx - rr); c <= cx + rr; c++) if (c >= 0 && c < NX && r >= 0 && r < NY && (c - cx) * (c - cx) + (r - cy) * (r - cy) <= rr * rr && !(L.dura && tipo[r * NX + c])) { id[r * NX + c] = L.own; tipo[r * NX + c] = 0; } } } });   // a dura (foice, tentório) só aparece nos espaços: não risca o tecido
  if (G.filtro) {   // tronco: as vias só têm malha do lado esquerdo; o corte as mostra dos dois lados, por espelho, sobre o tecido
    const via = {}, tec = {}; for (let r = 0; r < NY; r++) for (let c = NX >> 1; c < NX; c++) { const k = r * NX + c, v = id[k]; if (!v) continue; let e = via[v]; if (e === undefined) e = via[v] = META[BOL_IDS[v]] && META[BOL_IDS[v]].grp === 'vias'; if (!e) continue; const m = r * NX + NX - 1 - c, w = id[m]; if (!w) continue; let t = tec[w]; if (t === undefined) { const q = META[BOL_IDS[w]]; t = tec[w] = !!q && q.grp === 'stem' && !/^(rubro|snegra|nuoliva|nugrac|nucun|nupont|locus|flm)$/.test(BOL_IDS[w]); } if (t) id[m] = v; }
  }
  const pres = bolPres({ id, tipo, NX, NY });
  return { z, id, tipo, pres, NX, NY, G, cbReal: !!real };
}

// estruturas presentes numa face: área e ponto do rótulo (do lado esquerdo do paciente, x > 0, quando houver)
function bolPres(sec) {
  const id = sec.id, tipo = sec.tipo, NX = sec.NX, NY = sec.NY;
  const acc = {}, NOM = {}, nomes = (v, t) => { const k = v * 8 + t; return NOM[k] || (NOM[k] = bolPais(BOL_IDS[v]).concat(t === 1 ? ['cx_cinza'] : (t === 3 && !BOL_VERME.has(BOL_IDS[v]) ? ['cerebelo'] : []))); };
  for (let r = 0; r < NY; r += 2) for (let c = 0; c < NX; c += 2) { const v = id[r * NX + c]; if (!v) continue; const L = nomes(v, tipo[r * NX + c]); for (let j = 0; j < L.length; j++) { const nm = L[j], a = acc[nm] || (acc[nm] = { n: 0, sx: 0, sy: 0, nl: 0, lx: 0, ly: 0, bd: Infinity, best: null }); a.n++; a.sx += c; a.sy += r; if (c > NX / 2) { a.nl++; a.lx += c; a.ly += r; } } }
  Object.keys(acc).forEach(nm => { const a = acc[nm], usa = a.nl >= 3; a.usa = usa; a.cx = usa ? a.lx / a.nl : a.sx / a.n; a.cy = usa ? a.ly / a.nl : a.sy / a.n; });
  // pixel da própria estrutura mais perto do centro (formas em C), numa passada só
  for (let r = 0; r < NY; r += 2) for (let c = 0; c < NX; c += 2) { const v = id[r * NX + c]; if (!v) continue; const L = nomes(v, tipo[r * NX + c]); for (let j = 0; j < L.length; j++) { const a = acc[L[j]]; if (a.usa && c <= NX / 2) continue; const dd = (c - a.cx) * (c - a.cx) + (r - a.cy) * (r - a.cy); if (dd < a.bd) { a.bd = dd; a.best = [c, r]; } } }
  const pres = {};
  Object.keys(acc).forEach(nm => { const a = acc[nm]; if (a.n >= 3) pres[nm] = { area: a.n * 4, p: a.best }; });
  return pres;
}

// ---- pintura da face
const BOL_REAL = { cinza: '#7f6c62', branca: '#efe8dc', cinzaCb: '#7a675d', vent: '#3a3230', vaso: '#7b302b', nervo: '#e8decd', men: '#bdb3a6' };
// paleta "Livro": estilo dos cortes frontais de atlas (só referência de estilo; nenhuma figura copiada).
// Cinzenta em bege-rosado, branca em creme, núcleos num bege mais escuro; cor forte só em vasos, nervos e ventrículos.
const BOL_LIVRO = { cinza: '#c9a596', branca: '#f4ecdd', cinzaCb: '#b8907f', brancaCb: '#f1e4cf', nucleo: '#bf9b8c', palido: '#d9c3b5', negra: '#6a524b', rubro: '#cf968c', tronco: '#e2cdb9', vent: '#a9c3d1', plexo: '#c58d88', art: '#c4473c', ven: '#4f6fa6', nervo: '#e6c34f', men: '#b9ab99' };
function bolCorLivro(id, tipo) {
  const L = BOL_LIVRO;
  if (tipo === 1) return L.cinza; if (tipo === 2) return L.branca; if (tipo === 3) return L.cinzaCb; if (tipo === 4) return L.brancaCb;
  const g = META[id] ? META[id].grp : '';
  if (id === 'plexo') return L.plexo;
  if (g === 'vent' || /^(vlat|v3|v4|aqueduto)/.test(id)) return L.vent;
  if (g === 'art') return L.art; if (g === 'ven') return L.ven; if (g === 'men') return L.men;
  if (g === 'nc' && !/^nu/.test(id)) return L.nervo;
  if (id === 'snegra') return L.negra; if (id === 'rubro') return L.rubro; if (id === 'gpe' || id === 'gpi') return L.palido;
  if (g === 'vias' || g === 'ped' || BOL_BRANCAS.test(id)) return L.branca;
  if (BOL_TRONCO[id] || (g === 'stem' && !/^nu/.test(id))) return L.tronco;
  return L.nucleo;
}
// paleta "Por sistema" (padrão): cada sistema tem uma família de cor, e as estruturas vizinhas dentro dele têm tons
// diferentes. Córtex e substância branca ficam neutros, para os núcleos saltarem à vista. Cores escolhidas pelo Mímir.
const BOL_SIS = {
  base: ['Núcleos da base', '#3f9e63'], dien: ['Tálamo e diencéfalo', '#9a7fd6'], limb: ['Sistema límbico', '#f0a63a'], mes: ['Mesencéfalo: rubro e negra', '#d6362c'],
  comiss: ['Corpo caloso e comissuras', '#e6cd78'], proj: ['Cápsulas e fibras de projeção', '#9db8d0'], opt: ['Vias ópticas', '#f2c500'], vent: ['Ventrículos', '#58aee0'],
  tronco: ['Tronco encefálico', '#dfc094'], cereb: ['Cerebelo', '#2f9aa0'], nerv: ['Nervos e seus núcleos', '#e9c84a'], art: ['Artérias', '#d13a30'], ven: ['Veias e seios', '#35559e'], men: ['Dura-máter', '#8f877c'], cortex: ['Córtex e giros', '#c9aa9c'], branca: ['Substância branca', '#f6f0e4'] };
const BOL_SIS_COR = { caudado: '#3f9e63', putame: '#6cc587', gpe: '#23796f', gpi: '#175a5e', accumbens: '#a9d36f', claustro: '#7f8f3a', meynert: '#8cc2a0', subst_inom: '#a9cdb4',
  talamo: '#9a7fd6', hipotal: '#cf86c8', subtal: '#5840b8', cgl: '#4f68d6', cgm: '#7f93ea', pineal: '#d65a97', mamilar: '#b04aa0', aderencia: '#b7a4e2', trighab: '#d9a6d0', laminaterm: '#cf9ad0',
  hipocampo: '#f0a63a', hipo_corpo: '#f0a63a', pehipo: '#e8953a', amigdala: '#e2703a', fornice: '#d39b0c', fimbria: '#f6cb62', giroden: '#c4781a', subiculo: '#f7cf8a', alveo: '#ffe0a0', estria_t: '#b9822c', f_cingulo: '#dcb964', unco: '#eab06a', gsubcal: '#eab06a', f_mamtal: '#b9822c',
  snegra: '#2e2830', rubro: '#d6362c', colsup: '#c08a55', colinf: '#a87443', mesenc: '#ecd6b4', ponte: '#e2c69b', baseponte: '#e8cfa8', bulbo: '#d8b688', medula: '#cfa877', freticular: '#cfb691', nuoliva: '#a9743c', oliva: '#c79a63', piramide: '#8fb0cc',
  denteado: '#2f9aa0', interposito: '#5bbab5', emboliforme: '#5bbab5', globoso: '#7cc9c4', fastigial: '#1c6f7c', plexo: '#d86f8d', v_cs: '#6f93bd', v_opt: '#f2c500', cc_esplenio: '#dfc25f', cc_joelho: '#dfc25f' };
const BOL_PROJ = /^(capsint|capsext|capsextr|pedunc|piramide|v_cs|v_cn)$/;
const BOL_SIS_M = {};
function bolSistema(id) {
  let q = BOL_SIS_M[id]; if (q) return q; const g = META[id] ? META[id].grp : '';
  if (id === 'snegra' || id === 'rubro') q = 'mes';
  else if (id === 'quiasma' || id === 'nc2' || id === 'v_opt') q = 'opt';
  else if (id === 'cbm' || id === 'cb_cbm' || id === 'septo') q = 'branca';
  else if (/^(cc|cc_.*|comant|compost)$/.test(id)) q = 'comiss'; else if (BOL_PROJ.test(id)) q = 'proj';
  else if (g === 'vent' || /^(vlat|v3|v4|aqueduto)/.test(id)) q = 'vent';
  else if (g === 'art' || g === 'ven' || g === 'men') q = g;
  else if (g === 'nc') q = 'nerv';
  else if (/^cb_|^vermis$|^cerebelo$|^(denteado|interposito|emboliforme|globoso|fastigial)$/.test(id) || g === 'ped' || g === 'cereb') q = 'cereb';
  else if (g === 'limbic' || id === 'amigdala' || id === 'hipocampo' || id === 'unco' || id === 'gsubcal') q = 'limb';
  else if (g === 'deep') q = 'base'; else if (g === 'dien') q = 'dien'; else if (g === 'vias') q = 'proj'; else if (g === 'stem') q = 'tronco'; else q = 'cortex';
  return (BOL_SIS_M[id] = q);
}
function bolCorSis(id, tipo) {
  if (tipo === 1) return '#c9aa9c'; if (tipo === 2) return '#f6f0e4'; if (tipo === 3) return '#cc9f78'; if (tipo === 4) return '#f7ead2';
  if (BOL_SIS_COR[id]) return BOL_SIS_COR[id]; const q = bolSistema(id);
  if (q === 'nerv' && /^nu/.test(id)) return META[id].color; if (META[id] && META[id].grp === 'ped') return '#b7cbb0'; if (META[id] && META[id].grp === 'vias') return META[id].color;
  return BOL_SIS[q][1];
}
// cor com que a estrutura aparece na lista, nos nomes e nos números (a da paleta em uso)
function bolCorItem(id) { const g = META[id] ? META[id].grp : '', cb = /^cb_|^vermis$|^cerebelo$/.test(id) && id !== 'cb_cbm'; return bolCorDe(id, id === 'cbm' ? 2 : (id === 'cb_cbm' ? 4 : (cb ? 3 : (g === 'cortex' ? 1 : 0))), state.bol.paleta); }
const bolDeTraco = p => p === 'livro' || p === 'sistema';   // paletas sem linha dentro do córtex e da substância branca
function bolCorDe(id, tipo, paleta) {
  if (paleta === 'sistema') return bolCorSis(id, tipo);
  if (paleta === 'livro') return bolCorLivro(id, tipo);
  if (paleta === 'real') {
    if (tipo === 2 || tipo === 4) return BOL_REAL.branca;
    if (tipo === 1) return BOL_REAL.cinza; if (tipo === 3) return BOL_REAL.cinzaCb;
    const g = META[id] ? META[id].grp : '';
    if (g === 'vent' || /^(vlat|v3|v4|aqueduto)/.test(id)) return id === 'plexo' ? '#6d4140' : BOL_REAL.vent;
    if (g === 'art' || g === 'ven') return BOL_REAL.vaso;
    if (g === 'men') return BOL_REAL.men;
    if (g === 'nc' && !/^nu/.test(id) || g === 'vias' || BOL_BRANCAS.test(id)) return BOL_REAL.nervo;
    if (id === 'snegra') return '#4a3f3b'; if (id === 'rubro') return '#b58a86'; if (id === 'gpe' || id === 'gpi') return '#bfb0a2';
    return BOL_REAL.cinza;
  }
  if (tipo === 2) return '#f1ebe1'; if (tipo === 4) return '#efe4d2';
  return META[id] ? META[id].color : '#999999';
}
// ---- cerebelo real nas bolachas: superfície do córtex e superfície branca do cerebmap20 (Sereno 2020, as mesmas do modo
// Cerebelo), as duas fechadas. Dentro da primeira e fora da segunda = córtex das folhas; dentro da segunda = corpo medular.
// A malha antiga do atlas, aberta no hilo e costurada em faixas retas, só entra se a real não carregar.
function bolCbReal() { const a = typeof CBS !== 'undefined' && (CBS.malhas.leve || CBS.malhas.folhas), b = typeof CBI !== 'undefined' && CBI.branca; return a && b ? { pial: a, branca: b } : null; }
let bolCbPedido = null;
function bolCbCarregar() {
  if (bolCbReal()) return Promise.resolve();
  if (!bolCbPedido) bolCbPedido = new Promise(ok => {
    const t0 = performance.now(); if (!CBS.malhas.leve && !CBS.malhas.folhas) cbsCarregar('leve').catch(() => {}); cbiCarregarBranca();
    const ve = () => { if (bolCbReal() || performance.now() - t0 > 12000) { bolCbPedido = null; ok(); } else setTimeout(ve, 60); }; ve();
  });
  return bolCbPedido;
}
// corte de uma malha fechada: máscara par-ímpar, linha a linha; com "lobulo", devolve também o lóbulo em cada ponto do contorno
function bolMascara(m, G, NX, NY, lobulo) {
  const w = bolMundo(m), P = w.P, I = m.geometry.index.array, O = G.O, N = G.n, U = G.u, V = G.v, M = new Uint8Array(NX * NY), linhas = new Map(), cont = [];
  const D = new Float32Array(P.length / 3); for (let i = 0; i < D.length; i++) D[i] = (P[i * 3] - O[0]) * N[0] + (P[i * 3 + 1] - O[1]) * N[1] + (P[i * 3 + 2] - O[2]) * N[2];
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], c = I[t + 2], za = D[a] > 0, zb = D[b] > 0, zc = D[c] > 0; if (za === zb && zb === zc) continue;
    const q = [], ed = (i, j) => { if ((D[i] > 0) === (D[j] > 0)) return; const f = D[i] / (D[i] - D[j]), x = P[i * 3] + (P[j * 3] - P[i * 3]) * f - O[0], y = P[i * 3 + 1] + (P[j * 3 + 1] - P[i * 3 + 1]) * f - O[1], z = P[i * 3 + 2] + (P[j * 3 + 2] - P[i * 3 + 2]) * f - O[2]; q.push((x * U[0] + y * U[1] + z * U[2] - G.X0) / G.RES, (G.Y1 - (x * V[0] + y * V[1] + z * V[2])) / G.RES); };
    ed(a, b); ed(b, c); ed(c, a); if (q.length !== 4) continue;
    if (lobulo) cont.push(q[0], q[1], q[2], q[3], a);
    const y1 = q[1], y2 = q[3]; if (y1 === y2) continue;
    const r0 = Math.max(0, Math.ceil(Math.min(y1, y2) - 0.5)), r1 = Math.min(NY - 1, Math.ceil(Math.max(y1, y2) - 0.5) - 1);
    for (let r = r0; r <= r1; r++) { let L = linhas.get(r); if (!L) linhas.set(r, L = []); L.push(q[0] + (r + 0.5 - y1) * (q[2] - q[0]) / (y2 - y1)); }
  }
  linhas.forEach((L, r) => { L.sort((x, y) => x - y); for (let j = 0; j + 1 < L.length; j += 2) { const c0 = Math.max(0, Math.ceil(L[j] - 0.5)), c1 = Math.min(NX - 1, Math.floor(L[j + 1] - 0.5)); for (let c = c0; c <= c1; c++) M[r * NX + c] = 1; } });
  return { M, cont };
}
function bolCbPinta(R, G, NX, NY, id, tipo) {
  const a = bolMascara(R.pial, G, NX, NY, true), b = bolMascara(R.branca, G, NX, NY, false), A = a.M, B = b.M, L = R.pial.geometry.userData.lobulo, N = NX * NY, fila = new Int32Array(N), lab = new Uint16Array(N), CBM = bolCod('cb_cbm'); let h = 0, t = 0;
  const C = a.cont, cods = {}; const poe = (x, y, cod) => { x |= 0; y |= 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const c = x + dx, r = y + dy; if (c < 0 || r < 0 || c >= NX || r >= NY) continue; const k = r * NX + c; if (A[k] && !B[k] && !lab[k]) { lab[k] = cod; fila[t++] = k; } } };
  for (let i = 0; i < C.length; i += 5) { const nm = L ? L[C[i + 4]] : 'cerebelo', cod = cods[nm] || (cods[nm] = bolCod(META[nm] ? nm : 'cerebelo')); poe((C[i] + C[i + 2]) / 2, (C[i + 1] + C[i + 3]) / 2, cod); }
  while (h < t) { const k = fila[h++]; const c = k % NX; const v = [c > 0 ? k - 1 : -1, c < NX - 1 ? k + 1 : -1, k - NX, k + NX]; for (let j = 0; j < 4; j++) { const q = v[j]; if (q >= 0 && q < N && A[q] && !B[q] && !lab[q]) { lab[q] = lab[k]; fila[t++] = q; } } }
  let n = 0; for (let k = 0; k < N; k++) if (A[k]) { if (B[k]) { id[k] = CBM; tipo[k] = 5; } else { id[k] = lab[k] || bolCod('cerebelo'); tipo[k] = 3; } n++; }   // tipo 5: branca do cerebelo real, até a faixa cinzenta ser calculada
  return n;
}
// joga fora os cortes já calculados (o cerebelo real chegou depois deles)
function bolZerar() {
  bolCartoes.forEach(g => { if (!g) return; bolGrp.remove(g); g.children.forEach(m => { m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); }); }); bolCartoes.length = 0;
  Object.keys(BOL_CACHE).forEach(k => delete BOL_CACHE[k]); Object.keys(BOL_PINT).forEach(k => delete BOL_PINT[k]);
}
const BOL_CACHE = {};   // z -> { sec, canvas, tex }
/* ---- aparência de peça (31/12/2026) ----
   A cor continua a do livro; por cima vai só o tom do tecido: córtex mais escuro junto à superfície do giro, substância branca
   mais clara no centro, grão nos núcleos. O desenho sai no dobro da resolução, com a divisa alisada: antes os contornos eram em degraus. */
const BOL_FINO = !BOL_TOQUE;
const BOL_GRAO = (() => { const G = new Float32Array(65536); let s = 11; for (let i = 0; i < 65536; i++) { s = (s * 16807) % 2147483647; G[i] = s / 2147483647 - 0.5; } return G; })();
function bolFundo(S, NX, NY) {   // distância (em pixels, até 14) de cada ponto do córtex até a superfície do giro; guardada com a face
  if (S.sec._fundo) return S.sec._fundo; const id = S.sec.id, N = NX * NY, F = new Uint8Array(N).fill(60);
  for (let k = 0; k < N; k++) if (!id[k]) F[k] = 0;
  for (let y = 1; y < NY - 1; y++) for (let x = 1; x < NX - 1; x++) { const k = y * NX + x; if (F[k]) F[k] = Math.min(F[k], F[k - 1] + 3, F[k - NX] + 3, F[k - NX - 1] + 4, F[k - NX + 1] + 4); }
  for (let y = NY - 2; y > 0; y--) for (let x = NX - 2; x > 0; x--) { const k = y * NX + x; if (F[k]) F[k] = Math.min(F[k], F[k + 1] + 3, F[k + NX] + 3, F[k + NX + 1] + 4, F[k + NX - 1] + 4); }
  return (S.sec._fundo = F);
}
function bolTecido(S, D, NX, NY, livro, VM) {
  if (!livro) return; const id = S.sec.id, tipo = S.sec.tipo, F = bolFundo(S, NX, NY), G = BOL_GRAO;
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
    const k = y * NX + x; if (!id[k] || (VM && VM[k])) continue; const t = tipo[k]; let f = 1;
    if (t === 1 || t === 3) f = 0.86 + 0.16 * Math.min(1, F[k] / 22) + G[(y & 255) * 256 + (x & 255)] * 0.035;
    else if (t === 2 || t === 4) f = 0.955 + 0.045 * Math.min(1, Math.max(0, F[k] - 26) / 34) + G[((y >> 1) & 255) * 256 + ((x >> 1) & 255)] * 0.016;   // um pouco mais escura junto ao córtex
    else f = 1 + G[(y & 255) * 256 + (x & 255)] * 0.06;
    const o = k * 4; D[o] = Math.min(255, D[o] * f); D[o + 1] = Math.min(255, D[o + 1] * f); D[o + 2] = Math.min(255, D[o + 2] * f);
  }
}
// dobro da resolução: cada quarto de pixel pende para o vizinho daquele canto; onde tudo é igual, só copia
function bolDobra(D, E, NX, NY) {
  const A = new Uint32Array(D.buffer, D.byteOffset, NX * NY), B = new Uint32Array(E.buffer, E.byteOffset, NX * NY * 4), W2 = NX * 2;
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
    const k = y * NX + x, c = A[k], xe = x ? k - 1 : k, xd = x < NX - 1 ? k + 1 : k, yc = y ? -NX : 0, yb = y < NY - 1 ? NX : 0, o = y * 2 * W2 + x * 2;
    if (!c && !A[xe] && !A[xd] && !A[k + yc] && !A[k + yb]) continue;
    for (let q = 0; q < 4; q++) {
      const h = (q & 1 ? xd : xe), v = k + (q & 2 ? yb : yc), d = h + (q & 2 ? yb : yc), i = o + (q & 1) + (q & 2 ? W2 : 0);
      const a0 = D[k * 4 + 3], a1 = D[h * 4 + 3], a2 = D[v * 4 + 3], a3 = D[d * 4 + 3], p0 = 9 * a0, p1 = 3 * a1, p2 = 3 * a2, p3 = a3, s = p0 + p1 + p2 + p3; if (!s) continue;
      const e = i * 4; for (let n = 0; n < 3; n++) E[e + n] = (D[k * 4 + n] * p0 + D[h * 4 + n] * p1 + D[v * 4 + n] * p2 + D[d * 4 + n] * p3) / s; E[e + 3] = s / 16;
    }
  }
}
function bolPintar(S, opts) {
  const NX = S.sec.NX, NY = S.sec.NY, cv = S.canvas || (S.canvas = document.createElement('canvas'));
  cv.width = NX; cv.height = NY; const ctx = cv.getContext('2d'), img = ctx.createImageData(NX, NY), D = img.data, id = S.sec.id, tipo = S.sec.tipo;
  // a mesma cor devolve o mesmo vetor (a linha de contorno compara cores)
  const cache = {}, porHex = {}, rgb = (v, t) => { const k = v * 8 + t; let c = cache[k]; if (!c) { const hex = bolCorDe(BOL_IDS[v], t, opts.paleta); c = porHex[hex]; if (!c) { tmpC.set(hex); c = porHex[hex] = [tmpC.r * 255, tmpC.g * 255, tmpC.b * 255]; } cache[k] = c; } return c; };
  // destaque: o próprio item ou qualquer parte dele (lobo, cerebelo, córtex cinzento)
  const casa = (nm, v, t) => !!nm && (BOL_IDS[v] === nm || bolPais(BOL_IDS[v]).indexOf(nm) >= 0 || (nm === 'cx_cinza' && t === 1) || (nm === 'cerebelo' && t === 3 && !BOL_VERME.has(BOL_IDS[v])));
  const MC = {}, marcado = (nm, v, t) => { if (!nm) return false; const k = nm + '|' + v + '|' + t; let r = MC[k]; if (r === undefined) r = MC[k] = casa(nm, v, t); return r; };
  const livro = bolDeTraco(opts.paleta), LB = livro ? BOL_LIVRO : null;
  // no livro, sem linha entre giros vizinhos nem dentro da substância branca: só onde a cor muda ou entre núcleos
  const rgbL = {}, semLinha = c => c === rgbL.cinza || c === rgbL.branca || c === rgbL.cinzaCb || c === rgbL.brancaCb || c === rgbL.tronco;
  const linha = (k, q) => { const v = id[k], w = id[q]; if (v === w) return false; if (!livro) return true; if (!w) return true; const a = rgb(v, tipo[k]), b = rgb(w, tipo[q]); return !(semLinha(a) && semLinha(b)); };   // córtex, branca e tronco: passam de um ao outro sem linha
  if (livro) { rgbL.cinza = rgb(bolCod('cx_cinza'), 1); rgbL.branca = rgb(bolCod('cbm'), 2); rgbL.cinzaCb = rgb(bolCod('cerebelo'), 3); rgbL.brancaCb = rgb(bolCod('cb_cbm'), 4); rgbL.tronco = rgb(bolCod('ponte'), 0); }
  let temSel = false; if (opts.sel) { const pp = S.sec.pres[opts.sel]; temSel = !!(pp && pp.p); if (!temSel) for (const nm in S.sec.pres) if (bolPais(nm).indexOf(opts.sel) >= 0) { temSel = true; break; } }   // escolhida fora desta face: nada esmaece
  const FR = S.sec.fresta, VM = opts.vazado ? S.sec.vent : null, corFresta = livro ? [52, 44, 40] : [34, 30, 30];
  for (let k = 0; k < id.length; k++) {
    const v = id[k];
    if (!v) { if (FR && FR[k]) { D[k * 4] = corFresta[0]; D[k * 4 + 1] = corFresta[1]; D[k * 4 + 2] = corFresta[2]; D[k * 4 + 3] = 255; } continue; }   // fresta fechada: cavidade escura
    if (VM && VM[k]) { D[k * 4 + 3] = 0; continue; }   // fatia em foco: o ventrículo é um buraco, e por ele se vê o molde
    const c = rgb(v, tipo[k]); let r = c[0], g = c[1], b = c[2];
    const borda = (k % NX > 0 && linha(k, k - 1)) || (k >= NX && linha(k, k - NX)) || (livro && ((k % NX < NX - 1 && !id[k + 1]) || (k < id.length - NX && !id[k + NX]))) || (VM && ((k % NX > 0 && VM[k - 1]) || (k % NX < NX - 1 && VM[k + 1]) || (k >= NX && VM[k - NX]) || (k < id.length - NX && VM[k + NX])));   // contorno entre estruturas (no livro, também a borda externa dos dois lados)
    if (borda) { if (LB) { r = r * 0.5 + 35; g = g * 0.5 + 24; b = b * 0.5 + 20; } else { r *= 0.62; g *= 0.62; b *= 0.62; } }
    const eAlvo = marcado(opts.alvo, v, tipo[k]), eSel = !eAlvo && marcado(opts.sel, v, tipo[k]);
    if (eAlvo) { r = r + (255 - r) * 0.55; g = g + (230 - g) * 0.55; b *= 0.45; }
    else if (opts.sel && temSel) {   // com uma estrutura escolhida: ela fica na cor viva, com contorno amarelo em volta, e o resto esmaece
      const x = k % NX, perto = q => id[q] && marcado(opts.sel, id[q], tipo[q]);
      if (eSel) { if (!borda) { r = r * 0.92 + 20; g = g * 0.92 + 20; b = b * 0.92 + 12; } }
      else if ((x > 2 && perto(k - 3)) || (x < NX - 3 && perto(k + 3)) || (k >= NX * 3 && perto(k - NX * 3)) || (k < id.length - NX * 3 && perto(k + NX * 3)) || (x > 0 && perto(k - 1)) || (x < NX - 1 && perto(k + 1)) || (k >= NX && perto(k - NX)) || (k < id.length - NX && perto(k + NX))) { r = 255; g = 214; b = 40; }   // contorno por fora, para não comer as estruturas finas
      else { const l = (r * 0.3 + g * 0.59 + b * 0.11) * 0.55 + 62; r = r * 0.16 + l * 0.84; g = g * 0.16 + l * 0.84; b = b * 0.16 + l * 0.86; }
    }
    D[k * 4] = r; D[k * 4 + 1] = g; D[k * 4 + 2] = b; D[k * 4 + 3] = 255;
  }
  bolTecido(S, D, NX, NY, livro, VM);
  const FI = BOL_FINO && livro ? 2 : 1;
  if (FI === 1) ctx.putImageData(img, 0, 0); else { cv.width = NX * 2; cv.height = NY * 2; const im2 = ctx.createImageData(NX * 2, NY * 2); bolDobra(D, im2.data, NX, NY); ctx.putImageData(im2, 0, 0); ctx.setTransform(2, 0, 0, 2, 0, 0); }
  if (opts.numeros && opts.lista) {   // números do gabarito sobre a peça
    ctx.font = '600 ' + Math.round(NX / 62) + 'px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const R = NX / 95, postos = [];
    opts.lista.forEach((nm, i) => { const p = S.sec.pres[nm]; if (!p || !p.p || (opts.so && !bolEssencial(nm))) return; /* essencial: os outros números somem, mas a numeração segue a do gabarito */ const x0 = p.p[0], y0 = p.p[1]; let x = x0, y = y0;
      for (let t = 0; t < 8 && postos.some(q => Math.hypot(q[0] - x, q[1] - y) < R * 2.3); t++) { y = y0 + R * 2.4 * Math.ceil((t + 1) / 2) * (t % 2 ? -1 : 1); }
      postos.push([x, y]);
      if (y !== y0) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.lineWidth = R * 0.15; ctx.strokeStyle = 'rgba(8,14,18,.8)'; ctx.stroke(); ctx.beginPath(); ctx.arc(x0, y0, R * 0.25, 0, Math.PI * 2); ctx.fillStyle = 'rgba(8,14,18,.9)'; ctx.fill(); }
      ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fillStyle = nm === opts.sel ? '#ffd23f' : 'rgba(8,14,18,.86)'; ctx.fill(); ctx.lineWidth = R * 0.18; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      ctx.fillStyle = nm === opts.sel ? '#111' : '#fff'; ctx.fillText(String(i + 1), x, y + R * 0.06); });
  }
  if (!S.tex) { S.tex = new THREE.CanvasTexture(cv); S.tex.anisotropy = 4; S.tex.minFilter = THREE.LinearMipmapLinearFilter; if (renderer.outputEncoding) S.tex.encoding = renderer.outputEncoding; }
  S.tex.needsUpdate = true; marca();
}
// o corte do tronco segue com as cores "do atlas" (tem a própria paleta didática); a paleta "Livro" é das bolachas coronais
const bolPaletaTronco = () => (bolDeTraco(state.bol.paleta) ? 'atlas' : state.bol.paleta);
// pedaços soltos: vasos, nervos e pregas da dura cortados de raspão fora do encéfalo viram pontos "flutuando".
// Some todo pedaço pequeno longe do corpo do corte, salvo as estruturas que o gabarito da Unicamp pede nesta face.
const BOL_LONGE = 0.06;   // cm do corpo do corte: só fica o que encosta nele
function bolLimpar(sec, manter) {
  const NX = sec.NX, NY = sec.NY, id = sec.id, N = NX * NY, comp = new Int32Array(N), fila = new Int32Array(N), tam = [0];
  let nc = 0;
  for (let s = 0; s < N; s++) {   // componentes de pixels cheios (vizinhança de 8)
    if (!id[s] || comp[s]) continue; nc++; let h = 0, t = 0; fila[t++] = s; comp[s] = nc;
    while (h < t) { const k = fila[h++], c = k % NX, r = (k / NX) | 0;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const cc = c + dc, rr = r + dr; if (cc < 0 || rr < 0 || cc >= NX || rr >= NY) continue; const q = rr * NX + cc; if (id[q] && !comp[q]) { comp[q] = nc; fila[t++] = q; } } }
    tam.push(t);
  }
  const maior = Math.max(0, ...tam), corpo = tam.map(a => a >= maior * 0.02);   // corpo do corte: os pedaços grandes
  // distância (em pixels, até BOL_LONGE) ao corpo do corte
  const D = Math.round(BOL_LONGE / sec.G.RES), dist = new Uint16Array(N).fill(65535); let h = 0, t = 0;
  for (let k = 0; k < N; k++) if (comp[k] && corpo[comp[k]]) { dist[k] = 0; fila[t++] = k; }
  while (h < t) { const k = fila[h++], c = k % NX; if (dist[k] >= D) continue; const viz = [c > 0 ? k - 1 : -1, c < NX - 1 ? k + 1 : -1, k - NX, k + NX]; for (let j = 0; j < 4; j++) { const q = viz[j]; if (q >= 0 && q < N && dist[q] === 65535) { dist[q] = dist[k] + 1; fila[t++] = q; } } }
  const perto = new Uint8Array(nc + 1), guarda = new Uint8Array(nc + 1);
  for (let k = 0; k < N; k++) { const p = comp[k]; if (!p || corpo[p]) continue; if (dist[k] < 65535) perto[p] = 1; const nm = BOL_IDS[id[k]]; if (manter.has(nm) || bolPais(nm).some(x => manter.has(x))) guarda[p] = 1; }
  let tirados = 0;
  for (let k = 0; k < N; k++) { const p = comp[k]; if (p && !corpo[p] && !perto[p] && !guarda[p]) { id[k] = 0; sec.tipo[k] = 0; tirados++; } }
  if (tirados) Object.keys(sec.pres).forEach(nm => { const pp = sec.pres[nm].p; if (pp && !id[pp[1] * NX + pp[0]]) delete sec.pres[nm]; });   // rótulos que caíam num pedaço tirado
  sec.limpos = tirados;
  // caixa do corpo do corte (sem os pedaços afastados que ficaram pelo gabarito): usada para enquadrar
  let c0 = NX, c1 = 0, r0 = NY, r1 = 0; for (let k = 0; k < N; k++) { const p = comp[k]; if (!p || !corpo[p] || !id[k]) continue; const c = k % NX, r = (k / NX) | 0; if (c < c0) c0 = c; if (c > c1) c1 = c; if (r < r0) r0 = r; if (r > r1) r1 = r; }
  if (c1 >= c0) sec.caixa = { c0, c1, r0, r1 };
}
// ---- C4: ventrículos vazados e frestas
// Cavidade de cada face: as malhas dos ventrículos são em parte abertas (metades na linha média), e o preenchimento
// comum falha nelas. Aqui a cavidade sai por paridade: cada triângulo do lado posterior do plano, projetado no plano,
// inverte os pixels que cobre; ímpar = dentro (o mesmo método do corte do tronco, Parte C, Etapa 3).
const bolEVent = m => { const u = m.userData, id = u.id, g = META[id] ? META[id].grp : (u.pai && META[u.pai] ? META[u.pai].grp : ''); return g === 'vent' && id !== 'plexo' && !u.semBolacha && !!m.geometry.index; };
function bolVentMask(sec, z) {
  const NX = sec.NX, NY = sec.NY, G = sec.G, M = new Uint8Array(NX * NY), DONO = new Uint16Array(NX * NY);
  // o ventrículo lateral vem em pedaços abertos (cornos e parte central) que só juntos fecham: a paridade é do conjunto;
  // cada pedaço sozinho inventava cavidade na substância branca
  const juntos = new Map();
  ALLMESH.forEach(m => {
    if (!bolEVent(m)) return; const w = bolMundo(m), lat = /^vlat/.test(m.userData.id); if (lat ? z > w.zmax : (z < w.zmin || z > w.zmax)) return;
    const P = w.P, I = m.geometry.index.array, n = P.length / 3, Q = new Float32Array(n * 3), cod = bolCod(m.userData.id), ch = lat ? 'vlat' + (m.userData.side || 0) : null; let T = ch && juntos.get(ch) ? juntos.get(ch).T : new Uint8Array(NX * NY); if (ch) { if (!juntos.has(ch)) juntos.set(ch, { T, cods: [] }); juntos.get(ch).cods.push(cod); }
    for (let i = 0; i < n; i++) { Q[i * 3] = (P[i * 3] - G.X0) / G.RES; Q[i * 3 + 1] = (G.Y1 - bolLocalY(P[i * 3 + 1], P[i * 3 + 2])) / G.RES; Q[i * 3 + 2] = z - bolLocalZ(P[i * 3 + 1], P[i * 3 + 2]); }
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t], b = I[t + 1], c = I[t + 2]; if (Q[a * 3 + 2] + Q[b * 3 + 2] + Q[c * 3 + 2] <= 0) continue;   // só a parte de trás do plano
      const ax = Q[a * 3], ay = Q[a * 3 + 1], bx = Q[b * 3], by = Q[b * 3 + 1], cx = Q[c * 3], cy = Q[c * 3 + 1], ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(ar) < 1e-9) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(NX - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(NY - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) { const X = xx + 0.5, Y = yy + 0.5, w0 = ((bx - X) * (cy - Y) - (by - Y) * (cx - X)) / ar, w1 = ((cx - X) * (ay - Y) - (cy - Y) * (ax - X)) / ar; if (w0 >= 0 && w1 >= 0 && 1 - w0 - w1 >= 0) T[yy * NX + xx] ^= 1; }
    }
    if (!ch) for (let k = 0; k < T.length; k++) if (T[k]) { M[k] = 1; DONO[k] = cod; }
  });
  juntos.forEach(({ T, cods }) => {   // dono de cada pixel: o pedaço que já estava no corte ali; nos buracos, o do vizinho mais próximo na linha
    const eh = new Set(cods); let ult = cods[0];
    for (let k = 0; k < T.length; k++) if (T[k]) { if (eh.has(sec.id[k])) ult = sec.id[k]; M[k] = 1; DONO[k] = ult; }
  });
  // costura na linha média (vazio entre dois cheios a até 5 px) e tira pixels soltos
  for (let y = 0; y < NY; y++) for (let x = 5; x < NX - 5; x++) { const k = y * NX + x; if (M[k]) continue; let e = 0, d = 0; for (let j = 1; j <= 5; j++) { if (M[k - j] === 1) e = k - j; if (M[k + j] === 1) d = 1; } if (e && d) { M[k] = 2; DONO[k] = DONO[e]; } }
  for (let k = 0; k < M.length; k++) if (M[k] === 2) M[k] = 1;
  const A = M.slice(); for (let y = 1; y < NY - 1; y++) for (let x = 1; x < NX - 1; x++) { const k = y * NX + x; if (A[k] && (A[k - 1] + A[k + 1] + A[k - NX] + A[k + NX]) < 2) M[k] = 0; }
  // a cavidade vale no clique e na lista; não invade tecido de outra estrutura (núcleo, fórnice, septo, plexo)
  let n = 0; for (let k = 0; k < M.length; k++) { if (!M[k]) continue; const atual = BOL_IDS[sec.id[k]], g = atual && META[atual] ? META[atual].grp : ''; if (!atual || g === 'vent' && atual !== 'plexo' || sec.tipo[k] === 2 || (sec.cbReal && sec.tipo[k] >= 3)) { sec.id[k] = DONO[k]; sec.tipo[k] = 0; n++; } else M[k] = 0; }
  sec.vent = M; sec.nVent = n;
}
// frestas: vazios fechados dentro do corte (não ligados à borda da imagem) que não são ventrículo, como o espaço
// entre o lobo occipital, o tentório e o cerebelo que o modelo deixa; viram "cavidade" de fundo escuro
function bolFrestas(sec) {
  const NX = sec.NX, NY = sec.NY, id = sec.id, N = NX * NY, fora = new Uint8Array(N), fila = new Int32Array(N); let h = 0, t = 0;
  const pega = k => { if (!id[k] && !fora[k]) { fora[k] = 1; fila[t++] = k; } };
  for (let c = 0; c < NX; c++) { pega(c); pega((NY - 1) * NX + c); } for (let r = 0; r < NY; r++) { pega(r * NX); pega(r * NX + NX - 1); }
  while (h < t) { const k = fila[h++], c = k % NX; if (c > 0) pega(k - 1); if (c < NX - 1) pega(k + 1); if (k >= NX) pega(k - NX); if (k < N - NX) pega(k + NX); }
  // cada vazio fechado é classificado pelo que tem em volta:
  // - quase só cerebelo: é o miolo do cerebelo (a malha é aberta no hilo); vira corpo medular, e só a faixa junto da
  //   cavidade do IV ventrículo continua ventrículo;
  // - encosta bastante em ventrículo, ou é pequeno: é o próprio ventrículo (o III, de metades abertas, fica assim);
  // - o resto (cisternas, espaço sob o tentório): fresta.
  const F = new Uint8Array(N), comp = new Int32Array(N), VM = sec.vent || new Uint8Array(N); let n = 0, nv = 0, nc = 0;
  const ventDe = v => { const q = BOL_IDS[v]; return !!q && META[q] && META[q].grp === 'vent' && q !== 'plexo'; };
  const CBM = bolCod('cb_cbm'), DEN = new Set(['denteado', 'emboliforme', 'globoso', 'fastigial', 'interposito', 'pcm', 'pcs', 'pci'].map(bolCod)), PEQ = 0.3 / (sec.G.RES * sec.G.RES), FV = Math.round(0.2 / sec.G.RES), dv = new Uint16Array(N);
  // o hilo do cerebelo às vezes fica aberto por uma fresta de poucos pixels: a inundação de fora é refeita com as passagens
  // estreitas junto do cerebelo fechadas; o vão que só assim fica fechado conta como miolo se encosta nos núcleos
  const aberto = fora.slice(); if (!sec.cbReal) {
    const bar = new Uint8Array(N), rb = Math.max(2, Math.round(0.07 / sec.G.RES));
    for (let y = rb; y < NY - rb; y++) for (let x = rb; x < NX - rb; x++) { const k = y * NX + x; if (!id[k] || sec.tipo[k] < 3) continue; if (id[k - 1] && id[k + 1] && id[k - NX] && id[k + NX]) continue; for (let dy = -rb; dy <= rb; dy++) for (let dx = -rb; dx <= rb; dx++) if (dx * dx + dy * dy <= rb * rb) bar[k + dy * NX + dx] = 1; }
    const g = new Uint8Array(N); let a = 0, b = 0; const bota = k => { if (!id[k] && !bar[k] && !g[k]) { g[k] = 1; fila[b++] = k; } };
    for (let c = 0; c < NX; c++) { bota(c); bota((NY - 1) * NX + c); } for (let y = 0; y < NY; y++) { bota(y * NX); bota(y * NX + NX - 1); }
    while (a < b) { const k = fila[a++], c = k % NX; if (c > 0) bota(k - 1); if (c < NX - 1) bota(k + 1); if (k >= NX) bota(k - NX); if (k < N - NX) bota(k + NX); }
    for (let passo = 0, fim = b, ini = 0; passo < rb + 1; passo++) { for (let j = ini; j < fim; j++) { const k = fila[j], c = k % NX; [c > 0 ? k - 1 : -1, c < NX - 1 ? k + 1 : -1, k - NX, k + NX].forEach(q => { if (q >= 0 && q < N && !id[q] && !g[q]) { g[q] = 1; fila[b++] = q; } }); } ini = fim; fim = b; }   // devolve a margem tirada
    for (let k = 0; k < N; k++) fora[k] = g[k];
  }
  for (let s0 = 0; s0 < N; s0++) {
    if (id[s0] || fora[s0] || comp[s0]) continue; nc++; h = 0; t = 0; fila[t++] = s0; comp[s0] = nc; let dono = 0, bV = 0, bC = 0, bT = 0, bX = 0, bD = 0, nAb = aberto[s0];
    while (h < t) { const k = fila[h++], c = k % NX; const viz = [c > 0 ? k - 1 : -1, c < NX - 1 ? k + 1 : -1, k >= NX ? k - NX : -1, k < N - NX ? k + NX : -1];
      for (let j = 0; j < 4; j++) { const q = viz[j]; if (q < 0) continue; if (!id[q]) { if (!fora[q] && !comp[q]) { comp[q] = nc; fila[t++] = q; nAb += aberto[q]; } } else { bT++; if (DEN.has(id[q])) bD++; if (ventDe(id[q])) { bV++; if (!dono) dono = id[q]; } else if (sec.tipo[q] >= 3 || DEN.has(id[q])) bC++; else if (sec.tipo[q] > 0) bX++; } } }
    if (nAb && bD < 12) continue;   // não é fechado de verdade: continua fundo
    if (!sec.cbReal && t > PEQ && bC > bT * 0.4 && bX < bT * 0.08) {   // miolo do cerebelo
      const L = fila.slice(0, t); let a = 0, b = 0; const R = new Int32Array(t);
      for (let j = 0; j < t; j++) { const k = L[j]; if (dono && ((k % NX > 0 && VM[k - 1]) || (k % NX < NX - 1 && VM[k + 1]) || VM[k - NX] || VM[k + NX])) { dv[k] = 1; R[b++] = k; } }
      while (a < b) { const k = R[a++]; if (dv[k] >= FV) continue; [k - 1, k + 1, k - NX, k + NX].forEach(q => { if (q >= 0 && q < N && comp[q] === nc && !id[q] && !dv[q]) { dv[q] = dv[k] + 1; R[b++] = q; } }); }
      for (let j = 0; j < t; j++) { const k = L[j]; if (dv[k]) { id[k] = dono; sec.tipo[k] = 0; VM[k] = 1; nv++; } else { id[k] = CBM; sec.tipo[k] = 4; } }
      continue;
    }
    if (nAb) continue;
    const ehVent = dono && (t <= PEQ || bV > bT * 0.35);
    for (let j = 0; j < t; j++) { const k = fila[j]; if (ehVent) { id[k] = dono; sec.tipo[k] = 0; VM[k] = 1; nv++; } else { F[k] = 1; n++; } }
  }
  sec.vent = VM; sec.fresta = F; sec.nFresta = n; sec.nVent = (sec.nVent || 0) + nv;
}
// faces prontas: calcular as 12 na hora travava a tela por 7 s num computador e bem mais num celular. Elas vêm de
// models/cortes_coronais.bin (sequências [símbolo, comprimento] em varint) e .json (tabela de cada face), gravados por
// bolExportar() no navegador (ver ESTADO.md). Se faltarem, o cálculo antigo continua valendo.
const BOL_PRONTO = { ix: null, buf: null, carga: null };
function bolProntoCarregar() {
  return BOL_PRONTO.carga || (BOL_PRONTO.carga = Promise.all([fetch('models/cortes_coronais.json').then(r => r.ok ? r.json() : Promise.reject(new Error(r.status))), fetch('models/cortes_coronais.bin').then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status)))])
    .then(([ix, b]) => { BOL_PRONTO.ix = ix; BOL_PRONTO.buf = new Uint8Array(b); }).catch(e => { console.warn('cortes prontos', e); }));
}
function bolProntoFace(z) {
  const F = BOL_PRONTO.ix && BOL_PRONTO.ix.faces[z]; if (!F) return null;
  const n = F.NX * F.NY, id = new Uint16Array(n), tipo = new Uint8Array(n), vent = new Uint8Array(n), fresta = new Uint8Array(n), U = BOL_PRONTO.buf, T = F.simb.map(q => [bolCod(q[0]), q[1], q[2], q[3]]);
  let p = F.de, k = 0; const v = () => { let r = 0, s = 0, b; do { b = U[p++]; r |= (b & 127) << s; s += 7; } while (b & 128); return r; };
  while (k < n) { const t = T[v()], f = k + v(); if (t[0]) id.fill(t[0], k, f); if (t[1]) tipo.fill(t[1], k, f); if (t[2]) vent.fill(1, k, f); if (t[3]) fresta.fill(1, k, f); k = f; }
  return Object.assign({ z, id, tipo, vent, fresta, NX: F.NX, NY: F.NY, cbReal: true, pronta: true, G: Object.assign(bolPlanoCoronal(+z), { RES: (BOL_X1 - BOL_X0) / F.NX }) }, F.resto);
}
// grava as faces (só em desenvolvimento): devolve { ix, buf }
function bolExportar() {
  const faces = {}, out = []; const v = x => { while (x > 127) { out.push((x & 127) | 128); x >>>= 7; } out.push(x); };
  BOL_Z.forEach(z => {
    const s = bolFace(z).sec, n = s.id.length, M = new Map(), simb = [], de = out.length;
    const cod = k => { const q = s.id[k] + '|' + s.tipo[k] + '|' + (s.vent && s.vent[k] ? 1 : 0) + '|' + (s.fresta && s.fresta[k] ? 1 : 0); let r = M.get(q); if (r === undefined) { r = simb.length; M.set(q, r); simb.push([BOL_IDS[s.id[k]], s.tipo[k], s.vent && s.vent[k] ? 1 : 0, s.fresta && s.fresta[k] ? 1 : 0]); } return r; };
    let k = 0; while (k < n) { const c = cod(k); let f = k + 1; while (f < n && s.id[f] === s.id[k] && s.tipo[f] === s.tipo[k] && (!s.vent || s.vent[f] === s.vent[k]) && (!s.fresta || s.fresta[f] === s.fresta[k])) f++; v(c); v(f - k); k = f; }
    faces[z] = { NX: s.NX, NY: s.NY, de, simb, resto: { pres: s.pres, nVent: s.nVent, limpos: s.limpos, caixa: s.caixa, nFresta: s.nFresta } };
  });
  return { ix: { faces }, buf: new Uint8Array(out) };
}
function bolFace(z) {
  let S = BOL_CACHE[z];
  if (!S) { const pr = bolProntoFace(z); if (pr) return (BOL_CACHE[z] = { sec: pr }); }
  if (!S) {
    const t0 = performance.now(); S = BOL_CACHE[z] = { sec: bolSecao(z) };
    const i = BOL_Z.indexOf(z), manter = new Set([].concat(GAB[i] ? GAB[i].a : [], GAB[i - 1] ? GAB[i - 1].b : []));   // plano i: face a do corte i+1 e face b do corte i
    if (i >= 0) { bolVentMask(S.sec, z); bolLimpar(S.sec, manter); bolFrestas(S.sec); S.sec.pres = bolPres(S.sec); }   // presença refeita depois das cavidades e da limpeza
    TEMPOS['face_' + z] = Math.round(performance.now() - t0);
  }
  return S;
}
// pintura de cada face: o plano k é a face "a" do corte k+1 e a face "b" do corte k, com números diferentes;
// cada uma tem a sua tela (antes dividiam uma só, e cada troca de fatia repintava as 24 faces: ~0,5 s travado)
const BOL_PINT = {};
function bolPint(z, face) { const k = z + face; return BOL_PINT[k] || (BOL_PINT[k] = { sec: bolFace(z).sec }); }
// pinta só se algo da pintura mudou; devolve true se pintou
function bolPintarC(P, opts) {
  const chave = [opts.paleta, opts.numeros ? 1 : 0, opts.sel || '', opts.alvo || '', (opts.lista || []).join(','), opts.so || '', opts.vazado ? 1 : 0, opts.estilo || ''].join('|');
  if (P.tex && P._chave === chave) return false;
  P._chave = chave; bolPintar(P, opts); return true;
}

// ---- cena das bolachas: fatias separadas (cartões com as duas faces e a borda) e fatia em foco (malhas cortadas de verdade)
const bolGrp = new THREE.Group(); bolGrp.visible = false; scene.add(bolGrp);
bolGrp.rotation.x = -BOL_INCL; bolGrp.position.set(0, BOL_YC, 0);   // o grupo das bolachas é o referencial inclinado
const BOL_W2 = BOL_X1 - BOL_X0, BOL_H2 = BOL_Y1 - BOL_Y0, BOL_CX = (BOL_X0 + BOL_X1) / 2, BOL_CY = (BOL_Y0 + BOL_Y1) / 2;
function bolPlano(tex, verso) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(BOL_W2, BOL_H2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.5, side: THREE.FrontSide }));
  if (verso) { m.rotation.y = Math.PI; const t = tex.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; m.material.map = t; }
  return m;
}
// borda do cartão: quadrados em marcha sobre a máscara da face
function bolBorda(sec, esp) {
  const NX = sec.NX, NY = sec.NY, id = sec.id, P = 3, pos = [];
  const cheio = (c, r) => c >= 0 && r >= 0 && c < NX && r < NY && id[r * NX + c] > 0 ? 1 : 0;
  const RX = (BOL_X1 - BOL_X0) / NX, RY = (BOL_Y1 - BOL_Y0) / NY, X = c => BOL_X0 + c * RX - BOL_CX, Y = r => BOL_Y1 - r * RY - BOL_CY;
  for (let r = -P; r < NY; r += P) for (let c = -P; c < NX; c += P) {
    const a = cheio(c, r), b = cheio(c + P, r), d = cheio(c + P, r + P), e = cheio(c, r + P), k = a + b * 2 + d * 4 + e * 8; if (k === 0 || k === 15) continue;
    const T = [c + P / 2, r], R = [c + P, r + P / 2], B = [c + P / 2, r + P], L = [c, r + P / 2];
    const segs = { 1: [L, T], 2: [T, R], 3: [L, R], 4: [R, B], 5: [L, T, R, B], 6: [T, B], 7: [L, B], 8: [B, L], 9: [B, T], 10: [T, R, B, L], 11: [B, R], 12: [R, L], 13: [R, T], 14: [T, L] }[k];
    for (let s = 0; s < segs.length; s += 2) { const p = segs[s], q = segs[s + 1], x1 = X(p[0]), y1 = Y(p[1]), x2 = X(q[0]), y2 = Y(q[1]); pos.push(x1, y1, esp, x2, y2, esp, x2, y2, -esp, x1, y1, esp, x2, y2, -esp, x1, y1, -esp); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#cdb6a6', roughness: 0.8, side: THREE.DoubleSide }));
}
const bolCartoes = [];   // um por corte (1 a 12)
const bolFoco = { frente: null, tras: null };
const BOL_ESP = 0.09;
const bolMeio = n => n < 12 ? (BOL_Z[n - 1] + BOL_Z[n]) / 2 : (BOL_Z[11] + BOL_POLO[1]) / 2;
const bolFaces = n => ({ a: BOL_Z[n - 1], b: n < 12 ? BOL_Z[n] : null });
function bolMontarCartao(n) {
  if (bolCartoes[n]) return bolCartoes[n];
  const f = bolFaces(n), A = bolPint(f.a, 'a'), B = f.b !== null ? bolPint(f.b, 'b') : null, opt = bolOpts(n);
  bolPintarC(A, opt.a); if (B) bolPintarC(B, opt.b);
  const g = new THREE.Group(); g.userData.n = n;
  const fa = bolPlano(A.tex, false); fa.position.set(BOL_CX, BOL_CY, BOL_ESP + 0.002); fa.userData = { bol: n, face: 'a' }; g.add(fa);
  const fb = bolPlano((B || A).tex, true); fb.position.set(BOL_CX, BOL_CY, -BOL_ESP - 0.002); fb.userData = { bol: n, face: B ? 'b' : 'a' };
  if (!B) { fb.material = new THREE.MeshBasicMaterial({ map: fb.material.map, transparent: true, alphaTest: 0.5, color: '#cdb6a6' }); }   // a última fatia só tem a face anterior
  g.add(fb);
  const bd = bolBorda(A.sec, BOL_ESP); bd.position.set(BOL_CX, BOL_CY, 0); bd.userData = { bol: n, face: 'borda' }; g.add(bd);
  bolGrp.add(g); bolCartoes[n] = g; return g;
}

// ---- estado e opções
state.bol = { on: false, n: 3, foco: false, face: 'a', zona: 'tudo', paleta: 'sistema', rot: 'nomes', detalhe: 'essencial', vazado: true, abre: 0, quiz: null, hover: null };
Object.defineProperty(state.bol, 'numeros', { get() { return this.rot === 'numeros'; } });   // números do gabarito pintados na peça
function bolLista(n, face) { const c = GAB[n - 1]; if (!c) return []; const f = bolFaces(n), z = face === 'b' ? f.b : f.a; if (z === null) return []; const S = BOL_CACHE[z]; const ids = (face === 'b' ? c.b : c.a).length ? (face === 'b' ? c.b : c.a) : []; return S ? ids.filter(id => S.sec.pres[id] && S.sec.pres[id].p) : ids; }
function bolOpts(n) {
  const B = state.bol, q = B.quiz;
  const o = face => ({ paleta: B.paleta, numeros: false, lista: bolLista(n, face), so: B.detalhe === 'essencial' ? 'ess' : '', vazado: B.foco && B.vazado, sel: n === B.n ? (B.hover || state.sel) : null, alvo: q && n === B.n && q.face === face ? q.alvo : undefined });
  return { a: o('a'), b: o('b') };
}
function bolRepintar(n) {
  if (state.bol.foco && n !== state.bol.n) return;   // na fatia em foco os outros cartões estão escondidos: repinta ao voltar para "Todas separadas"
  const f = bolFaces(n), o = bolOpts(n), Pa = BOL_PINT[f.a + 'a'], Pb = f.b !== null ? BOL_PINT[f.b + 'b'] : null;
  let mudou = false;
  if (Pa && Pa.tex) mudou = bolPintarC(Pa, o.a) || mudou;
  if (Pb && Pb.tex) mudou = bolPintarC(Pb, o.b) || mudou;
  if (!mudou) return;
  // as texturas do verso são cópias: avisa que a imagem mudou
  const c = bolCartoes[n]; if (c) c.children.forEach(ch => { if (ch.material && ch.material.map && ch.rotation.y) ch.material.map.needsUpdate = true; });
  if (bolFoco.tras && bolFoco.tras.material.map) bolFoco.tras.material.map.needsUpdate = true;
  marca();
}
function bolRepintarTudo() { for (let n = 1; n <= 12; n++) if (bolCartoes[n]) bolRepintar(n); }

// "Todas separadas" com as faces prontas: um cartão por vez, sem travar a página
let bolTodasT = 0;
function bolMontarTodas() {
  if (bolTodasT) return;
  const passo = () => { bolTodasT = 0; const B = state.bol; if (!B.on || B.foco) return; let n = 0; for (let d = 0; d < 12 && !n; d++) for (const q of [B.n + d, B.n - d]) if (q >= 1 && q <= 12 && !bolCartoes[q]) { n = q; break; }
    if (!n) { bolRepintarTudo(); return; } bolMontarCartao(n); bolLayout(); marca(); bolTodasT = setTimeout(passo, 16); };
  bolTodasT = setTimeout(passo, 16);
}
// fatiar aos poucos, sem travar a página
let bolFila = null;
function bolPreparar(fim) {
  const status = document.getElementById('bolStatus');
  if (!BOL_PRONTO.ix && !BOL_PRONTO.falhou) { if (status) status.textContent = 'Abrindo os cortes…'; bolProntoCarregar().then(() => { if (!BOL_PRONTO.ix) BOL_PRONTO.falhou = true; if (state.bol.on) bolPreparar(fim); }); return; }
  if (BOL_PRONTO.ix) {   // faces prontas: monta só a fatia em foco (as outras quando forem pedidas) ou, em "Todas separadas", uma por quadro
    if (state.bol.abrirFoco) { state.bol.abrirFoco = false; state.bol.foco = true; state.bol.abre = 0; }
    if (status) status.textContent = ''; bolMontarCartao(state.bol.n); bolCamera(); if (fim) fim(); else bolAplicar();
    if (!state.bol.foco) bolMontarTodas(); return;
  }
  if (bolFila) return; const todos = []; for (let n = 1; n <= 12; n++) todos.push(n);
  const ordem = [state.bol.n].concat(todos.filter(n => n !== state.bol.n));
  if (bolCbReal() && Object.values(BOL_CACHE).some(S => !S.sec.cbReal)) bolZerar();
  bolFila = ordem.slice();
  const passo = () => {
    if (!bolFila.length) { bolFila = null; if (status) status.textContent = ''; bolLayout(); if (fim) fim(); return; }
    const n = bolFila.shift(); bolMontarCartao(n); if (state.bol.abrirFoco && n === state.bol.n) { state.bol.abrirFoco = false; state.bol.foco = true; state.bol.abre = 0; bolCamera(); bolAplicar(); renderInfo(); } if (status) status.textContent = 'Fatiando… ' + (12 - bolFila.length) + '/12'; bolLayout(); marca();
    setTimeout(passo, 0);
  };
  if (bolCbReal()) return passo();
  if (status) status.textContent = 'Carregando o cerebelo…';
  bolCbCarregar().then(() => { if (bolCbReal() && Object.values(BOL_CACHE).some(S => !S.sec.cbReal)) { const foco = state.bol.foco; bolZerar(); if (foco) { bolMontarCartao(state.bol.n); bolMontarFoco(); } } passo(); });
}
function bolLayout() {
  const B = state.bol, G = 3.4 * B.abre;
  for (let n = 1; n <= 12; n++) { const c = bolCartoes[n]; if (!c) continue; c.visible = !B.foco; c.position.z = bolMeio(n) + (6.5 - n) * G; const bd = c.children.find(q => q.userData.face === 'borda'); if (bd) bd.material.color.set(n === B.n ? '#00a9b4' : '#cdb6a6'); }
  bolGrp.visible = B.on;
}
function bolAnimando() { return state.bol.on && Math.abs(state.bol.abre - (state.bol.foco ? 0 : 1)) > 0.002; }
function stepBol(dt) {
  const B = state.bol; if (!B.on) return;
  if (BOL_VC.size && B.foco && bolDeTraco(B.paleta)) BOL_VC.forEach(m => m.material.color.set('#b3a397'));   // o cerebelo real tem a cor refeita pelo próprio módulo depois desta: reaplica a cada quadro
  const alvo = B.foco ? 0 : 1; if (Math.abs(B.abre - alvo) > 0.002) { B.abre += (alvo - B.abre) * (1 - Math.pow(0.002, dt)); bolLayout(); }
}

// fatia em foco: as próprias malhas, cortadas pelos dois planos, com as faces calculadas por cima
const bolPlanos = [new THREE.Plane(new THREE.Vector3(0, -BOL_S, -BOL_C), 0), new THREE.Plane(new THREE.Vector3(0, BOL_S, BOL_C), 0)];   // normal dos planos inclinados
// molde ventricular da fatia em foco: cópias das malhas dos ventrículos, fora do recorte da fatia (ShaderMaterial sem
// "clipping"), em azul translúcido mais escuro no fundo; o próprio shader limita o trecho visível (zLo a zHi):
// atrás da face que se olha, até 3 cm além da fatia
const BOL_MOLDE_MAT = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  uniforms: { cA: { value: new THREE.Color('#bfe6f2') }, cB: { value: new THREE.Color('#123e5e') }, zLo: { value: -99 }, zHi: { value: 99 } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vZ; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vZ = (w.y - ' + BOL_YC.toFixed(4) + ') * ' + BOL_S.toFixed(6) + ' + w.z * ' + BOL_C.toFixed(6) + '; vec4 mv = viewMatrix * w; vV = -mv.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform vec3 cA; uniform vec3 cB; uniform float zLo; uniform float zHi; varying vec3 vN; varying vec3 vV; varying float vZ; void main(){ if (vZ < zLo || vZ > zHi) discard; float c = abs(dot(normalize(vN), normalize(vV))); vec3 col = mix(cB, cA, pow(c, 0.7)); gl_FragColor = vec4(col, mix(0.92, 0.42, c)); }'
});
const BOL_MOLDES = [];
function bolMoldes() {
  if (BOL_MOLDES.length) return;
  ALLMESH.forEach(m => { if (!bolEVent(m)) return; m.updateMatrixWorld(true); const g = new THREE.Mesh(m.geometry, BOL_MOLDE_MAT); g.matrixAutoUpdate = false; g.matrix.copy(m.matrixWorld); g.renderOrder = 10; g.visible = false; g.userData.fonte = m; scene.add(g); BOL_MOLDES.push(g); /* no mundo: o grupo das bolachas é inclinado */ });
}
const bolMoldeOn = () => state.bol.on && state.bol.foco && state.bol.vazado;
function bolMoldeAtualizar(zf, zt) {
  bolMoldes(); const on = bolMoldeOn() && !!state.groupOn.vent;
  if (on) { const u = BOL_MOLDE_MAT.uniforms; if (state.bol.face === 'b') { u.zLo.value = zt; u.zHi.value = zf + 3; } else { u.zLo.value = zt - 3; u.zHi.value = zf; } }
  BOL_MOLDES.forEach(g => { g.visible = on; });
}
// a face fica um fio para dentro do plano de recorte (senão o recorte a apagaria); as folhas finas do cerebelo
// furavam a face nesse fio. O deslocamento de profundidade põe a face à frente delas.
function bolNaFrente(m) { const mt = m.material; mt.polygonOffset = true; mt.polygonOffsetFactor = -6; mt.polygonOffsetUnits = -6; }
function bolMontarFoco() {
  const n = state.bol.n, f = bolFaces(n);
  [bolFoco.frente, bolFoco.tras].forEach(m => { if (m) { bolGrp.remove(m); m.geometry.dispose(); if (m === bolFoco.tras && m.material.map) m.material.map.dispose(); m.material.dispose(); } });   // o verso usa uma cópia da textura: libera
  bolFoco.frente = bolFoco.tras = null;
  if (!state.bol.foco) { renderer.clippingPlanes = []; BOL_MOLDES.forEach(g => { g.visible = false; }); return; }
  const zf = f.a, zt = f.b !== null ? f.b : BOL_POLO[1];
  bolMoldeAtualizar(zf, zt);
  bolPlanos[0].constant = zf + BOL_YC * BOL_S; bolPlanos[1].constant = -(zt + BOL_YC * BOL_S); renderer.clippingPlanes = bolPlanos;
  const A = bolPint(f.a, 'a'); bolPintarC(A, bolOpts(n).a);
  bolFoco.frente = bolPlano(A.tex, false); bolNaFrente(bolFoco.frente); bolFoco.frente.position.set(BOL_CX, BOL_CY, zf - 0.0005); bolFoco.frente.userData = { bol: n, face: 'a', foco: 1 }; bolGrp.add(bolFoco.frente);
  if (f.b !== null) { const B = bolPint(f.b, 'b'); bolPintarC(B, bolOpts(n).b); bolFoco.tras = bolPlano(B.tex, true); bolNaFrente(bolFoco.tras); bolFoco.tras.position.set(BOL_CX, BOL_CY, zt + 0.0005); bolFoco.tras.userData = { bol: n, face: 'b', foco: 1 }; bolGrp.add(bolFoco.tras); }
}
const BOL_GRUPOS_FOCO = ['cortex', 'deep', 'limbic', 'dien', 'vent', 'stem', 'cereb', 'ped'];
const bolMede = (() => { let g = null; const M = {}; return t => { if (M[t]) return M[t]; if (!g) { g = document.createElement('canvas').getContext('2d'); } g.font = '700 12.5px ' + (getComputedStyle(document.body).fontFamily || 'sans-serif'); return (M[t] = g.measureText(t).width); }; })();   // largura do nome em pixels
// em tela estreita as colunas de nomes deixariam a peça minúscula: entram os números, e os nomes ficam na lista colorida
const bolRotUso = () => (state.bol.rot === 'nomes' && stageEl.clientWidth < 620 ? 'numeros' : state.bol.rot);
// fim da barra de botões no alto do palco (a peça começa abaixo dela)
function bolTopo() { const v = stageEl.querySelector('.views'), rs = stageEl.getBoundingClientRect(); if (!v) return 10; let b = 0; v.querySelectorAll('.grupo').forEach(g => { const q = g.getBoundingClientRect(); if (q.width && q.height) b = Math.max(b, q.top < rs.top + 60 ? q.bottom - rs.top : 0); }); return Math.min(90, b + 4); }
// enquadra o corte para caber, com as duas colunas de nomes, na área livre acima do painel (cálculo direto pela câmera)
function bolNomeCurto(nm) { let t = nomeL(nm).split(':')[0].replace(/^Núcleo d[oa]s? /, 'N. ').replace(/^Núcleos /, 'N. ').replace(/^Giro /, 'G. ').replace(/^Corpo /, 'C. ').replace(/^Parte central do /, 'P. central do ').replace(/, segmento /, ', segm. '); return t.length > 26 ? t.slice(0, 25) + '…' : t; }
// zonas para ampliar: caixa dos núcleos centrais e caixa do tronco com o cerebelo, medidas na própria face
function bolZonas(sec) {
  if (sec.zonas) return sec.zonas; const NX = sec.NX, NY = sec.NY, Z = { centro: null, baixo: null };
  const tam = { centro: 0, baixo: 0 }, hist = { centro: [new Uint32Array(NX), new Uint32Array(NY)], baixo: [new Uint32Array(NX), new Uint32Array(NY)] }, de = {};
  for (let r = 0; r < NY; r += 2) for (let c = 0; c < NX; c += 2) { const k = r * NX + c, v = sec.id[k]; if (!v) continue; const t = sec.tipo[k]; if (t === 1 || t === 2) continue; let q = de[v]; if (q === undefined) { const w = bolSistema(BOL_IDS[v]); q = de[v] = /^(base|dien|limb|mes)$/.test(w) ? 'centro' : (/^(tronco|cereb)$/.test(w) ? 'baixo' : ''); } if (!q) continue; tam[q]++; hist[q][0][c]++; hist[q][1][r]++; }
  const corta = (h, n) => { let a = 0, s = 0; while (a < h.length && (s += h[a]) < n * 0.01) a++; let b = h.length - 1; s = 0; while (b > a && (s += h[b]) < n * 0.01) b--; return [a, b]; };   // 1% de cada ponta fora: pontinhos soltos não alargam a caixa
  ['centro', 'baixo'].forEach(q => { if (tam[q] < 1200) return; const [c0, c1] = corta(hist[q][0], tam[q]), [r0, r1] = corta(hist[q][1], tam[q]), m = Math.max(NX / 2 - c0, c1 - NX / 2), f = 0.5 / sec.G.RES; Z[q] = { c0: Math.max(0, NX / 2 - m - f), c1: Math.min(NX, NX / 2 + m + f), r0: Math.max(0, r0 - f), r1: Math.min(NY, r1 + f) }; });
  return (sec.zonas = Z);
}
function bolEnquadrar(zc) {
  const B = state.bol, f = bolFaces(B.n), z = B.face === 'b' && f.b !== null ? f.b : f.a, S = BOL_CACHE[z]; if (!S) return;
  const sec = S.sec, G = sec.G;
  // as duas faces da fatia: a de trás pode ser maior que a da frente (cortes anteriores) e aparece em volta dela
  const cxs = [f.a, f.b].filter(q => q !== null && BOL_CACHE[q] && BOL_CACHE[q].sec.caixa).map(q => BOL_CACHE[q].sec.caixa); if (!cxs.length) return;
  const zona = B.zona !== 'tudo' ? bolZonas(sec)[B.zona] : null;
  const cx = zona || { c0: Math.min(...cxs.map(q => q.c0)), c1: Math.max(...cxs.map(q => q.c1)), r0: Math.min(...cxs.map(q => q.r0)), r1: Math.max(...cxs.map(q => q.r1)) }, wcm = (cx.c1 - cx.c0) * G.RES, hcm = (cx.r1 - cx.r0) * G.RES, W = stageEl.clientWidth, H = stageEl.clientHeight;
  const pn = document.getElementById('bolpainel'), rs = stageEl.getBoundingClientRect(), rp = pn && !pn.hidden ? pn.getBoundingClientRect() : null;
  let base = rp && B.compacto !== false ? Math.min(H - 8, rp.top - rs.top - 8) : H - 70; const topo = bolTopo() + (zona ? 6 : 16), sd = document.querySelector('.side');
  if (sd && sd.dataset.folha === 'meia' && window.innerWidth < 900) base = Math.max(topo + 120, Math.min(base, window.innerHeight * 0.48 - 64 - rs.top));   // celular com a ficha aberta pela metade: a peça cabe acima dela
    // com "Opções" aberto o painel fica por cima, e a peça não encolhe
  const nomes = bolRotUso() === 'nomes' ? bolListaRot(B.n, B.face === 'b' && f.b !== null ? 'b' : 'a').map(bolNomeCurto) : [], larg = nomes.length ? Math.max(40, ...nomes.map(bolMede)) + 30 : 8;
  const sW = (W - 2 * larg - 12) / wcm, sH = (base - topo - 10) / hcm, sc = Math.max(4, Math.min(sW, sH) * 0.96);   // pixels por cm, com folga
  const tg = Math.tan(camera.fov * Math.PI / 360), d = H / (2 * tg * sc);
  camGoal.dist = Math.max(9, Math.min(110, d));
  const yc = G.Y1 - (cx.r0 + cx.r1) / 2 * G.RES, Yd = (topo + base) / 2;
  camGoal.target.set(...bolMundoDe(0, yc - (H / 2 - Yd) / sc, zc));
}
function bolCamera() {
  const B = state.bol;
  if (B.foco) { const f = bolFaces(B.n), zc = f.b !== null ? (f.a + f.b) / 2 : bolMeio(B.n), reto = B.zona !== 'tudo'; camGoal.target.set(...bolMundoDe(0, 0.6 - BOL_YC, zc)); camGoal.dist = 30; bolEnquadrar(zc); /* corte e nomes cabem acima do painel */ camGoal.theta = B.face === 'b' ? Math.PI - (reto ? 0.04 : 0.2) : (reto ? 0.04 : 0.2); camGoal.phi = Math.PI / 2 - (B.face === 'b' ? -BOL_INCL : BOL_INCL) - (reto ? 0.03 : 0.12); /* de frente para o plano inclinado */ }
  else { camGoal.target.set(0, 0.3, 0); camGoal.dist = Math.min(112, 74 * Math.max(1, 1.15 / (stageEl.clientWidth / Math.max(1, stageEl.clientHeight)))); camGoal.theta = B.face === 'b' ? Math.PI - 1.2 : 1.2; camGoal.phi = 1.25; }
}
// na fatia em foco, as faces dos outros cortes são pintadas aos poucos em segundo plano (vazadas), para a troca não esperar a pintura
let bolPreFila = null;
function bolPrePintarFoco() {
  if (bolPreFila) return; bolPreFila = [];
  for (let n = 1; n <= 12; n++) if (n !== state.bol.n && (bolCartoes[n] || (BOL_PRONTO.ix && Math.abs(n - state.bol.n) === 1))) bolPreFila.push(n);   // as vizinhas ficam prontas de antemão
  const passo = () => {
    const B = state.bol; if (!B.on || !B.foco || !bolPreFila || !bolPreFila.length) { bolPreFila = null; return; }
    const n = bolPreFila.shift(); if (!bolCartoes[n]) bolMontarCartao(n); bolLayout(); const f = bolFaces(n), o = bolOpts(n), Pa = BOL_PINT[f.a + 'a'], Pb = f.b !== null ? BOL_PINT[f.b + 'b'] : null;
    if (Pa && Pa.tex) bolPintarC(Pa, o.a); if (Pb && Pb.tex) bolPintarC(Pb, o.b);
    setTimeout(passo, 60);
  };
  setTimeout(passo, 500);
}
function bolAplicar() {
  const B = state.bol;
  bolLayout(); bolMontarFoco(); if (B.foco) { bolRepintar(B.n); bolPrePintarFoco(); } else bolRepintarTudo(); applyAppearance();
  if (B.on) applyVisibility();
  renderBolPainel(); marca();
}
// entra e sai do modo
function setBolachas(on) {
  const B = state.bol; if (!!on === B.on) return;
  B.on = !!on; B.quiz = null;
  document.getElementById('bolBtn').setAttribute('aria-pressed', on ? 'true' : 'false');
  document.getElementById('bolpainel').hidden = !on; stageEl.classList.toggle('em-cortes', !!on);
  if (on) {
    if (state.troncoIso) setTroncoIso(false);
    if (state.separado) setSeparado(false);
    if (state.inflada) setInflada(false);
    if (state.licao) { state.licao = null; }
    state.sel = null; state.hideL = state.hideR = false; syncHemiUI();
    document.getElementById('modoExplorar').setAttribute('aria-pressed', 'false');
    document.getElementById('grpVistas').hidden = true;
    Object.keys(GROUPS).forEach(k => state.groupOn[k] = BOL_GRUPOS_FOCO.indexOf(k) >= 0); syncLayerUI();
    B.abrirFoco = !B.foco;   // o modo abre na fatia em foco, assim que ela fica pronta; as outras 11 são calculadas depois
    bolCamera(); bolAplicar(); bolPreparar(() => { bolAplicar(); renderInfo(); });
  } else {
    renderer.clippingPlanes = []; bolGrp.visible = false; B.foco = false; bolMontarFoco(); bolOrientacao(); if (bolSvg) { bolSvg.innerHTML = ''; bolRotAnt = ''; }
    document.getElementById('modoExplorar').setAttribute('aria-pressed', 'true'); document.getElementById('grpVistas').hidden = false;
    Object.keys(GROUPS).forEach(k => state.groupOn[k] = (k === 'cortex' || k === 'art' || k === 'stem' || k === 'cereb' || k === 'ped')); syncLayerUI(); state.sel = null; setView('lateral');
  }
  applyVisibility(); applyAppearance(); renderInfo(); markList();
}
function bolIr(n, opt) {
  const B = state.bol; B.n = Math.max(1, Math.min(12, n)); if (B.n === 12 && B.face === 'b') B.face = 'a';
  B.quiz = null; state.sel = null; bolMontarCartao(B.n); bolRepintarTudo();
  if (B.zona !== 'tudo') { const f = bolFaces(B.n), S = BOL_CACHE[B.face === 'b' && f.b !== null ? f.b : f.a]; if (!S || !bolZonas(S.sec)[B.zona]) B.zona = 'tudo'; }   // corte sem essa zona: volta à peça inteira
  if (opt && opt.foco !== undefined) B.foco = opt.foco;
  bolCamera(); bolAplicar(); applyAppearance(); renderInfo();
}

// ---- mini-esquema da altura do corte (desenho próprio, esquemático: encéfalo em vista lateral, polo frontal à esquerda)
function bolOrientacao() {
  const B = state.bol; let o = document.getElementById('bolori');
  if (!B.on) { if (o) o.hidden = true; return; }
  if (!o) { o = document.createElement('div'); o.id = 'bolori'; o.className = 'bolori'; o.setAttribute('aria-hidden', 'true'); stageEl.appendChild(o); }
  // planos inclinados no esquema: cada plano vira uma linha do alto (y = 8,3) à base (y = -7,4) do encéfalo, no mundo
  const px = Z => 12 + (8.4 - Z) / 17.9 * 96, py = Y => 8 + (8.6 - Y) / 16.3 * 70;
  const linha = z => { const a = bolMundoDe(0, 8.3 - BOL_YC, z), b = bolMundoDe(0, -7.4 - BOL_YC, z); return [px(a[2]), py(a[1]), px(b[2]), py(b[1])]; };
  const f = bolFaces(B.n), La = linha(f.a), Lb = linha(f.b !== null ? f.b : BOL_POLO[1]), Lv = B.face === 'b' && f.b !== null ? Lb : La;
  const marcas = BOL_Z.map(z => { const L = linha(z); return '<line x1="' + L[0].toFixed(1) + '" y1="' + L[1].toFixed(1) + '" x2="' + (L[0] + (L[2] - L[0]) * 0.07).toFixed(1) + '" y2="' + (L[1] + (L[3] - L[1]) * 0.07).toFixed(1) + '" stroke="#8fb3bb" stroke-width=".6"/>'; }).join('');
  o.hidden = false;
  o.innerHTML = '<svg viewBox="0 0 120 84" width="132" height="92">' +
    /* traço geométrico, como os ícones: contorno do encéfalo, sulco central, corpo caloso, cerebelo e tronco */
    '<g fill="rgba(231,224,210,.08)" stroke="#e7e0d2" stroke-width="1.1" stroke-linejoin="miter" stroke-linecap="square">' +
    '<path d="M12 44 L12 30 L22 17 L38 11 L58 10 L80 11 L98 18 L107 30 L108 44 L102 54 L84 55 L76 59 L62 57 L41 58 L24 58 Z"/>' +
    '<path d="M78 58 L86 54 L100 55 L106 61 L100 68 L86 69 L78 64 Z"/>' +
    '<path d="M68 56 L76 56 L78 66 L78 76 L72 76 L71 66 Z"/></g>' +
    '<g fill="none" stroke="#e7e0d2" stroke-width=".8" opacity=".7" stroke-linecap="square"><path d="M62 10 L60 20 L64 26 L60 31"/><path d="M84 61 H101 M82 65 H102"/></g>' +
    '<path d="M46 42 L41 37 L47 32 L66 30 L80 33 L83 38" fill="none" stroke="#8fb3bb" stroke-width="2.4" stroke-linejoin="miter"/>' + marcas +
    '<polygon points="' + [La[0], La[1], Lb[0], Lb[1], Lb[2], Lb[3], La[2], La[3]].map(v => v.toFixed(1)).join(',') + '" fill="rgba(196,85,59,.32)"/>' +
    '<line x1="' + Lv[0].toFixed(1) + '" y1="' + Lv[1].toFixed(1) + '" x2="' + Lv[2].toFixed(1) + '" y2="' + Lv[3].toFixed(1) + '" stroke="#e0674a" stroke-width="1.6"/>' +
    '<text x="60" y="83" text-anchor="middle">Altura do corte ' + B.n + ' (face ' + B.face + ')</text></svg>';
  o.title = 'Esquema próprio do Mímir: encéfalo em vista lateral, polo frontal à esquerda. A faixa vermelha é a fatia; a linha, a face que se vê.';
}
// ---- painel do modo
function renderBolPainel() {
  const B = state.bol, el = document.getElementById('bolpainel'); if (!el) return;
  bolOrientacao(); requestAnimationFrame(() => { const o = document.getElementById('bolori'), q = el.getBoundingClientRect(), rs = stageEl.getBoundingClientRect(); if (o && !el.hidden) o.style.bottom = (B.compacto === false ? 10 : Math.round(rs.bottom - q.top + 8)) + 'px'; });   // sempre acima da barra
  const c = GAB[B.n - 1];
  el.querySelector('#bolN').textContent = 'Corte ' + B.n + ' de 12';
  el.querySelector('#bolNivel').textContent = c ? c.nivel : '';
  el.querySelector('#bolRange').value = B.n;
  el.querySelectorAll('[data-bv]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.bv === 'foco') === B.foco ? 'true' : 'false'));
  el.querySelectorAll('[data-bf]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.bf === B.face ? 'true' : 'false'); b.disabled = b.dataset.bf === 'b' && B.n === 12; });
  el.querySelectorAll('[data-bp]').forEach(b => b.setAttribute('aria-pressed', b.dataset.bp === B.paleta ? 'true' : 'false'));
  el.querySelectorAll('[data-bz]').forEach(b => { const S = BOL_CACHE[B.face === 'b' ? bolFaces(B.n).b : bolFaces(B.n).a], tem = b.dataset.bz === 'tudo' || (S && bolZonas(S.sec)[b.dataset.bz]); b.disabled = !B.foco || !tem; b.setAttribute('aria-pressed', B.foco && b.dataset.bz === B.zona ? 'true' : 'false'); });
  const bv = el.querySelector('#bolVaz'); if (bv) { bv.setAttribute('aria-pressed', B.vazado ? 'true' : 'false'); bv.disabled = !B.foco; }
  el.querySelectorAll('[data-br]').forEach(b => b.setAttribute('aria-pressed', b.dataset.br === B.rot ? 'true' : 'false'));
  el.querySelectorAll('[data-bd]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.bd === B.detalhe ? 'true' : 'false'); b.disabled = B.rot === 'nenhum'; });
  el.querySelector('#bolUni').href = c ? c.url : '#';
  el.querySelector('#bolTeste').textContent = B.quiz ? 'Parar o teste' : 'Testar esta bolacha';
}
// lista da face agrupada por sistema, com a cor de cada estrutura e o número do gabarito
function bolListaHtml(lista) {
  const G = {}; lista.forEach((id, i) => { const q = bolSistema(id); (G[q] || (G[q] = [])).push([id, i + 1]); });
  return '<div class="bolsis">' + Object.keys(BOL_SIS).filter(q => G[q]).map(q => '<section><h4>' + esc(BOL_SIS[q][0]) + '</h4>' + G[q].map(([id, n]) => '<button type="button" data-bid="' + id + '"><i style="background:' + bolCorItem(id) + '"></i><span class="n">' + n + '</span>' + esc(bolNome(id)) + '</button>').join('') + '</section>').join('') + '</div>';
}
// lista numerada do gabarito no painel de informação (quando nada está selecionado)
function renderBolInfo() {
  const B = state.bol, c = GAB[B.n - 1], f = bolFaces(B.n), z = B.face === 'b' ? f.b : f.a, S = z !== null ? BOL_CACHE[z] : null;
  const ids = c ? (B.face === 'b' ? c.b : c.a) : [], nomeFace = B.face === 'b' ? 'face posterior (b)' : 'face anterior (a)';
  let h = '<p class="eyebrow">Bolachas · corte ' + B.n + ' · ' + nomeFace + '</p><h2>' + esc(c ? c.nivel.charAt(0).toUpperCase() + c.nivel.slice(1) : '') + '</h2>';
  if (B.quiz) {
    const q = B.quiz;
    h += '<p><b>Teste:</b> que estrutura está destacada em amarelo na ' + nomeFace + '?</p><div class="bolopc">' + q.ops.map(o => '<button type="button" class="opt" data-bq="' + o + '">' + esc(bolNome(o)) + '</button>').join('') + '</div>';
    h += '<p class="muted">Acertos: ' + q.ok + ' de ' + q.feitas + (q.msg ? ' · ' + q.msg : '') + '</p>';
  } else if (!S) h += '<p class="muted">Calculando o corte…</p>';
  else {
    const lista = bolLista(B.n, B.face), fora = ids.filter(id => lista.indexOf(id) < 0);
    h += '<p class="muted">Toque numa estrutura, na peça ou aqui: ela acende e o resto esmaece. Os números seguem o gabarito da Unicamp.</p>' + bolListaHtml(lista);
    if (fora.length) h += '<p class="muted" style="font-size:12.5px">No gabarito, mas fora deste plano no modelo: ' + fora.map(bolNome).map(esc).join(', ') + '.</p>';
  }
  h += '<p class="muted" style="font-size:12.5px">Gabarito: <a href="' + (c ? c.url : '#') + '" target="_blank" rel="noopener">atlas de cortes coronais, Unicamp ↗</a> (a peça real fica no site deles).</p>';
  infoEl.innerHTML = h;
  infoEl.querySelectorAll('[data-bid]').forEach(b => b.addEventListener('click', () => { select(b.dataset.bid, { focus: false }); }));
  infoEl.querySelectorAll('[data-bq]').forEach(b => b.addEventListener('click', () => bolResponder(b.dataset.bq)));
}
// teste: uma estrutura acesa, quatro opções
function bolNovaPergunta() {
  const B = state.bol, q = B.quiz, lista = bolLista(B.n, B.face); if (lista.length < 2) { B.quiz = null; return; }
  const resto = lista.filter(x => x !== q.alvo), alvo = resto[Math.floor(Math.random() * resto.length)] || lista[0];
  const outras = lista.filter(x => x !== alvo).sort(() => Math.random() - 0.5).slice(0, 3);
  q.alvo = alvo; q.face = B.face; q.ops = outras.concat([alvo]).sort(() => Math.random() - 0.5);
  bolRepintar(B.n); renderInfo();
}
function bolResponder(o) {
  const q = state.bol.quiz; if (!q) return; q.feitas++; progResposta(q.alvo, o === q.alvo, 'bolachas');
  if (o === q.alvo) { q.ok++; q.msg = 'certo: ' + bolNome(q.alvo); } else q.msg = 'era ' + bolNome(q.alvo);
  bolNovaPergunta();
}
function bolTeste() {
  const B = state.bol;
  if (B.quiz) { B.quiz = null; bolRepintar(B.n); renderInfo(); renderBolPainel(); return; }
  state.sel = null; B.quiz = { ok: 0, feitas: 0, alvo: null, msg: '' }; bolNovaPergunta(); renderBolPainel();
}

// ---- clique e passagem do mouse sobre as faces
function bolRaio(e) {
  const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
  const alvos = []; bolGrp.traverse(o => { if (o.isMesh && o.visible && o.userData.bol && o.userData.face !== 'borda' && (!o.parent || o.parent.visible)) alvos.push(o); });
  const h = ray.intersectObjects(alvos, false)[0]; if (!h) return null;
  const u = h.object.userData, n = u.bol, f = bolFaces(n), z = u.face === 'b' ? f.b : f.a, S = BOL_CACHE[z]; if (!S || !h.uv) return { n, face: u.face };
  const uu = h.object.rotation.y ? 1 - h.uv.x : h.uv.x, c = Math.floor(uu * S.sec.NX), rr = Math.floor((1 - h.uv.y) * S.sec.NY);
  const v = c >= 0 && rr >= 0 && c < S.sec.NX && rr < S.sec.NY ? S.sec.id[rr * S.sec.NX + c] : 0;
  return { n, face: u.face, id: v ? BOL_IDS[v] : null, foco: !!u.foco };
}
const _pickOrig = pick;
pick = function (e) {
  const B = state.bol;
  if (!B.on) return _pickOrig(e);
  const h = bolRaio(e);
  if (!B.foco) { if (h) { B.face = h.face === 'b' ? 'b' : 'a'; bolIr(h.n, { foco: true }); } return; }
  if (h && h.id) { if (B.quiz) return; select(h.id, { focus: false }); return; }
  if (!h) return _pickOrig(e);
};
const _hoverOrig = hover;
hover = function (e) {
  if (!state.bol.on) return _hoverOrig(e);
  const h = bolRaio(e), r = stageEl.getBoundingClientRect();
  if (!h) { if (state.bol.foco) return _hoverOrig(e); tip.hidden = true; return; }
  if (state.bol.foco) { const hid = h.id || null; if (state.bol.rotHover !== hid) { state.bol.rotHover = hid; bolRotulos(true); } }   // a peça sob o mouse acende o rótulo
  tip.textContent = !state.bol.foco ? 'Corte ' + h.n + ' (clique para abrir)' : (state.bol.quiz ? '?' : (h.id ? bolNome(h.id) : ''));
  tip.hidden = !tip.textContent; tip.style.left = Math.min(r.width - 20, e.clientX - r.left + 14) + 'px'; tip.style.top = (e.clientY - r.top + 14) + 'px';
};
// visibilidade, aparência e painel de informação levam o modo em conta
const _visOrig = applyVisibility;
applyVisibility = function () { _visOrig(); if (state.bol && state.bol.on) { Object.keys(grpObj).forEach(k => grpObj[k].visible = state.bol.foco && !!state.groupOn[k]); if (bolMoldeOn()) ALLMESH.forEach(m => { if (bolEVent(m)) m.visible = false; }); if (state.bol.foco) bolSoFatia(); } };
// na fatia em foco só se desenham as malhas que passam por ela (as outras eram cortadas depois de processadas: a maior parte do custo)
const BOL_FX = new Map(), _cxW = new THREE.Vector3();
function bolSoFatia() {
  const f = bolFaces(state.bol.n), zt = f.b !== null ? f.b : BOL_POLO[1];
  ALLMESH.forEach(m => {
    if (!m.visible) return; let q = BOL_FX.get(m);
    if (!q) { const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); m.updateMatrixWorld(true); const b = g.boundingBox; q = [Infinity, -Infinity]; for (let i = 0; i < 8; i++) { _cxW.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld); const z = bolLocalZ(_cxW.y, _cxW.z); if (z < q[0]) q[0] = z; if (z > q[1]) q[1] = z; } BOL_FX.set(m, q); }
    if (q[0] > f.a || q[1] < zt) m.visible = false;
  });
}
const _apOrig = applyAppearance;
applyAppearance = function () {
  _apOrig();
  if (!state.bol || !state.bol.on) { bolMalhasRestaurar(); return; }
  if (state.bol.foco && bolDeTraco(state.bol.paleta)) bolMalhasLivro(); else bolMalhasRestaurar();
  if (bolCartoes[state.bol.n] && !state.bol.quiz) { const s = state.bol._ultSel; if (s !== state.sel) { state.bol._ultSel = state.sel; bolRepintar(state.bol.n); } }
};
const BOL_VC = new Set();
function bolMalhasRestaurar() { BOL_VC.forEach(m => { if (m.userData._corVC) m.material.color.set(m.userData._corVC); delete m.userData._corVC; }); BOL_VC.clear(); }
// fatia em foco com a paleta "Livro": as malhas cortadas em volta da face também nas cores do livro (a seleção continua acesa)
function bolMalhasLivro() {
  ALLMESH.forEach(m => { const u = m.userData, mat = m.material; if (!mat || !mat.color || state.territ) return;
    if (mat.vertexColors && !u.cortex) { if (!u._corVC) u._corVC = '#' + mat.color.getHexString(); mat.color.set('#b3a397'); BOL_VC.add(m); return; }   // cerebelo e tronco reais: a cor vem por vértice; fica abafada (aparece pelas frestas do corte)
    if (!META[u.id]) return;
    const cb = u.pai === 'cerebelo' || u.pai === 'vermis' || u.id === 'cerebelo';
    mat.color.set(bolCorDe(u.id, u.cortex ? 1 : (cb ? 3 : 0), state.bol.paleta)); });
}
const _infoOrig = renderInfo;
renderInfo = function () { if (state.bol && state.bol.on && (!state.sel || state.bol.quiz)) return renderBolInfo(); _infoOrig(); if (state.bol && state.bol.on && state.sel && infoEl) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = '← Lista do corte ' + state.bol.n; b.style.marginTop = '8px'; b.addEventListener('click', () => select(null)); infoEl.appendChild(b); } };

// ---- rótulos em colunas (fatia em foco): nomes dos dois lados do corte, com linhas de chamada que não se cruzam
// "Essencial": as estruturas que mais caem na prova; "Completo": todo o gabarito da Unicamp da face
const BOL_MENOR = new Set(['meynert', 'subst_inom', 'aderencia', 'fossaip', 'trighab', 'tubcun', 'tubgrac', 'obex', 'fossarom', 'pehipo', 'sulbp', 'lenticulo', 'capsextr', 'estria_t', 'f_mamtal', 'v_talest', 'alveo', 'subiculo', 'gsubcal', 'cx_cinza', 'cbm', 'cb_cbm', 'f_cingulo', 'cb_lingula', 'cb_nodulo', 'cb_floculo', 'veusup', 'gpara', 'gang', 'gbsts']);
function bolEssencial(nm) {
  const g = META[nm] ? META[nm].grp : '';
  if (g === 'art' || g === 'ven' || g === 'men' || (g === 'nc' && !/^nu/.test(nm))) return false;
  if (/^(s_|fis_|lobo_)/.test(nm) || BOL_MENOR.has(nm)) return false;
  return true;
}
const bolDaZona = (id, z) => { const q = bolSistema(id); return z === 'centro' ? !/^(cortex|cereb|tronco|nerv|men)$/.test(q) : /^(cereb|tronco|nerv|mes|vent)$/.test(q) && !/^vlat/.test(id); };   // na ampliação, só os nomes do que está em foco
function bolListaRot(n, face) { const L = bolLista(n, face); return state.bol.detalhe === 'essencial' ? L.filter(bolEssencial) : L; }
// a mesma cor, clareada se for escura demais para uma linha sobre o fundo escuro
const BOL_CLARA = {};
function bolCorClara(hex) { let q = BOL_CLARA[hex]; if (q) return q; tmpC.set(hex); const l = tmpC.r * 0.3 + tmpC.g * 0.59 + tmpC.b * 0.11; if (l < 0.5) tmpC.lerp(new THREE.Color('#ffffff'), 0.5 - l * 0.6); return (BOL_CLARA[hex] = '#' + tmpC.getHexString()); }
let bolSvg = null, bolRotAnt = '';
const _v3 = new THREE.Vector3();
function bolRotulos(forca) {
  const B = state.bol, on = B.on && B.foco && B.rot !== 'nenhum' && !B.quiz;
  if (!on) { if (bolSvg && bolRotAnt) { bolSvg.innerHTML = ''; bolRotAnt = ''; } return; }
  if (!bolSvg) {
    bolSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); bolSvg.setAttribute('class', 'bolrot'); bolSvg.setAttribute('aria-hidden', 'true'); stageEl.appendChild(bolSvg);
    bolSvg.addEventListener('click', ev => { const g = ev.target.closest('.rt'); if (g) { ev.stopPropagation(); select(g.dataset.id, { focus: false }); } });
    bolSvg.addEventListener('mouseover', ev => { const g = ev.target.closest('.rt'); bolHoverRot(g ? g.dataset.id : null); });
    bolSvg.addEventListener('mouseleave', () => bolHoverRot(null));
  }
  const f = bolFaces(B.n), face = B.face === 'b' && f.b !== null ? 'b' : 'a', z = face === 'b' ? f.b : f.a, S = BOL_CACHE[z]; if (!S) return;
  const sec = S.sec, G = sec.G, NX = sec.NX, NY = sec.NY, W = stageEl.clientWidth, H = stageEl.clientHeight;
  const zp = face === 'b' ? z + 0.0005 : z - 0.0005;
  const tela = (c, r) => { _v3.set(...bolMundoDe(G.X0 + (c + 0.5) * G.RES, G.Y1 - (r + 0.5) * G.RES, zp)).project(camera); return [(_v3.x + 1) / 2 * W, (1 - _v3.y) / 2 * H, _v3.z]; };
  // caixa do corte na tela (das bordas da máscara, guardada por face)
  if (!sec.caixa) { let c0 = NX, c1 = 0, r0 = NY, r1 = 0; for (let r = 0; r < NY; r += 2) for (let c = 0; c < NX; c += 2) if (sec.id[r * NX + c]) { if (c < c0) c0 = c; if (c > c1) c1 = c; if (r < r0) r0 = r; if (r > r1) r1 = r; } sec.caixa = { c0, c1, r0, r1 }; }
  const cx = sec.caixa, cantos = [tela(cx.c0, cx.r0), tela(cx.c1, cx.r0), tela(cx.c0, cx.r1), tela(cx.c1, cx.r1)];
  const L = Math.min(...cantos.map(p => p[0])), R = Math.max(...cantos.map(p => p[0])), T = Math.min(...cantos.map(p => p[1])), Bo = Math.max(...cantos.map(p => p[1])), meio = (L + R) / 2;
  // o painel das bolachas cobre o canto de baixo: as colunas param acima dele
  const pn = document.getElementById('bolpainel'), rs = stageEl.getBoundingClientRect(), rp = pn && !pn.hidden ? pn.getBoundingClientRect() : null;
  const base = rp && B.compacto !== false ? Math.min(H - 8, rp.top - rs.top - 8) : H - 8, topo = bolTopo() + 8;
  const ids = bolListaRot(B.n, face), meioC = NX / 2, pts = [];
  ids.forEach(nm => { const p = sec.pres[nm]; if (!p || !p.p) return; pts.push({ nm, c: p.p[0], r: p.p[1] }); });
  pts.sort((a, b) => a.r - b.r);
  const numDe = {}; bolLista(B.n, face).forEach((nm, i) => { numDe[nm] = i + 1; });
  const aceso = nm => state.sel === nm || B.hover === nm || (!!B.rotHover && (B.rotHover === nm || bolPais(B.rotHover).indexOf(nm) >= 0)), clara = bolCorClara;
  if (bolRotUso() === 'numeros') {   // números do gabarito em tamanho fixo na tela, qualquer que seja o zoom; na cor da estrutura
    const R = W < 620 ? 9.5 : 10.5, postos = []; let hn = '', frente = '';
    pts.forEach(p => {
      if (B.zona !== 'tudo' && !bolDaZona(p.nm, B.zona)) return; const s = tela(p.c, p.r); if (s[0] < 4 || s[0] > W - 4 || s[1] < 4 || s[1] > base) return; let x = s[0], y = s[1], a = 0, d = 0;
      for (let t = 0; t < 60 && postos.some(q => Math.hypot(q[0] - x, q[1] - y) < R * 2.08); t++) { a = t * 2.4; d = R * (1.4 + t * 0.16); x = s[0] + Math.cos(a) * d; y = s[1] + Math.sin(a) * d; }
      postos.push([x, y]); const on = aceso(p.nm), cor = on ? '#ffd23f' : clara(bolCorItem(p.nm));
      if (d) hn += '<line x1="' + s[0].toFixed(1) + '" y1="' + s[1].toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#10181b" stroke-width="2.6"/><line x1="' + s[0].toFixed(1) + '" y1="' + s[1].toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="' + cor + '" stroke-width="1.3"/><circle cx="' + s[0].toFixed(1) + '" cy="' + s[1].toFixed(1) + '" r="2.2" fill="' + cor + '" stroke="#10181b" stroke-width=".8"/>';
      frente += '<g class="rt num' + (on ? ' on' : '') + '" data-id="' + p.nm + '"><title>' + esc(bolNome(p.nm)) + '</title><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + R + '" fill="' + (on ? '#ffd23f' : '#10181b') + '" stroke="' + cor + '" stroke-width="2"/><text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle" fill="' + (on ? '#10181b' : '#fff') + '">' + numDe[p.nm] + '</text></g>';
    });
    hn += frente; if (!forca && hn === bolRotAnt) return; bolRotAnt = hn; bolSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); bolSvg.innerHTML = hn; return;
  }
  // a âncora vem de um lado só; as bilaterais se alternam entre as colunas, espelhadas para a outra metade quando a mesma estrutura está lá
  const casa = (nm, c, r) => { const v = sec.id[r * NX + c]; if (!v) return false; const q = BOL_IDS[v]; return q === nm || bolPais(q).indexOf(nm) >= 0 || (nm === 'cx_cinza' && sec.tipo[r * NX + c] === 1); };
  let alt = 0;
  pts.forEach(p => {
    let s = tela(p.c, p.r); const central = Math.abs(p.c - meioC) < NX * 0.03;
    if (!central) { const ladoAtual = s[0] < meio ? 0 : 1; if (ladoAtual !== alt) { const cm = NX - 1 - p.c; if (casa(p.nm, cm, p.r)) { p.c = cm; s = tela(p.c, p.r); } } alt = 1 - alt; }
    p.x = s[0]; p.y = s[1]; p.lado = p.x < meio ? 0 : 1;
  });
  const passo = 17, dentro = pts.filter(q => B.zona === 'tudo' || (bolDaZona(q.nm, B.zona) && q.x > 6 && q.x < W - 6 && q.y > topo - 4 && q.y < base)), col = [dentro.filter(q => q.lado === 0), dentro.filter(q => q.lado === 1)];
  let h = '';
  col.forEach((Lc, i) => {
    Lc.sort((a, b) => a.y - b.y); let y = topo; const bas = i === 1 ? base - 86 : base;   // à direita, embaixo, fica o esquema da altura do corte
    Lc.forEach(p => { p.ly = Math.max(y, Math.min(bas, p.y)); y = p.ly + passo; });
    for (let k = Lc.length - 1, lim = bas; k >= 0; k--) { Lc[k].ly = Math.min(Lc[k].ly, lim); lim = Lc[k].ly - passo; }
    Lc.forEach(p => { p.nl = nomeL(p.nm).split(':')[0].replace(/^Núcleo d[oa]s? /, 'N. ').replace(/^Núcleos /, 'N. ').replace(/^Giro /, 'G. ').replace(/^Corpo /, 'C. ').replace(/^Parte central do /, 'P. central do ').replace(/, segmento /, ', segm. '); if (p.nl.length > 26) p.nl = p.nl.slice(0, 25) + '…'; });
    const larg = Math.max(40, ...Lc.map(p => bolMede(p.nl))) + 18;   // largura do texto mais longo da coluna
    const lx = i === 0 ? Math.max(larg, Math.min(L - 16, meio - 20)) : Math.min(W - larg, Math.max(R + 16, meio + 20));
    Lc.forEach(p => {
      const nl = p.nl, nome = esc(nl);
      const ativo = aceso(p.nm), propria = clara(bolCorItem(p.nm)), cor = ativo ? '#ffd23f' : propria, sx = i === 0 ? lx - 4 : lx + 4;
      h += '<g class="rt' + (ativo ? ' on' : '') + '" data-id="' + p.nm + '"><polyline points="' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ' ' + (i === 0 ? lx + 8 : lx - 8) + ',' + p.ly.toFixed(1) + ' ' + lx + ',' + p.ly.toFixed(1) + '" class="sob"/><polyline points="' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ' ' + (i === 0 ? lx + 8 : lx - 8) + ',' + p.ly.toFixed(1) + ' ' + lx + ',' + p.ly.toFixed(1) + '" fill="none" stroke="' + cor + '" stroke-width="' + (ativo ? 2 : 1.3) + '"/><circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="2.8" fill="' + cor + '" stroke="#10181b" stroke-width="1"/>' +
        '<title>' + esc(META[p.nm] ? META[p.nm].name : p.nm) + '</title><rect class="fundo" x="' + (i === 0 ? sx - 12 - bolMede(p.nl) : sx - 6).toFixed(1) + '" y="' + (p.ly - 8).toFixed(1) + '" width="' + (bolMede(p.nl) + 18).toFixed(1) + '" height="16" rx="5"/><rect x="' + (sx - 4).toFixed(1) + '" y="' + (p.ly - 4).toFixed(1) + '" width="8" height="8" rx="2" fill="' + propria + '"/><text x="' + (i === 0 ? sx - 8 : sx + 8) + '" y="' + (p.ly + 4).toFixed(1) + '" text-anchor="' + (i === 0 ? 'end' : 'start') + '" fill="' + (ativo ? '#ffd23f' : '#eaf4f6') + '">' + nome + '</text></g>';
    });
  });
  if (!forca && h === bolRotAnt) return;
  bolRotAnt = h; bolSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); bolSvg.innerHTML = h;
}
// passar o mouse no rótulo acende a estrutura na peça; passar na peça acende o rótulo
function bolHoverRot(id) { const B = state.bol; if (B.hover === id) return; B.hover = id; bolRepintar(B.n); bolRotulos(true); marca(); }
const _stepRotB = stepRotulos;
stepRotulos = function () { _stepRotB(); bolRotulos(); };

// ---- ligações do painel
(function () {
  const $b = s => document.querySelector(s);
  $b('#bolBtn').addEventListener('click', () => setBolachas(true));
  $b('#bolSair').addEventListener('click', () => setBolachas(false));
  $b('#bolAnt').addEventListener('click', () => bolIr(state.bol.n - 1));
  $b('#bolProx').addEventListener('click', () => bolIr(state.bol.n + 1));
  $b('#bolRange').addEventListener('input', e => bolIr(+e.target.value));
  document.querySelectorAll('[data-bv]').forEach(b => b.addEventListener('click', () => { state.bol.abrirFoco = false; state.bol.foco = b.dataset.bv === 'foco'; bolCamera(); bolAplicar(); if (!state.bol.foco && BOL_PRONTO.ix) bolMontarTodas(); }));
  document.querySelectorAll('[data-bf]').forEach(b => b.addEventListener('click', () => { if (b.disabled) return; state.bol.face = b.dataset.bf; if (state.bol.quiz) bolNovaPergunta(); bolCamera(); bolAplicar(); renderInfo(); }));
  document.querySelectorAll('[data-bp]').forEach(b => b.addEventListener('click', () => { state.bol.paleta = b.dataset.bp; bolRepintarTudo(); applyAppearance(); renderBolPainel(); if (!state.sel) renderInfo(); bolRotulos(true); }));
  document.querySelectorAll('[data-bz]').forEach(b => b.addEventListener('click', () => { if (b.disabled) return; state.bol.zona = b.dataset.bz; bolCamera(); renderBolPainel(); bolRotulos(true); marca(); }));
  $b('#bolVaz').addEventListener('click', () => { if (!state.bol.foco) return; state.bol.vazado = !state.bol.vazado; bolAplicar(); });
  document.querySelectorAll('[data-br]').forEach(b => b.addEventListener('click', () => { state.bol.rot = b.dataset.br; bolRepintarTudo(); renderBolPainel(); bolCamera(); bolRotulos(true); marca(); }));
  document.querySelectorAll('[data-bd]').forEach(b => b.addEventListener('click', () => { if (b.disabled) return; state.bol.detalhe = b.dataset.bd; bolRepintarTudo(); renderBolPainel(); bolRotulos(true); marca(); }));
  $b('#bolTeste').addEventListener('click', bolTeste);
  const pn = $b('#bolpainel'), mais = $b('#bolMais'), compacta = on => { state.bol.compacto = on; pn.classList.toggle('compacto', on); mais.setAttribute('aria-expanded', on ? 'false' : 'true'); mais.textContent = on ? 'Opções ▸' : 'Opções ▾'; if (state.bol.on && state.bol.foco) requestAnimationFrame(() => { bolCamera(); bolRotulos(true); }); marca(); };
  mais.addEventListener('click', () => compacta(!pn.classList.contains('compacto')));
  compacta(true);   // fechado por padrão em todas as telas: uma barra fina, e a peça fica com o palco
})();

// janela redimensionada, painel aberto ou celular girado: o corte é enquadrado de novo
if (window.ResizeObserver) { let espera = 0; new ResizeObserver(() => { if (!state.bol.on) return; clearTimeout(espera); espera = setTimeout(() => { if (!state.bol.on) return; bolCamera(); renderBolPainel(); bolRotulos(true); marca(); }, 120); }).observe(stageEl); }

if (/debug/.test(location.hash)) window.bolDbg = { bolExportar, BOL_PRONTO, bolSecao, BOL_IDS, BOL_CACHE, BOL_PINT, bolEntra, bolChave, bolMundo };
