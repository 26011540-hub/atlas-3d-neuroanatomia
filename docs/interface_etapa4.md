# Interface e aplicativo, etapa 4: didática (10/12/2026)

Plano: `docs/interface_etapa0.md`. Capturas: `capturas/interface-4/`. Código: `src/js/14-hz2-didatica.js`.

## O que mudou

### 1. Volta guiada na primeira visita (capturas 1 e 2)

- **Quando abre:** depois que você sai da tela de início pela primeira vez. São 5 passos curtos, e cada um ilumina a
  parte da tela de que fala.
- **No computador:** girar e aproximar, a ficha, Camadas, Buscar e os modos.
- **No celular:** girar, a ficha que sobe (a alça), Cortes, Estudar e Buscar.
- **Comandos:** "Pular" fecha; Esc também. A tela de início tem "Rever a volta guiada".

### 2. A ficha ficou mais didática

- **Ordem que já existia:** nome em português, latim e inglês; função e posição; irrigação; clínica ou lesão; fonte.
- **"Onde mais aparece"** (captura 4): atalhos para as faces das bolachas em que a estrutura está no gabarito da
  Unicamp e para as lições que a usam.
  - Exemplo: no putame aparecem as faces 2b a 7a.
  - Um toque abre a fatia em foco, com a estrutura destacada, ou a lição.
- **Termos do glossário marcados no texto:** aparecem sublinhados com pontinhos. Passar o mouse ou tocar mostra a
  explicação (captura 3). No nervo oculomotor, por exemplo, são marcados eferentes, somáticas, visceral, pedúnculo,
  diplopia, ptose e hemiparesia.

### 3. Glossário

- **Onde fica:** a lista completa (24 termos) está no topo da aba Lições.
- **O que entrou:**
  - termos de posição: rostral, caudal, dorsal, ventral, ipsilateral e contralateral;
  - componentes funcionais: aferente, eferente, somático e visceral;
  - estruturas: decussação, comissura, lemnisco e pedúnculo;
  - termos clínicos: hemiplegia, hemiparesia, hemianopsia, ataxia, disartria, afasia, diplopia, ptose, anosmia e
    nistagmo.
- **Origem e conferência:** as definições foram escritas pelo Mímir, com a nomenclatura do Machado. A página do livro
  está marcada "a conferir" e ficou listada no REVISAR.

### 4. Revisão do que você mais erra

- **Como funciona:** o app guarda os acertos e os erros de cada estrutura (etapa 2). As que você errou mais do que
  acertou viram uma revisão.
- **Por onde abrir:**
  - na aba Teste, com o botão "Revisar o que mais erro (N)";
  - na tela de início, com o aviso "Você tem N estruturas para revisar… Revisar agora ›".
- **Como é o teste:** "Clique na estrutura", sorteando só entre elas, até 20. "Voltar ao teste completo" desliga a
  revisão.

### 5. Dicas na hora certa

- A frase "Arraste para girar…", no pé do modelo, some depois que você gira pela primeira vez e não volta nas
  próximas visitas.

## Conferido

- **Volta guiada:** os 5 passos no computador e no celular; ao terminar, fica marcada como feita.
- **Ficha:** no nervo oculomotor, 7 termos marcados e "Onde mais aparece" com a face 4a e três lições. No putame, o
  atalho "2b" abriu a fatia 2, face posterior, em foco, com o putame selecionado.
- **Revisão:** com a ACM errada no teste, o botão apareceu, a pergunta foi a ACM e "Voltar ao teste completo"
  desligou a revisão.
- **Glossário:** a lista aparece na aba Lições, e no celular o botão "Estudar" abre o painel cheio.
- Nenhum erro no console.

## Limites

- **"Onde mais aparece":** cobre as bolachas coronais e as lições. Ainda não inclui os níveis do corte do tronco nem o
  modo cerebelo.
- **Glossário:** marca só a primeira ocorrência de cada termo na ficha, para não poluir o texto.
- **Definições:** precisam da sua conferência no Machado, para pôr as páginas.

## Próxima etapa (5): aparência

- Sistema de design único: os painéis dos modos (cortes, tronco, cerebelo) no mesmo padrão.
- Ícones próprios.
- Tema claro.
- Transições entre modos.
