"""Parte C, Etapa 5: núcleos do Harvard Ascending Arousal Network Atlas v2.0 (Edlow e Kinney, 2023; CC0) nos cortes da pilha.

O AAN está no MNI152 a 1 mm; a pilha da RM (bolachas_tronco_pilha.py) já está em MNI. Cada núcleo é amostrado nos
mesmos planos da pilha, por interpolação trilinear da máscara binária de cada rótulo (corte em 0,5), para não ficar
em degraus de 1 mm. O molde do AAN (MNI152 FSL) e o da pilha (MNI2009b) diferem em cerca de 1 a 2 mm no tronco: os
contornos saem como proposta de confiança média, para revisar no editor.

Saída em models/bolachas_tronco/pilha/: f_<f*100>_aan.png (índice pequeno, 0 = nada) só nos cortes que têm algum
núcleo, mais aan.json com a tabela de índices e a lista de cortes.
Uso: python -I scripts/process/aan_pilha.py
"""
import json
import sys
from pathlib import Path

import numpy as np
import nibabel as nib
from PIL import Image
from scipy.ndimage import map_coordinates

sys.path.insert(0, str(Path(__file__).parent))
from comum import RAIZ
import bolachas_tronco as bt
import bolachas_tronco_pilha as bp

AAN = RAIZ / "data" / "raw" / "aan_v2" / "AAN_Brainstem_MNI152_1mm_v2p0.nii"   # baixado à mão do Dryad (o site bloqueia download automático)
SAIDA = bp.SAIDA
# rótulo do AAN -> (índice, sigla, nome em português, lado)
TABELA = {
    7201: (1, "DR", "Núcleo dorsal da rafe", "M"),
    7202: (2, "MnR", "Núcleo mediano da rafe", "M"),
    7203: (3, "PAG", "Substância cinzenta periaquedutal", "M"),
    7204: (4, "VTA", "Área tegmentar ventral", "M"),
    7301: (5, "LC", "Locus ceruleus", "E"), 7401: (6, "LC", "Locus ceruleus", "D"),
    7302: (7, "LDTg", "Núcleo tegmentar laterodorsal", "E"), 7402: (8, "LDTg", "Núcleo tegmentar laterodorsal", "D"),
    7303: (9, "mRt", "Formação reticular do mesencéfalo", "E"), 7403: (10, "mRt", "Formação reticular do mesencéfalo", "D"),
    7304: (11, "PBC", "Complexo parabraquial", "E"), 7404: (12, "PBC", "Complexo parabraquial", "D"),
    7305: (13, "PnO", "Núcleo reticular oral da ponte", "E"), 7405: (14, "PnO", "Núcleo reticular oral da ponte", "D"),
    7306: (15, "PTg", "Núcleo pedunculopontino", "E"), 7406: (16, "PTg", "Núcleo pedunculopontino", "D"),
}


def main():
    img = nib.load(str(AAN))
    vol = np.asarray(img.dataobj).astype(np.float32)
    inv = np.linalg.inv(img.affine)
    u = np.array([-1.0, 0.0, 0.0])
    v = np.cross(bt.EIXO, [1.0, 0.0, 0.0]); v /= np.linalg.norm(v)
    if v[1] > 0: v = -v
    pilha = json.loads((SAIDA / "pilha.json").read_text(encoding="utf-8"))
    n = int(round(pilha["lado_mm"] / pilha["px_mm"]))
    s = (np.arange(n) - (n - 1) / 2) * pilha["px_mm"]
    U, V = np.meshgrid(s, s[::-1])
    mascaras = {lab: (vol == lab).astype(np.float32) for lab in TABELA}
    lista = []
    for c in pilha["cortes"]:
        pts = np.array(c["centro_mni"]) + U[..., None] * u + V[..., None] * v
        ijk = pts.reshape(-1, 3) @ inv[:3, :3].T + inv[:3, 3]
        melhor = np.zeros(n * n, np.float32)
        idx = np.zeros(n * n, np.uint8)
        for lab, m in mascaras.items():
            p = map_coordinates(m, ijk.T, order=1, mode="constant", cval=0)
            sel = (p >= 0.5) & (p > melhor)
            melhor[sel] = p[sel]; idx[sel] = TABELA[lab][0]
        if not idx.any(): continue
        nome = c["arq"] + "_aan"
        Image.fromarray(idx.reshape(n, n)).save(SAIDA / f"{nome}.png", optimize=True)
        lista.append({"f": c["f"], "arq": nome, "indices": sorted(int(x) for x in np.unique(idx) if x)})
    (SAIDA / "aan.json").write_text(json.dumps({
        "fonte": "edlow2023_aan", "licenca": "CC0-1.0",
        "tabela": {str(i): {"sigla": sg, "nome": nm, "lado": ld} for i, sg, nm, ld in TABELA.values()},
        "cortes": lista}, ensure_ascii=False), encoding="utf-8")
    print(f"{len(lista)} cortes com núcleos do AAN, f de {lista[0]['f']} a {lista[-1]['f']}")
    for c in lista[::4]: print(c["f"], c["indices"])


if __name__ == "__main__":
    main()
