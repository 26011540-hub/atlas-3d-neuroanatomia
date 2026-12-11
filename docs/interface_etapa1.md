# Interface e aplicativo, etapa 1: otimização (10/12/2026)

Plano: `docs/interface_etapa0.md`. A etapa 0 (commit da reforma das coronais) foi feita: `d1a6ea0`, só local, sem
envio.

## O que mudou

### 1. O córtex saiu de dentro do HTML

- **Antes:** a malha do córtex (3,3 MB) ia embutida no HTML como texto base64. Isso ocupava 4,5 MB e tinha de ser
  baixado de novo a cada mudança no código.
- **Agora:** o app busca `dados_brainder/cortex.glb`, que já está no repositório, como arquivo binário.
  - O navegador guarda o córtex à parte, e uma mudança no código não obriga a baixá-lo de novo.
  - A tela de abertura mostra o progresso real ("Carregando a malha do córtex… 63%").
- **HTML:** 5,2 MB → **0,86 MB**.

### 2. Modelos pesados só quando usados

| Modelo | Antes | Agora |
| --- | --- | --- |
| Territórios arteriais do atlas JHU (0,9 MB) | baixado na abertura | quando você liga "Territórios arteriais" ou o modo AVC |
| Cerebelo real com folhas (2,2 MB) | baixado logo depois da abertura | quando a câmera chega perto do cerebelo |

- **Total baixado na abertura:** 10,7 MB → **6,6 MB** (−39%).
- **Num celular em 4G** (cerca de 10 Mbit/s): cerca de 3,5 s a menos só de download. Essa é uma estimativa pelo
  tamanho, não uma medida.

### 3. Cálculo guardado no aparelho

A cada abertura, o app refinava e suavizava a malha do cerebelo e a do tronco, classificava os lóbulos e os
acidentes da superfície e dividia tudo em peças. Isso custava de 2,5 a 3,5 s no computador, e mais no celular.

- **O que mudou:** o resultado agora fica guardado no próprio navegador (IndexedDB), e as próximas aberturas pulam o
  cálculo.
- **Conferido:** a geometria lida da memória é idêntica à calculada (mesma soma de controle de posições, cores e
  peças, nos dois casos).
- **Quando se refaz:** se a malha, o tipo de tela (toque ou mouse) ou a versão do cálculo mudarem, a chave muda e o
  cálculo é refeito uma vez.

| Bloco | 1ª abertura | Próximas |
| --- | --- | --- |
| Cerebelo | 2,0 a 2,4 s | 0,2 a 0,3 s |
| Tronco | 0,9 a 1,3 s | 0,08 s |
| **Modelo pronto** (do início da página) | 4,1 a 4,5 s (antes, 4,6 a 5,1 s) | **1,0 s** |

As medidas são deste computador, com o painel do navegador à vista. Variam de uma vez para outra porque a máquina
estava com outras cargas. Por isso comparei a versão anterior e a nova alternadamente.

### 4. Desenho

- **Computador:** girando o modelo, o app ficou em **58 quadros por segundo**, com 95% dos quadros em até 17 ms.
  Aqui o desenho não é o gargalo.
- **Celular:** a vista inicial tem 1,48 milhão de triângulos. Os que mais pesam são o cerebelo real (412 mil, já na
  versão leve) e as artérias do TopBrain (ACM, 124 mil; carótida interna, 90 mil). No celular isso pode pesar.
  Proponho medir num aparelho de verdade na etapa 6. Se precisar, faço uma versão mais leve das artérias só para
  telas de toque, sem mexer no computador.

## Conferido

- Abertura com o banco local vazio, que calcula e guarda.
- Abertura com o banco preenchido, que lê o que foi guardado.
- Bolachas coronais (fatia em foco, rótulos, corte 9).
- Tronco e medula.
- Modo cerebelo.
- Territórios, que baixam o JHU ao ligar.
- Aproximar do cerebelo, que baixa as folhas.
- Nenhum erro no console.

## Conectores e plugins novos

- **Ativos na sua conta, mas não carregados nesta sessão:** Superpowers, Frontend Design e Playwright. Eles devem
  aparecer numa sessão nova do Claude Code.
- **Firecrawl:** está ativo aqui. Vou usá-lo na etapa 2 para conferir a documentação atual de PWA e service worker
  (instalação no iPhone e no Android, cache offline no GitHub Pages).
- **PostHog** (estatísticas de uso): não liguei. Mandar dados de uso de estudantes para um serviço de fora exige a sua
  decisão e um aviso de privacidade no app.

## Próxima etapa (2): aplicativo

- Manifesto e ícones, para instalar no celular e no computador.
- Service worker, para funcionar sem internet.
- three.js e fontes servidos pelo próprio site.
- Progresso do estudo guardado no aparelho.
