"""Parte C, Etapa 6: fundo histológico do corte do tronco a partir do BigBrain (Amunts et al. 2013; Release 2015,
CC BY-NC-SA 4.0).

Volume: full8_200um_2009b_sym.nii.gz (BigBrain a 200 µm, já levado pelo próprio projeto BigBrain ao MNI ICBM152
2009b simétrico), baixado em data/raw/bigbrain2015/. Cada corte da pilha da RM (bolachas_tronco_pilha.py, em MNI) é
amostrado no mesmo plano, com interpolação cúbica, e salvo como f_<f*100>_bb.webp ao lado do T1. O BigBrain é outro
cérebro: a anatomia não coincide exatamente com a RM do Lüsebrink, e os contornos sobre ele são aproximados.

Na primeira execução, um recorte do tronco é guardado em data/processed/bigbrain_tronco_200um.npz (o volume inteiro
tem cerca de 1 GB descomprimido).
Uso: python -I scripts/process/bigbrain_pilha.py
"""
import json
import sys
from pathlib import Path

import numpy as np
import nibabel as nib
from PIL import Image
from scipy.ndimage import map_coordinates

sys.path.insert(0, str(Path(__file__).parent))
from comum import PROCESSADO, RAIZ
import bolachas_tronco as bt
import bolachas_tronco_pilha as bp

ORIGEM = RAIZ / "data" / "raw" / "bigbrain2015" / "full8_200um_2009b_sym.nii.gz"
RECORTE = PROCESSADO / "bigbrain_tronco_200um.npz"
CAIXA = ((-35.0, 35.0), (-75.0, 5.0), (-75.0, 15.0))   # mm em MNI: tronco, cerebelo vizinho e diencéfalo baixo


def recorte():
    if RECORTE.exists():
        z = np.load(RECORTE); return z["vol"], z["afim"]
    img = nib.load(str(ORIGEM)); A = img.affine; inv = np.linalg.inv(A)
    cantos = np.array([[x, y, z, 1] for x in CAIXA[0] for y in CAIXA[1] for z in CAIXA[2]]) @ inv.T
    lo = np.floor(cantos[:, :3].min(0)).astype(int); hi = np.ceil(cantos[:, :3].max(0)).astype(int) + 1
    lo = np.maximum(lo, 0); hi = np.minimum(hi, img.shape[:3])
    vol = np.asarray(img.dataobj[lo[0]:hi[0], lo[1]:hi[1], lo[2]:hi[2]]).astype(np.float32)
    afim = A.copy(); afim[:3, 3] = A[:3, :3] @ lo + A[:3, 3]
    PROCESSADO.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(RECORTE, vol=vol.astype(np.uint8) if vol.max() <= 255 else vol, afim=afim)
    print("recorte", vol.shape, "de", img.shape, "afim", np.round(A, 3).tolist())
    return vol, afim


def main():
    vol, afim = recorte(); vol = vol.astype(np.float32); inv = np.linalg.inv(afim)
    u = np.array([-1.0, 0.0, 0.0])
    v = np.cross(bt.EIXO, [1.0, 0.0, 0.0]); v /= np.linalg.norm(v)
    if v[1] > 0: v = -v
    pj = bp.SAIDA / "pilha.json"; pilha = json.loads(pj.read_text(encoding="utf-8"))
    n = int(round(pilha["lado_mm"] / pilha["px_mm"])); s = (np.arange(n) - (n - 1) / 2) * pilha["px_mm"]
    U, V = np.meshgrid(s, s[::-1])
    # o fundo fora do tecido vale 65535 (branco): a janela usa só o tecido (abaixo de 64000)
    dentro = vol[(vol > 0) & (vol < 64000)]; p1, p99 = np.percentile(dentro, [0.5, 99.5])
    tam = 0
    for c in pilha["cortes"]:
        pts = np.array(c["centro_mni"]) + U[..., None] * u + V[..., None] * v
        ijk = pts.reshape(-1, 3) @ inv[:3, :3].T + inv[:3, 3]
        img = map_coordinates(vol, ijk.T, order=3, mode="constant", cval=0).reshape(n, n)
        # janela de cada corte no tecido do centro (o tronco), não no volume todo: o cerebelo, bem mais escuro, lavaria o tronco
        # (a janela da pilha é centrada à frente do IV ventrículo: logo abaixo do centro só há tronco)
        c0 = n // 2; cen = img[c0:c0 + 60, c0 - 60:c0 + 60]; t = cen[(cen > 0) & (cen < 64000)]
        lo, hi = np.percentile(t, [1, 99.8]) if t.size > 500 else (p1, p99)
        lo -= 0.35 * (hi - lo)   # folga abaixo do tecido do tronco: o cerebelo e os núcleos mais escuros não saturam
        g = np.clip((img - lo) / max(hi - lo, 1), 0, 1) ** 1.1
        arq = bp.SAIDA / f"{c['arq']}_bb.webp"
        Image.fromarray((g * 255).astype(np.uint8)).save(arq, quality=80, method=6); tam += arq.stat().st_size
    pilha["fundo_bigbrain"] = True
    pilha["fonte_fundo_bigbrain"] = "bigbrain2015"
    pj.write_text(json.dumps(pilha, ensure_ascii=False), encoding="utf-8")
    print(f"{len(pilha['cortes'])} cortes do BigBrain, {tam / 1048576:.2f} MB; intensidade {p1:.0f} a {p99:.0f}")


if __name__ == "__main__":
    main()
