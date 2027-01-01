/* ===== NOMES NAS LATERAIS E BARRAS DE ESCOLHA =====
   O mesmo desenho do corte mediano do verme, no Tronco e, em Explorar, nos pares cranianos e nas grandes vias: duas colunas de
   nomes com linha de chamada, e a peça livre. A lista muda com a face que está à frente. Em tela estreita, só os números dos nervos.
   As barras (I a XII; tipos de fibra) ficam no pé do palco, em Explorar, quando a camada está ligada sem o córtex por cima. */
const LAT_NUM = { nc1: 'I', nc2: 'II', nc3: 'III', nc4: 'IV', nc5: 'V', nc6: 'VI', nc7: 'VII', nc8: 'VIII', nc9: 'IX', nc10: 'X', nc11: 'XI', nc12: 'XII' };
const LAT_NC = Object.keys(LAT_NUM);
const LAT_TRONCO = {
  ventral: ['pedunc', 'fossaip', 'nc3', 'nc4', 'nc5', 'baseponte', 'sulbas', 'pcm', 'nc6', 'nc7', 'nc8', 'sulbp', 'piramide', 'decpir', 'oliva', 'nc9', 'nc10', 'nc11', 'nc12', 'medula'],
  dorsal: ['colsup', 'colinf', 'bracsup', 'bracinf', 'nc4', 'veusup', 'pcs', 'pcm', 'pci', 'colfac', 'eminmed', 'sulmedfr', 'estrias', 'trighipo', 'trigvago', 'areavest', 'obex', 'tubgrac', 'tubcun', 'medula'],
  lateral: ['pedunc', 'colsup', 'colinf', 'bracinf', 'nc3', 'nc4', 'nc5', 'baseponte', 'pcs', 'pcm', 'pci', 'nc6', 'nc7', 'nc8', 'oliva', 'sulpostlat', 'nc9', 'nc10', 'nc11', 'nc12', 'medula'] };
const LAT = { el: document.createElement('div'), svg: document.createElementNS('http://www.w3.org/2000/svg', 'svg'), rot: {}, anc: new Map(), sujo: '' };
LAT.el.className = 'rotulos laterais'; LAT.el.hidden = true; LAT.svg.setAttribute('class', 'sagsvg'); LAT.el.appendChild(LAT.svg); stageEl.appendChild(LAT.el);
const _latD = new THREE.Vector3(), _latV = new THREE.Vector3(), _latN = new THREE.Vector3(), _latM = new THREE.Matrix3();
const latFace = () => { _latD.copy(camera.position).sub(cam.target).normalize(); const d = _latD.y * TRd[0] + _latD.z * TRd[1]; return Math.abs(_latD.x) > 0.8 ? 'lateral' : (d > 0.3 ? 'dorsal' : (d < -0.3 ? 'ventral' : 'lateral')); };
const latLivre = () => !(MED.on || (state.bol && state.bol.on) || state.licao || (state.quiz && !state.quiz.revealed) || state.inflada || state.rotulos || CBSG.on || state.les || document.body.classList.contains('com-maos') || (document.getElementById('cbpainel') && !document.getElementById('cbpainel').hidden));
const latSemCortex = () => !(state.groupOn.cortex && state.cortexOp > 0.5);
function latLista() {
  if (!latLivre()) return null;
  if (state.troncoIso) return state.tc && state.tc.nivel ? null : LAT_TRONCO[latFace()];
  if (!latSemCortex()) return null;
  if (state.groupOn.nc) return LAT_NC;
  if (state.groupOn.vias && HCP.modo === 'hcp') { const t = HCP_TIPOS.filter(q => HCP.tipos.has(q[0])); return t.length === 1 ? t[0][3] : null; }
  return null;
}
// o que o próprio tronco esconde: grade de profundidade dos vértices da superfície, vista da direção da câmera
function latOculta() {
  const q = k => Math.round(_latD[k] * 4), ch = 'grade' + q('x') + ',' + q('y') + ',' + q('z'); if (LAT.anc.has(ch)) return LAT.anc.get(ch);
  const d = _latD.clone(), u = new THREE.Vector3(0, 1, 0).addScaledVector(d, -d.y).normalize(), s = new THREE.Vector3().crossVectors(u, d), G = new Map(), CEL = 0.14, feitos = new Set(), v = new THREE.Vector3();
  const cel = p => Math.round(p.dot(s) / CEL) + ',' + Math.round(p.dot(u) / CEL);
  ['mesenc', 'ponte', 'bulbo', 'pedunc', 'medula'].forEach(id => ITEMS[id].meshes.forEach(m => { const a = m.geometry.attributes.position, k = a.array === undefined ? m.uuid : m.geometry.uuid + m.matrixWorld.elements[0]; if (!m.visible || feitos.has(k)) return; feitos.add(k); const I = m.geometry.index.array; for (let i = 0; i < I.length; i += 2) { v.fromBufferAttribute(a, I[i]).applyMatrix4(m.matrixWorld); const c = cel(v), e = v.dot(d); if (!(G.get(c) >= e)) G.set(c, e); } }));
  const f = (x, y, z) => { v.set(x, y, z); const e = G.get(cel(v)); return e !== undefined && e > v.dot(d) + 0.16; }; LAT.anc.set(ch, f); return f;
}
// ponto da peça de frente para a câmera, perto do meio da parte visível; nos nervos, pouco depois de sair do tronco
function latAncora(id, sx) {
  const it = ITEMS[id]; if (!it) return null; const q = k => Math.round(_latD[k] * 4), chave = id + sx + q('x') + ',' + q('y') + ',' + q('z') + (state.troncoIso ? 't' + state.nervos : ''); if (LAT.anc.has(chave)) return LAT.anc.get(chave);
  const oc = state.troncoIso ? latOculta() : null, nervo = !!LAT_NUM[id], C = [], alvo = id === 'nc1' || id === 'nc2' ? 6 : (state.troncoIso ? 2.9 : 3.4);
  it.meshes.forEach(m => { if (!m.visible || !m.geometry || (!m.geometry.index && !m.userData.hcp) || m.userData.les !== undefined || (nervo && m.userData.id !== id) || (m.userData.side && m.userData.side !== sx)) return;
    m.updateMatrixWorld(true); _latM.getNormalMatrix(m.matrixWorld); const g = m.geometry, p = g.attributes.position, N = g.attributes.normal, I = g.index ? g.index.array : { length: p.count }, ix = i => (g.index ? I[i] : i), dr = g.drawRange, fim = Math.min(I.length, dr.count === Infinity ? I.length : dr.start + dr.count), passo = Math.max(1, Math.floor(fim / 900)), cl = m.material.clippingPlanes;
    for (let i = dr.start; i < fim; i += passo) { _latV.fromBufferAttribute(p, ix(i)).applyMatrix4(m.matrixWorld); if (sx * _latV.x < -0.02 || (cl && cl.some(c => c.distanceToPoint(_latV) < 0))) continue; let f = 1; if (N) { _latN.fromBufferAttribute(N, ix(i)).applyMatrix3(_latM).normalize(); f = _latN.dot(_latD); } if (oc && oc(_latV.x, _latV.y, _latV.z)) continue; C.push([_latV.x, _latV.y, _latV.z, f]); } });
  let r = null; const V = C.filter(c => c[3] > 0.25), L = V.length > 3 ? V : (m => m)(C);
  if (L.length && !(oc && !nervo && C.length < 6)) { const d = nervo ? c => Math.abs(Math.hypot(c[0], c[1] + 3.1, c[2] + 1.9) - alvo) : (m => c => Math.hypot(c[0] - m[0], c[1] - m[1], c[2] - m[2]))([0, 1, 2].map(k => L.reduce((s, c) => s + c[k], 0) / L.length)); let b = L[0], bd = 1e9; L.forEach(c => { const e = d(c); if (e < bd) { bd = e; b = c; } }); r = new THREE.Vector3(b[0], b[1], b[2]); }
  LAT.anc.set(chave, r); return r;
}
const latDirSinal = () => { const r = _latN.set(1, 0, 0).transformDirection(camera.matrixWorldInverse); return Math.abs(r.x) < 0.35 ? 0 : (r.x > 0 ? 1 : -1); };   // para que lado da tela vai o lado esquerdo do corpo
function latPasso() {
  const lista = latLista(), on = !!lista; LAT.el.hidden = !on; if (!on) return;
  camera.updateMatrixWorld(); latFace(); const w = canvas.clientWidth, h = canvas.clientHeight, est = w < 700, rc = canvas.getBoundingClientRect(), sinal = latDirSinal(), todos = [];
  let alt = 0;
  lista.forEach(id => {
    if (!META[id]) return; if (est && !LAT_NUM[id] && state.sel !== id) return;
    // peça dos dois lados: um nome só, alternando o lado, para as colunas ficarem equilibradas
    const lado = state.hideL ? -1 : (state.hideR ? 1 : (sinal ? (alt++ % 2 ? 1 : -1) : (_latD.x >= 0 ? 1 : -1))), a = latAncora(id, lado) || latAncora(id, -lado); if (!a) return;
    _latV.copy(a).project(camera); if (_latV.z > 1 || Math.abs(_latV.x) > 1 || Math.abs(_latV.y) > 1) return; todos.push({ id, x: (_latV.x + 1) / 2 * w, y: (1 - _latV.y) / 2 * h });
  });
  const usados = new Set(); let tr = ''; const cen = sinal ? w / 2 : todos.reduce((s, q) => s + q.x, 0) / Math.max(1, todos.length);
  const poe = (q, lado, y) => {
    const id = q.id, num = LAT_NUM[id], vis = nomeVisivel(id); let el = LAT.rot[id]; usados.add(id);
    if (!el) { el = LAT.rot[id] = document.createElement('button'); el.type = 'button'; el.className = 'rot cbrot sagrot lob'; LAT.el.appendChild(el); el.addEventListener('click', ev => { ev.stopPropagation(); if (state.ocultar && !REVELADO[id]) REVELADO[id] = true; select(state.sel === id ? null : id, { focus: false }); }); }
    let nome = nomeL(id).replace(/ \(.*\)$/, ''); if (num) nome = nome.replace(/^(Nervo|N\.) /i, '').replace(/^[IVX]+\s*[:.·-]?\s*/, '').replace(/^(par|nervo)\b\s*/i, '');
    const html = (num && vis ? '<i>' + num + '</i>' : '') + (!vis ? '?' : (est && state.sel !== id ? '' : esc(nome.charAt(0).toUpperCase() + nome.slice(1)))); if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; el.title = vis ? META[id].name : 'Clique para revelar'; }
    el.style.setProperty('--lob', (HCP_COR[id] && !num ? HCP_COR[id] : META[id].color)); el.classList.toggle('on', state.sel === id); el.classList.toggle('dir', lado > 0); el.classList.toggle('esq', lado < 0); el.hidden = false;
    const xl = lado < 0 ? 190 : w - 226; el.style.left = (lado ? xl : q.x) + 'px'; el.style.top = y + 'px';
    if (lado) tr += '<path class="' + (state.sel === id ? 'on' : '') + '" d="M' + (xl - lado * 4) + ' ' + y.toFixed(1) + 'H' + (xl - lado * 16) + 'L' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + '"/><circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="2.4"/>';
  };
  if (est) todos.forEach(q => poe(q, 0, q.y));
  else { const pn = document.getElementById('tipainel'), pt = state.troncoIso && pn && !pn.hidden ? pn.getBoundingClientRect().top - rc.top - 20 : h - 92;
    [-1, 1].forEach(lado => { const C = todos.filter(q => (q.x < cen ? -1 : 1) === lado).sort((p, q) => p.y - q.y); if (!C.length) return; const y0 = lado < 0 ? (state.troncoIso ? 100 : 142) : (state.troncoIso ? 150 : 236), y1 = pt, ps = Math.min(27, (y1 - y0) / Math.max(1, C.length - 1)), Y = [];
      C.forEach((q, i) => { Y[i] = Math.max(y0, q.y, i ? Y[i - 1] + ps : 0); }); const s = Y.reduce((t, y, i) => t + y - C[i].y, 0) / C.length; Y.forEach((y, i) => { Y[i] = Math.max(y0 + i * ps, y - s); }); for (let i = C.length - 1, t = y1; i >= 0; i--) { Y[i] = Math.min(Y[i], t); t = Y[i] - ps; } C.forEach((q, i) => poe(q, lado, Y[i])); }); }
  Object.keys(LAT.rot).forEach(id => { if (!usados.has(id)) LAT.rot[id].hidden = true; });
  if (LAT.sujo !== tr) { LAT.svg.innerHTML = tr; LAT.sujo = tr; }
}
const _rotLat = stepRotulos; stepRotulos = function () { _rotLat(); latPasso(); latBarras(); };
// a âncora depende do que está visível
const _visLat = applyVisibility; applyVisibility = function () { _visLat(); LAT.anc.clear(); };

// vistas de Explorar com os nervos e sem o córtex: o centro desce para os nervos, que ficavam no pé do palco
document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { if (b.dataset.view === 'base' || !state.groupOn.nc || state.groupOn.vias || !latSemCortex() || state.troncoIso) return; camGoal.target.set(0, -4.4, 0.6); camGoal.dist = 31; marca(); }));

/* ---- barras ---- */
const LATB = document.createElement('div'); LATB.className = 'latbarra'; LATB.hidden = true; LATB.setAttribute('role', 'toolbar'); stageEl.appendChild(LATB);
function latTipo(t) { const todos = HCP_TIPOS.map(q => q[0]), so = HCP.tipos.size === 1 && HCP.tipos.has(t); HCP.tipos = new Set(!t || so ? todos : [t]); document.querySelectorAll('[data-hcpt]').forEach(b => b.setAttribute('aria-pressed', HCP.tipos.has(b.dataset.hcpt) ? 'true' : 'false')); if (state.sel && HCP_TIPO_DE[state.sel]) select(null); applyVisibility(); applyAppearance(); marca(); }
function latBarras() {
  const exp = latLivre() && !state.troncoIso && latSemCortex(), q = !exp ? '' : (state.groupOn.nc ? 'nc' : (state.groupOn.vias && HCP.modo === 'hcp' ? 'vias' : '')), ch = q + '|' + (q === 'nc' ? state.sel : [...HCP.tipos].join());
  if (LATB.dataset.ch === ch) return; LATB.dataset.ch = ch; LATB.hidden = !q; stageEl.classList.toggle('tem-latbarra', !!q); if (!q) return;
  if (q === 'nc') { const pai = state.sel && (NERVO_PAR[state.sel] || state.sel); LATB.setAttribute('aria-label', 'Pares cranianos'); LATB.innerHTML = '<b>Pares</b>' + LAT_NC.map(id => '<button type="button" data-lnc="' + id + '" style="--c:' + META[id].color + '" aria-pressed="' + (pai === id) + '" title="' + esc(META[id].name) + '">' + LAT_NUM[id] + '</button>').join(''); }
  else { const todas = HCP.tipos.size === HCP_TIPOS.length; LATB.setAttribute('aria-label', 'Tipos de fibra'); LATB.innerHTML = '<button type="button" data-lvt="" aria-pressed="' + todas + '">Todas</button>' + HCP_TIPOS.map(t => '<button type="button" data-lvt="' + t[0] + '" style="--c:' + t[2] + '" aria-pressed="' + (!todas && HCP.tipos.has(t[0])) + '">' + t[1] + '</button>').join(''); }
}
LATB.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; ev.stopPropagation(); if (b.dataset.lnc) select(state.sel === b.dataset.lnc ? null : b.dataset.lnc, { focus: false }); else latTipo(b.dataset.lvt); });
