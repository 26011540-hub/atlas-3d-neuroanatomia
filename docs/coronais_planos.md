# Bolachas coronais: planos dos cortes 4 a 9 (10/12/2026)

Código: `src/js/14-bolachas.js`. Capturas: `capturas/coronais-planos/`.

## O problema

Nos cortes 4 a 9, o plano reto do modelo não pegava ao mesmo tempo o putame e a cápsula interna, de um lado, e o
núcleo rubro e a substância negra, do outro. A peça da Unicamp mostra todos juntos (corte 6: tálamo, putame, rubro,
substância negra, ponte e bulbo).

**Medida no modelo, em z:**

| Estrutura | Faixa em z |
| --- | --- |
| Putame | −1,00 a 2,67 |
| Cápsula interna | −0,88 a 2,53 |
| Núcleo rubro | −1,77 a −1,23 |
| Substância negra | −1,39 a −1,01 |

Um plano reto passa por um grupo ou pelo outro, nunca pelos dois.

**O que testei:**
- **Só mover os planos, sem inclinar:**
  - os cortes 4 a 6 ganhavam o putame e a cápsula interna;
  - mas perdiam o núcleo rubro e o corpo geniculado lateral, justamente as estruturas que dão nome a esses cortes;
  - não serve.
- **Inclinar os planos:** com o alto do plano mais para a frente que no eixo do modelo, a mesma fatia pega o putame
  em cima e o rubro e a substância negra embaixo, como na peça.
  - Os planos precisam continuar paralelos, senão as fatias se cruzariam. Por isso a inclinação vale para os
    12 cortes.

## A escolha

- **Busca:** testei inclinações de −30 a +10 graus. Em cada uma, cada plano andou até 0,7 cm, com estas regras:
  - os planos ficam na mesma ordem e a pelo menos 2 mm um do outro;
  - cada plano mantém as estruturas que nomeiam o seu corte:
    - rubro e substância negra nos cortes 5 e 6;
    - corpo geniculado lateral no 7;
    - colículos, pineal e aqueduto no 7 e no 8;
    - IV ventrículo e denteado no 8 e no 9.
- **Resultado:** −15 graus foi a inclinação que mais acertou o gabarito sem perder nenhuma dessas estruturas. A −20
  graus o corte 6 perdia o rubro.

**Planos novos:** valores em `BOL_Z`, no referencial inclinado, onde z é medido ao longo da normal:

| Plano (faces) | Antes | Agora |
| --- | --- | --- |
| 0 (1a) | 5,20 | 4,32 |
| 1 (1b/2a) | 3,20 | 2,49 |
| 2 (2b/3a) | 1,72 | 2,06 |
| 3 (3b/4a) | 0,85 | 1,52 |
| 4 (4b/5a) | −1,00 | −0,57 |
| 5 (5b/6a) | −1,45 | −0,90 |
| 6 (6b/7a) | −1,75 | −1,29 |
| 7 (7b/8a) | −2,05 | −1,88 |
| 8 (8b/9a) | −2,40 | −2,62 |
| 9 (9b/10a) | −4,00 | −3,16 |
| 10 (10b/11a) | −5,40 | −4,52 |
| 11 (11b/12a) | −6,80 | −7,17 |

## Resultado

Itens do gabarito presentes nas faces: **287 → 339, de 454**.

| Faces | O que entrou |
| --- | --- |
| 4b, 5a, 5b, 6a | Putame, cápsula interna, claustro, cápsulas externa e extrema, septo, tronco do corpo caloso |
| 6a, 7a | Ponte, bulbo e pirâmide no plano; oliva; pedúnculo cerebelar médio; flóculo |
| 7b, 8a | Colículo superior, IV ventrículo, tonsila do cerebelo |
| 8b, 9a | Nódulo, véu medular superior |
| 11a | Giros temporal superior, paracentral e supramarginal |

**Perdas:**
- o nervo óptico na face 3a;
- o fórnice e o III ventrículo nas faces 3b e 4a.

**O resto do sistema acompanha a inclinação:**
- as faces e os cartões de "Todas separadas" (o grupo das bolachas virou o referencial inclinado);
- o recorte da fatia em foco;
- as cavidades e o molde dos ventrículos;
- os rótulos e o enquadramento da câmera, que olha de frente para o plano inclinado;
- o esquema da altura, que agora desenha os planos inclinados.

A troca de fatia continua entre 13 e 29 ms, e não há erros no console.

## Para você conferir

- **Inclinação:** os −15 graus vêm de um ajuste ao gabarito, não de uma medida da peça. Vale conferir nas fotos da
  Unicamp se as fatias são mesmo inclinadas assim em relação ao modelo, ou se a diferença está na forma do próprio
  modelo.
- **Cortes 1 a 3 e 10 a 12:** mudaram pouco, mas também ficaram inclinados.
