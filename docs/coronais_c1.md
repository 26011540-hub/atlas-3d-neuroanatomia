# Bolachas coronais, etapa C1: fluidez da "Fatia em foco" (02/12/2026)

É a reforma das 12 bolachas coronais que ficou para depois do tronco, como combinado na Parte C ("tronco e depois
coronais"). Código: `src/js/14-bolachas.js`. Capturas: `capturas/coronais-c1/`.

## O que mudou

- **Medição:** trocar de fatia em "Fatia em foco" travava a página.

  | | Antes | Agora |
  | --- | --- | --- |
  | Trocar de fatia | 380 a 800 ms | 6 a 15 ms |
  | Faces repintadas por troca | 22 a 24 | 0 |

- **Causa:** cada troca repintava as 24 faces das 12 bolachas, embora nada nelas mudasse. Havia também um erro por
  trás disso:
  - o plano de cada corte é a face anterior (a) de um corte e a face posterior (b) do anterior;
  - as duas faces dividiam uma só tela de desenho, cada uma com a sua lista numerada do gabarito;
  - a última pintada ganhava, e o verso de um cartão podia mostrar os números da face vizinha.
- **Correção:**
  - cada face passou a ter a sua própria tela de desenho (`bolPint`);
  - a face só é repintada quando muda a paleta, os números, a seleção ou a pergunta do teste (`bolPintarC`).
- **Fatia em foco:** as peças da fatia anterior agora são liberadas da memória a cada troca (antes se acumulavam).
- **Conferido:**
  - seleção pela lista: repinta só as 2 faces do corte aberto;
  - face b, paleta "Peça real", números liga e desliga, teste e "Todas separadas" funcionam;
  - nenhum erro no console;
  - o corte do tronco não mudou: ele usa outra tela.

## Próximas etapas propostas para as coronais (uma por vez, com aprovação)

- **C2, paleta e limpeza:**
  - paleta de livro, no estilo do Prometheus: cinzenta em bege-rosado, branca em creme, núcleos num bege mais
    escuro, cerebelo com a árvore da vida clara;
  - cores fortes só para o que se quer destacar (vasos, nervos, ventrículo);
  - tirar os pedaços soltos que aparecem fora do encéfalo: pontos de vasos e nervos cortados de raspão.
- **C3, rótulos:**
  - nomes em colunas dos dois lados do corte, com linhas de chamada que não se cruzam (como no tronco);
  - nível "essencial" e "completo";
  - mantém a opção dos números do gabarito da Unicamp.
- **C4, ventrículos vazados:**
  - ventrículos laterais, III ventrículo e aqueduto como cavidade de verdade na fatia;
  - pela cavidade se vê o molde ventricular 3D continuando, em azul translúcido, como no tronco;
  - um mini-esquema mostra a posição do corte no encéfalo.
- **C5, revisão:** capturas das 12 bolachas, das faces a e b, e conferência no gabarito da Unicamp.
