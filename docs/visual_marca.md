# Visual: tela de início com a marca e tema claro (11/12/2026)

## Tela de início: uma prancha anatômica
- A marca fica no centro, e as quatro portas do modelo são nomes com linha de chamada até a parte que representam:
  - Explorar: os giros;
  - Cortes coronais: a linha de serra da calota;
  - Tronco e medula: o fio da medula;
  - Cerebelo: tracejado, porque fica atrás do crânio (convenção de atlas para estrutura encoberta).
- Passar o mouse ou focar um nome acende a parte e esmaece o resto, como nas bolachas.
- "Continuar em…", Lições e Teste rápido ficam embaixo, como ações.
- Abaixo de 1020 px de largura: marca ao lado do nome e portas em lista.
- A figura é gerada por `scripts/gerar_icone.mjs` (`src/js/14-gz-marca.js`), com as cores por variável CSS: muda com o tema.

## Cores
- **Ferrugem** (`--marca`, `--marca-acao`): marca e ação principal da tela de início.
- **Azul-petróleo:** comandos dentro do app. **Vermelho e azul:** artérias e veias.

## Tema claro
- O palco 3D é escuro nos dois temas; tudo o que fica sobre ele usa agora as cores do palco (`--hud-*`). Antes, a barra
  ficava num cinza turvo, e o seletor do corte do tronco, branco.
- Botões ligados: texto escuro sobre o verde-água (o branco tinha contraste 2,6).
- Varredura automática: no painel lateral e na busca, nenhum texto abaixo de 4,5 de contraste.
- Bolachas, lista por sistema e esquema da altura do corte conferidos no claro.

## Também
- O painel do cerebelo abre recolhido; aberto, tampava o modelo.
- A cor da barra do navegador acompanha o tema.

Capturas em `capturas/visual-marca/`.
