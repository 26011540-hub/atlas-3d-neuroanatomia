// Gera icones/mimir.svg (desenho próprio do Mímir; estilo inspirado em marcas geométricas, sem copiar nenhuma).
// Uso: node scripts/gerar_icone.mjs   (paleta M2: fundo escuro, traço cor de osso, disco e medula em ferrugem)
// Marca geométrica do Mímir. Crânio de frente, inteiro da metade para baixo; a calota foi aberta
// (linha de serra em zigue-zague) e mostra o encéfalo em giros desenhados como um meandro. Barba viking em fios
// retos; o fio do meio é a medula, na cor de destaque.
import fs from 'node:fs';
const [FUNDO, TINTA, DISCO, ACENTO, SAIDA, JUNTA] = process.argv.slice(2).length ? process.argv.slice(2) : ['#10181b', '#e7e0d2', '#7a2e26', '#c4553b', '../icones/mimir.svg', 'round'];
const esp = (pts) => pts.map(p => p.join(' ')).join(' L');
const esp2 = pts => 'M' + esp(pts);
const esq = pts => pts, dir = pts => pts.map(([x, y]) => [512 - x, y]);
const linha = (pts, w = 16, c = TINTA) => `<path d="${esp2(pts)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="miter" stroke-linecap="square"/>`;
const linhaE = (pts, w = 16, c = TINTA) => `<path d="${esp2(pts)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="${JUNTA}" stroke-linecap="${JUNTA === 'round' ? 'round' : 'square'}"/>`;
const forma = (pts, c = TINTA) => `<path d="${esp2(pts)} Z" fill="${c}"/>`;
const par = (fn, pts, ...r) => fn(esq(pts), ...r) + fn(dir(pts), ...r);

// encéfalo: contorno de cada hemisfério e um meandro de giros dentro
const hem = [[248, 204], [248, 76], [214, 74], [182, 84], [158, 104], [142, 132], [136, 166], [138, 204]];
const giro1 = [[224, 84], [224, 114], [196, 114], [196, 96]];
const giro2 = [[164, 124], [192, 140], [222, 140], [222, 168]];
const giro3 = [[140, 172], [170, 172], [170, 196], [198, 196], [198, 170]];
// linha de serra da calota aberta
const serra = []; for (let x = 132, i = 0; x <= 380; x += 16, i++) serra.push([x, i % 2 ? 222 : 208]);
// crânio: lateral, maçã do rosto e maxila
const cranio = [[138, 222], [138, 300], [164, 334], [190, 334], [190, 352]];
const orbita = [[168, 244], [236, 244], [236, 266], [216, 292], [184, 292], [168, 274]];
const nariz = [[256, 290], [270, 326], [256, 334], [242, 326]];
// dentes
const dentes = [`<path d="M204 348 H308 V378 H204 Z" fill="none" stroke="${TINTA}" stroke-width="12"/>`];
for (let x = 225; x <= 290; x += 21) dentes.push(`<path d="M${x} 348 V378" stroke="${TINTA}" stroke-width="8"/>`);
// barba: fios retos que formam um V
const fios = [];
[[176, 392, 408], [202, 392, 438], [228, 392, 462], [284, 392, 462], [310, 392, 438], [336, 392, 408]].forEach(([x, y0, y1]) => fios.push(linha([[x, y0], [x, y1]], 14)));
fios.push(linha([[150, 342], [150, 392], [256, 488], [362, 392], [362, 342]], 14));
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${FUNDO}"/>
  <g transform="translate(256 262) scale(0.84) translate(-256 -281)">
  <circle cx="256" cy="246" r="164" fill="${DISCO}"/>
  <!-- miolo claro do crânio e do encéfalo, para os traços se lerem sobre o disco -->
  ${par(forma, [[256, 74], [214, 74], [182, 84], [158, 104], [142, 132], [136, 166], [138, 214], [138, 222], [138, 300], [164, 334], [150, 342], [150, 392], [256, 488], [256, 96]], FUNDO)}
  ${par(linhaE, hem, 14)}
  ${par(linhaE, giro1, 12)}${par(linhaE, giro2, 12)}${par(linhaE, giro3, 12)}
  ${linha(serra, 12)}
  ${par(linha, cranio, 16)}
  ${par(forma, orbita)}
  ${forma(nariz)}
  ${dentes.join('')}
  ${fios.join('')}
  ${linha([[256, 392], [256, 476]], 14, ACENTO)}
</g>
</svg>`;
fs.writeFileSync(new URL('./' + SAIDA, import.meta.url), svg);
// a mesma marca em partes, com as cores por variável CSS, para a tela de início (só na paleta padrão)
if (!process.argv.slice(2).length) {
  const cor = t => t.split(TINTA).join('var(--mk-traco)').split(DISCO).join('var(--mk-disco)').split(ACENTO).join('var(--mk-fio)').split(FUNDO).join('var(--mk-osso)');
  const atras = [[140, 258], [114, 268], [104, 290], [110, 314], [134, 328], [154, 326]];   // cerebelo, atrás do crânio: tracejado
  const g = (c, t) => '<g class="mk-' + c + '">' + cor(t) + '</g>';
  const partes = g('disco', `<circle cx="256" cy="246" r="164" fill="${DISCO}"/>`) +
    '<g class="mk-cerebelo">' + par((q, w) => `<path d="${esp2(q)}" fill="none" stroke="var(--mk-atras)" stroke-width="${w}" stroke-dasharray="9 8" stroke-linejoin="round"/>`, atras, 6) + '</g>' +
    g('osso', par(forma, [[256, 74], [214, 74], [182, 84], [158, 104], [142, 132], [136, 166], [138, 214], [138, 222], [138, 300], [164, 334], [150, 342], [150, 392], [256, 488], [256, 96]], FUNDO)) +
    g('encefalo', par(linhaE, hem, 14) + par(linhaE, giro1, 12) + par(linhaE, giro2, 12) + par(linhaE, giro3, 12)) + g('cranio', par(linha, cranio, 16) + par(forma, orbita) + forma(nariz) + dentes.join('') + fios.join('')) +
    g('serra', linha(serra, 12)) + g('medula', linha([[256, 392], [256, 476]], 14, ACENTO));
  fs.writeFileSync(new URL('../src/js/14-gz-marca.js', import.meta.url), '/* Gerado por scripts/gerar_icone.mjs: a marca do Mímir em partes (viewBox 88 62 336 440). Não editar à mão. */\nconst MARCA_PARTES = ' + JSON.stringify(partes) + ';\n');
}
