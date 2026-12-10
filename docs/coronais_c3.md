# Bolachas coronais, etapa C3: rótulos em colunas (10/12/2026)

Código: `src/js/14-bolachas.js`, mais uma linha de botões em `src/corpo.html` e os estilos em `src/estilo.css`.
Capturas: `capturas/coronais-c3/`.

## O que mudou

### Nova linha "Rótulos" no painel

- **Nomes** (padrão): os nomes ficam em duas colunas, à esquerda e à direita do corte. Cada nome tem uma linha de
  chamada reta até a estrutura, e as linhas não se cruzam.
- **Números**: os números do gabarito da Unicamp pintados na peça, como antes. A lista numerada continua no painel da
  direita.
- **Nenhum**: o corte limpo.
- **Essencial / Completo**, para "Nomes" e "Números":
  - **Completo**: todo o gabarito da Unicamp daquela face.
  - **Essencial**: tira o que costuma pesar menos na prova: vasos, nervos, pregas da dura, sulcos, fissuras,
    lobos e acidentes miúdos (substância inominada, núcleo basal de Meynert, trígono da habênula, estria terminal
    etc.).
  - No modo "Números", o essencial esconde os outros números, mas a numeração segue a do gabarito.

### Como os nomes se arrumam

- **Lado:** as estruturas bilaterais (caudado, putame, hipocampo…) se alternam entre as duas colunas, para elas
  ficarem equilibradas. A linha de chamada vai para a metade do corte que fica do lado do nome.
- **Altura:** cada nome fica na altura da sua estrutura, empurrado para cima ou para baixo só o necessário para não
  encostar no vizinho.
- **Enquadramento:** ao abrir uma fatia com nomes, a câmera ajusta a distância e a altura para que o corte e as duas
  colunas caibam acima do painel.
  - Ela considera as duas faces da fatia: nos cortes anteriores, a face de trás é maior e aparece em volta da da
    frente.
  - Ela ignora os pedaços afastados que ficaram por serem do gabarito, como o nervo facial no corte 6.
- **Interação:**
  - passar o mouse num nome acende a estrutura na peça;
  - passar o mouse na peça acende o nome;
  - clicar no nome abre a ficha da estrutura.
- **Quando os nomes somem:** no teste e em "Todas separadas", onde os cartões são pequenos demais para nomes.

## Conferido

- Corte 6: 16 nomes no essencial e 20 no completo. A face posterior e as trocas entre nomes, números e nenhum
  funcionam.
- O teste esconde os nomes, e eles voltam ao fim do teste.
- O clique no nome abriu a ficha do giro do cíngulo.
- Tela larga (palco de 946 px) e estreita (570 px): o corte e as colunas cabem nas duas. Na estreita, o corte fica
  pequeno; recolher o painel em "Opções ▸" dá mais espaço.
- Nenhum erro no console.

## Para você decidir

- **Lista do essencial:** é uma proposta minha, para você ajustar. Hoje ela inclui os giros principais, núcleos,
  ventrículos, cápsulas, corpo caloso, fórnix, tálamo, tronco e cerebelo, e deixa de fora os vasos e os nervos
  cranianos. Se quiser os nervos (por exemplo, o II no quiasma) no essencial, mudo.
- **Nomes abreviados:** "N." para núcleo, "G." para giro, "C." para corpo e "segm." para segmento. Os nomes com
  mais de 26 letras terminam em "…", e o nome inteiro aparece ao passar o mouse.
