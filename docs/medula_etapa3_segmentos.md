# Medula espinal, etapa 3: dermátomos, músculos e reflexos (11/12/2026)

Código em `src/js/14-hz5-medula6-segmentos.js`.

## O que tem
- **Vista "Corpo"**, ao lado de Corte, Bloco 3D e Inteira: de frente e de costas, as faixas da pele com nome, tocáveis (tocar numa faixa leva ao segmento), e os músculos do segmento com o ponto onde se bate o martelo. No celular aparecem só as faixas da pele; os músculos ficam no painel.
- **Painel do segmento, "No corpo":** sensibilidade, músculo-chave com a prova, reflexos (onde bater e qual a resposta), hérnia de disco típica (C6, C7, C8, L4, L5 e S1), parte autônoma e a lista dos músculos com nervo e movimento.
- **Teste:** de que segmento é a faixa, tocar no dermátomo pedido, que raiz a fraqueza aponta e que segmentos o reflexo testa. Durante a pergunta, o mapa do palco perde os nomes.

## Dados
`MED_MUS` (49 músculos ou grupos), `MED_IND` (músculos indicadores de 8 raízes), `MED_REF` (8 reflexos), `MED_PELE` (texto de cada dermátomo), `MED_HERNIA`. As faixas da pele são as mesmas do simulador de lesões (`MED_DERM`).

## Fontes
- **Duus, 5ª ed.:** tabela 3.1, p. 79-82 (músculos, nervos e segmentos); p. 69-71, figs. 3.27 e 3.29 (músculos indicadores e síndromes radiculares); fig. 2.13, p. 28 (reflexos); fig. 2.6, p. 21 (dermátomos); p. 222 (reflexo anal).
- **Machado, 4ª ed.:** p. 89 (C1 não tem dermátomo) e figs. 9.10 e 9.11, p. 91-92.
- **Prometheus, Cabeça e Neuroanatomia:** p. 272 (reflexos).
- **Porto, Semiologia Médica, 8ª ed.:** quadro 172.2 (reflexos) e cap. 166 (discos e raízes).

Textos e desenho próprios; os livros foram só consultados.

## Divergências entre os livros
| Reflexo | Duus | Prometheus | Porto | No atlas |
|---|---|---|---|---|
| Tricipital | C6 e C7 | C6 e C7 | C6 a C8 | C6 a C7, com a nota do Porto |
| Patelar | L2 a L4 | L3 e L4 | L2 a L4 | L2 a L4, com a nota do Prometheus |
| Aquileu | L5 a S2 | S1 e S2 | L5 e S1 | L5 a S2, S1 principal |

No simulador de lesões, os reflexos usam os segmentos do Prometheus (L3 e L4; S1 e S2), para o nível da lesão ficar mais nítido.

## Resolvido nesta etapa
Os segmentos do núcleo do frênico (C3 a C5), que estavam "a confirmar", são os da tabela 3.1 do Duus (p. 79).

## Aproximado
- Dermátomos se sobrepõem e variam entre as pessoas e entre os livros; as faixas são simplificadas.
- As regiões dos músculos no corpo são áreas, não o contorno de cada músculo.
- Reflexos cutâneo-abdominais e cremastérico ficaram de fora: os livros consultados os citam sem dar os segmentos.

## Conferido (navegador embutido)
Os 31 segmentos nas 4 vistas, 40 perguntas do teste em sequência, toque no corpo, passagem para vias e lesões, saída do modo, 1280 px, celular simulado e tema claro. Sem erros de JavaScript. Não testado em celular real. Capturas em `capturas/medula-3/`.
