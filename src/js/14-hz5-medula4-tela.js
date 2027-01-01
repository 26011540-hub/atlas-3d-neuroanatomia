/* ===== MEDULA ESPINAL, 4: tela =====
   Três vistas do mesmo segmento: o corte (SVG, com nomes ou números), o bloco em 3D e a medula inteira. À esquerda, a régua
   com os 31 segmentos; embaixo, a barra; no painel, o segmento, as estruturas por grupo e as vias. */
const MED_GRUPOS = { asc: 'Vias ascendentes', desc: 'Vias descendentes', prop: 'Fibras da própria medula', cinz: 'Substância cinzenta', nuc: 'Núcleos', lam: 'Lâminas de Rexed', sup: 'Sulcos e fissura', raiz: 'Raízes e nervo', env: 'Envoltórios', vaso: 'Vasos' };
const MED_CURTO = { me_fgr: 'Fasc. grácil', me_fcu: 'Fasc. cuneiforme', me_csl: 'Tr. corticospinal lateral', me_csa: 'Tr. corticospinal anterior', me_stl: 'Tr. espinotalâmico lateral', me_sta: 'Tr. espinotalâmico anterior', me_ecp: 'Tr. espinocerebelar post.', me_eca: 'Tr. espinocerebelar ant.', me_sch: 'Fasc. interfascicular', me_lis: 'Tr. de Lissauer', me_ntor: 'N. torácico (dorsal)', me_iml: 'N. intermediolateral', me_psac: 'N. parassimpático sacral', me_nmed: 'N. motores mediais', me_nlat: 'N. motores laterais', me_nfre: 'N. do frênico', me_nace: 'N. do acessório', me_fret: 'Formação reticular', me_cant: 'Coluna anterior', me_cpost: 'Coluna posterior', me_clat: 'Coluna lateral', me_zint: 'Cinzenta intermédia', me_canal: 'Canal central', me_comb: 'Comissura branca', me_arac: 'Aracnoide', me_dura: 'Dura-máter', me_dent: 'Lig. denticulado', me_rpost: 'Raiz posterior', me_rant: 'Raiz anterior' };
const medCurto = id => (state.lingua === 'pt' && MED_CURTO[id]) || tclNomeCurto(id);
const medN = t => MED_SEG[Math.round(t)];
const medRegiao = t => t < 7.5 ? 'cervical' : t < 19.5 ? 'torácica' : t < 24.5 ? 'lombar' : t < 29.5 ? 'sacral' : 'coccígea';

/* ---- caminho das fibras no corte: entra pelo lado esquerdo do corpo (x > 0) ---- */
function medCaminho(v, t) {
  const F = medF(t), c = id => F.p[id] ? media2(F.p[id]) : null, o = p => p && [-p[0], p[1]], el = id => F.l[id] && F.l[id][0], W = MED_VIAS[v], r = [];
  const sup = [F.xp, F.liso.ySup(F.xp)], ent = [[F.a + 0.42, -0.02], [F.a + 0.2, 0.1], [F.xp + 0.1, sup[1] + 0.02], [F.xp - 0.005, sup[1] * 0.93]], gel = media2(F.p.me_gel), npr = el('me_npro').slice(0, 2), com = [0, (F.cz[20][1] + F.fy) / 2], base = [F.cz[2][0] * 1.3, F.cz[2][1] * 0.6];
  const mot = (el('me_nlat') || el('me_nmed')).slice(0, 2), med = el('me_nmed').slice(0, 2), sai = [[F.xa * 0.96, -F.liso.ySup(F.xa) * 0.9], [F.xa + 0.1, -F.liso.ySup(F.xa) - 0.02], [F.a + 0.22, -0.2], [F.a + 0.5, -0.12]];
  const medial = [F.xp * 0.82, sup[1] * 0.86], pos = (id, pts, vert, sin, x) => r.push(Object.assign({ id, cor: bolCorClara(META[id].color), pts, vert, sin: sin || [] }, x || {}));
  const cruz = (a, fim) => [a, [a[0] * 0.55, (a[1] + com[1]) / 2], [0.05 * F.a, com[1]], [-0.05 * F.a, com[1]], [fim[0] * 0.45, com[1] * 0.75 + fim[1] * 0.25], fim];
  if (v === 'fpost') { const id = F.p.me_fcu && t < 13.5 ? 'me_fcu' : 'me_fgr'; pos(id, ent.concat([medial, c(id)]), 'sobe'); if (id === 'me_fcu') pos('me_fgr', [c('me_fgr')], 'sobe', [], { passa: true }); }
  else if (v === 'dor') { if (F.p.me_stl) pos('me_stl', ent.concat([gel]).concat(cruz(npr, o(c('me_stl')))), 'sobe', [gel]); }
  else if (v === 'tato') { if (F.p.me_sta) pos('me_sta', ent.concat([medial]).concat(cruz(npr, o(c('me_sta')))), 'sobe', [npr]); }
  else if (v === 'dorcron') { if (!F.p.me_esr) return r; pos('me_esr', ent.concat([npr]).concat(cruz(base, o(c('me_esr')))), 'sobe', [npr]); pos('me_esr', [npr, [F.cz[10][0], F.cz[10][1]], c('me_esr')], 'sobe', [], { parte: true }); }
  else if (v === 'ecp') { if (el('me_ntor') && F.p.me_ecp) { const n = el('me_ntor').slice(0, 2); pos('me_ecp', ent.concat([medial, n, [F.cz[9][0] * 0.9, F.cz[9][1]], c('me_ecp')]), 'sobe', [n]); } else if (F.p.me_ecp) pos('me_ecp', [c('me_ecp')], 'sobe', [], { passa: true }); }
  else if (v === 'eca') { if (F.p.me_eca) { pos('me_eca', ent.concat([medial]).concat(cruz(base, o(c('me_eca')))), 'sobe', [base]); pos('me_eca', [base, [F.cz[10][0], F.cz[10][1]], c('me_eca')], 'sobe', [], { parte: true }); } }
  else if (v === 'csl') { if (F.p.me_csl) pos('me_csl', [c('me_csl'), [(c('me_csl')[0] + mot[0]) / 2, 0], mot].concat(sai), 'desce', [mot]); }
  else if (v === 'csa') { if (F.p.me_csa) pos('me_csa', [o(c('me_csa')), [-0.06 * F.a, F.fy], [0, com[1]], [0.1 * F.a, com[1]], med].concat(sai), 'desce', [med]); }
  else if (v === 'rub') { if (F.p.me_rub) pos('me_rub', [c('me_rub'), mot].concat(sai), 'desce', [mot]); }
  else if (v === 'medial') ['me_ves', 'me_ret', 'me_reb', 'me_tet'].forEach((id, i) => { if (F.p[id]) pos(id, [c(id), med].concat(i ? [] : sai), 'desce', i ? [] : [med]); });
  else if (v === 'reflexo') { pos('me_rpost', ent.concat([medial, base, mot]), null, [mot]); pos('me_rant', [mot].concat(sai), null); }
  return r.filter(q => q.pts.every(Boolean)).map(q => { if (q.pts.length > 2) q.pts = medCurva(q.pts); return q; });
}
function medCurva(P) { const c = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal'); return c.getPoints(P.length * 6).map(v => [v.x, v.y]); }

/* ---- estruturas presentes no nível, por grupo e na ordem dos números ---- */
function medLista() {
  const t = Math.round(MED.t), C = MED.cam, L = []; const add = c => Object.keys(MED_INFO).forEach(id => { if (MED_INFO[id][2] === c && medTem(id, t) && id !== 'me_fma' || (c === 'sup' && id === 'me_fma')) if (L.indexOf(id) < 0) L.push(id); });
  if (C.tratos) ['asc', 'desc', 'prop'].forEach(add); L.push('me_comb'); if (C.laminas) add('lam'); else { add('cinz'); if (C.nucleos) add('nuc'); } add('sup'); if (C.raizes) add('raiz'); if (C.env) { add('env'); add('vaso'); }
  if (C.env) L.push('a_espant', 'a_espost'); return L.filter(id => META[id] && !(id === 'me_rpost' && t < 1) && !(id === 'me_gang' && t < 1));
}
const medGrupoDe = id => id === 'a_espant' || id === 'a_espost' ? 'vaso' : id === 'me_comb' ? 'prop' : MED_INFO[id][2];

/* ---- o corte em SVG ---- */
const medD = P => 'M' + P.map(p => (p[0] * 100).toFixed(1) + ' ' + (-p[1] * 100).toFixed(1)).join('L') + 'Z';
const medE = P => P.map(p => [-p[0], p[1]]);
function medAncora(id, F) {
  const m = P => P ? media2(P) : null, e = k => F.l[k] && F.l[k][0] && F.l[k][0].slice(0, 2), z = F.cz;
  if (F.p[id] && id !== 'me_comb') return m(F.p[id]); if (e(id)) return e(id);
  return { me_comb: [0, (z[20][1] + F.fy) / 2], me_pro: F.lat(0.75, 0.1), me_cant: [(z[14][0] + z[16][0]) / 2, z[15][1] * 0.6], me_cpost: [(z[3][0] + z[9][0]) / 2, (z[3][1] + z[9][1]) / 2], me_clat: [z[11][0] - 0.02, z[11][1]], me_zint: [z[2][0] * 0.95, -0.01], me_fma: [0, -F.b * 0.8], me_smp: [0, F.b * 0.86], me_sip: [F.xi, F.liso.ySup(F.xi) * 0.97], me_slp: [F.xp, F.liso.ySup(F.xp) * 0.95], me_sla: [F.xa, -F.liso.ySup(F.xa) * 0.98],
    me_rpost: [F.a + 0.12, 0.15], me_gang: [F.a + 0.4, 0.02], me_rant: [F.a + 0.12, -0.2], me_nerv: [F.a + 0.68, -0.1], me_dura: [F.a * 0.75 + 0.2, F.b + 0.17], me_arac: [F.a * 0.4, F.b + 0.15], me_dent: [F.a + 0.11, 0], me_asul: [0, -F.b * 0.42], a_espant: [0, -F.b - 0.035], a_espost: [F.xp * 0.8, F.liso.ySup(F.xp * 0.8) + 0.035],
    me_l1: [(z[6][0] + z[7][0]) / 2, z[6][1] * 0.99], me_l2: m(F.p.me_gel), me_l7: [(z[18][0] + z[11][0]) / 2, z[11][1] - 0.02], me_l8: [z[17][0] + (z[13][0] - z[17][0]) * 0.22, z[17][1]], me_l9: (F.l.me_nlat || F.l.me_nmed)[0].slice(0, 2), me_l10: [z[1][0] * 0.6, -0.03] }[id] || medLamC(id, F);
}
// lâminas III a VI: faixas ao longo do eixo da coluna posterior
const MED_LF = [0, 0.06, 0.24, 0.4, 0.58, 0.78, 1];
function medEixoLam(F) { const z = F.cz, p = [(z[5][0] + z[6][0] + z[7][0]) / 3, z[6][1]], q = [(z[2][0] + z[10][0]) / 2, Math.min(z[2][1], z[10][1])]; return [p, q]; }
function medLamC(id, F) { const k = +id.slice(4), [p, q] = medEixoLam(F); if (!(k >= 1 && k <= 6)) return null; const u = (MED_LF[k - 1] + MED_LF[k]) / 2; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; }
function medLamPol(k, F) { const [p, q] = medEixoLam(F), d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(d[0], d[1]), n = [-d[1] / L, d[0] / L], A = u => [p[0] + d[0] * u, p[1] + d[1] * u], w = 0.6, u0 = k === 1 ? -0.4 : MED_LF[k - 1], u1 = MED_LF[k], a = A(u0), b = A(u1), m = A((u0 + u1) / 2 + 0), curv = 0.05; return [[a[0] + n[0] * w, a[1] + n[1] * w], a, [a[0] - n[0] * w, a[1] - n[1] * w], [b[0] - n[0] * w, b[1] - n[1] * w], b, [b[0] + n[0] * w, b[1] + n[1] * w]]; }

function medCorte() {
  const box = document.querySelector('#med .medimg'); if (!box || MED.vista !== 'corte') return;
  const t = Math.round(MED.t), F = medF(t), C = MED.cam, sel = state.sel, via = MED.via && MED_VIAS[MED.via], W = box.clientWidth, H = box.clientHeight; if (W < 60 || H < 60) return;
  const lista = medLista(), num = {}; lista.forEach((id, i) => { num[id] = i + 1; }); MED.num = num;
  const lesI = MED.les && !sel ? (MED.qles && !MED.qles.resp ? new Set() : medLesIds()) : null, lesU = lesI && MED_LES[MED.les].uni ? MED.lado : 0;
  const foco = MED.lic && MED.foco && !via && !sel ? MED.foco : [], ancs = lista.filter(id => lesI ? lesI.has(id) : foco.indexOf(id) >= 0 || C.nomes || MED_ESS.has(id) || /^me_l\d/.test(id) || id === sel).map(id => [id, medAncora(id, F)]).filter(q => q[1]), aceso = new Set(via ? via.ids : sel ? [sel] : foco);
  const ext = F.a + (W < 520 ? (C.env ? 0.32 : 0.16) : C.raizes ? 0.7 : C.env ? 0.34 : 0.05), alt = F.b + (C.env ? 0.24 : C.raizes ? 0.14 : 0.06);
  // os nomes vão nos quatro cantos, acima e abaixo da peça, que assim pode usar a largura toda
  const lin4 = Math.ceil(ancs.length / 4), numeros = W < 520 || H < 330 || (H - 40 - lin4 * 38) < W * 0.3, esc0 = Math.min((W - (numeros ? 14 : 24)) / (2 * ext), (H - (numeros ? 60 : 34 + lin4 * 38)) / (2 * alt)); const cx = W / 2, cy = H / 2, X = x => cx + x * esc0, Y = y => cy - y * esc0;
  MED.esc = esc0;
  // ---- desenho (unidades: centésimos de cm)
  const cl = id => 'me' + (aceso.has(id) ? ' on' : ''), forma = (id, Ps, cor, x) => '<path class="' + cl(id) + '" data-id="' + id + '" d="' + Ps.map(medD).join('') + '" fill="' + cor + '"' + (x || '') + '/>', dois = P => [P, medE(P)];
  let g = '';
  if (C.env) { const el2 = (dx, dy) => ' rx="' + ((F.a + dx) * 100).toFixed(1) + '" ry="' + ((F.b + dy) * 100).toFixed(1) + '"'; g += '<ellipse class="' + cl('me_dura') + '" data-id="me_dura"' + el2(0.3, 0.21) + ' fill="#6d6150"/><ellipse class="' + cl('me_arac') + '" data-id="me_arac"' + el2(0.265, 0.175) + ' fill="#24444f"/><path class="' + cl('me_dent') + '" data-id="me_dent" d="' + [1, -1].map(s => 'M' + s * F.a * 98 + ' 3L' + s * (F.a + 0.27) * 100 + ' 0L' + s * F.a * 98 + ' -3Z').join('') + '" fill="#cdbfa2"/>'; }
  if (C.raizes) {
    const fio = (L, id, w) => [1, -1].map(s => '<path class="' + cl(id) + ' fio" data-id="' + id + '" d="M' + medCurva(L.map(p => [p[0] * s, p[1]])).map(p => (p[0] * 100).toFixed(1) + ' ' + (-p[1] * 100).toFixed(1)).join('L') + '" stroke="' + META[id].color + '" stroke-width="' + w + '"/>').join('');
    const yp = F.liso.ySup(F.xp), ya = -F.liso.ySup(F.xa), gx = F.a + 0.4; if (t > 0) g += fio([[F.xp, yp * 0.96], [F.xp + 0.12, yp + 0.015], [F.a + 0.12, 0.15], [gx, 0.02], [gx + 0.2, -0.07]], 'me_rpost', 5);
    g += fio([[F.xa, ya * 0.96], [F.xa + 0.12, ya - 0.015], [F.a + 0.12, -0.2], [gx + 0.2, -0.1]], 'me_rant', 4.5) + fio([[gx + 0.15, -0.08], [gx + 0.3, -0.11], [gx + 0.46, -0.13]], 'me_nerv', 8);
    if (t > 0) g += [1, -1].map(s => '<ellipse class="' + cl('me_gang') + '" data-id="me_gang" cx="' + s * gx * 100 + '" cy="-2" rx="11" ry="6.5" transform="rotate(' + s * 14 + ' ' + s * gx * 100 + ' -2)" fill="' + META.me_gang.color + '"/>').join('');
  }
  g += '<path class="branca" d="' + medD(medDuplo(F.borda)) + '"/><g clip-path="url(#medcb)">';
  const fun = (id, P) => '<path class="' + cl(id) + ' fun" data-id="' + id + '" d="' + dois(P).map(medD).join('') + '"/>', setor = (f, a, b) => { const L = [[0, 0]]; for (let i = 0; i <= 16; i++) L.push(f(a + (b - a) * i / 16, 1.06)); return L; };
  g += fun('me_flat', setor(F.lat, -0.02, 1)) + fun('me_fant', setor(F.ant, 0, 1.12).concat([[0, -F.b * 1.1]])) + fun('me_fpost', [[0, 0.02]].concat(lin(0, 1, 12).map(u => { const x = F.xp * u; return [x, F.liso.ySup(x) * 1.06]; }), [[F.cz[6][0], F.cz[6][1]], [F.cz[2][0], F.cz[2][1]]]));
  if (C.tratos) {
    g += '<path class="' + cl('me_pro') + '" data-id="me_pro" d="' + F.e.me_pro.map(P => dois(P).map(medD).join('')).join('') + '" fill="' + META.me_pro.color + '"/>';
    Object.keys(F.p).forEach(id => { const c = MED_INFO[id][2]; if ((c === 'asc' || c === 'desc' || c === 'prop') && id !== 'me_sch') g += forma(id, dois(F.p[id]), META[id].color); }); if (F.p.me_sch) g += forma('me_sch', dois(F.p.me_sch), META.me_sch.color);
  }
  g += '</g><path d="' + medD(medDuplo(F.borda)) + '" fill="url(#medax)" pointer-events="none"/>';   // axônios cortados: só textura
  // cinzenta
  const cz = medD(medDuplo(F.cinz)), colCinz = ['me_cpost', 'me_cant', 'me_clat', 'me_zint'], yb = F.cz[2][1] * 0.7, yv = F.cz[18][1] * 0.85;
  g += '<path class="cinza" d="' + cz + '"/><g clip-path="url(#medcz)">';
  if (C.laminas) { [7, 8].concat([6, 5, 4, 3, 2, 1]).forEach(k => { const id = 'me_l' + k, P = k === 7 ? [[0, 0.5], [1, 0.5], [1, -0.6], [0, -0.6]] : k === 8 ? [[0.1 * F.a, F.cz[18][1]], [F.cz[17][0] + (F.cz[13][0] - F.cz[17][0]) * 0.42, F.cz[18][1]], [F.cz[17][0] + (F.cz[13][0] - F.cz[17][0]) * 0.36, -F.b], [0.05, -F.b]] : medLamPol(k, F); g += forma(id, dois(P), META[id].color, ' stroke="#6d4f42" stroke-width=".5"'); });
    g += (F.l.me_nlat || []).concat(F.l.me_nmed).map(e => forma('me_l9', dois(medElipse(e, 22)), META.me_l9.color)).join('') + '<ellipse class="' + cl('me_l10') + '" data-id="me_l10" cx="0" cy="' + (2.5 * F.b) + '" rx="' + F.a * 13 + '" ry="' + F.b * 12 + '" fill="' + META.me_l10.color + '"/>'; }
  else {
    const q = { me_cpost: [[0, yb], [1, yb], [1, 1], [0, 1]], me_zint: [[0, yb], [1, yb], [1, yv], [0, yv]], me_cant: [[0, yv], [1, yv], [1, -1], [0, -1]] }; if (medTem('me_clat', t)) q.me_clat = [[F.cz[10][0] - 0.01, yb], [1, yb], [1, yv + 0.01], [F.cz[12][0] - 0.02, yv + 0.01]];
    Object.keys(q).forEach(id => { g += '<path class="' + cl(id) + ' col" data-id="' + id + '" d="' + dois(q[id]).map(medD).join('') + '"/>'; });
    if (C.nucleos) { g += forma('me_gel', dois(F.p.me_gel), META.me_gel.color); Object.keys(F.l).forEach(id => { if (id !== 'me_canal' && id !== 'me_fret') g += F.l[id].map(e => forma(id, dois(medElipse(e, 22)), META[id].color, ' stroke="#5d2f26" stroke-width=".6"')).join(''); }); }
  }
  g += '</g>'; if (C.nucleos && !C.laminas && F.l.me_fret) g += forma('me_fret', dois(medElipse(F.l.me_fret[0], 22)), 'url(#medret)', ' stroke="#8d7058" stroke-width=".6"');
  g += '<path class="cinzab" d="' + cz + '"/>' + forma('me_comb', dois(F.p.me_comb), '#fbf6ea') + forma('me_canal', [medElipse(F.l.me_canal[0], 20)], '#3c6fb4', ' stroke="#22406a" stroke-width=".8"');
  // septos, sulcos e vasos
  const ln = (id, L) => '<path class="' + cl(id) + ' sul" data-id="' + id + '" d="' + L.map(q => 'M' + q.map(p => (p[0] * 100).toFixed(1) + ' ' + (-p[1] * 100).toFixed(1)).join('L')).join('') + '"/>', su = (x, s, p) => [1, -1].map(k => [[x * k, s * F.liso.ySup(x) * 0.985], [x * k * p, s * F.liso.ySup(x) * 0.9]]);
  g += ln('me_smp', [[[0, F.b * 0.93], [0, F.cz[0][1] + 0.01]]]); if (F.sip > 0.05 && medTem('me_sip', t)) g += ln('me_sip', [1, -1].map(k => [[F.xi * k, F.liso.ySup(F.xi) * 0.97], F.post(F.uG, 0.35).map((v, i) => i ? v : v * k)]));
  g += ln('me_slp', su(F.xp, 1, 0.97)) + ln('me_sla', su(F.xa, -1, 0.97)) + ln('me_fma', [[[0, -F.b], [0, F.fy]]]);
  if (C.env) { g += '<path class="' + cl('me_asul') + ' fio" data-id="me_asul" d="M0 ' + (F.b + 0.02) * 100 + 'L0 ' + (-F.fy * 100 + 1) + 'L4 ' + (-F.fy * 100 - 3) + '" stroke="#e8604f" stroke-width="1.6"/><circle class="' + cl('a_espant') + '" data-id="a_espant" cx="0" cy="' + (F.b + 0.035) * 100 + '" r="3.2" fill="#c8201c"/>' + [1, -1].map(s => '<circle class="' + cl('a_espost') + '" data-id="a_espost" cx="' + s * F.xp * 80 + '" cy="' + (-(F.liso.ySup(F.xp * 0.8) + 0.035) * 100) + '" r="2.4" fill="#d2453a"/>').join(''); }
  // somatotopia
  if (C.soma && C.tratos) {
    const zona = t < 7.5 ? 4 : t < 19.5 ? 3 : t < 24.5 ? 2 : 1, letra = (p, s, k) => '<text x="' + (p[0] * 100 * k).toFixed(1) + '" y="' + (-p[1] * 100 + 2).toFixed(1) + '">' + s + '</text>', risco = L => '<path d="M' + L.map(p => (p[0] * 100).toFixed(1) + ' ' + (-p[1] * 100).toFixed(1)).join('L') + '"/>'; let s = '';
    [1, -1].forEach(k => { const e = P => P.map(p => [p[0] * k, p[1]]);
      [['me_csl', 0.08, 0.44, 0.27, 0.76, 0.26], ['me_stl', 0.59, 0.89, 0.47, 0.77, 0.74]].forEach(([id, s0, s1, r0, r1, sm]) => { if (!F.p[id]) return; const L = 'CTLS'.slice(4 - zona); for (let i = 0; i < zona; i++) { const ra = r0 + (r1 - r0) * i / zona, rb = r0 + (r1 - r0) * (i + 1) / zona; if (i) s += '<g clip-path="url(#c' + id + ')">' + risco(e(lin(s0, s1, 8).map(u => F.lat(u, ra)))) + '</g>'; s += letra(F.lat(sm, (ra + rb) / 2), L[i], k); } });
      const us = t < 7.5 ? [0, F.uG / 3, F.uG * 2 / 3, F.uG, 0.88] : t < 19.5 ? [0, F.uG / 3, F.uG * 2 / 3, Math.max(F.uG, 0.86)] : t < 24.5 ? [0, F.uG / 2, F.uG] : [0, F.uG];
      for (let i = 0; i < us.length - 1; i++) { if (i) s += risco(e(lin(0.18, 0.98, 8).map(v2 => F.post(us[i], v2)))); s += letra(F.post((us[i] + us[i + 1]) / 2, 0.8), 'SLTC'[i], k); } });
    g += '<g class="soma">' + s + '</g>';
  }
  // fibras da via: entram por um lado só
  if (MED.via) { const cam = medCaminho(MED.via, t); g += '<g class="via">' + cam.map(q => { const d = 'M' + q.pts.map(p => (p[0] * 100).toFixed(1) + ' ' + (-p[1] * 100).toFixed(1)).join('L'), f = q.vert === 'sobe' ? q.pts[q.pts.length - 1] : q.pts[0]; return (q.pts.length > 1 ? '<path class="sob" d="' + d + '"/><path class="fib' + (q.parte ? ' parte' : '') + '" d="' + d + '" stroke="' + q.cor + '"/><path class="anda" d="' + d + '"/>' : '') + q.sin.map(p => '<circle class="sin" cx="' + p[0] * 100 + '" cy="' + -p[1] * 100 + '" r="2.6"/>').join('') + (q.vert ? '<g class="vert" transform="translate(' + f[0] * 100 + ' ' + -f[1] * 100 + ')"><circle r="4.6" fill="' + q.cor + '"/>' + (q.vert === 'sobe' ? '<circle r="1.7" fill="#10181b"/>' : '<path d="M-2.4 -2.4L2.4 2.4M2.4 -2.4L-2.4 2.4" stroke="#10181b" stroke-width="1.5"/>') + '</g>' : ''); }).join('') + '</g>'; }
  if (MED.les) g += medLesSVG(F);
  const defs = '<defs><pattern id="medhach" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#c3271c" fill-opacity=".5"/><path d="M0 0V5" stroke="#5c0d08" stroke-width="2.2"/></pattern><clipPath id="medcb"><path d="' + medD(medDuplo(F.borda)) + '"/></clipPath><clipPath id="medcz"><path d="' + cz + '"/></clipPath>' + ['me_csl', 'me_stl'].map(id => F.p[id] ? '<clipPath id="c' + id + '"><path d="' + dois(F.p[id]).map(medD).join('') + '"/></clipPath>' : '').join('') + '<pattern id="medax" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><circle cx="0.9" cy="0.9" r="0.42" fill="#fff" fill-opacity=".3"/><circle cx="2.6" cy="2.5" r="0.34" fill="#1a1210" fill-opacity=".2"/></pattern><pattern id="medret" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0L5 5M5 0L0 5" stroke="#8d7058" stroke-width="1"/></pattern></defs>';
  // ---- nomes ou números
  let nomes = ''; const aces = id => aceso.has(id);
  if (!MED.quiz && !(MED.lic && medLicCega())) {
    const L = ancs.map(([id, p], i) => ({ id, x: p[0], y: p[1] })); L.sort((p, q) => q.y - p.y); let lado = 0; L.forEach(p => { p.l = lado; lado = 1 - lado; if (lesU) p.x *= lesU; else if (!p.l) p.x = -p.x; p.px = X(p.x); p.py = Y(p.y); });
    if (numeros) { if (via) L.splice(0, L.length, ...L.filter(p => aceso.has(p.id))); const R = 9.5, po = []; L.forEach(p => { p.px = Math.max(8, Math.min(W - 8, p.px)); }); L.forEach(p => { let x = p.px, y = p.py, d = 0; for (let k = 0; k < 90 && (po.some(q => Math.hypot(q[0] - x, q[1] - y) < R * 2.06) || x < R + 1 || x > W - R - 1 || y < R || y > H - R); k++) { d = R * (1.2 + k * 0.15); x = p.px + Math.cos(k * 2.4) * d; y = p.py + Math.sin(k * 2.4) * d; } po.push([x, y]); const on = aces(p.id), cor = on ? '#ffd23f' : bolCorClara(medCor(p.id)); if (d) nomes += '<line x1="' + p.px + '" y1="' + p.py + '" x2="' + x + '" y2="' + y + '" stroke="' + cor + '" stroke-width="1.2"/><circle cx="' + p.px + '" cy="' + p.py + '" r="2" fill="' + cor + '"/>'; p.nx = x; p.ny = y; p.cor = cor; p.on = on; });
      nomes += L.map(p => '<g class="rt num' + (p.on ? ' on' : '') + '" data-id="' + p.id + '"><title>' + esc(nomeL(p.id)) + '</title><circle cx="' + p.nx + '" cy="' + p.ny + '" r="' + R + '" fill="' + (p.on ? '#ffd23f' : '#10181b') + '" stroke="' + p.cor + '" stroke-width="2"/><text x="' + p.nx + '" y="' + (p.ny + 4) + '" text-anchor="middle" fill="' + (p.on ? '#10181b' : '#fff') + '">' + num[p.id] + '</text></g>').join(''); }
    else {
      // metade de cima (posterior) e de baixo (anterior), e em cada uma o lado esquerdo e o direito; quem está mais para fora
      // fica mais perto da peça, e as linhas não se cruzam
      const ord = L.slice().sort((a, b) => a.py - b.py), meio = Math.ceil(ord.length / 2), py0 = cy - F.b * esc0, py1 = cy + F.b * esc0;
      [ord.slice(0, meio), ord.slice(meio)].forEach((M2, baixo) => {
        M2.sort((a, b) => Math.abs(a.px - cx) - Math.abs(b.px - cx)); const E = [[], []]; M2.forEach(p => { const pref = Math.abs(p.px - cx) < 3 ? (E[0].length <= E[1].length ? 0 : 1) : null; let k = pref === null ? (E[0].length <= E[1].length ? 0 : 1) : pref; if (!lesU && (p.px < cx ? 0 : 1) !== k && pref === null) p.px = 2 * cx - p.px; E[k].push(p); });
        E.forEach((C2, dir) => { const n = C2.length, passo = 19; C2.forEach((p, i) => { p.ly = baixo ? H - 12 - i * passo : 12 + i * passo; p.dir = dir; }); if (n) { const lim = baixo ? py1 + 14 : py0 - 14, u = C2[n - 1].ly, f = baixo ? Math.max(0, (u - lim) * 0.45) : Math.max(0, (lim - u) * 0.45); C2.forEach(p => { p.ly += baixo ? -f : f; }); } });
      });
      L.forEach(p => { const on = aces(p.id), cor = on ? '#ffd23f' : bolCorClara(medCor(p.id)), s = medCurto(p.id), w = bolMede(s), i = p.dir, x0 = i ? W - 8 - w - 12 : 8 + w + 12, x1 = i ? Math.max(p.px + 4, x0 - 18) : Math.min(p.px - 4, x0 + 18), pl = p.px.toFixed(1) + ',' + p.py.toFixed(1) + ' ' + p.px.toFixed(1) + ',' + p.py.toFixed(1) + ' ' + x1.toFixed(1) + ',' + p.ly.toFixed(1) + ' ' + x0.toFixed(1) + ',' + p.ly.toFixed(1);
        nomes += '<g class="rt' + (on ? ' on' : '') + '" data-id="' + p.id + '"><title>' + esc(nomeL(p.id)) + '</title><polyline points="' + pl + '" class="sob"/><polyline points="' + pl + '" fill="none" stroke="' + cor + '" stroke-width="' + (on ? 2 : 1.1) + '"/><circle cx="' + p.px.toFixed(1) + '" cy="' + p.py.toFixed(1) + '" r="2.6" fill="' + cor + '" stroke="#10181b" stroke-width="1"/><rect class="fundo" x="' + (i ? x0 - 4 : 4).toFixed(1) + '" y="' + (p.ly - 8.5).toFixed(1) + '" width="' + (w + 22).toFixed(1) + '" height="17" rx="5"/><rect x="' + (i ? x0 : x0 - 8).toFixed(1) + '" y="' + (p.ly - 4).toFixed(1) + '" width="8" height="8" rx="2" fill="' + cor + '"/><text x="' + (i ? W - 8 : 8) + '" y="' + (p.ly + 4).toFixed(1) + '" text-anchor="' + (i ? 'end' : 'start') + '" fill="' + (on ? '#ffd23f' : '#eaf4f6') + '">' + esc(s) + '</text></g>'; });
    }
  }
  const ori = '<g class="ori"><text x="' + cx + '" y="11" text-anchor="middle">Posterior</text><text x="' + cx + '" y="' + (H - 3) + '" text-anchor="middle">Anterior</text>' + (numeros ? '<text x="8" y="11">D</text><text x="' + (W - 8) + '" y="11" text-anchor="end">E</text>' : '<text x="' + (cx - ext * esc0 * 0.8) + '" y="11" text-anchor="middle">D</text><text x="' + (cx + ext * esc0 * 0.8) + '" y="11" text-anchor="middle">E</text>') + (numeros ? '' : '<path d="M' + (cx - 0.25 * esc0).toFixed(1) + ' ' + (H - 22) + 'v5h' + (0.5 * esc0).toFixed(1) + 'v-5" class="esc"/><text x="' + (cx + 0.25 * esc0 + 7).toFixed(1) + '" y="' + (H - 16) + '">5 mm</text>') + '</g>';
  const svg = box.querySelector('svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
  svg.innerHTML = defs + '<g class="peca' + (aceso.size ? ' dim' : '') + '" transform="translate(' + cx + ' ' + cy + ') scale(' + (esc0 / 100).toFixed(4) + ')">' + g + '</g><g class="nomes">' + nomes + '</g>' + ori;
}
// nomes sempre à vista; os outros aparecem ao tocar, na lista e com "Todos os nomes"
const MED_ESS = new Set(['me_fgr', 'me_fcu', 'me_csl', 'me_csa', 'me_stl', 'me_sta', 'me_ecp', 'me_eca', 'me_rub', 'me_ves', 'me_ret', 'me_tet', 'me_esr', 'me_lis', 'me_cant', 'me_cpost', 'me_clat', 'me_canal', 'me_comb', 'me_gel', 'me_ntor', 'me_iml', 'me_psac', 'me_nlat', 'me_fma', 'me_smp', 'me_rpost', 'me_rant', 'me_gang', 'me_nerv', 'me_dura', 'me_dent', 'a_espant', 'a_espost']);
const medCor = id => META[id].color;

/* ---- régua com a silhueta da medula ---- */
function medRegua() {
  const el = document.querySelector('#med .medregua'); if (!el || el.offsetParent === null) return; const H = el.clientHeight - 8, W = 84, y = s => 4 + s / MED_FIM * H, t = Math.round(MED.t); let h = '';
  const p = lin(0, MED_FIM, 90).map(s => [medF(medT(s)).a * 17, y(s)]), x0 = 66; h += '<path class="sil" d="M' + p.map(q => (x0 + q[0]).toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'L' + p.slice().reverse().map(q => (x0 - q[0]).toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z"/>';
  h += '<rect class="atual" x="' + (x0 - 14) + '" y="' + y(MED_S[t]) + '" width="28" height="' + Math.max(3, y(MED_S[t + 1]) - y(MED_S[t])) + '" rx="2"/>';
  if (MED.les && (!MED.qles || MED.qles.resp)) { const q = medLesFaixa(MED.les, t); h += '<rect class="fles" x="' + (x0 - 16) + '" y="' + y(MED_S[q[0]]) + '" width="32" height="' + Math.max(3, y(MED_S[q[1] + 1]) - y(MED_S[q[0]])) + '" rx="2"/>'; }
  let ult = -99; MED_SEG.forEach((n, i) => { const m = y((MED_S[i] + MED_S[i + 1]) / 2), on = i === t; if (!on && (m - ult < 11.5 || Math.abs(m - y((MED_S[t] + MED_S[t + 1]) / 2)) < 11.5)) return; ult = m; h += '<text class="' + (on ? 'on ' : '') + medRegiao(i).slice(0, 3) + '" x="' + (x0 - 17) + '" y="' + (m + 3.6) + '" text-anchor="end">' + n + '</text>'; });
  el.innerHTML = '<svg width="' + W + '" height="' + (H + 8) + '" role="slider" tabindex="0" aria-label="Segmento da medula" aria-valuemin="1" aria-valuemax="31" aria-valuenow="' + (t + 1) + '" aria-valuetext="' + medN(t) + '">' + h + '</svg>';
}

/* ---- painel ---- */
function medPainel() {
  const t = Math.round(MED.t), nm = medN(t), reg = medRegiao(t), V = MED.via && MED_VIAS[MED.via]; let h = '';
  const lado = k => ['mesmo lado', 'lado oposto', 'os dois lados'][k], chips = '<p class="onde-rot">Acompanhar uma via</p><div class="onde-chips medvias">' + Object.keys(MED_VIAS).map(k => '<button type="button" class="chipbtn" data-mv="' + k + '" aria-pressed="' + (MED.via === k) + '"><i style="background:' + META[MED_VIAS[k].ids[0]].color + '"></i>' + esc(MED_VIAS[k].nome) + '</button>').join('') + '</div>';
  if (MED.quiz) { const q = MED.quiz; h = '<p class="eyebrow">Teste · segmento ' + nm + '</p><h2>' + (q.alvo ? 'Toque em: ' + esc(nomeL(q.alvo)) : 'Fim') + '</h2><p>' + (q.msg || 'Toque na estrutura pedida, no corte.') + '</p><p class="muted">Acertos: ' + q.ok + ' de ' + q.n + '</p><div class="btnrow"><button class="btn" type="button" data-mq="pula">Pular</button> <button class="btn" type="button" data-mq="sai">Sair do teste</button></div>'; }
  else if (V) {
    const ult = V.dir === 'asc' ? 'sobe' : 'desce', semAqui = !medCaminho(MED.via, t).some(q => !q.passa), so = !medCaminho(MED.via, t).length;
    h = '<p class="eyebrow">Via ' + (V.dir === 'asc' ? 'ascendente, sensitiva' : V.dir === 'desc' ? 'descendente, motora' : 'reflexa') + '</p><h2>' + esc(V.nome) + '</h2><p class="medcruza">Cruza <b>' + esc(V.cruza.replace(/^não cruza$/, 'nada')) + '</b>'.replace('Cruza <b>nada</b>', 'Não cruza') + '</p>'.replace('', '');
    if (V.cruza === 'não cruza') h = h.replace('Cruza <b>nada</b>', '<b>Não cruza</b>');
    if (so) h += '<p class="conf">No segmento ' + nm + ' este trato não existe mais. Escolha um nível mais alto.</p>'; else if (semAqui) h += '<p class="conf">' + (MED.via === 'ecp' ? 'No segmento ' + nm + ' não há núcleo torácico: aqui o trato só passa. Veja a sinapse entre T1 e L2.' : 'Neste segmento o trato só passa.') + '</p>';
    h += '<ol class="medpassos">' + V.passos.map(p => '<li class="l' + p[2] + '"><b>' + esc(p[0]) + '</b><span>' + esc(p[1]) + '</span><em>' + lado(p[2]) + '</em></li>').join('') + '</ol><h3>Como testar</h3><p>' + esc(V.exame) + '</p>';
    h += '<h3>Na medula</h3><div class="onde-chips">' + V.ids.map(id => '<button type="button" class="chipbtn" data-tid="' + id + '"><i style="background:' + META[id].color + '"></i>' + esc(nomeL(id)) + '</button>').join('') + '</div>';
    if (V.outro && ITEMS[V.outro[0]]) h += '<div class="btnrow"><button class="btn" type="button" data-mo="' + V.outro[0] + '">Ver no encéfalo: ' + esc(V.outro[1]) + '</button></div>'; h += '<div class="btnrow"><button class="btn" type="button" data-mv="">Deixar de acompanhar</button></div>' + chips;
  } else {
    const G = {}; medLista().forEach(id => { const g = medGrupoDe(id); (G[g] || (G[g] = [])).push(id); });
    const marca2 = reg === 'cervical' ? (t >= 3 ? 'Coluna anterior larga, muita substância branca, grácil e cuneiforme separados.' : 'Muita substância branca e coluna anterior ainda pequena.') : reg === 'torácica' ? 'Colunas finas, coluna lateral presente e núcleo torácico na base da coluna posterior.' : reg === 'lombar' ? (t < 22 ? 'Ainda há coluna lateral e núcleo torácico; a coluna anterior começa a alargar.' : 'Colunas anterior e posterior volumosas, e só o fascículo grácil atrás.') : 'Quase só substância cinzenta, com pouca branca em volta.';
    h = '<p class="eyebrow">Medula ' + reg + '</p><h2>Segmento ' + nm + '</h2><p><b>Como reconhecer:</b> ' + marca2 + '</p><p class="muted">Na coluna: ' + medVertebra(t) + '.' + (t >= 21 ? ' O nervo desce na cauda equina até o seu forame.' : '') + '</p>' + chips;
    h += '<div class="bolsis">' + Object.keys(MED_GRUPOS).filter(g => G[g]).map(g => '<section><h4>' + MED_GRUPOS[g] + '</h4>' + G[g].map(id => '<button type="button" data-tid="' + id + '"><i style="background:' + META[id].color + '"></i><span class="n">' + (MED.num[id] || '') + '</span>' + esc(nomeL(id)) + '</button>').join('') + '</section>').join('') + '</div>';
    if (MED.vista === 'inteira') h += '<p class="onde-rot">Regiões</p><div class="onde-chips">' + ['me_intc', 'me_intl', 'me_cone', 'me_filum', 'me_cauda'].map(id => '<button type="button" class="chipbtn" data-tid="' + id + '">' + esc(nomeL(id)) + '</button>').join('') + '</div>';
    if (MED.vista === 'corte') h += '<div class="btnrow"><button class="btn" type="button" data-mq="vai">Testar este corte</button></div>';
    h += '<p class="muted" style="font-size:12.5px">Desenho próprio, a partir do Machado (caps. 4 e 13), do Duus (fig. 2.20) e do Prometheus (p. 266 a 285). Comprimentos e limites aproximados.</p>';
  }
  infoEl.innerHTML = h; medLiga(infoEl);
}
function medLiga(el) {
  el.querySelectorAll('[data-tid]').forEach(b => b.addEventListener('click', () => medClique(b.dataset.tid)));
  el.querySelectorAll('[data-mv]').forEach(b => b.addEventListener('click', () => medVia(b.dataset.mv === MED.via ? null : b.dataset.mv || null)));
  el.querySelectorAll('[data-mo]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.mo; document.getElementById('modoExplorar').click(); setTimeout(() => select(id), 60); }));
  el.querySelectorAll('[data-mq]').forEach(b => b.addEventListener('click', () => medTeste(b.dataset.mq)));
  el.querySelectorAll('[data-mt]').forEach(b => b.addEventListener('click', () => medIr(+b.dataset.mt)));
}
const _infoMed = renderInfo;
renderInfo = function () {
  if (!MED.on || (state.quiz && !state.quiz.revealed)) return _infoMed();
  if (!state.sel || MED.via || MED.quiz) return medPainel();
  _infoMed(); const id = state.sel, q = MED_INFO[id]; if (!q) return; const ey = infoEl.querySelector('.eyebrow'); if (ey && ey.lastChild) ey.lastChild.textContent = 'Medula espinal';
  const t = Math.round(MED.t), tem = medTem(id, t), vs = Object.keys(MED_VIAS).filter(k => MED_VIAS[k].ids.indexOf(id) >= 0); let h = '';
  if (q[2] !== 'reg') h += '<h3>Onde aparece</h3><p>' + (q[0] === 0 && q[1] >= 29 ? 'Em toda a medula.' : 'De ' + MED_SEG[q[0]] + ' a ' + MED_SEG[q[1]] + '.' + (id === 'me_nlat' ? ' Só nas intumescências: C5 a T1 e L2 a S3.' : '')) + (tem ? '' : ' Não está no segmento ' + medN(t) + '.') + '</p>' + (tem ? '' : '<div class="btnrow"><button class="btn" type="button" data-mt="' + Math.round((q[0] + q[1]) / 2) + '">Ir para ' + MED_SEG[Math.round((q[0] + q[1]) / 2)] + '</button></div>');
  if (vs.length) h += '<div class="onde-chips">' + vs.map(k => '<button type="button" class="chipbtn" data-mv="' + k + '"><i style="background:' + META[id].color + '"></i>Acompanhar: ' + esc(MED_VIAS[k].nome) + '</button>').join('') + '</div>';
  h += '<div class="btnrow"><button class="btn" type="button" data-tid=""' + '>' + (MED.les ? 'Voltar à lesão' : 'Voltar ao segmento ' + medN(t)) + '</button></div>';
  const d = document.createElement('div'); d.innerHTML = h; const f = infoEl.querySelector('.fonte'); if (f) f.before(d); else infoEl.appendChild(d); medLiga(d);
};

/* ---- ações ---- */
function medClique(id) { if (MED.quiz) return medResponde(id); MED.via = null; select(id && id !== state.sel ? id : null, { focus: false }); }
function medVia(k) { MED.via = k; MED.quiz = null; state.sel = null; if (k && !medCaminho(k, Math.round(MED.t)).length) { const q = MED_INFO[MED_VIAS[k].ids[0]]; MED.t = Math.max(q[0], Math.min(q[1] - 2, 6)); } medDesenha(); renderInfo(); if (cascaCel() && k) cascaFolha('meia'); }
function medIr(t) { t = Math.max(0, Math.min(30, Math.round(t))); if (t === Math.round(MED.t) && MED.desenhado) return; MED.t = t; MED.quiz = null; medDesenha(); renderInfo(); }
function medVista(v) { MED.vista = v; if (v !== 'corte') MED.quiz = null; medLayout(); medCamera(); medDesenha(); renderInfo(); }
function medTeste(a) {
  if (a === 'sai') { MED.quiz = null; medDesenha(); renderInfo(); return; } if (a === 'vai') { MED.via = null; state.sel = null; MED.quiz = { ok: 0, n: 0, alvo: null, feitos: new Set() }; }
  const q = MED.quiz; if (!q) return; const L = medLista().filter(id => ['asc', 'desc', 'nuc', 'cinz', 'raiz', 'prop'].indexOf(medGrupoDe(id)) >= 0 && id !== 'me_pro' && !q.feitos.has(id) && document.querySelector('#med .peca [data-id="' + id + '"]')); q.alvo = L.length ? L[Math.floor(Math.random() * L.length)] : null; q.msg = ''; if (q.alvo) q.feitos.add(q.alvo); medDesenha(); renderInfo();
}
const MED_PAI = { me_gel: 'me_cpost', me_npro: 'me_cpost', me_ntor: 'me_cpost', me_iml: 'me_clat', me_nmed: 'me_cant', me_nlat: 'me_cant', me_nfre: 'me_cant', me_nace: 'me_cant', me_fgr: 'me_fpost', me_fcu: 'me_fpost' };
function medResponde(id) { const q = MED.quiz; if (!q || !q.alvo || q.trava || !id) return; const ok = id === q.alvo || MED_PAI[id] === q.alvo; q.n++; if (ok) q.ok++; q.msg = ok ? '<b>Certo.</b>' : '<b>Não.</b> Você tocou em ' + esc(nomeL(id)) + '. A resposta está acesa.'; q.trava = true; state.sel = q.alvo; medDesenha(); renderInfo(); setTimeout(() => { if (MED.quiz !== q) return; q.trava = false; state.sel = null; medTeste('prox'); }, ok ? 900 : 2200); }
function medCamera() {
  if (MED.vista === 'inteira') { const s = medS(MED.t); MED.zoomMax = 170; const tot = MED_VERT[MED_VERT.length - 1][2] + 8; camGoal.theta = Math.PI - 0.32; camGoal.phi = Math.PI / 2 - 0.02; camGoal.target.set(0, medP3(0, 0, tot / 2 - 8)[1], medP3(0, 0, 20)[2]); camGoal.dist = Math.min(165, tot / 2 / Math.tan(camera.fov * Math.PI / 360) * 1.06); }
  else { camGoal.theta = 0.42; camGoal.phi = 0.86; camGoal.target.set(0, MED_K * 0.1, 0); const tg = Math.tan(camera.fov * Math.PI / 360); camGoal.dist = Math.min(46, Math.max(4.9 / (tg * camera.aspect), 4.6 / tg) + (stageEl.clientWidth < 620 ? 3.5 : 15)); }
  marca();
}
// aproxima a vista inteira do segmento em uso
function medFoco() { if (MED.vista !== 'inteira') return; const p = medP3(0, 0, medS(MED.t)); camGoal.target.set(p[0], p[1], p[2]); camGoal.dist = 12; marca(); }

/* ---- montagem do painel e da barra ---- */
(function () {
  const el = document.createElement('div'); el.id = 'med'; el.hidden = true; el.setAttribute('aria-label', 'Medula espinal');
  el.innerHTML = '<div class="medcab"><b class="medtit"></b><div class="seg" role="group" aria-label="Vista"><button type="button" data-mvis="corte">Corte</button><button type="button" data-mvis="bloco">Bloco 3D</button><button type="button" data-mvis="inteira">Inteira</button></div></div><div class="medcorpo"><div class="medregua"></div><div class="medimg"><svg class="medsvg"></svg></div></div><svg class="medrot" aria-hidden="true"></svg>';
  stageEl.appendChild(el);
  const b = document.createElement('div'); b.id = 'medbar'; b.hidden = true; b.className = 'tipainel';
  const C = [['tratos', 'Tratos'], ['soma', 'Somatotopia'], ['nucleos', 'Núcleos'], ['laminas', 'Lâminas de Rexed'], ['raizes', 'Raízes'], ['env', 'Envoltórios e vasos'], ['nomes', 'Todos os nomes'], ['dura', 'Saco dural'], ['vert', 'Vértebras']];
  b.innerHTML = '<div class="medgav" hidden><div class="medcam">' + C.map(c => '<label data-mc="' + c[0] + '"><input type="checkbox" value="' + c[0] + '"> ' + c[1] + '</label>').join('') + '</div></div><div class="lin"><button type="button" data-mp="-1" aria-label="Segmento acima">▲</button><button type="button" data-mp="1" aria-label="Segmento abaixo">▼</button><b class="mednome"></b><input type="range" min="0" max="30" step="1" aria-label="Segmento"></div><div class="lin"><button type="button" class="medfoco">Aproximar</button><button type="button" class="medtodo">Ver inteira</button><button type="button" class="medvia">Vias</button><button type="button" class="medop" aria-expanded="false">Camadas ▸</button><button type="button" class="hud-x" aria-label="Sair da medula">×</button></div>';
  stageEl.appendChild(b);
  el.querySelectorAll('[data-mvis]').forEach(x => x.addEventListener('click', () => medVista(x.dataset.mvis)));
  b.querySelectorAll('[data-mp]').forEach(x => x.addEventListener('click', () => medIr(Math.round(MED.t) + +x.dataset.mp)));
  b.querySelector('input[type=range]').addEventListener('input', e => medIr(+e.target.value));
  b.querySelector('.medop').addEventListener('click', () => { MED.aberto = !MED.aberto; medLayout(); medDesenha(); });
  b.querySelector('.medvia').addEventListener('click', () => { MED.via = null; state.sel = null; medDesenha(); renderInfo(); if (cascaCel()) cascaFolha('meia'); else document.querySelector('.app').classList.remove('sem-painel'); const x = infoEl.querySelector('.medvias'); if (x) x.scrollIntoView({ block: 'nearest' }); });
  b.querySelector('.medfoco').addEventListener('click', medFoco); b.querySelector('.medtodo').addEventListener('click', medCamera);
  b.querySelector('.hud-x').addEventListener('click', () => document.getElementById('modoExplorar').click());
  b.querySelectorAll('.medcam input').forEach(i => i.addEventListener('change', () => { MED.cam[i.value] = i.checked; if (i.value === 'laminas' && i.checked) MED.cam.nucleos = false; if (i.value === 'nucleos' && i.checked) MED.cam.laminas = false; if (i.value === 'soma' && i.checked) MED.cam.tratos = true; medLayout(); medDesenha(); renderInfo(); }));
  const svg = el.querySelector('.medsvg'), id = ev => { const g = ev.target.closest('[data-id]'); return g ? g.dataset.id : null; };
  svg.addEventListener('click', ev => { const k = id(ev); if (k || state.sel || MED.via) medClique(k); });
  const tipM = ev => { const k = id(ev); if (!k || MED.quiz) { tip.hidden = true; return; } tip.textContent = nomeL(k); tip.hidden = false; const r = stageEl.getBoundingClientRect(); tip.style.left = (ev.clientX - r.left + 14) + 'px'; tip.style.top = (ev.clientY - r.top + 14) + 'px'; };
  svg.addEventListener('pointermove', tipM); svg.addEventListener('pointerleave', () => { tip.hidden = true; });
  svg.addEventListener('wheel', ev => { ev.preventDefault(); const n = performance.now(); if (n - (MED.rodou || 0) < 130) return; MED.rodou = n; medIr(Math.round(MED.t) + (ev.deltaY > 0 ? 1 : -1)); }, { passive: false });
  const rg = el.querySelector('.medregua'); let arr = false; const vai = ev => { const r = rg.getBoundingClientRect(); medIr(medT(clamp01((ev.clientY - r.top - 4) / (r.height - 8)) * MED_FIM)); };
  rg.addEventListener('pointerdown', ev => { arr = true; rg.setPointerCapture(ev.pointerId); vai(ev); }); rg.addEventListener('pointermove', ev => { if (arr) vai(ev); }); rg.addEventListener('pointerup', () => { arr = false; });
  addEventListener('keydown', ev => { if (!MED.on || /INPUT|SELECT|TEXTAREA/.test((ev.target || {}).tagName) || document.body.classList.contains('com-inicio')) return; if (ev.key === 'ArrowDown' || ev.key === 'PageDown') { medIr(Math.round(MED.t) + 1); ev.preventDefault(); } else if (ev.key === 'ArrowUp' || ev.key === 'PageUp') { medIr(Math.round(MED.t) - 1); ev.preventDefault(); } });
  // botão do modo, ao lado de Tronco
  const ti = document.getElementById('tiBtn'), m = document.createElement('button'); m.type = 'button'; m.className = 'chipbtn com-ic'; m.id = 'medBtn'; m.setAttribute('aria-pressed', 'false'); m.title = 'Medula espinal: corte em cada segmento, bloco em 3D, medula inteira e vias'; m.innerHTML = cascaIcone('medula') + '<span>Medula</span>'; ti.after(m); m.addEventListener('click', () => medAbrir());
  if (window.ResizeObserver) { let k = 0; new ResizeObserver(() => { if (!MED.on) return; clearTimeout(k); k = setTimeout(() => { medLayout(); medDesenha(); }, 90); }).observe(stageEl); }
})();
// fim da barra de cima, que pode quebrar em duas linhas
function medTopo() { let b = 0; const t = stageEl.getBoundingClientRect().top; stageEl.querySelectorAll('.views .grupo').forEach(g => { const q = g.getBoundingClientRect(); if (q.width && q.height) b = Math.max(b, q.bottom - t); }); return Math.min(140, b + 8); }
function medLayout() {
  const el = document.getElementById('med'), b = document.getElementById('medbar'); el.hidden = b.hidden = !MED.on; stageEl.classList.toggle('em-med', MED.on); stageEl.classList.toggle('med-corte', MED.on && (MED.vista === 'corte' || MED.vista === 'corpo')); if (!MED.on) return;
  el.dataset.vista = MED.vista; el.querySelectorAll('[data-mvis]').forEach(x => x.setAttribute('aria-pressed', x.dataset.mvis === MED.vista ? 'true' : 'false'));
  const so = { corte: ['tratos', 'soma', 'nucleos', 'laminas', 'raizes', 'env', 'nomes'], bloco: ['tratos', 'nucleos', 'raizes', 'nomes'], inteira: ['raizes', 'dura', 'vert'], corpo: [] }[MED.vista]; b.querySelector('.medop').hidden = MED.vista === 'corpo'; b.querySelectorAll('[data-mc]').forEach(l => { l.hidden = so.indexOf(l.dataset.mc) < 0; l.querySelector('input').checked = MED.cam[l.dataset.mc]; });
  b.querySelector('.medgav').hidden = !MED.aberto || MED.vista === 'corpo'; const op = b.querySelector('.medop'); op.textContent = MED.aberto ? 'Camadas ▾' : 'Camadas ▸'; op.setAttribute('aria-expanded', MED.aberto ? 'true' : 'false'); b.querySelector('.medfoco').hidden = b.querySelector('.medtodo').hidden = MED.vista !== 'inteira';
  const rs = stageEl.getBoundingClientRect(), rp = b.getBoundingClientRect(), sd = document.querySelector('.side'); let base = rs.bottom - rp.top + 8; if (sd && sd.dataset.folha === 'meia' && window.innerWidth < 900) base = rs.bottom - (window.innerHeight * 0.48 - 60);
  el.style.top = (window.innerWidth < 900 ? 8 : medTopo()) + 'px'; el.style.bottom = Math.max(8, base) + 'px';
}
function medDesenha() {
  if (!MED.on) return; const t = Math.round(MED.t), b = document.getElementById('medbar'); MED.desenhado = true;
  document.querySelector('#med .medtit').textContent = 'Medula ' + medRegiao(t) + ' · ' + medN(t); b.querySelector('.mednome').textContent = medN(t); b.querySelector('input[type=range]').value = t; b.querySelector('[data-mp="-1"]').disabled = t === 0; b.querySelector('[data-mp="1"]').disabled = t === 30;
  medRegua(); applyVisibility(); if (MED.vista === 'corte') medCorte(); else if (MED.vista !== 'corpo') medPinta3D(); marca();
}

/* ---- entrar e sair ---- */
function medAbrir(t, vista) {
  if (t !== undefined) MED.t = t; if (vista) MED.vista = vista; if (MED.on) { medLayout(); medCamera(); medDesenha(); renderInfo(); return; }
  const sel = state.sel; if (state.bol.on) setBolachas(false); if (state.troncoIso) setTroncoIso(false); const cb = document.getElementById('cbBtn'); if (cb && cb.getAttribute('aria-pressed') === 'true') document.getElementById('modoExplorar').click(); if (state.inflada) setInflada(false);
  state.licao = null; renderLicao(); MED.on = true; MED.via = null; MED.quiz = null; state.sel = MED_INFO[sel] ? sel : null; state.hideL = state.hideR = false; syncHemiUI();
  document.getElementById('medBtn').setAttribute('aria-pressed', 'true'); document.getElementById('modoExplorar').setAttribute('aria-pressed', 'false'); document.getElementById('grpVistas').hidden = true; try { localStorage.setItem('mimir-ultimo', 'medula'); } catch (e) {}
  medLayout(); medCamera(); medDesenha(); renderInfo(); requestAnimationFrame(() => requestAnimationFrame(() => { if (MED.on) { medLayout(); medDesenha(); } }));
}
function medFechar() { if (!MED.on) return; MED.on = false; MED.via = null; MED.quiz = null; MED.desenhado = false; if (MED_INFO[state.sel]) state.sel = null; medGrp.visible = false; document.getElementById('medBtn').setAttribute('aria-pressed', 'false'); document.getElementById('grpVistas').hidden = false; document.querySelector('#med .medrot').innerHTML = ''; medLayout(); medVia3D(); applyVisibility(); applyAppearance(); renderInfo(); }
['modoExplorar', 'bolBtn', 'tiBtn', 'cbBtn', 'tiBtn2'].forEach(k => { const b = document.getElementById(k); if (b) b.addEventListener('click', () => { const era = MED.on; medFechar(); if (era && k === 'modoExplorar') { b.setAttribute('aria-pressed', 'true'); Object.keys(GROUPS).forEach(g => { state.groupOn[g] = g === 'cortex' || g === 'art' || g === 'stem' || g === 'cereb' || g === 'ped'; }); syncLayerUI(); setView('lateral'); camGoal.dist = 40; applyVisibility(); } }, true); });
const _visMed = applyVisibility;
applyVisibility = function () {
  _visMed(); medGrp.visible = MED.on; if (!MED.on) return; const int = MED.vista === 'inteira'; Object.keys(grpObj).forEach(k => { grpObj[k].visible = int && k === 'stem'; });
  if (int) ALLMESH.forEach(m => { if (META[m.userData.id].grp !== 'stem') return; const id = m.userData.id; m.visible = m.visible && id !== 'medula' && id !== 'freticular' && !/^nu/.test(id); });
  if (MED3.todo) MED3.todo.visible = int; if (MED3.bloco) MED3.bloco.visible = MED.vista === 'bloco'; if (medViaGrp) medViaGrp.visible = MED.vista === 'bloco';
};
const _apMed = applyAppearance;
applyAppearance = function () { if (MED.on) { const s = state.sel; state.sel = null; _apMed(); state.sel = s; if (MED.vista === 'corte') medCorte(); else if (MED.vista !== 'corpo') medPinta3D(); return; } _apMed(); };
// toque e nome no 3D: só as malhas da medula
const _rayMed = rayAt;
rayAt = function (e) {
  if (!MED.on) return _rayMed(e); if (MED.vista === 'corte' || MED.vista === 'corpo') return null; const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
  const L = []; medGrp.traverse(o => { if (o.isMesh && o.visible && o.userData.id && !o.userData.semClique && !o.userData.casca && o.material.opacity > 0.25) { let p = o.parent, v = true; while (p && p !== scene) { v = v && p.visible; p = p.parent; } if (v) L.push(o); } });
  const h = ray.intersectObjects(L, false); if (!h.length) return null; let id = h[0].object.userData.id;
  if (id === 'me_cinz') { const y = -h[0].point.z / MED_K, F = medF(Math.round(MED.t)); id = y > F.cz[2][1] * 0.7 ? 'me_cpost' : y < F.cz[18][1] * 0.85 ? 'me_cant' : 'me_zint'; }
  if (id === 'me_flat') { const x = Math.abs(h[0].point.x), y = -h[0].point.z, F = medF(Math.round(MED.t)), th = Math.atan2(x, y); id = th < F.thA ? 'me_fpost' : th < F.thV ? 'me_flat' : 'me_fant'; }
  if (id === 'me_casca') { let bs = 0, bd = 1e9; for (let s = 0; s <= MED_FIM; s += 0.3) { const p = medP3(0, 0, s), d = (p[1] - h[0].point.y) ** 2 + (p[2] - h[0].point.z) ** 2; if (d < bd) { bd = d; bs = s; } } return { id: 'me_casca', t: Math.round(medT(bs)), mesh: h[0].object, point: h[0].point }; }
  return { id, mesh: h[0].object, point: h[0].point };
};
const _hoverMed = hover;
hover = function (e) { if (!MED.on) return _hoverMed(e); if (MED.vista === 'corte' || MED.vista === 'corpo') return; const now = performance.now(); if (now - lastHover < 70) return; lastHover = now; const h = rayAt(e); if (!h) { tip.hidden = true; canvas.style.cursor = 'grab'; return; } tip.textContent = h.id === 'me_casca' ? 'Segmento ' + MED_SEG[h.t] : nomeL(h.id); tip.hidden = false; canvas.style.cursor = 'pointer'; const r = stageEl.getBoundingClientRect(); tip.style.left = (e.clientX - r.left + 14) + 'px'; tip.style.top = (e.clientY - r.top + 14) + 'px'; };
const _pickMed = pick;
pick = function (e) { if (!MED.on) return _pickMed(e); const h = rayAt(e); if (!h) { medClique(null); return; } if (h.id === 'me_casca') { state.sel = null; medIr(h.t); return; } medClique(h.id); };
// escolher uma estrutura da medula em qualquer lugar do atlas (busca, lista, lição) abre o modo
const _selMed = select;
select = function (id, o) {
  if (id && MED_INFO[id] && !MED.on) { const q = MED_INFO[id], t = Math.round(MED.t); state.sel = id; medAbrir(t >= q[0] && t <= q[1] ? t : Math.round((q[0] + q[1]) / 2), q[2] === 'reg' ? 'inteira' : MED.vista === 'inteira' ? 'corte' : MED.vista); if (!document.body.classList.contains('com-inicio') && cascaCel()) cascaFolha('meia'); return; }
  if (id && !MED_INFO[id] && MED.on && id !== 'a_espant' && id !== 'a_espost') { document.getElementById('modoExplorar').click(); }
  if (MED.on) { state.sel = id; state.realce = null; if (id && MED_INFO[id] && MED_INFO[id][2] === 'reg' && MED.vista !== 'inteira') { MED.vista = 'inteira'; medLayout(); medCamera(); } if (id && ((MED_INFO[id] || [])[2] === 'env' || (MED_INFO[id] || [])[2] === 'vaso')) MED.cam.env = true; if (id && (MED_INFO[id] || [])[2] === 'lam') { MED.cam.laminas = true; MED.cam.nucleos = false; } if (id && (MED_INFO[id] || [])[2] === 'nuc') { MED.cam.nucleos = true; MED.cam.laminas = false; } medLayout(); medDesenha(); renderInfo(); markList(); return; }
  _selMed(id, o);
};
// os cortes antigos da medula, dentro do Tronco, abrem aqui
const _corteMed = setCorteTronco;
setCorteTronco = function (k) { const v = { mc: 6, mt: 13, ml: 23 }[k]; if (v !== undefined) { _corteMed(''); medAbrir(v, 'corte'); return; } _corteMed(k); };
TCL_SEQ.splice(TCL_SEQ.indexOf('mc'), 3);
// zoom: a medula inteira precisa de mais distância
// nomes sobre o 3D
const _rotMed = stepRotulos;
stepRotulos = function () {
  if (!MED.on) return _rotMed(); rotEl.hidden = true; pinSvg.style.display = 'none'; const sv = document.querySelector('#med .medrot'); if (MED.vista === 'corte' || MED.vista === 'corpo') { if (sv.innerHTML) sv.innerHTML = ''; return; }
  const W = canvas.clientWidth, H = canvas.clientHeight, r = document.getElementById('med').getBoundingClientRect(), s = stageEl.getBoundingClientRect(), dy = r.top - s.top, dx = r.left - s.left, L = [], v = new THREE.Vector3(), P = (p, id, txt) => { v.set(p[0], p[1], p[2]).project(camera); if (v.z > 1 || Math.abs(v.x) > 1) return; const y = (1 - v.y) / 2 * H - dy; if (y < 6 || y > r.height - 4) return; L.push({ id, txt, x: (v.x + 1) / 2 * W - dx, y }); };
  const t = Math.round(MED.t), hT = r.height, wT = r.width;
  if (MED.vista === 'inteira') { [['me_intc', 5], ['me_intl', 23], ['me_cone', 29.4]].forEach(q => P(medP3(0.5, 0.2, medS(q[1])), q[0])); P(medP3(0, 0, MED_FIM + 9), 'me_filum'); P(medP3(0.7, 0, MED_FIM + 5), 'me_cauda'); if (MED.cam.raizes) { P(medP3(-1.4, 0, medForame(10)), 'me_gang'); P(medP3(-0.75, 0.1, medS(6)), 'me_rpost'); } if (MED.cam.vert) MED_VERT.forEach((q, i) => { if (i % 3 === 0 || i === 24) P(medP3(1.3, -1.4, (q[1] + q[2]) / 2), null, 'Vértebra ' + q[0]); }); P(medP3(-0.7, 0, medS(t)), null, 'Segmento ' + medN(t)); }
  else { const F = medF(t), h = MED_ALT / 2; medLista().forEach(id => { const c = medGrupoDe(id); if (!MED.cam.nomes && (id === 'me_ste' || id === 'me_sol' || id === 'me_reb')) return; if (['asc', 'desc', 'raiz'].indexOf(c) < 0 && ['me_cant', 'me_cpost', 'me_clat', 'me_canal', 'me_comb', 'me_ntor', 'me_fma', 'me_smp'].indexOf(id) < 0) return; const a = medAncora(id, F); if (!a) return; const raiz = c === 'raiz', k = raiz ? (v.set(1, 0, 0).transformDirection(camera.matrixWorldInverse).x > 0 ? 1 : -1) : (L.length % 2 ? 1 : -1); P(medB3(a[0] * (id === 'me_nerv' ? 0.95 : 1) * k, a[1], raiz ? (id === 'me_rpost' || id === 'me_rant' ? -0.08 : -0.21) : h + 0.004), id); }); }
  const est = wT < 620; let h = ''; L.forEach(p => { p.l = p.x < wT / 2 ? 0 : 1; }); const ac = new Set(MED.via ? MED_VIAS[MED.via].ids : state.sel ? [state.sel] : MED.lic && MED.foco || []);
  if (est) { const so = L.filter(p => ac.has(p.id) || !p.id && MED.vista === 'inteira' || (MED.vista === 'inteira' && MED_INFO[p.id] && MED_INFO[p.id][2] === 'reg')); L.length = 0; so.forEach(p => L.push(p)); }
  [0, 1].forEach(i => { const C = L.filter(p => p.l === i).sort((a, b) => a.y - b.y); let y = 56; const ps = Math.min(20, (hT - 70) / Math.max(1, C.length)); C.forEach(p => { p.ly = Math.max(y, p.y); y = p.ly + ps; }); for (let k = C.length - 1, lim = hT - 12; k >= 0; k--) { C[k].ly = Math.min(C[k].ly, lim); lim = C[k].ly - ps; }
    const xs = C.map(p => p.x), w = Math.max(0, ...C.map(p => bolMede(p.txt || medCurto(p.id)))), esq = est ? 8 : 96, bl = MED.vista === 'bloco', ideal = i ? (bl ? wT - w - 14 - (est ? 0 : 52) : Math.min(wT - w - 14, Math.max(...xs, wT / 2) + 60)) : (bl ? esq + w + 8 : Math.max(esq + w + 8, Math.min(...xs, wT / 2) - 60));
    C.forEach(p => { const s2 = p.txt || medCurto(p.id), on = ac.has(p.id), cor = on ? '#ffd23f' : p.id ? bolCorClara(META[p.id].color) : '#37c3cf', w2 = bolMede(s2), lx = ideal, pl = p.x.toFixed(1) + ',' + p.y.toFixed(1) + ' ' + (i ? lx - 8 : lx + 8) + ',' + p.ly.toFixed(1) + ' ' + lx + ',' + p.ly.toFixed(1);
      h += '<g class="rt' + (on ? ' on' : '') + (ac.size && !on ? ' fraco' : '') + '"' + (p.id ? ' data-id="' + p.id + '"' : '') + '><polyline points="' + pl + '" class="sob"/><polyline points="' + pl + '" fill="none" stroke="' + cor + '" stroke-width="' + (on ? 2 : 1.1) + '"/><circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="2.6" fill="' + cor + '"/><rect class="fundo" x="' + (i ? lx : lx - w2 - 12).toFixed(1) + '" y="' + (p.ly - 9).toFixed(1) + '" width="' + (w2 + 12).toFixed(1) + '" height="18" rx="5"/><text x="' + (i ? lx + 6 : lx - 6) + '" y="' + (p.ly + 4).toFixed(1) + '" text-anchor="' + (i ? 'start' : 'end') + '" fill="' + (on ? '#ffd23f' : '#eaf4f6') + '">' + esc(s2) + '</text></g>'; }); });
  if (MED.vista === 'bloco') h += '<text class="med3o" x="' + (est ? 8 : 100) + '" y="' + (hT - 8) + '">Atrás da peça: posterior. De frente: anterior. Arraste para girar.</text>';
  sv.setAttribute('viewBox', '0 0 ' + wT + ' ' + hT); sv.setAttribute('width', wT); sv.setAttribute('height', hT); if (sv.dataset.h !== h) { sv.innerHTML = h; sv.dataset.h = h; }
};
document.querySelector('#med .medrot').addEventListener('click', ev => { const g = ev.target.closest('[data-id]'); if (g) medClique(g.dataset.id); });
// nomes em latim (Terminologia Anatômica) e inglês das estruturas novas
setTimeout(() => { `me_smp|Sulcus medianus posterior|Posterior median sulcus;me_sip|Sulcus intermedius posterior|Posterior intermediate sulcus;me_slp|Sulcus posterolateralis|Posterolateral sulcus;me_sla|Sulcus anterolateralis|Anterolateral sulcus;me_intc|Intumescentia cervicalis|Cervical enlargement;me_intl|Intumescentia lumbosacralis|Lumbosacral enlargement;me_cone|Conus medullaris|Conus medullaris;me_filum|Filum terminale|Filum terminale;me_cauda|Cauda equina|Cauda equina;me_rpost|Radix posterior|Posterior root;me_rant|Radix anterior|Anterior root;me_gang|Ganglion sensorium nervi spinalis|Spinal ganglion;me_nerv|Nervus spinalis|Spinal nerve;me_dura|Dura mater spinalis|Spinal dura mater;me_arac|Arachnoidea mater spinalis|Spinal arachnoid mater;me_dent|Ligamentum denticulatum|Denticulate ligament;me_asul|Arteria sulcalis|Sulcal artery;me_gel|Substantia gelatinosa|Gelatinous substance;me_npro|Nucleus proprius|Nucleus proprius;me_ntor|Nucleus thoracicus posterior|Posterior thoracic nucleus;me_iml|Nucleus intermediolateralis|Intermediolateral nucleus;me_psac|Nuclei parasympathici sacrales|Sacral parasympathetic nuclei;me_nfre|Nucleus nervi phrenici|Phrenic nucleus;me_nace|Nucleus nervi accessorii|Nucleus of accessory nerve;me_fret|Formatio reticularis spinalis|Spinal reticular formation;me_rub|Tractus rubrospinalis|Rubrospinal tract;me_tet|Tractus tectospinalis|Tectospinal tract;me_ves|Tractus vestibulospinales|Vestibulospinal tracts;me_ret|Tractus pontoreticulospinalis|Pontine reticulospinal tract;me_reb|Tractus bulboreticulospinalis|Medullary reticulospinal tract;me_esr|Tractus spinoreticularis|Spinoreticular tract;me_ste|Tractus spinotectalis|Spinotectal tract;me_sol|Tractus spinoolivaris|Spino-olivary tract;me_lis|Tractus posterolateralis|Posterolateral tract;me_pro|Fasciculi proprii|Fasciculi proprii;me_sch|Fasciculus interfascicularis|Interfascicular fasciculus`.split(';').forEach(l => { const q = l.split('|'); if (!NOMES[q[0]]) NOMES[q[0]] = [q[1], q[2]]; }); }, 0);
if (/debug/.test(location.hash)) window.medDebug = { MED, medAbrir, medVista, medIr, medVia, medClique, medF, medForma, medCaminho, MED3, MED_INFO, MED_VIAS, medLista, medGrp };
