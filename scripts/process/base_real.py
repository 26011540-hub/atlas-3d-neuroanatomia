"""Base do diencéfalo no modelo realista: hipófise, quiasma e nervo óptico, bulbo e trato olfatórios, pineal, comissuras
posterior e das habênulas e lâmina terminal, em superfícies contínuas.

- Nervo óptico: Visible Korean (CC BY-NC 4.0); a parte junto ao quiasma é levada, com decaimento
  suave, até o quiasma do Mímir (o registro afim desse atlas erra 3 a 5 mm ali).
- Quiasma: união suave entre o fim do trato óptico (Allen) e o começo do nervo óptico (Visible Korean).
- Trato e bulbo olfatórios: trajeto do Allen HRA 3D 2020, apoiado na face inferior do córtex do Mímir.
- Hipófise, filamentos olfatórios, pineal, comissuras e lâmina terminal: modeladas pelo Mímir (nenhuma fonte aberta usada as tem em detalhe),
  com as proporções descritas nos livros e presas às peças vizinhas (túber cinéreo, aqueduto, habênulas, comissura anterior).
Cada peça é um campo de distância; peças vizinhas descontam umas às outras. Grava data/processed/base_real.glb.
Depois: node scripts/process/comprimir.mjs data/processed/base_real.glb 0.5
"""
import json, sys
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
from skimage.measure import marching_cubes
sys.path.insert(0, str(Path(__file__).parent))
from comum import Malha, PROCESSADO, decimar, suavizar
from suit_cerebelo import aplicar, gravar_glb
from vk_nervos import NC, ler_stl

K = np.array
C = np.load(PROCESSADO / "cena" / "vol.npz")["H"]; CG, CO = 0.06, K([-7.5, -10.0, -10.0])


def base_cortex(x, z):
    """Altura da face inferior do córtex, a mais baixa numa janela de 2 mm."""
    i, k = int((x - CO[0]) / CG), int((z - CO[2]) / CG); s = C[i - 1:i + 2, :, k - 1:k + 2].any((0, 2)); return CO[1] + CG * np.where(s)[0].min()


def ruido(P, f, a): return a * (np.sin(P[0] * f + 1.3) * np.cos(P[1] * f * 1.2 + .4) + .6 * np.sin(P[2] * f * 1.4 + P[0] * f * .6 + 2.1))
def rot(ax):                                                                    # base ortonormal com o terceiro eixo em ax
    c = K(ax, float); c /= np.linalg.norm(c); a = np.cross([0, 1, 0], c); a = a / np.linalg.norm(a) if np.linalg.norm(a) > 1e-3 else K([1., 0, 0]); return np.stack([a, np.cross(c, a), c])
def elip(P, c, r, R=None):
    q = P - K(c)[:, None, None, None]
    if R is not None: q = np.einsum("ab,bxyz->axyz", R, q)
    r = K(r)[:, None, None, None]; k0 = np.sqrt(((q / r) ** 2).sum(0)); k1 = np.sqrt(((q / r ** 2) ** 2).sum(0)) + 1e-9; return k0 * (k0 - 1) / k1
def fio(P, pts, raio, achata=1.0, up=(0, 1, 0)):
    """Tubo por pontos, com raio variável e seção achatada na direção up."""
    pts = K(pts, float); n = len(pts); u = np.linspace(0, n - 1, (n - 1) * 8 + 1)
    from scipy.interpolate import CubicSpline
    L = CubicSpline(np.arange(n), pts)(u) if n > 2 else np.stack([np.interp(u, np.arange(n), pts[:, k]) for k in range(3)], 1)
    R = np.interp(u, np.arange(n), raio) if np.ndim(raio) else np.full(len(u), raio); s = 1 / achata; up = K(up, float); up /= np.linalg.norm(up)
    def T(v): return v + (s - 1) * up * (v @ up)[..., None] if achata != 1 else v
    A = T(L); d = np.full(P.shape[1:], 1e3, np.float32); e0 = [P[0][:, 0, 0], P[1][0, :, 0], P[2][0, 0, :]]
    for i in range(len(u) - 1):                                                  # só a caixa em volta de cada trecho (mais 1,4 mm)
        mg = max(R[i], R[i + 1]) + .14; c = tuple(slice(*np.searchsorted(e0[k], [min(L[i][k], L[i + 1][k]) - mg, max(L[i][k], L[i + 1][k]) + mg])) for k in range(3))
        Q = T(np.moveaxis(P[(slice(None),) + c], 0, -1))
        if not Q.size: continue
        ab = A[i + 1] - A[i]; t = np.clip(((Q - A[i]) @ ab) / (ab @ ab + 1e-12), 0, 1); e = np.linalg.norm(Q - A[i] - t[..., None] * ab, axis=-1) - (R[i] + (R[i + 1] - R[i]) * t); d[c] = np.minimum(d[c], e)
    return d
def une(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def tira(a, b, folga): return np.maximum(a, folga - b)


def grade(lo, hi, h):
    e = [np.arange(lo[a], hi[a] + h, h) for a in range(3)]; return np.stack(np.meshgrid(*e, indexing="ij")).astype(np.float32), K(lo, float), h
def malha(d, lo, h, alvo, tau=6):
    v, f, _, _ = marching_cubes(np.pad(d, 2, constant_values=1.0), 0.0); m = Malha("", lo + h * (v - 2), f, "Mímir (cm)", [])
    r = np.cross(m.vertices[m.faces[:, 1]] - m.vertices[m.faces[:, 0]], m.vertices[m.faces[:, 2]] - m.vertices[m.faces[:, 0]])
    if (np.einsum("ij,ij->i", m.vertices[m.faces[:, 0]], r).sum()) < 0: m.faces = m.faces[:, ::-1].copy()
    suavizar(m, tau)
    if len(m.faces) > alvo: decimar(m, alvo)
    return m


def main():
    out = []
    def poe(nid, lado, m): out.append((f"{nid}__{lado}", np.asarray(m.vertices), np.asarray(m.faces), None)); print(nid, lado, len(m.faces), np.asarray(m.vertices).min(0).round(2), np.asarray(m.vertices).max(0).round(2))
    S = lambda p: [[-q[0], q[1], q[2]] for q in p]

    # ---- hipófise: haste do túber cinéreo para baixo e para a frente; adeno em rim, abraçando a neuro-hipófise
    P, lo, h = grade((-.85, -2.75, .3), (.85, -1.2, 2.0), .02)
    haste = [[0, -1.36, .68], [0, -1.55, .78], [0, -1.75, .93], [0, -1.95, 1.06], [0, -2.06, 1.1]]
    h1 = fio(P, haste, [.2, .115, .075, .075, .1]); neuro = elip(P, (0, -2.22, 1.07), (.29, .22, .2)) + ruido(P, 7, .008)
    ad = une(elip(P, (.24, -2.24, 1.4), (.36, .25, .31)), elip(P, (-.24, -2.24, 1.4), (.36, .25, .31)), .12)
    ad = une(ad, une(elip(P, (.44, -2.24, 1.2), (.17, .2, .25)), elip(P, (-.44, -2.24, 1.2), (.17, .2, .25)), .05), .12)      # asas laterais
    ad = une(ad, fio(P, [[0, -2.06, 1.24], [0, -1.86, 1.1], [0, -1.68, .99]], [.07, .05, .025], 1), .06) + ruido(P, 8, .008)          # parte tuberal, na frente da haste
    ad = tira(tira(ad, neuro, .018), h1, .012); corpoN = neuro
    poe("hipofise", "m", malha(tira(h1, neuro, .0), lo, h, 2500)); poe("neurohip", "m", malha(corpoN, lo, h, 2500)); poe("adeno", "m", malha(ad, lo, h, 5000))

    # ---- nervo óptico do Visible Korean, só o lado esquerdo, levado ao quiasma
    M = K(json.loads((PROCESSADO / "vk_registro.json").read_text(encoding="utf-8"))["matriz_ras_mm_para_mimir"])
    v, f = ler_stl(NC / "(II) Optic nerve.stl"); v = aplicar(M, v); ok = (v[f][:, :, 0] > .1).all(1) & (v[f][:, :, 2] > 1.45).all(1); f = f[ok]; us, inv = np.unique(f, return_inverse=True); v = v[us]; f = inv.reshape(-1, 3)
    t = np.clip((v[:, 2] - 1.5) / 3.0, 0, 1); w = 1 - t * t * (3 - 2 * t); v = v + w[:, None] * K([.1, .42, .1]); m = Malha("", v, f, "", []); suavizar(m, 12); v = m.vertices
    # o modelo traz o nervo com a bainha, e ele engrossa junto ao quiasma: afina em torno do eixo (60% no quiasma, 80% na órbita)
    zz = np.linspace(v[:, 2].min(), v[:, 2].max(), 26); ex = K([v[np.abs(v[:, 2] - z) < .22][:, :2].mean(0) for z in zz]); ex = nd.gaussian_filter1d(ex, 1.5, axis=0, mode="nearest")
    c2 = np.stack([np.interp(v[:, 2], zz, ex[:, k]) for k in (0, 1)], 1); fs = .58 + .22 * np.clip((v[:, 2] - 1.6) / 1.2, 0, 1); v[:, :2] = c2 + (v[:, :2] - c2) * fs[:, None]; poe("nc2", "e", m)
    ini = v[v[:, 2] < v[:, 2].min() + .2].mean(0); dep = v[(v[:, 2] > v[:, 2].min() + .3) & (v[:, 2] < v[:, 2].min() + .5)].mean(0); print("começo do nervo óptico", ini.round(2), dep.round(2))

    # ---- quiasma: em X achatado, dos nervos aos tratos
    P, lo, h = grade((-1.2, -1.85, .5), (1.2, -.85, 2.2), .022); inc = (0, .88, .47)                                       # inclinado: a borda posterior é mais alta
    nerv = [ini + (dep - ini) * .5, ini, [.3, -1.36, 1.5], [0, -1.3, 1.34]]; trat = [[0, -1.3, 1.34], [.28, -1.2, 1.14], [.5, -1.12, .97], [.68, -1.08, .78]]
    d = None
    for q, r, ac in ((nerv, [.17, .18, .19, .2], .8), (trat, [.21, .2, .17, .15], .62)):
        for pts in (q, S(q)): e = fio(P, pts, r, ac, inc); d = e if d is None else une(d, e, .09)
    d = une(d, elip(P, (0, -1.3, 1.34), (.42, .1, .22), np.stack([[1, 0, 0], [0, .88, .47], [0, -.47, .88]])), .12); poe("quiasma", "m", malha(d, lo, h, 5000))

    # ---- trato e bulbo olfatórios: trajeto do Allen, junto ao sulco olfatório do Mímir
    P, lo, h = grade((.05, -2.9, .9), (1.9, -.7, 5.8), .025); y = lambda x, z, f=.05: base_cortex(x, z) - f
    tr = [[x, y(x, z, .03), z] for x, z in ((.86, 1.62), (.8, 2.2), (.75, 2.8), (.69, 3.4), (.6, 4.0), (.52, 4.4))]
    tr = K(tr); tr[:, 1] = nd.gaussian_filter1d(tr[:, 1], .8, mode="nearest") - .02; bx, bz = .48, 4.95; by = min(y(bx, b, .1) for b in (4.5, 4.9, 5.3))
    d = fio(P, np.vstack([tr, [[.5, by + .03, 4.6]]]), [.085, .065, .06, .06, .065, .075, .1], .7)
    bulbo = elip(P, (bx, by, bz), (.17, .115, .56), rot((-.06, 0, 1))) + ruido(P, 9, .008); d = une(d, bulbo, .08)
    a0 = tr[0]; d = une(d, fio(P, [a0, [1.12, y(1.12, 1.42, .0), 1.42], [1.45, y(1.45, 1.3, .0), 1.3]], [.07, .04, .025], .6), .06)             # estria olfatória lateral
    d = une(d, fio(P, [a0, [.68, y(.68, 1.5, .0), 1.5], [.5, y(.5, 1.44, .0), 1.44]], [.07, .04, .025], .6), .06); poe("bulbolf", "e", malha(d, lo, h, 5000))
    # filamentos olfatórios: da face inferior do bulbo à lâmina cribriforme
    P, lo, h = grade((.1, -3.0, 4.2), (.9, -2.0, 5.8), .011); rng = np.random.default_rng(3); d = None
    for k in range(11):
        z = bz - .46 + .092 * k; x = bx + .05 * (-1) ** k; t = rng.uniform(-.05, .05, 3)
        e = fio(P, [[x, by - .06, z], [x + .05 * (-1) ** k, by - .22, z + .03 + t[0]], [x + .1 * (-1) ** k + t[1], by - .42 + t[2], z + .07]], [.02, .016, .011]); d = e if d is None else np.minimum(d, e)
    poe("nc1", "e", malha(d, lo, h, 4000, 3))

    # ---- pineal em pinha, presa pelas duas lâminas (habenular em cima, posterior embaixo); comissuras
    P, lo, h = grade((-.6, -.35, -2.6), (.6, .6, -1.2), .018); eixo = K([0, -.16, -1.0])
    pin = elip(P, (0, .2, -2.0), (.2, .17, .33), rot(eixo)); afina = np.clip((-(P[2] + 2.0)) / .33, 0, 1); pin = pin + .05 * afina ** 2 + ruido(P, 17, .012)
    sup = fio(P, [[0, .25, -1.78], [0, .27, -1.6]], [.1, .05], .6); pin = une(pin, sup, .06)
    com = fio(P, [[.3, .2, -1.42], [.16, .26, -1.53], [0, .275, -1.57], [-.16, .26, -1.53], [-.3, .2, -1.42]], .045, .8); pos = fio(P, [[.36, -.12, -1.5], [.2, .04, -1.6], [0, .095, -1.64], [-.2, .04, -1.6], [-.36, -.12, -1.5]], [.04, .065, .07, .065, .04], .75, (0, .8, -.6))
    poe("pineal", "m", malha(tira(tira(pin, com, .008), pos, .008), lo, h, 4000, 3)); poe("comhab", "m", malha(com, lo, h, 1500)); poe("compost", "m", malha(pos, lo, h, 1800))

    # ---- lâmina terminal: folha fina da comissura anterior ao quiasma, fechando o III ventrículo pela frente
    P, lo, h = grade((-.4, -1.5, .7), (.4, .2, 1.6), .012); Lp = K([[-.12, 1.17], [-.4, 1.24], [-.75, 1.25], [-1.05, 1.21], [-1.24, 1.2]]); o = np.argsort(Lp[:, 0])
    z0 = np.interp(P[1], Lp[o, 0], Lp[o, 1]); larg = .13 + .05 * np.clip((-P[1] - .6) / .6, 0, 1)
    d = np.maximum.reduce([np.abs(P[2] - z0) - .016, np.abs(P[0]) - larg, P[1] + .12, -1.24 - P[1]]); poe("laminaterm", "m", malha(d, lo, h, 1500, 2))
    gravar_glb(PROCESSADO / "base_real.glb", out)


if __name__ == "__main__": main()
