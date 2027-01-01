// Teste da interface no navegador (Edge sem janela, protocolo de depuração).
// Uso: node scripts/teste_interface.mjs [--so nome[,nome]] [--capturas prefixo [--pasta capturas/x] [--telas capa,explorar]]
// Requer o servidor do atlas em http://localhost:8765 (preview "atlas" ou node scripts/servidor.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ, BASE, espera, contraste, abrirNavegador } from './navegador_cdp.mjs';

const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const SO = arg('--so') ? arg('--so').split(',') : null, CAPT = arg('--capturas'), PASTA = arg('--pasta') || 'capturas/redesenho', TELAS = arg('--telas') ? arg('--telas').split(',') : null;

// ---------- checagens ----------
const CHECAGENS = [
  { nome: 'sem-google', rodar: async (js, p) => { await p.abrir(); const r = p.reqs.filter(u => /fonts\.(googleapis|gstatic)\.com/.test(u)); return r.length ? 'pediu ' + r[0] : null; } },
  { nome: 'letras-carregadas', rodar: async (js, p) => { await p.abrir(); const v = await js(`const fs = ['700 21px "Bricolage Grotesque"', '400 15px "Source Sans 3"', 'italic 400 15px "Source Sans 3"']; const r = []; for (const f of fs) r.push((await document.fonts.load(f)).length > 0 && document.fonts.check(f)); return r;`); const falta = ['Bricolage 700', 'Source Sans 400', 'Source Sans itálico'].filter((_, i) => !v[i]); return falta.length ? 'não carregou: ' + falta.join(', ') : null; } }
  ,{ nome: 'arquivo-unico-offline', rodar: async (js, p) => {
    const arq = path.join(RAIZ, 'dist/mimir-arquivo-unico.html'); if (!fs.existsSync(arq)) return 'falta dist/mimir-arquivo-unico.html (rode scripts/arquivo_unico.mjs)';
    await p.cdp('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    try { await p.abrir({ url: 'file:///' + arq.replace(/\\/g, '/') + '?lang=pt' }); const v = await js(`const fs = ['700 21px "Bricolage Grotesque"', 'italic 400 15px "Source Sans 3"']; const r = []; for (const f of fs) r.push((await document.fonts.load(f)).length > 0); return r;`); if (!v.every(Boolean)) return 'letras não carregaram sem internet: ' + JSON.stringify(v); const im = await js(`const is = [...document.querySelectorAll('#inicio img')]; await Promise.all(is.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); return is.filter(i => !(i.complete && i.naturalWidth > 0)).map(i => i.getAttribute('src').slice(0, 40));`); return im.length ? 'imagens da capa sem internet: ' + im.length + ' faltando' : null; }
    finally { await p.cdp('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); }
  } }
  ,...['claro', 'escuro'].map(tema => ({ nome: 'contraste-' + tema, rodar: async (js, p) => {
    await p.abrir({ tema }); await js(`document.querySelector('[data-porta="explorar"]').click(); await new Promise(r => setTimeout(r, 2000)); atlasDebug.select('gpre'); await new Promise(r => setTimeout(r, 1500));`);
    const esc = await js(`return getComputedStyle(document.documentElement).getPropertyValue('--escolhido').trim()`); if (!esc) return 'falta a variável --escolhido';
    const erros = [];
    for (const sel of ['#info h2', '#info h3', '#info p', '#info a', '.stage .rot.on']) {
      const c = await js(`return __cor(${JSON.stringify(sel)})`); if (!c) { if (/h2|h3|#info p/.test(sel)) erros.push(sel + ' não existe'); continue; }
      const k = contraste(c.cor, c.fundo); if (k < 4.5) erros.push(sel + ' ' + k.toFixed(2));
    }
    await js(`document.querySelector('[data-porta="cerebelo"], #cbBtn') && document.getElementById('cbBtn').click(); await new Promise(r => setTimeout(r, 9000)); const M = atlasDebug.META, id = Object.keys(M).find(k => /folium/i.test(M[k].name)); atlasDebug.select(id, { focus: false }); await new Promise(r => setTimeout(r, 1500));`);
    { const c = await js(`return __cor('.stage .rot.on')`); if (!c) erros.push('sem rótulo escolhido no cerebelo'); else if (contraste(c.cor, c.fundo) < 4.5) erros.push('.rot.on ' + contraste(c.cor, c.fundo).toFixed(2)); }
    const rot = await js(`const r = document.querySelector('.stage .rot.on'); if (!r) return null; const t = document.createElement('i'); t.style.color = 'var(--escolhido)'; document.body.append(t); const e = getComputedStyle(t).color; t.remove(); return [getComputedStyle(r).backgroundColor, e];`);
    if (rot && rot[0] !== rot[1]) erros.push('.rot.on não usa --escolhido (' + rot[0] + ')');
    return erros.length ? erros.join('; ') : null;
  } }))
  ,{ nome: 'foco-visivel', rodar: async (js, p) => { await p.abrir(); await js(`document.querySelector('[data-porta="explorar"]').click();`); await espera(1500);
    for (let i = 0; i < 60; i++) { await p.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); await p.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); if (await js(`return document.activeElement && document.activeElement.id === 'bisturiBtn'`)) break; }
    const o = await js(`const a = document.activeElement; return a && a.id === 'bisturiBtn' ? getComputedStyle(a).outlineStyle : 'sem foco no bisturi';`); return o === 'none' || o === 'sem foco no bisturi' ? o : null; } }
  ,{ nome: 'sem-sombra-dura', rodar: async (js, p) => { await p.abrir(); const r = await js(`return [...document.querySelectorAll('.chipbtn')].map(b => getComputedStyle(b).boxShadow).filter(s => s !== 'none' && /(-?[\d.]+)px (-?[\d.]+)px 0px/.test(s) && s.match(/(-?[\d.]+)px (-?[\d.]+)px 0px/)[2] !== '0');`); return r.length ? r.length + ' botão(ões) com sombra dura: ' + r[0] : null; } }
  ,{ nome: 'ficha-estrutura', rodar: async (js, p) => { await p.abrir(); return await js(`document.querySelector('[data-porta="explorar"]').click(); await new Promise(r => setTimeout(r, 2000)); atlasDebug.select('gpre'); await new Promise(r => setTimeout(r, 800));
      const e = [], I = document.getElementById('info'), q = s => I.querySelector(s);
      if (!q('.ficha-tipo')) e.push('sem .ficha-tipo');
      if (I.querySelectorAll('section.sec h3').length < 2) e.push('menos de 2 section.sec h3');
      const pe = q('.ficha-pe'); if (!pe) e.push('sem .ficha-pe'); else { if (!pe.querySelector('b') || pe.querySelector('b').textContent.trim() !== 'Referências') e.push('pé sem "Referências"'); if (!/Modelo 3D:/.test(pe.textContent)) e.push('pé sem "Modelo 3D:"'); }
      const h3 = q('section.sec h3'); if (h3) { if (!/^"?Bricolage Grotesque/.test(getComputedStyle(h3).fontFamily)) e.push('h3 não é Bricolage'); const t = document.createElement('i'); t.style.color = 'var(--escolhido)'; document.body.append(t); const c = getComputedStyle(t).color; t.remove(); if (getComputedStyle(h3).borderLeftColor !== c) e.push('fio do h3 não é --escolhido'); }
      return e.length ? e.join('; ') : null;`); } }
  ,{ nome: 'ficha-clinica', rodar: async (js, p) => { await p.abrir(); return await js(`const M = atlasDebug.META, e = [];
      const a = Object.keys(M).find(k => M[k].c && M[k].grp === 'cortex'), b = Object.keys(M).find(k => M[k].c && M[k].grp === 'nc');
      atlasDebug.select(a); await new Promise(r => setTimeout(r, 400)); let h = document.querySelector('#info .clin h3'); if (!h || h.textContent.trim() !== 'Correlação clínica') e.push(a + ': ' + (h ? h.textContent : 'sem .clin h3'));
      if (b) { atlasDebug.select(b); await new Promise(r => setTimeout(r, 400)); h = document.querySelector('#info .clin h3'); if (!h || !/^Lesão/.test(h.textContent.trim())) e.push(b + ': ' + (h ? h.textContent : 'sem .clin h3')); }
      return e.length ? e.join('; ') : null;`); } }
  ,{ nome: 'ficha-ingles', rodar: async (js, p) => { await p.abrir({ url: BASE + '?lang=en#debug' }); return await js(`atlasDebug.select('gpre'); await new Promise(r => setTimeout(r, 1200)); const t = document.getElementById('info').textContent; const e = []; if (!/Clinical correlation/.test(t)) e.push('sem "Clinical correlation"'); if (!/References/.test(t)) e.push('sem "References"'); return e.length ? e.join('; ') : null;`); } }
  ,{ nome: 'ficha-estados', rodar: async (js, p) => { await p.abrir(); return await js(`if (typeof atlasDebug.renderInfo !== 'function') return 'atlasDebug.renderInfo não exposto'; const S = atlasDebug.state, e = []; document.querySelector('[data-porta="explorar"]').click(); await new Promise(r => setTimeout(r, 1500));
      S.sel = null; atlasDebug.renderInfo(); let h = document.querySelector('#info h2').textContent.trim(); if (h !== 'Clique em uma estrutura') e.push('sem seleção: ' + h);
      atlasDebug.select('gpre'); S.ocultar = true; atlasDebug.renderInfo(); h = document.querySelector('#info h2').textContent.trim(); if (h !== 'Que estrutura é esta?') e.push('oculto: ' + h); S.ocultar = false;
      return e.length ? e.join('; ') : null;`); } }
  ,{ nome: 'ficha-celular', rodar: async (js, p) => { await p.abrir({ largura: 375 }); return await js(`document.querySelector('[data-porta="explorar"]').click(); await new Promise(r => setTimeout(r, 2000)); atlasDebug.select('gpre'); await new Promise(r => setTimeout(r, 500)); const side = document.querySelector('.side'); side.dataset.folha = 'baixa'; await new Promise(r => setTimeout(r, 300));
      const e = [], h2 = document.querySelector('#info h2'); if (getComputedStyle(h2).whiteSpace !== 'nowrap') e.push('h2 quebra linha');
      const sec = document.querySelector('#info section.sec'); if (!sec) e.push('sem section.sec'); else if (getComputedStyle(sec).display !== 'none') e.push('section.sec visível com a folha baixa');
      const pe = document.querySelector('#info .ficha-pe'); if (pe && getComputedStyle(pe).display !== 'none') e.push('pé visível com a folha baixa');
      return e.length ? e.join('; ') : null;`); } }
  ,{ nome: 'onde-explorar', rodar: async (js, p) => { await p.abrir(); return await js(`document.querySelector('[data-porta="explorar"]').click(); await new Promise(r => setTimeout(r, 2000)); document.querySelector('[data-view="superior"]').click(); atlasDebug.select('gpre'); await new Promise(r => setTimeout(r, 400));
      const o = document.getElementById('ondeEstou'); if (!o) return 'sem #ondeEstou'; const t = o.textContent.replace(/\\s+/g, ' ').trim(), alvo = 'Você está em Explorar › vista superior › ' + atlasDebug.META.gpre.name; return t === alvo ? null : JSON.stringify(t) + ' ≠ ' + JSON.stringify(alvo);`); } }
  ,{ nome: 'onde-cerebelo', rodar: async (js, p) => { await p.abrir(); return await js(`document.querySelector('[data-porta="cerebelo"]').click(); await new Promise(r => setTimeout(r, 9000)); const b = document.querySelector('[data-cbv="dorsal"]'); if (b) b.click(); await new Promise(r => setTimeout(r, 600));
      const o = document.getElementById('ondeEstou'); if (!o) return 'sem #ondeEstou'; const t = o.textContent.replace(/\\s+/g, ' ').trim(); return /^Você está em Cerebelo › dorsal/.test(t) ? null : JSON.stringify(t);`); } }
  ,{ nome: 'onde-oculto', rodar: async (js, p) => { await p.abrir(); return await js(`document.querySelector('[data-porta="explorar"]').click(); await new Promise(r => setTimeout(r, 2000)); atlasDebug.state.ocultar = true; atlasDebug.select('gpre'); await new Promise(r => setTimeout(r, 400));
      const o = document.getElementById('ondeEstou'); if (!o) return 'sem #ondeEstou'; const t = o.textContent; atlasDebug.state.ocultar = false; return t.includes(atlasDebug.META.gpre.name) ? 'mostra o nome com os nomes ocultos' : null;`); } }
  ,{ nome: 'onde-capa', rodar: async (js, p) => { await p.abrir(); return await js(`const o = document.getElementById('ondeEstou'); if (!o) return 'sem #ondeEstou'; let ini = document.getElementById('inicio'); if (ini && ini.hidden) { const b = document.querySelector('.views [aria-label="Início"]'); if (b) b.click(); await new Promise(r => setTimeout(r, 600)); } if (!ini || ini.hidden) return 'capa não está aberta'; return o.hidden || getComputedStyle(o).display === 'none' ? null : 'visível na capa';`); } }
  ,{ nome: 'onde-celular', rodar: async (js, p) => { await p.abrir({ largura: 375 }); return await js(`document.querySelector('[data-porta="explorar"]').click(); await new Promise(r => setTimeout(r, 2000)); atlasDebug.select('gpre'); await new Promise(r => setTimeout(r, 400));
      const o = document.getElementById('ondeEstou'); if (!o) return 'sem #ondeEstou'; if (o.hidden) return 'escondido no celular'; const ps = [...o.querySelectorAll('.p')]; if (ps.length < 2) return 'menos de 2 pedaços';
      const vis = ps.filter(x => getComputedStyle(x).display !== 'none'); if (vis.length !== 1 || vis[0] !== ps[ps.length - 1]) return vis.length + ' pedaços visíveis'; return o.scrollWidth <= o.clientWidth + 1 ? null : 'quebra a largura';`); } }
  ,{ nome: 'onde-ingles', rodar: async (js, p) => { await p.abrir({ url: BASE + '?lang=en#debug' }); return await js(`document.querySelector('[data-porta="explorar"]').click(); await new Promise(r => setTimeout(r, 2000)); atlasDebug.select('gpre'); await new Promise(r => setTimeout(r, 600));
      const o = document.getElementById('ondeEstou'); if (!o) return 'sem #ondeEstou'; const t = o.textContent.replace(/\\s+/g, ' ').trim(); return /^You are in Explore/.test(t) ? null : JSON.stringify(t);`); } }
  ,{ nome: 'ferramentas-icone', rodar: async (js, p) => { await p.abrir(); return await js(`const e = [];
      for (const [id, t] of [['bisturiBtn', 'Bisturi'], ['btnInfl', 'Vista inflada']]) { const b = document.getElementById(id); if (!b) { e.push('sem #' + id); continue; } if (!b.querySelector('svg')) e.push(id + ' sem ícone'); if (b.textContent.trim() !== t) e.push(id + ': ' + JSON.stringify(b.textContent.trim())); }
      const sim = [...document.querySelectorAll('.views button')].filter(b => /[✂◐⌕]/.test(b.textContent)); if (sim.length) e.push(sim.length + ' botão(ões) com símbolo de teclado');
      return e.length ? e.join('; ') : null;`); } }
  ,{ nome: 'ferramentas-ingles', rodar: async (js, p) => { await p.abrir({ url: BASE + '?lang=en#debug' }); return await js(`const t = document.getElementById('bisturiBtn').textContent.trim(); return t === 'Scalpel' ? null : JSON.stringify(t);`); } }
  ,{ nome: 'regressao', rodar: async (js, p) => { await p.abrir(); const r = await js(`const w = t => new Promise(r => setTimeout(r, t)), e = [];
      document.querySelector('[data-porta="explorar"]').click(); await w(2500);
      for (const id of ['bolBtn', 'tiBtn', 'medBtn', 'cbBtn', 'modoExplorar']) { const b = document.getElementById(id); if (!b) { e.push('sem #' + id); continue; } b.click(); await w(id === 'cbBtn' || id === 'bolBtn' ? 7000 : 3000); if (b.getAttribute('aria-pressed') !== 'true') e.push(id + ' não ligou'); }
      const L = [...document.querySelectorAll('[data-ti][data-li]')].map(b => [b.dataset.ti, b.dataset.li]); let n = 0;
      for (const [a, c] of L) { const q = [...document.querySelectorAll('[data-ti][data-li]')].find(x => x.dataset.ti === a && x.dataset.li === c); if (!q) break; q.click(); n++; await w(60); const v = [...document.querySelectorAll('#licP button')].find(x => /lista|todas|voltar|sair/i.test(x.textContent + x.title)); if (v) v.click(); await w(20); }
      if (n < 29) e.push('só ' + n + ' lições abriram');
      const fb = document.querySelector('.fontesbar .fl'); if (!fb || !fb.textContent.trim()) e.push('barra de fontes vazia');
      if (ERR.length) e.push('erros: ' + ERR.slice(0, 3).join(' | '));
      return e.length ? e.join('; ') : null;`); if (r) return r;
    return null; } }
  ,{ nome: 'tour', rodar: async (js, p) => { await p.abrir(); await js(`sessionStorage.setItem('com-tour', '1'); localStorage.removeItem('mimir-tour'); localStorage.removeItem('mimir-ultimo');`); await p.cdp('Page.reload'); await espera(9000);
    const r = await js(`document.querySelector('[data-porta="explorar"]') && document.querySelector('[data-porta="explorar"]').click(); await new Promise(r => setTimeout(r, 3000)); const t = document.querySelector('.tour-caixa'); return t && t.getClientRects().length && getComputedStyle(t).visibility !== 'hidden' && /Próximo/.test(t.textContent) ? null : 'o tour não abriu';`);
    await js(`sessionStorage.removeItem('com-tour'); localStorage.setItem('mimir-tour', 'feito')`); return r; } }
  ,{ nome: 'desempenho', rodar: async (js, p) => {
    const med = async url => { await p.abrir({ url }); return await js(`document.querySelector('[data-porta="explorar"]').click(); await new Promise(r => setTimeout(r, 3000)); const A = atlasDebug, R = A.renderer, gl = R.getContext(), px = new Uint8Array(4), m = [];
      for (let k = 0; k < 3; k++) { const t = []; for (let i = 0; i < 21; i++) { A.camera.position.x += .0005; const a = performance.now(); R.render(A.scene, A.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a); } t.sort((x, y) => x - y); m.push(t[10]); }
      return Math.min(...m);`); };
    const antes = await med('https://26011540-hub.github.io/atlas-3d-neuroanatomia/atlas-3d-neuroanatomia.html?lang=pt&x=' + Date.now() + '#debug'), depois = await med(BASE + '?lang=pt#debug');
    console.log('   quadro: antes (site) ' + antes.toFixed(1) + ' ms, depois ' + depois.toFixed(1) + ' ms');
    return depois <= antes * 1.10 ? null : 'mais lento: ' + antes.toFixed(1) + ' → ' + depois.toFixed(1) + ' ms'; } }
  ,{ nome: 'onde-cortes-arraste', rodar: async (js, p) => { await p.abrir(); return await js(`document.querySelector('[data-porta="cortes"]').click(); await new Promise(r => setTimeout(r, 7000));
      const r = document.getElementById('bolRange'); if (!r) return 'sem #bolRange'; r.value = String(+r.value === 5 ? 6 : 5); r.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(x => setTimeout(x, 500));
      const o = document.getElementById('ondeEstou'), n = document.getElementById('bolN'); if (!o || !n) return 'falta #ondeEstou ou #bolN'; const t = o.textContent.replace(/\\s+/g, ' '), alvo = n.textContent.replace(/\\s+/g, ' ').trim(); return t.includes(alvo) ? null : JSON.stringify(t) + ' sem ' + JSON.stringify(alvo);`); } }
  ,{ nome: 'ficha-glossario-pe', rodar: async (js, p) => { await p.abrir(); return await js(`document.querySelector('[data-porta="explorar"]').click(); await new Promise(r => setTimeout(r, 2000)); const M = atlasDebug.META, ruins = [];
      for (const id of Object.keys(M).filter(k => M[k].ref)) { atlasDebug.select(id, { focus: false }); if (document.querySelector('#info .ficha-pe abbr')) { ruins.push(id); if (ruins.length > 3) break; } }
      return ruins.length ? 'glossário marcou o pé em: ' + ruins.join(', ') : null;`); } }
  ,{ nome: 'capa-imagens', rodar: async () => {
    const pasta = path.join(RAIZ, 'icones/capa'), alvo = { destaque: [1200, 800], explorar: [640, 480], cortes: [640, 480], tronco: [640, 480], medula: [640, 480], cerebelo: [640, 480] };
    let total = 0; const e = [];
    for (const [n, [w, h]] of Object.entries(alvo)) {
      const f = path.join(pasta, n + '.webp'); if (!fs.existsSync(f)) { e.push('falta icones/capa/' + n + '.webp'); continue; }
      total += fs.statSync(f).size; const b = fs.readFileSync(f); let dim = null;
      if (b.toString('ascii', 12, 16) === 'VP8X') dim = [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
      else if (b.toString('ascii', 12, 16) === 'VP8 ') dim = [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
      else if (b.toString('ascii', 12, 16) === 'VP8L') { const v = b.readUInt32LE(21); dim = [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
      if (!dim || dim[0] !== w || dim[1] !== h) e.push(n + ' tem ' + JSON.stringify(dim) + ', esperado ' + w + 'x' + h);
    }
    if (total > 400 * 1024) e.push('total ' + Math.round(total / 1024) + ' KB > 400 KB');
    if (!fs.readFileSync(path.join(RAIZ, 'src/sw.js'), 'utf8').includes('./icones/capa/destaque.webp')) e.push('sw.js sem as imagens da capa');
    return e.length ? e.join('; ') : null;
  } }
  ,{ nome: 'capa-estrutura', rodar: async (js, p) => { await p.abrir(); return await js(`const I = document.getElementById('inicio'), q = s => I.querySelector(s), e = [];
      if (!q('.ini-barra #iniBusca')) e.push('sem .ini-barra #iniBusca');
      const h = q('.ini-destaque h1'); if (!h || h.textContent.trim() !== 'O encéfalo em 3D, com fonte em cada peça.') e.push('h1: ' + (h ? JSON.stringify(h.textContent.trim()) : 'ausente'));
      if (!q('img.ini-foto')) e.push('sem img.ini-foto');
      const ms = [...I.querySelectorAll('.ini-mod[data-porta]')].map(b => b.dataset.porta); if (ms.join() !== 'explorar,cortes,tronco,medula,cerebelo,maos') e.push('módulos: ' + ms.join());
      I.querySelectorAll('.ini-mod').forEach(b => { if (!b.querySelector('img') || !b.querySelector('b')) e.push(b.dataset.porta + ' sem img ou nome'); });
      const ap = q('.ini-apoio'); if (!ap || !ap.textContent.includes(Object.keys(atlasDebug.META).length + ' estruturas')) e.push('apoio sem o número de estruturas');
      const n = q('.ini-estudo [data-porta="estudar"] .ini-n'), L = document.querySelectorAll('[data-ti][data-li]').length; if (!n || +n.textContent !== L) e.push('lições: ' + (n ? n.textContent : 'sem .ini-n') + ' ≠ ' + L);
      if (q('.prancha')) e.push('a prancha ainda existe');
      return e.length ? e.join('; ') : null;`); } }
  ,{ nome: 'capa-cartoes', rodar: async (js, p) => { const M = { explorar: 'modoExplorar', cortes: 'bolBtn', tronco: 'tiBtn', medula: 'medBtn', cerebelo: 'cbBtn' }, e = [];
    for (const [k, id] of Object.entries(M)) { await p.abrir(); const r = await js(`const b = document.querySelector('#inicio .ini-mod[data-porta="${k}"]'); if (!b) return 'sem cartão'; b.click(); await new Promise(r => setTimeout(r, ${k === 'cortes' || k === 'cerebelo' ? 7000 : 2500})); return !document.getElementById('inicio').hidden ? 'capa não fechou' : document.getElementById('${id}').getAttribute('aria-pressed') === 'true' ? null : '${id} não ligou';`); if (r) e.push(k + ': ' + r); }
    return e.length ? e.join('; ') : null; } }
  ,{ nome: 'capa-busca', rodar: async (js, p) => { await p.abrir(); const r0 = await js(`const i = document.getElementById('iniBusca'); if (!i) return 'sem #iniBusca'; i.focus(); return null;`); if (r0) return r0;
    await p.cdp('Input.insertText', { text: 'c' }); await espera(300); await p.cdp('Input.insertText', { text: 'áp' }); await espera(600);
    return await js(`const e = [], b = document.getElementById('busca'); if (!document.getElementById('inicio').hidden) e.push('capa não fechou'); if (!b || b.hidden) e.push('busca não abriu'); else { const v = b.querySelector('input').value; if (v !== 'cáp') e.push('valor ' + JSON.stringify(v)); if (!document.querySelector('#buscaRes button')) e.push('sem resultados'); } return e.length ? e.join('; ') : null;`); } }
  ,{ nome: 'capa-primeira-visita', rodar: async (js, p) => { await p.abrir(); await js(`localStorage.removeItem('mimir-ultimo')`); await p.abrir(); return await js(`const I = document.getElementById('inicio'), e = []; if (I.querySelector('.ini-continuar')) e.push('há "Continuar" sem último modo');
      const bs = [...I.querySelectorAll('.ini-destaque button')].filter(b => b.textContent.trim() === 'Explorar o encéfalo'); if (bs.length !== 1) e.push(bs.length + ' botões "Explorar o encéfalo"'); else if (document.activeElement !== bs[0]) e.push('foco não está no botão principal');
      return e.length ? e.join('; ') : null;`); } }
  ,{ nome: 'capa-continuar', rodar: async (js, p) => { await p.abrir(); await js(`localStorage.setItem('mimir-ultimo', 'cerebelo')`); await p.abrir(); const r = await js(`const c = document.querySelector('#inicio .ini-continuar'); if (!c) return 'sem .ini-continuar'; if (!/^Continuar em Cerebelo/.test(c.textContent.trim())) return JSON.stringify(c.textContent.trim()); c.click(); await new Promise(r => setTimeout(r, 7000)); return document.getElementById('cbBtn').getAttribute('aria-pressed') === 'true' ? null : 'não ligou o cerebelo';`); await js(`localStorage.removeItem('mimir-ultimo')`); return r; } }
  ,{ nome: 'capa-sem-imagem', rodar: async (js, p) => { await p.cdp('Network.setBlockedURLs', { urls: ['*icones/capa/*'] }); try { await p.abrir(); return await js(`const ms = [...document.querySelectorAll('#inicio .ini-mod')]; if (ms.length !== 6) return ms.length + ' cartões'; const e = ms.filter(b => b.getBoundingClientRect().height < 120 || !b.querySelector('b') || !b.querySelector('b').getClientRects().length).map(b => b.dataset.porta); return e.length ? 'cartões quebrados sem imagem: ' + e.join(',') : null;`); } finally { await p.cdp('Network.setBlockedURLs', { urls: [] }); } } }
  ,...['claro', 'escuro'].map(tema => ({ nome: 'capa-contraste-' + tema, rodar: async (js, p) => { await p.abrir({ tema }); const e = [];
    for (const sel of ['#inicio .ini-destaque h1', '#inicio .ini-apoio', '#inicio .ini-mod b', '#inicio .ini-mod small']) { const c = await js(`return __cor(${JSON.stringify(sel)})`); if (!c) { e.push(sel + ' não existe'); continue; } const k = contraste(c.cor, c.fundo); if (k < 4.5) e.push(sel + ' ' + k.toFixed(2)); }
    return e.length ? e.join('; ') : null; } }))
  ,{ nome: 'capa-celular', rodar: async (js, p) => { await p.abrir({ largura: 390, altura: 844 }); return await js(`const e = [], I = document.getElementById('inicio'); if (I.scrollWidth > 391 || document.documentElement.scrollWidth > 391) e.push('passa da largura: ' + I.scrollWidth);
      const b = document.querySelector('#inicio .ini-busca'); if (!b || b.getBoundingClientRect().width < 300) e.push('busca estreita: ' + (b ? Math.round(b.getBoundingClientRect().width) : 'sem'));
      const tops = [...new Set([...I.querySelectorAll('.ini-mod')].map(m => Math.round(m.getBoundingClientRect().top)))]; if (tops.length !== 3) e.push(tops.length + ' linhas de cartões');
      return e.length ? e.join('; ') : null;`); } }
  ,{ nome: 'capa-ingles', rodar: async (js, p) => { await p.abrir({ url: BASE + '?lang=en#debug' }); return await js(`const h = document.querySelector('#inicio .ini-destaque h1'), b = document.getElementById('iniBusca'), e = []; if (!h || h.textContent.trim() !== 'The brain in 3D, with a source for every piece.') e.push('h1: ' + (h && h.textContent.trim())); if (!b || b.placeholder !== 'Search structure, pathway or syndrome') e.push('placeholder: ' + (b && b.placeholder)); return e.length ? e.join('; ') : null;`); } }
  ,{ nome: 'capa-teclado', rodar: async (js, p) => { await p.abrir(); if (await js(`return document.getElementById('inicio').hidden`)) return 'capa fechada na abertura';
    await p.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await p.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await espera(400);
    return await js(`return document.getElementById('inicio').hidden ? null : 'Escape não fechou a capa'`); } }
  ,{ nome: 'capa-busca-clique', rodar: async (js, p) => { await p.abrir(); const r = await js(`const i = document.getElementById('iniBusca'); if (!i) return 'sem #iniBusca'; i.focus(); await new Promise(r => setTimeout(r, 300)); const b = document.getElementById('busca'); return b && !b.hidden && document.activeElement === b.querySelector('input') ? null : 'focar a busca da capa não abriu a busca do atlas';`); if (r) return r;
    await p.cdp('Input.imeSetComposition', { text: '´', selectionStart: 1, selectionEnd: 1 }); await espera(100); await p.cdp('Input.insertText', { text: 'ínsula' }); await espera(500);
    return await js(`const v = document.querySelector('#busca input').value; return v === 'ínsula' ? null : 'valor ' + JSON.stringify(v);`); } }
  ,{ nome: 'capa-licoes-depois', rodar: async (js, p) => { await p.abrir(); return await js(`const w = t => new Promise(r => setTimeout(r, t)), n0 = +document.querySelector('#inicio .ini-n').textContent; if (!n0) return 'contagem inicial 0';
      document.querySelector('#inicio [data-porta="estudar"]').click(); await w(1500); const l = document.querySelector('[data-ti][data-li]'); if (!l) return 'sem lição'; l.click(); await w(1500);
      const ini = document.querySelector('.views [aria-label="Início"]'); if (ini) ini.click(); else document.querySelector('[data-nav="inicio"]').click(); await w(600);
      const n1 = +document.querySelector('#inicio .ini-n').textContent; return n1 === n0 ? null : 'depois de abrir uma lição: ' + n1 + ' (era ' + n0 + ')';`); } }
  ,{ nome: 'tour-nao-cobre-busca', rodar: async (js, p) => { await p.abrir(); await js(`sessionStorage.setItem('com-tour', '1'); localStorage.removeItem('mimir-tour');`); await p.cdp('Page.reload'); await espera(9000);
    const r = await js(`const i = document.getElementById('iniBusca'); i.focus(); i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 1500)); const t = document.querySelector('.tour'), b = document.getElementById('busca'); const tv = t && !t.hidden && getComputedStyle(t).display !== 'none'; return b && !b.hidden && tv ? 'o tour abriu por cima da busca' : null;`);
    await js(`sessionStorage.removeItem('com-tour'); localStorage.setItem('mimir-tour', 'feito')`); return r; } }
  ,{ nome: 'creditos-capa', rodar: async () => { const c = fs.readFileSync(path.join(RAIZ, 'CREDITS.md'), 'utf8'), e = [];
    for (const [arq, precisa] of [['destaque', ['NC', 'SA']], ['explorar', ['NC', 'SA']], ['cortes', ['NC', 'SA']], ['cerebelo', ['NC', 'SA']], ['tronco', ['SA']]]) {
      const l = c.split('\n').find(x => x.startsWith('| icones/capa/' + arq + '.webp')); if (!l) { e.push(arq + ' fora do CREDITS'); continue; }
      const sel = (l.match(/\[([A-Z, ]+)\] \|/) || [])[1] || ''; const falta = precisa.filter(k => !sel.split(/,\s*/).includes(k)); if (falta.length) e.push(arq + ' sem ' + falta.join('+') + ' (selos: ' + (sel || 'nenhum') + ')'); }
    return e.length ? e.join('; ') : null; } }
];

// ---------- capturas (antes/depois) ----------
async function capturas(p, pref) {
  const telas = [
    ['capa', ``],
    ['explorar', `porta('explorar'); await new Promise(r=>setTimeout(r,2500)); atlasDebug.select('gpre');`],
    ['cerebelo', `porta('cerebelo'); await new Promise(r=>setTimeout(r,9000)); const M = atlasDebug.META, id = Object.keys(M).find(k => /folium/i.test(M[k].name)); if (id) atlasDebug.select(id, { focus: false });`],
    ['tronco', `porta('tronco'); await new Promise(r=>setTimeout(r,3000));`],
    ['medula', `porta('medula'); await new Promise(r=>setTimeout(r,3000));`],
    ['cortes', `porta('cortes'); await new Promise(r=>setTimeout(r,6000));`]
  ];
  for (const [largura, sufl] of [[1400, ''], [375, '_cel']]) for (const tema of ['claro', 'escuro']) {
    await p.abrir({ largura, tema });
    for (const [nome, acao] of telas.filter(t => !TELAS || TELAS.includes(t[0]))) { if (acao) { await p.abrir({ largura, tema }); await p.js(`const porta = k => document.querySelector('[data-porta="' + k + '"]').click(); ` + acao + ` document.querySelectorAll('.did-tour button,.tour button').forEach(b=>/Pular/.test(b.textContent)&&b.click());`); await espera(2500); } await p.foto(pref + '_' + nome + sufl + '_' + tema, PASTA); }
  }
}

const p = await abrirNavegador();
let falhas = 0;
try {
  if (CAPT) { await capturas(p, CAPT); console.log('capturas salvas em capturas/redesenho/' + CAPT + '_*'); }
  else for (const c of CHECAGENS) {
    if (SO && !SO.includes(c.nome)) continue;
    let r; try { r = await Promise.race([c.rodar(p.js, p), espera(90000).then(() => 'passou de 90 s')]); } catch (e) { r = 'erro: ' + e.message; }
    if (r) { falhas++; console.log('FALHOU: ' + c.nome + ': ' + r); } else console.log('ok: ' + c.nome);
  }
} finally { await p.fechar(); }
console.log(falhas ? falhas + ' falha(s)' : 'tudo ok');
process.exit(falhas ? 1 : 0);
