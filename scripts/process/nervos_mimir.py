"""Pares cranianos do Mímir redesenhados como as artérias: uma árvore por par, lisa e de calibre que afina.

O trajeto vem dos nervos reais do Visible Korean (Kim e Park 2026, CC BY-NC 4.0): voxeliza cada peça, tira o esqueleto, une
as peças de cada par, escolhe os ramos e suaviza. A origem é levada, com decaimento suave, ao ponto de emergência no tronco
do Mímir (EMERGE, lido do app), e as raízes em leque do IX, X, XI e XII são refeitas. Só o lado esquerdo; o direito é espelho.
Grava src/js/01-nervos-dados.js (NERVO_MIMIR, formato de ART_MIMIR; NERVO_GANG, gânglios).
"""
import heapq, json, sys
from pathlib import Path
import numpy as np, trimesh
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra, connected_components
from scipy.spatial import cKDTree
from skimage.morphology import skeletonize
AQUI = Path(__file__).resolve().parent; sys.path.insert(0, str(AQUI))
_s = (AQUI / 'arterias_mimir.py').read_text(encoding='utf-8'); exec(compile(_s[:_s.index('# ---- base: troncos desenhados')], 'arterias_mimir (funções)', 'exec'))
from vk_nervos import NC, NERVOS, ler_stl; from suit_cerebelo import aplicar; from comum import PROCESSADO
RAIZ = AQUI.parents[1]; sLR = np.minimum(sH, sT)
M = np.array(json.loads((PROCESSADO / 'vk_registro.json').read_text(encoding='utf-8'))['matriz_ras_mm_para_mimir'])
FAM = {'III': ['nc3'], 'IV': ['nc4'], 'V': ['nc5', 'g_trig', 'n_oft', 'n_v1ramos', 'n_max', 'n_infraorb', 'n_mand', 'n_alvinf', 'n_lingual'], 'VI': ['nc6'],
       'VII': ['nc7', 'g_genic', 'n_petmaior', 'n_corda', 'n7_ramos'], 'VIII': ['nc8'], 'IX': ['nc9'], 'X': ['nc10'], 'XI': ['nc11'], 'XII': ['nc12']}
EMERGE = {'III': (.24, -.73, -1.1), 'IV': (.25, -1.26, -3.06), 'V': (1.68, -2.5, -1.45), 'VI': (.35, -4.46, -2.06), 'VII': (1.02, -4.24, -2.47), 'VIII': (1.27, -4.1, -2.87),
          'IX': (1.2, -4.31, -2.96), 'X': (1.12, -4.66, -3.13), 'XI': (.96, -5.06, -3.42), 'XII': (.42, -4.96, -2.42)}
RAIZES = {'IX': [(1.2, -4.22, -2.92), (1.18, -4.4, -3.01)], 'X': [(1.17, -4.49, -3.06), (1.1, -4.58, -3.1), (1.07, -4.76, -3.21), (1.02, -4.88, -3.29)], 'XI': [(.9, -5.16, -3.52), (.86, -5.3, -3.6)],
          'XII': [(.42, -4.7, -2.28), (.42, -4.83, -2.34), (.42, -5.1, -2.49), (.42, -5.24, -2.58)]}
RMAX = {'III': .085, 'IV': .04, 'V': .17, 'VI': .05, 'VII': .075, 'VIII': .095, 'IX': .06, 'X': .085, 'XI': .06, 'XII': .07}
MINIMO = {'V': .9, 'VII': 1.0, 'XI': 5.0}                                                         # ramo mais curto que isto (cm) não entra
VH = .03


def esqueleto(nome):
    v, f = ler_stl(NC / f'{nome}.stl'); v = aplicar(M, v); m = trimesh.Trimesh(v, f, process=True); k = (v[f][:, :, 0] > .03).all(1)
    if not k.any(): return None
    m = trimesh.Trimesh(v, f[k], process=True); p = m.sample(int(max(6000, m.area / VH ** 2 * 8)), seed=0); lo = p.min(0) - .15; n = np.ceil((p.max(0) - lo + .15) / VH).astype(int)
    b = np.zeros(tuple(n), bool); i = ((p - lo) / VH).astype(int); b[tuple(i.T)] = True; b = nd.binary_fill_holes(nd.binary_closing(np.pad(b, 3), iterations=1))[3:-3, 3:-3, 3:-3]
    raio = nd.distance_transform_edt(b) * VH; s = np.argwhere(skeletonize(b)); return lo + (s + .5) * VH, raio[tuple(s.T)]


def arvore(fam, ids):
    P, R, I = [], [], []
    for nome, i in NERVOS.items():
        if i not in ids: continue
        e = esqueleto(nome)
        if e is None: print('  sem lado esquerdo:', nome); continue
        P.append(e[0]); R.append(e[1]); I += [i] * len(e[0])
    P, R, I = np.concatenate(P), np.concatenate(R), np.array(I); n = len(P); kt = cKDTree(P); pr = kt.query_pairs(VH * 1.8, output_type='ndarray'); w = np.linalg.norm(P[pr[:, 0]] - P[pr[:, 1]], axis=1)
    E = [pr]; Wt = [w]
    while True:                                                                                  # liga as peças soltas pela menor distância
        e = np.concatenate(E); g = coo_matrix((np.concatenate(Wt), (e[:, 0], e[:, 1])), (n, n)); nc, lab_ = connected_components(g, directed=False)
        if nc == 1: break
        t = np.bincount(lab_); c = int(np.argmin(t)); a, b = np.where(lab_ == c)[0], np.where(lab_ != c)[0]; d, j = cKDTree(P[b]).query(P[a]); k = int(np.argmin(d))
        E.append(np.array([[a[k], b[j[k]]]])); Wt.append(np.array([d[k] * (1 if d[k] < .6 else 2)]))
    e0 = np.array(EMERGE[fam]); raiz = int(np.argmin(np.linalg.norm(P - e0, axis=1) * (1 + 0 * R))); e = np.concatenate(E); g = coo_matrix((np.concatenate(Wt), (e[:, 0], e[:, 1])), (n, n))
    d, pre = dijkstra(g, directed=False, indices=raiz, return_predecessors=True); usado = np.zeros(n, bool); usado[raiz] = True; cam = []; minimo = MINIMO.get(fam, .7)
    grau = np.bincount(pre[pre >= 0], minlength=n); folhas = sorted(np.where(grau == 0)[0], key=lambda j: -d[j])
    for j in folhas:
        r = [j]
        while not usado[r[-1]]: r.append(pre[r[-1]])
        comp = d[j] - d[r[-1]]
        if comp < (minimo if cam else 0) or comp < 4 * R[r[-1]]: continue
        usado[r] = True; cam.append(np.array(r[::-1]))
    return P, R, I, cam, d


out, gang = {}, {}
def grava(i, P, R, lado=1):
    if len(P) > 14 and i not in ('nc5', 'g_trig'): P = encosta(np.array(P), sLR, np.asarray(R) * .8, it=12, sig=.07, ini=3, fim=3, so_fora=True)
    out.setdefault(f'{i}|{lado}', []).append((np.asarray(P), np.asarray(R)))
for fam, ids in FAM.items():
    P, R, I, cam, dr = arvore(fam, ids); e0 = np.array(EMERGE[fam]); rm = RMAX[fam]; feitos = []; print(fam, len(P), 'pontos', len(cam), 'ramos')
    for c, r in enumerate(cam):
        L = alisa(P[r], .13); s = cumul(L); u = np.interp(s / s[-1], cumul(P[r]) / cumul(P[r])[-1], np.arange(len(r))).round().astype(int); ra = np.clip(R[r][u] * .95, .012, rm); ii = I[r][u]
        if c == 0:
            L3 = min(3.2, .6 * s[-1]); w = (1 - np.clip(s / L3, 0, 1)) ** 2 * (1 + 2 * np.clip(s / L3, 0, 1)); L = L + w[:, None] * (e0 - L[0]); k = int(np.searchsorted(s, min(2.5, s[-1]))); L[:k] = encosta(L[:k], sT, rm * .55, it=14, sig=.08, ini=3, fim=3, so_fora=True); L = alisa(L, .07)
            if fam == 'V':                                                                       # da ponte ao gânglio, por cima do ápice da parte petrosa, sem dobra
                k = int(np.argmax(ii == 'g_trig')); k = min(len(L) - 2, int(round(np.interp(s[k] + .5, cumul(L), np.arange(len(L)))))); t_ = spline([e0, e0 * .5 + L[k] * .5 + np.array([0, .12, 0]), L[k]]); L = np.concatenate([t_[:-1], L[k:]]); L = alisa(L, .1)
        else:                                                                                    # ramo: nasce no ponto mais perto da árvore já lisa
            todos = np.concatenate([q[0] for q in feitos]); rt = np.concatenate([q[1] for q in feitos]); k = int(np.argmin(np.linalg.norm(todos - L[0], axis=1))); dl = todos[k] - L[0]; w = np.clip(1 - s / min(.8, s[-1] * .6), 0, 1); w = w * w * (3 - 2 * w); L = L + w[:, None] * dl; ra = np.minimum(ra, rt[k] * .85)
        u2 = cumul(L) / cumul(L)[-1] if len(L) > 2 else np.linspace(0, 1, len(L)); ra = np.interp(u2, s / s[-1], ra); ra = nd.gaussian_filter1d(np.minimum.accumulate(nd.gaussian_filter1d(ra, 14, mode='nearest')), 8, mode='nearest') * (1 - .35 * np.clip((u2 - .6) / .4, 0, 1)); ii = ii[np.clip(np.round(np.interp(u2, s / s[-1], np.arange(len(ii)))).astype(int), 0, len(ii) - 1)]
        if c == 0 and fam in ('V', 'VII'): ra = np.minimum(ra, rm)
        feitos.append((L, ra)); a = 0                                                            # corta por item (tronco, gânglio, divisão)
        trocas = [0] + [k for k in range(1, len(ii)) if ii[k] != ii[k - 1]] + [len(ii) - 1]; pedacos = []
        for p0, p1 in zip(trocas[:-1], trocas[1:]):
            if pedacos and (p1 - p0 < 7 or ii[p0] == pedacos[-1][2]): pedacos[-1][1] = p1
            else: pedacos.append([p0, p1, ii[p0]])
        for p0, p1, i in pedacos:
            if p1 - p0 >= 2: grava(i, L[p0:p1 + 1], ra[p0:p1 + 1])
    L, ra = feitos[0]; s = cumul(L); conv = int(np.searchsorted(s, .95))
    for q in RAIZES.get(fam, []):                                                                # raízes em leque, unidas cerca de 1 cm adiante
        F = spline([np.array(q), (np.array(q) * .62 + L[conv] * .38) + (L[conv // 2] - (L[0] + L[conv]) / 2) * .5, L[max(0, conv - 3)], L[conv + 3]]); F = encosta(F, sT, .02, it=8, sig=.06, ini=1, fim=3, so_fora=True); grava(ids[0], F, np.interp(np.linspace(0, 1, len(F)), [0, 1], [.016, .026]))
    if fam in RAIZES: n = min(len(ra), conv + 6); pri = out[f'{ids[0]}|1'][0]; m_ = min(len(pri[1]), n); pri[1][:m_] = np.minimum(pri[1][:m_], np.interp(np.linspace(0, 1, m_), [0, .75, 1], [.02, .03, max(.03, pri[1][m_ - 1])]))
    if fam == 'V':                                                                               # raiz motora, medial e acima da sensitiva, até o gânglio
        k = int(np.searchsorted(s, 1.9)); q = L[:k] + np.array([-.1, .15, 0]) * np.sin(np.pi * np.clip(np.linspace(.25, .9, k), 0, 1))[:, None]; grava('nc5', q, np.full(k, .045))
    if fam == 'VII': k = int(np.searchsorted(s, 2.3)); q = L[:k] + np.array([.05, .01, -.1]) * np.clip(np.linspace(1.3, .3, k), 0, 1)[:, None]; grava('nc7', q, np.full(k, .026))   # nervo intermédio
    if fam == 'XI': q = spline([(.92, -7.5, -4.0), (.98, -6.6, -3.75), (1.15, -5.9, -3.75), L[int(np.searchsorted(s, 1.5))]]); grava('nc11', fora_ if False else encosta(q, sT, .04, it=8, ini=1, fim=1, so_fora=True), np.linspace(.03, .045, len(ream(q, .04)))[:len(q)] if False else np.linspace(.03, .045, len(q)))   # raiz espinal
    for i in ids:
        if not i.startswith('g_'): continue
        w = P[I == i]; v = np.concatenate([aplicar(M, ler_stl(NC / f'{n}.stl')[0]) for n, q in NERVOS.items() if q == i]); v = v[v[:, 0] > 0]; c = v.mean(0); _, sv_, ax = np.linalg.svd(v - c, full_matrices=False); h = np.percentile(np.abs((v - c) @ ax.T), 88, axis=0); gang[i] = {'c': c.round(3).tolist(), 'e': ax.round(3).tolist(), 'r': h.round(3).tolist()}
        if np.linalg.det(ax) < 0: gang[i]['e'][2] = (-ax[2]).round(3).tolist()
saida = {}
for k, L in sorted(out.items()):
    tot = 0
    for P, R in L:
        h = np.clip(R * 1.8, .07, .2); s = cumul(P); q = [0]
        for i in range(1, len(P)):
            if s[i] - s[q[-1]] >= h[i]: q.append(i)
        if q[-1] != len(P) - 1: q.append(len(P) - 1)
        tot += s[-1]; saida.setdefault(k, []).append([int(round(x)) for i in q for x in (*(P[i] * 200), R[i] * 2000)])
    A_ = np.concatenate([p for p, _ in L]); print(f'{k:13s} {len(L):3d} ramos {tot:6.1f} cm  raio {max(r.max() for _, r in L):.3f}  dentro {np.mean(amostra(sLR, A_) < -.04) * 100:.0f}%')
t = json.dumps(saida, separators=(',', ':')); (RAIZ / 'src/js/01-nervos-dados.js').write_text('/* Pares cranianos do Mímir: linhas centrais e calibres por scripts/process/nervos_mimir.py, com o trajeto dos nervos do Visible\n   Korean (CC BY-NC 4.0) e a origem no tronco deste atlas. Cada ramo: x, y, z (1/200 cm) e raio (1/2000 cm); lado esquerdo. */\nconst NERVO_MIMIR = ' + t + ';\nconst NERVO_GANG = ' + json.dumps(gang, separators=(',', ':')) + ';\n', encoding='utf-8', newline='\n'); print(len(t) // 1024, 'KB')
