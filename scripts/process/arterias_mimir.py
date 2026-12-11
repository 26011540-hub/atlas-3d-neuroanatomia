"""Árvore arterial e veias superficiais do Mímir: linhas centrais e calibres sobre as superfícies deste cérebro.

Entrada: geometria do atlas montado, exportada do navegador para data/processed/cena/ (cena.bin e cena.json; ver docs/arterias_sulcos.md).
Uso: python scripts/process/arterias_mimir.py
"""
# árvore arterial do Mímir: hemisfério esquerdo (o direito é espelho) e artérias medianas
import sys,time,json as js; from pathlib import Path; sys.path.insert(0,str(Path(__file__).parent)); from volumes_cena import *
from skimage.graph import MCP_Geometric
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
T0=time.time(); C=np.load(D+'/campos.npz'); sH,sT,sHF,sTF=[C[k] for k in('sH','sT','sHF','sTF')]
X=(np.arange(N[0])+.5)*G+O[0]
LIVRE=np.minimum(sH,sT); LIVRE=np.minimum(LIVRE,np.where(X[:,None,None]>-.4,1e3,1e3))
S=np.load(D+'/sup.npz'); W,lab,prof=S['W'],S['lab'],S['prof']; SUL=js.load(open(D+'/sulcos.json'))['ids']
cx=[e for e in J if e['g']=='cortex' and not e['su'] and e['s']==1 and e['vis']]
Pc=np.concatenate([malha(e)[0] for e in cx]); Dk=np.concatenate([[e['dk']]*e['nv'] for e in cx]); kd=cKDTree(Pc)
A=lambda *p:np.array(p,float)
def cumul(P): return np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))])
def ream(P,h):
    P=np.asarray(P,float); s=cumul(P); n=max(2,int(round(s[-1]/h))+1); u=np.linspace(0,s[-1],n); return np.stack([np.interp(u,s,P[:,k]) for k in range(3)],1)
def alisa(P,sig,h=.04):
    """reamostra e suaviza por gaussiana (sig em cm), pontas fixas"""
    Q=ream(P,h); 
    if len(Q)<5: return Q
    k=sig/h; p=int(4*k)+1; a=2*Q[0]-Q[1:p+1][::-1] if len(Q)>p else None
    if a is None: p=len(Q)-1; a=2*Q[0]-Q[1:][::-1]
    b=2*Q[-1]-Q[-p-1:-1][::-1]; R=nd.gaussian_filter1d(np.concatenate([a,Q,b]),k,axis=0)[p:p+len(Q)]; R[0]=Q[0];R[-1]=Q[-1]; return R
def spline(P,h=.04):
    from scipy.interpolate import CubicSpline
    P=np.asarray(P,float); s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1)**.5)]); c=CubicSpline(s,P); return ream(c(np.linspace(0,s[-1],400)),h)
def grad(F,P):
    e=.05; return np.stack([(amostra(F,P+np.eye(3)[k]*e)-amostra(F,P-np.eye(3)[k]*e))/(2*e) for k in range(3)],1)
def encosta(P,F,off,it=12,sig=.10,ini=3,fim=0,so_fora=False):
    """leva a linha para a distância off da superfície F (ou só tira de dentro)"""
    P=P.copy(); w=np.ones(len(P)); w[:ini]=np.linspace(0,1,ini+1)[:-1] if ini else 1
    if fim: w[-fim:]=np.linspace(1,0,fim+1)[1:]
    off=np.broadcast_to(off,(len(P),))
    for k in range(it):
        s=amostra(F,P); g=grad(F,P); g/=np.maximum(.3,np.linalg.norm(g,axis=1))[:,None]; d=off-s
        if so_fora: d=np.maximum(0,d)
        P+= (w*np.clip(d,-.12,.12)*.8)[:,None]*g
        if k<it-2 and len(P)>5: P=nd.gaussian_filter1d(P,sig/.04,axis=0,mode='nearest')*w[:,None]+P*(1-w[:,None])
    return P
def volrota(ini,fim,F,r,puxa=3.,mg=1.0,xmin=None):
    """caminho mais curto por fora das estruturas, perto da parede"""
    ini=np.atleast_2d(ini); fim=np.asarray(fim,float); al=np.vstack([ini,fim[None]]); lo=np.maximum(0,np.floor((al.min(0)-mg-O)/G).astype(int)); hi=np.minimum(N,np.ceil((al.max(0)+mg-O)/G).astype(int)); sl=tuple(slice(a,b) for a,b in zip(lo,hi))
    f=F[sl]; c=np.where(f<r*.6,25+40*np.clip(-f,0,1),np.where(f<r,3,1+puxa*np.clip(f-r,0,1.2)))
    if xmin is not None: c=c+np.where(X[sl[0]]<xmin,30,0)[:,None,None]
    ix=lambda p:tuple(np.clip(((p-O)/G).astype(int)-lo,0,hi-lo-1)); m=MCP_Geometric(c); m.find_costs([ix(p) for p in ini],[ix(fim)]); t=np.array(m.traceback(ix(fim))); P=(t+lo+.5)*G+O
    k=np.argmin(np.linalg.norm(ini-P[0],axis=1)); P[0]=ini[k]; P[-1]=fim; return P,k
class Sup:
    def __init__(s,V,Fc,Fr,cresta):
        s.V=V; s.kd=cKDTree(V); e=np.unique(np.sort(np.concatenate([Fc[:,[0,1]],Fc[:,[1,2]],Fc[:,[2,0]]]),1),axis=0); l=np.linalg.norm(V[e[:,0]]-V[e[:,1]],axis=1)
        s.gap=np.clip(amostra(Fr,V),0,.4); c=1+cresta*(1-np.clip(s.gap/.10,0,1)); s.e=e; s.w=l*(c[e[:,0]]+c[e[:,1]])/2; s.n=len(V)
    def rotas(s,ini,custo0,limite=np.inf,evita=None):
        """Dijkstra a partir de vários vértices com custo inicial; devolve dist e predecessor"""
        n=s.n; w=s.w if evita is None else s.w*(1+evita[s.e[:,0]]+evita[s.e[:,1]]); a=np.concatenate([s.e[:,0],s.e[:,1],np.full(len(ini),n)]); b=np.concatenate([s.e[:,1],s.e[:,0],ini]); v=np.concatenate([w,w,np.maximum(custo0,1e-6)])
        d,p=dijkstra(coo_matrix((v,(a,b)),(n+1,n+1)).tocsr(),indices=n,return_predecessors=True,limit=limite); return d,p
    def volta(s,p,j):
        r=[j]; 
        while p[r[-1]]!=s.n and p[r[-1]]>=0: r.append(p[r[-1]])
        return r[::-1]
    def perto(s,q): return int(s.kd.query(q)[1])
SH=Sup(C['vH'],C['fH'],sH,2.2); ST=Sup(C['vT'],C['fT'],sT,.8)
dkH=Dk[kd.query(SH.V)[1]]
# ---------- árvore ----------
class Ramo:
    def __init__(s,id,P,pai=None,ip=0,r0=.05,r1=None,lado=1): s.id,s.P,s.pai,s.ip,s.r0,s.r1,s.lado=id,np.asarray(P),pai,ip,r0,r1,lado; s.S=cumul(s.P); s.filhos=[]; s.base=0 if pai is None else pai.base+pai.S[ip]
AR=[]
def novo(id,P,pai=None,r0=.05,r1=None,lado=1,ip=None):
    if pai is not None and ip is None: ip=int(np.argmin(np.linalg.norm(pai.P-P[0],axis=1)))
    if pai is not None: P=np.array(P); P[0]=pai.P[ip]
    b=Ramo(id,P,pai,ip or 0,r0,r1,lado); AR.append(b); 
    if pai is not None: pai.filhos.append(b)
    return b
# ---- base: troncos desenhados por pontos, conferidos contra as superfícies
def fora(P,r,F=None,sig=.1): 
    return encosta(np.array(P),LIVRE if F is None else F,r,it=14,sig=sig,ini=1,fim=1,so_fora=True)
rb=.165
BA=[A(0,y,0) for y in np.linspace(-4.15,-1.42,9)]
P=spline([A(0,-4.15,-1.25),A(0,-3.6,-.82),A(0,-3.0,-.48),A(0,-2.4,-.27),A(0,-1.9,-.24),A(0,-1.42,-.30)]); P=encosta(P,sT,rb+.01,it=12,ini=0); P[:,0]=0
basil=novo('basilar',P,None,rb,rb*.92,lado=0)
VT=basil.P[0]; 
Q=spline([VT,A(.17,-4.42,-1.55),A(.42,-4.85,-1.85),A(.80,-5.35,-2.25),A(1.12,-5.85,-2.9),A(1.25,-6.15,-3.5),A(1.55,-6.35,-3.95),A(2.05,-6.45,-3.95),A(2.4,-6.6,-3.4),A(2.5,-6.95,-2.95),A(2.48,-7.5,-2.8),A(2.45,-8.2,-2.7)]); Q=fora(Q,.15)
vert=novo('vertebral',Q,None,.145,.15)                      # ordem: da fusão para baixo
# carótida: cervical, petrosa, cavernosa (sifão) e cerebral
K=[A(2.25,-8.2,-1.2),A(2.22,-7.2,-1.15),A(2.2,-6.2,-1.02),A(2.15,-5.35,-.88),A(2.02,-4.72,-.6),A(1.72,-4.32,-.15),A(1.38,-4.05,.28),A(1.16,-3.55,.55),A(1.05,-2.98,.72),A(1.0,-2.62,1.12),A(1.0,-2.52,1.62),A(1.02,-2.25,2.0),A(1.08,-1.88,1.98),A(1.14,-1.62,1.7),A(1.2,-1.42,1.48)]
aci_p=fora(spline(K),.12,sig=.12); cort=[A(2.15,-5.35,-.88),A(1.16,-3.55,.55),A(1.08,-1.88,1.98)]; ic=[0]+[int(np.argmin(np.linalg.norm(aci_p-c,axis=1))) for c in cort]+[len(aci_p)-1]
rai=lambda u:.205-.035*u; LT=cumul(aci_p); AC=[]
for k,i in enumerate(('aci_cerv','aci_petr','aci_cav','aci_cer')):
    a,b=ic[k],ic[k+1]; AC.append(novo(i,aci_p[a:b+1],AC[-1] if AC else None,rai(LT[a]/LT[-1]),rai(LT[b]/LT[-1])))
ACI=AC[-1].P[-1]
# ---- cerebral média: M1 até o límen da ínsula, divisão em dois troncos
ins=Pc[Dk=='insula']; print('insula',ins.min(0).round(2),ins.max(0).round(2))
M1f=A(3.0,-1.35,1.55); P,_=volrota(ACI,M1f,LIVRE,.15,puxa=1.); P=alisa(P,.16); P=fora(P,.12); m1=novo('acm',P,AC[-1],.145,.13)
sv=np.where(lab==SUL.index('s_lateral')+1)[0]
def emerge(z,dy=0):
    v=sv[(abs(W[sv,2]-z)<.35)&(prof[sv]<.7)&(W[sv,0]>3.2)]; q=W[v].mean(0); c=SH.kd.query_ball_point(q,.7); c=[i for i in c if abs(SH.V[i,2]-z)<.3] or [SH.perto(q)]; return int(max(c,key=lambda i:SH.gap[i]))
def insp(y,z): 
    m=ins[(abs(ins[:,2]-z)<.25)]; q=m[np.argmin(abs(m[:,1]-y))]; return A(q[0]+.14,q[1],q[2])
def voltas(pts,F,r,sig=.14,**k):
    L=[]
    for a,b in zip(pts[:-1],pts[1:]): L.append(volrota(a,b,F,r,**k)[0][(1 if L else 0):])
    return alisa(np.concatenate(L),sig)
P=voltas([m1.P[-1],insp(-.6,1.9),insp(.6,1.2),insp(1.3,.2)],LIVRE,.1); m2s=novo('acm2',P,m1,.115,.08)
P=voltas([m1.P[-1],insp(-1.0,.9),insp(-.4,-.5),insp(.6,-1.5)],LIVRE,.1); m2i=novo('acm2',P,m1,.115,.085)
# ---- superfície: principais por pontos de passagem
def sulp(nome,eixo,f,face=None,pmax=.5):
    v=np.where((lab==SUL.index(nome)+1)&(prof<pmax))[0]; s=W[v]@np.asarray(eixo,float); q=np.quantile(s,f); m=v[abs(s-q)<.25]; return SH.perto(np.median(W[m],0))
def reg(dk,o=(0,0,0)): 
    p=Pc[Dk==dk]; c=p.mean(0)+o; return SH.perto(p[np.argmin(np.linalg.norm(p-c,axis=1))]) 
OCUP=np.zeros(SH.n)
def ocupa(S_,P,R=.35): 
    for i in S_.kd.query_ball_point(P[::4],R): OCUP[i]=2.5
def superf(id,ids,S_,F,r0,r1,pai,comeco=None,fim_off=.35,lado=1):
    """segue os vértices ids na superfície S_; comeco: linha (volume) que chega até ids[0]"""
    R=[]
    for a,b in zip(ids[:-1],ids[1:]):
        d,p=S_.rotas(np.array([a]),np.zeros(1)); R+=S_.volta(p,b)[(1 if R else 0):]
    P=alisa(S_.V[R],.13); off=.35*r0; P=encosta(P,F,off,it=10,sig=.09,ini=0)
    if comeco is not None: P=alisa(np.concatenate([comeco[:-1],P]),.08)
    b=novo(id,P,pai,r0,r1,lado); ocupa(S_,P); return b
def lat(id,z,ids,r0=.06,pai=None):
    e=emerge(z); pts=np.concatenate([m2s.P[5:],m2i.P[5:]]) if pai is None else pai.P; F=LIVRE; c,k=volrota(pts,SH.V[e],F,.05,puxa=.6)
    if pai is None: pai,k=(m2s,k+5) if k<len(m2s.P)-5 else (m2i,k-(len(m2s.P)-5)+5)
    return superf(id,[e]+ids,SH,sHF,r0,.025,pai,c)
Y,Zm=(0,1,0),(0,0,-1)
lat('a_fbl',3.1,[reg('parsorbitalis'),reg('lateralorbitofrontal',(.6,0,.6))],.055)
lat('a_prefront',2.7,[sulp('s_froninf',Zm,.45),reg('rostralmiddlefrontal',(0,.5,0))],.06)
lat('a_cent',1.7,[sulp('s_precentral',Y,.35),sulp('s_precentral',Y,.75)],.06)
lat('a_cent',.6,[sulp('s_central',Y,.3),sulp('s_central',Y,.6),sulp('s_central',Y,.85)],.065)
lat('a_par',-.8,[sulp('s_poscentral',Y,.35),sulp('s_poscentral',Y,.8)],.06)
lat('a_par',-2.3,[reg('supramarginal',(0,.3,-.3)),sulp('s_intrapar',Zm,.45)],.06)
lat('a_ang',-3.3,[reg('inferiorparietal',(0,-.3,0)),reg('lateraloccipital',(.5,.5,.4))],.065)
lat('a_tempant',2.2,[sulp('s_tempsup',Zm,.14),reg('middletemporal',(0,-.3,2.4))],.05,m1 if False else m2i)
lat('a_tempmed',.3,[sulp('s_tempsup',Zm,.4),sulp('s_tempinf',Zm,.45)],.055,m2i)
lat('a_temppost',-2.0,[sulp('s_tempsup',Zm,.68),sulp('s_tempinf',Zm,.8)],.06,m2i)
# ---- cerebral anterior
AC1=A(.17,-.98,1.98); P=alisa(volrota(ACI,AC1,LIVRE,.11,puxa=.8,xmin=.1)[0],.13); a1=novo('aca1',fora(P,.1),AC[-1],.105,.1)
novo('acomA',ream([A(-.17,-.98,1.98),A(0,-.98,2.0),A(.17,-.98,1.98)],.05),None,.07,.07,0)
med=lambda y,z:SH.perto(A(.05,y,z))
cc=Pc[Dk=='corpuscallosum_corte']; zz=cc[:,2]; print('cc',cc.min(0).round(2),cc.max(0).round(2))
def arco(ang,f):  # em volta do corpo caloso
    c=A(0,1.0,.6); a=np.radians(ang); u=A(0,np.sin(a),np.cos(a)); t=(cc-c)@u; q=cc[(abs((cc-c)@A(0,np.cos(a),-np.sin(a)))<.2)]; e=((q-c)@u).max() if len(q) else 2; p=c+u*(e+f); return SH.perto(A(.05,p[1],p[2]))
g0=med(-.35,2.55); c0,_=volrota(a1.P[-1],SH.V[g0],LIVRE,.08,puxa=1.,xmin=.06)
peri=superf('pericalosa',[g0]+[arco(t,.14) for t in(-22,15,50,80,105,130)],SH,sHF,.095,.04,a1,c0)
def filho(id,ids,pai,r0,frac=(0,1),S_=SH,F=None,r1=.025,lam=.55):
    """ramo que nasce do pai (por fora, na superfície) e segue os pontos"""
    n=len(pai.P); i0,i1=int(frac[0]*n),max(int(frac[1]*n),int(frac[0]*n)+1); ki=np.arange(i0,min(i1,n)); vs=np.array([S_.perto(p) for p in pai.P[ki]]); d,p=S_.rotas(vs,lam*(pai.S[ki]-pai.S[ki[0]])); R=S_.volta(p,ids[0]); k=ki[np.where(vs==R[0])[0][0]]
    for a,b in zip(ids[:-1],ids[1:]): d,p=S_.rotas(np.array([a]),np.zeros(1)); R+=S_.volta(p,b)[1:]
    Q=np.vstack([pai.P[k],S_.V[R[1:]]]) if len(R)>1 else None; P=encosta(alisa(Q,.13),sHF if F is None else F,.35*r0,it=10,sig=.09,ini=4); b=novo(id,P,pai,r0,r1,pai.lado if pai.lado else 1,ip=k); ocupa(S_,P); return b
cal=filho('calmarg',[sulp('s_cingulo',Zm,.3),sulp('s_cingulo',Zm,.55),sulp('s_cingulo',Zm,.85),reg('paracentral',(0,.3,0))],peri,.065,(.08,.35))
filho('a_fbm',[reg('medialorbitofrontal',(0,0,.8))],peri,.05,(.0,.12)); filho('a_polfront',[reg('frontalpole')],peri,.055,(.05,.25))
filho('a_frontmed',[reg('superiorfrontal_medial',(0,.4,1.6))],cal,.05,(.05,.4)); filho('a_frontmed',[reg('superiorfrontal_medial',(0,1.2,-1.2))],cal,.05,(.3,.8))
# ---- cerebral posterior
BT=basil.P[-1]; P1f=A(.85,-1.28,.02); P=alisa(np.vstack([ream([BT,A(.3,-1.33,-.18),A(.6,-1.28,-.06),P1f],.05)]),.1); p1=novo('acp1',fora(P,.11),basil,.115,.11)
cs=sulp('s_calcarino',Zm,.12,pmax=.9); P=voltas([p1.P[-1],A(1.95,-1.0,-.75),A(2.05,-.85,-1.8),SH.V[cs]],LIVRE,.1,puxa=1.2,xmin=.2,sig=.16); p2=novo('acp',fora(P,.07),p1,.11,.085)
so=lambda id,ids,r0:superf(id,[cs]+ids,SH,sHF,r0,.03,p2)
calc=so('a_calc',[sulp('s_calcarino',Zm,.5),sulp('s_calcarino',Zm,.9)],.06); paroc=so('a_parocc',[sulp('s_parocc',Y,.35),sulp('s_parocc',Y,.85)],.06)
filho('a_dorsalcc',[arco(165,.12),arco(140,.12)],p2,.04,(.75,1.))
filho('a_tempinf',[sulp('s_colateral',Zm,.25),sulp('s_occtemp',Zm,.3)],p2,.055,(.25,.5)); filho('a_tempinf',[sulp('s_colateral',Zm,.6),sulp('s_occtemp',Zm,.75)],p2,.055,(.4,.75))
P=alisa(volrota(AC[-1].P[len(AC[-1].P)//3],p1.P[-1],LIVRE,.06,puxa=.3)[0],.2); novo('pcom',fora(P,.06),AC[-1],.06,.055)
# ---- cerebelares (superfície do tronco com o cerebelo)
def cb(id,y0,pts,r0,pai):
    i=int(np.argmin(abs(pai.P[:,1]-y0))); ids=[ST.perto(A(*p)) for p in pts]; s=ST.perto(pai.P[i]+A(.12,0,-.05)); return superf(id,[s]+ids,ST,sTF,r0,.025,pai,np.array([pai.P[i],pai.P[i]+A(.12,0,0),ST.V[s]]))
topo=lambda x,z:(x,max([p[1] for p in ST.V[(abs(ST.V[:,0]-x)<.15)&(abs(ST.V[:,2]-z)<.15)]]),z); fundo=lambda x,z:(x,min([p[1] for p in ST.V[(abs(ST.V[:,0]-x)<.15)&(abs(ST.V[:,2]-z)<.15)]]),z)
sca=cb('sca',-1.62,[(1.7,-1.75,-1.2),topo(1.9,-3.2),topo(2.6,-5.2)],.07,basil)
filho('sca',[ST.perto(A(*topo(.6,-4.0))),ST.perto(A(*topo(.4,-6.0)))],sca,.05,(.3,.75),ST,sTF)
aica=cb('aica',-3.05,[(1.6,-3.5,-1.2),(3.0,-3.9,-1.9),fundo(4.2,-3.4)],.055,basil)
pica=cb('pica',-5.4,[(1.0,-5.4,-3.1),fundo(1.2,-4.6),fundo(2.4,-5.9)],.065,vert)
filho('pica',[ST.perto(A(*fundo(.7,-6.4)))],pica,.045,(.4,.85),ST,sTF)
lb=cb('a_labir',-3.2,[(1.7,-3.3,-1.3)],.028,basil)
for y in(-2.1,-2.55,-2.9): cb('a_pont',y,[(1.3,y-.1,-.75)],.03,basil)
# ---- ramos finos até a periferia: alvos espalhados por cada território
rng=np.random.default_rng(7)
def espalha(S_,F,mask,esp,arts,r1,lam=.4,idmap=None):
    cand=np.where(mask)[0]; rng.shuffle(cand); V=S_.V
    vs=[];c0=[];dono=[]
    def topo_(b):
        while b.pai is not None and b.pai.id==b.id: b=b.pai
        return b.base
    def poe(b):
        rel=b.base-topo_(b)
        for k in range(0,len(b.P),2):
            if abs(amostra(F,b.P[k:k+1])[0])<.15: vs.append(S_.perto(b.P[k])); c0.append(rel+b.S[k]); dono.append((b,k))
    for b in arts: poe(b)
    al=[]; kk=cKDTree(V[vs]); d0=kk.query(V[cand])[0]; 
    for j in cand[d0>esp*.55]:
        if all(np.linalg.norm(V[j]-V[a])>esp for a in al): al.append(j)
    al.sort(key=lambda j:kk.query(V[j])[0]); c=0
    for j in al:
        v=np.array(vs); c1=np.array(c0); u,ix=np.unique(v,return_index=True); d,p=S_.rotas(v[ix],lam*c1[ix]-lam*c1.min(),evita=None); R=S_.volta(p,j); k=ix[np.where(u==R[0])[0][0]]; b,kp=dono[k]
        if len(R)<5: continue
        P=encosta(alisa(np.vstack([b.P[kp],V[R[1:]]]),.11),F,.012,it=9,sig=.08,ini=4); n=novo(b.id,P,b,.03,r1,b.lado or 1,ip=kp); poe(n); c+=1
    print('  ramos %.0fs'%(time.time()-T0),[b.id for b in arts][:3],len(al),c)
T_ACA='superiorfrontal_medial paracentral precuneus rostralanteriorcingulate caudalanteriorcingulate posteriorcingulate medialorbitofrontal frontalpole'.split()
T_ACP='lateraloccipital cuneus pericalcarine lingual fusiform parahippocampal isthmuscingulate'.split()
FX='superiorfrontal_lateral rostralmiddlefrontal caudalmiddlefrontal precentral postcentral superiorparietal'.split()
fxm=np.isin(dkH,FX)&(SH.V[:,0]<2.0); fora_=np.isin(dkH,['unknown','corpuscallosum_corte','insula','transversetemporal','entorhinal']); aca=np.isin(dkH,T_ACA)|fxm; acp=np.isin(dkH,T_ACP)&~fxm; acm=~aca&~acp&~fora_
ids=lambda *q:[b for b in AR if b.id in q]
espalha(SH,sHF,acm,1.55,ids('a_fbl','a_prefront','a_cent','a_par','a_ang','a_tempant','a_tempmed','a_temppost'),.014)
espalha(SH,sHF,aca,1.6,ids('pericalosa','calmarg','a_fbm','a_polfront','a_frontmed'),.014)
espalha(SH,sHF,acp,1.6,ids('a_calc','a_parocc','a_tempinf'),.014)
cbm=(ST.V[:,2]<-3.0)&(ST.V[:,0]>.15)&(abs(ST.V[:,0])+0>0)
espalha(ST,sTF,cbm&(ST.V[:,1]>-2.6),1.7,ids('sca'),.014); espalha(ST,sTF,cbm&(ST.V[:,1]<-4.2),1.8,ids('pica','aica'),.014)
# ---- centrais e pequenas (posição esquemática, presas ao tronco de origem)
def peq(id,pai,frac,pts,r0,r1=None,lado=1): k=int(frac*(len(pai.P)-1)); novo(id,spline([pai.P[k]]+[A(*p) for p in pts]),pai,r0,r1 or r0*.6,lado,ip=k)
for i in range(5):
    x=1.95+i*.22; peq('lenticulo',m1,.42+.1*i,[(x,-.75,1.45-i*.03),(x+.25,.1,1.2),(x+.4,.95+(i%2)*.2,.9)],.032,.016)
peq('heubner',a1,.9,[(.75,-.85,2.12),(1.45,-.78,2.05),(1.7,-.2,2.1),(1.6,.4,2.3)],.04,.02)
peq('a_oft',AC[2],.9,[(1.12,-2.0,2.5),(1.35,-2.2,3.1),(1.55,-2.35,3.7)],.055,.04)
peq('coroant',AC[-1],.75,[(1.75,-1.3,.7),(2.2,-1.15,-.2),(2.75,-1.05,-.8),(3.2,-1.2,-1.0)],.04,.022)
peq('a_hipof',AC[2],.8,[(.65,-2.05,1.6),(.2,-2.05,1.4)],.022,.015)
for q in((.95,.3,-.25,1.35),(.6,.6,-.2,1.4),(.35,.95,-.15,1.45)): peq('centrais_am',a1,q[0],[((a1.P[int(q[0]*(len(a1.P)-1))][0]+q[1])/2,-.65,1.65),q[1:]],.02,.012)
for q in((.12,1.9,-.2,-1.0),(.22,2.0,-.1,-1.5),(.34,1.75,.05,-2.0)): p=p2.P[int(q[0]*(len(p2.P)-1))]; peq('centrais_pl',p2,q[0],[tuple((p+A(*q[1:]))/2),q[1:]],.02,.012)
peq('talamoperf',p1,.25,[(.28,-.75,-.35),(.5,-.1,-.4),(.65,.35,-.5)],.025,.013); peq('talamoperf',p1,.55,[(.5,-.7,-.5),(.75,-.05,-.8),(1.0,.5,-.9)],.025,.013)
peq('coropost',p2,.4,[(2.25,-.1,-2.3),(1.95,1.1,-2.0),(1.3,1.75,-1.0)],.03,.016)
P=spline([vert.P[int(.12*len(vert.P))],A(.1,-4.9,-2.05),A(0,-5.3,-2.35),A(0,-5.9,-2.95),A(0,-6.5,-3.4)]); P=encosta(P,sT,.04,it=10,ini=3); novo('a_espant',P[P[:,0]>=-.01],vert,.035,.03)
P=voltas([vert.P[int(.42*len(vert.P))],A(1.0,-5.5,-3.5),A(.45,-5.7,-3.95),A(.4,-6.4,-4.4)],sT,.04,sig=.1); P=encosta(P,sT,.035,it=14,ini=3,so_fora=True); novo('a_espost',P,vert,.03,.025)
# ---- veias cerebrais superficiais (raiz no seio, pontas na periferia)
def vmalha(i): return np.concatenate([malha(e)[0] for e in J if e['id']==i and e['s']!=-1])
SSS=vmalha('sss'); STR=vmalha('stransv'); STR=STR[STR[:,0]>0]
def seio(M,q,r): m=M[np.argsort(np.linalg.norm(M-np.asarray(q),axis=1))[:14]]; return m.mean(0)
SV=Sup(C['vH'],C['fH'],sH,.5)
def veia(id,raiz,ids,r0,r1=.02,pai=None):
    R=[]
    for a,b in zip(ids[:-1],ids[1:]): d,p=SV.rotas(np.array([a]),np.zeros(1)); R+=SV.volta(p,b)[(1 if R else 0):]
    P=encosta(alisa(SV.V[R],.16),sHF,.6*r0,it=10,sig=.1,ini=0)
    if raiz is not None: P=alisa(np.concatenate([np.atleast_2d(raiz)[:-1] if len(np.atleast_2d(raiz))>2 else np.atleast_2d(raiz),P]),.12)
    b=novo(id,P,pai,r0,r1); return b
cav=A(1.1,-2.2,1.75); e0=emerge(3.4); c0,_=volrota(cav,SV.V[e0],LIVRE,.07,puxa=.4); silv=veia('silv',c0,[e0,emerge(1.8),emerge(.2),emerge(-1.4),emerge(-3.0)],.075,.04)
def noseio(y,z): q=seio(SSS,(0.2,9,z) if False else (0,max(SSS[abs(SSS[:,2]-z)<.3][:,1]),z),.2); return q
def lateral(y,z): m=np.where((abs(SV.V[:,1]-y)<.25)&(abs(SV.V[:,2]-z)<.25))[0]; return int(m[np.argmax(SV.V[m,0])])
def alto(z,x=.45): m=np.where((abs(SV.V[:,0]-x)<.12)&(abs(SV.V[:,2]-z)<.2))[0]; return int(m[np.argmax(SV.V[m,1])])
for z0,y0 in((6.0,2.2),(4.6,3.2),(3.2,3.6),(1.6,3.9),(.2,3.6),(-3.0,3.8),(-4.6,3.4),(-6.2,2.2)):
    veia('vsup',noseio(0,z0+.35),[alto(z0+.2),lateral(y0,z0)],.055)
tro=veia('trolard',noseio(0,-1.2),[alto(-1.3),reg('postcentral',(0,1.5,-.4)),reg('postcentral',(.3,-1.0,0)),emerge(-.6)],.07,.05)
q=seio(STR,(4.9,-.9,-5.2),.2); m=np.where(abs(SV.V[:,2]-q[2])<1.2)[0]; b0=int(m[np.argmin(np.linalg.norm(SV.V[m]-q,axis=1))]); print('transverso',q.round(2),SV.V[b0].round(2)); lab_=veia('labbe',q,[b0,reg('inferiortemporal',(0,.4,-2.2)),reg('middletemporal',(0,.3,-1.0)),emerge(-1.6)],.065,.05)
q2=seio(STR,(4.2,-.9,-5.8),.2); m=np.where(abs(SV.V[:,2]-q2[2])<1.6)[0]; b1=int(m[np.argmin(np.linalg.norm(SV.V[m]-(q2+A(-.4,0,.6)),axis=1))]); veia('vinf',q2,[b1,reg('fusiform',(.3,0,-.6)),reg('fusiform',(.2,0,1.6))],.05)
e1=reg('temporalpole',(-.5,0,-.4)); c1,_=volrota(A(1.5,-2.35,1.4),SV.V[e1],LIVRE,.05,puxa=.4); veia('vinf',c1,[e1,reg('inferiortemporal',(-.3,-.3,2.6))],.045)
lt=SV.V[:,0]>1.3
espalha(SV,sHF,(acm|fxm)&lt&(SV.V[:,1]>1.2),2.3,ids('vsup','trolard'),.016); espalha(SV,sHF,(acm|acp)&lt&(SV.V[:,1]<.8),2.4,ids('labbe','vinf','silv'),.016)
FIXV={'silv','trolard','labbe'}
# ---------- calibres: lei de Murray nos corticais (r³ do tronco = soma dos r³ dos ramos), limitado pelo calibre do pai
for b in AR:
    if b.r1 is None: b.r1=b.r0*.6
FIX={'basilar','vertebral','aci_cerv','aci_petr','aci_cav','aci_cer','acm','acm2','aca1','acomA','acp1','acp','pcom','lenticulo','heubner','a_oft','coroant','a_hipof','centrais_am','centrais_pl','talamoperf','coropost','a_espant','a_espost','a_labir','a_pont'}
def calibre(b):
    if not hasattr(b,'_r'): b._r=_calibre(b)
    return b._r
def _calibre(b):
    n=len(b.P); u=b.S/b.S[-1]
    if b.id in FIX or (b.id in FIXV and b.r0>.035): return b.r0+(b.r1-b.r0)*u
    e=2.6; q=np.full(n,.019**e); cf=[(f.ip,calibre(f)[min(6,len(f.P)-1)]**e) for f in b.filhos]; q=q+np.array([sum(c for j,c in cf if j>i) for i in range(n)]); r=nd.gaussian_filter1d(q**(1/e),3,mode='nearest'); r*=1-.35*np.clip((u-.75)/.25,0,1); return np.minimum(r,b.r0*1.15) if b.r0>.035 else np.minimum(r,.042)
for b in AR: b.R=calibre(b)
for b in AR:
    if b.pai is not None: b.R=np.minimum(b.R,np.maximum(b.pai.R[b.ip]*.95,.012)); k=min(len(b.R),8); b.R[:k]*=1+.45*np.linspace(1,0,k)**2; b.R=np.minimum(b.R,max(b.pai.R[b.ip],.012))
# ---------- conferência
tot=0
for i in sorted(set(b.id for b in AR)):
    L=[b for b in AR if b.id==i]; P=np.concatenate([b.P for b in L]); R=np.concatenate([b.R for b in L]); s=amostra(LIVRE,P); tot+=sum(b.S[-1] for b in L)
    print(f'{i:12s} n{len(L):3d} compr {sum(b.S[-1] for b in L):6.1f} raio {R.max():.3f}-{R.min():.3f} mais fundo {s.min():+.2f} dentro {np.mean(s<-.05)*100:4.0f}%  longe {np.mean(s>.35)*100:3.0f}%')
print('comprimento total',tot)
# ---------- saída: simplifica e grava em décimos de milímetro
def simplifica(P,R):
    h=np.clip(R*1.6,.07,.16); s=cumul(P); L=[0]; 
    for i in range(1,len(P)):
        if s[i]-s[L[-1]]>=h[i]: L.append(i)
    if s[-1]-s[L[-1]]<h[-1]*.4 and len(L)>1: L[-1]=len(P)-1
    elif L[-1]!=len(P)-1: L.append(len(P)-1)
    return L
out={}
for b in AR:
    L=simplifica(b.P,b.R); out.setdefault(b.id+('|0' if b.lado==0 else '|1'),[]).append([int(round(v)) for k in L for v in (*(b.P[k]*200),b.R[k]*2000)])
js.dump(out,open(D+'/arterias.json','w'),separators=(',',':')); print(sum(len(q)//4 for v in out.values() for q in v),'pontos',len(open(D+'/arterias.json').read())//1024,'KB')

t=open(D+'/arterias.json').read()
open(str(Path(__file__).parents[2])+'/src/js/01-arterias-dados.js','w',encoding='utf-8',newline='\n').write('/* Artérias do Mímir: linhas centrais e calibres, calculados sobre as superfícies deste cérebro por scripts/process/arterias_mimir.py.\n   "id|1" = lado esquerdo (o direito é espelho), "id|0" = mediana; cada ramo é uma lista x, y, z (1/200 cm) e raio (1/2000 cm). */\nconst ART_MIMIR = '+t+';\n')
