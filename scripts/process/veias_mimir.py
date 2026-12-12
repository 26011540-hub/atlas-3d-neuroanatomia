"""Seios da dura-máter e veias do Mímir: uma rede só, calculada por fora das superfícies deste cérebro.

Antes só as veias superficiais usavam este método; seios, veias profundas e da fossa posterior eram tubos desenhados à mão
sobre o cerebelo antigo e entravam no cerebelo e no encéfalo. Aqui cada linha é levada para fora do córtex, do tronco e do
cerebelo, as tributárias nascem exatamente na linha do vaso que as recebe e o calibre cresce no sentido do sangue.
Trajetos: Machado, cap. 8 e 18; Prometheus, p. 254-258 (redesenhados, não copiados). Veias finas: ilustrativas.
Usa as funções de arterias_mimir.py. Grava src/js/01-veias-dados.js (VEIA_MIMIR, mesmo formato de ART_MIMIR).
"""
import json as js, sys
from pathlib import Path
AQUI = Path(__file__).resolve().parent; sys.path.insert(0, str(AQUI))
_s = (AQUI / 'arterias_mimir.py').read_text(encoding='utf-8'); exec(compile(_s[:_s.index('# ---- base: troncos desenhados')], 'arterias_mimir (funções)', 'exec'))
RAIZ = AQUI.parents[1]
sLR = np.minimum(np.minimum(sH, sH[::-1]) if False else sH, sT)                        # lado esquerdo: córtex, tronco e cerebelo
ROT = np.load(D + '/../prosencefalo_rotulos.npz'); CUR = js.load(open(RAIZ / 'models/fase5_curvas.json'))


def fora(P, r, F=None, sig=.1, it=16): return encosta(np.array(P, float), sLR if F is None else F, r, it=it, sig=sig, ini=1, fim=1, so_fora=True)
def por(pts, r, F=None, puxa=.5, sig=.16, **k):
    """liga os pontos pelo caminho livre mais curto e tira de dentro das estruturas"""
    F = sLR if F is None else F; L = []
    for a, b in zip(pts[:-1], pts[1:]): L.append(volrota(a, b, F, r, puxa=puxa, **k)[0][(1 if L else 0):])
    return fora(alisa(np.concatenate(L), sig), r, F)
def mediana(P): P = np.array(P); P[:, 0] = 0; return P
def v(id, P, r0, r1, lado=1, pai=None, ip=None): return novo(id, P, pai, r0, r1, lado, ip)
def em(b, f): return b.P[int(round(f * (len(b.P) - 1)))]
def ip(b, q): return int(np.argmin(np.linalg.norm(b.P - np.asarray(q), axis=1)))


# ================= seios =================
# sagital superior: sobre a margem superior dos hemisférios, na linha mediana
Ht = C_H = np.load(D + '/vol.npz')['H']; faixa = Ht[(X > 0) & (X < .42)].any(0); cy, cz = .6, -.4; yy = (np.arange(N[1]) + .5) * G + O[1]; zz_ = (np.arange(N[2]) + .5) * G + O[2]
def borda(ang):
    u = A(np.sin(ang), np.cos(ang)); s = np.arange(2, 11, .03); i = ((cy + u[0] * s - O[1]) / G).astype(int); k = ((cz + u[1] * s - O[2]) / G).astype(int); ok = (i >= 0) & (i < N[1]) & (k >= 0) & (k < N[2]); d = np.where(faixa[i[ok], k[ok]])[0]; return s[ok][d.max()], u
an = np.radians(np.linspace(-6, 196, 60)); Rr = np.array([borda(a)[0] for a in an]); Rr = nd.maximum_filter1d(Rr, 7); Rr = nd.gaussian_filter1d(Rr, 2.2, mode='nearest') + .12
sssP = np.stack([np.zeros(60), cy + np.sin(an) * Rr, cz + np.cos(an) * Rr], 1); sss = v('sss', alisa(sssP, .25), .07, .2, 0); TORC = sss.P[-1]; print('confluência', TORC.round(2))
# transverso: no sulco entre o lobo occipital e o cerebelo, por fora dos dois; sigmóideo em S até o bulbo da jugular
TR = por([TORC, A(1.9, TORC[1] - .12, -8.15), A(3.6, TORC[1] - .35, -7.3), A(4.9, TORC[1] - .8, -5.7), A(5.45, TORC[1] - 1.3, -4.3)], .17, sig=.3); tr = v('stransv', TR, .19, .19, 1, sss, len(sss.P) - 1)
SG = por([tr.P[-1], A(5.35, -3.5, -3.75), A(4.75, -4.45, -3.15), A(4.15, -4.95, -2.95), A(3.6, -5.5, -2.65), A(3.35, -5.85, -2.35)], .17, sig=.26); sg = v('ssigm', SG, .19, .2, 1, tr, len(tr.P) - 1)
JU = spline([sg.P[-1], A(3.28, -6.15, -2.2), A(3.18, -6.9, -2.1), A(3.05, -8.2, -1.95)]); ju = v('jugular', fora(JU, .18), .27, .2, 1, sg, len(sg.P) - 1)
# sagital inferior (margem livre da foice), veia cerebral magna e seio reto (na crista do tentório)
CCv = np.isin(ROT['LAB'], [list(ROT['nomes']).index(q) for q in ('cc_rostro', 'cc_joelho', 'cc_tronco', 'cc_esplenio')]); m0 = int(round(-ROT['LO'][0] / float(ROT['H']))); cc = ROT['LO'][1:] + float(ROT['H']) * np.argwhere(CCv[m0:m0 + 3].any(0))
def sobreCC(g, f): a = np.radians(g); u = A(np.sin(a), np.cos(a)); c = A(1.0, .5); w = (cc - c); m = abs(w @ A(np.cos(a), -np.sin(a))) < .25; e = (w[m] @ u).max() if m.any() else 2; q = c + u * (e + f); return A(0, q[0], q[1])
gal = v('galeno', mediana(spline([A(0, .5, -2.2), A(0, .5, -2.62), A(0, .68, -2.98), A(0, .98, -3.22)])), .11, .15, 0); JG = gal.P[-1]
infS = v('sinf', mediana(spline([sobreCC(8, .95), sobreCC(40, 1.0), sobreCC(75, 1.0), sobreCC(110, .95), sobreCC(140, .85), sobreCC(165, .7), JG])), .035, .075, 0)
topoC = lambda z: max(p[1] for p in ST.V[(abs(ST.V[:, 0]) < .3) & (abs(ST.V[:, 2] - z) < .2)])
rt = spline([JG, A(0, max(.45, topoC(-4.4) + .22), -4.4), A(0, topoC(-5.8) + .24, -5.8), A(0, topoC(-7.0) + .26, -7.0), TORC]); rt = mediana(encosta(rt, sT, .17, it=16, ini=2, fim=2, so_fora=True)); sreto = v('sreto', rt, .13, .17, 0, gal, len(gal.P) - 1)
# occipital e marginal (em volta do forame magno)
eixo = A(0, -.913, -.408); cF = A(0, -6.35, -3.45); ua = A(0, -.408, .913); anel = []
for g in np.linspace(0, 180, 16): t = np.radians(g); anel.append(cF + A(1, 0, 0) * np.sin(t) * 1.55 + ua * np.cos(t) * 1.35)
marg = fora(alisa(np.array(anel), .15), .06); marg[0, 0] = marg[-1, 0] = 0; sm = v('smarg', marg, .055, .055, 1)
oc = [TORC, A(0, TORC[1] - 1.1, -8.2), A(0, TORC[1] - 2.3, -7.4), A(0, -4.6, -6.6), A(0, -5.4, -5.6), sm.P[-1]]; oc = mediana(encosta(spline(oc), sT, .07, it=16, ini=1, fim=1, so_fora=True)); socc = v('socc', oc, .06, .05, 0, sss, len(sss.P) - 1)
# cavernoso: plexo em volta da carótida (que continua visível); intercavernosos; esfenoparietal; oftálmica
ICA = spline([A(1.14, -2.02, 2.2), A(1.06, -2.3, 1.95), A(1.0, -2.55, 1.6), A(1.02, -2.62, 1.12), A(1.08, -2.75, .75), A(1.16, -2.95, .5)]); cav = []
tg = np.gradient(ICA, axis=0); tg /= np.linalg.norm(tg, axis=1)[:, None]; n1 = np.cross(tg, A(1, 0, 0)); n1 /= np.linalg.norm(n1, axis=1)[:, None]; n2 = np.cross(tg, n1); s = np.linspace(0, 1, len(ICA))
for k in range(6):
    f = 2 * np.pi * k / 6 + 2.2 * s * (1 if k % 2 else -1); ra = (.27 + .035 * np.sin(9 * s + k)) * np.sin(np.pi * np.clip(s, .04, .96)) ** .35; P = ICA + n1 * (np.cos(f) * ra)[:, None] + n2 * (np.sin(f) * ra)[:, None]; cav.append(v('scav', P, .075 + .012 * (k % 3), .07))
cA, cP = A(1.1, -2.1, 2.1), A(1.15, -2.85, .55)
for z0, y0 in ((1.86, -2.12), (.74, -2.2)): v('sinterc', spline([A(-.78, y0 - .05, z0 - .02), A(-.35, y0, z0 + .03), A(0, y0 - .01, z0 + .04), A(.35, y0, z0 + .03), A(.78, y0 - .05, z0 - .02)]), .05, .05, 0)
v('sesfpar', por([A(4.35, -.35, 3.45), A(3.0, -1.35, 2.75), cA], .06), .04, .07); v('v_oftsup', spline([A(1.75, -1.95, 4.4), A(1.6, -2.0, 3.6), A(1.32, -2.05, 2.8), cA]) if False else fora(spline([A(1.75, -2.3, 4.5), A(1.6, -2.25, 3.6), A(1.35, -2.15, 2.8), cA]), .07), .05, .07)
# petrosos e plexo basilar
sps = v('spsup', por([cP, A(2.4, -2.6, -.55), A(3.7, -2.45, -1.95), A(4.8, -2.45, -3.35), em(tr, .97)], .07, sig=.2), .06, .075); spi = v('spinf', por([cP, A(1.75, -4.0, -.75), A(2.65, -5.1, -1.75), ju.P[6]], .06, sig=.2), .06, .075)
cl = lambda y, x: A(x, y, float(np.interp(-y, [1.5, 2.4, 3.0, 3.6, 4.15, 4.85, 5.4, 6.0], [.15, .22, .0, -.36, -.82, -1.5, -2.0, -2.45])))
for x0, f in ((.14, 0.), (.4, 1.6)): v('plexbas', np.array([cl(y, x0 + .09 * np.sin(4.2 * y + f)) for y in np.linspace(-2.35, -5.95, 70)]), .032, .04)
for y in (-2.5, -3.15, -3.75, -4.35, -4.95, -5.5): v('plexbas', spline([cl(y, -.45), cl(y - .12, -.2), cl(y + .02, 0), cl(y - .12, .2), cl(y, .45)]), .028, .028, 0)
v('plexbas', spline([cl(-2.45, .42), A(.85, -2.7, .42), cP]), .035, .05)
# emissárias: saem dos seios para fora do crânio
def sai(b, f, d1, d2, lado=1, r=.045): p = em(b, f); v('v_emiss', spline([p, p + A(*d1), p + A(*d2)]), r, r * .6, lado)
sai(sss, .62, (.28, .5, -.02), (.5, 1.05, -.06)); sai(sss, 1., (0, -.22, -.55), (0, -.3, -1.1), 0); sai(sg, .22, (.5, -.1, -.3), (.95, -.25, -.65)); sai(ju, .04, (-.2, -.45, -.5), (-.45, -1.0, -1.0))

# ================= sistema profundo =================
teto = {.95: .46, .6: .6, .3: .68, 0.: .72, -.3: .75, -.6: .78, -.9: .8, -1.2: .75, -1.5: .64}                  # tela corióidea, sob o fórnice
vi = v('vint', spline([A(.13, .5, 1.0)] + [A(.075, y + .03, z) for z, y in list(teto.items())[1:]] + [A(.06, .52, -1.9), gal.P[0]]), .045, .075); FM = vi.P[0]
es = np.array(CUR['estria_t']); es = es[::-1] + A(-.03, .03, 0); v('v_talest', spline(np.vstack([es[8:][::1], A(.75, 1.35, .72)[None], A(.33, .85, .98)[None], FM[None]])) if False else spline(np.vstack([es[6:], A(.82, 1.42, .66)[None], A(.34, .8, .99)[None], FM[None]])), .022, .045, 1, None)
pl = np.array(CUR['plexo']); v('v_coroid', spline(np.vstack([pl[14:3:-1] + A(.05, .07, 0), A(.3, 1.5, .55)[None], A(.28, .95, .95)[None], FM[None]])), .018, .035)
v('v_septo', spline([A(.1, 1.45, 2.55), A(.085, 1.15, 1.95), A(.08, .8, 1.4), FM]), .02, .035)
bs = v('basal', por([A(1.3, -1.12, 1.3), A(1.75, -1.02, .1), A(1.95, -.8, -1.0), A(1.75, -.3, -2.05), A(.95, .3, -2.55), em(gal, .35)], .06, sig=.2), .05, .085)
ins = Pc[Dk == 'insula']; q = ins[np.argmin(np.linalg.norm(ins - A(ins[:, 0].max(), .6, .6), axis=1))] + A(.16, 0, 0)
v('v_profmed', por([q, A(ins[:, 0].max() - .1, -1.0, 1.0), A(2.4, -1.3, 1.45), bs.P[0]], .05), .03, .055); v('v_cerant', por([A(.14, -.1, 3.0), A(.16, -.85, 2.25), A(.7, -1.12, 1.75), bs.P[0]], .045, xmin=.08), .025, .045)
q = fora(spline([em(bs, .3), A(.8, -1.22, .12), A(.4, -1.32, .2), A(0, -1.36, .22)]), .05); v('v_comunpost', np.concatenate([q * A(-1, 1, 1), q[::-1][1:]]), .025, .025, 0)
SV = Sup(C['vH'], C['fH'], sH, .5)
def rota(S_, ids, sig=.13):
    R = []
    for a, b in zip(ids[:-1], ids[1:]): d, p = S_.rotas(np.array([a]), np.zeros(1)); R += S_.volta(p, b)[(1 if R else 0):]
    return alisa(S_.V[R], sig)
def sup_veia(id, S_, F, ids, r0, r1, destino=None, pai=None, lado=1):
    """veia de superfície: ids vai do destino para a periferia; destino é o ponto no vaso que a recebe"""
    P = encosta(rota(S_, ids, .15), F, .55 * r0, it=12, sig=.1, ini=0)
    if destino is not None: P = np.concatenate([ream([destino, P[0]], .04)[:-1], P]); n = min(len(P) - 1, 26); P[:n + 1] = alisa(P[:n + 1], .12)[np.linspace(0, len(alisa(P[:n + 1], .12)) - 1, n + 1).astype(int)]
    return v(id, P, r0, r1, lado, pai)
regS = lambda dk, o=(0, 0, 0): (lambda p: SV.perto(p[np.argmin(np.linalg.norm(p - p.mean(0) - np.array(o), axis=1))]))(Pc[Dk == dk])
sup_veia('v_occint', SV, sHF, [SV.perto(A(.12, .62, -3.7)), regS('pericalcarine', (0, 0, .6)), regS('cuneus', (0, .2, -.4))], .045, .02, em(gal, .8), gal)

# ================= fossa posterior (superfície do tronco com o cerebelo) =================
perto = lambda *p: ST.perto(A(*p)); tp = lambda x, z: perto(x, max([p[1] for p in ST.V[(abs(ST.V[:, 0] - x) < .15) & (abs(ST.V[:, 2] - z) < .15)]]), z); fd = lambda x, z: perto(x, min([p[1] for p in ST.V[(abs(ST.V[:, 0] - x) < .15) & (abs(ST.V[:, 2] - z) < .15)]]), z)
def medianaV(b): b.P[:, 0] = 0; return b
medianaV(sup_veia('v_vermsup', ST, sTF, [tp(.03, -3.7), tp(.03, -4.6), tp(.03, -5.7)], .05, .02, em(gal, .7), gal, 0))
medianaV(sup_veia('v_verminf', ST, sTF, [perto(.03, TORC[1] - .9, -7.9), perto(.03, TORC[1] - 2.0, -7.4), fd(.03, -6.3)], .05, .02, em(sreto, .97), sreto, 0))
cs = [sup_veia('v_cerebsup', ST, sTF, [ST.perto(em(tr, f) + A(*d)), tp(*a), tp(*b)], .048, .02, em(tr, f), tr) for f, d, a, b in ((.25, (-.1, -.1, .5), (1.5, -6.5), (1.0, -5.0)), (.55, (-.3, -.1, .4), (2.9, -5.8), (2.1, -4.3)), (.85, (-.4, 0, .2), (3.9, -4.6), (3.0, -3.6)))]
ci = [sup_veia('v_cerebinf', ST, sTF, [ST.perto(em(b, f) + A(*d)), fd(*a), fd(*c)], .048, .02, em(b, f), b) for b, f, d, a, c in ((tr, .4, (-.2, -.5, .2), (2.3, -6.8), (1.2, -5.9)), (tr, .8, (-.3, -.6, .1), (3.8, -5.6), (2.6, -5.0)), (sg, .35, (-.4, -.2, -.2), (4.2, -4.1), (3.2, -4.2)))]
am = sup_veia('v_amponte', ST, sTF, [perto(.36, -1.65, -.3), perto(.34, -2.4, -.2), perto(.3, -3.2, -.6), perto(.28, -4.1, -1.5)], .03, .018); pm = v('v_pontomes', fora(por([em(bs, .38), A(1.45, -1.35, -.5), A(.8, -1.45, -.3), am.P[0]], .035), .035), .035, .03, 1, bs, ip(bs, em(bs, .38)))
la = sup_veia('v_alponte', ST, sTF, [perto(1.15, -1.75, -.6), perto(1.35, -2.6, -.75), perto(1.3, -3.4, -1.1), perto(1.1, -4.0, -1.7)], .028, .016)
bu = v('v_ambulbo', encosta(spline([am.P[-1], A(.12, -4.4, -2.0), A(.03, -4.75, -2.25), A(.03, -5.4, -2.65), A(.03, -6.2, -3.05)]), sT, .035, it=12, ini=1), .026, .022)
sup_veia('v_recesso', ST, sTF, [perto(2.7, -3.3, -1.75), perto(2.3, -3.75, -2.4), perto(1.5, -3.9, -2.75)], .035, .018, em(sps, .45), sps)

# ================= superficiais do cérebro =================
SUL2 = SUL; sv = np.where(lab == SUL.index('s_lateral') + 1)[0]
def emerge(z): q = W[sv[(abs(W[sv, 2] - z) < .35) & (prof[sv] < .7) & (W[sv, 0] > 3.2)]].mean(0); c = SV.kd.query_ball_point(q, .7); c = [i for i in c if abs(SV.V[i, 2] - z) < .3] or [SV.perto(q)]; return int(max(c, key=lambda i: SV.gap[i]))
def lateral(y, z): m = np.where((abs(SV.V[:, 1] - y) < .25) & (abs(SV.V[:, 2] - z) < .25))[0]; return int(m[np.argmax(SV.V[m, 0])])
def alto(z, x=.5): m = np.where((abs(SV.V[:, 0] - x) < .12) & (abs(SV.V[:, 2] - z) < .2))[0]; return int(m[np.argmax(SV.V[m, 1])])
def noSSS(z): m = [i for i in range(len(sss.P)) if sss.P[i, 1] > 0]; return sss.P[min(m, key=lambda i: abs(sss.P[i, 2] - z))]
e0 = emerge(3.4); c0 = volrota(A(1.3, -2.05, 1.95), SV.V[e0], LIVRE, .06, puxa=.4)[0]; P = np.concatenate([alisa(c0, .15)[:-1], encosta(rota(SV, [e0, emerge(1.8), emerge(.2), emerge(-1.4), emerge(-3.0)], .16), sHF, .04, it=10, ini=0)]); silv = v('silv', fora(alisa(P, .1), .05, sH), .07, .035)
for z0, y0 in ((6.1, 2.0), (4.8, 3.1), (3.4, 3.5), (1.9, 3.8), (.5, 3.6), (-2.9, 3.7), (-4.4, 3.4), (-5.9, 2.4)): sup_veia('vsup', SV, sHF, [alto(z0 + .25), lateral(y0, z0)], .052, .02, noSSS(z0 + .75), sss)          # chegam ao seio inclinadas para a frente
tro = sup_veia('trolard', SV, sHF, [alto(-1.3), regS('postcentral', (0, 1.5, -.4)), regS('postcentral', (.3, -1.0, 0)), emerge(-.6)], .07, .05, noSSS(-.8), sss)
b0 = SV.perto(em(tr, .72) + A(0, .5, .3)); lb = sup_veia('labbe', SV, sHF, [b0, regS('inferiortemporal', (0, .4, -2.2)), regS('middletemporal', (0, .3, -1.0)), emerge(-1.6)], .065, .045, em(tr, .72), tr)
sup_veia('vinf', SV, sHF, [SV.perto(em(tr, .5) + A(-.3, .4, .5)), regS('fusiform', (.3, 0, -.6)), regS('fusiform', (.2, 0, 1.6))], .05, .02, em(tr, .5), tr)
sup_veia('vinf', SV, sHF, [SV.perto(em(sps, .35) + A(.2, .3, 0)), regS('inferiortemporal', (-.3, -.2, 1.6))], .042, .018, em(sps, .35), sps)

# ---- ramos finos: periferia do córtex e do cerebelo
_e = _s[_s.index('# ---- ramos finos até a periferia'):_s.index("ids=lambda *q")].replace('F,.012,', 'F,(.034 if S_ is ST else .024),'); exec(compile(_e, 'arterias_mimir (ramos)', 'exec')); ids = lambda *q: [b for b in AR if b.id in q]
dkS = Dk[kd.query(SV.V)[1]]; nao = np.isin(dkS, ['unknown', 'corpuscallosum_corte', 'insula', 'transversetemporal', 'entorhinal']); lt = (SV.V[:, 0] > 1.1) & ~nao
espalha(SV, sHF, lt & (SV.V[:, 1] > 1.2), 1.75, ids('vsup', 'trolard'), .014); espalha(SV, sHF, lt & (SV.V[:, 1] < .9), 1.9, ids('labbe', 'vinf', 'silv'), .014)
cbm = (ST.V[:, 2] < -3.2) & (ST.V[:, 0] > .3); espalha(ST, sTF, cbm & (ST.V[:, 1] > -2.7), 1.5, ids('v_cerebsup'), .013); espalha(ST, sTF, cbm & (ST.V[:, 1] < -3.9), 1.6, ids('v_cerebinf'), .013)

# ---- calibre: tronco de r0 a r1 (seios e profundas: r1 no destino); nas de superfície afina para a periferia e a lei de Murray segura o tronco
SUPF = {'vsup', 'trolard', 'labbe', 'vinf', 'silv', 'v_cerebsup', 'v_cerebinf', 'v_vermsup', 'v_verminf'}
for b in AR:
    u = b.S / b.S[-1]; r1 = b.r1 if b.r1 is not None else b.r0 * .6; b.R = b.r0 + (r1 - b.r0) * (u if b.id not in SUPF else u ** .8)
    if b.r0 <= .03 and b.id in SUPF: b.R = np.minimum(b.R, .026 * (1 - .5 * u))
for b in AR:
    if b.pai is not None and b.id in SUPF: b.R = np.minimum(b.R, max(b.pai.R[b.ip], .012)); k = min(len(b.R), 8); b.R[:k] *= 1 + .5 * np.linspace(1, 0, k) ** 2; b.R = np.minimum(b.R, max(b.pai.R[b.ip], .012))
ju.R = np.interp(ju.S, [0, .25, .7, ju.S[-1]], [.2, .27, .2, .19]); SAIDA_MIN = {}
print(f"{'veia':12s}  n  compr  raio          a superfície fica (cm)   dentro"); ruim = []
for i in sorted(set(b.id for b in AR)):
    L = [b for b in AR if b.id == i]; P = np.concatenate([b.P for b in L]); R = np.concatenate([b.R for b in L]); s = amostra(sLR, P); d = np.mean(s < -.03) * 100; print(f"{i:12s} {len(L):3d} {sum(b.S[-1] for b in L):6.1f}  {R.max():.3f}-{R.min():.3f}  {s.min():+.2f}  {d:4.0f}%"); ruim.append((d, i))
def simplifica(P, R):
    h = np.clip(R * 1.4, .07, .18); s = cumul(P); L = [0]
    for i in range(1, len(P)):
        if s[i] - s[L[-1]] >= h[i]: L.append(i)
    if s[-1] - s[L[-1]] < h[-1] * .4 and len(L) > 1: L[-1] = len(P) - 1
    elif L[-1] != len(P) - 1: L.append(len(P) - 1)
    return L
out = {}
for b in AR: out.setdefault(b.id + ('|0' if b.lado == 0 else '|1'), []).append([int(round(x)) for k in simplifica(b.P, b.R) for x in (*(b.P[k] * 200), b.R[k] * 2000)])
t = js.dumps(out, separators=(',', ':')); (RAIZ / 'src/js/01-veias-dados.js').write_text('/* Seios e veias do Mímir: linhas centrais e calibres calculados por scripts/process/veias_mimir.py por fora das superfícies\n   deste cérebro. "id|1" = lado esquerdo (o direito é espelho), "id|0" = mediana; cada ramo: x, y, z (1/200 cm) e raio (1/2000 cm). */\nconst VEIA_MIMIR = ' + t + ';\n', encoding='utf-8', newline='\n')
print(len(AR), 'ramos', len(t) // 1024, 'KB')
