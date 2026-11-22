# Prompt para o Claude Code — Mímir, Parte C: Tronco encefálico e "bolachas"

> Cole tudo abaixo da linha no Claude Code e anexe junto as imagens de inspiração e os PDFs dos livros.
> Trabalhe por etapas e pare ao fim de cada uma para eu aprovar.

---

## Antes de tudo: organizar os anexos

Junto com este prompt eu anexei **imagens de inspiração** e **PDFs de livros**. Antes de qualquer outra coisa:

1. Salve as imagens em `docs/inspiracao/` e os PDFs em `docs/referencias/` (crie as pastas se não existirem).
2. Coloque as duas pastas no `.gitignore`: os livros são material protegido por direitos autorais e servem só de consulta local, não podem ir para o repositório nem para o atlas publicado.
3. Me liste o que recebeu (nome de cada imagem e de cada livro, com autor e edição) para eu confirmar que nada ficou faltando.

## Objetivo

Reformular o módulo de **tronco encefálico e cortes transversais ("bolachas")** do Mímir para ficar **mais fluido, mais didático e visualmente melhor**, mantendo todas as regras de fontes e licenças já definidas (`data/sources.yaml`, `CREDITS.md`, nada do Cerebrarium, separar material de terceiros e autoria própria).

## Referências que você deve usar

1. **Imagens de inspiração** em `docs/inspiracao/`. Analise cada uma e me devolva uma lista curta do que vale adotar: paleta, espessura de contorno, como os rótulos aparecem, como a profundidade é sugerida, como o ventrículo aparece no corte. Use-as **só como referência de estilo**; não copie nem recorte as imagens para dentro do atlas.
2. **Livros** em `docs/referencias/` (Machado — *Neuroanatomia Funcional*; Duus — *Diagnóstico Topográfico em Neurologia*; e outros que eu colocar). Use-os para escrever as descrições e explicações:
   - escreva **com suas próprias palavras**, em português, em linguagem de estudante de Medicina; **nunca copie trechos nem reproduza figuras** dos livros;
   - cada texto termina com a referência (autor, obra, edição, capítulo/página), salva também no `sources.yaml` como `tipo: referência bibliográfica`;
   - se os livros divergirem, mostre as duas versões e me pergunte.

## Etapa 1 — Diagnóstico do módulo atual

Mostre como está hoje: quais níveis de corte existem, de onde vem cada contorno (hoje só MASSP sobre o T1 do Lüsebrink), desempenho (FPS, tempo de carregamento) e os pontos que travam ou ficam confusos. Proponha o plano das etapas seguintes com base nas imagens de inspiração. **Pare.**

## Etapa 2 — Fluidez

1. **Navegação contínua:** além dos níveis clássicos fixos, um controle deslizante que percorre o tronco inteiro de forma contínua (do diencéfalo à decussação das pirâmides), com transição suave entre cortes. Os níveis clássicos ficam como "paradas" marcadas no controle: colículo superior, colículo inferior, istmo, ponte alta, ponte média, ponte baixa/VI–VII, bulbo alto (oliva), bulbo médio, decussação dos lemniscos, decussação das pirâmides.
2. **Vista dupla sincronizada:** à esquerda, o tronco em 3D com um plano translúcido marcando a altura do corte; à direita, a bolacha em 2D. Mover um atualiza o outro, com animação de câmera suave.
3. **Desempenho:** pré-carregar os cortes vizinhos, texturas comprimidas, LOD nas malhas, nenhum travamento ao arrastar. Meta: 60 FPS num notebook comum; me mostre a medição antes e depois.

## Etapa 3 — Profundidade: ventrículos "vazados" nas bolachas

1. Cada bolacha deve ter **espessura** (uma fatia de ~2–4 mm, ajustável), não ser um plano chapado.
2. O **aqueduto do mesencéfalo e o IV ventrículo** aparecem **vazados**: um buraco real na fatia por onde se enxerga o molde ventricular em 3D continuando acima e abaixo, em azul translúcido, com sombreamento de profundidade (ambient occlusion ou gradiente) para dar ideia de túnel/cavidade. Use os ventrículos do MASSP 2.0 e do Lüsebrink (fs) já presentes; registre no manifesto.
3. Modo **"bolacha em 3D"**: a fatia pode ser girada levemente (inclinação de 10–30°) para mostrar que é um bloco com espessura, com as estruturas atravessando a fatia (tratos como tubos cortados, núcleos como volumes cortados).
4. Opcional, se ficar leve: modo "pilha", com várias bolachas espaçadas ao longo do tronco, como um modelo de cortes seriados.

## Etapa 4 — Didática

1. **Código de cores funcional dos núcleos dos nervos cranianos** (colunas): eferente somático geral, eferente visceral especial (branquial), eferente visceral geral, aferente visceral (geral/especial), aferente somático geral, aferente somático especial. Legenda fixa e consistente em todo o atlas. Confira a classificação nos livros e cite.
2. **Vias com cor por sistema:** ascendentes em tons frios (lemnisco medial, espinotalâmico/lemnisco espinal, lemnisco lateral, pedúnculo cerebelar inferior/superior), descendentes em tons quentes (trato corticoespinal/pirâmide, corticonuclear, rubroespinal, tetoespinal); fascículo longitudinal medial com cor própria.
3. **Camadas liga/desliga:** contorno do tronco, substância cinzenta e branca, núcleos de nervos cranianos, outros núcleos (rubro, substância negra, olivas, núcleos pontinos, grácil/cuneiforme), tratos, ventrículos, vasos (se já houver), rótulos.
4. **Rótulos inteligentes:** linhas de chamada que não se sobrepõem; níveis de detalhe ("essencial" para a prova, "completo" para revisão); ao passar o mouse, destaque da estrutura e do nome; ao clicar, painel com:
   - nome (latim, português; inglês como sinônimo),
   - o que é e função (2–4 frases, das referências),
   - **correlação clínica** curta (ex.: síndromes de Weber, Benedikt, Millard-Gubler, Wallenberg — cada uma ligada às estruturas lesadas, que acendem juntas no corte),
   - em que outros níveis a estrutura aparece (atalhos para ir até lá).
5. **Modo "seguir a via":** escolher uma via e ver o trajeto dela acender em todos os níveis, com a decussação marcada.
6. **Modo estudo/quiz:** esconder rótulos e pedir para identificar estruturas clicando, com feedback imediato e explicação.
7. **Orientação sempre visível:** mini-ícone mostrando ventral/dorsal, direita/esquerda, e a altura do corte no tronco.

## Etapa 5 — Contornos dos núcleos e tratos (item 12)

Sim: vamos acrescentar os núcleos dos nervos cranianos e os tratos que o MASSP não cobre, numa camada **"Mímir — autoria própria"**, desenhados por mim e por você e conferidos nas referências. Faça assim:

1. **Pesquise e use como base atlas abertos**, respeitando a licença de cada um:

| Referência | Uso permitido no Mímir |
|---|---|
| **Harvard Ascending Arousal Network Atlas v2.0** (Edlow et al., Dryad doi 10.5061/dryad.zw3r228d2): locus cerúleo, rafe, substância cinzenta periaquedutal, área tegmentar ventral, núcleo pedunculopontino, parabraquial etc. em MNI 1 mm | Verifique a licença no Dryad (normalmente CC0). Se for CC0 ou CC BY, pode virar contorno/malha com crédito |
| **Coulombe et al. 2021**, *A Topographic Atlas of the Human Brainstem* (Front. Neuroanat., CC BY): 45 pranchas histológicas (Nissl + Luxol) com núcleos e tratos delineados | Referência principal para desenhar os contornos. Por ser CC BY, figuras podem ser adaptadas com crédito; prefira redesenhar no estilo do Mímir |
| **Agostinelli et al. 2023**, *Human Brainstem and Cerebellum Atlas* (J Neurosci, CC BY): 7 T de 200 µm com histologia pareada | Referência para posição dos núcleos sobre RM; pode adaptar com crédito |
| **Brainstem Navigator** (Bianciardi, NITRC): 31 núcleos do tronco em 7 T | **Somente consulta privada para conferir posição.** A licença proíbe distribuir os arquivos ou qualquer informação derivada deles fora da instituição. **Não pode entrar no atlas, nem convertido em contorno.** |
| **NextBrain** (Casamitjana et al., Nature 2025) | Artigo CC BY-NC-ND. Verifique a licença do próprio atlas; se for ND, só consulta, sem derivar contornos |
| Machado, Duus, Duvernoy, Paxinos e outros livros | Somente consulta. Redesenhe; não decalque figuras |

2. **Fluxo de desenho:**
   - para cada nível clássico, proponha os contornos (vetores SVG) sobre o T1 de 250 µm do Lüsebrink, com base nas referências abertas acima;
   - registre para cada contorno: `fonte_de_referencia`, `nível`, `confiança` (alta/média/baixa) e `revisado_por_gustavo: false`;
   - me mostre nível por nível para eu corrigir; só depois de eu aprovar marque `revisado_por_gustavo: true`;
   - deixe uma ferramenta simples de edição de contornos (arrastar pontos, salvar SVG) para eu ajustar e para eu importar os meus desenhos feitos à mão (foto/scan → vetorização → ajuste).
3. **Interpolação 3D:** a partir dos contornos aprovados nos vários níveis, gere volumes 3D suaves dos núcleos e tratos (interpolação entre cortes), para que eles apareçam também no tronco 3D e atravessem a fatia na Etapa 3. Marque como "reconstrução esquemática Mímir".
4. **Estilo dos contornos:** linha limpa, espessura constante, preenchimento semitransparente na cor da coluna funcional, sem serrilhado; aspecto de esquema de livro sobre a RM real.

## Etapa 6 — Qualidade visual geral

- Fundo do corte com três opções: RM T1 Lüsebrink (CC0), aspecto histológico BigBrain (NC-SA) e modo "esquema limpo" (só contornos coloridos sobre fundo neutro, estilo livro).
- Ajuste de contraste/janela da RM com predefinições ("realçar substância branca", "realçar núcleos").
- Tipografia e paleta seguindo o sistema de design do Mímir e o que for aprovado das imagens de inspiração.

## Etapa 7 — Revisão

1. Checar que todo contorno, malha e texto tem entrada no `sources.yaml` e aparece nos créditos.
2. Listar os textos escritos com base nos livros, com as referências, para eu revisar o conteúdo.
3. Atualizar `docs/fontes_e_licencas.md` com as novas fontes (AAN, Coulombe, Agostinelli) e deixar registrado que o Brainstem Navigator foi usado só como consulta e não está no atlas.
4. Screenshots de cada nível nos três modos de fundo, para eu aprovar.
