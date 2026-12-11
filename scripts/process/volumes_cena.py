"""Volumes e campos de distância do córtex, tronco e cerebelo do atlas (apoio de sulcos_superficie.py e arterias_mimir.py).

Entrada: geometria do atlas montado, exportada do navegador para data/processed/cena/ (cena.bin e cena.json; ver docs/arterias_sulcos.md).
Uso: python scripts/process/volumes_cena.py
"""
import json, numpy as np, os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','data','processed','cena')
J=json.load(open(D+'/cena.json',encoding='utf-8')); B=open(D+'/cena.bin','rb').read()
def malha(e):
    P=np.frombuffer(B,np.float32,e['nv']*3,e['o']).reshape(-1,3); I=np.frombuffer(B,np.uint32,e['ni'],e['o']+e['nv']*12).reshape(-1,3); return P.astype(float),I.astype(int)
# volumes: hemisfério esquerdo fechado, tronco+cerebelo
from scipy import ndimage as nd
G=0.06; O=np.array([-7.5,-10.0,-10.0]); N=np.array([250,300,320])   # x,y,z
def colunas(P,I,ax):
    """preenche por paridade ao longo do eixo ax"""
    u,v=[a for a in range(3) if a!=ax]; out=np.zeros(tuple(N),bool)
    nu,nv,na=N[u],N[v],N[ax]; Q=(P-O)/G; T=Q[I]; cr=[]
    a,b,c=T[:,0],T[:,1],T[:,2]; ar=(b[:,u]-a[:,u])*(c[:,v]-a[:,v])-(b[:,v]-a[:,v])*(c[:,u]-a[:,u]); ok=np.abs(ar)>1e-12
    T=T[ok]; ar=ar[ok]; e=1e-4
    lo=np.ceil(T[:,:,[u,v]].min(1)-e-.5).astype(int); hi=np.floor(T[:,:,[u,v]].max(1)-.5-e).astype(int)
    U=[];V=[];A=[]
    for t in range(len(T)):
        if hi[t,0]<lo[t,0] or hi[t,1]<lo[t,1]: continue
        ii,jj=np.meshgrid(np.arange(lo[t,0],hi[t,0]+1),np.arange(lo[t,1],hi[t,1]+1),indexing='ij'); ii=ii.ravel();jj=jj.ravel(); pu=ii+.5+e;pv=jj+.5+e
        a,b,c=T[t]; w0=((b[u]-pu)*(c[v]-pv)-(b[v]-pv)*(c[u]-pu))/ar[t]; w1=((c[u]-pu)*(a[v]-pv)-(c[v]-pv)*(a[u]-pu))/ar[t]; w2=1-w0-w1
        m=(w0>=0)&(w1>=0)&(w2>=0)
        if m.any(): U.append(ii[m]);V.append(jj[m]);A.append((w0*a[ax]+w1*b[ax]+w2*c[ax])[m])
    U=np.concatenate(U);V=np.concatenate(V);A=np.concatenate(A)
    d=np.zeros((nu,nv,na+1),np.int32); k=np.clip(np.ceil(A-.5).astype(int),0,na); s=(U>=0)&(U<nu)&(V>=0)&(V<nv); np.add.at(d,(U[s],V[s],k[s]),1)
    f=(np.cumsum(d,2)[:,:,:na]%2).astype(bool); return np.moveaxis(f,2,ax)
def enche(P,I): 
    s=sum(colunas(P,I,a).astype(int) for a in range(3)); return s>=2
def solda(P,I,t=1e-3):
    _,u,inv=np.unique(np.round(P/t).astype(np.int64),axis=0,return_index=True,return_inverse=True); return P[u],inv.ravel()[I],inv.ravel()
def junta(es):
    Ps=[];Is=[];n=0
    for e in es: P,I=malha(e); Ps.append(P);Is.append(I+n);n+=len(P)
    return np.concatenate(Ps),np.concatenate(Is)
def amostra(F,P,ordem=1): return nd.map_coordinates(F,((P-O)/G-.5).T,order=ordem,mode='nearest')
def sdf(b): return (nd.distance_transform_edt(~b)-nd.distance_transform_edt(b)).astype(np.float32)*G   # + fora

if __name__ == '__main__':
    cx=[e for e in J if e['g']=='cortex' and not e['su'] and e['s']==1 and e['vis']]
    H=nd.binary_fill_holes(enche(*junta(cx)))
    nt=next(e['nv'] for e in J if e['id']=='mesenc'); tr=[e for e in J if e['g']=='stem' and e['nv']==nt]   # todas as peças da malha do tronco: a base da ponte e cada acidente são peças separadas
    v=nd.binary_fill_holes(enche(*junta(tr))); print('tronco',v.sum()*G**3); T=v.copy()
    for e in [e for e in J if (e['id']=='cb_sereno' and e['niv']=='estudo') or e['id'] in('medula','pedunc','pcm')]:
        try: v=nd.binary_fill_holes(enche(*malha(e)))
        except ValueError: continue
        T|=v; print(e['id'],e['s'],v.sum()*G**3)
    np.savez_compressed(D+'/vol.npz',H=H,T=T)

    # campos e superfícies de apoio
    from skimage.measure import marching_cubes
    Z=np.load(D+'/vol.npz'); H=Z['H']; T=Z['T']
    T=nd.binary_closing(np.pad(T,6),iterations=2)[6:-6,6:-6,6:-6]
    def fecha(B,r):
        p=int(r/G)+3; q=np.pad(B,p); E=nd.distance_transform_edt(~q)*G<r; R=nd.distance_transform_edt(E)*G>r; R|=q; return R[p:-p,p:-p,p:-p]
    HF=fecha(H,.30); TF=fecha(T,.25)
    sH,sT,sHF,sTF=[nd.gaussian_filter(sdf(b),.8) for b in(H,T,HF,TF)]
    def sup(s):
        v,f,_,_=marching_cubes(s,0.0); v=(v+.5)*G+O
        # maior componente
        from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
        n=len(v); e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); _,l=cc(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),False); k=np.bincount(l).argmax(); m=l==k; id_=np.cumsum(m)-1; return v[m],id_[f[m[f[:,0]]]]
    vH,fH=sup(sHF); vT,fT=sup(sTF); print(len(vH),len(vT))
    np.savez(D+'/campos.npz',sH=sH,sT=sT,sHF=sHF,sTF=sTF,vH=vH,fH=fH,vT=vT,fT=fT)

