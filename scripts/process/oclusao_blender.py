"""Oclusão de ambiente (sombra de contato) do córtex e do cerebelo, calculada no Blender (Cycles).

Só muda a COR dos vértices. Posições, normais, índices e nomes das malhas ficam iguais, byte a byte.
  - Córtex: a sombra entra nos canais vermelho e azul do COLOR_0 de dados_brainder/cortex.glb; o verde guarda o tom por
    profundidade do sulco (scripts/converter_brainder.mjs), que a vista inflada continua usando. O hemisfério é calculado sozinho: a face medial aparece quando o outro lado é oculto.
  - Cerebelo: um byte por vértice em models/cerebelo_sereno_<nivel>.ao.bin, na ordem dos vértices do GLB decodificado.
    Calculado no nível "folhas" e levado aos níveis médio e toque pelos vértices vizinhos (a troca de detalhe não muda o tom);
    o nível "estudo" tem forma própria e é calculado à parte.

Uso:  pip install bpy scipy numpy
      node scripts/process/cerebelo_vertices.mjs <pasta>       (grava <nivel>.pos e <nivel>.idx)
      python scripts/process/oclusao_blender.py <pasta>
Rodar de novo sempre que converter_brainder.mjs ou os GLB do cerebelo mudarem.
"""
import json, struct, sys, time
from pathlib import Path
import bpy, numpy as np
from scipy.spatial import cKDTree

RAIZ = Path(__file__).resolve().parents[2]
PASTA = Path(sys.argv[1])
AMOSTRAS = 256


def oclusao(P, F, dist):
    """1 = ponto aberto, 0 = fechado. Raios até `dist` (cm), no hemisfério da normal do vértice."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = AMOSTRAS; S.cycles.use_denoising = False
    S.world = bpy.data.worlds.new('m'); S.world.light_settings.distance = dist
    me = bpy.data.meshes.new('m'); me.from_pydata(P.tolist(), [], F.tolist()); me.shade_smooth()
    me.materials.append(bpy.data.materials.new('m'))
    a = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = a
    o = bpy.data.objects.new('m', me); S.collection.objects.link(o); o.select_set(True); bpy.context.view_layer.objects.active = o
    S.render.bake.target = 'VERTEX_COLORS'
    t = time.time(); bpy.ops.object.bake(type='AO')
    v = np.empty(len(P) * 4, np.float32); me.color_attributes['ao'].data.foreach_get('color', v)
    v = v.reshape(-1, 4)[:, 0]
    print(f'  {len(P)} vértices, {time.time() - t:.0f} s, percentis 5/50/95:', np.percentile(v, [5, 50, 95]).round(2), flush=True)
    return v


def suave(v, F, passos=1):
    """Média com os vizinhos: tira o ruído da amostragem sem borrar o sulco."""
    E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); E = np.unique(np.sort(E, 1), axis=0)
    g = np.bincount(E.ravel(), minlength=len(v))
    for _ in range(passos):
        s = np.bincount(E[:, 0], v[E[:, 1]], len(v)) + np.bincount(E[:, 1], v[E[:, 0]], len(v))
        v = np.where(g > 0, 0.5 * v + 0.5 * s / np.maximum(g, 1), v)
    return v


def degrau(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def cortex():
    arq = RAIZ / 'dados_brainder/cortex.glb'; b = bytearray(arq.read_bytes())
    nj = struct.unpack('<I', b[12:16])[0]; j = json.loads(bytes(b[20:20 + nj])); base = 20 + nj + 8

    def lugar(i):
        a = j['accessors'][i]; w = j['bufferViews'][a['bufferView']]
        tipo = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4'}[a['componentType']]
        n = {'SCALAR': 1, 'VEC3': 3}[a['type']]; tam = np.dtype(tipo).itemsize * n
        return base + w.get('byteOffset', 0) + a.get('byteOffset', 0), w.get('byteStride', tam), a['count'], n, tipo

    def ler(i):
        ini, passo, c, n, tipo = lugar(i)
        return np.ndarray((c, n), tipo, buffer=bytes(b), offset=ini, strides=(passo, np.dtype(tipo).itemsize)).copy()

    partes, pos, tris, n0 = [], [], [], 0
    for nd in j['nodes']:
        if 'mesh' not in nd: continue          # nó-pai: a rotação e a escala de lá não mudam a oclusão
        m = j['meshes'][nd['mesh']]
        if not m['name'].startswith('lh-'): continue
        p = m['primitives'][0]; P = ler(p['attributes']['POSITION']); I = ler(p['indices']).reshape(-1, 3).astype(np.int64)
        partes.append((m['name'], p['attributes']['COLOR_0'], n0, len(P)))
        pos.append(P * 1e-3); tris.append(I + n0); n0 += len(P)      # inteiros em milésimos de cm
    P = np.concatenate(pos); T = np.concatenate(tris)
    print('córtex: caixa', P.min(0).round(2), P.max(0).round(2))
    # as regiões repetem os vértices da divisa: soldar, senão a sombra marca a emenda
    _, um, inv = np.unique(P.round(5), axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    F = inv[T]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    ao = suave(0.65 * oclusao(P[um], F, 1.6) + 0.35 * oclusao(P[um], F, 0.35), F)[inv]
    final = np.round(255 * np.clip(0.22 + 0.78 * degrau(0.05, 0.85, ao), 0, 1)).astype(np.uint8)
    for nome, c, ini, n in partes:
        if nome.startswith(('lh-cc_cut', 'lh-dien_wall')): continue        # superfície de corte: tom uniforme, como antes
        o, passo, cont, _, _ = lugar(c)
        for k in (0, 2): b[o + k:o + k + passo * (cont - 1) + 1:passo] = final[ini:ini + n].tobytes()
    arq.write_bytes(b); print('córtex gravado', len(b))


def cerebelo():
    def malha(n): return np.fromfile(PASTA / f'{n}.pos', '<f4').reshape(-1, 3).astype(float), np.fromfile(PASTA / f'{n}.idx', '<u4').reshape(-1, 3).astype(np.int64)

    def calc(n, longe, perto):
        P, F = malha(n); _, um, inv = np.unique(P.round(5), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); G = inv[F]
        G = G[(G[:, 0] != G[:, 1]) & (G[:, 1] != G[:, 2]) & (G[:, 0] != G[:, 2])]
        return P, suave(0.5 * oclusao(P[um], G, longe) + 0.5 * oclusao(P[um], G, perto), G)[inv]

    def grava(n, v):
        (RAIZ / f'models/cerebelo_sereno_{n}.ao.bin').write_bytes(np.round(255 * np.clip(v, 0, 1)).astype(np.uint8).tobytes()); print('  gravado', n, len(v))
    print('cerebelo'); P, v = calc('folhas', 1.2, 0.25); grava('folhas', v)
    arv = cKDTree(P)
    for n in ('medio', 'toque'):
        Q, _ = malha(n); d, i = arv.query(Q, k=4); w = 1 / (d + 1e-3); grava(n, (v[i] * w).sum(1) / w.sum(1))
    grava('estudo', calc('estudo', 1.2, 0.35)[1])


if __name__ == '__main__':
    qual = sys.argv[2] if len(sys.argv) > 2 else 'tudo'
    if qual in ('tudo', 'cortex'): cortex()
    if qual in ('tudo', 'cerebelo'): cerebelo()
