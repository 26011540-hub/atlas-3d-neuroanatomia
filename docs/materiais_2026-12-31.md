# Materiais e sombra das peças (31/12/2026)

## O que mudou
- **Cor fiel à legenda:** a soma das luzes passava de 1 e a cor era cortada (o azul virava ciano, o branco perdia o relevo). O material agora comprime só o excesso, na mesma proporção nos três canais (`02-base.js`, `lights_fragment_end`).
- **Tecido mole:** tom morno discreto na passagem da luz para a sombra.
- **Sombra calculada no Blender** no tronco, nas cápsulas e nos núcleos com relevo (`models/sombra_pecas.*`, aplicada por `src/js/14-i2-sombra-pecas.js`).
- **Interface:** a dica de giro e a legenda não aparecem mais por baixo das barras de Cortes, Tronco e Medula.
- **Capa:** fotos refeitas com o material novo.

## O que não mudou
Formas, posições, nomes, fichas e cores da legenda. Os Cortes não usam a sombra nova nas faces pintadas.

## Como refazer a sombra
Com o servidor na 8765, os comandos estão no início de `scripts/process/oclusao_pecas.py`. Refazer se a malha do tronco ou dos núcleos mudar; até lá, a peça alterada só fica sem a sombra (a busca é por número de vértices e centro da caixa).

## Limites
- Cada peça é calculada sozinha, porque as outras podem ser ocultadas.
- Núcleos lisos (caudado, putame, tálamo), vasos e nervos ficaram de fora: a sombra sobre si mesmos deu quase zero.
- Não testado em celular real.

## Arquivos do Blender que não foram usados
`cerebro.blend` (24/12/2026) é o cérebro em desenho animado da identidade universal, que o Mímir não adota.

## Cerebelo do Sereno e corte mediano do verme
- **O cerebelo do Sereno não mudou** (pedido do autor): mesma malha, mesmas cores e mesma luz. O material dele leva `LUZ_ORIGINAL`, que o deixa fora do acerto de luz.
- **Corte sagital refeito** (`14-cerebelo-sereno4-sagital.js`):
  - O rótulo do SUIT errava na linha média: o cúlmen aparecia dos dois lados do lóbulo central, e faltavam língula e fólium.
  - Agora cada lóbulo é um conjunto de ramos da substância branca do próprio Sereno, entre duas fissuras profundas (`CBSG_RAMOS`).
  - Cada lóbulo tem a sua cor, o nome na lateral com linha de chamada e o número de Larsell (I a X). No celular aparecem só os números.
  - A parte solta abaixo do verme é mostrada como tonsila.
- **Conferido pelo autor em 31/12/2026:** os limites dos lóbulos na face do corte estão certos.
- **Não corrigido:** na superfície 3D do cerebelo, perto da linha média, as cores por lóbulo ainda vêm do SUIT.
