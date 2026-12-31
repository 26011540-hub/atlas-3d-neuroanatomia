# Redesenho visual do Mímir: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** ficha de leitura clara, linha "Você está em", ferramentas com ícone e nome e letras locais, mantendo a organização, as cores e as letras do Mímir.

**Arquitetura:** só CSS (`src/estilo.css`), o montador da ficha (`renderInfo` em `src/js/14-interface.js`), um arquivo JS novo para "Você está em" (`src/js/14-i98-onde.js`), letras em `vendor/fontes/` e um teste de navegador sem janela (`scripts/teste_interface.mjs`). Nada muda em modelos, dados anatômicos ou organização das telas.

**Ferramentas:** three.js r128 (não muda), JS sem framework juntado por `scripts/embutir_glb.mjs`, Edge sem janela pelo protocolo de depuração (CDP) via Node, como em `scratchpad/cmp.mjs`.

**Desenho:** `docs/superpowers/specs/2026-12-24-redesenho-visual-design.md` (quem executa lê os dois).

## Restrições gerais
- **Tom:** ferramenta profissional. Ícones de traço de `cascaIcone` (uma família só), sem emoji nem símbolo de teclado. Sem sombra dura, sem "afundar", sem animação de enfeite.
- **Títulos de seção:** "Função e posição" / "Componentes e função", "Núcleos", "Origem aparente no encéfalo", "Passagem pelo crânio", "Irrigação", "Correlação clínica" (antes "Clínica"; nos núcleos continua "Lesão"), "Sobre a malha", "Referências".
- **Letras:** Bricolage Grotesque só em títulos, pesos 500 a 700. Source Sans 3 no resto, texto da ficha em 15 px.
- **Cores:** ferrugem (`--marca`: #9c3b29 claro, #e58a72 escuro) = o que está escolhido (título de seção da ficha, rótulo `.rot.on`). Azul-petróleo (`--accent`) = comandos. Vermelho e azul só para artéria e veia.
- **Contraste:** no mínimo 4,5 em todo texto da ficha, da linha "Você está em" e das ferramentas, nos dois temas.
- **Conteúdo:** nenhum texto anatômico novo; a ficha só reorganiza os campos `f`, `nuc`, `orig`, `forame`, `i`, `c`, nota, `lim`, `les`, `ref`.
- **O que não pode mudar:** os IDs `#info`, `#bisturiBtn`, `#btnInfl`, `#modoExplorar`, `#bolBtn`, `#tiBtn`, `#medBtn`, `#cbBtn`, `#grpVistas`, `[data-view]`, que o tour, o modo inglês e os modos usam.
- **Arquivos:** JS novo com nome que fique antes de `14-interface.js` na ordem (`14-i98-…`). Editar `src/sw.js`, nunca o `sw.js` da raiz. Arquivos com fim de linha CRLF são editados por script Python que normaliza e confere `count == 1`.
- **Montagem depois de cada tarefa:** `node scripts/embutir_glb.mjs && node scripts/gerar_creditos.mjs && node scripts/relatorio_fontes.mjs && node scripts/arquivo_unico.mjs`.
- **Servidor:** `preview_start {name:"atlas"}` (porta 8765).
- **Git:** nenhum commit nem push durante a execução. No fim, um commit só, depois do "Sim, enviar" do autor.
- **Download das letras:** só com o sim do autor, informando arquivos, origem e tamanho.

## Pontos a vigiar
1. **Modo inglês** (`?lang=en`): rótulos novos sem tradução. A ficha deve mostrar "Clinical correlation" e "References", e a linha, "You are in". Teste na Tarefa 3 e na Tarefa 4.
2. **Ficha sem estrutura, modo teste e nomes ocultos:** devem manter o texto de hoje, e "Você está em" não pode mostrar nome de estrutura quando os nomes estão ocultos ou o teste está aberto. Teste na Tarefa 4.
3. **Tema escuro:** títulos ferrugem e links precisam de contraste de 4,5 ou mais sobre `--panel` escuro. Teste na Tarefa 2.
4. **Celular (375 px):** a linha mostra só o último pedaço, sem quebrar a barra, e a ficha recolhida (`data-folha="baixa"`) continua com o nome numa linha só. Teste na Tarefa 4 e na Tarefa 3.
5. **Sem internet / arquivo único:** as letras carregam de `vendor/fontes/` e, no `dist/mimir-arquivo-unico.html`, de dentro do próprio arquivo. Nenhuma requisição a `fonts.googleapis.com`. Teste na Tarefa 1.

---

### Task 1: letras locais e o teste de navegador

**Arquivos:**
- Criar: `scripts/teste_interface.mjs`, `vendor/fontes/*.woff2`, `vendor/fontes/LEIAME.md`
- Alterar: `src/cabeca.html` (tirar as 3 linhas do Google Fonts, 43–45), `src/estilo.css` (@font-face no topo), `src/sw.js` (`LISTA_NUCLEO`), `scripts/arquivo_unico.mjs` (letras viram data URI), `data/sources.yaml` e `docs/fontes_e_licencas.md` (letras OFL)

**Interfaces:**
- Produz: `scripts/teste_interface.mjs`. Uso: `node scripts/teste_interface.mjs [--so nome]`, com o servidor na 8765. Abre um Edge sem janela com perfil novo e roda a lista `CHECAGENS`. Cada item é `{ nome: string, url?: string, largura?: number, tema?: 'claro'|'escuro', rodar: async (js, pag) => string|null }`: devolve `null` se passou, ou um texto curto com o defeito. `js(expr)` avalia no navegador e devolve o valor; `pag` dá acesso a `cdp(metodo, params)` e à lista de requisições feitas.
  Imprime `ok: <nome>` ou `FALHOU: <nome>: <texto>` e sai com código 1 se algo falhou.
  A URL padrão é `http://localhost:8765/atlas-3d-neuroanatomia.html?lang=pt#debug`, e o `localStorage` começa com `mimir-tour=feito`.
- Produz: `contraste(corA: string, corB: string): number` dentro do teste (fórmula WCAG), usada pelas tarefas seguintes.

- [ ] **Passo 1: tirar as capturas de "antes"** do app sem mudança em `capturas/redesenho/antes_*.png`, a 1400×860 e a 375×812, nos dois temas:
  - capa;
  - Explorar com o giro pré-central escolhido;
  - Cerebelo com o folium escolhido;
  - Tronco;
  - Medula;
  - Cortes.
- [ ] **Passo 2: escrever as checagens que devem falhar**
  - `sem-google`: entre as requisições, nenhuma URL contém `fonts.googleapis.com` ou `fonts.gstatic.com`.
  - `letras-carregadas`: depois de `await document.fonts.ready`, dão `true`:
    - `document.fonts.check('700 21px "Bricolage Grotesque"')`;
    - `document.fonts.check('400 15px "Source Sans 3"')`;
    - `document.fonts.check('italic 400 15px "Source Sans 3"')`.
- [ ] **Passo 3: rodar** `node scripts/teste_interface.mjs`. Esperado: `FALHOU: sem-google`.
- [ ] **Passo 4: pedir o sim do autor para o download.** Leia o CSS do Google Fonts para pegar as URLs woff2 do subconjunto latin:
  - Bricolage Grotesque: 500, 600 e 700;
  - Source Sans 3: 400, 600, 700 e itálico 400.
  Informe os nomes, a origem (`fonts.gstatic.com`, Google Fonts, licença SIL OFL 1.1) e o tamanho de cada um pelo `content-length`. Só baixe depois do sim.
- [ ] **Passo 5: instalar as letras.**
  - Salve em `vendor/fontes/` com nomes `bricolage-500.woff2` … `sourcesans3-400i.woff2`.
  - Em `vendor/fontes/LEIAME.md`, registre origem, licença OFL e data.
  - No topo de `src/estilo.css`, um `@font-face` por arquivo, com `url("vendor/fontes/<arq>.woff2")` e `font-display: swap`.
  - Tire o `<link>` do Google de `src/cabeca.html`.
  - Ponha os sete arquivos em `LISTA_NUCLEO`.
  - Em `scripts/arquivo_unico.mjs`, troque cada `url("vendor/fontes/X.woff2")` por `url("data:font/woff2;base64,…")`, como já faz com os ícones no passo 1b.
  - Registre as letras em `data/sources.yaml` para entrarem no CREDITS pelo `gerar_creditos`.
- [ ] **Passo 6: montar e rodar o teste.** Esperado: `ok: sem-google`, `ok: letras-carregadas`.
- [ ] **Passo 7: conferir o arquivo único.** Abra `dist/mimir-arquivo-unico.html` direto do disco (`file://`) no Edge sem janela, com a rede desligada (`Network.emulateNetworkConditions offline:true`). `letras-carregadas` passa.

### Task 2: cores, letra e acabamento profissional

**Arquivos:**
- Alterar: `src/estilo.css`
- Teste: `scripts/teste_interface.mjs` (checagens novas)

**Interfaces:**
- Consome: `contraste()` da Tarefa 1.
- Produz: as variáveis CSS `--escolhido` (igual a `--marca` em cada tema) e `--escolhido-fundo` (a ferrugem misturada a uns 10% sobre `--panel`). As Tarefas 3 e 4 usam as duas.

- [ ] **Passo 1: escrever as checagens que devem falhar**
  - `contraste-claro` e `contraste-escuro`: com uma estrutura escolhida (`select('precentral')`), o contraste de `color` contra o fundo efetivo deve ser 4,5 ou mais em `#info h2`, `#info h3`, `#info p`, `#info a` e `.rot.on`. No escuro, use `document.documentElement.dataset.theme = 'dark'`.
  - `foco-visivel`: com o foco em `#bisturiBtn` vindo do teclado (`Input.dispatchKeyEvent` Tab até ele), o `outline-style` computado não pode ser `none`.
  - `sem-sombra-dura`: nenhum `.chipbtn` tem `box-shadow` com desfoque 0 e deslocamento vertical diferente de 0.
- [ ] **Passo 2: rodar.** Esperado: falha em `contraste-escuro` (`.info h3` em `--accent` sobre `--panel` escuro, ou o novo ferrugem) ou em `foco-visivel`.
- [ ] **Passo 3: implementar em `src/estilo.css`.**
  - Defina `--escolhido` e `--escolhido-fundo` nos três blocos de tema (claro, `prefers-color-scheme` escuro, `[data-theme=dark]`).
  - `.rot.on`: fundo `--escolhido` e texto branco no claro, ou `#1a0e09` no escuro, o que der 4,5.
  - `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }` para botões, links, abas e campos.
  - `body` com 15 px. Os títulos (`h1`–`h3`, `.marca-nome`, `.info h2`) em `var(--f-display)` com peso de 500 a 700. Nenhum outro elemento usa `--f-display`.
  - Afine os valores de `--ink`, `--muted` e `--line` só se o contraste pedir, sem trocar a família de cor.
- [ ] **Passo 4: montar e rodar.** Esperado: as quatro checagens passam, e as da Tarefa 1 continuam passando.

### Task 3: a ficha de referência

**Arquivos:**
- Alterar: `src/js/14-interface.js` (`renderInfo`), `src/js/14-i97-fontes-tela.js` (`fonteDaFicha` devolve só o conteúdo, sem `<p>`), `src/js/14-i96-ingles.js` (traduções), `src/estilo.css`
- Teste: `scripts/teste_interface.mjs`

**Interfaces:**
- Consome: `--escolhido` e `--escolhido-fundo` da Tarefa 2.
- Produz: a estrutura HTML da ficha, que a Tarefa 5 confere:
  - topo: `<p class="eyebrow ficha-tipo">` com o nome do grupo (com a bolinha de cor, como hoje), `<h2>` com o nome e `<p class="muted nomes">`;
  - cada campo: `<section class="sec"><h3>Título</h3><p>…</p></section>`. O campo `c` leva `class="sec clin"`. `lim` continua `<p class="conf">`. As lesões e o modo AVC ficam como hoje, dentro de `section.sec`;
  - pé: `<footer class="ficha-pe"><b>Referências</b><p>Fonte: …</p><p>Modelo 3D: …</p></footer>`, presente quando houver `m.ref` ou modelo.

- [ ] **Passo 1: escrever as checagens que devem falhar**
  - `ficha-estrutura`: com `select('precentral')`:
    - `#info .ficha-tipo` existe;
    - `#info section.sec h3` dá 2 ou mais;
    - `#info .ficha-pe b` tem o texto `Referências`;
    - `#info .ficha-pe` contém `Modelo 3D:`;
    - o `font-family` computado de `#info h3` começa por `"Bricolage Grotesque"`;
    - o `border-left-color` de `#info section.sec h3` é igual à cor de `--escolhido`.
  - `ficha-clinica`: numa estrutura com campo `c` (achar via `Object.keys(META).find(k => META[k].c && META[k].grp !== 'nc')`), `#info .clin h3` tem o texto `Correlação clínica`. Num núcleo de nervo (`grp === 'nc'` com `c`), o texto é `Lesão`.
  - `ficha-ingles`: em `?lang=en`, a mesma estrutura mostra `Clinical correlation` e `References`.
  - `ficha-estados`: com `state.sel = null; renderInfo()`, `#info h2` é `Clique em uma estrutura`. Com nomes ocultos (`state.ocultar = true`), `#info h2` é `Que estrutura é esta?`.
  - `ficha-celular`: a 375 px, com a folha recolhida (`data-folha="baixa"`), `#info h2` tem `white-space: nowrap`, e `#info section.sec` fica com `display: none`.
- [ ] **Passo 2: rodar.** Esperado: `FALHOU: ficha-estrutura` (não há `.ficha-tipo`).
- [ ] **Passo 3: implementar `renderInfo()`** com a estrutura do bloco Interfaces, na mesma ordem e com as mesmas condições de hoje (linhas 30–49). Mudam só o invólucro e o título "Clínica", que vira "Correlação clínica".
  - `fonteDaFicha(id)` passa a devolver `''` ou o texto `Modelo 3D: …` com os links, sem `<p class="fonte">`. Confira quem mais a chama (`grep fonteDaFicha`) e ajuste.
  - CSS da ficha:
    - `.ficha-tipo` em `--escolhido`;
    - `section.sec h3` em `--f-display`, 600, 14 px, sem caixa alta, com `border-left: 3px solid var(--escolhido)` e `padding-left: 9px`;
    - `.clin` com fundo `--escolhido-fundo`, cantos de 9 px e `padding: 8px 10px`;
    - `.ficha-pe` com `border-top: 1px solid var(--line)`, 12,5 px e `--muted`;
    - a regra da folha recolhida (linha 387) passa a esconder também `section.sec` e `.ficha-pe`.
  - Em `EN_TEXTO`, acrescente `Correlação clínica|Clinical correlation;Referências|References`.
- [ ] **Passo 4: montar e rodar.** Esperado: as cinco checagens passam, junto com as anteriores.

### Task 4: "Você está em"

**Arquivos:**
- Criar: `src/js/14-i98-onde.js`
- Alterar: `src/estilo.css`, `src/js/14-i96-ingles.js`
- Teste: `scripts/teste_interface.mjs`

**Interfaces:**
- Produz `ondePartes(): string[]`: de 0 a 3 pedaços, lidos do estado da tela e não guardados à parte.
  1. **Modo:** pelo botão de modo com `aria-pressed="true"`. Os nomes são `{ modoExplorar: 'Explorar', bolBtn: 'Cortes', tiBtn: 'Tronco', medBtn: 'Medula', cbBtn: 'Cerebelo' }`.
  2. **Vista:**
     - Explorar: `'vista ' + texto` do `[data-view][aria-pressed="true"]`, em minúsculas;
     - Tronco: `[data-tiv][aria-pressed="true"]`;
     - Cerebelo: `[data-cbv][aria-pressed="true"]`;
     - Cortes: o texto de `#bolN`;
     - Medula: nenhum.
  3. **Estrutura:** `META[selId(state.sel)].name`. Fica de fora se não houver seleção, se `state.ocultar` estiver ligado sem `REVELADO[state.sel]`, ou se houver `state.quiz` sem `revealed`.
- Produz `ondeAtualizar(): void`: escreve em `#onde` `Você está em ` mais os pedaços separados por `<span class="sep">›</span>`, com o último em `<b>`. Esconde `#onde` (`hidden`) quando `#inicio` está visível ou quando não há pedaços.
- **O elemento:** `<div id="onde" class="onde">` (texto simples, sem `aria-live`), criado logo depois de `.views` dentro de `#stage`.
- **Quando atualiza:**
  - envolve `select`, como `14-hz6-tela.js:21`;
  - um `click` no documento chama `ondeAtualizar()` num `setTimeout(…, 0)`;
  - `cascaInicio` é envolvido para esconder e mostrar a linha.

- [ ] **Passo 1: escrever as checagens que devem falhar**
  - `onde-explorar`: abrir Explorar, `setView('superior')`, `select('precentral')`. `#onde` tem o texto `Você está em Explorar › vista superior › ` seguido do nome de META.
  - `onde-cerebelo`: clicar `#cbBtn` e o `[data-cbv="dorsal"]`. O texto começa por `Você está em Cerebelo › dorsal`.
  - `onde-oculto`: com `state.ocultar = true` e uma seleção, o texto não contém o nome da estrutura.
  - `onde-capa`: com `cascaInicio(true)`, `#onde` fica `hidden`.
  - `onde-celular`: a 375 px, só o último pedaço fica visível: os `span` anteriores com `display: none` e `#onde` numa linha só (`scrollWidth <= clientWidth`).
  - `onde-ingles`: em `?lang=en`, o texto começa por `You are in`.
- [ ] **Passo 2: rodar.** Esperado: `FALHOU: onde-explorar` (`#onde` não existe).
- [ ] **Passo 3: implementar** `ondePartes` e `ondeAtualizar` em `src/js/14-i98-onde.js`.
  - Cada pedaço vai num `<span class="p">`.
  - CSS de `.onde`: 12 px, `--muted`, com o `<b>` em `--ink`. No palco escuro, usa as cores `--hud-*`. Fica na faixa logo abaixo da barra de modos, sem cobrir o modelo, e no modo imersivo segue a mesma regra da barra.
  - Abaixo de 700 px, `.onde .p:not(:last-child), .onde .sep { display: none }`.
  - Em `EN_TEXTO`, acrescente `Você está em|You are in` e confira que `vista` já é traduzida (senão, `vista |view `).
- [ ] **Passo 4: montar e rodar.** Esperado: todas as checagens passam.

### Task 5: ferramentas com nome e conferência final

**Arquivos:**
- Alterar: `src/corpo.html` (os botões `#bisturiBtn` e `#btnInfl`), `src/js/14-i96-ingles.js`, `ESTADO.md`
- Criar: `capturas/redesenho/depois_*.png`
- Teste: `scripts/teste_interface.mjs`

**Interfaces:**
- Consome: `cascaIcone('bisturi')` e `cascaIcone('inflar')` (já existem em `14-hz-casca.js`). Como `corpo.html` é lido antes do JS, o ícone entra por JS em `14-i98-onde.js`, num bloco `ferramentasComIcone()` chamado uma vez na carga.

- [ ] **Passo 1: escrever as checagens que devem falhar**
  - `ferramentas-icone`: `#bisturiBtn svg` e `#btnInfl svg` existem. O texto dos dois, sem espaços nas pontas, é `Bisturi` e `Vista inflada`. Nenhum botão em `.views` contém `✂`, `◐` ou `⌕`.
  - `ferramentas-ingles`: em `?lang=en`, o texto de `#bisturiBtn` é a tradução que já existe para Bisturi (confira em `EN_TEXTO`; se a chave hoje for `✂ Bisturi`, troque por `Bisturi`).
  - `regressao`:
    - as 29 lições abrem e fecham sem erro, usando o laço de clique da sessão anterior;
    - os modos Explorar, Cortes, Tronco, Medula e Cerebelo abrem sem erro;
    - a barra de fontes (`.fontesbar`) tem texto;
    - o tour abre quando `mimir-tour` está vazio;
    - `window.ERR` vazio, com os ouvintes `error` e `unhandledrejection` presos na carga.
  - `desempenho`: a mediana de 21 quadros (`R.render` mais `readPixels`) na vista Explorar fica no máximo 10% acima da medida do `antes`. Registre os dois números no relatório.
- [ ] **Passo 2: rodar.** Esperado: `FALHOU: ferramentas-icone`.
- [ ] **Passo 3: implementar `ferramentasComIcone()`.** Troca o conteúdo dos dois botões por `cascaIcone(k) + '<span>' + nome + '</span>'` e põe `com-ic` em `classList`, sem mexer em ID, `title` nem ouvintes. Em `src/corpo.html`, tire o `✂ ` do texto inicial.
- [ ] **Passo 4: montar e rodar o teste inteiro.** Esperado: todas as checagens passam.
- [ ] **Passo 5: tirar as capturas de "depois"** com as mesmas telas e tamanhos do Passo 1 da Tarefa 1. Monte lado a lado em `capturas/redesenho/lado_*.jpg`.
- [ ] **Passo 6: registrar no `ESTADO.md`** uma linha com a data, apontando para o desenho e para este plano.
- [ ] **Passo 7: mostrar ao autor** as capturas lado a lado e os números de desempenho e de tamanho de download (`offline.json` antes e depois), e perguntar: "Envio essa versão para o site?". Não fazer commit sem o "Sim, enviar".
