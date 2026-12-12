# Desempenho, movimento livre, veias e pares cranianos (12/12/2026)

## Abertura e movimento
- O app mostrava o atlas enquanto carregava e só depois o Início. Agora uma tela de abertura cobre tudo até o Início estar pronto.
- O modelo "girava até parar": a suavização da câmera contava quadros, não tempo, e em aparelho lento levava segundos; além disso, um dedo perdido pelo navegador continuava girando o modelo. As duas causas foram corrigidas.
- **Movimento livre:** girar em qualquer direção, sem limite nem polo (`orbitar`, 12-estado-camera.js). Celular: um dedo gira; dois dedos aproximam, movem e inclinam. Computador: arrastar gira, botão direito ou Shift move, Alt inclina. "Endireitar" aparece quando o modelo está torto; toda vista pronta também endireita.
- **Tela cheia:** botão no alto (computador) ou no celular; tecla F. No iPhone, que não permite tela cheia a sites, o app esconde os próprios controles.

## Desempenho
| | Antes | Depois |
|---|---|---|
| Abrir Cortes (trabalho que trava a tela, no computador) | cerca de 7 s | cerca de 0,5 s |
| Cerebelo no celular | 250 mil triângulos | 98 mil |

- As 12 faces vêm prontas (`models/cortes_coronais.bin`, 434 KB). **Mudou qualquer malha que aparece nos cortes? Regravar:** apagar os dois arquivos, abrir o atlas com `#debug`, entrar em Cortes, esperar as 12 fatias e enviar `bolDbg.bolExportar()` por POST para `/__cortes/cortes_coronais.json` e `.bin` (servidor local).
- Só a fatia em foco é montada; as vizinhas ficam prontas em segundo plano. Malhas fora da fatia não são desenhadas.
- Em movimento, se o aparelho não acompanha, a resolução cai e volta à nitidez cheia ao parar (`qualidade`, 13-selecao-rotulos.js).

## Celular
Uma linha só de vistas no alto; tela cheia, centralizar, modelo, bisturi e vista inflada em botões grandes com nome, embaixo (ou em cima, nos modos com painel).

## Tronco
Sempre no modelo esquemático. Os cortes do tronco mantêm a oliva pregueada e os núcleos novos.

## Veias
Rede única calculada por fora do córtex, do tronco e do cerebelo (`scripts/process/veias_mimir.py` -> `src/js/01-veias-dados.js`): 131 ramos. Conferência do próprio script: seios e veias da superfície cerebral com 0 a 1% da linha dentro das estruturas. Exceções esperadas: as profundas (talamoestriada, corióidea, septal), que correm dentro do cérebro; e as da face superior do cerebelo e inferior do lobo temporal, que ficam entre as duas peças, onde as próprias malhas se sobrepõem até 4 mm. Seio cavernoso em plexo, com a carótida visível. Foice e tentório agora nascem dos próprios seios.

## Pares cranianos
Uma árvore lisa por par, com o trajeto dos nervos reais do Visible Korean e a origem no tronco deste atlas (`scripts/process/nervos_mimir.py` -> `src/js/01-nervos-dados.js`), uma cor por par. Valem nos dois modelos. Raízes em leque do IX, X, XI e XII refeitas. Os nervos reais sem retoque continuam em Avançado.

## A conferir
Posição dos gânglios ciliar, pterigopalatino, ótico e submandibular; trajeto do auriculotemporal e do timpânico (desenhados); veias finas são ilustrativas. Não testado em celular real.
