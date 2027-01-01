/* ===== MODO MÃOS, PARTE 1: DOS PONTOS AOS GESTOS =====
   Recebe os 21 pontos de cada mão (vendor/maos, pelo maos-leitor.js) e devolve o que a pessoa quer fazer. Não toca na tela nem no 3D,
   por isso dá para testar com mãos simuladas (scripts/teste_maos.mjs). Unidade: altura da imagem da câmera = 1, já espelhada.
   Contra a confusão entre as mãos: cada uma tem um número próprio, seguido por posição prevista e lado (direita/esquerda).
   Contra o tremor: filtro One Euro (Casiez 2012), que segura a mão parada e solta quando ela acelera.
   Contra a pinça falsa: distância em 3D e na imagem ao mesmo tempo, dois limiares (fechar e abrir) e tempo mínimo. */
const MAOS_DEDOS = [[5, 6, 8], [9, 10, 12], [13, 14, 16], [17, 18, 20]];
const maosD2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), maosD3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function maosFiltro(minCorte, beta) {   // One Euro para um ponto (x, y): os dois eixos usam a mesma velocidade
  let p = null, v = [0, 0], t0 = 0; const a = (fc, dt) => 1 / (1 + 1 / (2 * Math.PI * fc * dt));
  const f = (q, t) => {
    if (!p) { p = q.slice(0, 2); v = [0, 0]; t0 = t; return p.slice(); }
    const dt = Math.max(1 / 120, Math.min(0.2, t - t0)); t0 = t; const av = a(1.5, dt);
    v = [v[0] + av * ((q[0] - p[0]) / dt - v[0]), v[1] + av * ((q[1] - p[1]) / dt - v[1])];
    const k = a(minCorte + beta * Math.hypot(v[0], v[1]), dt); p = [p[0] + k * (q[0] - p[0]), p[1] + k * (q[1] - p[1])]; return p.slice();
  };
  f.zera = () => { p = null; }; return f;
}
/* Movimento contínuo entre as leituras. A câmera dá uns 30 quadros por segundo e a tela, 60 ou mais. A cada leitura, um filtro alfa-beta
   estima posição e velocidade; a cada quadro da tela, uma mola crítica segue o ponto onde a mão já deve estar. Sem degraus: a
   velocidade do que se vê nunca salta. n = quantas grandezas (giro x e y; ponto x e y; zoom) */
function maosMola(n, W) {
  const z = () => new Array(n).fill(0), M = { x: z(), v: z(), A: z(), V: z(), t: 0, vivo: false };
  M.poe = q => { M.x = q.slice(); M.A = q.slice(); M.v = z(); M.V = z(); M.vivo = true; M.t = 0; };
  M.le = (q, t) => { if (!M.vivo) { M.poe(q); M.t = t; return; } const d = M.t ? Math.max(0.012, Math.min(0.2, t - M.t)) : 0.033; M.t = t; M.d = M.d ? M.d + (d - M.d) * 0.1 : d; const r = Math.max(0, Math.min(1, (M.d - 0.036) / 0.018)), al = 0.5 + 0.2 * r, be = 0.2 + 0.25 * r;   // com poucas leituras, cada uma pesa mais
    for (let i = 0; i < n; i++) { const p = M.A[i] + M.V[i] * d, e = q[i] - p; M.A[i] = p + al * e; M.V[i] += be * e / d; } };
  M.passo = (dt, t) => {   // t no mesmo relógio das leituras; devolve quanto andou
    const age = M.t ? Math.max(0, Math.min(0.11, t - M.t)) : 0, k = Math.max(1, Math.ceil(dt / 0.008)), h = dt / k, a = M.x.slice(), prev = M.t && t - M.t < 0.25;
    for (let i = 0; i < n; i++) { const alvo = M.A[i] + M.V[i] * age, vv = prev ? M.V[i] : 0; for (let j = 0; j < k; j++) { M.v[i] += h * (W * W * (alvo - M.x[i]) + 2 * W * (vv - M.v[i])); M.x[i] += h * M.v[i]; } }
    return M.x.map((x, i) => x - a[i]);
  };
  M.para = () => { M.A = M.x.map((x, i) => x + M.v[i] / W * 0.5); M.V = z(); M.t = 0; };
  return M;
}
function maosMedidas(lm, wl) {   // o que se lê de uma mão num quadro só
  const S = Math.max(maosD2(lm[0], lm[9]), maosD2(lm[5], lm[17]) * 1.25, 0.01), W = Math.max(maosD3(wl[0], wl[9]), 0.01);
  const est = MAOS_DEDOS.map(([m, p, d]) => { const a = [0, 1, 2].map(k => wl[p][k] - wl[m][k]), b = [0, 1, 2].map(k => wl[d][k] - wl[p][k]); return (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b) || 1); });   // 1 = dedo esticado; < 0 = dobrado
  const palma = [0, 1].map(k => (lm[0][k] + lm[5][k] + lm[9][k] + lm[13][k] + lm[17][k]) / 5);
  return { S, est, palma, pinca: Math.max(maosD3(wl[4], wl[8]) / W, 0.85 * maosD2(lm[4], lm[8]) / S) };
}
function maosMotor() {
  const M = { maos: [], cal: { fecha: 0.33, abre: 0.47 }, seq: 0, t: 0, dt: 0.033 };
  let anc = null, par = null, folga = 0, soltou = -9, corte = null, dono = null;
  const nova = (d, t) => ({ id: ++M.seq, palma: d.m.palma, v: [0, 0], lado: 0, visto: t, n: 0, ativa: false, pose: 'nada', cand: 'nada', candT: t, candN: 0, desde: t, congela: false, salto: true, fp: maosFiltro(1.8, 14), fi: maosFiltro(1, 7), fl: Array.from({ length: 21 }, () => maosFiltro(2, 12)) });
  function poseCrua(h, m) {
    const [i, md, an, mi] = m.est, seg = h.pose === 'segura';
    const punho = i < (seg ? 0.35 : 0.1) && md < 0.25 && an < 0.25;
    if (punho || m.pinca < (seg ? M.cal.abre : M.cal.fecha)) return 'segura';
    if (i > 0.6 && md < 0.4 && an < 0.4) return 'aponta';
    { const e = h.pose === 'aberta' ? 0.55 : 0.74; if (i > e && md > e && an > e && mi > e - 0.15) return 'aberta'; }   // a mão largada, meio curvada, não conta
    return 'nada';
  }
  function atualiza(h, d, t) {
    const dt = Math.max(0.005, t - h.visto);
    if (dt > Math.max(0.13, M.dt * 2.5)) { h.fp.zera(); h.fi.zera(); h.fl.forEach(f => f.zera()); h.salto = true; h.v = [0, 0]; }   // sumiu por um instante: recomeça de onde está, sem tranco
    else { const k = 1 - Math.exp(-dt / 0.06); h.v = [0, 1].map(e => h.v[e] + k * ((d.m.palma[e] - h.palma[e]) / dt - h.v[e])); }
    h.visto = t; h.palma = d.m.palma; h.S = d.m.S; h.m = d.m; h.lado += ((d.lado === 'Left' ? -1 : 1) * (d.nota || 1) - h.lado) * (h.n < 5 ? 0.5 : 0.1); h.n++;
    if (h.n >= 3) h.ativa = true;
    h.p = h.fp(d.m.palma, t); h.pts = d.lm.map((q, i) => h.fl[i](q, t)); h.dedo = h.fi(d.lm[8], t);
    const c = poseCrua(h, d.m);
    if (c !== h.cand) { h.cand = c; h.candT = t; h.candN = 0; } h.candN++;
    h.congela = h.pose === 'segura' && c !== 'segura';   // começou a soltar: para na hora, senão o modelo dá um tranco no fim
    const espera = c === 'segura' ? 0.06 : h.pose === 'segura' ? 0.09 : 0.14;
    if (c !== h.pose && h.candN >= 3 - (c === 'segura' ? 1 : 0) && t - h.candT >= espera) { h.pose = c; h.desde = t; h.congela = false; }
  }
  // dets: [{ lm: 21 x [x, y], wl: 21 x [x, y, z], lado, nota }]; t em segundos
  M.quadro = (dets, t) => {
    if (M.t) M.dt += (Math.min(0.5, t - M.t) - M.dt) * 0.2; M.t = t;
    let D = dets.map(d => Object.assign({ m: maosMedidas(d.lm, d.wl) }, d)).filter(d => d.m.S > 0.045 && isFinite(d.m.pinca)).sort((a, b) => (b.nota || 1) - (a.nota || 1));
    D = D.filter((d, i) => !D.slice(0, i).some(o => maosD2(o.m.palma, d.m.palma) < 0.4 * Math.max(o.m.S, d.m.S)));   // a mesma mão contada duas vezes
    const H = M.maos = M.maos.filter(h => t - h.visto < Math.max(h.ativa ? 0.45 : 0.12, M.dt * 3.5));
    // quem é quem: testa as combinações possíveis e fica com a mais barata (distância até onde a mão deveria estar + lado trocado)
    const custo = (h, d) => { const dt = Math.min(0.12, t - h.visto), prev = [h.palma[0] + h.v[0] * dt * 0.8, h.palma[1] + h.v[1] * dt * 0.8], dist = maosD2(prev, d.m.palma); return dist > 0.22 + 2.5 * (t - h.visto) ? 9 : dist + ((d.lado === 'Left' ? -1 : 1) * h.lado < -0.4 ? 0.16 : 0); };
    let melhor = null;
    const tenta = (i, usados, par, c) => { if (i === H.length) { const tot = c; if (!melhor || tot < melhor.c) melhor = { c: tot, par: par.slice() }; return; } tenta(i + 1, usados, par.concat(-1), c + 1.2); D.forEach((d, j) => { if (usados.indexOf(j) >= 0) return; const q = custo(H[i], d); if (q < 9) tenta(i + 1, usados.concat(j), par.concat(j), c + q); }); };
    tenta(0, [], [], 0);
    const pegas = {}; H.forEach((h, i) => { const j = melhor.par[i]; if (j >= 0) { pegas[j] = 1; atualiza(h, D[j], t); } });
    D.forEach((d, j) => { if (pegas[j]) return; const h = nova(d, t); if (H.length < 2) { H.push(h); atualiza(h, d, t); } });
    return intencao(t);
  };
  function intencao(t) {
    const s = { giro: null, eixo: null, solta: null, zoom: 0, corte: 0, aponta: null, segurando: 0, trilho: null };
    const V = M.maos.filter(h => h.ativa), vis = h => t - h.visto < Math.max(0.01, M.dt * 1.6), seg = V.filter(h => h.pose === 'segura');
    // as duas segurando: só aproxima e afasta, pela distância entre elas. Nada de girar ou arrastar junto, que era o que ficava caótico
    if (seg.length === 2) {
      if (!par || par.ids !== seg.map(h => h.id).sort().join()) par = { ids: seg.map(h => h.id).sort().join(), d: null, z: 0, livre: false }; anc = null; corte = null; dono = null; s.segurando = 2; soltou = t;
      if (!seg.some(h => h.congela) && seg.every(vis)) { const d = Math.max(0.05, maosD2(seg[0].p, seg[1].p)); if (par.d && !seg.some(h => h.salto)) { const z = Math.log(d / par.d); if (par.livre) s.zoom = z; else { par.z += z; if (Math.abs(par.z) > 0.035) par.livre = true; } } par.d = d; seg.forEach(h => { h.salto = false; }); } else par.d = null;
      return s;
    }
    if (par) { par = null; folga = t + 0.3; }   // soltou uma das duas: um respiro antes de a outra girar o modelo
    // uma segurando: gira. Manda a que já estava segurando
    const a = seg.find(h => anc && h.id === anc.id) || seg[0]; s.segurando = a ? 1 : 0;
    if (anc && (!a || a.id !== anc.id)) { if (!a && Math.hypot(...anc.v) > 0.55) s.solta = anc.v; anc = null; soltou = t; }
    if (a && !anc) anc = { id: a.id, p: null, v: [0, 0], mv: [0, 0], ac: [0, 0], e: 0, livre: false, lento: t, t };
    if (a) {
      if (vis(a) && !a.congela && t >= folga) {
        const p = a.p.slice(), pulo = a.salto; a.salto = false;
        if (anc.p && !pulo) {
          let d = [p[0] - anc.p[0], p[1] - anc.p[1]]; const dt = Math.max(0.008, t - anc.t), q = Math.exp(-dt / 0.16);
          if (!anc.livre) { anc.mv = [anc.mv[0] + d[0], anc.mv[1] + d[1]]; if (Math.hypot(...anc.mv) > 0.01) { anc.livre = true; anc.lento = t; anc.ac = anc.mv.slice(); } }
          else {
            // ímã de eixo: movimento quase reto sai reto (o desvio lateral pesa pouco); a partir de uns 35 graus é diagonal de verdade
            anc.ac = [anc.ac[0] * q + d[0], anc.ac[1] * q + d[1]]; const e = Math.abs(anc.ac[anc.e]) * 1.25 >= Math.abs(anc.ac[1 - anc.e]) ? anc.e : 1 - anc.e; anc.e = e;
            const k = Math.max(0, Math.min(1, (Math.abs(anc.ac[1 - e]) / Math.max(1e-4, Math.abs(anc.ac[e])) - 0.22) / 0.42)), w = 0.12 + 0.88 * k * k * (3 - 2 * k); d[1 - e] *= w; s.eixo = w < 0.45 ? 'xy'[e] : 'xy';
            s.giro = d; const kv = 1 - Math.exp(-dt / 0.08); anc.v = [0, 1].map(i => anc.v[i] + kv * (d[i] / dt - anc.v[i]));
            if (Math.hypot(...a.v) > 0.05) anc.lento = t; else if (t - anc.lento > 0.3) { anc.livre = false; anc.mv = [0, 0]; anc.v = [0, 0]; s.giro = null; s.eixo = null; }   // mão parada segura o modelo parado de verdade
          }
        }
        anc.p = p; anc.t = t;
      } else anc.p = null;
    }
    // mão aberta subindo ou descendo: um trilho. Vale depois de a mão pousar no ar e de um tempo sem segurar, para o gesto de voltar a mão não contar
    const ab = a || t - soltou < 0.45 ? [] : V.filter(h => h.pose === 'aberta' && vis(h)), b = ab.find(h => corte && h.id === corte.id) || ab[0];
    if (!b || b.p[1] < 0.1 || b.p[1] > 0.93 || b.salto) { corte = null; if (b) b.salto = false; }
    else if (!corte || corte.id !== b.id) corte = { id: b.id, x: b.p[0], y: b.p[1], pronta: false, desde: t, ult: 0 };
    else if (!corte.pronta) { if (Math.hypot(...b.v) > 0.3) corte.desde = t; corte.x = b.p[0]; corte.y = b.p[1]; if (t - corte.desde > 0.4) { corte.pronta = true; corte.y0 = b.p[1]; } }
    else if (Math.abs(b.p[0] - corte.x) > 0.16) corte = null;   // foi para o lado: não era para subir nem descer
    else {
      const PASSO = 0.075, d = b.p[1] - corte.y;
      if (Math.abs(d) > PASSO && t - corte.ult > 0.14) { s.corte = Math.sign(d); corte.y += s.corte * PASSO; corte.ult = t; }
      if (Math.abs(b.p[1] - corte.y) > PASSO * 2.5) corte.y = b.p[1] - Math.sign(d) * PASSO * 2.5;   // gesto muito rápido não vira fila de cortes
      s.trilho = Math.max(-1, Math.min(1, (b.p[1] - corte.y0) / 0.3)); corte.x += (b.p[0] - corte.x) * 0.03;
    }
    // apontar: uma mão por vez, a que começou primeiro
    const ap = a ? [] : V.filter(h => h.pose === 'aponta' && h.cand === 'aponta' && vis(h)), q = ap.find(h => h.id === dono) || ap[0];
    dono = q ? q.id : null; if (q) s.aponta = { id: q.id, p: q.dedo, v: Math.hypot(...q.v) };
    return s;
  }
  M.zera = () => { M.maos = []; anc = par = corte = dono = null; folga = 0; soltou = -9; };
  return M;
}
/* mão articulada em miniatura: desenha os gestos do treino e serve de mão simulada nos testes. dobra: 0 (esticado) a 1, por dedo */
function maosBoneco(pose, o) {
  o = o || {}; const c = o.dobra || { aberta: [0, 0, 0, 0], segura: [0.42, 0.12, 0.08, 0.05], aponta: [0, 1, 1, 1], punho: [1, 1, 1, 1], solta: [0.3, 0.35, 0.38, 0.4] }[pose];
  const P = [[0, 0, 0], [0.26, 0.2, 0.05], [0.47, 0.44, 0.08], [0.66, 0.64, 0.08], [0.82, 0.8, 0.08]], B = [[0.27, 0.95], [0.03, 1], [-0.2, 0.94], [-0.41, 0.81]], L = [[0.46, 0.28, 0.23], [0.5, 0.32, 0.24], [0.47, 0.3, 0.23], [0.36, 0.22, 0.2]], A = [0.13, 0.02, -0.1, -0.24];
  B.forEach((b, i) => { let p = [b[0], b[1], 0], g = 0; P.push(p); L[i].forEach((l, j) => { g += c[i] * [1.35, 1.7, 1.1][j]; const f = Math.cos(g) * l; p = [p[0] + Math.sin(A[i]) * f, p[1] + Math.cos(A[i]) * f, p[2] + Math.sin(g) * l]; P.push(p); }); });
  if (pose === 'segura') { const t = P[8]; P[4] = [t[0] + 0.05, t[1] - 0.07, t[2] - 0.03]; P[3] = [0.62, 0.72, 0.25]; P[2] = [0.46, 0.42, 0.14]; }
  if (pose === 'aponta' || pose === 'punho') { P[4] = [0.12, 0.78, 0.4]; P[3] = [0.36, 0.68, 0.33]; P[2] = [0.42, 0.42, 0.16]; }
  const S = o.S || 0.2, k = o.esq ? -1 : 1, r = o.rol || 0, cx = o.x === undefined ? 0 : o.x, cy = o.y === undefined ? 0 : o.y;
  const g = p => { const x = -k * p[0], y = -p[1] + 0.55, X = x * Math.cos(r) - y * Math.sin(r), Y = x * Math.sin(r) + y * Math.cos(r); return [X, Y, -p[2]]; };
  return { lm: P.map(p => { const q = g(p); return [cx + q[0] * S, cy + q[1] * S]; }), wl: P.map(p => g(p).map(v => v * 0.09)), lado: o.esq ? 'Left' : 'Right', nota: 0.95 };
}
