# Interface e aplicativo, etapa 3: nova estrutura da interface (10/12/2026)

Plano: `docs/interface_etapa0.md`. Capturas: `capturas/interface-3/`. Código: `src/js/14-hz-casca.js` e o fim de
`src/estilo.css`. A casca só move os controles que já existiam (os eventos continuam valendo); nada dos modos foi
reescrito.

## O que mudou

### 1. Tela de início (capturas 1 e 2)

- **Portas grandes**, cada uma com ícone e uma frase:
  - Explorar o encéfalo;
  - Cortes coronais;
  - Tronco e medula;
  - Cerebelo;
  - Lições;
  - Teste rápido.
- **"Continuar de onde parei"**: aparece em destaque e lembra o último modo usado e quantas respostas você já deu no
  teste.
- **Revisão:** avisa quantas estruturas há para revisar (as que você mais errou).
- **Instalar o app** e **Guardar tudo para usar sem internet** passaram a ficar aqui.
- **"Abrir sempre por esta tela"**: dá para desligar.
- **Como reabrir:** botão de casa na barra do modelo (computador) ou "Início" na barra de baixo (celular). Esc fecha.

### 2. No celular, cara de aplicativo (capturas 3 a 5)

- **3D em tela cheia:** o encéfalo ocupa a tela inteira.
- **Barra inferior fixa:** Início · Explorar · Cortes · Estudar · Buscar. O botão do modo ativo fica aceso.
- **Painel que sobe de baixo**, como nos apps de mapa:
  - recolhido, mostra só o nome da estrutura;
  - ao tocar numa estrutura, sobe até a metade com a ficha;
  - a alça (o tracinho no topo) abre até cheio, arrastando ou tocando.
- **Barra de modos de cima:** sai no celular, porque a navegação está embaixo e na tela de início. As vistas e as
  ferramentas continuam.
- **Bolachas no celular:** abrem em "Números", porque com tela estreita as colunas de nomes deixavam o corte
  minúsculo. A lista numerada fica no painel de baixo. Se você escolher outro modo de rótulo, a sua escolha passa a
  valer.

### 3. No computador

- **Barra do modelo:** botões **Início**, **Buscar** e **Painel**. "Painel" recolhe o painel lateral e dá a tela toda
  ao 3D.

### 4. Busca em qualquer modo (captura 6)

- **Como abrir:** botão Buscar, ou a tecla **/**.
- **O que aceita:** português, latim ou inglês, sem precisar de acento ("putam", "hippocampus", "nervo facial",
  "acm"). Enter abre o primeiro resultado.
- **Ao escolher:** volta ao Explorar, liga o grupo da estrutura se estiver desligado, seleciona e abre a ficha.
- **Limite:** algumas estruturas não têm o nome em latim cadastrado (por exemplo, o núcleo rubro). Nesses casos, só o
  nome em português encontra.

### 5. Camadas em linguagem de estudante (captura 7)

| Seção | O que tem |
| --- | --- |
| O que ver | Os grupos de estruturas, com Ligar tudo, Desligar tudo e Restaurar |
| Atalhos | Cartões com vistas prontas: polígono de Willis, tronco com nervos e núcleos, tronco e medula, seio cavernoso, grandes vias, separar o cerebelo. Logo abaixo, o caminho do líquor |
| Para estudar | Territórios, modos AVC e lesão, circuitos (Papez e alças), pares cranianos, hemisférios, transparência, idioma, sulcos, rótulos |
| Avançado: fonte dos modelos (fechado) | De onde vem cada parte: desenho do Mímir ou dados reais |

Os nomes técnicos ficaram claros no "Avançado":
- "Esquema" virou "Desenho";
- "MASSP" virou "RM real (MASSP)";
- "HCP1065" virou "Fibras reais (HCP)";
- "TopBrain" virou "Reais (TopBrain)";
- "Atlas JHU" virou "Atlas (JHU)".

## Conferido

- **Computador** (1400 × 860):
  - as portas abrem os modos;
  - a busca seleciona o putame;
  - "Painel" recolhe e devolve (o 3D vai de 946 para 1336 px de largura);
  - "Lições" abre a aba certa.
- **Celular** (375 × 812):
  - "Continuar" abre o modo;
  - tocar num giro sobe a ficha até a metade;
  - "Cortes" abre as bolachas em Números, com a lista na ficha.
- Nenhum erro no console.

## O que fica para as próximas etapas

- **Padrão único nos painéis dos modos** (cortes, tronco, cerebelo): o roteiro da etapa 3 previa isso. Os painéis
  continuam cada um com o seu arranjo de botões, agora só dentro da nova casca. A unificação visual entra na
  **etapa 5 (aparência)**, junto com os ícones e o sistema de design.
- **Ficha padronizada, volta guiada, revisão "o que mais erro" e glossário:** etapa 4 (didática).
