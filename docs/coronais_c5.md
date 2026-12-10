# Bolachas coronais, etapa C5: revisão (10/12/2026)

Fecha a reforma das 12 bolachas coronais (C1 a C5). Capturas: `capturas/coronais-c5/`, as 23 faces na paleta
"Livro" com os números do gabarito ("Completo").

## Correções encontradas na revisão

- **Modo "Números" quebrado desde a C3:**
  - os números do gabarito não eram desenhados, e trocar de paleta com "Números" ligado dava erro no console;
  - a causa era um comentário no meio de uma linha, que desativava o resto do código;
  - corrigido e conferido nas 23 faces. Na C3 eu tinha testado a troca de modo, mas não vi os números na peça.
- **Presença das estruturas:**
  - a lista "no gabarito, mas fora deste plano" era calculada antes das cavidades da C4;
  - por isso o III ventrículo e o corno temporal (inferior) do ventrículo lateral apareciam como fora do plano
    em várias faces;
  - agora a presença é refeita no fim (`bolPres`).

## Conferência no gabarito da Unicamp

Itens do gabarito presentes em cada face, antes da reforma (versão commitada) e agora:

| Face | Antes | Agora | | Face | Antes | Agora |
| --- | --- | --- | --- | --- | --- | --- |
| 1a | 7/9 | 7/9 | | 6b | 11/23 | 12/23 |
| 1b | 4/5 | 4/5 | | 7a | 19/35 | 20/35 |
| 2a | 6/8 | 6/8 | | 7b | 15/24 | 15/24 |
| 2b | 14/15 | 14/15 | | 8a | 14/28 | 15/28 |
| 3a | 14/15 | 14/15 | | 8b | 11/22 | 12/22 |
| 3b | 15/21 | 17/21 | | 9a | 13/20 | 13/20 |
| 4a | 23/37 | 25/37 | | 9b | 13/20 | 13/20 |
| 4b | 10/20 | 12/20 | | 10a | 16/19 | 16/19 |
| 5a | 21/39 | 23/39 | | 11a | 7/13 | 7/13 |
| 5b | 13/29 | 15/29 | | 12a | 5/13 | 5/13 |
| 6a | 20/39 | 22/39 | | **Total** | **271/454** | **287/454** |

Nenhuma face perdeu estrutura com a limpeza dos pedaços soltos. Os ganhos vêm dos ventrículos (III, corno temporal,
IV) que agora fecham como cavidade.

**O que continua "fora deste plano no modelo" (167 itens), por tipo:**
- **Sulcos e fissuras** (fissura longitudinal, sulco lateral, colateral, temporais, calcarino etc.): não entram no
  corte, que só pinta tecido.
- **Artérias da base** (ACA, ACM, ACP, basilar, vertebral): o plano do modelo passa ao lado delas.
- **Estruturas que o plano do modelo não corta**:
  - cápsula interna, putame, substância negra e pirâmide nos cortes 4b a 7a;
  - colículos, locus ceruleus e véu medular nos cortes 7b a 9a;
  - verme e lóbulos do cerebelo nos cortes 8 a 12.

  Isso já estava anotado no REVISAR: os planos do modelo não têm a espessura nem a inclinação das fatias da Unicamp.
  O tronco do modelo é inclinado para a frente e as fatias o atravessam de viés.
- **Corno temporal:** passou a aparecer nos cortes 3 a 8. Onde a malha é fina, uma parte ainda fica como fresta
  escura junto ao hipocampo.

## Créditos e documentos

- **Créditos:** `gerar_creditos` confere 29 fontes, 26 assets e 514 arquivos, sem erro. Os avisos são os mesmos de
  antes: créditos de Coulombe e Agostinelli a conferir.
- **Fontes novas:** nenhuma. A paleta "Livro", os rótulos, o molde e o esquema da altura são do Mímir, e a reforma
  ficou registrada no asset `faces_dos_cortes` do `data/sources.yaml`. Também regenerei o
  `docs/fontes_e_licencas.md` e o `CREDITS.md`.
- **`REVISAR.md`:** nova seção com as escolhas que dependem de você: lista do essencial, frestas escuras, contorno do
  fórnice, corno temporal e itens fora do plano.
- **`ESTADO.md`:** nova seção com o que cada etapa fez e as funções principais.

## Teste final

- Abrir as bolachas.
- Fatia em foco com nomes.
- Sair e abrir o tronco.

Os três passaram sem erro no console. Nada foi commitado.

## O que fica para depois

- Planos dos cortes 4 a 9 que não pegam cápsula interna, putame, substância negra e colículos: dá para inclinar os
  planos do modelo ou deslocá-los por corte. Isso muda o gabarito de cada face, então é uma decisão sua.
- As decisões das etapas C2 a C4 que ainda esperam você:
  - contorno do fórnice e das cápsulas;
  - lista do essencial;
  - frestas escuras ou fechadas;
  - profundidade do molde.
