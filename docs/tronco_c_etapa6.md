# Parte C, tronco e bolachas: Etapa 6, qualidade visual (21/11/2026)

Roteiro: `docs/prompt_parte_c_tronco_bolachas.md`. Código: `src/js/14-cortes-tronco7-visual.js` (e um ajuste no editor
de contornos, `14-cortes-tronco6-contornos.js`). Capturas: `capturas/tronco-c-etapa6/`.

## O que mudou

### Fundo do corte em quatro botões

| Botão | O que mostra | Fonte e licença |
| --- | --- | --- |
| Modelo | O corte do modelo 3D com a paleta de livro (Etapa 4) | Mímir |
| RM T1 | A RM de 7 T a 250 µm, com os contornos do MASSP | Lüsebrink 2021 (CC0); MASSP 2.0 (CC BY 4.0) |
| Histologia | Corte do BigBrain no mesmo plano da RM, com os contornos do MASSP por cima | BigBrain 2015 (CC BY-NC-SA 4.0) |
| Esquema | Esquema limpo, no estilo de livro | Desenho do Mímir sobre os dados acima |

O **Esquema** desenha:
- fundo de papel e o tronco em bege com contorno escuro (a silhueta sai da própria RM);
- núcleos do MASSP com preenchimento claro e linha fina mais escura;
- IV ventrículo e aqueduto em azul claro, liso, com contorno;
- nas paradas, por cima, os contornos do Mímir (autoria própria e AAN v2.0), em linha contínua e sem permitir
  edição. O tracejado de "a revisar" fica só no editor.

### Janela da RM (só no fundo RM T1)

| Predefinição | O que faz |
| --- | --- |
| Padrão | A RM como foi gerada |
| Realçar substância branca | Escurece os tons médios do tecido: fibras e tratos ficam mais claros que os núcleos |
| Realçar núcleos | Abre a parte escura do tecido, onde fica a cinzenta, e satura a branca. Funciona melhor no mesencéfalo (rubro, substância negra). |
| Contraste alto | Janela do tecido inteiro (5 a 95 %), com o líquor preto |

- As predefinições se adaptam a cada corte: partem dos percentis do tecido no centro da imagem.
- Fora do "Padrão", a imagem recebe uma suavização leve, de 0,25 mm. Sem ela, a janela estreita só amplifica o
  ruído do T1.
- Há também ajuste manual de brilho (☀) e contraste (◐) e um botão "Zerar".

### Fundo histológico (BigBrain)

- **Download:** `full8_200um_2009b_sym.nii.gz` (156 MB, gzip íntegro), baixado com a sua permissão do FTP oficial do
  BigBrain para `data/raw/bigbrain2015/`, fora do git.
- **Licença:** CC BY-NC-SA 4.0, conferida no `License.txt` do FTP. Os autores e o DOI do artigo ainda estão escritos
  de memória.
- **Cortes:** `scripts/process/bigbrain_pilha.py` amostra o volume nos mesmos 133 planos da pilha da RM e grava
  `f_*_bb.webp` (2,1 MB no total), com a janela ajustada ao tecido do tronco em cada corte.
- **No app:** o botão "Histologia" liga sozinho quando o `pilha.json` tem a marca `fundo_bigbrain`. Aparecem bem o
  núcleo rubro e a substância negra, as fibras transversas e os núcleos da ponte e o núcleo olivar inferior pregueado.
- **Registro:** entrada no `sources.yaml` (asset `bolachas_tronco_bigbrain`, que herda a NC-SA) e nos créditos.
- **Capturas:** `5-histologia-coliculo-superior-e-ponte-alta.png` e `6-histologia-ponte-media-e-dec-lemniscos.png`.

### Correções

- **Contornos do editor:** ficavam deslocados da RM fora da vista dupla (Etapa 5). Agora acompanham a imagem também
  quando a janela muda de tamanho.

Sem erros no console. Ao sair do corte e voltar, o fundo e a janela escolhidos continuam valendo.

## Limites e decisões a confirmar

- **Realce de substância branca:** este T1 tem pouco contraste entre branca e cinzenta no tronco. As predefinições
  ajudam pouco na ponte, e a granulação que aparece é ruído da RM, não estrutura. É mais um motivo para o fundo
  histológico.
- **Silhueta do esquema:**
  - sai do limiar da RM e fica só com a peça ligada ao tronco;
  - na ponte, parte do cerebelo e dos pedúnculos cerebelares médios fica junto, porque estão de fato ligados ao
    tronco no corte;
  - no bulbo, a borda fica um pouco irregular.
- **Contornos do MASSP em degraus:** no esquema aparecem em degraus, porque os rótulos vêm de 0,25 mm. No colículo
  superior isso fica carregado. Dá para suavizar as bordas se você preferir.
- **Propostas não revisadas:** as propostas da Etapa 5 (pedúnculos cerebelares do modelo, por exemplo) aparecem no
  esquema mesmo sem revisão. Posso limitar o esquema aos contornos revisados e aos do AAN.
- **BigBrain, limites:**
  - é outro cérebro, registrado ao MNI pelo próprio projeto BigBrain. Os contornos do MASSP e do Mímir, que vêm da
    RM do Lüsebrink, ficam aproximados sobre ele. No colículo superior os núcleos rubros quase coincidem; na ponte e
    no bulbo a diferença é maior;
  - o volume está no MNI2009b simétrico, e a pilha no assimétrico: diferença de cerca de 1 mm no tronco;
  - a coloração é de corpos celulares: o córtex do cerebelo fica quase preto, e no tronco os núcleos aparecem mais
    escuros que os tratos. A janela de cada corte é ajustada ao tecido do tronco.
