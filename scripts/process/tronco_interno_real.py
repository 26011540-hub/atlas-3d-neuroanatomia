"""Núcleos próprios do bulbo e da ponte no modelo realista: oliva, olivares acessórios, grácil, cuneiforme, pontinos,
complexo olivar superior, corpo trapezoide e formação reticular.

Nenhuma fonte aberta usada pelo projeto traz essas formas em detalhe (o Allen dá só o volume da oliva). São modeladas pelo
Mímir: posição pelas regiões da superfície do próprio tronco (oliva, tubérculos, base da ponte) e forma pela descrição dos
livros (Machado, cap. 16 e 17): lâmina pregueada em bolsa com o hilo medial, lâminas acessórias medial e dorsal, colunas sob
os tubérculos, e ilhas de substância cinzenta entre os feixes da base da ponte.
Cada peça fica dentro do tronco e desconta os núcleos dos nervos cranianos (eixos em data/nucleos_eixos.json, lidos do app;
refazer se 07-nervos.js mudar). Grava data/processed/tronco_interno_real.glb -> comprimir.mjs <glb> 0.5
"""
import json, sys
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
sys.path.insert(0, str(Path(__file__).parent))
from comum import PROCESSADO, RAIZ
from suit_cerebelo import gravar_glb
from base_real import fio, elip, une, tira, grade, malha, ruido, rot, K
import volumes_cena as vc


def main():
    e = next(e for e in vc.J if e["id"] == "mesenc"); tr = [q for q in vc.J if q["g"] == "stem" and q["nv"] == e["nv"]]
    solido = nd.binary_fill_holes(vc.enche(*vc.junta(tr))); campo = nd.gaussian_filter(vc.sdf(solido), .7)
    tronco = lambda P: nd.map_coordinates(campo, [(P[a] - vc.O[a]) / vc.G - .5 for a in range(3)], order=1, mode="nearest")
    print("tronco %.1f mL" % (solido.sum() * vc.G ** 3))
    eix = json.loads((RAIZ / "data" / "nucleos_eixos.json").read_text())
    def outros(P, ids):
        d = np.full(P.shape[1:], 1e3, np.float32)
        for k in ids: q = np.array(eix[k]); d = np.minimum(d, fio(P, q[:, :3], q[:, 3]))
        return d
    out = []
    def poe(nid, lado, d, lo, h, alvo, tau=5, menor=0.0):
        if menor:                                                                       # tira ilhas pequenas demais
            r, n = nd.label(d < 0); t = nd.sum(d < 0, r, range(1, n + 1)) * h ** 3; d = np.where(np.isin(r, 1 + np.where(t < menor)[0]), .02, d)
        m = malha(d, lo, h, alvo, tau); out.append((f"{nid}__{lado}", np.asarray(m.vertices), np.asarray(m.faces), None))
        print(f"{nid:12s} {lado} {(d < 0).sum() * h ** 3 * 1000:7.1f} mm3 {len(m.faces)}", np.asarray(m.vertices).min(0).round(2), np.asarray(m.vertices).max(0).round(2), "fora do tronco: %.3f" % tronco(np.asarray(m.vertices).T.reshape(3, -1, 1, 1)).max())

    # ---- núcleo olivar inferior: bolsa pregueada, aberta para dentro e um pouco para trás
    P, lo, h = grade((.25, -5.2, -3.15), (1.1, -4.1, -2.25), .0095); c = K([.695, -4.665, -2.665]); eixo = K([0, .94, .34])      # eixo do bulbo na altura da oliva
    lat = K([.97, .0, .0]) + K([0, -.08, .22]); lat /= np.linalg.norm(lat); eixo -= lat * (eixo @ lat); eixo /= np.linalg.norm(eixo); ant = np.cross(eixo, lat)
    q = P - c[:, None, None, None]; a, b, w = [np.einsum("a,axyz->xyz", v, q) for v in (lat, ant, eixo)]                             # lateral, ventral, cranial
    rx, ry, rz = .255, .235, .335; ro = np.sqrt((a / rx) ** 2 + (b / ry) ** 2 + (w / rz) ** 2) + 1e-6
    th = np.arccos(np.clip(a / rx / ro, -1, 1)); ph = np.arctan2(b / ry, w / rz); s = np.sin(th)
    # pregas: correm do polo lateral para o hilo e se dobram de novo ao longo do caminho
    onda = np.sin(11 * ph + .9 * np.sin(3 * th + 1.1) + .6 * np.sin(2 * ph)) * np.clip(s, 0, 1) ** .8
    r = 1 - .125 * (1 + onda) - .05 * np.sin(8.5 * th + 1.3 * np.sin(4 * ph)) - .03 * np.sin(5 * ph + 7 * th)
    f = ro - r; g = np.sqrt(sum(x ** 2 for x in np.gradient(f, h))) + 1e-6; d = np.abs(f) / np.maximum(g, 1.6) - .0155
    boca = 2.2 + .12 * np.sin(5 * ph); d = np.maximum(d, (th - boca) * .22)                                                          # hilo
    nc = outros(P, ("nuamb", "nuesp5", "nusol")); d = np.maximum(tira(d, nc, .015), tronco(P) + .035)
    poe("nuoliva", "e", d, lo, h, 26000, 3, 2e-5)
    # acessórios: lâminas finas, uma medial (junto ao lemnisco medial) e outra dorsal à bolsa
    med = fio(P, [[.40, -4.98, -2.78], [.385, -4.8, -2.7], [.375, -4.62, -2.63], [.38, -4.45, -2.56]], [.07, .1, .1, .06], .26, (1, 0, .25)) + ruido(P, 16, .006)
    dor = fio(P, [[.6, -4.86, -3.0], [.63, -4.72, -2.95], [.66, -4.56, -2.9], [.68, -4.44, -2.85]], [.06, .09, .09, .05], .26, (.1, -.34, .94)) + ruido(P, 16, .006)
    poe("nuolivam", "e", np.maximum(tira(med, d, .02), tronco(P) + .03), lo, h, 2500); poe("nuolivad", "e", np.maximum(tira(tira(dor, d, .02), nc, .012), tronco(P) + .03), lo, h, 2500)

    # ---- grácil e cuneiforme: colunas sob os tubérculos, com crista ventral
    P, lo, h = grade((.0, -5.6, -3.95), (1.1, -4.2, -2.95), .012); nc = outros(P, ("nu12", "nudx", "nusol", "nuesp5", "nuvest", "flm")); T = tronco(P)
    gr = fio(P, [[.15, -5.45, -3.22], [.18, -5.3, -3.31], [.2, -5.12, -3.4], [.2, -4.96, -3.475], [.2, -4.8, -3.5]], [.03, .08, .1, .1, .05], .8, (0, -.34, .94)); gr = une(gr, fio(P, [[.17, -5.32, -3.22], [.19, -5.1, -3.33]], [.03, .045]), .05)
    cu = fio(P, [[.42, -5.36, -3.5], [.48, -5.12, -3.58], [.53, -4.88, -3.63], [.56, -4.68, -3.63], [.58, -4.5, -3.56]], [.03, .085, .12, .12, .05], .62, (.1, -.34, .94)); cu = une(cu, fio(P, [[.47, -5.15, -3.5], [.54, -4.72, -3.53]], [.03, .05]), .06)
    ac = elip(P, (.74, -4.62, -3.58), (.06, .13, .05), rot((.1, .9, .3)))
    gr += ruido(P, 15, .007); cu += ruido(P, 14, .009)
    gr = np.maximum(tira(gr, nc, .012), T + .04); cu = np.maximum(tira(tira(cu, nc, .012), gr, .015), T + .04); ac = np.maximum(tira(tira(ac, nc, .012), cu, .015), T + .035)
    poe("nugrac", "e", gr, lo, h, 3500, 5, 2e-5); poe("nucun", "e", cu, lo, h, 4500, 5, 2e-5); poe("nucunac", "e", ac, lo, h, 1500, 5, 2e-5)

    # ---- núcleos pontinos: ilhas e faixas transversais entre os feixes longitudinais da base
    P, lo, h = grade((.0, -4.4, -2.6), (1.35, -1.25, -.2), .022); T = tronco(P); rng = np.random.default_rng(11); n = P.shape[1:]
    perf = np.array(json.loads((RAIZ / "dados_brainder" / "marcos.json").read_text(encoding="utf-8"))["tronco"]["perfil"]); ii = np.arange(len(perf))
    u = np.array([.408, -.913]); t = P[1] * .913 + P[2] * .408; tp = perf[:, 0] * .913 + perf[:, 1] * .408; o = np.argsort(tp)        # altura ao longo do eixo e profundidade a partir da face ventral
    nivel = np.interp(t, tp[o], ii[o]); prof = P[1] * u[0] + P[2] * u[1] - np.interp(t, tp[o], (perf @ u)[o])
    N = nd.gaussian_filter(rng.normal(size=n), (6.5, 1.8, 2.4)); N /= N.std(); N2 = nd.gaussian_filter(rng.normal(size=n), (3, 2.2, 2.2)); N2 /= N2.std(); N = .8 * N + .5 * N2
    feixe = np.exp(-(((P[0] - .5) / .3) ** 2 + ((prof - .5) / .2) ** 2)); N = N - 1.1 * feixe                                                # no meio passam os feixes corticospinais: menos substância cinzenta
    d = (1.02 - N) * .035; d = np.maximum.reduce([d, T + .07, prof - .88, (4.9 - nivel) * .12, (nivel - 21.2) * .12, P[0] - 1.1 - .07 * N2])
    poe("nupont", "e", d, lo, h, 20000, 4, 2.2e-4)

    # ---- corpo trapezoide: fibras transversais dos núcleos cocleares que se entrelaçam na linha média; complexo olivar superior
    lv = lambda i, prof: K([np.interp(i, ii, perf[:, 0]) + .408 * prof, np.interp(i, ii, perf[:, 1]) - .913 * prof])                      # nível do tronco e profundidade -> y, z
    P, lo, h = grade((-1.15, -4.15, -3.0), (1.15, -3.2, -1.95), .011); d = None; rng = np.random.default_rng(5); U = K([.913, .408])       # U: ao longo do eixo (cranial)
    for k in range(26):
        a, b2 = rng.uniform(-1, 1, 2), rng.uniform(-1, 1, 2); pt = []
        for x, i, prof, t in ((-1.04, 21.2, 1.2, 0), (-.72, 20.2, 1.2, .2), (-.36, 19.7, 1.12, .38), (0, 19.5, 1.06, .5), (.36, 19.7, 1.12, .62), (.72, 20.2, 1.2, .8), (1.04, 21.2, 1.2, 1)):
            j = a * (1 - t) + b2 * t; esp = .4 + .6 * np.sin(np.pi * t); q = lv(i, prof) + U * j[0] * .17 * esp + K([.408, -.913]) * j[1] * .075; pt.append([x, *q])
        e = fio(P, pt, rng.uniform(.013, .019)); d = e if d is None else une(d, e, .008)
    d = tira(d, outros(P, ("nuesp5",)), .01); poe("ctrap", "m", d, lo, h, 16000, 2)
    P, lo, h = grade((.35, -3.55, -2.75), (.9, -2.85, -2.0), .01); c = lv(17.8, 1.36)
    so = [[.52, c[0] - .16, c[1] - .05], [.6, c[0] - .05, c[1] + .03], [.56, c[0] + .06, c[1] - .03], [.64, c[0] + .17, c[1] + .04]]; d = une(fio(P, so, [.045, .06, .055, .035]), elip(P, (.7, c[0] + .01, c[1] - .02), (.045, .11, .05)), .03) + ruido(P, 18, .006); poe("nuolivas", "e", d, lo, h, 2500)

    # ---- formação reticular: rede de malhas abertas no centro do tegmento, do mesencéfalo ao bulbo
    P, lo, h = grade((.04, -5.45, -3.45), (.9, -.35, -1.2), .017)
    cam = [[x, *lv(i, p)] for i, p, x in ((1.2, 1.0, .36), (4, 1.0, .38), (6, 1.35, .42), (9, 1.6, .45), (13, 1.65, .45), (17, 1.6, .42), (20.5, 1.2, .38), (23, .85, .36), (25.5, .72, .34), (28, .6, .3))]
    col = fio(P, cam, [.12, .2, .24, .27, .27, .25, .23, .19, .16, .07]); q = P + .05 * np.sin(P[[1, 2, 0]] * 9 + 1.0); fr = lambda c: 2 * np.pi * q[c[0]] / c[1]
    X, Y, Zz = fr((0, .34)), 2 * np.pi * (q[1] * .913 + q[2] * .408) / .62, 2 * np.pi * (q[1] * .408 - q[2] * .913) / .34
    rede = (1.0 - np.abs(np.sin(X) * np.cos(Y) + np.sin(Y) * np.cos(Zz) + np.sin(Zz) * np.cos(X))) * .055
    d = une(-rede, -col, .03) * -1; d = tira(d, outros(P, tuple(eix)), .02)
    for c, r in (((.2, -3.19, -2.97), .16), ((.78, -3.68, -2.37), .23), ((.72, -2.23, -2.18), .2), ((.6, c[0], c[1]), .16)): d = tira(d, np.sqrt(sum((P[k] - c[k]) ** 2 for k in range(3))) - r, 0)
    poe("freticular", "e", np.maximum(d, tronco(P) + .08), lo, h, 16000, 8, 2e-3)
    gravar_glb(PROCESSADO / "tronco_interno_real.glb", out)


if __name__ == "__main__": main()
