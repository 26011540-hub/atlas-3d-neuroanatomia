"""Prosencéfalo e mesencéfalo realistas, sem peças que se atravessam, no espaço do Mímir.

Um único volume de rótulos (metade esquerda, 0,4 mm): cada voxel pertence a uma só estrutura, então as peças encostam mas
não entram umas nas outras. Posição pelo registro não linear de prosencefalo_registro.py.
- Allen Human Reference Atlas 3D 2020 (CC BY 4.0): base (corpo caloso, fórnice, comissura anterior, trato óptico, núcleos da
  base, tálamo, ventrículos, mesencéfalo).
- MASSP 2.0 (CC BY 4.0): divide o hipocampo do Allen (CA1, CA2-3, giro denteado, subículo) e dá núcleos pequenos do tronco.
- Neudorfer 2020 (CC BY 4.0): divide o hipotálamo do Allen.
- HCP1065 (CC BY-SA 4.0): o feixe do cíngulo, em superfície.
- Derivadas pelo Mímir: cápsulas interna, externa e extrema (substância branca entre os núcleos) e septo pelúcido (lâmina
  entre o corpo caloso e o fórnice).
Grava data/processed/prosencefalo_real.glb e mesencefalo_real.glb (só o lado esquerdo e a linha média: o app espelha).
Depois: node scripts/process/comprimir.mjs <glb> 1
"""
import json, sys
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
from skimage.measure import marching_cubes
sys.path.insert(0, str(Path(__file__).parent))
from comum import Malha, PROCESSADO, RAIZ, ler_volume, suavizar
from suit_cerebelo import gravar_glb

RAW = RAIZ / "data" / "raw"; H = 0.04; LO = np.array([-0.6, -4.2, -8.2]); NN = np.array([146, 206, 400])
Z = np.load(PROCESSADO / "prosencefalo_registro.npz"); Dg, Gg, Og = Z["D"], float(Z["G"]), Z["O"]
A_CM = np.array(json.loads((PROCESSADO / "mni_para_mimir.json").read_text(encoding="utf-8"))["matriz_4x4"])
ex = [LO[a] + H * np.arange(NN[a]) for a in range(3)]
X = np.stack(np.meshgrid(*ex, indexing="ij")).astype(np.float32)
def desl(P): return np.stack([nd.map_coordinates(c, [(P[a] - Og[a]) / Gg for a in range(3)], order=1, mode="nearest") for c in Dg])
XA = X + desl(X)                                                                   # ponto correspondente no Mímir "afim"

ALLEN = {"cc": [10561], "comant": [10559], "fornice": [10576], "f_mamtal": [10586], "trato_optico": [10589], "nucleos_septais": [10350],
         "caudado": [10335, 10336, 10337], "putame": [10338, 146034754], "gpe": [10343], "gpi": [10344], "accumbens": [10339], "claustro": [10346],
         "prosenc_colinergico": [10349], "amigdala": [10361, 10362, 10363, 10367, 10368, 10369, 10374, 10375, 10376, 10377],
         "nleito_estria": [10384], "tal_resto": [10390], "tal_anterior": [10392], "tal_ld": [10396], "tal_md": [10398], "tal_reuniens": [10403],
         "tal_lp": [10408], "tal_pulvinar": [10409], "tal_va": [10417], "tal_vl": [10420], "tal_vpl": [10424], "tal_vpm": [10425], "tal_cm": [10449],
         "tal_pf": [10450], "tal_linha_media": [13045], "zona_incerta": [10463], "cgl": [10430], "cgm": [10434], "trighab": [10452], "pineal": [10460],
         "subtal": [10466], "hipotal": [10467, 10468, 10473, 10483, 10495], "snegra": [12251], "rubro": [12247], "colsup": [12292],
         "colinf": [12305], "hip_cabeca": [12171], "hip_corpo": [12173], "hip_cauda": [12174],
         "vlat_ant": [10597], "vlat_cent": [10598], "vlat_post": [10599, 266441657], "vlat_inf": [10600], "v3": [10602], "aqueduto": [12369],
         "SB": [10557, 10668, 266441621], "INS": [12177, 12178, 12179], "CRUS": [12330], "TEG": [12195, 12181]}
MASSP_HIP = {"hip_ca1": 42, "hip_ca23": 44, "giroden": 46, "subiculo": 50, "presubiculo": 48}
MASSP_TR = {"massp_atv": (23, 24), "massp_scp": (26, 27), "massp_ppn": (28, 29), "massp_rafe_d": (58,), "massp_rafe_m": (59,)}
NEUD = {"hip_preoptico": [20], "hip_paraventricular": [22], "hip_periventricular": [24, 32], "hip_lateral": [26], "hip_ventromedial": [28],
        "hip_arqueado": [30], "hip_dorsomedial": [38], "hip_supraoptico": [46], "hip_supraquiasmatico": [48], "hip_tuberomamilar": [50],
        "hip_posterior": [52], "hip_anterior": [54], "mamilar": [10]}
TALAMO = [k for k in ALLEN if k.startswith("tal_")]


def campo(vol, inv, rots, sigma):
    """Presença (0 a 1) dos rótulos em cada voxel da grade, com a borda suavizada na resolução da fonte."""
    m = np.isin(vol, rots); i = np.argwhere(m)
    if not len(i): return None
    a, b = np.maximum(i.min(0) - 6, 0), i.max(0) + 7
    c = nd.gaussian_filter(m[a[0]:b[0], a[1]:b[1], a[2]:b[2]].astype(np.float32), sigma)
    q = [inv[k, 0] * XA[0] + inv[k, 1] * XA[1] + inv[k, 2] * XA[2] + inv[k, 3] - a[k] for k in range(3)]
    return nd.map_coordinates(c, q, order=1, mode="constant", output=np.float32)


def main():
    nomes, LAB, MAX = ["fora"], np.zeros(tuple(NN), np.uint8), np.full(tuple(NN), 0.22, np.float32)
    def entra(nome, f, ganho=1.0, so=None):
        if f is None: print("sem voxel:", nome); return
        nomes.append(nome); f = f * ganho; m = f > MAX
        if so is not None: m &= so
        LAB[m] = len(nomes) - 1; MAX[m] = f[m]
    L = lambda *ns: np.isin(LAB, [nomes.index(n) for n in ns if n in nomes])
    vol, af = ler_volume(RAW / "allen_hra3d" / "annotation_full.nii.gz"); vol = np.asarray(vol).astype(np.int64); inv = np.linalg.inv(A_CM @ af)
    fino = {"fornice", "comant", "f_mamtal", "trato_optico", "claustro", "aqueduto", "trighab", "v3"}
    for k, r in ALLEN.items(): entra(k, campo(vol, inv, r, 0.8 if k in fino else 1.3), 1.15 if k in fino else 1.0)
    cortex = ~np.isin(vol, [0] + sum(ALLEN.values(), [])) & (vol > 0); del vol
    # feixes finos interrompidos por um voxel: mantém só o maior pedaço de cada peça
    for k in list(ALLEN):
        if k in ("SB", "TEG") or k not in nomes: continue
        m = L(k); r, n = nd.label(m)
        if n > 1:
            t = nd.sum(m, r, range(1, n + 1)); fora = m & (np.isin(r, 1 + np.where(t < 0.15 * t.max())[0])); LAB[fora] = nomes.index("SB")
    # hipocampo: cada voxel fica com o campo do MASSP mais próximo
    vm, am = ler_volume(RAW / "massp2" / "ahead-massp2_avg-maxlabel_decade-18to80.nii.gz"); vm = np.rint(vm).astype(np.int16); im = np.linalg.inv(A_CM @ am)
    def reparte(alvo, fontes):
        F = np.stack([nd.gaussian_filter(nd.distance_transform_edt(~(f > 0.4)).astype(np.float32), 1.2) if f is not None and (f > .4).any() else np.full(tuple(NN), 1e3, np.float32) for f in fontes.values()])
        g = F.argmin(0)
        for j, k in enumerate(fontes): nomes.append(k); LAB[alvo & (g == j)] = len(nomes) - 1
    HIP = L("hip_cabeca", "hip_corpo", "hip_cauda"); CAB = L("hip_cabeca")
    reparte(HIP, {k: campo(vm, im, [r], 1.0) for k, r in MASSP_HIP.items()})
    # núcleos pequenos do tronco, só onde o Allen dá tegmento
    for k, r in MASSP_TR.items(): MAX[L("TEG", "SB")] = 0.3; entra(k, campo(vm, im, r, 0.8), so=L("TEG", "SB", "fora"))
    # hipotálamo: núcleos do Neudorfer dentro do hipotálamo do Allen (o resto fica como hipotálamo)
    vn, an = ler_volume(RAW / "neudorfer2020" / "MNI152b_atlas_labels_0.25mm.nii.gz"); vn = np.rint(vn).astype(np.int16); inn = np.linalg.inv(A_CM @ an)
    HT = L("hipotal"); MAX[HT] = 0.35
    for k, r in NEUD.items(): entra(k, campo(vn, inn, r, 1.0), so=HT)
    del vm, vn
    # cápsulas: substância branca entre os núcleos
    dist = lambda *ns: (nd.distance_transform_edt(~L(*ns)) * H).astype(np.float32)
    lent, med = L("putame", "gpe", "gpi"), dist("caudado", *TALAMO); dl = dist("putame", "gpe", "gpi"); SB = L("SB", "fora")
    y = X[1]; yl = y[lent]; ci = L("SB") & (dl + med < 1.0) & (dl < 0.75) & (med < 0.75) & (y < yl.max() + 0.25) & (y > -0.75) & (X[0] > 0.5)
    ci &= X[2] < X[2][L("caudado")].max() - 0.15
    ci = nd.binary_opening(ci, iterations=1); r, n = nd.label(ci); ci = r == (1 + np.argmax(nd.sum(ci, r, range(1, n + 1))))
    dc, dp, di = dist("claustro"), dist("putame"), dist("INS")
    ce = SB & (dp + dc < 0.34); cx = SB & (dc + di < 0.75) & (dc < 0.45) & (dc < dp); cx = nd.binary_closing(cx, iterations=3) & SB
    for k, m in (("capsint", ci), ("capsext", ce), ("capsextr", cx & ~ce)): nomes.append(k); LAB[m] = len(nomes) - 1
    # septo pelúcido: na faixa mediana, o espaço fechado entre o corpo caloso e o fórnice
    meio = int(round(-LO[0] / H)); cc2, fx2 = L("cc")[meio], (L("fornice", "nucleos_septais", "comant")[meio:meio + 8]).any(0)
    b = nd.binary_closing(np.pad(cc2 | fx2, 30), iterations=10)[30:-30, 30:-30]; ch = nd.binary_fill_holes(b) & ~cc2 & ~fx2
    ch = nd.binary_opening(ch, iterations=2); r, n = nd.label(ch); ch = r == (1 + np.argmax(nd.sum(ch, r, range(1, n + 1)))) if n else ch
    nomes.append("septo"); fx = np.abs(X[0]) < 0.075; m = fx & ch[None] & ~L("cc", "fornice", "nucleos_septais", "comant"); LAB[m] = len(nomes) - 1
    print("septo: área sagital %.2f cm2" % (ch.sum() * H * H))
    # corpo caloso: até 1,6 cm da linha média (além disso as fibras já são a radiação) e dividido ao longo do arco
    CC = L("cc"); yz = np.argwhere(CC[meio]); Y, Zc = LO[1] + H * yz[:, 0], LO[2] + H * yz[:, 1]; z1, z0 = Zc.max(), Zc.min(); comp = z1 - z0
    print("corpo caloso: z %.2f a %.2f, y %.2f a %.2f" % (z0, z1, Y.min(), Y.max()))
    ant = X[2] > z1 - 0.2 * comp; rostro_y = Y[Zc > z1 - 0.12 * comp].mean() - 0.1
    ro = CC & ant & (y < rostro_y) & (X[2] < z1 - 0.07 * comp); jo = CC & ant & ~ro; es = CC & (X[2] < z0 + 0.2 * comp); tr = CC & ~ant & ~es
    for k, m in (("cc_rostro", ro), ("cc_joelho", jo), ("cc_tronco", tr), ("cc_esplenio", es)): nomes.append(k); LAB[m] = len(nomes) - 1
    np.savez_compressed(PROCESSADO / "prosencefalo_rotulos.npz", LAB=LAB, nomes=np.array(nomes), H=H, LO=LO)

    def malha(m, sig=1.0, tau=10, corte=None):
        if not m.any(): return None
        i = np.argwhere(m); a, b2 = np.maximum(i.min(0) - 5, 0), np.minimum(i.max(0) + 6, NN); s = np.pad(m[a[0]:b2[0], a[1]:b2[1], a[2]:b2[2]], 4, mode="edge" if a[0] == 0 else "constant")
        if a[0] == 0: s[:, :4] = s[:, -4:] = False; s[:, :, :4] = s[:, :, -4:] = False; s[-4:] = False; s[:1] = False
        f = nd.gaussian_filter(s.astype(np.float32), sig); v, fa, _, _ = marching_cubes(f, 0.5 if f.max() > .6 else f.max() / 2)
        q = Malha("", LO + H * (v - 4 + a), fa[:, ::-1].copy(), "Mímir (cm)", []); suavizar(q, tau); return q
    def poe(lista, nid, m, sig=1.0, tau=10, lado=None):
        # peças que tocam a linha média saem inteiras: a metade esquerda e o espelho no mesmo volume
        toca = lado == "m"
        if toca:
            k = meio; esq = m[k:]; nx = 2 * esq.shape[0] - 1; cheio = np.zeros((nx,) + m.shape[1:], bool); cheio[esq.shape[0] - 1:] = esq; cheio[:esq.shape[0]] |= esq[::-1]
            i = np.argwhere(cheio); a, b2 = np.maximum(i.min(0) - 5, 0), i.max(0) + 6; s = np.pad(cheio[a[0]:b2[0], a[1]:b2[1], a[2]:b2[2]], 4)
            f = nd.gaussian_filter(s.astype(np.float32), sig); v, fa, _, _ = marching_cubes(f, 0.5)
            o = np.array([-(esq.shape[0] - 1) * H, LO[1], LO[2]]); q = Malha("", o + H * (v - 4 + a), fa[:, ::-1].copy(), "", []); suavizar(q, tau)
        else: 
            m = m & (X[0] > 0.0); q = malha(m, sig, tau)
            if q is None: print("vazio", nid); return
        lista.append((f"{nid}__{'m' if toca else 'e'}", q.vertices, q.faces, None)); print(f"{nid:22s} {'m' if toca else 'e'} {m.sum() * H ** 3:7.3f} mL  {len(q.faces)}")
    f5, ms = [], []
    for k in ("cc_rostro", "cc_joelho", "cc_tronco", "cc_esplenio"): poe(f5, k, L(k), 1.4, 14, "m")
    for k in ("comant", "v3", "aqueduto"): poe(f5, k, L(k), 0.9, 10, "m")
    poe(f5, "septo", L("septo"), 0.7, 4, "m")
    poe(f5, "fornice", L("fornice"), 0.9, 12)
    for k in ("caudado", "putame", "gpe", "gpi", "accumbens", "claustro", "amigdala", "prosenc_colinergico", "nucleos_septais", "nleito_estria", "capsint", "capsext", "capsextr",
              "trato_optico", "f_mamtal", "cgl", "cgm", "trighab", "subtal", "zona_incerta", "vlat_ant", "vlat_cent", "vlat_post", "vlat_inf", *MASSP_HIP, *NEUD):
        poe(f5, k, L(k), 0.8 if k in ("claustro", "capsext", "capsextr", "f_mamtal", "trato_optico") else 1.1)
    for k in TALAMO[1:]: poe(f5, k, L(k), 1.1)
    poe(f5, "hipotal", HT & ~L("mamilar"), 1.2, 12); poe(f5, "talamo", L(*TALAMO), 1.3, 14); poe(f5, "pehipo", CAB, 1.3, 14); poe(f5, "hipo_corpo", HIP & ~CAB, 1.3, 14)
    for k in ("snegra", "rubro", "colsup", "colinf", "massp_atv", "massp_ppn"): poe(ms, k, L(k), 1.1)
    poe(ms, "pedunc", L("CRUS"), 1.2, 12)                                          # base do pedúnculo (crus cerebri)
    for k in ("massp_scp", "massp_rafe_d", "massp_rafe_m"): poe(ms, k, L(k), 1.0, 10, "m")
    # cíngulo: densidade das fibras do HCP1065, levadas ao lugar certo pelo inverso do registro
    ix = json.loads((RAIZ / "models/hcp_fibras.json").read_text()); Q = np.fromfile(RAIZ / "models/hcp_fibras.bin", np.int16).reshape(-1, 3) / ix["escala"]
    dens = np.zeros(tuple(NN), np.float32)
    for g in ix["grupos"]:
        if g["item"] != "hcp_cingulo" or g["lado"] != "l": continue
        for a, c in g["fibras"]:
            p = Q[a:a + c]; u = np.linspace(0, c - 1, c * 12); p = np.stack([np.interp(u, np.arange(c), p[:, k]) for k in range(3)]); w = p.copy()
            for _ in range(8): w = p - desl(w)
            i = np.round((w.T - LO) / H).astype(int); i = np.unique(i[((i >= 0) & (i < NN)).all(1)], axis=0); dens[i[:, 0], i[:, 1], i[:, 2]] += 1
    dens = nd.gaussian_filter(dens, 2.2); print("cíngulo: densidade máx", dens.max())
    m = (dens > 0.34 * np.percentile(dens[dens > 0.02], 99)) & ~nd.binary_dilation(L("cc_rostro", "cc_joelho", "cc_tronco", "cc_esplenio"), iterations=2)
    m = nd.binary_opening(m, nd.generate_binary_structure(3, 1), iterations=2); r, n = nd.label(m); m = r == 1 + np.argmax(nd.sum(m, r, range(1, n + 1))); poe(f5, "f_cingulo", m, 1.4, 14)
    # trajetos finos: plexo corioide (na fissura corióidea, dentro do ventrículo) e estria terminal (entre o caudado e o tálamo)
    cy, cz = [X[a][L(*TALAMO)].mean() for a in (1, 2)]; ang = np.degrees(np.arctan2(y - cy, X[2] - cz)) % 360                    # 0 = à frente, 90 = acima, 180 = atrás, 270 = abaixo
    dt, dh, dcd = dist(*TALAMO), (nd.distance_transform_edt(~(HIP | L("fornice"))) * H).astype(np.float32), dist("caudado")
    def trilha(alvo, custo, a0, a1, passo, q=0.04):
        out = []
        for a in np.arange(a0, a1, passo):
            s = alvo & (np.abs(ang - a) < passo / 2)
            if s.sum() < 12: continue
            c = custo[s]; k = c <= np.quantile(c, q); out.append(X[:, s][:, k].mean(1))
        out = np.array(out); out = nd.gaussian_filter1d(out, 1.0, axis=0, mode="nearest"); return np.round(out, 3).tolist()
    dentro = nd.distance_transform_edt(L("vlat_cent", "vlat_post", "vlat_inf")) * H
    curvas = {"plexo": trilha(dentro > 0.05, dt + dh + 2 * np.maximum(0, 0.09 - dentro), 35, 318, 9), "estria_t": trilha((LAB > 0) & ~L("cc_tronco"), dcd + dt, 40, 235, 9, 0.01)}
    # braços dos colículos: do colículo ao corpo geniculado, pela superfície do tronco e do tálamo
    corpo = nd.gaussian_filter((LAB > 0) & ~L("SB", "vlat_cent", "vlat_post", "vlat_inf", "v3", "fornice"), 1.0, output=np.float32) > 0.5
    casca = np.argwhere(corpo & ~nd.binary_erosion(corpo) & (X[0] > 0.15)); P = LO + H * casca
    for nome, a, b in (("bracsup", "colsup", "cgl"), ("bracinf", "colinf", "cgm")):
        p, q = (X[:, L(k)].mean(1) for k in (a, b)); linha = []
        for t in np.linspace(0.12, 0.95, 9): w = p + (q - p) * t + np.array([0.1, 0.05, -0.35]) * np.sin(np.pi * t); linha.append(P[np.argmin(((P - w) ** 2).sum(1))])
        curvas[nome] = np.round(nd.gaussian_filter1d(np.array(linha), 1.2, axis=0, mode="nearest"), 3).tolist()
    (RAIZ / "models" / "fase5_curvas.json").write_text(json.dumps(curvas)); print({k: len(v) for k, v in curvas.items()}, curvas)
    gravar_glb(PROCESSADO / "prosencefalo_real.glb", f5); gravar_glb(PROCESSADO / "mesencefalo_real.glb", ms)
    print(sum(len(q[2]) for q in f5), "triângulos no prosencéfalo;", sum(len(q[2]) for q in ms), "no mesencéfalo")


if __name__ == "__main__": main()
