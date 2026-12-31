/* "Você está em": uma linha logo abaixo dos modos com modo › vista › estrutura escolhida.
   Lida do que está na tela (botões ligados e state.sel), nunca guardada à parte. Só texto: não é clicável. */
const ONDE_MODOS = ['modoExplorar', 'bolBtn', 'tiBtn', 'medBtn', 'cbBtn'];
function ondeEn() { return typeof EN_LIGADO !== 'undefined' && !!EN_LIGADO; }
function ondeTxt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
function ondePartes() {
  const p = [], ligado = s => document.querySelector(s + '[aria-pressed="true"]');
  const modo = ONDE_MODOS.map(id => document.getElementById(id)).find(b => b && b.getAttribute('aria-pressed') === 'true');
  if (!modo) return p;
  p.push(ondeTxt(modo));
  let v = '';
  if (modo.id === 'modoExplorar') { const b = ligado('[data-view]'); if (b) v = (ondeEn() ? 'view ' : 'vista ') + ondeTxt(b).toLowerCase(); }
  else if (modo.id === 'tiBtn') v = ondeTxt(ligado('[data-tiv]')).toLowerCase();
  else if (modo.id === 'cbBtn') v = ondeTxt(ligado('[data-cbv]')).toLowerCase();
  else if (modo.id === 'bolBtn') v = ondeTxt(document.getElementById('bolN'));
  if (v) p.push(v);
  const sel = state.sel, id = sel && typeof selId === 'function' ? selId(sel) : sel;
  const oculto = state.ocultar && !(typeof REVELADO !== 'undefined' && REVELADO[sel]);
  if (id && META[id] && !oculto && !(state.quiz && !state.quiz.revealed)) p.push(META[id].name);
  return p;
}
function ondeAtualizar() {
  const el = document.getElementById('ondeEstou'); if (!el) return;
  const ini = document.getElementById('inicio'), p = ondePartes();
  el.hidden = !p.length || !!(ini && !ini.hidden);
  if (el.hidden) return;
  const h = (ondeEn() ? 'You are in ' : 'Você está em ') + p.map((x, i) => '<span class="p">' + (i === p.length - 1 ? '<b>' + esc(x) + '</b>' : esc(x)) + '</span>').join('<span class="sep" aria-hidden="true"> › </span>');
  if (el.innerHTML !== h) el.innerHTML = h;
}
{
  const v = document.querySelector('#stage .views'), el = document.createElement('div');
  el.id = 'ondeEstou'; el.className = 'onde-estou'; el.hidden = true;
  if (v) v.appendChild(el);
  const _selOnde = select; select = function (id, opt) { _selOnde(id, opt); ondeAtualizar(); };
  if (typeof cascaInicio === 'function') { const _iniOnde = cascaInicio; cascaInicio = function (on) { _iniOnde(on); ondeAtualizar(); }; }
  // réguas, setas do teclado e arrastes também mudam corte, vista ou seleção: atualiza em qualquer um (uma vez por tarefa)
  let ondePend = false; const ondeDepois = () => { if (ondePend) return; ondePend = true; setTimeout(() => { ondePend = false; ondeAtualizar(); }, 0); };
  ['click', 'input', 'change', 'keyup', 'pointerup'].forEach(t => document.addEventListener(t, ondeDepois, true));
  setTimeout(ondeAtualizar, 0);
}
