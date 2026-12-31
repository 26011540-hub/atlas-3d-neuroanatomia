# Redesenho visual do Mímir (24/12/2026)

## Intenção
Quem usa o Mímir acha difícil três coisas: **ver a parte teórica**, **saber onde está** e **manusear a plataforma**.
O autor gosta da organização de hoje. Por isso o redesenho mantém a organização e a identidade do próprio Mímir
(cores e letras), melhora o acabamento e reorganiza a leitura da ficha.

## Tom: ferramenta profissional
O Mímir é uma ferramenta de estudo e consulta para estudantes e profissionais de medicina. O desenho segue um atlas de
referência, não um jogo:
- **Ícones:** de traço fino e iguais entre si (SVG próprio, uma família só), sem emoji nem símbolo de teclado (✂ ◐ ⌕).
- **Movimento:** só o que responde a um clique (abrir, ligar). Sem animação de enfeite, sem sombra dura e sem "afundar".
- **Textos:** termos técnicos e títulos de seção sóbrios, como "Função", "Irrigação", "Correlação clínica" e "Referências".
  Nada de "Na clínica" nem de tom de conversa.
- **Bricolage Grotesque:** só nos títulos e em peso médio a semibold. Todo o resto em Source Sans 3.
- **Densidade:** a de uma ferramenta de consulta, com texto em 15 px e espaço suficiente para ler. Nada de cartões grandes nem enfeites.
- **Teclado:** foco visível em tudo, e os atalhos que já existem aparecem na dica de cada ferramenta.

## Objetivos
- Ficha de estrutura que se lê de relance: tipo, nome, seções com título marcado, clínica destacada e referência sempre no pé.
- Uma linha "Você está em" (modo › vista › estrutura escolhida) logo abaixo dos modos.
- Ferramentas do palco com ícone e palavra, agrupadas num lugar fixo.
- Cada cor com uma função só: ferrugem = o que está escolhido (peça apontada, títulos da ficha, marca);
  azul-petróleo = comandos; vermelho e azul = só artéria e veia.
- Tema claro e escuro com o mesmo desenho.
- As letras de hoje passam a ser servidas pelo próprio site, para funcionarem offline.

## Fora do escopo
- Peças 3D, cores das estruturas, posições, textos anatômicos e referências: nada disso muda.
- Organização das telas: não mudam modos, abas do painel, capa, lições nem teste.
  Os esboços de ficha grande, trilha e três colunas foram descartados pelo autor.
- A identidade "com tinta" do Asclépio não entra no Mímir: o autor preferiu a identidade própria.

## Fracassos a evitar
- Qualquer cor da interface que possa ser lida como artéria ou veia.
- Desenho por quadro mais lento ou download bem maior: o limite é o das letras, uns 100 a 200 KB.
- Quebrar o modo inglês, a barra de fontes, o tour, o celular, o modo imersivo ou as 29 lições.
- Texto novo inventado na ficha: a ficha só reorganiza os campos que já existem.

## Restrições
- three.js r128 e a montagem de hoje: `src/js/NN-*.js` são juntados por `scripts/embutir_glb.mjs`, e o CSS fica em `src/estilo.css`.
- Os IDs e as classes que o tour, o modo inglês (`EN_TEXTO`, `EN_REGRA`) e os testes usam continuam os mesmos.
  Todo rótulo novo ganha tradução em `src/js/14-i96-ingles.js`.
- Contraste de no mínimo 4,5 nos dois temas, conferido como em `docs/visual_marca.md`.
- As letras (Bricolage Grotesque e Source Sans 3, licença SIL OFL) só são baixadas com o sim do autor, informando arquivo,
  origem e tamanho. Vão para `vendor/fontes/`, entram em `LISTA_NUCLEO` de `src/sw.js` e no CREDITS.

## Caminhos considerados
1. **Reorganizar as telas** (ficha grande, trilha como no Asclépio, três colunas fixas): resolveria mais coisas de uma vez,
   mas o autor prefere a organização de hoje. Descartado.
2. **Vestir o Mímir com a identidade "com tinta"** (leve, média ou forte): daria o mesmo ar do Asclépio, mas trocaria a
   identidade do Mímir, e os blocos de cor brigam com o código de cores anatômico. Descartado.
3. **Manter a identidade do Mímir e refinar o acabamento e a ficha** (escolhido): resolve a leitura e a localização sem
   mexer na organização nem nas peças. É o esboço "Mímir redesenhado com a identidade dele", aprovado em 24/12/2026.

## Desenho (como no esboço aprovado)
### Ficha (`renderInfo`, `src/js/14-interface.js`)
- **Topo:** uma linha pequena em ferrugem com o tipo (o nome do grupo, como hoje no `eyebrow`) e, embaixo, o nome grande em Bricolage.
- **Nomes em latim e inglês:** continuam logo abaixo do nome.
- **Seções:** os mesmos campos e a mesma ordem de hoje (`f`, `nuc`, `orig`, `forame`, `i`, `c`, nota da malha), cada uma
  com um título curto em Bricolage e um fio ferrugem à esquerda.
- **Correlação clínica e lesão (`c`):** num bloco de fundo ferrugem bem claro, com o título "Correlação clínica" (ou "Lesão" nos núcleos, como hoje).
- **"Limite do modelo" (`lim`):** continua num aviso próprio, separado da clínica.
- **Lesões e oclusão (modo AVC):** sem mudança de comportamento, só no estilo novo.
- **Pé da ficha:** separado por um fio, com a fonte (`m.ref`) e "Modelo 3D:" (`fonteDaFicha`). Os links continuam.
- **Estados sem estrutura escolhida** ("Clique em uma estrutura", modo teste, nomes ocultos): mesmo estilo e mesmo texto.

### "Você está em"
- Fica logo abaixo da faixa dos modos. Mostra o modo, a vista (quando houver) e a estrutura escolhida.
- Atualiza junto com a troca de modo, de vista e de seleção.
- Em telas estreitas, mostra só o último pedaço.
- Não aparece na capa.
- É só texto, não é clicável (decisão de Claude: navegar por ela duplicaria os botões de modo e de vista).

### O que saiu do esboço
- A frase de resumo embaixo do nome não entra: não existe esse campo, e escrevê-la seria texto novo
  (decisão de Claude, para não inventar conteúdo).

### Ferramentas do palco
- Centro, Bisturi, Vista inflada, Buscar e Tela cheia ficam com ícone e palavra, no estilo dos botões do palco (`--hud-*`).
- Os botões que já existem não mudam de ID, de função nem de lugar no fluxo. Agrupar os que estiverem soltos é decisão do construtor.

### Cores e letras
- Ficam os tokens de hoje (`--ink`, `--panel`, `--accent`, `--marca`, `--hud-*`): os valores podem ser afinados para dar contraste,
  sem trocar a família de cores.
- A ferrugem da marca vira também a cor do "escolhido" (títulos da ficha e rótulo da peça apontada no palco).
- Bricolage Grotesque nos títulos e Source Sans 3 no texto, servidas de `vendor/fontes/` em woff2, só os pesos usados.

## Pronto quando
- A ficha, a linha "Você está em" e as ferramentas estiverem iguais ao esboço, nos dois temas, no computador e no celular.
- As 29 lições, todos os modos, o modo inglês, o tour, a barra de fontes e o modo imersivo funcionarem sem erro.
- O tempo por quadro continuar igual e o download crescer só o peso das letras.
- Houver capturas antes e depois em `capturas/redesenho/`, e só então o pedido de "Envio essa versão para o site?".

## Decisões deixadas ao construtor
- Os ícones exatos, os espaçamentos e os valores finais das cores dentro da mesma família.
- Como montar o texto do "Você está em" a partir do estado de hoje (modo, vista, `state.sel`).
- Quais pesos de cada letra baixar (o mínimo que cubra o que a tela usa).
