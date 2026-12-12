/* ===== MEDULA ESPINAL, 2: forma de cada nível =====
   medForma(t) devolve os contornos (cm, metade esquerda do corpo: x > 0) do nível t (0 = C1 ... 30 = coccígeo; aceita frações).
   y > 0 é posterior. Todo contorno tem sempre o mesmo número de pontos, e por isso o corte 2D, a tampa do bloco e as colunas
   3D saem da mesma conta e combinam entre si. */
// meia largura e meia altura (cm) por nível
const MED_TAM = [[0, 0.56, 0.45], [2, 0.6, 0.43], [4, 0.65, 0.42], [6, 0.67, 0.42], [8, 0.56, 0.4], [10, 0.48, 0.37], [14, 0.45, 0.35], [18, 0.47, 0.36], [20, 0.52, 0.39], [23, 0.57, 0.43], [25, 0.5, 0.4], [27, 0.37, 0.31], [29, 0.25, 0.22], [30, 0.17, 0.155]];
// contorno da substância cinzenta: 21 pontos, da comissura (atrás) à comissura (na frente), em frações da meia largura e altura.
// 0-2 base medial da coluna posterior; 3-4 colo; 5-7 ápice; 8-9 colo lateral; 10-11 base e coluna lateral; 12-14 lado da
// coluna anterior; 15-16 ponta; 17-20 face medial e comissura
const MED_CINZ = {
  alta: [0, .06, .08, .07, .14, .16, .19, .36, .28, .52, .4, .66, .5, .7, .52, .6, .42, .42, .35, .26, .36, .1, .42, -.02, .46, -.14, .45, -.32, .4, -.5, .29, -.58, .19, -.5, .17, -.32, .13, -.15, .07, -.1, 0, -.1],
  cerv: [0, .06, .1, .07, .17, .16, .22, .34, .3, .5, .39, .65, .48, .7, .505, .61, .45, .45, .39, .3, .41, .14, .48, .02, .6, -.12, .645, -.34, .56, -.55, .37, -.66, .22, -.58, .19, -.36, .15, -.17, .07, -.11, 0, -.11],
  tor: [0, .02, .1, .03, .17, .12, .22, .3, .31, .47, .41, .64, .475, .7, .5, .62, .44, .44, .37, .25, .365, .1, .47, -.02, .4, -.14, .36, -.32, .37, -.53, .28, -.62, .18, -.56, .18, -.38, .14, -.18, .07, -.1, 0, -.1],
  lomb: [0, .02, .1, .04, .17, .14, .2, .34, .22, .52, .3, .67, .44, .72, .58, .64, .56, .46, .52, .28, .56, .1, .66, -.02, .75, -.18, .76, -.4, .69, -.6, .46, -.66, .24, -.64, .17, -.44, .15, -.22, .07, -.14, 0, -.14],
  sac: [0, .04, .08, .05, .13, .14, .13, .34, .14, .52, .24, .66, .42, .73, .58, .64, .58, .46, .52, .28, .57, .12, .69, 0, .77, -.2, .75, -.46, .62, -.64, .42, -.72, .22, -.66, .15, -.44, .14, -.24, .07, -.14, 0, -.14]
};
const MED_CNIV = [[0, 'alta'], [2.5, 'alta'], [5, 'cerv'], [7, 'cerv'], [9, 'tor'], [18, 'tor'], [22, 'lomb'], [24.5, 'lomb'], [26.5, 'sac'], [30, 'sac']];
const medLerp = (T, t, f) => { let i = 0; while (i < T.length - 2 && t > T[i + 1][0]) i++; const k = clamp01((t - T[i][0]) / (T[i + 1][0] - T[i][0])); return f(T[i], T[i + 1], k); };
const MED_Q = 2.25;   // expoente da superelipse do contorno
// tamanho relativo de cada trato ao longo da medula (sobe ou desce fibra)
const MED_PESO = { me_csl: [[0, 1], [8, 0.95], [18, 0.8], [23, 0.6], [28, 0.3]], me_stl: [[0, 1], [10, 0.9], [20, 0.75], [29, 0.5]], me_sta: [[0, 1], [20, 0.85], [29, 0.6]], me_csa: [[0, 1], [8, 0.75], [13, 0.4]], me_rub: [[0, 1], [13, 0.6]] };

function medForma(t) {
  t = Math.max(0, Math.min(30, t));
  const [a, b] = medLerp(MED_TAM, t, (p, q, k) => [p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]);
  const G0 = medLerp(MED_CNIV, t, (p, q, k) => MED_CINZ[p[1]].map((v, i) => v + (MED_CINZ[q[1]][i] - v) * k));
  const pts = []; for (let i = 0; i < 42; i += 2) pts.push([G0[i] * a, G0[i + 1] * b]);
  const cinz = medSuave(pts, 4), F = { t, a, b, cz: pts, cinz, p: {}, e: {}, l: {} };
  const ySup = x => b * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, x / a), MED_Q)), 1 / MED_Q);
  // ---- contorno com os sulcos
  const nota = (x, x0, w, d) => d * Math.exp(-(((x - x0) / w) ** 2)), xp = pts[6][0] * 1.07, xa = 0.4 * a, xi = 0.235 * a, sip = clamp01((9 - t) / 2);
  const xs = []; for (let i = 0; i < 34; i++) xs.push(0.86 * a * i / 33); [0.012, 0.026, 0.05].forEach(d => [0, xi, xp, xa].forEach(c => { xs.push(Math.max(0, c - d * a)); xs.push(c + d * a); })); xs.sort((p, q) => p - q);
  const cima = xs.map(x => [x, ySup(x) - nota(x, 0, 0.035 * a, 0.1 * b) - nota(x, xi, 0.026 * a, 0.05 * b) * sip - nota(x, xp, 0.032 * a, 0.075 * b)]);
  const lado = []; for (let i = 1; i < 22; i++) { const an = (i / 22 - 0.5) * 2 * Math.asin(Math.pow(1 - Math.pow(0.86, MED_Q), 1 / 2)); const c = Math.pow(Math.cos(an), 2 / MED_Q), s = Math.sign(-an) * Math.pow(Math.abs(Math.sin(an)), 2 / MED_Q); lado.push([a * c, b * s]); }
  const fw = 0.028 * a, fy = -0.3 * b, baixo = xs.slice().reverse().filter(x => x > 0.075 * a).map(x => [x, -ySup(x) + nota(x, xa, 0.03 * a, 0.035 * b)]);
  while (baixo.length > 44) baixo.splice(20, 1); while (baixo.length < 44) baixo.push(baixo[baixo.length - 1].slice());
  const fiss = [[0.062 * a, -0.985 * b], [0.044 * a, -0.955 * b], [fw, -0.9 * b], [fw, -0.7 * b], [fw, -0.5 * b], [fw, fy + 0.03 * b], [fw * 0.6, fy], [0, fy + 0.008 * b]];
  F.borda = cima.concat(lado, baixo, fiss); F.liso = { ySup }; F.xp = xp; F.xa = xa; F.xi = xi; F.sip = sip; F.fy = fy;
  // ---- raios a partir do centro: borda da cinzenta e superfície
  const R = th => 1 / Math.pow(Math.pow(Math.abs(Math.sin(th)) / a, MED_Q) + Math.pow(Math.abs(Math.cos(th)) / b, MED_Q), 1 / MED_Q);
  const Gr = th => { const dx = Math.sin(th), dy = Math.cos(th); let m = 0; for (let i = 0; i < cinz.length - 1; i++) { const [x1, y1] = cinz[i], ex = cinz[i + 1][0] - x1, ey = cinz[i + 1][1] - y1, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-12) continue; const r = (x1 * ey - y1 * ex) / den, u = (x1 * dy - y1 * dx) / den; if (r > m && u >= -1e-6 && u <= 1 + 1e-6) m = r; } return m; };
  const thA = Math.atan2(pts[7][0], pts[7][1]), thV = Math.atan2(pts[15][0], pts[15][1]);   // ápice da coluna posterior e ponta da anterior
  F.thA = thA; F.thV = thV;
  const pt = (th, ro, xm) => { const g = Gr(th), r = g + (R(th) - g) * ro; return [Math.max(xm || 0, r * Math.sin(th)), r * Math.cos(th)]; };
  F.lat = (s, ro) => pt(thA + 0.05 + (thV - thA - 0.05) * s, ro);
  F.ant = (q, ro) => pt(thV + (Math.PI * 0.93 - thV) * q, ro, 0.15 * a);
  const cel = (fn, s0, s1, r0, r1, n) => { n = n || 12; const L = []; for (let i = 0; i <= n; i++) L.push(fn(s0 + (s1 - s0) * i / n, r1)); for (let i = 1; i < 5; i++) L.push(fn(s1, r1 + (r0 - r1) * i / 5)); for (let i = n; i >= 0; i--) L.push(fn(s0 + (s1 - s0) * i / n, r0)); for (let i = 1; i < 5; i++) L.push(fn(s0, r0 + (r1 - r0) * i / 5)); return L; };
  const ok = id => { const q = MED_INFO[id]; return t >= q[0] - 0.5 && t <= q[1] + 0.5; };
  const peso = id => MED_PESO[id] ? medLerp(MED_PESO[id], t, (p, q, k) => p[1] + (q[1] - p[1]) * k) : 1;
  const poe = (id, P, red) => { if (!ok(id)) return; const k = peso(id), c = media2(P), e = red === undefined ? 0.05 : red; P = medChaikin(P).map(q => [c[0] + (q[0] - c[0]) * (1 - e) * Math.sqrt(k), c[1] + (q[1] - c[1]) * (1 - e) * Math.sqrt(k)]); F.p[id] = P; };
  // ---- funículo lateral
  poe('me_ecp', cel(F.lat, 0.05, 0.46, 0.8, 1), 0.02); poe('me_eca', cel(F.lat, 0.47, 0.87, 0.81, 1), 0.02);
  poe('me_csl', cel(F.lat, 0.07, 0.45, 0.26, 0.77));
  poe('me_rub', cel(F.lat, 0.46, 0.565, 0.42, 0.78)); poe('me_reb', cel(F.lat, 0.46, 0.565, 0.2, 0.4));
  poe('me_stl', cel(F.lat, 0.58, 0.9, 0.46, 0.78)); poe('me_esr', cel(F.lat, 0.58, 0.9, 0.22, 0.44));
  poe('me_ste', cel(F.lat, 0.91, 1.02, 0.48, 0.78)); poe('me_sol', cel(F.lat, 0.89, 1.02, 0.8, 1), 0.03);
  // ---- funículo anterior
  poe('me_sta', cel(F.ant, 0.1, 0.86, 0.68, 1), 0.03); poe('me_ves', cel(F.ant, 0.1, 0.86, 0.44, 0.66)); poe('me_ret', cel(F.ant, 0.1, 0.86, 0.24, 0.42));
  const faixa = (x0, x1, y0, y1) => { const L = []; for (let i = 0; i <= 8; i++) L.push([x0 + (x1 - x0) * i / 8, -Math.min(-y0, ySup((x0 + (x1 - x0) * i / 8)) * 0.985)]); for (let i = 1; i <= 8; i++) L.push([x1, L[8][1] + (y1 - L[8][1]) * i / 8]); for (let i = 1; i <= 8; i++) L.push([x1 + (x0 - x1) * i / 8, y1]); for (let i = 1; i < 8; i++) L.push([x0, y1 + (L[0][1] - y1) * i / 8]); return L; };
  poe('me_csa', faixa(fw * 1.5, 0.092 * a, -0.94 * b, -0.36 * b)); poe('me_tet', faixa(0.097 * a, 0.143 * a, -0.95 * b, -0.42 * b));
  // ---- funículo posterior: u = da linha média à coluna posterior, v = da comissura à superfície
  const medial = []; for (let i = 8; i <= 24; i++) medial.push(cinz[i]); medial.push([xp * 0.96, ySup(xp)]);
  const Xm = y => { for (let i = 0; i < medial.length - 1; i++) { const p = medial[i], q = medial[i + 1]; if (y <= q[1] || i === medial.length - 2) return p[0] + (q[0] - p[0]) * clamp01((y - p[1]) / Math.max(1e-6, q[1] - p[1])); } return medial[0][0]; };
  const y0 = pts[1][1] + 0.05 * b, yT = ySup(xp);
  F.post = (u, v) => { const yl = y0 + (yT - y0) * v, x = 0.014 * a + u * (Xm(yl) - 0.03 * a); return [Math.max(0.008 * a, x), y0 + (ySup(Math.max(0, x)) * 0.985 - y0) * v]; };
  const celP = (u0, u1, v0, v1) => { const L = [], n = 10; for (let i = 0; i <= n; i++) L.push(F.post(u0 + (u1 - u0) * i / n, v1)); for (let i = 1; i < n; i++) L.push(F.post(u1, v1 + (v0 - v1) * i / n)); for (let i = 0; i <= n; i++) L.push(F.post(u1 + (u0 - u1) * i / n, v0)); for (let i = 1; i < n; i++) L.push(F.post(u0, v0 + (v1 - v0) * i / n)); return L; };
  const temC = ok('me_fcu'), uG = temC ? 0.36 + 0.5 * smooth(5, 13.5, t) : 0.86; F.uG = uG;
  poe('me_fgr', celP(0, uG, 0.12, 1), 0.015); if (temC && uG < 0.84) poe('me_fcu', celP(uG + 0.012, 0.88, 0.14, 1), 0.015);
  if (ok('me_sch') && uG < 0.8) poe('me_sch', celP(uG - 0.05, uG + 0.07, 0.42, 0.82), 0.1);
  { const L = [], w = 0.085; for (let i = 0; i <= 6; i++) L.push(F.post(0.89, 0.12 + 0.6 * i / 6)); for (let i = 0; i <= 6; i++) L.push(F.post(0.985, 0.72 - 0.66 * i / 6)); for (let i = 0; i <= 6; i++) L.push(F.post(0.95 - 0.94 * i / 6, 0.015)); for (let i = 0; i <= 6; i++) L.push(F.post(0.01 + 0.86 * i / 6, w + 0.02)); F.e.me_pro = [medChaikin(L), medChaikin(cel(F.lat, 0.02, 1, 0.02, 0.2, 22)), medChaikin(cel(F.ant, 0.02, 0.9, 0.02, 0.22, 12))]; }
  { const L = [], s = t2 => pt(t2, 1), g = t2 => pt(t2, 0.1); for (let i = 0; i <= 6; i++) L.push(s(thA - 0.1 + 0.17 * i / 6)); for (let i = 0; i <= 6; i++) L.push(g(thA + 0.05 - 0.13 * i / 6)); F.p.me_lis = medChaikin(L); }
  // ---- núcleos: elipses [cx, cy, rx, ry, ângulo]
  const m = (i, j, k) => [pts[i][0] + (pts[j][0] - pts[i][0]) * k, pts[i][1] + (pts[j][1] - pts[i][1]) * k], el = (id, c, rx, ry, an) => { if (ok(id)) (F.l[id] || (F.l[id] = [])).push([c[0], c[1], rx * a, ry * b, an || 0]); };
  const eixo = Math.atan2(pts[6][0] - (pts[2][0] + pts[10][0]) / 2, pts[6][1] - pts[2][1]), larg = i => Math.hypot(pts[i[0]][0] - pts[i[1]][0], pts[i[0]][1] - pts[i[1]][1]) / a;
  F.eixo = eixo;
  // substância gelatinosa: capuz do ápice
  { const q = m(5, 7, 0.5), c2 = m(4, 8, 0.5), base = [q[0] + (c2[0] - q[0]) * 0.35, q[1] + (c2[1] - q[1]) * 0.35], k = 0.86, P = [m(4, 5, 0.45), pts[5], pts[6], pts[7], m(8, 7, 0.45)].map(p => [base[0] + (p[0] - base[0]) * k, base[1] + (p[1] - base[1]) * k]); const ar = medSuave(P, 4); F.p.me_gel = ar.concat([[base[0] + (P[4][0] - base[0]) * 0.5, base[1] + (P[4][1] - base[1]) * 0.5 - 0.004], base, [base[0] + (P[0][0] - base[0]) * 0.5, base[1] + (P[0][1] - base[1]) * 0.5 - 0.004]]); }
  el('me_npro', m(4, 8, 0.5), larg([4, 8]) * 0.3, 0.075, -eixo);
  el('me_ntor', [pts[2][0] * 1.02 + 0.015 * a, pts[2][1] * 0.75], 0.055, 0.075);
  el('me_iml', [pts[11][0] - 0.055 * a, pts[11][1]], 0.045, 0.05);
  el('me_psac', [pts[11][0] - 0.1 * a, pts[11][1] + 0.02 * b], 0.07, 0.06);
  const vm = [(pts[17][0] + pts[13][0]) / 2, (pts[16][1] + pts[17][1]) / 2], vl = pts[13][0] - pts[17][0];
  el('me_nmed', [pts[16][0] + 0.065 * a, pts[16][1] * 0.82], 0.045, 0.09, -0.1); el('me_nmed', [pts[17][0] + 0.06 * a, pts[17][1]], 0.035, 0.06, 0);
  if (t > 3.5 && t < 8.6 || t > 20.5) { el('me_nlat', [pts[13][0] - vl * 0.2, pts[13][1] + 0.08 * b], vl / a * 0.15, 0.085, 0.2); el('me_nlat', [pts[14][0] - vl * 0.2, pts[14][1] * 0.84], vl / a * 0.15, 0.085, -0.5); el('me_nlat', [vm[0] + vl * 0.06, pts[15][1] * 0.78], vl / a * 0.12, 0.08, 0); }
  el('me_nfre', [vm[0] - vl * 0.06, pts[17][1] * 0.95], 0.04, 0.065); el('me_nace', [pts[13][0] - vl * 0.28, pts[13][1] * 0.98], 0.045, 0.085, 0.2);
  if (ok('me_fret')) el('me_fret', [(pts[9][0] + pts[10][0]) / 2 + 0.05 * a, (pts[9][1] + pts[10][1]) / 2], 0.05, 0.1, 0.1);
  el('me_canal', [0, -0.025 * b], 0.028, 0.032);
  // comissura branca
  F.p.me_comb = [[0, pts[20][1]], [pts[19][0], pts[19][1]], [pts[18][0] * 0.95, pts[18][1]], [0.1 * a, fy + 0.02 * b], [fw, fy + 0.02 * b], [0, fy + 0.02 * b]];
  return F;
}
const media2 = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
// curva suave por pontos (aberta), k subdivisões por trecho
function medSuave(P, k) { const r = [], n = P.length; for (let i = 0; i < n - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)]; for (let j = 0; j < k; j++) { const u = j / k, f = d => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u * u + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * u * u * u); r.push([Math.max(0, f(0)), f(1)]); } } r.push(P[n - 1].slice()); return r; }
// arredonda os cantos de um polígono fechado
function medChaikin(P) { for (let k = 0; k < 2; k++) { const r = [], n = P.length; for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; r.push([p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]); } P = k ? r.filter((_, i) => i % 2 === 0) : r; } return P; }
const MED_FCACHE = new Map();
function medF(t) { const k = Math.round(t * 20) / 20; if (!MED_FCACHE.has(k)) MED_FCACHE.set(k, medForma(k)); return MED_FCACHE.get(k); }
// polígono de uma elipse
const medElipse = (e, n) => lin(0, 1 - 1 / (n || 20), n || 20).map(u => { const g = u * 2 * Math.PI, x = e[2] * Math.cos(g), y = e[3] * Math.sin(g), c = Math.cos(e[4]), s = Math.sin(e[4]); return [e[0] + x * c - y * s, e[1] + x * s + y * c]; });
const medTem = (id, t) => { const q = MED_INFO[id]; return !!q && t >= q[0] - 0.5 && t <= q[1] + 0.5 && (['nuc', 'asc', 'desc'].indexOf(q[2]) < 0 && id !== 'me_sch' || !!(medF(t).p[id] || medF(t).l[id])); };   // núcleos e tratos: só quando têm desenho naquele nível

/* ---- comprimento: posição de cada segmento e de cada forame (cm, a partir do topo de C1); valores aproximados ---- */
const MED_LEN = MED_SEG.map((s, i) => i < 8 ? 1.25 : i < 20 ? 2.15 : i < 25 ? 1.15 : i < 30 ? 0.6 : 0.5);
const MED_S = [0]; MED_LEN.forEach(l => MED_S.push(MED_S[MED_S.length - 1] + l));
const MED_FIM = MED_S[31];
const medS = t => { const i = Math.max(0, Math.min(30, Math.floor(t + 0.5))), u = t + 0.5 - i; return MED_S[i] + MED_LEN[i] * u; };   // t inteiro = meio do segmento
const medT = s => { let i = 0; while (i < 30 && s > MED_S[i + 1]) i++; return i + clamp01((s - MED_S[i]) / MED_LEN[i]) - 0.5; };
// corpos vertebrais: limites inferiores (cm)
const MED_VERT = (function () { const L = []; let y = 0.2; const p = (n, h) => { L.push([n, y, y + h]); y += h; }; lin(1, 7, 7).forEach(i => p('C' + i, i < 3 ? 1.6 : 1.7)); lin(1, 12, 12).forEach(i => p('T' + i, 1.95 + 0.06 * i)); lin(1, 5, 5).forEach(i => p('L' + i, 3.3)); lin(1, 5, 5).forEach(i => p('S' + i, 2.2)); p('Co', 2.5); return L; })();
const medForame = i => { const n = MED_SEG[i], v = k => MED_VERT.find(q => q[0] === k); if (i < 7) return v(n)[1]; if (i === 7) return v('C7')[2]; return v(n)[2]; };   // C1-C7 saem acima; C8 em diante, abaixo
// regra prática do Machado (p. 37): que processo espinhoso fica sobre o segmento
function medVertebra(i) { const n = MED_SEG[i]; if (i < 1) return 'logo abaixo do forame magno'; if (i < 4) return 'processos espinhosos de C1 a C3 (a regra é menos exata aqui)'; if (i === 9) return 'processos espinhosos de C7 e T1'; if (i < 20) return 'processo espinhoso de ' + (i < 9 ? 'C' + (i - 1) : 'T' + (i - 9)); if (i < 25) return 'processos espinhosos de T11 e T12'; return 'processo espinhoso de L1'; }
