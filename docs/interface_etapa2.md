# Interface e aplicativo, etapa 2: o Mímir como aplicativo (10/12/2026)

Plano: `docs/interface_etapa0.md`. Capturas: `capturas/interface-2/`.

## Pesquisa (Firecrawl)

Conferi os requisitos atuais de instalação (MDN, OpenPWA e guias de 2026):
- **Android e computador (Chrome, Edge):**
  - manifesto com nome, ícones de 192 e 512 px, `start_url` e `display: standalone`;
  - service worker;
  - HTTPS (o GitHub Pages já serve assim).
- **iPhone e iPad:**
  - não há pedido automático de instalação: é sempre Compartilhar › Adicionar à Tela de Início;
  - no iOS 26, todo site adicionado assim já abre como aplicativo;
  - o `apple-touch-icon` define o ícone.

## O que mudou

### Instalável

- **Manifesto** (`manifest.webmanifest`):
  - nome "Mímir: Atlas 3D de Neuroanatomia" (curto: "Mímir");
  - abre em tela cheia, sem a barra do navegador;
  - cor do sistema no azul-petróleo do app;
  - categorias educação e medicina.
- **Ícone próprio** (`icones/mimir.svg`, autoria do Mímir):
  - um encéfalo em perfil cortado por um plano azul, a ideia das bolachas;
  - versões PNG de 180, 192 e 512 px e uma "maskable", para Android, que recorta o ícone em círculo.
- **Botão "Instalar o app"** ao lado do nome Mímir:
  - no Android e no computador, abre a instalação do próprio navegador;
  - no iPhone e no iPad, mostra o caminho (Compartilhar › Adicionar à Tela de Início);
  - some quando o app já está instalado.

### Funciona sem internet

O service worker guarda o app no aparelho:

| O quê | Quando |
| --- | --- |
| Página, córtex, ícones e os modelos da abertura | na primeira visita |
| three.js, carregador de modelos e fontes (vêm de CDN) | na primeira visita: daí em diante, cópia local |
| Os demais modelos (cortes da RM, cerebelo com folhas, vias, territórios…) | na primeira vez que são usados |
| Tudo de uma vez (19 MB, 513 arquivos) | com o botão "Guardar tudo para usar sem internet" |

- **Atualização:**
  - a página sempre busca a versão nova quando há internet;
  - os modelos atualizam em segundo plano;
  - cada build gera uma versão nova do service worker, e as cópias antigas da página são apagadas.

**Sobre o three.js e as fontes:** copiar esses arquivos para o repositório seria um download, que você teria de
autorizar. O service worker resolve sem isso: guarda a cópia que o CDN entrega. A diferença é que a primeira visita
de cada aparelho ainda precisa de internet, o que acontece de qualquer forma.

### Progresso do estudo, guardado no aparelho

- **O que fica guardado:** as lições abertas e os acertos e erros por estrutura, em todos os testes (atlas, bolachas e
  tronco).
- **Onde:** só neste aparelho (`localStorage`); nada sai do navegador.
- **Para quê:** é a base da revisão "o que eu mais erro" da etapa de didática.

## Conferido

- **Service worker:** ativo e controlando a página; guardou 16 arquivos do núcleo, as 3 bibliotecas e os modelos da
  abertura.
- **Sem internet:** com o servidor local desligado, o app abriu inteiro, com o modelo pronto, a interface, as fontes
  e o three.js, e sem erros no console (captura 1).
- **"Guardar tudo":** guardou os 513 arquivos e mostrou "Pronto: o Mímir inteiro funciona sem internet neste aparelho"
  (captura 2).
- **Progresso:** uma resposta no teste das bolachas ficou registrada.
- **Ainda não testado:** a instalação de fato. O navegador deste painel não oferece instalação. Fica para quando estiver
  publicado no GitHub Pages: instalar no seu celular e no computador (etapa 6, ou antes se você enviar).

## Arquivos novos

- `manifest.webmanifest`, `sw.js` (gerado), `offline.json` (gerado) e `icones/` (SVG e PNG).
- `src/sw.js`: fonte do service worker.
- `src/js/14-a-progresso.js`.
- `scripts/servidor.mjs`: tipos de arquivo novos e a rota local que grava os ícones.

## Próxima etapa (3): nova estrutura da interface

- Tela de início com as portas.
- Barra inferior no celular.
- Ficha que sobe de baixo.
- Camadas em linguagem de estudante.
- Busca sempre à mão.
- Mesmo padrão em todos os modos.
