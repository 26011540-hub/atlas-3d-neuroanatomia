# Parte C, tronco e bolachas: Etapa 1, diagnóstico e plano (21/11/2026)

Roteiro: `PROMPT_MIMIR_C_tronco_bolachas.md` (do autor). Capturas do estado atual: `capturas/tronco-c-etapa1/`.

## 0. Anexos recebidos e organizados

Fora do git: `docs/inspiracao/` e `docs/referencias/` entraram no `.gitignore`. Os `*.pdf` já estavam fora.

**Livros e textos (`docs/referencias/`):**

| Arquivo | Obra |
| --- | --- |
| `Diagnóstico_Topográfico_de_NeurologiaDUUS_5ªEd_...pdf` | Baehr M, Frotscher M. *Duus: Diagnóstico Topográfico em Neurologia*, 5ª ed. (PDF digitalizado, sem texto pesquisável) |
| `Neuroanatomia Funcional II  Guia de Estudo_...pdf` | *Neuroanatomia Funcional II: Guia de Estudo* (caps. 17 a 30), guia em texto corrido baseado no Machado, *Neuroanatomia Funcional*. Não é um livro publicado; confirmar a autoria (é o seu guia?). |

O Machado e o Prometheus que o atlas já usa continuam na raiz do projeto, também fora do git.

**Imagens de inspiração (`docs/inspiracao/`, 18 arquivos):**

| Nº | Fonte | Conteúdo |
| --- | --- | --- |
| 01 a 12 | Prometheus, Cabeça e Neuroanatomia, p. 292-303 | Série de cortes frontais do encéfalo, I a XII, com esquemas do plano de corte |
| 13 | Prometheus, p. 215 | Diencéfalo em três cortes frontais, rótulos em caixas por região |
| 14 | Duus, fig. 9.20 | Localização funcional no córtex (Kleist) |
| 15 | Duus, fig. 9.14 | Campos citoarquiteturais de Brodmann |
| 16 | Duus, p. 252, figs. 8.5 a 8.8 | Cortes coronais pelos núcleos da base (esquema limpo) |
| 17 | Duus, p. 157, fig. 4.53 | Cortes transversais da ponte e do mesencéfalo em quatro níveis |
| 18 | Duus, p. 155, fig. 4.52 | Cortes transversais do bulbo em quatro níveis |

Não recebi Duvernoy, Paxinos nem outros livros. As figuras 14 e 15 (córtex) não tratam de tronco: vou usá-las só
se você quiser levar o estilo para o córtex depois.

## 1. Como está hoje

### Dois módulos diferentes

1. **"Tronco e medula"** (botão na barra), com os cortes transversais do tronco:
   - **Níveis fixos (8):** mesencéfalo no colículo superior, mesencéfalo no colículo inferior, ponte superior,
     ponte média, ponte inferior (colículo facial), bulbo aberto (oliva), bulbo fechado (decussação dos lemniscos),
     decussação das pirâmides.
   - **Medula:** 3 esquemas desenhados (cervical, torácica, lombar).
   - **Fundo "Modelo":** a face é calculada cortando as malhas 3D do atlas (`bolSecao`), num plano perpendicular ao
     eixo do tronco. O que aparece é só o que tem malha:
     - o tronco liso numa cor só;
     - núcleos de nervos cranianos como pequenas esferas;
     - alguns tratos;
     - o IV ventrículo em cinza.
   - **Fundo "RM real":** T1 de 250 µm do Lüsebrink (CC0), com os contornos do MASSP 2.0 (CC BY). No tronco, o MASSP
     só tem núcleo rubro, substância negra, colículos, substância cinzenta periaquedutal, área tegmentar ventral,
     pedunculopontino, rafe e IV ventrículo. Na ponte e no bulbo quase nada aparece além do IV ventrículo
     (captura 3).
   - Já existem a lista de estruturas, o teste por corte e o link para a peça da Unicamp.
2. **"Bolachas"**, com os 12 cortes coronais do encéfalo inteiro (gabarito da Unicamp), calculados nas malhas do
   atlas. Têm os modos "Todas separadas" e "Fatia em foco", números, cores "do atlas" ou "peça real" e teste.

**Faltam dois dos dez níveis do roteiro:** o **istmo** e o **bulbo médio**. Hoje há 8.

### Desempenho medido (este computador, navegador do app, 1400 × 900)

| Medida | Hoje |
| --- | --- |
| Carga do atlas | 4,4 s (o tronco gasta cerca de 1,1 s ao montar) |
| Girar o modelo (Explorar, Tronco e medula, Bolachas) | 57 a 60 quadros por segundo, 95% dos quadros em até 17 ms |
| Abrir "Tronco e medula" | 0,09 s |
| Primeiro clique em cada nível do tronco | 0,07 a 0,18 s (o primeiro, colículo superior, 0,68 s); depois fica em cache: 0,02 s |
| Abrir "Bolachas" | 0,76 s travado; as faces ficam prontas em cerca de 4,5 s, aos poucos |
| **Trocar a fatia em "Fatia em foco"** | **0,42 a 0,55 s travado a cada troca** |

**Onde trava ou confunde:**

1. **Fatia em foco:** cada passo do controle trava meio segundo, então arrastar dá solavancos. É o pior ponto de
   fluidez.
2. **Navegação só por botões:** os níveis do tronco são botões, sem transição. Não dá para percorrer o tronco
   continuamente.
3. **Corte do tronco pouco didático:**
   - massa marrom de uma cor só, com pontos coloridos e números;
   - sem lemnisco medial, pirâmides, pedúnculos nem tratos em faixas, que na fig. 4.53 do Duus fazem o corte ser
     legível;
   - o ventrículo é uma mancha cinza, sem profundidade.
4. **A RM no tronco tem pouco contorno:** o MASSP cobre o mesencéfalo, mas quase nada da ponte e do bulbo.
5. **Cortes chapados:** em nenhum dos dois módulos se vê que a fatia tem espessura, nem o ventrículo continuando
   acima e abaixo.
6. **Bolachas coronais:**
   - pedaços soltos das malhas cortadas (pontos coloridos "flutuando" fora do encéfalo, captura 1);
   - cores fortes demais para um corte;
   - rótulos só por número.
7. **Painel por cima do corte:** em tela pequena, o painel cobre o corte.

## 2. O que vale adotar das imagens de inspiração (só como estilo)

- **Paleta (Prometheus):**
  - substância cinzenta em bege-rosado;
  - substância branca em creme mais claro;
  - núcleos em tom mais escuro do mesmo bege;
  - cerebelo um pouco mais escuro, com a árvore da vida clara.
  - Cores fortes só no que se quer destacar: nervos em amarelo, sistema ventricular em azul-acinzentado nos
    esquemas.
- **Código funcional (Duus 4.52/4.53):**
  - núcleos motores em vermelho-salmão pontilhado e núcleos sensitivos em azul pontilhado;
  - tratos descendentes (piramidal, corticonuclear) em laranja-avermelhado;
  - ascendentes em azul;
  - formação reticular pontilhada e fascículo longitudinal medial listrado;
  - o resto em contorno sobre fundo branco. É exatamente o "esquema limpo" do roteiro.
- **Contorno:** linha fina e escura (marrom ou preta), espessura constante, sem preenchimento forte. Esquema limpo
  (Duus 8.5-8.8): cinzenta cinza-claro, branca branca, ventrículos cinza-escuro.
- **Rótulos:**
  - em colunas à esquerda e à direita do corte, alinhados, com linhas de chamada finas e retas;
  - nomes curtos;
  - no Prometheus p. 215, agrupados em caixas por região (Diencéfalo, Telencéfalo, Mesencéfalo).
- **Profundidade:**
  - o Prometheus sugere relevo com sombreamento suave na superfície do corte;
  - mostra o lugar do corte num esquema pequeno ao lado (cérebro inteiro com a linha vermelha do plano, no canto
    de cada página) e o sistema ventricular em 3D com a linha do plano (p. 294, 302).
  - Daí vem o "mini-ícone de orientação" e a ideia do molde ventricular atravessando a fatia.
- **Ventrículo no corte:** cavidade vazia (fundo aparecendo), às vezes com o plexo corioide desenhado dentro. Não é
  mancha cinza.

## 3. Plano proposto para as etapas seguintes

### Etapa 2: fluidez

- **Controle deslizante contínuo** do diencéfalo à decussação das pirâmides, com as 10 paradas do roteiro
  marcadas (acrescentar istmo e bulbo médio):
  - no fundo "Modelo", a face é calculada em segundo plano e guardada a cada 0,5 mm;
  - ao arrastar, aparece a mais próxima já pronta, e a exata entra quando o dedo para;
  - no fundo "RM", gerar a pilha contínua de cortes do Lüsebrink (a cada 0,5 mm, WebP) e carregar os vizinhos
    antes.
- **Vista dupla sincronizada:** à esquerda o tronco 3D com um plano translúcido na altura do corte; à direita a
  bolacha 2D. Arrastar um move o outro, com a câmera suave.
- **Fatia em foco das bolachas coronais:** tirar o recálculo de cada troca (meta abaixo de 30 ms), sem travar.
- **Meta:** 60 quadros por segundo ao arrastar, com a medição de antes (tabela acima) e de depois.

### Etapa 3: profundidade e ventrículos vazados

- **Fatia com espessura** de 2 a 4 mm (ajustável): dois planos de recorte com a face preenchida, a mesma técnica
  do corte horizontal do cerebelo.
- **Aqueduto e IV ventrículo vazados:** a fatia ganha um buraco onde está o ventrículo, e por ele se vê o molde
  ventricular 3D continuando acima e abaixo:
  - azul translúcido, com gradiente de profundidade;
  - fontes: os ventrículos do MASSP (III e IV) e as malhas do atlas (aqueduto, IV).
- **"Bolacha em 3D":** a fatia inclinada de 10 a 30° para mostrar o bloco, com núcleos e tratos atravessando a fatia.
- **Opcional:** a pilha de bolachas espaçadas, como cortes seriados.

### Etapa 4: didática

- **Cores por sistema:**
  - código fixo das 6 colunas funcionais dos núcleos dos nervos cranianos em todo o atlas;
  - vias ascendentes em tons frios, descendentes em tons quentes, fascículo longitudinal medial com cor própria;
  - tudo conferido no Machado e no Duus, com citação.
- **Camadas e rótulos:**
  - camadas liga/desliga;
  - rótulos em colunas com linhas de chamada, que não se sobrepõem, nos níveis "essencial" e "completo";
  - passar o mouse realça; o clique abre a ficha com nome (latim, português, inglês), função, correlação clínica
    e os outros níveis onde a estrutura aparece.
- **Síndromes:** Weber, Benedikt, Millard-Gubler e Wallenberg, com as estruturas lesadas acesas juntas.
- **Modos:** "seguir a via" (a via acende em todos os níveis, com a decussação marcada) e estudo/quiz (aproveita o
  teste que já existe).
- **Orientação:** mini-ícone sempre visível com ventral/dorsal, direita/esquerda e a altura do corte.

### Etapa 5: contornos próprios dos núcleos e tratos (camada "Mímir, autoria própria")

- **Licenças primeiro:** conferir e registrar a licença de cada atlas (Harvard AAN v2.0 no Dryad, Coulombe 2021,
  Agostinelli 2023, NextBrain).
- **Brainstem Navigator:** só consulta, nada dele entra no atlas.
- **Contornos:** propostos em SVG sobre o T1 nível por nível, com `fonte_de_referencia`, `nível`, `confiança` e
  `revisado_por_gustavo: false`, para você aprovar.
- **Editor simples:** arrastar pontos, salvar SVG, importar desenho escaneado.
- **3D:** interpolação dos contornos aprovados em volumes, marcados como "reconstrução esquemática Mímir".

### Etapa 6: fundos e qualidade visual

- **Fundos:**
  - T1 Lüsebrink, que já existe;
  - aspecto histológico BigBrain, que exige baixar o volume (vou pedir antes, com tamanho e licença CC BY-NC-SA);
  - esquema limpo estilo Duus.
- **Janela da RM:** predefinições "realçar substância branca" e "realçar núcleos".

### Etapa 7: revisão

Créditos e `sources.yaml` completos, lista dos textos escritos a partir dos livros e capturas de cada nível nos três
fundos.

## 4. Preciso que você decida antes da Etapa 2

1. **Alcance de "bolachas":** o roteiro fala dos cortes transversais do tronco, mas as imagens de inspiração são,
   na maioria, a série de cortes frontais do encéfalo inteiro (Prometheus, p. 292-303), que corresponde às 12
   bolachas coronais da Unicamp. Proposta:
   - Etapas 2 a 4 primeiro no tronco, como pede o roteiro;
   - a mesma paleta, os rótulos em colunas, a fluidez da "Fatia em foco" e os ventrículos vazados também nas 12
     bolachas coronais, numa etapa à parte.
2. **Ventrículos do "Lüsebrink (fs)":** não existem no que foi baixado (só os T1). Para o molde ventricular uso os
   ventrículos do MASSP 2.0 (laterais, III e IV) e as malhas do atlas (aqueduto, que o MASSP não tem, e IV). Tudo
   bem?
3. **Prompt na raiz:** `PROMPT_MIMIR_C_tronco_bolachas.md` não está no `.gitignore`. Movo para `docs/`, como o
   anterior (que virou `docs/prompt_reestruturacao.md`)?
