# Interface e aplicativo, etapa 5: aparência (10/12/2026)

Plano: `docs/interface_etapa0.md`. Capturas: `capturas/interface-5/`. Código: `src/js/14-hz3-aparencia.js` e o fim
de `src/estilo.css`.

## O que mudou

### 1. Um padrão só para os painéis dos modos (captura 1)

- **Cabeçalho igual nos três painéis** (tronco, cerebelo e cortes):
  - ícone do modo e título;
  - "Opções" para recolher (o painel do tronco ganhou o seu, que antes não tinha);
  - **×** para fechar e voltar a explorar, no lugar do antigo botão "Voltar a explorar".
- **Mesmo estilo ("HUD")** em tudo o que fica por cima do modelo: os painéis, o corte 2D do tronco, a legenda, a barra
  do bisturi e o esquema da altura do corte.
  - É escuro, translúcido e desfocado atrás, com bordas e botões arredondados iguais.
  - O botão ligado fica azul-petróleo.
- **Por que sempre escuro:** o palco é escuro nos dois temas, para dar contraste ao 3D, então o HUD também é.

### 2. Ícones e nomes nos modos

- **Ícones:** os botões de modo ganharam ícones próprios (Explorar, Cortes, Tronco e medula, Cerebelo), os mesmos da
  barra de baixo e das portas da tela de início.
- **"Cortes" em vez de "Bolachas":** na barra do modelo, o botão agora se chama "Cortes", como na navegação de baixo. O
  painel se chama "Cortes coronais", e a dica do botão continua dizendo que são as bolachas.

### 3. Tema claro, escuro ou automático (capturas 2 e 3)

- **Onde escolher:** na tela de início, com os botões Automático, Claro e Escuro. "Automático" segue o sistema.
- **Sem piscar:** a escolha fica guardada no aparelho e é aplicada antes de a página desenhar.
- **Cor do sistema:** a cor da barra do celular acompanha o tema.

### 4. Movimento

- Os painéis entram com um leve deslizar.
- Na troca de modo, o 3D esmaece e volta.
- A tela de início aparece com um fade.
- Tudo isso se desliga sozinho para quem pediu "reduzir movimento" no sistema.

### 5. Tela de carregamento (captura 4)

- **O que mostra:** o logo, a barra de progresso e o que está acontecendo:
  - "Carregando o córtex… 63%";
  - depois "Montando o encéfalo…".
- **Primeira visita:** avisa que demora um pouco mais, porque é quando o app calcula e guarda a geometria.

## Conferido

- **Os três painéis:** cabeçalho com um "Opções" só; o × fecha cada modo e volta a explorar.
- **Temas:**
  - claro na tela de início e no Explorar;
  - escuro, que é o padrão do sistema aqui.
- **Carregamento:** a tela aparece com o banco local vazio.
- **Celular:** o painel do tronco tem o mesmo cabeçalho.
- Nenhum erro novo no console. O "ERR_FAILED" que aparece é de uma carga anterior, quando reiniciei o servidor local.

## Decisões para você

- **"Cortes" ou "Bolachas":** troquei o nome do botão para "Cortes", para combinar com a barra de baixo. Se preferir
  manter "Bolachas" em tudo, troco nos dois lugares.
- **Palco escuro também no tema claro:** mantive assim, porque o 3D fica mais legível. O claro muda os painéis, a tela
  de início e as fichas.

## Próxima etapa (6): revisão e publicação

- Acessibilidade: teclado, contraste e leitor de tela.
- Testes nos três tamanhos de tela.
- Desempenho medido de novo.
- Commit, envio ao GitHub (Pages) e teste da instalação no seu celular.
