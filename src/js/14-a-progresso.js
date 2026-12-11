/* ===== PROGRESSO DO ESTUDO (interface, etapa 2) =====
   Fica só no aparelho (localStorage 'mimir-progresso'): nada sai do navegador. Guarda as lições abertas, os acertos e
   erros por estrutura em todos os testes (atlas, bolachas, tronco) e a data. Serve à revisão "o que mais erro" da
   etapa de didática. As funções são declarações: valem em qualquer arquivo do atlas. */
const PROG_CHAVE = 'mimir-progresso';
function progLer() {
  try { const s = localStorage.getItem(PROG_CHAVE); const p = s ? JSON.parse(s) : null; if (p && p.v === 1) return p; } catch (e) {}
  return { v: 1, licoes: {}, est: {}, testes: 0, inicio: Date.now() };
}
function progGravar(p) { try { localStorage.setItem(PROG_CHAVE, JSON.stringify(p)); } catch (e) {} }
// resposta de qualquer teste: id da estrutura pedida e se acertou
function progResposta(id, certo, origem) {
  if (!id) return; const p = progLer(), e = p.est[id] || (p.est[id] = { a: 0, e: 0 });
  if (certo) e.a++; else e.e++; e.t = Date.now(); e.o = origem || 'atlas'; p.testes++; progGravar(p);
}
function progLicao(ti, li) { const p = progLer(); p.licoes[ti + '-' + li] = Date.now(); progGravar(p); }
// as estruturas mais erradas (erros menos acertos), para a revisão
function progMaisErradas(n) {
  const p = progLer();
  return Object.keys(p.est).map(id => ({ id, a: p.est[id].a, e: p.est[id].e })).filter(x => x.e > x.a).sort((x, y) => (y.e - y.a) - (x.e - x.a)).slice(0, n || 10);
}
function progZerar() { try { localStorage.removeItem(PROG_CHAVE); } catch (e) {} }
if (/debug/.test(location.hash)) window.progDebug = { progLer, progMaisErradas, progZerar };
