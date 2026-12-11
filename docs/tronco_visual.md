# Tronco e medula: corte grande, barra fina e nomes legíveis (11/12/2026)

Mesmo tratamento das bolachas, agora nos cortes do tronco e da medula. Código em `src/js/14-hz4-tronco.js` e no último bloco de `src/estilo.css`.

## O que mudou
- O corte ocupa o palco inteiro. A moldura acompanha o contorno da peça. O 3D ao lado só aparece com palco de 1250 px ou mais; abaixo disso, o botão "Ver em 3D" alterna.
- Barra fina embaixo: anterior e próximo, nome do nível, Medula, Ver em 3D, Tronco inteiro, Opções e fechar. No celular há também um controle deslizante.
- "Opções" abre uma gaveta no próprio painel, abaixo do corte, e mostra só os ajustes que têm efeito na vista em uso.
- Nomes em colunas dos dois lados, na cor da estrutura. Se sobrarem menos de 260 px para a peça, entram números, que correspondem à lista colorida do painel.
- A estrutura escolhida acende com contorno amarelo e o resto esmaece.
- Os tratos, que existem no modelo só à esquerda, são espelhados no corte.

## Correções
- Uma parada por onde se passava rápido ficava presa na resolução de rascunho. Agora ela é refeita ao voltar.
- Resolução final de 0,008 (toque: 0,012), com no máximo cinco faces cheias em memória.
- A malha de estudo do cerebelo, que carrega depois, aparecia atrás do tronco isolado. Agora obedece ao modo em uso.

## Conferido (navegador embutido, tamanhos simulados)
1600, 1280 e 1024 px e celular de 375 px; os 10 níveis; medula cervical e torácica; RM, Esquema e editor de contornos; Weber, Benedikt, Millard-Gubler e Wallenberg; seguir uma via; teste por clique; saída para Cortes e Explorar. Sem erros de JavaScript. Não testado em celular real.

Capturas em `capturas/tronco-visual/`.
