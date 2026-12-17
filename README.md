# Mímir: Atlas 3D de Neuroanatomia

**DOI:** [10.5281/zenodo.25331068](https://doi.org/10.5281/zenodo.25331068)

**Autor: Gustavo de Castro Moreira** · © 2026 · código PolyForm Noncommercial 1.0.0, conteúdo próprio CC BY-NC-SA 4.0, uso não comercial (ver [LICENSE](LICENSE))

O Mímir é um atlas 3D interativo para estudo de neuroanatomia, criado por Gustavo de Castro Moreira, estudante de Medicina, com base em Ângelo Machado, *Neuroanatomia Funcional*, 4ª ed. Roda no navegador e pode ser instalado como aplicativo no celular e no computador, funcionando também sem internet.

*Sobre o nome:* na mitologia nórdica, Mímir guarda a fonte da sabedoria e da memória; depois de sua morte, Odin conserva sua cabeça e continua a consultá-la. Uma cabeça que guarda o conhecimento.

**Abrir no navegador:** https://26011540-hub.github.io/atlas-3d-neuroanatomia/

**Instalar como aplicativo:** no Android e no computador, abra o link no Chrome ou no Edge e toque em "Instalar o app" (na tela de início do Mímir) ou no ícone de instalar da barra de endereço. No iPhone e no iPad, abra no Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início". Depois da primeira visita, o app abre sem internet, com os modelos que você já tiver aberto naquele aparelho.

Para abrir o arquivo localmente, sirva a pasta com `node scripts/servidor.mjs` e abra http://localhost:8765/ (o córtex e os modelos são arquivos à parte; abrir o HTML com duplo clique não funciona mais).

**Arquivo único (abre com duplo clique, sem internet e sem servidor):** `node scripts/embutir_glb.mjs` e depois
`node scripts/arquivo_unico.mjs` geram `dist/mimir-arquivo-unico.html` (cerca de 27 MB), com three.js (de `vendor/`), o
córtex e todos os modelos embutidos. Não tem instalação como aplicativo nem guarda progresso entre navegadores; as fontes
do Google são usadas se houver internet, senão as do sistema. O arquivo não vai para o git (`dist/` é ignorado).

## O que tem
- Córtex real (malha de um cérebro, parcelação Desikan-Killiany), vista inflada e 19 sulcos selecionáveis.
- Núcleos da base, diencéfalo, sistema límbico e ventrículos (malhas reais), com o ventrículo lateral por partes; cápsulas interna, externa e extrema e claustro em lâminas; fórnice, hipófise (adeno e neuro) e vias ópticas em formas orgânicas.
- Tronco encefálico com 32 acidentes de superfície, inclusive o assoalho do IV ventrículo; modo Tronco isolado, com os pares cranianos sem ramos, com ramo de 2 cm ou com o trajeto inteiro.
- Cerebelo com 3 lobos, 17 lóbulos, 8 fissuras, pedúnculos, árvore da vida com lóbulos e lobos no corte sagital, núcleos na forma real (denteado em bolsa pregueada) e opção de separar o cerebelo do tronco.
- Vascularização: carótida interna em quatro partes (sifão), vertebral com a alça sobre o atlas, polígono de Willis, ramos corticais que se dividem até a periferia, ramos centrais, territórios, modo AVC, seios (inclusive marginal), veias emissárias e veias superficiais, profundas e da fossa posterior.
- 12 pares cranianos, núcleos por colunas funcionais, ramos e gânglios, vista do seio cavernoso.
- 11 grandes vias com setas de sentido e modo Lesão (déficits e campo visual).
- Pregas da dura-máter e medula cervical.
- Bolachas: os 12 cortes coronais do atlas da Unicamp em 3D, separados ou em foco, com as estruturas de cada face numeradas pelo gabarito, cores do atlas ou de peça real, teste por bolacha e link para a peça real no site da Unicamp.
- Cortes transversais do tronco (7 níveis, do mesencéfalo ao bulbo fechado) em 3D com esquema 2D ao lado, e cortes esquemáticos da medula cervical, torácica e lombar.
- Bisturi: clique para remover estruturas e ver o que está por baixo, com desfazer.
- Estudo: 27 lições guiadas com pinos numerados, nomes em português, latim e inglês, teste de identificação (estrutura, clique no modelo, artéria e lesão), rótulos ocultáveis.
- Aplicativo: tela de início com as portas de cada modo e "continuar de onde parei", navegação de aplicativo no celular (3D em tela cheia, barra inferior, ficha que sobe de baixo), busca em português, latim ou inglês, tema claro ou escuro, volta guiada na primeira visita.
- Didática: ficha com "onde mais aparece" (cortes e lições), glossário de termos marcado no texto, progresso guardado no aparelho e revisão das estruturas que você mais erra.

Fontes: Ângelo Machado, *Neuroanatomia Funcional*, 4ª ed. (texto) e Prometheus, *Cabeça e Neuroanatomia* (conferência e referência visual; nenhuma figura dos livros está no atlas).

Todas as fichas citam a fonte com a página; a conferência está em [docs/revisao_referencias.md](docs/revisao_referencias.md). O que é esquemático no desenho aparece na ficha como "Limite do modelo". Modelo idealizado e simétrico: serve para posição e relações, não para medidas.

## Como editar
A fonte fica em `src/` (HTML, CSS e o JavaScript dividido em partes numeradas); o arquivo final é gerado com:

```bash
cd scripts && npm install && cd ..
node scripts/embutir_glb.mjs
```

Detalhes da conversão das malhas em [scripts/LEIAME.md](scripts/LEIAME.md); estado do projeto e convenções do código em [ESTADO.md](ESTADO.md).

## Créditos e licença
- Malhas 3D: **Brain for Blender**, de Anderson M. Winkler ([brainder.org](https://brainder.org/brain-for-blender/)), licença [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). As malhas foram decimadas, recoloridas e espelhadas para este atlas.
- Cerebelo: superfície de **Sereno et al.**, PNAS 2020;117:19538-19543, [doi:10.1073/pnas.2002896117](https://doi.org/10.1073/pnas.2002896117); dados [cerebmap20](https://mri.sdsu.edu/sereno/cereb/data), com permissão do autor.
- Textos: resumos a partir de Ângelo Machado, *Neuroanatomia Funcional*, 4ª ed. (Atheneu), com capítulo e página citados em cada item. O livro não está incluído neste repositório.
- Programas: [three.js](https://threejs.org) r128 (MIT) e [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT).

Licenças (detalhes em [LICENSE](LICENSE)): **código sob PolyForm Noncommercial 1.0.0** ([LICENSE-CODE](LICENSE-CODE)), desde 12/12/2026 (as versões anteriores saíram sob MIT); **textos, rótulos e esquemas de autoria própria sob [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt_BR)**; cada modelo de terceiros segue a licença da sua fonte ([CREDITS.md](CREDITS.md) e [docs/fontes_e_licencas.md](docs/fontes_e_licencas.md)). Como há fontes de uso não comercial, o atlas completo só pode ser usado e redistribuído para fins não comerciais. Quem reutilizar deve citar o autor (Gustavo de Castro Moreira, com o link deste repositório) e cada fonte. O código foi escrito com o auxílio de inteligência artificial (Claude, da Anthropic), sob a direção do autor.

## Como citar
MOREIRA, Gustavo de Castro. *Mímir*: atlas 3D de neuroanatomia. Versão 1.0.0. [S. l.]: Zenodo, 2026. Aplicativo web. DOI: https://doi.org/10.5281/zenodo.25331068. Disponível em: https://26011540-hub.github.io/atlas-3d-neuroanatomia/. Acesso em: dia mês ano.
