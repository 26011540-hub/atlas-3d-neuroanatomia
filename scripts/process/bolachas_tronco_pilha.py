"""Parte C, Etapa 2: pilha contínua de cortes do tronco na RM (T1 250 µm do Lüsebrink + rótulos do MASSP 2.0).

Os 8 níveis de scripts/process/bolachas_tronco.py têm, cada um, um ponto em MNI e o parâmetro f do eixo do tronco do
modelo (o mesmo de eixoTronco no app). Entre eles o centro do corte é interpolado em f (linear por trechos) e, além
das pontas, extrapolado; assim o controle deslizante do app escolhe o corte da RM pela mesma posição do modelo.
Cortes perpendiculares ao mesmo eixo, dorsal em cima, direita do paciente à esquerda da tela.

Saída em models/bolachas_tronco/pilha/: f_<f*100>.webp (T1) e f_<f*100>_r.png (índice do MASSP), mais pilha.json.
Uso: python -I scripts/process/bolachas_tronco_pilha.py
"""
import json
import sys
from pathlib import Path

import numpy as np
import nibabel as nib
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from comum import PROCESSADO, RAIZ
import bolachas_tronco as bt

SAIDA = RAIZ / "models" / "bolachas_tronco" / "pilha"
F_NIVEL = {"colsup": 0.5, "colinf": 2.6, "ponte_alta": 5.5, "ponte_media": 13.0, "ponte_baixa": 20.5, "bulbo_oliva": 25.0, "dec_lemnisco": 28.0, "dec_piramide": 30.5}
F0, F1, PASSO = -1.5, 31.5, 0.25
PX_MM = 0.125                                     # um pouco mais grosso que os níveis fixos (0,1 mm): pilha leve


def main():
    t1 = np.asarray(nib.load(str(PROCESSADO / "lusebrink_tronco_mni_250um.nii.gz")).dataobj).astype(np.float32)
    rot = np.asarray(nib.load(str(PROCESSADO / "massp_tronco_mni_250um.nii.gz")).dataobj).astype(np.float32)
    p1, p99 = np.percentile(t1[t1 > 0], [0.5, 99.8])
    u = np.array([-1.0, 0.0, 0.0])
    v = np.cross(bt.EIXO, [1.0, 0.0, 0.0]); v /= np.linalg.norm(v)
    if v[1] > 0: v = -v
    # centro de cada nível (ponto - frente * v) contra f; interpolação linear por trechos, extrapolada nas pontas
    pts = sorted((F_NIVEL[nid], ponto - frente * v) for nid, _, ponto, frente in bt.NIVEIS)
    fs, cs = np.array([p[0] for p in pts]), np.array([p[1] for p in pts])
    def centro(f):
        i = int(np.clip(np.searchsorted(fs, f) - 1, 0, len(fs) - 2))
        t = (f - fs[i]) / (fs[i + 1] - fs[i])
        return cs[i] + (cs[i + 1] - cs[i]) * t
    bt.PX_MM = PX_MM
    SAIDA.mkdir(parents=True, exist_ok=True)
    lista = []
    for f in np.arange(F0, F1 + 1e-6, PASSO):
        c = centro(f)
        img = bt.amostrar(t1, c, u, v, 3)
        lab = np.rint(bt.amostrar(rot, c, u, v, 0)).astype(np.uint8)
        g = np.clip((img - p1) / (p99 - p1), 0, 1)
        nome = f"f_{int(round(f * 100)):+05d}"
        Image.fromarray((g * 255).astype(np.uint8)).save(SAIDA / f"{nome}.webp", quality=80, method=6)
        Image.fromarray(lab).save(SAIDA / f"{nome}_r.png", optimize=True)
        lista.append({"f": round(float(f), 2), "arq": nome, "centro_mni": [round(x, 2) for x in c.tolist()]})
    meta = {"fonte_fundo": "lusebrink2021", "fonte_rotulos": "massp2", "px_mm": PX_MM, "lado_mm": bt.LADO_MM, "passo_f": PASSO, "cortes": lista}
    antigo = SAIDA / "pilha.json"   # mantém as marcas dos fundos extras (bigbrain_pilha.py)
    if antigo.exists():
        velho = json.loads(antigo.read_text(encoding="utf-8"))
        meta.update({k: velho[k] for k in ("fundo_bigbrain", "fonte_fundo_bigbrain") if k in velho})
    antigo.write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")
    tam = sum(p.stat().st_size for p in SAIDA.iterdir())
    print(f"{len(lista)} cortes, {tam / 1048576:.2f} MB em models/bolachas_tronco/pilha")


if __name__ == "__main__":
    main()
