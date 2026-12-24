# Sombra dos sulcos e das folhas, calculada no Blender (24/12/2026)

## O que mudou
- **Cerebelo:** as folhas e fissuras têm sombra própria. Antes a cor era única e o relevo dependia só da luz da câmera.
- **Córtex:** o fundo dos sulcos recebe a sombra calculada por raios (Cycles), no lugar do tom estimado pela profundidade.
- **Vista inflada:** continua com o tom de profundidade antigo, guardado no canal verde da cor.
- Nas cores didáticas (lóbulos, lobos, zonas) a sombra é mais leve, para a cor continuar legível.

## O que não mudou
Posições, normais, índices e nomes das malhas. No `cortex.glb`, só o atributo COLOR_0 é diferente (conferido byte a byte).
A sombra é gravada antes, então não há cálculo novo por quadro. O download cresce no máximo cerca de 0,5 MB (cerebelo).

## Como refazer
`node scripts/process/cerebelo_vertices.mjs <pasta>`, depois `python scripts/process/oclusao_blender.py <pasta>` (cerca de 6 min)
e `node scripts/embutir_glb.mjs`.

## Limites
- Cada hemisfério e o cerebelo são calculados sozinhos: não há sombra de uma peça sobre a outra, porque elas podem ser ocultadas.
- Tronco, núcleos, vasos e nervos ainda não têm essa sombra.
- Testado em navegador sem placa de vídeo, no tamanho de computador. Não testado em celular real.
