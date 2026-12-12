# Medula espinal, etapa 1: forma, cortes, tratos e vias (11/12/2026)

Modo próprio, aberto pelo botão "Medula" ou pela tela de início. O modo "Tronco e medula" passou a se chamar "Tronco"; os três esquemas antigos da medula saíram, e o botão "Medula" dele abre este modo.

## O que tem
- **Corte:** qualquer um dos 31 segmentos (C1 ao coccígeo), em desenho vetorial, com barra de escala. Camadas: tratos, somatotopia, núcleos, lâminas de Rexed, raízes, envoltórios e vasos, todos os nomes.
- **Bloco em 3D:** o segmento ampliado. A face de cima é o mesmo corte; cada trato e cada núcleo é uma coluna.
- **Medula inteira em 3D:** em tamanho real, presa ao bulbo do atlas. Sulcos, intumescências, cone, filamento terminal, cauda equina, 31 pares de raízes e gânglios; saco dural e corpos vertebrais opcionais.
- **11 vias:** posição e vibração, dor e temperatura, tato leve, dor crônica, as duas espinocerebelares, corticospinal lateral e anterior, rubrospinal, sistema medial e reflexo de estiramento. Cada uma mostra o caminho das fibras no corte e no bloco (entrada, sinapse, cruzamento e trato), os passos do receptor ao destino com o lado de cada um, como testar no exame e o atalho para a via no encéfalo.
- **Teste:** tocar na estrutura pedida no corte.

## Como é feito
| Arquivo | Conteúdo |
|---|---|
| `src/js/14-hz5-medula1-dados.js` | textos, fontes, primeiro e último segmento de cada estrutura (`MED_INFO`), vias (`MED_VIAS`) |
| `src/js/14-hz5-medula2-forma.js` | `medForma(t)`: contornos de qualquer nível, por interpolação entre níveis-chave; comprimentos, vértebras e forames |
| `src/js/14-hz5-medula3-3d.js` | medula inteira e bloco, com os mesmos contornos |
| `src/js/14-hz5-medula4-tela.js` | corte em SVG, régua, barra, painel, vias, teste, entrada e saída do modo |

Os tratos são definidos em coordenadas relativas (ângulo e fração entre a borda da substância cinzenta e a superfície). Por isso acompanham a forma de cada nível sem se sobrepor.

## Fontes
- **Machado, 4ª ed.:** cap. 4 (p. 35-38), cap. 13 (p. 124-131), cap. 18 (p. 168-169), cap. 19 (p. 174-176) e cap. 29 (p. 266-268): nomes, sistematização e clínica.
- **Duus, 5ª ed.:** fig. 2.20 (p. 36): posição e somatotopia dos tratos; cap. 3 (p. 48-64): sistemas motores e síndromes.
- **Prometheus, Cabeça e Neuroanatomia:** p. 266-285: forma da substância cinzenta em cada região, núcleos e níveis dos reflexos.

Os livros foram só consultados. Nenhuma figura foi copiada nem decalcada: os contornos são números próprios, escritos a partir das proporções gerais, e os textos são próprios.

## Aproximado ou a confirmar
- Comprimento de cada segmento, altura das vértebras e tamanho e limites dos tratos: aproximados.
- Limite inferior do rubrospinal (T6), do espinotectal e do espino-olivar (L5): aproximados e marcados no atlas.
- Segmentos do núcleo do frênico (C3 a C5): nível clássico; os livros consultados não dão os segmentos.
- Início do fascículo cuneiforme: desenhado até T6; o Machado diz "torácica alta".
- Nomes em latim das estruturas novas: escritos pela terminologia usual, ainda não conferidos um a um na Terminologia Anatômica.

## Conferido (navegador embutido)
1280, 1024 e 375 px (celular simulado); as 11 vias em seis níveis; os 31 segmentos; busca; teste; entrada e saída para Explorar, Cortes, Tronco e Cerebelo. Sem erros de JavaScript. Não testado em celular real. Capturas em `capturas/medula-1/`.

## Próximas etapas propostas
1. Lesões: hemissecção, siringomielia, artéria espinal anterior, tabes, degeneração combinada, ELA, poliomielite, transecção, cone e cauda, com a área no corte e um corpo mostrando o déficit.
2. Dermátomos, músculos e reflexos por segmento.
3. Lições de medula.
