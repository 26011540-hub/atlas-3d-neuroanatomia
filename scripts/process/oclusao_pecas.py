"""Sombra de contato (oclusão de ambiente) do tronco, núcleos, ventrículos e diencéfalo, calculada no Blender (Cycles).

Completa o oclusao_blender.py (córtex e cerebelo). Só gera um tom por vértice; as formas não mudam.
Cada peça é calculada sozinha, porque as outras podem ser ocultadas. O tronco é calculado com a sua metade espelhada.

Uso (com o servidor do atlas na 8765):
  node scripts/process/exportar_pecas.mjs <pasta>          (computador)
  node scripts/process/exportar_pecas.mjs <pasta2> 375     (celular: a malha do tronco é outra)
  blender -b --factory-startup -P scripts/process/oclusao_pecas.py -- calcular <pasta> <parte> <partes> [tronco]
  blender -b --factory-startup -P scripts/process/oclusao_pecas.py -- juntar <pasta> <pasta2>
"""
import json, sys, time
from pathlib import Path
import bpy, numpy as np

RAIZ = Path(__file__).resolve().parents[2]
# as outras peças são lisas: a sombra sobre si mesmas deu 1 (aberta) quase em toda parte
PECAS = {'capsint', 'capsext', 'capsextr', 'nuoliva', 'freticular', 'ctrap', 'hipotal', 'nupont', 'massp_scp'}
ARGS = sys.argv[sys.argv.index('--') + 1:]


def cena():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 192; S.cycles.use_denoising = False
    S.render.threads_mode = 'FIXED'; S.render.threads = 2
    S.world = bpy.data.worlds.new('m'); S.render.bake.target = 'VERTEX_COLORS'
    return S


def oclusao(S, P, F, dist):
    """1 = ponto aberto, 0 = fechado, com raios de até `dist` cm."""
    S.world.light_settings.distance = dist
    me = bpy.data.meshes.new('m'); me.from_pydata(P.tolist(), [], F.tolist()); me.shade_smooth()
    mt = bpy.data.materials.new('m'); me.materials.append(mt)
    a = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = a
    o = bpy.data.objects.new('m', me); S.collection.objects.link(o); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='AO')
    v = np.empty(len(P) * 4, np.float32); me.color_attributes['ao'].data.foreach_get('color', v)
    bpy.data.objects.remove(o); bpy.data.meshes.remove(me); bpy.data.materials.remove(mt)
    return v.reshape(-1, 4)[:, 0]


def suave(v, F):
    E = np.unique(np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0)
    g = np.bincount(E.ravel(), minlength=len(v))
    s = np.bincount(E[:, 0], v[E[:, 1]], len(v)) + np.bincount(E[:, 1], v[E[:, 0]], len(v))
    return np.where(g > 0, 0.5 * v + 0.5 * s / np.maximum(g, 1), v)


def degrau(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def calcular(pasta, parte, partes, so_tronco=False):
    L = json.loads((pasta / 'lista.json').read_text()); S = cena()
    fila = sorted((i for i, o in enumerate(L) if o['n'] >= 200 and (o['nids'] > 20 or (not so_tronco and o['ids'][0] in PECAS))), key=lambda i: -L[i]['n'])[parte::partes]
    for i in fila:
        t = time.time(); P = np.fromfile(pasta / f'{i}.pos', '<f4').reshape(-1, 3).astype(float); n = len(P)
        I = np.fromfile(pasta / f'{i}.idx', '<u4').astype(np.int64); T = (I if len(I) else np.arange(n)).reshape(-1, 3)
        espelho = L[i]['nids'] > 20           # tronco: as duas metades estão sempre juntas
        Q, G = (np.concatenate([P, P * [-1, 1, 1]]), np.concatenate([T, T[:, ::-1] + n])) if espelho else (P, T)
        _, um, inv = np.unique(Q.round(4), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); F = inv[G]
        F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; F = F[np.unique(np.sort(F, 1), axis=0, return_index=True)[1]]
        longe, perto = (0.6, 0.12) if espelho else (1.0, 0.25)      # os sulcos do tronco são rasos (0,4 mm)
        v = oclusao(S, Q[um], F, longe); usado = np.unique(F)
        if np.median(v[usado]) < 0.35:        # faces viradas para dentro
            F = F[:, ::-1]; v = oclusao(S, Q[um], F, longe)
        v = suave(0.55 * v + 0.45 * oclusao(S, Q[um], F, perto), F)
        ao = np.clip(0.35 + 0.65 * degrau(0.25, 0.97, v) if espelho else 0.3 + 0.7 * degrau(0.05, 0.85, v), 0, 1)
        solto = np.ones(len(um), bool); solto[usado] = False; ao[solto] = 1
        np.round(255 * ao[inv][:n]).astype(np.uint8).tofile(pasta / f'{i}.ao')
        print('PECA', i, L[i]['ids'][0], n, 'p5/50', np.percentile(ao[usado], [5, 50]).round(2), f'{time.time() - t:.1f}s', flush=True)


def juntar(pastas):
    """Um arquivo só: índice (vértices, centro da caixa, posição no binário) e um byte por vértice (0 = aberto)."""
    idx, dados, vistos, pos = [], [], set(), 0
    for p in pastas:
        for i, o in enumerate(json.loads((p / 'lista.json').read_text())):
            if not (p / f'{i}.ao').exists(): continue
            a = np.fromfile(p / f'{i}.ao', np.uint8); P = np.fromfile(p / f'{i}.pos', '<f4').reshape(-1, 3)
            if o['nids'] <= 20 and np.percentile(a, 3) > 225: continue       # peça lisa: a sombra não apareceria
            c = [round(float(x), 2) for x in (P.min(0) + P.max(0)) / 2]; k = (len(a), *c)
            if k in vistos: continue
            vistos.add(k); idx.append([o['ids'][0], *k, pos]); dados.append(255 - a); pos += len(a)
    (RAIZ / 'models/sombra_pecas.bin').write_bytes(np.concatenate(dados).tobytes())
    (RAIZ / 'models/sombra_pecas.json').write_text(json.dumps(idx, separators=(',', ':')))
    print('JUNTOU', len(idx), 'peças,', pos, 'bytes', sorted({x[0] for x in idx}))


if ARGS[0] == 'calcular': calcular(Path(ARGS[1]), int(ARGS[2]), int(ARGS[3]), 'tronco' in ARGS)
else: juntar([Path(a) for a in ARGS[1:]])
