/* ===== APARÊNCIA (interface, etapa 5) =====
   - Painéis dos modos (tronco, cerebelo, cortes) no mesmo padrão: cabeçalho com ícone, título, "Opções" e fechar (×),
     mesmo estilo de botões ("HUD" escuro sobre o palco, que é escuro nos dois temas).
   - Ícones nos botões de modo; "Bolachas" passa a se chamar "Cortes" na barra, como na navegação de baixo.
   - Tema automático, claro ou escuro (guardado no aparelho; aplicado já no <head> para não piscar).
   - Transições suaves ao trocar de modo e ao abrir painéis (desligadas com "reduzir movimento"). */
const PAINEIS_MODO = [
  { id: 'tipainel', titulo: 'Tronco e medula', icone: 'tronco', sair: 'tiSair' },
  { id: 'cbpainel', titulo: 'Cerebelo', icone: 'cerebelo', sair: 'cbSair', opcoes: 'cbMais' },
  { id: 'bolpainel', titulo: 'Cortes coronais', icone: 'cortes', sair: 'bolSair', opcoes: 'bolMais' }
];
function aparPaineis() {
  PAINEIS_MODO.forEach(P => {
    const el = document.getElementById(P.id); if (!el || el.querySelector('.hud-cab')) return;
    const cab = document.createElement('div'); cab.className = 'hud-cab';
    cab.innerHTML = '<span class="hud-ic">' + cascaIcone(P.icone) + '</span><b class="hud-tit">' + P.titulo + '</b><span class="hud-esp"></span>';
    // a primeira linha antiga (título solto ou "Bolachas · Corte n") vira parte do cabeçalho
    const prim = el.firstElementChild;
    if (prim && prim.tagName === 'B') prim.remove();
    else if (prim && prim.classList.contains('lin')) { const b = prim.querySelector(':scope > b'); if (b) b.remove(); [...prim.childNodes].forEach(n => { if (n.nodeType === 1 && n.id !== P.opcoes) cab.querySelector('.hud-esp').before(n); }); if (!prim.textContent.trim() || prim.children.length <= 1) { const op = P.opcoes && document.getElementById(P.opcoes); if (op) cab.appendChild(op); prim.remove(); } }
    const op = P.opcoes && (cab.querySelector('#' + P.opcoes) || document.getElementById(P.opcoes)); if (op && !cab.contains(op)) cab.appendChild(op);   // o cabeçalho ainda não está na página: procurar nele também
    if (!op) {   // tronco: ganha o mesmo "Opções" (recolhe tudo menos o cabeçalho)
      const b = document.createElement('button'); b.type = 'button'; b.className = 'bolmais'; b.setAttribute('aria-expanded', 'true'); b.textContent = 'Opções ▾';
      b.addEventListener('click', () => { const c = el.classList.toggle('recolhido'); b.setAttribute('aria-expanded', c ? 'false' : 'true'); b.textContent = c ? 'Opções ▸' : 'Opções ▾'; marca(); });
      cab.appendChild(b);
    }
    const x = document.createElement('button'); x.type = 'button'; x.className = 'hud-x'; x.setAttribute('aria-label', 'Fechar e voltar a explorar'); x.title = 'Voltar a explorar'; x.textContent = '×';
    x.addEventListener('click', () => { const s = document.getElementById(P.sair); if (s) s.click(); });
    cab.appendChild(x); el.prepend(cab);
    const s = document.getElementById(P.sair); if (s) { const l = s.closest('.lin'); (l && l.children.length === 1 ? l : s).classList.add('hud-oculto'); }
  });
}
// ícones nos botões de modo; "Bolachas" vira "Cortes" (o título explica que são as bolachas coronais)
function aparModos() {
  const cb = document.getElementById('cbpainel'), mais = document.getElementById('cbMais'); if (cb && mais && !cb.classList.contains('min')) mais.click();   // o painel do cerebelo abre recolhido: aberto, tampava o modelo
  [['modoExplorar', 'explorar', 'Explorar'], ['bolBtn', 'cortes', 'Cortes'], ['tiBtn', 'tronco', 'Tronco e medula'], ['cbBtn', 'cerebelo', 'Cerebelo']].forEach(([id, ic, txt]) => {
    const b = document.getElementById(id); if (!b || b.querySelector('svg')) return;
    b.innerHTML = cascaIcone(ic) + '<span>' + txt + '</span>'; b.classList.add('com-ic');
  });
  [['bisturiBtn', 'bisturi', 'Bisturi'], ['btnInfl', 'inflar', 'Vista inflada']].forEach(([id, ic, txt]) => {
    const b = document.getElementById(id); if (!b || b.querySelector('svg')) return;
    b.innerHTML = cascaIcone(ic) + '<span>' + txt + '</span>'; b.classList.add('com-ic');
  });
}
// tema: auto (segue o sistema), claro ou escuro
function aparTema(t) {
  const r = document.documentElement; if (t === 'claro') r.dataset.theme = 'light'; else if (t === 'escuro') r.dataset.theme = 'dark'; else delete r.dataset.theme;
  try { localStorage.setItem('mimir-tema', t); } catch (e) {}
  document.querySelectorAll('[data-tema-app]').forEach(b => b.setAttribute('aria-pressed', b.dataset.temaApp === t ? 'true' : 'false'));
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) { const esc = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; meta.content = esc ? '#0d1518' : '#e9eef0'; }
}
function aparTemaControle() {
  const pe = document.querySelector('#inicio .ini-pe'); if (!pe || pe.querySelector('.tema-app')) return;
  let t = 'auto'; try { t = localStorage.getItem('mimir-tema') || 'auto'; } catch (e) {}
  const s = document.createElement('span'); s.className = 'tema-app seg'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Tema');
  s.innerHTML = [['auto', 'Automático'], ['claro', 'Claro'], ['escuro', 'Escuro']].map(([k, n]) => '<button type="button" data-tema-app="' + k + '">' + n + '</button>').join('');
  s.addEventListener('click', e => { const b = e.target.closest('[data-tema-app]'); if (b) aparTema(b.dataset.temaApp); });
  pe.insertBefore(s, pe.children[1] || null); aparTema(t);
}
// transição ao trocar de modo: o 3D esmaece e volta
function aparTransicoes() {
  const st = document.getElementById('stage');
  ['modoExplorar', 'bolBtn', 'tiBtn', 'cbBtn'].forEach(id => { const b = document.getElementById(id); if (b) b.addEventListener('click', () => { st.classList.remove('troca'); void st.offsetWidth; st.classList.add('troca'); }, true); });
}
setTimeout(() => { try { aparModos(); aparPaineis(); aparTemaControle(); aparTransicoes(); } catch (e) { console.error('aparência', e); } }, 0);
