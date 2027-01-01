// Edge sem janela pelo protocolo de depuração, para o teste de interface e o gerador de imagens da capa.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const RAIZ = path.resolve(import.meta.dirname, '..');
export const BASE = 'http://localhost:8765/atlas-3d-neuroanatomia.html';
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(f => fs.existsSync(f));
const PORTA = process.env.MIMIR_PORTA || 9371;   // duas execuções ao mesmo tempo precisam de portas diferentes
export const espera = t => new Promise(r => setTimeout(r, t));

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
export async function abrirNavegador(extra = []) {   // extra: opções do navegador (câmera falsa, por exemplo)
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'mimir-teste-'));
  const proc = spawn(EDGE, ['--headless=new', '--remote-debugging-port=' + PORTA, '--user-data-dir=' + perfil, '--no-first-run', '--lang=pt-BR', ...extra, 'about:blank'], { stdio: 'ignore' });
  let lista; for (let i = 0; i < 80; i++) { try { lista = await (await fetch('http://127.0.0.1:' + PORTA + '/json')).json(); if (lista.some(t => t.type === 'page')) break; } catch (e) {} await espera(250); }
  const ws = new WebSocket(lista.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let n = 0; const esp = {}, reqs = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && esp[m.id]) { esp[m.id](m.result || m); delete esp[m.id]; } if (m.method === 'Network.requestWillBeSent') reqs.push(m.params.request.url); };
  const cdp = (method, params = {}) => new Promise(r => { const id = ++n; esp[id] = r; ws.send(JSON.stringify({ id, method, params })); });
  await cdp('Network.enable'); await cdp('Page.enable'); await cdp('Emulation.setFocusEmulationEnabled', { enabled: true });   // sem janela a página não tem foco, e focus() não dispara o evento
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `try{if(!sessionStorage.getItem('com-tour'))localStorage.setItem('mimir-tour','feito')}catch(e){} window.ERR=[]; addEventListener('error',e=>ERR.push(String(e.message))); addEventListener('unhandledrejection',e=>ERR.push('R '+e.reason)); ${COR_JS}` });
  const js = async expr => { const r = await cdp('Runtime.evaluate', { expression: `(async()=>{ ${expr} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error('JS: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text).slice(0, 300)); return r.result?.value; };
  const abrir = async ({ url = BASE + '?lang=pt#debug', largura = 1400, altura, tema = 'claro', limparTour = false } = {}) => {
    await cdp('Emulation.setDeviceMetricsOverride', { width: largura, height: altura || (largura < 700 ? 812 : 860), deviceScaleFactor: 1, mobile: largura < 700 });
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: tema === 'escuro' ? 'dark' : 'light' }] });
    reqs.length = 0; const [u0, h0] = url.split('#'); await cdp('Page.navigate', { url: (/^https?:/.test(u0) ? u0 + (u0.includes('?') ? '&' : '?') + '_t=' + Date.now() : u0) + (h0 !== undefined ? '#' + h0 : '') });   // marca nova: a mesma URL com # não recarregaria
    for (let i = 0; i < 240; i++) { await espera(250); try { if (await js(`const l = document.getElementById('load'); return !!(window.atlasDebug || !/debug/.test(location.hash)) && !!l && (l.hidden || getComputedStyle(l).display === 'none' || +getComputedStyle(l).opacity === 0);`)) break; } catch (e) {} }
    await espera(1500);
    if (limparTour) await js(`localStorage.removeItem('mimir-tour')`);
    if (tema === 'escuro') await js(`document.documentElement.dataset.theme = 'dark'`);
  };
  const foto = async (nome, pasta = 'capturas/redesenho', clip) => { const r = await cdp('Page.captureScreenshot', clip ? { format: 'png', clip: { ...clip, scale: 1 } } : { format: 'png' }); const dir = path.isAbsolute(pasta) ? pasta : path.join(RAIZ, pasta); fs.mkdirSync(dir, { recursive: true }); const f = path.join(dir, nome + '.png'); fs.writeFileSync(f, Buffer.from(r.data, 'base64')); return f; };
  return { cdp, js, abrir, foto, reqs, fechar: async () => { await Promise.race([cdp('Browser.close'), espera(3000)]).catch(() => {}); proc.kill(); await new Promise(r => { if (proc.exitCode !== null) r(); else { proc.once('exit', r); setTimeout(r, 5000); } }); await espera(800); } };
}

