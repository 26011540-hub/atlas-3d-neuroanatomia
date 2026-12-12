"""Peças finas do sistema límbico e dos ventrículos no modelo realista: fímbria do hipocampo e plexos corioides.

Modeladas pelo Mímir sobre o volume de rótulos de prosencefalo_real.py (Allen HRA 3D 2020): o trajeto sai das próprias peças.
- Fímbria: faixa achatada na margem medial e superior do hipocampo, da cabeça à cauda, que sobe e vira a perna do fórnice.
- Plexos: cortina enrugada na fissura corióidea dos ventrículos laterais (com o glomo no átrio), contínua pelo forame
  interventricular com o do teto do III ventrículo; e em T no teto do IV ventrículo, com os braços até os recessos laterais.
As peças descontam as vizinhas. Grava data/processed/fino_real.glb -> comprimir.mjs <glb> 0.5
"""
import json, sys
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
sys.path.insert(0, str(Path(__file__).parent))
from comum import PROCESSADO, RAIZ
from suit_cerebelo import gravar_glb
from base_real import fio, une, tira, grade, malha, K

Z = np.load(PROCESSADO / "prosencefalo_rotulos.npz"); LAB, NOMES, H, LO = Z["LAB"], list(Z["nomes"]), float(Z["H"]), Z["LO"]
HIP = ("hip_ca1", "hip_ca23", "giroden", "subiculo", "presubiculo")
TAL = tuple(n for n in NOMES if str(n).startswith("tal_"))


def sdf(*ns):
    b = np.isin(LAB, [NOMES.index(n) for n in ns]); return nd.gaussian_filter(((nd.distance_transform_edt(~b) - nd.distance_transform_edt(b)) * H).astype(np.float32), .7)
def em(F, P): return nd.map_coordinates(F, [(P[a] - LO[a]) / H for a in range(3)], order=1, mode="nearest")


def villos(P, h, a, sem=1):
    """Superfície em franjas irregulares: ruído em duas escalas (tufos de 1,5 mm e vilosidades de 0,5 mm)."""
    r = np.random.default_rng(sem).normal(size=P.shape[1:]).astype(np.float32); t = nd.gaussian_filter(r, .062 / h); v = nd.gaussian_filter(r[::-1], .024 / h)
    return a * (1.0 * t / t.std() + .6 * v / v.std())


def main():
    out = []
    def poe(nid, lado, d, lo, h, alvo, tau=4):
        r, n = nd.label(d < 0); t = nd.sum(d < 0, r, range(1, n + 1)); d = np.where(np.isin(r, 1 + np.where(t < .04 * t.max())[0]), .03, d)
        m = malha(d, lo, h, alvo, tau); out.append((f"{nid}__{lado}", np.asarray(m.vertices), np.asarray(m.faces), None)); print(f"{nid:9s} {lado} {(d < 0).sum() * h ** 3 * 1000:7.1f} mm3 {len(m.faces)}", np.asarray(m.vertices).min(0).round(2), np.asarray(m.vertices).max(0).round(2), flush=True)
    sh, st, sf = sdf(*HIP), sdf(*TAL), sdf("fornice"); sv = sdf("vlat_ant", "vlat_cent", "vlat_post", "vlat_inf"); sc = sdf("caudado", "cc_rostro", "cc_joelho", "cc_tronco", "cc_esplenio")

    # ---- fímbria: pontos da margem medial e superior do hipocampo, levados à superfície dele
    cam = K([[1.72, -.98, -.15], [1.64, -.97, -.4], [1.78, -1.0, -.7], [1.98, -1.02, -1.0], [2.06, -.96, -1.3], [1.95, -.86, -1.58], [1.8, -.66, -1.85], [1.62, -.42, -2.1], [1.45, -.12, -2.36], [1.42, .2, -2.52], [1.5, .55, -2.52], [1.63, .85, -2.42], [1.7, 1.06, -2.28]])
    for i in range(10):                                                       # encosta em vez de flutuar ou afundar
        for _ in range(12):
            p = cam[i][:, None, None, None]; v = float(em(sh, p).squeeze()) - .012; e = .03
            g = K([float((em(sh, p + e * np.eye(3)[a][:, None, None, None]) - em(sh, p - e * np.eye(3)[a][:, None, None, None])).squeeze()) for a in range(3)]); g /= np.linalg.norm(g) + 1e-6; cam[i] -= .6 * v * g
    cam = nd.gaussian_filter1d(cam, .7, axis=0, mode="nearest"); print("fímbria, distância ao hipocampo (mm):", [round(float(em(sh, q[:, None, None, None]).squeeze()) * 10, 1) for q in cam])
    P, lo, h = grade((1.1, -1.35, -2.85), (2.4, 1.35, .15), .016)
    d = fio(P, cam, [.03, .07, .085, .095, .1, .105, .11, .115, .115, .11, .105, .1, .085], .42, (-.62, .78, 0)); d = tira(tira(tira(d, em(sh, P), -.012), em(st, P), .015), em(sf, P), .004)
    poe("fimbria", "e", d, lo, h, 5000, 6)

    # ---- plexo do ventrículo lateral: do forame interventricular ao corno inferior, com o glomo no átrio
    C = json.loads((RAIZ / "models" / "fase5_curvas.json").read_text())["plexo"]
    pl = K([[.33, .5, 1.02], [.3, .95, .99], [.27, 1.33, .86], [.25, 1.62, .6], [.27, 1.74, .3]] + C[1:]); n = len(pl); raio = np.full(n, .062)
    z, y = pl[:, 2], pl[:, 1]; raio += .02 * (y < 1.7) + .13 * np.exp(-((y - .62) / .34) ** 2) * (z < -2); raio[:4] = [.025, .03, .035, .045]; raio[-3:] = [.045, .035, .02]
    P, lo, h = grade((.0, -1.35, -3.1), (3.85, 2.0, 1.2), .0175); V = em(sv, P)
    d = fio(P, pl, raio); franja = fio(P, pl + K([.05, .05, 0]), raio * .8); d = une(d, franja, .05) + villos(P, h, .017, 2)
    for s in (st, sh, sf, sc): d = tira(d, em(s, P), .008)
    d = np.maximum(d, np.where(P[2] > .8, V - .22, V - .006)); poe("plexo", "e", d, lo, h, 22000, 1)

    # ---- plexo do teto do III ventrículo: duas fitas paramedianas, do forame ao recesso da pineal
    P, lo, h = grade((.005, .0, -1.6), (.5, .95, 1.15), .011); te = K([[.31, .46, 1.02], [.18, .4, 1.0], [.075, .36, .9], [.06, .36, .6], [.06, .38, .3], [.06, .3, .02], [.06, .37, -.28], [.06, .55, -.58], [.06, .65, -.88], [.06, .61, -1.15], [.05, .5, -1.38]])
    d = fio(P, te, [.022, .025, .03, .036, .036, .036, .036, .036, .034, .03, .018]) + villos(P, h, .009, 3)
    for s in (st, sf): d = tira(d, em(s, P), .006)
    poe("plexo3", "e", d, lo, h, 7000, 1)

    # ---- plexo do IV ventrículo: em T, na tela corioide (teto da metade inferior)
    P, lo, h = grade((.0, -4.75, -4.1), (1.7, -3.6, -3.4), .0115)
    d = fio(P, [[.065, -3.74, -3.86], [.065, -3.95, -3.89], [.07, -4.15, -3.85], [.075, -4.36, -3.74], [.07, -4.52, -3.64]], [.04, .045, .045, .04, .02])
    d = une(d, fio(P, [[.065, -3.8, -3.87], [.35, -3.83, -3.84], [.7, -3.87, -3.78], [1.1, -3.92, -3.71], [1.5, -3.97, -3.66]], [.045, .045, .05, .05, .025]), .04) + villos(P, h, .012, 4)
    poe("plexo4", "e", d, lo, h, 8000, 1)
    gravar_glb(PROCESSADO / "fino_real.glb", out)


if __name__ == "__main__": main()
