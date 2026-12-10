# Bolachas coronais, etapa C2: paleta de livro e limpeza (02/12/2026)

Código: `src/js/14-bolachas.js`, mais um botão em `src/corpo.html`. Capturas: `capturas/coronais-c2/`.

## O que mudou

### Paleta "Livro" (passa a ser a padrão)

Os botões de cor agora são **Livro | Do atlas | Peça real**; as duas paletas antigas continuam. O estilo segue os
cortes frontais do Prometheus, só como referência de estilo: nenhuma figura foi copiada.

| Estrutura | Cor |
| --- | --- |
| Córtex (substância cinzenta) | bege-rosado |
| Substância branca: centro branco medular, cápsulas, corpo caloso, fórnice | creme |
| Núcleos (caudado, putame, tálamo, amígdala, hipocampo etc.) | bege mais escuro |
| Globo pálido | bege claro |
| Substância negra | escura |
| Núcleo rubro | rosado |
| Cerebelo | cinzenta um pouco mais escura, branca em creme |
| Tronco no plano do corte | bege intermediário |
| Ventrículos | azul-acinzentado |
| Plexo corioide | rosado |
| Destaque forte só em artérias, veias e nervos | vermelho, azul e amarelo |

Contornos:
- **Linha escura e fina:** só onde a cor muda de fato (por exemplo, núcleo e substância branca) e entre núcleos
  vizinhos.
- **Sem linha:** entre giros vizinhos, entre a cinzenta e a branca e dentro da substância branca, como nos livros.
  Clicar continua identificando cada giro e cada feixe.

Em "Fatia em foco", as peças 3D em volta da face também passam para as cores do livro. O cerebelo real aparece por
algumas frestas do corte; ele fica num tom abafado, que lê como profundidade, e volta ao normal ao sair.

**O corte do tronco não mudou:** ele tem a paleta didática própria (Parte C) e continua usando as cores "do atlas".

### Pedaços soltos

- **O que eram:** vasos, nervos e pregas da dura cortados de raspão, que viravam pontos coloridos fora do encéfalo.
- **Como saem:** cada pedaço pequeno que não encosta no corpo do corte (a até 0,6 mm dele) é retirado.
- **Exceção:** as estruturas que o gabarito da Unicamp pede naquela face ficam. Um exemplo é o nervo facial no
  corte 6, que fica afastado embaixo do corte.
- **Quanto sai:** de 50 a 7.600 pixels por plano. Os planos de 4 a 10, que cortam muitos vasos da base, são os que
  mais perdem.

### Desempenho

Trocar de fatia agora leva de 15 a 33 ms (eram 6 a 15 ms na C1). A diferença vem de recolorir as peças 3D na paleta
"Livro"; nas outras paletas continua como na C1.

## Conferido

- Os 12 cortes na paleta "Livro": captura 1 mostra os cortes 1, 3, 4, 5, 7 (face posterior) e 10.
- As três paletas, "Todas separadas" e "Fatia em foco" funcionam.
- Ao sair, as cores do modelo voltam ao normal.
- Nenhum erro no console.

## Limites e decisões para você

- **Frestas sob o tentório (captura 3):** nos cortes 9 a 11, o modelo deixa um espaço vazio entre o lobo occipital,
  o tentório e o cerebelo, que no encéfalo real quase não existe. Por ele se vê o cerebelo 3D. Proposta: tratar
  junto com os ventrículos vazados (C4), deixando a fresta como cavidade com fundo escuro, ou fechá-la.
- **Fórnice e cápsulas:** na paleta "Livro" ficam da mesma cor da substância branca e sem linha, como no Prometheus.
  Se preferir, dá para pôr um contorno fino neles.
- **Vasos da superfície:** ficam os que encostam no córtex, como as artérias nos sulcos. Dá para tirar todos os vasos
  que não estão no gabarito, se você quiser o corte mais limpo.
