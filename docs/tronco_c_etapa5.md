# Parte C, tronco e bolachas: Etapa 5, contornos próprios dos núcleos e tratos (21/11/2026)

Roteiro: `docs/prompt_parte_c_tronco_bolachas.md`. Código: `src/js/14-cortes-tronco6-contornos.js`. Capturas:
`capturas/tronco-c-etapa5/`.

## 1. Licenças dos atlas abertos (pesquisa de 21/11/2026)

| Referência | O que achei | Uso no Mímir |
| --- | --- | --- |
| Harvard Ascending Arousal Network Atlas v2.0 (Edlow et al., Dryad, doi 10.5061/dryad.zw3r228d2) | A página do Dryad não repete a licença; o Dryad publica os dados sob CC0. Pede citar o artigo de Edlow et al. | Licença CC0 1.0 confirmada no README e na API. Baixado à mão (3 arquivos, 29 MB) e já usado nas propostas (seção 2). |
| Coulombe et al. 2021, Front. Neuroanat. 15:627656 | CC BY 4.0 | Referência principal para redesenhar os contornos (45 pranchas Nissl e Luxol). |
| Agostinelli et al. 2023, J Neurosci 43(2):221-239 | Artigo CC BY 4.0; não achei repositório público dos volumes | Referência de posição sobre RM. |
| NextBrain (Casamitjana et al., Nature 2025) | Artigo CC BY-NC-ND 4.0; a licença do repositório de dados (doi 10.5522/04/24243835) não aparece | Só consulta, até conferir a licença dos dados. |
| Brainstem Navigator (Bianciardi, NITRC) | Licença proíbe distribuir os arquivos ou derivados | Só consulta particular. Nada dele está no atlas. |

Fontes: [Dryad AAN v2.0](https://datadryad.org/dataset/doi:10.5061/dryad.zw3r228d2),
[Coulombe 2021](https://www.frontiersin.org/articles/10.3389/fnana.2021.627656/full),
[Agostinelli 2023 (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9838717/),
[NextBrain (UCL Discovery)](https://discovery.ucl.ac.uk/id/eprint/10216719).

## 2. O que entrou

O botão **"Editor de contornos"** fica no painel do corte do tronco e abre sobre a RM (pilha do Lüsebrink, nas 10
paradas). Os contornos formam a camada "Mímir, autoria própria".

### Proposta inicial, automática, por nível

- O corte do próprio modelo naquela parada é levado à fatia da RM:
  - **alinhamento:** pela linha média e pela face ventral do tronco, que o app acha na própria RM (onde o T1 cai para
    o tom do líquor);
  - **escala:** a do registro (1 cm do modelo = 83 pixels de 0,125 mm).
- Entram as estruturas que o MASSP não contorna:
  - núcleos dos nervos cranianos, núcleo olivar inferior, grácil, cuneiforme, locus ceruleus;
  - lemnisco medial, corticospinal, corticonuclear, espinotalâmico, via auditiva, fascículo longitudinal medial;
  - pirâmide, pedúnculos cerebelares.
- Cada contorno guarda `fonte_de_referencia`, `nivel`, `confianca` ("baixa" na proposta) e
  `revisado_por_gustavo: false`.
- Contornos por nível:

  | Nível | Contornos |
  | --- | --- |
  | Colículo superior | 0 (ver o limite abaixo) |
  | Colículo inferior | 18 |
  | Istmo | 13 |
  | Ponte alta | 14 |
  | Ponte média | 18 |
  | Ponte baixa | 18 |
  | Bulbo alto | 25 |
  | Bulbo médio | 23 |
  | Decussação dos lemniscos | 25 |
  | Decussação das pirâmides | 4 |

### Núcleos do Harvard AAN v2.0 (acrescentados em 21/11/2026)

- **Arquivos:** os 3 do Dryad (volume único, tabela de cores, README) ficam em `data/raw/aan_v2/`, fora do git. O
  site recusa download automático, então eles foram baixados à mão.
- **Amostragem:** `scripts/process/aan_pilha.py` amostra cada núcleo nos mesmos planos da pilha da RM, que já está em
  MNI. Saem 78 cortes, de f = −1 a 18,25, salvos como `f_*_aan.png` e `aan.json` (287 kB).
- **Núcleos:** rafe dorsal e mediana, cinzenta periaquedutal, área tegmentar ventral, locus ceruleus, tegmentar
  laterodorsal, formação reticular do mesencéfalo, parabraquial, reticular oral da ponte e pedunculopontino.
- **No editor:** entram como proposta de confiança média, com a fonte e o lado. Onde o AAN tem o locus ceruleus, ele
  substitui a proposta do modelo, que ainda não tinha sido editada. Contornos por parada:

  | Parada | Contornos | Do AAN |
  | --- | --- | --- |
  | Colículo superior | 4 | 4 (antes não havia nenhum) |
  | Colículo inferior | 26 | 8 |
  | Ponte alta | 28 | 14 |
  | Ponte média | 32 | 16 |

  O istmo também recebe núcleos. Do bulbo para baixo o AAN não tem dados.
- **Diferença entre moldes:** o AAN usa o MNI152 do FSL e a pilha usa o MNI2009b; eles diferem em cerca de 1 a 2 mm.
  Na ponte média, o locus ceruleus fica 2 a 3 mm ventral ao assoalho do IV ventrículo: vale arrastar no editor.
- **Parabraquial:** sai em vários pedaços finos, de 4 por lado. Dá para juntar ou apagar no editor.
- **Captura:** `capturas/tronco-c-etapa5/3-aan-v2-sobre-rm.png`.

### Edição

- **Na RM:**
  - escolher um contorno e arrastar os pontos;
  - duplo clique na borda insere um ponto; clique direito apaga um ponto;
  - "Novo contorno": escolher a estrutura, clicar os pontos na RM e fechar com Enter;
  - Delete apaga o contorno.
- **Atributos:** confiança (alta, média, baixa) e a caixa "Revisado por Gustavo". Contorno tracejado = ainda não
  revisado. Qualquer edição à mão fica registrada na fonte do contorno.
- **Salvar e abrir:**
  - "Salvar JSON" baixa todos os níveis (`contornos_tronco.json`);
  - "Salvar SVG do nível" baixa só o nível atual;
  - "Abrir JSON" carrega um arquivo salvo;
  - o trabalho também fica guardado no navegador.
- **Desenho à mão:**
  - "Imagem para decalcar" põe uma foto ou digitalização por cima da RM, com opacidade ajustável;
  - Shift + arrastar move a imagem; Shift + roda muda o tamanho;
  - "Vetorizar imagem" transforma as manchas escuras do desenho em contornos, que depois recebem a estrutura certa.

## 3. Limites e próximos passos

- **Revisão:** a proposta é o esquema do modelo, não a RM. As posições dos núcleos podem estar alguns milímetros
  fora e precisam da sua revisão, nível por nível. Recomendo conferir em Coulombe 2021 (pranchas CC BY) e usar o
  editor.
- **Colículo superior:** nenhuma proposta, porque no modelo essa parada fica acima do tegmento (o mesmo problema da
  Etapa 4). Na RM, o mesencéfalo já tem os contornos do MASSP (rubro, negra, colículos, cinzenta periaquedutal).
- **Interpolação 3D (item 3 do roteiro):** fica para depois da sua aprovação dos contornos, como pede o roteiro. Os
  volumes sairão só dos contornos com `revisado_por_gustavo: true`, marcados como "reconstrução esquemática Mímir".
- **Contornos no repositório:** ainda não estão. Quando você aprovar um nível, salve o JSON e eu o ponho em `data/`
  e no `sources.yaml`.
