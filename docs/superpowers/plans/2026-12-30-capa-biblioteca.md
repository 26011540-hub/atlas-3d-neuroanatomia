# Capa como biblioteca de módulos: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** trocar a prancha da capa por uma biblioteca de módulos: barra com busca, destaque com imagem real do encéfalo, cinco cartões com miniatura de cada modo, Estudar e o pé de hoje.

**Arquitetura:**
- Um script gera as imagens tirando foto do próprio atlas, no Edge sem janela, e as grava em `icones/capa/*.webp`.
- `cascaMontarInicio()` em `src/js/14-hz-casca.js` passa a montar o HTML novo.
- O CSS da prancha em `src/estilo.css` sai e entra o da biblioteca.
- O teste de navegador (`scripts/teste_interface.mjs`) ganha as checagens da capa.

**Ferramentas:** JS sem framework juntado por `scripts/embutir_glb.mjs`; Node com o protocolo de depuração do Edge; Pillow (Python 3.12 em `$LOCALAPPDATA/Programs/Python/Python312`) para o WebP.

**Desenho:** `docs/superpowers/specs/2026-12-30-capa-biblioteca-design.md`

## Restrições gerais
- **Cores e letras:** tokens de `src/estilo.css` (`--ink`, `--muted`, `--bg`, `--panel`, `--line`, `--accent`, `--escolhido`), Bricolage Grotesque nos títulos e Source Sans 3 no texto, nos dois temas. Ícones de traço de `cascaIcone`. Sem sombra dura, sem enfeite.
- **Textos fixos:**
  - título: "O encéfalo em 3D, com fonte em cada peça.";
  - frase de apoio: "N estruturas de dados anatômicos abertos, com função, irrigação, correlação clínica e a referência de cada uma.";
  - busca: "Buscar estrutura, via ou síndrome";
  - inglês: "The brain in 3D, with a source for every piece." / "N structures from open anatomical data, with function, blood supply, clinical correlation and the reference for each one." / "Search structure, pathway or syndrome".
- **Números contados dos dados:**
  - N = `Object.keys(META).length`;
  - o número de lições é igual à quantidade de botões `[data-ti][data-li]` da aba Lições.
- **O que não pode mudar:** `#inicio`, `data-porta="explorar|cortes|tronco|medula|cerebelo|estudar|teste"`, `.ini-continuar`, `#iniIdioma`, `#iniCitar`, `#iniCita`, `#iniCred`, `#iniApp`, `.ini-rev`, `.ini-fontes`, `cascaIr`, `cascaInicio`, a tecla Escape e a tecla `/`.
- **Imagens:**
  - em `icones/capa/`: `destaque.webp` (1200×800) e `explorar.webp`, `cortes.webp`, `tronco.webp`, `medula.webp`, `cerebelo.webp` (640×480);
  - 400 KB no total, no máximo;
  - entram em `LISTA_NUCLEO` (`src/sw.js`) e viram data URI no `scripts/arquivo_unico.mjs`, como os ícones do passo 1b;
  - cada uma tem entrada em `data/sources.yaml`: córtex e tronco com `fonte: brain_for_blender`, cerebelo com `fonte: sereno2020`; cortes e medula com a fonte que o modo usa (conferir em `fonteDaMalha` / `FONTES_3D`).
- **Git:** sem commits durante a execução, como no plano anterior. Um commit só, depois do "Sim, enviar".
- **Arquivos CRLF:** editados por script Python que normaliza e confere `count == 1`.
- **Montagem depois de cada tarefa:** `node scripts/embutir_glb.mjs && node scripts/gerar_creditos.mjs && node scripts/relatorio_fontes.mjs && node scripts/arquivo_unico.mjs`.

## Pontos a vigiar
1. **Digitar na busca da capa:** `cascaBusca(true)` zera o campo. A primeira letra não pode se perder: escrever "cáp" na capa deve deixar "cáp" no `#busca input`, com resultados. Teste na Tarefa 2.
2. **Primeira visita, sem `mimir-ultimo`:** o botão principal é "Explorar o encéfalo" e não aparece repetido. Teste na Tarefa 2.
3. **Imagem que não carrega** (primeira visita sem internet, arquivo bloqueado): o cartão mantém a altura, o nome e o clique; o quadro fica com a cor do palco. Teste na Tarefa 2, com `Network.setBlockedURLs`.
4. **Tema escuro:** título, frase, nomes e descrições dos cartões com contraste de 4,5 ou mais. Teste na Tarefa 2.
5. **Teclado:** ao abrir, o foco vai para o botão principal, Tab passa pela busca e pelos cartões, e Escape fecha a capa. Teste na Tarefa 2.

---

### Task 1: imagens da capa tiradas do próprio atlas

**Arquivos:**
- Criar: `scripts/gerar_capa.mjs`, `icones/capa/*.webp`
- Alterar: `data/sources.yaml`, `src/sw.js`, `scripts/arquivo_unico.mjs`
- Teste: `scripts/teste_interface.mjs` (checagem `capa-imagens`)

**Interfaces:**
- Produz os seis arquivos de `icones/capa/` com os nomes das Restrições gerais. A Tarefa 2 os usa como `<img src="icones/capa/<nome>.webp">`.
- `scripts/gerar_capa.mjs`:
  - uso: `node scripts/gerar_capa.mjs`, com o servidor na 8765;
  - reaproveita o lançamento do Edge do `teste_interface.mjs`, extraindo `abrirNavegador` para `scripts/navegador_cdp.mjs`, que os dois importam;
  - para cada módulo, entra no modo pela porta da capa e aplica a vista da tabela do desenho;
  - antes de cada foto, injeta um `<style>` que esconde a interface do palco;
  - fotografa o retângulo de `#stage` com `Page.captureScreenshot` (`clip`), grava em PNG temporário e converte para WebP (qualidade 80) com Pillow, chamado por `python -I`.

| Imagem | Como chegar à vista |
| --- | --- |
| `destaque`, `explorar` | `modoExplorar` + `[data-view="lateral"]` |
| `cortes` | `bolBtn` + `[data-bv="foco"]` + `[data-bf="a"]`, num corte do meio |
| `tronco` | `tiBtn` + `[data-tiv="ventral"]` + `[data-nm="curto"]` |
| `medula` | `medBtn`, na vista de corte num segmento cervical, com os rótulos ocultos se houver opção |
| `cerebelo` | `cbBtn` + `[data-cbv="dorsal"]` + `[data-cbrot="nenhum"]` |

- [ ] **Passo 1: escrever a checagem que deve falhar.** `capa-imagens` roda em Node, sem navegador:
  - os seis arquivos existem;
  - cada um tem o tamanho certo (leia o cabeçalho VP8/VP8X do WebP ou chame `python -I -c` com Pillow);
  - a soma dá no máximo 400 KB;
  - `src/sw.js` contém `./icones/capa/destaque.webp`.
- [ ] **Passo 2: rodar** `node scripts/teste_interface.mjs --so capa-imagens`. Esperado: `FALHOU: capa-imagens: falta icones/capa/destaque.webp`.
- [ ] **Passo 3: implementar.**
  - Escreva `scripts/navegador_cdp.mjs` e `scripts/gerar_capa.mjs`.
  - Rode o gerador e abra cada imagem (Read).
  - Se aparecer qualquer botão, rótulo, legenda, barra ou assinatura, aumente a lista de seletores escondidos e gere de novo.
  - Acrescente as entradas em `data/sources.yaml`, as seis linhas em `LISTA_NUCLEO` e os data URI no `arquivo_unico.mjs`.
- [ ] **Passo 4: montar e rodar** `node scripts/teste_interface.mjs`. Esperado: tudo ok, com `capa-imagens` incluída.

### Task 2: a capa nova

**Arquivos:**
- Alterar: `src/js/14-hz-casca.js` (`cascaMontarInicio`, `CASCA_PORTAS`, `PRANCHA`, `PRANCHA_PONTO`), `src/estilo.css` (sai `.prancha*`, `.ini-topo`, `.ini-marca`; entra `.ini-barra`, `.ini-destaque`, `.ini-mods`, `.ini-mod`, `.ini-estudo`), `src/js/14-i96-ingles.js`
- Teste: `scripts/teste_interface.mjs`

**Interfaces:**
- Consome as imagens da Tarefa 1.
- Produz a estrutura HTML (as checagens dependem dela):
  - `#inicio .ini-barra` com `.ini-marca-p` (o SVG de `MARCA_PARTES`), `.ini-nome` e `input#iniBusca` (`type="search"`, `aria-label` igual ao texto de busca);
  - links `#iniIdioma`, `#iniCitar` e `#iniCred`, que no computador ficam na barra e no celular descem para o pé, com o mesmo id (um nó só, movido por CSS ou ordem, sem duplicar);
  - `.ini-destaque` com `h1` (o título), `p.ini-apoio` (a frase com N), o botão principal (`.ini-continuar` ou `button[data-porta="explorar"].ini-principal`) e `img.ini-foto` (`alt="Vista lateral do encéfalo no Mímir"`);
  - `.ini-mods` com cinco `button.ini-mod[data-porta=k]`, cada um com `img` (`alt=""`, `width`/`height` fixos), `b` (nome) e `small` (uma linha);
  - `.ini-estudo` com `button[data-porta="estudar"]` ("Lições", com `span.ini-n` = número de lições) e `button[data-porta="teste"]`, mais `.ini-rev` e `#iniApp`;
  - `footer.ini-pe`, como hoje.
- Comportamento da busca: no `input` de `#iniBusca`, guarde o valor, chame `cascaBusca(true)` e devolva o valor ao `#busca input` com um evento `input`, para os resultados aparecerem.

- [ ] **Passo 1: tirar as capturas de antes** em `capturas/capa/antes_*.png`: capa a 1440×900 e a 390×844, claro e escuro. Use `--capturas` do teste, só com a tela da capa, e salve em `capturas/capa`.
- [ ] **Passo 2: escrever as checagens que devem falhar**
  - `capa-estrutura`:
    - existem `.ini-barra #iniBusca`, `.ini-destaque h1` com o título exato e `img.ini-foto`;
    - há cinco `.ini-mod[data-porta]`, com portas na ordem explorar, cortes, tronco, medula, cerebelo, cada um com `img` e `b`;
    - `.ini-apoio` contém `String(Object.keys(atlasDebug.META).length) + ' estruturas'`;
    - `.ini-estudo [data-porta="estudar"] .ini-n` é igual à quantidade de `[data-ti][data-li]`;
    - `.prancha` não existe.
  - `capa-cartoes`: para cada porta, numa página nova, clicar `.ini-mod[data-porta=k]` deixa `#inicio` escondido e o botão do modo (`CASCA_MODO[k]`) com `aria-pressed="true"`.
  - `capa-busca`: com o foco em `#iniBusca`, digitar `cáp` por `Input.insertText` deixa `#inicio` escondido, `#busca` visível, `#busca input` com o valor `cáp` e pelo menos um `#buscaRes button`.
  - `capa-primeira-visita`: sem `mimir-ultimo`, não existe `.ini-continuar`, existe um só botão com o texto "Explorar o encéfalo" no destaque, e `document.activeElement` é esse botão.
  - `capa-continuar`: com `mimir-ultimo=cerebelo`, `.ini-continuar` tem o texto "Continuar em Cerebelo", e clicar nele liga `#cbBtn`.
  - `capa-sem-imagem`: com `Network.setBlockedURLs({ urls: ['*icones/capa/*'] })`, cada `.ini-mod` tem altura de 120 px ou mais e o `b` visível.
  - `capa-contraste-claro` e `capa-contraste-escuro`: `.ini-destaque h1`, `.ini-apoio`, `.ini-mod b` e `.ini-mod small` com contraste de 4,5 ou mais (use `__cor` e `contraste`).
  - `capa-celular`: a 390 px, `document.documentElement.scrollWidth <= 390`, `#iniBusca` com largura de 300 px ou mais, e os cinco cartões em três linhas (pelo `offsetTop`).
  - `capa-ingles`: em `?lang=en`, o `h1` é "The brain in 3D, with a source for every piece." e o `placeholder` de `#iniBusca` é "Search structure, pathway or syndrome".
  - `capa-teclado`: Escape com a capa aberta a esconde.
- [ ] **Passo 3: rodar.** Esperado: `FALHOU: capa-estrutura: sem .ini-barra #iniBusca`, e as outras falhando pelo mesmo motivo.
- [ ] **Passo 4: implementar `cascaMontarInicio()`** com a estrutura do bloco Interfaces.
  - Tire o SVG da prancha, os ouvintes de "aceso", `PRANCHA` e `PRANCHA_PONTO`.
  - Mantenha os ouvintes de porta, idioma, citação, créditos, Escape e instalar.
  - Em `cascaInicio`, tire a linha `delete el.querySelector('.prancha').dataset.aceso`. O foco vai para `.ini-continuar` ou `.ini-principal`.
  - Descrições curtas dos cartões, numa linha:

    | Cartão | Descrição |
    | --- | --- |
    | Explorar | "Giros, núcleos, vasos e nervos" |
    | Cortes coronais | "As 12 bolachas da Unicamp" |
    | Tronco encefálico | "Do mesencéfalo ao bulbo" |
    | Medula espinal | "Tratos, segmentos e lesões" |
    | Cerebelo | "Lóbulos, fissuras e vias" |

  - Em `EN_TEXTO`, acrescente os textos novos e as descrições.
  - CSS:
    - página de largura máxima 1180 px;
    - barra com fundo `--panel` e fio `--line`;
    - destaque em duas colunas (1fr / 1.1fr) e a foto com cantos de 12 px;
    - `.ini-mods` em `grid` de 5 colunas;
    - `.ini-mod` com fundo `--panel`, borda `--line`, cantos de 10 px e `img` em `aspect-ratio: 4/3` com `object-fit: cover` e fundo `#0d151b`. No hover e no foco, a borda fica `--accent`;
    - abaixo de 700 px: barra em coluna, destaque em uma coluna com a foto abaixo, `.ini-mods` em 2 colunas com `.ini-mod:last-child { grid-column: 1 / -1 }` e os links da barra no pé;
    - a escala de espaço é 4, 8, 16, 24, 40 e 64.
- [ ] **Passo 5: montar e rodar o teste inteiro.** Esperado: tudo ok.

### Task 3: conferência e entrega

**Arquivos:**
- Criar: `capturas/capa/depois_*.png` e `capturas/capa/lado_*.jpg`
- Alterar: `ESTADO.md`

- [ ] **Passo 1: tirar as capturas de depois** com as mesmas telas e tamanhos de antes, e montar lado a lado.
- [ ] **Passo 2: olhar cada captura** (Read) e procurar texto cortado, sobreposição, contraste baixo, desalinhamento e vazio estranho. Corrija o ponto mais fraco, rode o teste de novo e tire um enfeite, se houver.
- [ ] **Passo 3: conferir sem internet.**
  - `arquivo-unico-offline` passa.
  - Na capa do `dist/mimir-arquivo-unico.html` sem rede, as seis imagens aparecem: `img.complete && naturalWidth > 0`. Acrescente isso à checagem.
- [ ] **Passo 4: registrar no `ESTADO.md`** uma linha com a data, o desenho, o plano e `scripts/gerar_capa.mjs`.
- [ ] **Passo 5: mostrar ao autor** as capturas lado a lado, o peso das imagens e o resultado do teste, e perguntar: "Envio essa versão para o site?".
