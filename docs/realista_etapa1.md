# Modelo realista, etapa 1 (12/12/2026)

## O que mudou
- Botão **Realista / Esquemático** abaixo de "Painel" (no celular, no alto à direita). Realista é o padrão; a escolha fica guardada no aparelho (`mimir-modelo`). As artérias são sempre as do Mímir. Só aparece em Explorar e Tronco.
- **Corpo caloso** real (rostro, joelho, tronco, esplênio), com as fibras saindo para os lados, encostado nos ventrículos e no caudado.
- **Fim das sobreposições no prosencéfalo:** todas as peças saem de um único volume de rótulos; cada ponto pertence a uma só estrutura.
- **Pares cranianos** reais (Visible Korean), uma cor por par; "Origem (2 cm)" agora corta também os nervos reais; os gânglios ciliar, pterigopalatino, ótico, submandibular e os do IX e X foram apoiados no nervo real.
- **Núcleos dos nervos cranianos** redesenhados nos dois modelos: fusos achatados e irregulares no lugar de tubos com esferas; o do trato solitário converge junto ao óbex; os vestibulares formam uma área larga sob o assoalho.
- **Tronco:** pedúnculos, colículos e braços dos colículos reais; formação reticular translúcida.
- **Vias:** com as fibras reais (HCP1065), as vias desenhadas e as setas só aparecem quando a via é escolhida.

## Como é feito
`prosencefalo_registro.py` (alinhamento não linear, cerca de 5 min) -> `prosencefalo_real.py` (volume e malhas, cerca de 5 min) -> `comprimir.mjs data/processed/prosencefalo_real.glb 0.35` e `comprimir.mjs data/processed/mesencefalo_real.glb 0.5`. No app: `14-h3-modelo.js` (botão; cada arquivo só é baixado quando a camada aparece), `14-g`, `14-d`, `14-e`, `14-f`.

Coincidência (Dice) com as estruturas do cérebro do Mímir, antes e depois do alinhamento: globo pálido 0,13 -> 0,81; putâmen 0,64 -> 0,94; caudado 0,70 -> 0,88; tálamo 0,69 -> 0,85; hipocampo 0,58 -> 0,89; corpo caloso (faixa mediana) 0,70 -> 0,88; ventrículo lateral 0,42 -> 0,70 (o do Allen é bem maior).

## Limites
- Continuam desenhados pelo Mímir: núcleos dos nervos cranianos (exceto III, IV e VI), glândula pineal, hipófise, quiasma, comissura posterior, lâmina terminal, bulbo olfatório, fímbria, plexo corioide e estria terminal. Posição dos gânglios: aproximada.
- Cápsulas e septo pelúcido foram deduzidos do espaço entre as peças vizinhas, não segmentados.
- Os cortes coronais continuam com as formas do gabarito.
- A cápsula extrema tem falhas na borda. Divisão do corpo caloso em partes: por proporção do comprimento.
