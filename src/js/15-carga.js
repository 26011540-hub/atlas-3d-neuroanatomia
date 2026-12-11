/* ===== CARREGAMENTO DO GLB EMBUTIDO ===== */
function falha(e) {
  console.error(e);
  const el = document.getElementById('load');
  el.hidden = false; el.textContent = 'Não foi possível carregar a malha do córtex: ' + (e && e.message ? e.message : e);
}
// o córtex vem como arquivo binário à parte (antes ia embutido em base64 no HTML: +1,1 MB e sem cache próprio)
const CORTEX_URL = 'dados_brainder/cortex.glb';
function lerGLB() {
  const t0 = performance.now(), pg = document.getElementById('load');
  return fetch(CORTEX_URL).then(r => {
    if (!r.ok) throw new Error('HTTP ' + r.status + ' em ' + CORTEX_URL);
    const total = +r.headers.get('content-length') || 0;
    if (!r.body || !total || !pg) return r.arrayBuffer();
    // progresso real da carga na tela de abertura
    const leitor = r.body.getReader(), partes = []; let n = 0;
    const passo = () => leitor.read().then(({ done, value }) => {
      if (done) { const u = new Uint8Array(n); let o = 0; partes.forEach(p => { u.set(p, o); o += p.length; }); return u.buffer; }
      partes.push(value); n += value.length; const pc = Math.round(n / total * 100), tx = document.getElementById('loadTxt'), br = document.getElementById('loadBarra'); if (tx) tx.textContent = 'Carregando o córtex… ' + pc + '%'; else pg.textContent = 'Carregando a malha do córtex… ' + pc + '%'; if (br) br.style.width = Math.round(pc * 0.8) + '%'; return passo();
    });
    return passo();
  }).then(buf => { window.MIMIR_CORTEX_MS = Math.round(performance.now() - t0); return buf; });   // fora do escopo principal: TEMPOS não está à vista
}
// geometria já calculada em visitas anteriores (cerebelo refinado), guardada no aparelho; se o IndexedDB faltar, segue sem
const GEO_DB = 'mimir', GEO_LOJA = 'geo', GEO_CHAVE = 'cerebelo';
function geoAbrir() { return new Promise((ok, falha) => { if (!window.indexedDB) return falha(new Error('sem IndexedDB')); const r = indexedDB.open(GEO_DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(GEO_LOJA); r.onsuccess = () => ok(r.result); r.onerror = () => falha(r.error); }); }
function geoLer() { return geoAbrir().then(db => new Promise(ok => { const q = db.transaction(GEO_LOJA).objectStore(GEO_LOJA).get(GEO_CHAVE); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); })).catch(() => null); }
function geoSalvar(val) { return geoAbrir().then(db => { db.transaction(GEO_LOJA, 'readwrite').objectStore(GEO_LOJA).put(val, GEO_CHAVE); }).catch(() => {}); }
Promise.all([lerGLB(), geoLer()]).then(([buf, geo]) => {
  window.MIMIR_GEO = geo || {}; window.MIMIR_GEO_NOVO = {};
  { const tx = document.getElementById('loadTxt'), br = document.getElementById('loadBarra'); if (tx) tx.textContent = geo ? 'Montando o encéfalo…' : 'Montando o encéfalo (a primeira vez demora um pouco mais)…'; if (br) br.style.width = '88%'; }
  new THREE.GLTFLoader().parse(buf, '', g => {
    try { iniciar(g); } catch (e) { falha(e); return; }
    const novo = window.MIMIR_GEO_NOVO; if (Object.keys(novo).length) setTimeout(() => geoSalvar(Object.assign({}, window.MIMIR_GEO, novo)), 1500);   // grava depois de abrir
  }, falha);
}).catch(falha);
})();
