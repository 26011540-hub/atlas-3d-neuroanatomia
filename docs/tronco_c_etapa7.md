# Parte C, tronco e bolachas: Etapa 7, revisão (21/11/2026)

Roteiro: `docs/prompt_parte_c_tronco_bolachas.md`. Capturas: `capturas/tronco-c-etapa7/`.

## 1. Fontes e créditos

- **Verificação:** `node scripts/gerar_creditos.mjs` confere que todo arquivo de `models/` tem entrada no
  `data/sources.yaml`, com fonte existente e crédito. Resultado: 29 fontes, 26 assets, 514 arquivos conferidos, sem
  erro.
- **Assets que a Parte C acrescentou:**

  | Asset | Conteúdo | Fonte | Licença |
  | --- | --- | --- | --- |
  | `bolachas_tronco_rm`, pilha | 133 cortes da RM com os rótulos do MASSP | Lüsebrink 2021 + MASSP 2.0 | CC0 e CC BY 4.0 |
  | `bolachas_tronco_aan` | Núcleos do AAN nos cortes da pilha | Harvard AAN v2.0 | CC0 |
  | `bolachas_tronco_bigbrain` | Fundo histológico (133 cortes) | BigBrain 2015 | CC BY-NC-SA 4.0, herdada |

- **Autoria própria:** faces, espessura, molde ventricular, paleta, rótulos, síndromes, seguir a via, teste, editor
  e esquema são código do Mímir (asset `faces_dos_cortes` e `esquemas_mimir`).
- **Contornos do Mímir:** ainda não estão no repositório. Ficam no navegador e no JSON exportado pelo editor, até
  você revisar.
- **Referências novas no manifesto (`tipo: referencia`):**

  | Referência | Uso |
  | --- | --- |
  | Coulombe 2021 | Consulta para revisar os contornos |
  | Agostinelli 2023 | Consulta de posição |
  | Brainstem Navigator | Só consulta particular; proibido no atlas |
  | NextBrain | Só consulta, sem derivar contornos |

- **`docs/fontes_e_licencas.md`:** gerado de novo pelo `scripts/relatorio_fontes.mjs`. O script passou a mostrar o uso
  de cada referência, e é por aí que fica registrado que o Brainstem Navigator não está no atlas. O BigBrain saiu de
  "fontes previstas" e entrou nas restrições NC e SA.
- **Créditos a conferir:**
  - BigBrain: a licença foi conferida no `License.txt`; os autores e o DOI do artigo estão de memória.
  - Coulombe 2021: título completo e autores.
  - Agostinelli 2023: autores e DOI.
  - Allen HRA 3D e territórios JHU, que já estavam pendentes.

## 2. Textos da Parte C baseados nos livros (para revisar o conteúdo)

Todos os textos são do Mímir, escritos com palavras próprias, e nenhum trecho foi copiado.

| Texto | Onde aparece | Referência citada | Conferência |
| --- | --- | --- | --- |
| Colunas funcionais dos núcleos dos nervos cranianos (6 colunas e a legenda) | Legenda do corte e ficha ("Coluna funcional") | Machado, *Neuroanatomia Funcional*, 4ª ed., cap. 17 | Pelo resumo do guia de estudo; páginas do Machado não conferidas (PDF do Machado não está na pasta) |
| Síndrome de Weber: lesão, vaso e déficits | Cartão da síndrome | Machado, cap. 19 | Idem |
| Síndrome de Benedikt | Cartão da síndrome | Machado, cap. 19 | Idem |
| Síndrome de Millard-Gubler | Cartão da síndrome | Machado, cap. 19 | Idem |
| Síndrome de Wallenberg (inclui a via simpática descendente, sem malha) | Cartão da síndrome | Machado, cap. 19 | Idem |
| Cores por sistema e formação reticular pontilhada | Corte do modelo | Duus, figs. 4.52 e 4.53 (só referência de estilo) | Nenhuma figura copiada |
| Nomes em latim e inglês | Ficha | Tabela `NOMES` do atlas (FIPAT 2017) | Já existia antes da Parte C |
| Níveis e gabarito de cada corte | Painel do corte | Unicamp (nomes por figura) e Machado | Já existia; istmo e bulbo médio com "posição no modelo a conferir" |
| Descrições dos fundos e das predefinições de janela | Legenda abaixo do corte | Fontes de dados (Lüsebrink, MASSP, BigBrain, AAN) | Texto técnico próprio |

Pendente: pôr a página do Machado em cada síndrome e em cada coluna quando o PDF estiver disponível, e conferir no
Duus as divergências (por exemplo, o vaso da síndrome de Benedikt).

## 3. Capturas dos 10 níveis nos 3 fundos

`capturas/tronco-c-etapa7/`, um arquivo para cada dois níveis, com RM T1, Histologia (BigBrain) e Esquema lado a lado.

## 4. Correção encontrada na revisão

- **Paradas sem corte fixo:** istmo e bulbo médio (Etapa 2) não têm corte fixo da RM. Abertas fora da navegação
  contínua, o app procurava `pilha_bm.webp`, que não existe, e ficava com a RM da parada anterior. Agora usam o corte
  da pilha na altura da parada. Pela interface normal só se chega a elas pela régua, que já usava a pilha.

## 5. O que fica em aberto da Parte C

- **Interpolação 3D dos contornos (Etapa 5, item 3):** espera a sua revisão dos contornos, nível por nível.
- **Paradas do mesencéfalo:** o colículo superior do modelo não corta rubro, III nem pedúnculo cerebral. Vale
  reposicionar.
- **Síndromes:** falta um botão para trocar o lado da lesão.
- **Esquema:** suavizar os contornos do MASSP, que aparecem em degraus, e mostrar só os contornos revisados e os do
  AAN.
- **Depois do tronco:** a mesma reforma nas 12 bolachas coronais, como você escolheu ("tronco e depois coronais").
- **Commit:** nada foi commitado ainda.
