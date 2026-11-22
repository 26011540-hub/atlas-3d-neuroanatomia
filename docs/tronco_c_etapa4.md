# Parte C, tronco e bolachas: Etapa 4, didática (21/11/2026)

Roteiro: `docs/prompt_parte_c_tronco_bolachas.md`. Código: `src/js/14-cortes-tronco5-didatica.js`. Capturas:
`capturas/tronco-c-etapa4/`.

## O que mudou no corte do tronco

1. **Cores por sistema, no estilo de livro:**
   - **Tecido:** bege claro, com contorno fino e escuro.
   - **Núcleos dos nervos cranianos:** pelas 6 colunas funcionais (eferente somática, eferente visceral especial,
     eferente visceral geral, aferente visceral, aferente somática geral, aferente somática especial). É a mesma
     legenda do resto do atlas (`COLF`), conferida com o Machado, cap. 17, pelo guia de estudo.
   - **Vias:**
     - ascendentes em tons frios: lemnisco medial, espinotalâmica, auditiva (lemnisco lateral), fascículos grácil e
       cuneiforme, pedúnculos cerebelares;
     - descendentes em tons quentes: corticospinal, pirâmide, base do pedúnculo, corticonuclear;
     - fascículo longitudinal medial com cor própria (roxo).
     - As cores das vias passaram a valer no atlas todo (3D também).
   - **Formação reticular:** pontilhada, como nas figs. 4.52 e 4.53 do Duus.
   - **Ventrículo:** cavidade (Etapa 3).
   - **Pedúnculos cerebelares:** passaram a entrar no corte.
2. **Camadas liga/desliga:**
   - contorno, núcleos dos nervos, outros núcleos (rubro, substância negra, olivar, pontinos, grácil e cuneiforme,
     locus ceruleus), tratos, raízes dos nervos, ventrículos e rótulos;
   - "Cinzenta e branca" e "Vasos" aparecem desativadas, com a explicação: o modelo não separa a cinzenta da branca
     e os vasos não entram no corte.
3. **Rótulos inteligentes:**
   - em duas colunas, uma de cada lado do corte, com linhas de chamada que não se sobrepõem;
   - as estruturas bilaterais se alternam entre os lados;
   - nomes curtos, com o nome completo ao passar o mouse;
   - níveis "Essencial" e "Completo";
   - passar o mouse num rótulo ou no corte realça a estrutura.
4. **Orientação sempre visível:** dorsal em cima e ventral embaixo; D (direita do paciente) à esquerda da tela e E à
   direita; a altura do corte fica na régua.
5. **Ficha:** o painel de informação ganhou:
   - nome em latim e em inglês;
   - "Aparece também em", com atalhos para as paradas onde a estrutura está;
   - as síndromes em que ela entra;
   - a coluna funcional dos núcleos dos nervos.
6. **Síndromes alternas do tronco:** Weber, Benedikt, Millard-Gubler e Wallenberg.
   - O corte vai até a altura certa e as estruturas lesadas acendem em vermelho, só do lado esquerdo do paciente.
   - O cartão no painel mostra o local da lesão, o vaso e cada estrutura com o seu déficit (mesmo lado e lado
     oposto).
   - O texto é do Mímir, a partir do Machado, cap. 19.
7. **"Seguir a via":**
   - a via escolhida acende em todos os níveis enquanto se percorre a régua;
   - a régua mostra a faixa onde ela passa e marca a decussação.
   - Conferido:

     | Via | Onde cruza |
     | --- | --- |
     | Lemnisco medial | decussação dos lemniscos |
     | Corticospinal | decussação das pirâmides |
     | Auditiva | ponte baixa (corpo trapezoide) |
     | Espinotalâmica | "cruza na medula espinal" |

8. **Teste por clique:**
   - os rótulos somem e o painel pede uma estrutura do corte ("Clique: núcleo ambíguo");
   - a resposta é imediata, certa ou errada, com uma explicação curta da estrutura;
   - ao mudar de nível vem uma pergunta nova. O teste de múltipla escolha que já existia continua.
9. **Janela do corte:**
   - acompanha o tamanho do tronco em cada altura (o bulbo deixa de aparecer minúsculo);
   - a transição é suavizada enquanto se arrasta a régua.

Regressão: 20 ciclos de selecionar e desselecionar no modo Explorar, **0 de 1.250 malhas mudaram**. Ao sair do modo,
nenhuma malha fica com plano de recorte. Sem erros no console.

## Limites e decisões a confirmar

- **Paradas do mesencéfalo:** no modelo, a parada "Colículo superior" (f = 0,5) não corta núcleo rubro, núcleo do
  III nem pedúnculo cerebral; eles aparecem de f = 1,5 a 3,2. Por isso as síndromes de Weber e Benedikt vão para
  f = 2,6 e f = 2,0. Vale rever onde ficam as paradas do mesencéfalo (e a pilha da RM usa os mesmos f).
- **Sem malha:** rubroespinal, tetoespinal e via simpática descendente (ela entra no Wallenberg só como texto). Ficam
  para a Etapa 5, nos contornos próprios.
- **Fontes das síndromes:**
  - o texto é próprio, a partir do resumo do Machado no guia de estudo (caps. 17 e 19);
  - as páginas do Machado não foram conferidas, porque o PDF do Machado não está nesta pasta;
  - o Duus está digitalizado sem texto, então não consegui pesquisar nele.
- **Lado da lesão:** as síndromes são desenhadas do lado esquerdo do paciente. Dá para pôr um botão "trocar o lado".
- **RM:** os rótulos em colunas valem só no fundo "Modelo"; a RM continua com os contornos do MASSP.
