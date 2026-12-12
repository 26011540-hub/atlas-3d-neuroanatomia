"""Registro não linear Mímir <- MNI 2009b, pelas estruturas profundas, para o prosencéfalo realista.

A afim de mni_para_mimir.py erra 1 a 6 mm: as peças reais entravam umas nas outras e o corpo caloso não encostava nos
ventrículos. Aqui cada voxel do Mímir ganha o ponto correspondente no MNI: afim inversa + deslocamento suave, achado por
"demons" multicanal sobre as distâncias com sinal (SDF) das mesmas estruturas nos dois lados.
Alvo: malhas do Brain for Blender (a esquerda e o espelho, como o atlas mostra). Fonte: rótulos do Allen HRA 3D 2020.
Grava data/processed/prosencefalo_registro.npz (deslocamento em cm do Mímir, na grade G). Uso: python <este arquivo>
"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
sys.path.insert(0, str(Path(__file__).parent))
from comum import PROCESSADO, RAIZ, ler_volume
from sereno_cerebelo import fs_para_mimir_matriz
from suit_cerebelo import aplicar
import trimesh

OBJ = RAIZ / "dados_brainder" / "subcortical_obj" / "subcortical_obj"
# só a metade esquerda (o atlas é simétrico), com 0,8 cm além da linha média; cm; x, y, z
G = 0.1; O = np.array([-0.8, -5.2, -7.5]); N = np.array([62, 104, 142])
ALLEN = {"caudado": [10335, 10336, 10337], "putame": [10338, 146034754], "palido": [10343, 10344], "accumbens": [10339],
         "talamo": [10390, 10392, 10396, 10398, 10403, 10408, 10409, 10417, 10420, 10424, 10425, 10449, 10450, 13045],
         "amigdala": [10361, 10362, 10363, 10367, 10368, 10369, 10374, 10375, 10376, 10377], "hipocampo": [12171, 12173, 12174],
         "ventr": [10597, 10598, 10599, 10600, 266441657], "v3": [10602], "cc": [10561],
         "tronco": [12181, 12195, 12247, 12251, 12292, 12305, 12330, 12354, 12369, 12405, 12416, 12535, 12538, 12600, 12741, 12826]}
BB = {"caudado": ["Left-Caudate"], "putame": ["Left-Putamen"], "palido": ["Left-Pallidum"], "accumbens": ["Left-Accumbens-area"],
      "talamo": ["Left-Thalamus-Proper"], "amigdala": ["Left-Amygdala"], "hipocampo": ["Left-Hippocampus"],
      "ventr": ["Left-Lateral-Ventricle", "Left-Inf-Lat-Vent"], "v3": ["3rd-Ventricle"],
      "cc": ["CC_Anterior", "CC_Mid_Anterior", "CC_Central", "CC_Mid_Posterior", "CC_Posterior"], "tronco": ["Brain-Stem"]}
PESO = {"ventr": 1.0, "cc": 1.6, "tronco": 0.5}


def ler(nome):
    v, f = [], []
    for l in open(OBJ / f"{nome}.obj", encoding="latin1"):
        if l.startswith("v "): v.append([float(x) for x in l.split()[1:4]])
        elif l.startswith("f "): f.append([int(x.split("/")[0]) - 1 for x in l.split()[1:4]])
    return np.array(v), np.array(f)


def voxel(v, f):
    """Máscara de uma malha fechada, com o volume da própria malha (a casca amostrada engorda meio voxel: compensa no nível)."""
    g = G / 2; o = O - G / 4 - 1.0; n = N * 2 + 40; out = np.zeros(tuple(n), bool); m = trimesh.Trimesh(v, f, process=True)
    i = np.round((m.sample(int(max(4000, m.area / g ** 2 * 14)), seed=0) - o) / g).astype(int); i = i[((i >= 0) & (i < n)).all(1)]
    out[i[:, 0], i[:, 1], i[:, 2]] = True
    d = sdf(nd.binary_fill_holes(nd.binary_closing(out))) / 2
    dentro = ((m.vertices > o) & (m.vertices < o + n * g)).all()
    nivel = np.partition(d.ravel(), int(abs(m.volume) / g ** 3))[int(abs(m.volume) / g ** 3)] if dentro else -g / 2
    return nd.map_coordinates(d, [(X - o[a]) / g for a, X in enumerate(grade())], order=1, mode="nearest") < nivel


def sdf(b): return (nd.distance_transform_edt(~b) - nd.distance_transform_edt(b)).astype(np.float32) * G


def grade():
    e = [O[a] + G * np.arange(N[a]) for a in range(3)]
    return np.stack(np.meshgrid(*e, indexing="ij"), 0).astype(np.float32)


def main():
    Mfs = fs_para_mimir_matriz(); A = np.array(json.loads((PROCESSADO / "mni_para_mimir.json").read_text(encoding="utf-8"))["matriz_4x4"])
    vol, af = ler_volume(RAIZ / "data/raw/allen_hra3d/annotation_full.nii.gz"); vol = np.asarray(vol).astype(np.int64)
    X = grade(); T = np.linalg.inv(af) @ np.linalg.inv(A)                         # cm do Mímir -> voxel do Allen
    ijk = np.einsum("ab,bxyz->axyz", T[:3, :3], X) + T[:3, 3][:, None, None, None]
    CL = 0.7; F, Mv, W = [], [], []
    for k in BB:
        b = np.zeros(tuple(N), bool)
        for nome in BB[k]:
            v, f = ler(nome); v = aplicar(Mfs, v)
            b |= voxel(v, f); b |= voxel(v * [-1, 1, 1], f[:, ::-1])
        a = nd.map_coordinates(np.isin(vol, ALLEN[k]).astype(np.float32), ijk, order=1) > 0.5
        w = np.ones(tuple(N), np.float32) * PESO.get(k, 1.0)
        if k == "cc": # só na faixa mediana, onde a malha existe
            faixa = np.abs(X[0]) < 0.26; a &= faixa; b &= faixa; w *= np.abs(X[0]) < 0.22
        if k == "tronco": w *= X[1] > -4.6
        print(k, "mL alvo %.2f fonte %.2f" % (b.sum() * G ** 3, a.sum() * G ** 3), "Dice inicial %.2f" % (2 * (a & b).sum() / (a.sum() + b.sum())))
        F.append(np.clip(sdf(b), -CL, CL)); Mv.append(np.clip(sdf(a), -CL, CL)); W.append(w)
    D = None
    for passo, sig, its in ((2, 3, 40), (2, 2, 60), (2, 1.3, 60), (1, 1.9, 45)):       # passo 2: meia resolução
        Fs, Ms, Ws = ([c[::passo, ::passo, ::passo] for c in L] for L in (F, Mv, W)); n, h, z = Fs[0].shape, G * passo, 8 // passo
        idx = np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing="ij")).astype(np.float32)
        if D is None: D = np.zeros((3,) + n, np.float32)
        elif D.shape[1:] != n: D = np.stack([nd.map_coordinates(c, idx / 2, order=1, mode="nearest") for c in D])

        def canal(q):
            f, m, w = q; mw = nd.map_coordinates(m, idx + D / h, order=1, mode="nearest"); df = f - mw
            g = np.stack(np.gradient(mw, h)); g2 = (g ** 2).sum(0)
            perto = np.exp(-(np.minimum(np.abs(f), np.abs(mw)) / 0.25) ** 2) * w
            return df * g * perto / (g2 + 0.3 + df ** 2 * 4), perto * (g2 > 0.05)
        with ThreadPoolExecutor(6) as ex:
            for it in range(its):
                R = list(ex.map(canal, zip(Fs, Ms, Ws))); U = sum(r[0] for r in R); S = sum(r[1] for r in R)
                U = nd.gaussian_filter(U, (0, sig, sig, sig)) / (nd.gaussian_filter(S, sig) + 0.08)
                U *= min(1, 0.06 / (np.linalg.norm(U, axis=0).max() + 1e-6)); D = D + U
                D = nd.gaussian_filter(D, (0,) + (.7 / passo,) * 3).astype(np.float32)
                D[:, :z] = D[:, 2 * z:z:-1] * np.array([-1, 1, 1], np.float32)[:, None, None, None]; D[0, z] = 0     # espelho na linha média (x = 0)
        dice = {}
        for k, f, m, w in zip(BB, Fs, Ms, Ws):
            x, y = (nd.map_coordinates(m, idx + D / h, order=1) < 0) & (w > 0), (f < 0) & (w > 0); dice[k] = round(float(2 * (x & y).sum() / (x.sum() + y.sum())), 2)
        print("passo", passo, "sigma", sig, dice, "desloc. máx %.2f cm" % np.abs(D).max(), flush=True)
    J = np.stack([np.stack(np.gradient(D[a], G)) for a in range(3)]) + np.eye(3)[:, :, None, None, None]
    det = np.linalg.det(np.moveaxis(J, (0, 1), (-2, -1))); print("jacobiano mín %.2f máx %.2f" % (det.min(), det.max()))
    np.savez_compressed(PROCESSADO / "prosencefalo_registro.npz", D=D, G=G, O=O, N=N, T=T)


if __name__ == "__main__": main()
