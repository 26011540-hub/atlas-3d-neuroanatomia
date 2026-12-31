// Teste da interface no navegador (Edge sem janela, protocolo de depuração).
// Uso: node scripts/teste_interface.mjs [--so nome[,nome]] [--capturas prefixo]
// Requer o servidor do atlas em http://localhost:8765 (preview "atlas" ou node scripts/servidor.mjs).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..');
const BASE = 'http://localhost:8765/atlas-3d-neuroanatomia.html';
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(f => fs.existsSync(f));
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const SO = arg('--so') ? arg('--so').split(',') : null, CAPT = arg('--capturas');
const espera = t => new Promise(r => setTimeout(r, t));

// ---------- contraste WCAG ----------
export function contraste(a, b) {
  const rgb = c => { const m = c.match(/[\d.]+/g).map(Number); return m.slice(0, 3); };
  const lum = c => { const [r, g, bl] = rgb(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05);
}
// no navegador: cor do texto e fundo efetivo (sobe até achar fundo opaco) de um seletor
const COR_JS = `window.__cor = sel => { const e = document.querySelector(sel); if (!e) return null; const cs = getComputedStyle(e); let n = e, f = null;
  while (n && n.nodeType === 1) { const b = getComputedStyle(n).backgroundColor; const a = (b.match(/[\\d.]+/g) || []).map(Number); if (a.length && (a.length < 4 || a[3] > 0.9)) { f = b; break; } n = n.parentElement; }
  return { cor: cs.color, fundo: f || 'rgb(255,255,255)' }; };`;

// ---------- navegador ----------
async function abrirNavegador() {
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'mimir-teste-'));
  const proc = spawn(EDGE, ['--headless=new', '--remote-debugging-port=9371', '--user-data-dir=' + perfil, '--no-first-run', '--lang=pt-BR', 'about:blank'], { stdio: 'ignore' });
  let lista; for (let i = 0; i < 80; i++) { try { lista = await (await fetch('http://127.0.0.1:9371/json')).json(); if (lista.some(t => t.type === 'page')) break; } catch (e) {} await espera(250); }
  const ws = new WebSocket(lista.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let n = 0; const esp = {}, reqs = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && esp[m.id]) { esp[m.id](m.result || m); delete esp[m.id]; } if (m.method === 'Network.requestWillBeSent') reqs.push(m.params.request.url); };
  const cdp = (method, params = {}) => new Promise(r => { const id = ++n; esp[id] = r; ws.send(JSON.stringify({ id, method, params })); });
  await cdp('Network.enable'); await cdp('Page.enable');
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `try{if(!sessionStorage.getItem('com-tour'))localStorage.setItem('mimir-tour','feito')}catch(e){} window.ERR=[]; addEventListener('error',e=>ERR.push(String(e.message))); addEventListener('unhandledrejection',e=>ERR.push('R '+e.reason)); ${COR_JS}` });
  const js = async expr => { const r = await cdp('Runtime.evaluate', { expression: `(async()=>{ ${expr} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error('JS: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text).slice(0, 300)); return r.result?.value; };
  const abrir = async ({ url = BASE + '?lang=pt#debug', largura = 1400, altura, tema = 'claro', limparTour = false } = {}) => {
    await cdp('Emulation.setDeviceMetricsOverride', { width: largura, height: altura || (largura < 700 ? 812 : 860), deviceScaleFactor: 1, mobile: largura < 700 });
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: tema === 'escuro' ? 'dark' : 'light' }] });
    reqs.length = 0; await cdp('Page.navigate', { url: url + (url.includes('#') ? '' : '') });
    for (let i = 0; i < 240; i++) { await espera(250); try { if (await js(`const l = document.getElementById('load'); return !!(window.atlasDebug || !/debug/.test(location.hash)) && !!l && (l.hidden || getComputedStyle(l).display === 'none' || +getComputedStyle(l).opacity === 0);`)) break; } catch (e) {} }
    await espera(1500);
    if (limparTour) await js(`localStorage.removeItem('mimir-tour')`);
    if (tema === 'escuro') await js(`document.documentElement.dataset.theme = 'dark'`);
  };
  const foto = async nome => { const r = await cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(path.join(RAIZ, 'capturas/redesenho'), { recursive: true }); fs.writeFileSync(path.join(RAIZ, 'capturas/redesenho', nome + '.png'), Buffer.from(r.data, 'base64')); };
  return { cdp, js, abrir, foto, reqs, fechar: async () => { await Promise.race([cdp('Browser.close'), espera(3000)]).catch(() => {}); proc.kill(); await new Promise(r => { if (proc.exitCode !== null) r(); else { proc.once('exit', r); setTimeout(r, 5000); } }); await espera(800); } };
}

// ---------- checagens ----------
const CHECAGENS = [
  { nome: 'sem-google', rodar: async (js, p) => { await p.abrir(); const r = p.reqs.filter(u => /fonts\.(googleapis|gstatic)\.com/.test(u)); return r.length ? 'pediu ' + r[0] : null; } },
  { nome: 'letras-carregadas', rodar: async (js, p) => { await p.abrir(); const v = await js(`const fs = ['700 21px "Bricolage Grotesque"', '400 15px "Source Sans 3"', 'italic 400 15px "Source Sans 3"']; const r = []; for (const f of fs) r.push((await document.fonts.load(f)).length > 0 && document.fonts.check(f)); return r;`); const falta = ['Bricolage 700', 'Source Sans 400', 'Source Sans itálico'].filter((_, i) => !v[i]); return falta.length ? 'não carregou: ' + falta.join(', ') : null; } }
  ,{ nome: 'arquivo-unico-offline', rodar: async (js, p) => {
    const arq = path.join(RAIZ, 'dist/mimir-arquivo-unico.html'); if (!fs.existsSync(arq)) return 'falta dist/mimir-arquivo-unico.html (rode scripts/arquivo_unico.mjs)';
    await p.cdp('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    try { await p.abrir({ url: 'file:///' + arq.replace(/\\/g, '/') + '?lang=pt' }); const v = await js(`const fs = ['700 21px "Bricolage Grotesque"', 'italic 400 15px "Source Sans 3"']; const r = []; for (const f of fs) r.push((await document.fonts.load(f)).length > 0); return r;`); return v.every(Boolean) ? null : 'letras não carregaram sem internet: ' + JSON.stringify(v); }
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
    for (const [nome, acao] of telas) { if (acao) { await p.abrir({ largura, tema }); await p.js(`const porta = k => document.querySelector('[data-porta="' + k + '"]').click(); ` + acao + ` document.querySelectorAll('.did-tour button,.tour button').forEach(b=>/Pular/.test(b.textContent)&&b.click());`); await espera(2500); } await p.foto(pref + '_' + nome + sufl + '_' + tema); }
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
