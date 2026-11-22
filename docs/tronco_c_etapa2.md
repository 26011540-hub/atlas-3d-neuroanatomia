# Parte C, tronco e bolachas: Etapa 2, fluidez (21/11/2026)

Roteiro: `docs/prompt_parte_c_tronco_bolachas.md`. Código: `src/js/14-cortes-tronco3-continuo.js`. Pilha da RM:
`scripts/process/bolachas_tronco_pilha.py` gera `models/bolachas_tronco/pilha/`. Capturas: `capturas/tronco-c-etapa2/`.

## O que mudou

- **Régua contínua**, no painel do corte, do diencéfalo (em cima) à medula (embaixo).
  - Formas de mover o corte:
    - arrastar a régua;
    - rolar o mouse sobre o corte;
    - setas ↑ ↓;
    - PageUp e PageDown, que pulam de parada em parada;
    - arrastar a alça azul do plano no 3D.
  - **10 paradas clássicas** marcadas: colículo superior, colículo inferior, **istmo (novo)**, ponte alta, ponte média,
    ponte baixa (VI–VII), bulbo alto (oliva), **bulbo médio (novo)**, decussação dos lemniscos, decussação das
    pirâmides.
  - Clicar numa parada (na régua ou nos botões do painel) leva até ela com **transição suave** de 0,25 a 0,7 s,
    passando pelos cortes intermediários.
  - Entre duas paradas o título diz onde se está, por exemplo "Entre ponte média e ponte baixa (VI–VII)", e a lista
    usa as estruturas das duas paradas vizinhas.
- **Vista dupla sincronizada:**
  - **À esquerda**, o tronco em 3D, cortado na altura do corte, com a parte de cima em **fantasma translúcido** e o
    **plano marcado** (quadro azul com a alça).
  - **À direita**, a bolacha em 2D.
  - **Sincronia:** mover um move o outro, e a câmera acompanha a altura do corte suavemente.
  - **Janela do 2D fixa:** 6,4 cm em volta do tronco, para a escala não mudar enquanto se percorre o tronco, como numa
    série de cortes.
- **RM em qualquer altura:** pilha de 133 cortes do Lüsebrink a cada 0,25 unidade do eixo, num total de 1,4 MB em
  WebP. O app carrega o corte da altura atual e os 4 vizinhos de cada lado, e descarta respostas atrasadas de cortes
  que já passaram.
- **Faces do modelo:**
  - durante o movimento, são calculadas em resolução reduzida e guardadas (até 56);
  - as vizinhas são preparadas quando o navegador está ocioso;
  - quando o corte para, aparece a reduzida e a cheia entra em seguida, sem travar.
- **Correções encontradas no caminho:**
  - o cerebelo real (Sereno) aparecia no modo "Tronco e medula";
  - ao voltar a explorar, o tronco e o cerebelo ficavam desligados (só córtex e artérias voltavam). Agora voltam as
    camadas da abertura do atlas.

## Medições (este computador, 1400 × 900)

| Situação | Antes | Depois |
| --- | --- | --- |
| Trocar de nível do tronco | quadros de 100 a 633 ms (2 a 10 fps) a cada troca | transição entre paradas a 55-59 fps, pior quadro 33 a 50 ms |
| Arrastar o corte entre níveis (região já preparada) | não existia | 60 fps, pior quadro 17 ms |
| Arrastar 12 unidades seguidas sem nada preparado | não existia | 55 fps, 95% dos quadros até 33 ms, pior 50 ms |
| Arrastar com o fundo RM | não existia | 49 fps, pior quadro 67 ms |
| Girar o modelo | 57 a 60 fps | 60 fps |
| Entrar na vista dupla | (abrir um nível: 0,07 a 0,68 s) | um quadro de 0,27 s na primeira vez (fantasmas e planos); depois, transições |

## Limites e o que fica para as próximas etapas

- **Conteúdo do corte:** continua o mesmo (massa do tronco com núcleos e números). A melhora didática (cores por
  sistema, tratos em faixas, rótulos em colunas, ventrículo vazado) é das Etapas 3 e 4.
- **Novas paradas e pilha da RM** (posições a conferir):
  - o istmo (f = 4,0) e o bulbo médio (f = 26,5) foram postos entre as paradas vizinhas, e as listas de estruturas
    deles são provisórias;
  - a pilha da RM interpola o centro do corte entre os 8 níveis que já existiam, e acima do colículo superior e
    abaixo da decussação das pirâmides ela é extrapolada.
- **Fatia em foco das bolachas coronais** (0,5 s travado a cada troca): fica para a etapa das bolachas coronais, como
  combinado (tronco primeiro).
- **Celular:** em telas estreitas, a vista dupla vira o corte embaixo à direita e a régua mostra só a marcação. Ainda
  não testei num celular de verdade.
