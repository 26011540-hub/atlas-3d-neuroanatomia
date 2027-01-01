# vendor/

Cópias locais das bibliotecas usadas pelo Mímir, no site e no arquivo único (`scripts/arquivo_unico.mjs`).
Desde 12/12/2026 o site não carrega programa de servidor externo: estas cópias são idênticas às do CDN (SHA-384 comparado).

| Arquivo | Origem | Licença |
| --- | --- | --- |
| `three.min.js` | three.js r128, https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js | MIT (Three.js Authors) |
| `GLTFLoader.js` | three.js r128, https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js | MIT (Three.js Authors) |
| `meshopt_decoder.js` | three.js r128 (meshoptimizer), https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/meshopt_decoder.js | MIT (Arseny Kapoulkine) |
| `fontes/bricolage-grotesque.woff2` | Bricolage Grotesque (variável, latin), Google Fonts, https://fonts.google.com/specimen/Bricolage+Grotesque | SIL OFL 1.1 (The Bricolage Grotesque Project Authors), texto em `fontes/OFL-bricolagegrotesque.txt` |
| `fontes/source-sans-3.woff2` e `fontes/source-sans-3-italico.woff2` | Source Sans 3 (variável, latin, normal e itálico), Google Fonts, https://fonts.google.com/specimen/Source+Sans+3 | SIL OFL 1.1 (Adobe), texto em `fontes/OFL-sourcesans3.txt` |

Bibliotecas baixadas em 10/12/2026, com a autorização do autor do Mímir. Os avisos de licença estão no cabeçalho de cada arquivo.
Letras baixadas em 24/12/2026, com a autorização do autor, sem modificação. A licença OFL de cada família está ao lado, em `fontes/`.

- `maos/`: MediaPipe Hand Landmarker 0.10.18, do Google (Apache 2.0, `maos/LICENSE`), usado no Modo Mãos. O leitor é `maos-leitor-cc74a7a8.js`, na raiz.
