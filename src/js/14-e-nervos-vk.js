/* ===== PARES CRANIANOS DO VISIBLE KOREAN =====
   Kim CY, Park JS. Visible Korean male head dataset, Zenodo 2026, doi:10.5281/zenodo.22759852 (CC BY-NC 4.0: uso não
   comercial). Nervos, gânglios, núcleos de III, IV e VI, orelha interna e ossos da base do crânio de uma cabeça real,
   levados ao espaço do atlas por scripts/process/vk_nervos.py (afim pelas estruturas do encéfalo, erro médio 3 mm).
   Modos: "Esquema" (os nervos desenhados do Mímir), "Só nervos" e "Nervo + núcleo + forame" (Visible Korean).
   Forames: contato do nervo com o osso, calculado pelo Mímir; nomes pelo Machado (fig. 8.2) e pelo Prometheus. */
M('vk_coclea', 'Cóclea', 'nc', '#f3d27a', 'Parte do labirinto da orelha interna em forma de caracol, com o órgão espiral (de Corti), receptor da audição. Suas fibras formam a parte coclear do nervo vestibulococlear (VIII).', '', '');
M('vk_labirinto', 'Labirinto vestibular (ductos semicirculares, sáculo e utrículo)', 'nc', '#9ad6c8', 'Receptores do equilíbrio: os três ductos semicirculares (anterior, posterior e lateral) e o sáculo e o utrículo. Suas fibras formam a parte vestibular do nervo vestibulococlear (VIII).', '', '');
M('vk_meato_int', 'Meato acústico interno', 'nc', '#c9b48f', 'Canal no osso temporal (parte petrosa) por onde passam o nervo facial (VII), o vestibulococlear (VIII) e a artéria do labirinto.', '', '');
M('vk_ossiculos', 'Ossículos da audição (martelo, bigorna e estribo)', 'nc', '#efe6d0', 'Cadeia de ossículos da orelha média que leva a vibração da membrana timpânica à janela do vestíbulo.', '', '');
[['osso_esfenoide', 'Osso esfenoide'], ['osso_temporal', 'Osso temporal'], ['osso_occipital', 'Osso occipital'], ['osso_etmoide', 'Osso etmoide'], ['osso_frontal', 'Osso frontal']]
  .forEach(([id, nome]) => M(id, nome, 'nc', '#e9dfc6', 'Osso da base do crânio (Visible Korean), mostrado transparente para ver por onde os nervos cranianos saem do crânio.', '', ''));
const VK_NOVOS = ['vk_coclea', 'vk_labirinto', 'vk_meato_int', 'vk_ossiculos', 'osso_esfenoide', 'osso_temporal', 'osso_occipital', 'osso_etmoide', 'osso_frontal'];
REF(VK_NOVOS, 'Forma: Visible Korean male head dataset, Kim CY e Park JS, 2026 (CC BY-NC 4.0, uso não comercial).');
// uma cor por par craniano; os ramos e gânglios ficam com a cor do nervo de origem
const VK_COR_NERVO = { nc1: '#f2c94c', nc2: '#f2994a', nc3: '#eb5757', nc4: '#bb6bd9', nc5: '#2f80ed', nc6: '#56ccf2', nc7: '#27ae60', nc8: '#7fd8a6', nc9: '#e67ec0', nc10: '#d97a2b', nc11: '#a1887f', nc12: '#00bfa5' };
const VK_RAMO = { quiasma: 'nc2', g_trig: 'nc5', n_oft: 'nc5', n_v1ramos: 'nc5', n_max: 'nc5', n_infraorb: 'nc5', n_mand: 'nc5', n_alvinf: 'nc5', n_lingual: 'nc5',
  g_genic: 'nc7', n_petmaior: 'nc7', n_corda: 'nc7', n7_ramos: 'nc7', nu3: 'nc3', nuew: 'nc3', nu4: 'nc4', nu6: 'nc6' };
const VK_NUCLEOS = ['nu3', 'nuew', 'nu4', 'nu6'];
const VK = { modo: 'esquema', carga: null, ids: new Set(), forames: [] };
const vkCor = id => VK_COR_NERVO[id] || VK_COR_NERVO[VK_RAMO[id]] || (META[id] ? META[id].color : '#ffffff');
function vkCarregar() {
  if (VK.carga) return VK.carga;
  if (!cbsLoader) { cbsLoader = new THREE.GLTFLoader(); if (window.MeshoptDecoder) cbsLoader.setMeshoptDecoder(window.MeshoptDecoder); }
  const glb = url => new Promise((ok, falha) => cbsLoader.load(url, ok, undefined, falha));
  VK.carga = Promise.all([glb('models/vk_nervos.glb'), glb('models/vk_cranio_base.glb'), fetch('models/vk_forames.json').then(r => r.json()), baseCarregar()]).then(([gn, go, fj]) => {
    [[gn, false], [go, true]].forEach(([g, osso]) => {
      g.scene.updateMatrixWorld(true);
      g.scene.traverse(o => {
        if (!o.isMesh) return;
        const nome = o.name.includes('__') || META[o.name] ? o.name : ((o.parent && o.parent.name) || ''), id = nome.split('__')[0];
        if (!META[id] || /^(nc1|nc2|quiasma)$/.test(id)) return;   // refeitos em base_real.glb
        const mat = osso ? new THREE.MeshStandardMaterial({ color: '#e9dfc6', roughness: 0.7, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })
          : stdMat(vkCor(id), { roughness: 0.45 });
        const m = new THREE.Mesh(cbsGeo(o), mat); m.userData.vk = osso ? 'osso' : (VK_NUCLEOS.includes(id) ? 'nucleo' : 'nervo');
        if (osso) { m.renderOrder = 3; m.userData.op0 = 0.22; }   // a aparência do atlas usa op0 como opacidade de base
        register(id, m, 0); m.userData.base = osso ? '#e9dfc6' : vkCor(id); VK.ids.add(id);
      });
    });
    // marcadores dos forames: um anel por forame e lado, item próprio para o clique e o rótulo
    const anel = new THREE.TorusGeometry(0.14, 0.035, 10, 28);
    fj.forames.forEach(f => {
      const id = 'forame_' + f.forame.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]+/g, '_');
      if (!META[id]) { M(id, f.forame, 'nc', '#ffd23f', 'Abertura da base do crânio por onde passam: ' + f.nervos.map(n => META[n] ? META[n].name : n).join('; ') + '. Posição: primeiro contato do nervo de referência com o osso no Visible Korean (calculado pelo Mímir).', '', ''); REF([id], 'Posição: Visible Korean (CC BY-NC 4.0) e cálculo do Mímir; nome e nervos: Machado, 4ª ed., cap. 8, fig. 8.2, p. 71, e Prometheus, p. 13 e 90-91.'); }
      const m = new THREE.Mesh(anel, stdMat('#ffd23f', { roughness: 0.35, emissive: '#5a4300' }));
      m.position.set(f.posicao[0], f.posicao[1], f.posicao[2]); m.lookAt(0, -2.5, 0); m.userData.vk = 'forame';
      register(id, m, f.lado === 'd' ? -1 : 1); m.userData.base = '#ffd23f'; VK.ids.add(id); VK.forames.push(id);
    });
    vkGanglios();
  });
  return VK.carga;
}
// gânglios que o Visible Korean não traz: a forma do Mímir, apoiada no nervo real (o ponto do nervo mais perto do esquema)
const VK_GANG = { g_ciliar: 'nc3', g_pterig: 'n_max', g_otico: 'n_mand', g_submand: 'n_lingual', g_ix: 'nc9', g_x: 'nc10' };
const VK_SO_SEL = new Set(['n_auriculo', 'n_timp']);   // ramos só em esquema: não encostam nos nervos reais, aparecem quando escolhidos
function vkGanglios() {
  const v = new THREE.Vector3();
  Object.entries(VK_GANG).forEach(([id, nervo]) => {
    const alvo = ITEMS[nervo].meshes.filter(m => m.userData.vk), esq = ITEMS[id].meshes.slice(); if (!alvo.length) return;
    esq.forEach(g => {
      g.updateMatrixWorld(); const c = g.geometry.boundingSphere ? g.geometry : (g.geometry.computeBoundingSphere(), g.geometry), o = c.boundingSphere.center.clone().applyMatrix4(g.matrixWorld);
      const P = []; let best = null, bd2 = 1e9;
      alvo.forEach(m => { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (v.x * o.x <= 0) continue; const q = v.clone(), d = q.distanceToSquared(o); P.push(q); if (d < bd2) { bd2 = d; best = q; } } });
      if (!best) return;
      const med = new THREE.Vector3(); let n = 0; P.forEach(q => { if (q.distanceTo(best) < 0.16) { med.add(q); n++; } }); med.divideScalar(n);   // centro do nervo naquele ponto
      const m = new THREE.Mesh(g.geometry, stdMat(vkCor(nervo), { roughness: 0.45 })); m.rotation.copy(g.rotation); m.scale.copy(g.scale).multiplyScalar(0.85); m.position.copy(med);
      m.userData.vk = 'nervo'; register(id, m, g.userData.side); m.userData.base = vkCor(nervo); VK_RAMO[id] = nervo; VK.ids.add(id);
    });
    META[id].nota = (META[id].nota ? META[id].nota + ' ' : '') + 'No modelo realista, o gânglio é um desenho do Mímir apoiado no nervo real; posição aproximada.';
  });
}
function setNervosModo(modo) {
  VK.modo = modo; const semLigar = f5SemLigar;
  document.querySelectorAll('[data-vkn]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vkn === modo ? 'true' : 'false'));
  const st = document.getElementById('vkStatus');
  if (modo === 'esquema') { if (st) st.textContent = ''; applyVisibility(); applyAppearance(); return; }
  if (st) st.textContent = 'Carregando os nervos do Visible Korean…';
  vkCarregar().then(() => { if (st) st.textContent = ''; if (!semLigar && !state.groupOn.nc) { state.groupOn.nc = true; syncLayerUI(); } applyVisibility(); applyAppearance(); })
    .catch(e => { if (st) st.textContent = 'Não foi possível carregar os modelos do Visible Korean.'; console.warn(e); setNervosModo('esquema'); });
}
// "Origem (2 cm)" nos nervos reais: só os triângulos a menos de 2 cm da superfície do tronco encefálico
const VK_FORA_CURTO = new Set(['vk_coclea', 'vk_labirinto', 'vk_ossiculos', 'vk_meato_int', 'nc1', 'nc2'].concat(Object.keys(VK_GANG)));
function vkCortar(curto) {
  const T = [], CEL = 0.5, passo = Math.max(1, Math.floor(TRONCO.length / 2500)); for (let i = 0; i < TRONCO.length; i += passo) T.push(TRONCO[i]);
  ALLMESH.forEach(m => {
    const u = m.userData; if ((u.vk !== 'nervo' && !u.nervoM) || VK_GANG[u.id]) return; const g = m.geometry, gu = g.userData; if (!g.index || !!gu.vkCurto === curto) return; gu.vkCurto = curto;   // na geometria, não na malha: os dois lados dividem a mesma
    if (!gu.ixTodo) { gu.ixTodo = g.index; if (!curto) return; }
    if (curto && !gu.ixCurto) {
      const p = g.attributes.position.array, n = p.length / 3, perto = new Uint8Array(n), memo = new Map(), ix = gu.ixTodo.array, out = [];
      for (let i = 0; i < n; i++) {                                                     // a conta é por célula de 0,5 mm: vértices vizinhos têm a mesma resposta
        const x = Math.abs(p[i * 3]), y = p[i * 3 + 1], z = p[i * 3 + 2], k = Math.round(x * 20) + ',' + Math.round(y * 20) + ',' + Math.round(z * 20); let v = memo.get(k);
        if (v === undefined) { v = 0; for (const q of T) { const dx = q[0] - x, dy = q[1] - y, dz = q[2] - z; if (dx * dx + dy * dy + dz * dz < 4) { v = 1; break; } } memo.set(k, v); }
        perto[i] = v;
      }
      for (let t = 0; t < ix.length; t += 3) if (perto[ix[t]] && perto[ix[t + 1]] && perto[ix[t + 2]]) out.push(ix[t], ix[t + 1], ix[t + 2]);
      gu.ixCurto = new THREE.BufferAttribute(n > 65535 ? new Uint32Array(out) : new Uint16Array(out), 1);
    }
    g.setIndex(curto ? gu.ixCurto : gu.ixTodo);
  });
}
const _visVk = applyVisibility;
applyVisibility = function () {
  _visVk();
  const real = VK.modo !== 'esquema', completo = VK.modo === 'completo', curto = state.nervos === 'curto', sem = state.nervos === 'sem';
  vkCortar(curto);
  ALLMESH.forEach(m => {
    const u = m.userData;
    if (u.vk) { m.visible = real && m.visible && !(sem && u.vk === 'nervo') && !(curto && VK_FORA_CURTO.has(u.id)) && (u.vk === 'nervo' || u.vk === 'nucleo' || completo); return; }
    if (real && ((VK.ids.has(u.id) && !VK_NOVOS.includes(u.id)) || (VK_SO_SEL.has(u.id) && !escolhido(u.id)))) m.visible = false;          // o esquema do mesmo nervo ou núcleo sai
  });
};
// cor por par craniano: a aparência do atlas pinta pela cor do item (o amarelo dos nervos); aqui volta a cor do par
const _apVk = applyAppearance;
applyAppearance = function () {
  _apVk();
  if (VK.modo === 'esquema') return;
  ALLMESH.forEach(m => { const u = m.userData; if (u.vk === 'nervo' || u.vk === 'nucleo') m.material.color.set(vkCor(u.id)); });
};
BOL_FORA.vk_coclea = BOL_FORA.vk_labirinto = BOL_FORA.vk_meato_int = BOL_FORA.vk_ossiculos = 1;
['osso_esfenoide', 'osso_temporal', 'osso_occipital', 'osso_etmoide', 'osso_frontal'].forEach(id => BOL_FORA[id] = 1);
document.querySelectorAll('[data-vkn]').forEach(b => b.addEventListener('click', () => setNervosModo(b.dataset.vkn)));
