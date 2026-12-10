# Interface e aplicativo: diagnóstico e plano (10/12/2026)

Pedido: otimizar o app inteiro, deixar a interface mais fácil de entender e mais didática, transformar o Mímir num
aplicativo e torná-lo mais atraente. Capturas do estado atual: `capturas/interface-0/`.

## 1. Como está hoje

### Medidas (este computador, navegador do app, tela de 1400 × 860)

| Medida | Hoje |
| --- | --- |
| Página (`atlas-3d-neuroanatomia.html`) | 5,2 MB num arquivo só (código, dados e malhas embutidos) |
| Modelos carregados à parte | cerca de 5,4 MB na abertura (cerebelo real com folhas, 2,2 MB; vasos TopBrain, 1 MB; territórios JHU, 0,9 MB) |
| Tempo até o modelo pronto | 2,2 s aqui (cerebelo 1,2 s, tronco 0,5 s). Numa conexão 4G, os 10 MB levam bem mais |
| Desenho | 473 malhas visíveis e 1,48 milhão de triângulos na vista inicial (1.250 malhas no total) |
| Memória JS | cerca de 150 MB |
| Bibliotecas | three.js r128 e fontes vindos de CDN: sem internet, o app não abre |
| Botões | 632 na página (55 visíveis na tela inicial) |

### Onde a interface confunde

1. **Muitos controles ao mesmo tempo:**
   - na tela inicial há três barras de botões em cima do modelo (modo, vista e ferramentas);
   - ao lado, a aba Camadas mistura no mesmo nível os grupos de estruturas (córtex, núcleos, vasos…), atalhos
     ("Ver o polígono de Willis"), opções de estudo e escolhas técnicas de fonte de dados ("Esquema | TopBrain",
     "Esquema | MASSP", "HCP1065", "Atlas JHU", "Folhas | Estudo").
2. **Jargão técnico:**
   - para o estudante, nomes como MASSP, HCP1065, TopBrain e JHU não dizem nada;
   - essas escolhas são de fonte e de qualidade do modelo, não de anatomia.
3. **Celular:**
   - o modelo divide a tela com o painel, e a página vira um rolo de 3.600 px;
   - as barras ocupam quase um terço da área do 3D;
   - há textos cortados (por exemplo, "Artéri…" na linha dos vasos);
   - não há navegação de aplicativo (barra inferior, ficha deslizante).
4. **Sem porta de entrada:**
   - o app abre direto no encéfalo com "Clique em uma estrutura";
   - não diz o que se pode fazer (explorar, cortes, tronco, cerebelo, lições, teste) nem por onde começar.
5. **Modos com interfaces diferentes:**
   - bolachas, tronco e cerebelo têm cada um o seu painel, com botões e estilos próprios;
   - quem aprende um modo não reaproveita o que aprendeu no outro.
6. **Ficha da estrutura:**
   - o conteúdo é bom (função, irrigação, clínica), mas aparece como texto corrido no painel;
   - não tem uma ordem fixa nem atalhos para "onde mais aparece".
7. **Não é aplicativo:**
   - não instala;
   - não abre sem internet;
   - não guarda o progresso do estudo (lições feitas, acertos do teste).

## 2. Plano proposto (uma etapa por vez, com a sua aprovação)

### Etapa 0: guardar o que está pronto

Commit da reforma das bolachas coronais e dos planos inclinados, que ainda não foi feito. Fica a seu critério,
porque mexer na interface toda em cima de trabalho não salvo é arriscado.

### Etapa 1: otimização

- **Carga em partes:**
  - separar o código e os dados do HTML único, para o navegador guardar em cache o que não muda;
  - carregar cada modo pesado (cerebelo real, vasos TopBrain, territórios, fibras HCP, RM do tronco) só quando
    for aberto.
- **Desenho:**
  - juntar as malhas pequenas que nunca são selecionadas sozinhas;
  - limitar a resolução no celular;
  - usar níveis de detalhe para o cerebelo real.
- **Tela de carregamento:** com progresso real.
- **Medição:** tempo de abertura e quadros por segundo, antes e depois, também simulando 4G e um celular comum.

### Etapa 2: aplicativo (PWA)

- **Instalável** no celular (Android e iPhone) e no computador, a partir do próprio link do GitHub Pages: ícone na
  tela inicial e abertura em tela cheia, sem barra do navegador.
- **Funciona sem internet:**
  - o three.js e as fontes passam a vir do próprio site;
  - um service worker guarda o app e os modelos já abertos.
- **Guarda o progresso no aparelho:** lições concluídas, acertos e erros do teste, últimas estruturas vistas.
- **Lojas:** dá para empacotar depois para a Play Store ou a App Store (Capacitor), mas eu não começaria por aí. A PWA
  resolve o uso no dia a dia sem custo de conta de loja.

### Etapa 3: nova estrutura da interface

Pensada primeiro para o celular, e que vale também no computador.

- **Tela de início** com portas grandes, cada uma com ícone e uma frase:
  - Explorar o encéfalo;
  - Cortes coronais;
  - Tronco e medula;
  - Cerebelo;
  - Estudar (lições e teste);
  - "continuar de onde parei".
- **Navegação:**
  - no celular, barra inferior fixa (Início, Explorar, Cortes, Estudar, Buscar) e o 3D ocupando a tela inteira;
  - a ficha da estrutura sobe de baixo, como nos apps de mapa;
  - no computador, painel lateral recolhível.
- **Camadas em linguagem de estudante:**
  - "O que ver" com os grupos de estruturas e ícones;
  - os atalhos viram cartões ("Polígono de Willis", "Caminho do líquor", "Seio cavernoso");
  - as escolhas de fonte de dados vão para "Avançado", com nomes claros. Por exemplo, "Núcleos do tronco: esquema
    ou da RM real (MASSP)".
- **Busca sempre à mão:** digitar "putame" leva direto à estrutura, em qualquer modo.
- **Um padrão só para os modos:** a mesma barra de controles para cortes, tronco e cerebelo (navegar, ver, cores,
  rótulos, testar), com os mesmos ícones.

### Etapa 4: didática

- **Primeira visita:** uma volta guiada de 4 ou 5 passos (girar, clicar, camadas, cortes, estudar), que pode ser
  pulada.
- **Ficha padronizada, sempre na mesma ordem:**
  - nome (PT, latim, EN);
  - o que é;
  - função;
  - irrigação;
  - clínica;
  - "onde mais aparece", com atalhos para o corte, o tronco e as lições;
  - a referência ao pé.
- **Estudar num lugar só:** lições, teste e uma revisão das estruturas que você mais erra, com o progresso guardado.
- **Dicas na hora certa:** por exemplo, "arraste para girar" só até a primeira vez que você girar.
- **Glossário:** termos como "rostral", "ventral" e "eferente visceral" com explicação curta.

### Etapa 5: aparência

- **Sistema de design único:**
  - paleta, tipografia e espaçamentos iguais em todos os modos;
  - ícones próprios em SVG;
  - tema claro e escuro.
- **Acabamento:** pequenas animações de transição entre modos, estados de carregamento e de vazio bem desenhados,
  cartões das portas com ilustração própria.
- **Identidade:** ícone do aplicativo, tela de abertura e nome "Mímir" aplicados de forma consistente.

### Etapa 6: revisão e publicação

- **Acessibilidade:** teclado, contraste e leitor de tela.
- **Testes:** em celular, tablet e computador.
- **Desempenho:** medir de novo.
- **Publicação:** ESTADO e REVISAR atualizados, envio ao GitHub (Pages) e teste da instalação no celular.

## 3. Decisões para você

1. **Ordem:** proponho 0 → 1 → 2 → 3 → 4 → 5 → 6. Otimizar e virar app primeiro deixa a base pronta para a nova
   interface. Outra opção é começar pela interface (etapa 3), se preferir ver a mudança visual antes.
2. **Aparelho principal:** vou desenhar primeiro para o celular, sem perder o computador. Me diga se o uso principal
   for no computador.
3. **Lojas de aplicativo:** PWA agora, e loja só se você quiser depois.
