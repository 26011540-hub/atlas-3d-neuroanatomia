# Capa do Mímir como biblioteca de módulos (30/12/2026)

## Intenção
O autor quer uma aba inicial "bem profissional, como os apps e sites de medicina". Hoje a capa é uma prancha
com o símbolo desenhado e linhas de chamada. Isso tem personalidade, mas não parece uma ferramenta de consulta,
e não mostra o que o atlas tem de melhor: o próprio modelo 3D.
Entre três caminhos (biblioteca de módulos, consulta primeiro, prancha com o modelo real), o autor escolheu a
**biblioteca de módulos**.

## Objetivos
- **Barra superior:** marca, campo de busca e links (English, Como citar, Créditos). A busca é o jeito mais rápido de chegar a uma estrutura.
- **Destaque:** uma frase curta, o número real de estruturas, o botão principal e uma imagem grande do encéfalo, tirada do próprio modelo.
- **Módulos:** os cinco (Explorar, Cortes coronais, Tronco, Medula, Cerebelo) em cartões com miniatura real de cada modo, nome e uma linha de descrição.
- **Estudar:** Lições (com o número de roteiros) e Teste rápido logo abaixo, com o aviso de revisão quando houver.
- **Pé:** autoria, DOI, Como citar, Créditos, idioma e a linha de fontes dos modelos, como hoje.
- **Tom:** o da ferramenta profissional do redesenho de 24/12: letras do Mímir, ícones de traço, sem enfeite, sem sombra dura.

## Fora do escopo
- O atlas por dentro (ficha, palco, painel, modos) não muda.
- Não entra conteúdo anatômico novo. Os números da capa (estruturas, lições) são contados dos dados, não escritos à mão.
- Nenhuma marca, foto ou layout de outro aplicativo é copiado: só o princípio (busca no topo, módulos com imagem).

## Fracassos a evitar
- **Miniatura enganosa:** imagem com interface por cima, cortada ou de outro modo que não o do cartão.
- **Capa lenta:** a capa abre na carga. As imagens precisam ser leves (WebP) e não podem atrasar o modelo.
- **Celular quebrado:** texto cortado, cartões apertados ou busca escondida.
- **Quebrar o que existe:** o teste de interface (`[data-porta=…]`), o tour, o modo inglês, "Continuar em…", a revisão, o instalar app ou a citação.

## Restrições
- **Cores e letras:** os tokens de `src/estilo.css` (ardósia, azul-petróleo nos comandos, ferrugem = escolhido), Bricolage Grotesque nos títulos e Source Sans 3 no texto. Os dois temas.
- **Vermelho e azul** continuam só para artéria e veia, fora das imagens do modelo.
- **Imagens:** são vistas do próprio Mímir e por isso seguem as licenças dos modelos. As de córtex e tronco derivam do Brain for Blender (CC BY-SA 3.0); a do cerebelo deriva do Sereno 2020 (permissão do autor, não comercial). Cada imagem entra em `data/sources.yaml` com a sua fonte, e o pé da capa continua citando os dados.
- **Montagem e cache:** a montagem é a de sempre (`scripts/embutir_glb.mjs`). As imagens vão para `LISTA_NUCLEO` de `src/sw.js` (a capa abre offline) e para o arquivo único.
- **O que não pode mudar:** `data-porta` nos cartões e botões, `#inicio`, `cascaIr`, `cascaInicio` e os textos de Lições e Teste usados no tour.

## Caminhos considerados
1. **Biblioteca de módulos (escolhido):** busca no topo, destaque com imagem real e cartões com miniatura. É o mais parecido com app de anatomia e o mais visual.
2. **Consulta primeiro:** busca no centro e lista de áreas. É o mais rápido para quem já sabe o que quer, mas pouco visual. Descartado pelo autor.
3. **Prancha com o modelo real:** o encéfalo no centro com linhas de chamada. É o mais marcante, mas as linhas precisam apontar com exatidão para cada parte. Descartado pelo autor.

## Desenho
### Barra superior
- À esquerda, o símbolo pequeno do Mímir (`MARCA_PARTES`, uns 28 px), o nome "Mímir." e "Atlas 3D de neuroanatomia".
- No centro, um campo com ícone de lupa e o texto "Buscar estrutura, via ou síndrome".
  - Clicar ou começar a digitar fecha a capa e abre a busca que já existe (`cascaBusca(true)`), com o texto digitado.
  - A tecla `/` também abre a busca.
- À direita, English/Português, Como citar e Créditos, em texto.

### Destaque
- **Título:** "O encéfalo em 3D, com fonte em cada peça." (duas linhas, Bricolage).
- **Frase de apoio:** "N estruturas de dados anatômicos abertos, com função, irrigação, correlação clínica e a referência de cada uma.", com N contado de `META`.
- **Botão principal:**
  - "Continuar em …" quando houver um último modo salvo (`mimir-ultimo`), com a linha de respostas no teste, como hoje;
  - senão, "Explorar o encéfalo".
- **Segundo botão:** "Explorar o encéfalo", só quando o principal for "Continuar".
- **Imagem:** à direita, a vista lateral do encéfalo do Explorar, num quadro de cantos arredondados.

### Módulos
- Cinco cartões iguais em linha no computador, cada um com `data-porta`, miniatura, nome e uma linha.
- Os textos são os de `CASCA_PORTAS`, encurtados se não couberem.
- Passar o mouse ou focar um cartão realça só o contorno, em azul-petróleo.

### Estudar
- Dois botões: "Lições", com o número de roteiros contado dos dados, e "Teste rápido", com a frase de hoje.
- O aviso "Você tem N estruturas para revisar" fica logo abaixo, quando houver.
- O instalar app fica ao lado dos dois.

### Pé
- Igual ao de hoje: autoria, DOI, Como citar (com a citação ABNT e o botão Copiar), Créditos e fontes, idioma e a linha de fontes dos modelos.

### Celular (390 px)
- **Barra:** marca e busca, com a busca ocupando a largura toda. Os links do topo descem para o pé.
- **Destaque:** o título, a frase, os botões e a imagem embaixo, menor.
- **Módulos:** dois por linha; o quinto ocupa a linha inteira.
- **Estudar:** botões em coluna.

### Imagens dos módulos
- **Como são geradas:** por um script (`scripts/gerar_capa.mjs`) que abre o atlas no Edge sem janela, entra em cada modo numa vista fixa, esconde toda a interface e captura só o palco. Tamanhos: 640 × 480 para os módulos e 1200 × 800 para o destaque.
- **Formato:** WebP em `icones/capa/`, com mais ou menos 40 KB por miniatura e 120 KB para o destaque. O total fica em torno de 350 KB.
- **Vistas:**

  | Módulo | Vista |
  | --- | --- |
  | Explorar | lateral, cores por região |
  | Cortes | uma bolacha de frente |
  | Tronco | ventral, com os pares cranianos curtos |
  | Medula | um corte cervical |
  | Cerebelo | face dorsal, sem rótulos |

## Pronto quando
- A capa nova bate com o esboço aprovado, nos dois temas, a 1440 px e a 390 px.
- Cada cartão abre o seu modo, a busca da capa abre a busca do atlas e "Continuar" leva ao último modo.
- O teste de interface inteiro passa, com checagens novas para os pontos acima, e a capa abre sem erro offline e no arquivo único.
- Há capturas de antes e depois em `capturas/capa/`.

## Decisões deixadas ao construtor
- Espaçamentos, raio dos cantos e tamanhos exatos dentro da escala de sempre (4, 8, 16, 24, 40, 64).
- Encurtar os textos dos cartões para caberem numa linha, sem mudar o sentido.
- O ângulo e o enquadramento exatos de cada imagem, dentro das vistas da tabela.
- Remover o desenho da prancha e as regras de CSS que só ela usava.
