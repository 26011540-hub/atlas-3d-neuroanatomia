# Medula espinal, etapa 2: lesões (11/12/2026)

No modo Medula, abaixo das vias, "Simular uma lesão". Código em `src/js/14-hz5-medula5-lesoes.js`.

## Como funciona
Cada síndrome (`MED_LES`) diz só quais partes da medula atinge, se é de um lado ou dos dois e em que níveis. O déficit não é escrito à mão: `medDeficit` calcula, para cada segmento e lado, o que se perde.

| Parte atingida | O que se perde | Onde |
|---|---|---|
| Funículo posterior | posição, vibração, tato discriminativo | mesmo lado, abaixo |
| Corticospinal lateral | força (espástica) | mesmo lado, abaixo |
| Espinotalâmicos | dor e temperatura | lado oposto, um ou dois dermátomos abaixo |
| Comissura branca | dor e temperatura | dois lados, só nos segmentos |
| Coluna posterior | dor e temperatura | mesmo lado, só nos segmentos |
| Coluna anterior | força (flácida) | mesmo lado, só nos segmentos |
| Raízes | todas as sensibilidades ou força | mesmo lado, só nos segmentos |

O nível muda pela régua ou pelas setas, e o lado, pelo painel; o corpo, os reflexos e o Babinski se atualizam.

## Síndromes (13)
Hemissecção, siringomielia (cavidade pequena e grande), artéria espinal anterior, artérias espinais posteriores, tabes dorsal, degeneração combinada subaguda, ataxia de Friedreich, poliomielite, esclerose lateral amiotrófica, transecção completa, epicone, cone medular e cauda equina.

Cada uma mostra: área no corte e no bloco 3D, faixa na régua, três corpos (força, dor e temperatura, posição e vibração) de frente ou de costas, resumo em texto, reflexos e Babinski por lado, bexiga e intestino, por que acontece, causa e fonte.

**Teste de lesões:** mostra os corpos e os reflexos e pede a síndrome entre quatro opções; depois revela a área no corte.

## Fontes
- Machado, 4ª ed.: cap. 4, p. 37; cap. 18, p. 168-169; cap. 19, p. 174-176; dermátomos, figs. 9.10 e 9.11, p. 91-92.
- Duus, 5ª ed.: p. 21 (fig. 2.6, dermátomos); p. 54-64 (figs. 3.8 a 3.23); p. 363.

O corpo, as regiões e as áreas de lesão são desenho próprio.

## Divergência entre as fontes
Na hemissecção, o texto do Duus em português (p. 58-59) diz que a perda da posição e da dor fica "acima" do nível da lesão. Isso contradiz a figura 3.18 do próprio livro e o Machado (p. 175: abaixo da lesão). O atlas usa "abaixo".

## Aproximado
- Quadro típico. No paciente, a lesão costuma ser parcial e os dermátomos se sobrepõem.
- Os limites dos dermátomos variam entre os livros; as faixas são simplificadas.
- Músculos agrupados por região (ombro, braço, antebraço, mão, tronco, quadril, coxa, perna, pé), não músculo por músculo.
- Siringomielia, poliomielite e ELA ocupam uma faixa fixa de segmentos em volta do nível escolhido, por didática.
- Epicone: o Duus diz que a fraqueza pode ser espástica ou flácida conforme o nível; aqui aparece flácida.

## Conferido (navegador embutido)
156 combinações de síndrome, nível, lado e tamanho sem erro nem valor inválido; teste com resposta errada; frente e costas; corte e bloco 3D; 1280 px e celular simulado. Não testado em celular real. Capturas em `capturas/medula-2/`.
