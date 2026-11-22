# Parte C, tronco e bolachas: Etapa 3, profundidade e ventrículos vazados (21/11/2026)

Roteiro: `docs/prompt_parte_c_tronco_bolachas.md`. Código: `src/js/14-cortes-tronco4-espessura.js`. Capturas:
`capturas/tronco-c-etapa3/`.

## O que mudou

Os controles novos ficam no painel do corte, abaixo do título.

- **Fatia com espessura**, de 0 (plana) a 6 mm, padrão 3 mm:
  - dois planos de recorte, com a face de cima e a face de baixo calculadas no modelo;
  - as paredes da fatia são a própria superfície do tronco entre os planos;
  - fora da fatia, acima e abaixo, o tronco continua em fantasma translúcido.
- **Aqueduto e IV ventrículo vazados:**
  - **Buraco nas faces:** a cavidade é transparente nas duas faces da fatia.
  - **Molde ventricular em 3D:** por esse buraco se vê o molde do III ventrículo, do aqueduto e do IV ventrículo,
    em azul translúcido, mais escuro no fundo e mais claro na borda (sombreamento de cavidade). Ele continua acima e
    abaixo da fatia. O botão "Molde ventricular" liga e desliga.
  - **Corte 2D:** a cavidade é pintada como túnel, com gradiente da borda (clara) para o centro (escuro), no modelo
    e na RM.
  - **RM:** usa o III e o IV ventrículos do MASSP 2.0. O aqueduto não está no MASSP; na RM ele aparece pelo próprio
    escuro do T1.
- **"Bolacha em 3D":**
  - a câmera olha a fatia inclinada de 10 a 30° (controle "Inclinação"), e aparece o bloco com espessura;
  - as paredes ficam translúcidas, então núcleos, tratos e raízes dos nervos aparecem atravessando a fatia, cortados
    nos dois planos;
  - o molde fica só num trecho de cerca de 1 cm acima e abaixo, como um túnel saindo do buraco;
  - a câmera acompanha a fatia quando se move a régua.
- **Ventrículo que faltava:** no modelo, o IV ventrículo quase não aparecia nos cortes. Medido nas 12 alturas antes
  da correção, a ponte inteira (de f = 5,5 a 20,5) ficava sem ventrículo. A malha do atlas vem em duas metades
  abertas na linha média, e o corte comum não as preenchia. Agora a cavidade sai das duas metades juntas, por
  paridade de projeção, em 1 a 2 ms por face, e aparece em todos os níveis:

  | Estrutura | Área no corte |
  | --- | --- |
  | Aqueduto | 9 a 45 mm² |
  | IV ventrículo | 13 a 157 mm² |

  O clique sobre a cavidade seleciona o IV ventrículo.

## Desempenho (fatia de 3 mm, molde ligado)

| Situação | Etapa 2 (corte plano) | Etapa 3 (fatia) |
| --- | --- | --- |
| Arrastar onde as faces estão preparadas | 60 fps | 60 fps, pior quadro 17 ms |
| Arrastar num trecho sem nada preparado | 55 fps | 47 fps, pior quadro 67 ms (são duas faces por passo) |

## Limites e decisões a confirmar

- **Molde 3D:** sai das malhas do atlas (Brain for Blender), não do MASSP, para casar com o tronco do modelo. O MASSP
  é usado só na RM.
- **Linha média do IV ventrículo:** a costura entre as duas metades da malha foi fechada por fechamento
  morfológico. Em alguns níveis ainda sobra um clareamento fino na linha média da cavidade.
- **Linha pontilhada na ponte:** a linha escura vertical na linha média é dos sulcos que já existiam no modelo
  (sulco basilar e sulco mediano da fossa romboide), não do ventrículo.
- **Modo pilha:** opcional no roteiro (várias bolachas espaçadas). Não fiz nesta etapa.
- **Lüsebrink:** não tem segmentação de ventrículos no que foi baixado (só os T1).
