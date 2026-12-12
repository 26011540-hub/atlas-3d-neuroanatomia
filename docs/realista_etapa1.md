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
- Continuam desenhados pelo Mímir: núcleos dos nervos cranianos (exceto III, IV e VI), fímbria (a hipófise, o quiasma, a pineal, as comissuras, a lâmina terminal e o bulbo olfatório foram refeitos na etapa 2), plexo corioide e estria terminal. Posição dos gânglios: aproximada.
- Cápsulas e septo pelúcido foram deduzidos do espaço entre as peças vizinhas, não segmentados.
- Os cortes coronais continuam com as formas do gabarito.
- A cápsula extrema tem falhas na borda. Divisão do corpo caloso em partes: por proporção do comprimento.

# Etapa 2 (12/12/2026): base do diencéfalo e nervos I e II

- **Hipófise** em três partes contínuas: haste saindo do túber cinéreo, adeno-hipófise em rim com a parte tuberal na frente da haste, e neuro-hipófise encaixada atrás. Forma modelada pelo Mímir.
- **Quiasma** em X achatado, contínuo com o trato óptico (Allen) e com o nervo óptico (Visible Korean, afinado e levado até o quiasma).
- **Bulbo e trato olfatórios** no trajeto do Allen, apoiados no córtex do Mímir, com as estrias lateral e medial; filamentos olfatórios saindo do bulbo. O arquivo "Olfactory nerve" do Visible Korean é, na forma, o bulbo: deixou de ser usado.
- **Pineal** em pinha, presa às comissuras das habênulas e posterior; **lâmina terminal** como folha fina entre a comissura anterior e o quiasma.
- Correção: ao entrar no Tronco pela segunda vez, os nervos reais sumiam (o corte antigo de 2 cm agia sobre eles).
- No esquemático, as peças que só existem no realista (núcleos do tálamo, trato óptico) aparecem quando são buscadas.

Script: `scripts/process/base_real.py` -> `comprimir.mjs data/processed/base_real.glb 1` -> `models/base_real.glb` (0,1 MB), carregado por `baseCarregar()` (14-g) quando aparece o diencéfalo ou a camada dos nervos.

Ainda desenhados: maioria dos núcleos dos nervos, fímbria, plexo corioide, estria terminal. Proporções da hipófise e da pineal: a conferir no livro.

# Etapa 3 (12/12/2026): núcleos próprios do bulbo e da ponte

- **Oliva:** lâmina pregueada em bolsa, com o hilo para dentro, encaixada na oliva da superfície (antes era um caroço, deslocado para trás). Novos: núcleos olivares acessórios medial e dorsal.
- **Grácil e cuneiforme:** colunas sob os tubérculos, com crista ventral. Novo: cuneiforme acessório.
- **Núcleos pontinos:** ilhas e faixas transversais entre os feixes da base da ponte, no lugar das 34 bolinhas.
- **Posições corrigidas nos dois modelos:** o núcleo ambíguo passava por dentro da oliva e foi para trás dela; no bulbo fechado, o dorsal do vago, o hipoglosso e o solitário descem junto ao canal central, deixando lugar ao grácil; o fascículo longitudinal medial acompanha.

Tudo modelado pelo Mímir (`scripts/process/tronco_interno_real.py` -> `models/tronco_interno_real.glb`): nenhuma fonte aberta que usamos traz essas formas. O script confere que cada peça fica dentro do tronco e desconta os núcleos vizinhos, cujos eixos estão em `data/nucleos_eixos.json` (refazer se `07-nervos.js` mudar). Proporções e nomes dos acessórios: a conferir no Machado, cap. 16.

**Cortes do tronco:** no modelo realista, os cortes usam a oliva pregueada, os acessórios, o grácil, o cuneiforme e os pontinos novos (`tcReal` em `14-bolachas.js`; `tcRefazFaces` em 14-d refaz as faces ao trocar de modelo). Os cortes coronais continuam com as formas do gabarito.

# Etapa 4 (12/12/2026): fímbria, plexos corioides, corpo trapezoide e formação reticular

- **Fímbria:** faixa achatada na margem medial do hipocampo, da cabeça à cauda, que sobe e se torna a perna do fórnice.
- **Plexos corioides:** franjas irregulares na fissura corióidea dos ventrículos laterais, com o glomo no átrio; passam pelo forame interventricular ao teto do III ventrículo; no IV, forma em T com os braços até os recessos laterais. Ventrículos reais translúcidos para o plexo aparecer. Forame interventricular refeito.
- **Corpo trapezoide:** fibras transversais que saem dos núcleos cocleares e se entrelaçam na linha média. Novo: complexo olivar superior.
- **Formação reticular:** malha aberta e translúcida do mesencéfalo ao bulbo. É uma representação da rede, não um contorno real (dito na ficha).

Scripts: `fino_real.py` -> `models/fino_real.glb` (carregado por `baseCarregar()`), e `tronco_interno_real.py`. Tudo modelado pelo Mímir sobre as peças reais vizinhas. Continua simples só a estria terminal (um feixe fino). Nos cortes do tronco, a reticular e o corpo trapezoide seguem com o desenho esquemático, mais legível em 2D.
