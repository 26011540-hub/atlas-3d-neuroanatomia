# Artérias, veias superficiais e sulcos redesenhados (11/12/2026)

## O problema
- O atlas misturava as artérias de uma angio-RM de outra pessoa (TopBrain), que não encaixam neste cérebro, com ramos desenhados à mão. Por isso havia tubos retos sobre a carótida, alças soltas na base e ramos corticais flutuando longe do córtex. As veias superficiais tinham o mesmo defeito.
- Os sulcos eram traços pretos por cima dos giros.
- Havia também um defeito antigo: a regra de visibilidade às vezes devolvia `null` em vez de `false`, e o three.js desenhava a malha mesmo assim. Por isso os traços apareciam com a opção desligada.

## O que mudou
- **Uma árvore arterial só, calculada para este cérebro** (`src/js/01-arterias-dados.js`, gerada por `scripts/process/arterias_mimir.py`):
  - **Base:** os troncos (carótida em quatro partes, vertebrais, basilar e polígono de Willis) ficam por fora do tronco encefálico e do cerebelo.
  - **Cerebral média:** passa pelo límen da ínsula, divide-se em dois troncos sobre a ínsula e sai pelo sulco lateral.
  - **Ramos corticais:** seguem os sulcos (central, pré-central, do cíngulo, calcarino etc.) encostados na superfície fechada do córtex, e se dividem até a periferia de cada território.
  - **Calibre:** segue a lei de Murray, e a cor escurece com o calibre.
  - **Peso:** cerca de 160 mil triângulos em 90 malhas. Antes eram mais de 450 mil em cerca de 300.
- **Veias superficiais** (média superficial, Trolard, Labbé, superiores e inferiores): mesmo método, com raiz no seio de destino.
- **Angio-RM real:** continua no botão "Angio-RM", sozinha, sem se misturar com a árvore do Mímir.
- **Sulcos como superfície** (`src/js/01-sulcos-dados.js`, gerado por `scripts/process/sulcos_superficie.py`):
  - **Cálculo:** pela profundidade de cada vértice do córtex em relação à envoltória do hemisfério, a partir das bordas da parcelação que o sulco separa.
  - **Desenho:** o pedaço da malha é escurecido do lábio para o fundo e é clicável; acende ao ser escolhido e na lição de sulcos.
  - **Vista inflada:** a superfície acompanha o córtex desdobrado.
  - **Fissura longitudinal:** é a faixa da margem medial e só aparece quando é escolhida ou está numa lição.
- **Correções de modo:**
  - a vista inflada liga o córtex;
  - sair de um modo volta ao conjunto de abertura (córtex, artérias, tronco e cerebelo), sem deixar artérias cerebelares soltas.

## Fontes e regras
Trajetos e nomes: Machado, cap. 18. Carótida em quatro partes: Prometheus, p. 246. As formas não foram copiadas de figura: foram calculadas sobre as malhas do próprio atlas. Os ramos finos são ilustrativos (mostram a divisão até a periferia, não o número real de ramos), como já dizia a nota "a confirmar" desses itens.

## Como refazer
1. Abrir o atlas com `#debug` e exportar a cena montada para `data/processed/cena/` (`cena.bin` com posições em coordenadas do mundo e índices de cada malha; `cena.json` com id, grupo, região e lado). Foi feito com um pequeno servidor local que recebe o POST.
2. `python scripts/process/volumes_cena.py`: volumes e superfícies de apoio.
3. `python scripts/process/sulcos_superficie.py`: grava `src/js/01-sulcos-dados.js`.
4. `python scripts/process/arterias_mimir.py`: grava `src/js/01-arterias-dados.js`.
5. `node scripts/embutir_glb.mjs`.

## Conferido (navegador embutido)
- **Vistas:** lateral, medial, superior, inferior, anterior e inflada.
- **Lições:** Willis, vertebrobasilar e sulcos da face lateral.
- **Modos:** Angio-RM, Só o polígono, AVC, territórios, cortes coronais (as artérias aparecem nos cortes certos), cerebelo e tronco.
- **Telas:** celular simulado.

Sem erros de JavaScript. Não testado em celular real. Capturas em `capturas/arterias-sulcos/`.
