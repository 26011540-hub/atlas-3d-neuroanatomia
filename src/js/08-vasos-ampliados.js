/* ===== VASCULARIZAÇÃO AMPLIADA (Machado, cap. 8 e 18; o que ele não descreve está marcado "a confirmar") ===== */
// superfície do cerebelo (malha nova): ponto mais alto e mais baixo perto de (x, z)
const CBG = (function () { const P = CB.HP, g = new Map(); for (let i = 0; i < P.length; i += 3) { const k = Math.round(P[i] / 0.3) + ',' + Math.round(P[i + 2] / 0.3); const c = g.get(k); if (!c) g.set(k, [P[i + 1], P[i + 1]]); else { c[0] = Math.max(c[0], P[i + 1]); c[1] = Math.min(c[1], P[i + 1]); } } return g; })();
const cbY = (x, z, cima) => { const c = CBG.get(Math.round(Math.abs(x) / 0.3) + ',' + Math.round(z / 0.3)); return c ? (cima ? c[0] + 0.08 : c[1] - 0.08) : -3; };
const cbSup = (sx, x, z) => [sx * x, cbY(x, z, true), z], cbInf = (sx, x, z) => [sx * x, cbY(x, z, false), z];
const Bd = (i, lat, p) => i <= 29 ? B(i, lat, p) : desl(B(29, lat, p), 0, -0.183 * (i - 29), -0.082 * (i - 29));   // abaixo do bulbo da malha
const vnt = (i, x, p) => B(i, x, p);
// seios e veias: todos na rede de 01-veias-dados.js

// braços dos colículos e véu medular superior (Machado, cap. 5, figura 5.2; p. 46)
tube('bracinf', [[0.68, -0.95, -2.85], [1.3, -0.75, -2.55], [1.85, -0.45, -2.15]], 0.1, 0.09, { seg: 30, rad: 10 });
tube('bracsup', [[0.72, -0.28, -2.45], [1.55, -0.32, -2.25], [2.35, -0.35, -1.85]], 0.09, 0.08, { seg: 30, rad: 10 });
fita('veusup', [B(6.8, 0, F(6.8) + 0.3), B(9.5, 0, F(9.5) + 0.32), B(12.2, 0, F(12.2) + 0.34)], u => 0.2 + 0.2 * u, 0.025, { mid: true, up: [0, 0.408, -0.913], ponta: false });
// pedúnculos cerebelares (Machado, cap. 5, p. 49): superior ao mesencéfalo, médio à ponte, inferior ao bulbo
tube('pcm', [B(12.5, latT(12.5, 1.3) * 0.88, 1.3), B(14, latT(14, 1.7) + 0.05, 1.9), [2.25, -2.95, -3.35], [2.55, -3.3, -4.25]], 0.42, 0.3, { seg: 40, rad: 14 });
tube('pcs', [B(5.5, 0.48, F(5.5) + 0.22), B(8.5, 0.78, F(8.5) + 0.2), [1.3, -2.65, -4.1], [1.65, -2.95, -4.6]], 0.17, 0.17, { seg: 40, rad: 12 });
tube('pci', [B(26.5, 0.75, F(26.5) + 0.12), B(23.5, 1.05, F(23.5) + 0.35), [1.6, -3.5, -4.05], [1.9, -3.6, -4.6]], 0.19, 0.19, { seg: 40, rad: 12 });

