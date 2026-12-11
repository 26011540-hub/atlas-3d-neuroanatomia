"""Sulcos como superfície: rótulo e peso por vértice do córtex, pela profundidade e pelas bordas da parcelação.

Entrada: geometria do atlas montado, exportada do navegador para data/processed/cena/ (cena.bin e cena.json; ver docs/arterias_sulcos.md).
Uso: python scripts/process/sulcos_superficie.py
"""
# sulcos: rótulo e peso por vértice do córtex
import sys,heapq,collections,base64,json as js; from pathlib import Path; sys.path.insert(0,str(Path(__file__).parent)); from volumes_cena import *
Z=np.load(D+'/vol.npz'); H=Z['H']
cx=[e for e in J if e['g']=='cortex' and not e['su'] and e['s']==1 and e['vis']]
P,I=junta(cx); dk=np.concatenate([np.full(e['nv'],k) for k,e in enumerate(cx)]); NM=[e['dk'] for e in cx]; print(NM)
W,IW,inv=solda(P,I); n=len(W); IW=IW[(IW[:,0]!=IW[:,1])&(IW[:,1]!=IW[:,2])&(IW[:,0]!=IW[:,2])]
regs=[set() for _ in range(n)]
for i,v in enumerate(inv): regs[v].add(NM[dk[i]])
# profundidade até a envoltória (fechamento de 1,1 cm)
pad=np.pad(H,25); d0=nd.distance_transform_edt(~pad)*G; E=d0<1.1; dE=nd.distance_transform_edt(E)*G-1.1; dE=dE[25:-25,25:-25,25:-25]
prof=np.maximum(0,amostra(dE.astype(np.float32),W)); print('prof',np.percentile(prof,[5,25,50,75,95,99]))
viz=collections.defaultdict(dict)
for a,b,c in IW:
    for p,q in((a,b),(b,c),(c,a)): l=np.linalg.norm(W[p]-W[q]); viz[p][q]=l; viz[q][p]=l
# suaviza a profundidade
for _ in range(2): prof=np.array([ (prof[i]+np.mean([prof[j] for j in viz[i]]))/2 if viz[i] else prof[i] for i in range(n)])
pr=lambda s:[tuple(x.split('|')) for x in s.split()]
CI='caudalanteriorcingulate rostralanteriorcingulate posteriorcingulate isthmuscingulate'.split()
SFm,SFl='superiorfrontal_medial','superiorfrontal_lateral'
DEF=collections.OrderedDict([
 ('s_central',(pr('postcentral|precentral'),1.6)),
 ('s_precentral',(pr('caudalmiddlefrontal|precentral parsopercularis|precentral precentral|superiorfrontal_lateral'),1.3)),
 ('s_poscentral',(pr('postcentral|supramarginal postcentral|superiorparietal'),1.3)),
 ('s_fronsup',(pr('caudalmiddlefrontal|superiorfrontal_lateral rostralmiddlefrontal|superiorfrontal_lateral'),1.2)),
 ('s_froninf',(pr('parstriangularis|rostralmiddlefrontal caudalmiddlefrontal|parsopercularis parsopercularis|rostralmiddlefrontal'),1.2)),
 ('s_tempsup',(pr('middletemporal|superiortemporal bankssts|middletemporal bankssts|superiortemporal bankssts|inferiorparietal'),1.6)),
 ('s_tempinf',(pr('inferiortemporal|middletemporal'),1.0)),
 ('s_intrapar',(pr('inferiorparietal|superiorparietal superiorparietal|supramarginal'),1.6)),
 ('s_lateral',(pr('insula|superiortemporal insula|transversetemporal insula|parsopercularis insula|parstriangularis insula|precentral insula|postcentral insula|supramarginal superiortemporal|supramarginal postcentral|superiortemporal superiortemporal|transversetemporal insula|parsorbitalis insula|lateralorbitofrontal'),2.6)),
 ('s_occtemp',(pr('fusiform|inferiortemporal'),1.1)),
 ('s_colateral',(pr('fusiform|parahippocampal fusiform|lingual entorhinal|fusiform lingual|parahippocampal'),1.2)),
 ('s_olfat',(pr('lateralorbitofrontal|medialorbitofrontal'),.9)),
 ('s_calcarino',(pr('cuneus|pericalcarine lingual|pericalcarine'),1.5)),
 ('s_parocc',(pr('cuneus|precuneus'),1.6)),
 ('s_corpcal',([(c,'unknown') for c in CI]+[(c,'corpuscallosum_corte') for c in CI],.8)),
 ('s_cingulo',([(c,SFm) for c in CI]+[('paracentral','posteriorcingulate'),('medialorbitofrontal','rostralanteriorcingulate')],1.1)),
 ('s_marginal',(pr('paracentral|precuneus'),1.1)),
 ('s_subpar',(pr('posteriorcingulate|precuneus isthmuscingulate|precuneus'),1.0)),
 ('s_paracent',(pr('paracentral|superiorfrontal_medial'),.9))])
L0=.12
best=np.full(n,np.inf); lab=np.zeros(n,int); fila=[]
perm=[None]
for k,(sid,(pares,lim)) in enumerate(DEF.items(),1):
    rs=set(x for p in pares for x in p); perm.append((rs,lim)); c=0
    for i in range(n):
        if prof[i]>L0 and any(a in regs[i] and b in regs[i] for a,b in pares): fila.append((0.,i,k)); c+=1
    print(sid,'sementes',c)
heapq.heapify(fila)
while fila:
    d,i,k=heapq.heappop(fila)
    if d>=best[i] : continue
    best[i]=d; lab[i]=k; rs,lim=perm[k]
    for j,l in viz[i].items():
        nd_=d+l
        if nd_<lim and nd_<best[j] and prof[j]>L0*.5 and (regs[j]&rs): heapq.heappush(fila,(nd_,j,k))
# só fica o componente grande de cada sulco
for k in range(1,len(DEF)+1):
    m=set(np.where(lab==k)[0]); comps=[]
    while m:
        s=[m.pop()]; c=[s[0]]
        while s:
            for j in viz[s.pop()]:
                if j in m: m.discard(j); s.append(j); c.append(j)
        comps.append(c)
    comps.sort(key=len,reverse=True); 
    for c in comps:
        if len(c)<60: lab[c]=0
    v=np.where(lab==k)[0]; print(list(DEF)[k-1],len(v),'comps',[len(c) for c in comps[:5]],'prof max %.2f'%prof[v].max(), W[v].min(0).round(1),W[v].max(0).round(1))
# fissura longitudinal: faixa da margem dos hemisférios voltada para a linha média (profundidade contra a envoltória dos dois lados)
HH=H|H[::-1]; pad=np.pad(HH,25); E=nd.distance_transform_edt(~pad)*G<1.1; d2=(nd.distance_transform_edt(E)*G-1.1)[25:-25,25:-25,25:-25]; p2=np.maximum(0,amostra(d2.astype(np.float32),W))
MED=set([SFm,SFl,'paracentral','precuneus','cuneus','frontalpole','medialorbitofrontal','lateraloccipital','superiorparietal','pericalcarine','precentral','postcentral'])
fl=np.array([lab[i]==0 and W[i,0]<.45 and .04<p2[i]<.75 and bool(regs[i]&MED) and not(W[i,1]<0 and -7<W[i,2]<5) for i in range(n)]); DEF['fis_long']=0; print('fis_long',fl.sum())
# borda: o rótulo avança dois anéis para fora e o peso cai suave até zero
for _ in range(3):
    nova=lab.copy()
    for i in np.where(lab==0)[0]:
        c=collections.Counter(lab[j] for j in viz[i] if 0<lab[j]<20)
        if c: nova[i]=c.most_common(1)[0][0]
    lab=nova
peso=np.clip((prof-.16)/.6,0,1)*((best<np.inf)|(prof>.16)); peso=np.where((lab>0)&(lab<20),peso,0.)
for _ in range(4): peso=np.array([(peso[i]+np.mean([peso[j] for j in viz[i]]))/2 if viz[i] else 0 for i in range(n)])
lab=np.where((p2<.42)&(W[:,0]<.5)&(W[:,1]>1.5),0,lab)   # junto da margem a fissura tem precedência
med=np.array([lab[i]==0 and W[i,0]<.6 and bool(regs[i]&MED) and not(W[i,1]<.2 and -7<W[i,2]<5.5) for i in range(n)]); pf=np.where(med,np.clip((.42-abs(p2-.18))/.2,0,1),0.)
for _ in range(6): pf=np.array([(pf[i]+np.mean([pf[j] for j in viz[i]]))/2 if viz[i] else 0 for i in range(n)])
lab=np.where((lab==0)&(pf>.06),20,lab); peso=np.where(lab==20,pf,peso)
q=np.where(lab>0,np.maximum(0,np.round(peso*7)).astype(int),0)
cod=(lab*8+q)*(lab>0)
out={}; o=0
for e in cx:
    c=cod[inv[o:o+e['nv']]]; o+=e['nv']
    if not c.any(): continue
    # RLE: pares (valor, repetições-1)
    r=[]; i=0
    while i<len(c):
        j=i
        while j<len(c) and c[j]==c[i] and j-i<256: j+=1
        r+= [int(c[i]),j-i-1]; i=j
    b=bytes(r); raw=bytes(c.astype(np.uint8)); out[e['dk']]=('r' if len(b)<len(raw) else 'b')+base64.b64encode(min(b,raw,key=len)).decode()
js.dump({'ids':list(DEF),'v':out},open(D+'/sulcos.json','w')); np.savez(D+'/sup.npz',W=W,IW=IW,prof=prof,lab=lab); print(sum(map(len,out.values()))/1024,'KB')

d={'ids':list(DEF),'v':out}
open(str(Path(__file__).parents[2])+'/src/js/01-sulcos-dados.js','w',encoding='utf-8',newline='\n').write('/* Sulcos na malha do córtex: um byte por vértice (5 bits: sulco; 3 bits: peso, da borda para o fundo), por região da parcelação.\n   Gerado por scripts/process/sulcos_superficie.py. "r" = pares valor,repetições; "b" = bytes diretos; base64. */\nconst SUL_IDS = '+json.dumps(d['ids'])+';\nconst SUL_V = '+json.dumps(d['v'],separators=(',',':'))+';\n')
