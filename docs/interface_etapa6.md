# Interface e aplicativo, etapa 6: revisão e publicação (10/12/2026)

Fecha o plano de `docs/interface_etapa0.md` (etapas 0 a 6).

## Acessibilidade

- **Nomes acessíveis:** nenhum botão, link ou campo visível ficou sem nome. Os botões só com ícone têm rótulo (por
  exemplo, "Início", "Fechar e voltar a explorar"), e as imagens têm `alt`.
- **Contraste** (mínimo de 4,5:1 para texto):
  - **tema escuro:** textos secundários a 7,9:1;
  - **tema claro:** o cinza dos textos secundários estava no limite (4,6:1) e foi escurecido (`--muted` #4d6572,
    cerca de 5,5:1); os links ficam em 5,3:1.
- **Idioma da página:** declarado como `pt-BR`, para o leitor de tela pronunciar certo.
- **Diálogos:** tela de início, busca e volta guiada marcados como modais (`aria-modal`).
  - O foco vai para o primeiro botão ou campo, e Esc fecha.
  - A busca também abre pela tecla /.
- **Movimento:** as animações se desligam com "reduzir movimento" (etapa 5).

## Telas testadas

- **Computador** (1400 × 860): portas, busca, painel recolhível, os três modos, temas claro e escuro.
- **Tablet** (768 × 1024): usa o layout de aplicativo, com o 3D em tela cheia, a barra inferior e a ficha que sobe.
- **Celular** (375 × 812): início, ficha que sobe, cortes em Números com a lista, tronco com o painel novo, volta
  guiada.

## Desempenho, medido de novo

A máquina estava mais lenta que na etapa 1. Para comparar de forma justa, medi a versão anterior às etapas de
interface (commit `d1a6ea0`) nas mesmas condições.

| | Antes (d1a6ea0) | Agora |
| --- | --- | --- |
| Modelo pronto, 1ª abertura (sem cache) | 5,6 s | 4,8 s |
| Modelo pronto, próximas aberturas | 5,6 s | 2,4 s |
| Quadros por segundo girando | 48 | 50 |
| Baixado na abertura | 10,7 MB | cerca de 4,3 MB |

**Dois problemas achados e corrigidos nesta revisão:**
- **Instalação do service worker:** começava assim que a página carregava, baixava 6 MB e disputava com a carga do
  modelo (a 1ª abertura chegou a 10,7 s). Agora ela começa alguns segundos depois de o modelo abrir.
- **Desfoque do fundo:** os painéis e a barra do modelo desfocavam o 3D por trás, o que custava GPU a cada quadro ao
  girar. Saiu; os painéis já são quase opacos.

## Créditos e documentos

- **Créditos:** a autoria própria passou a citar também o glossário, o ícone e a interface do aplicativo. CREDITS.md e
  `docs/fontes_e_licencas.md` foram regenerados (29 fontes, 26 assets, 514 arquivos, sem erro).
- **README:** como instalar no Android, no iPhone e no computador; o uso sem internet; e as novidades.
- **ESTADO.md:** atualizado.

## Atenção

**Abrir o HTML com duplo clique não funciona mais.**
- **Por quê:** desde a etapa 1, o córtex é um arquivo à parte, e o navegador não lê arquivos vizinhos aberto assim
  (`file://`).
- **O que funciona:** no GitHub Pages está tudo certo; localmente, basta servir a pasta com `node scripts/servidor.mjs`.
- **Arquivo único (feito em 10/12/2026):** `node scripts/arquivo_unico.mjs` gera `dist/mimir-arquivo-unico.html`, que abre
  com duplo clique, sem internet (ver README).

## Publicação

- **Envio:** commits `d1a6ea0` (coronais e plano) e `b00ae59` (interface e aplicativo) enviados ao GitHub; o Pages
  publicou o `b00ae59`.
- **Conferido no site público**
  (https://26011540-hub.github.io/atlas-3d-neuroanatomia/atlas-3d-neuroanatomia.html):
  - o app abre com a tela de início e o modelo carrega;
  - manifesto, ícones e córtex são servidos certo (córtex como `model/gltf-binary`);
  - a página está em contexto seguro (HTTPS).
- **Service worker: não deu para confirmar aqui.**
  - No navegador embutido do Claude, o registro no site público falha com "erro desconhecido ao buscar o script".
  - Porém o `sw.js` é servido certo (200, `application/javascript`) e é idêntico ao que funcionou no localhost
    (inclusive abrindo com o servidor desligado). O mais provável é uma restrição desse navegador embutido a service
    workers de sites externos.
- **Para conferir no seu Chrome (computador ou Android):**
  - abra o link;
  - em alguns segundos deve aparecer o ícone de instalar na barra de endereço e o botão "Instalar o app" na tela de
    início;
  - depois de instalar, desligue a internet e abra o app.
- **No iPhone:** Safari › Compartilhar › Adicionar à Tela de Início.

**Confirmado pelo autor (10/12/2026), no Chrome:** o app instalou e abriu sem internet. A falha do service worker era
só do navegador embutido do Claude.
