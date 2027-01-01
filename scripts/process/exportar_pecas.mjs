// Exporta do atlas aberto as malhas do tronco, núcleos, ventrículos e diencéfalo (muitas são montadas no navegador),
// para o cálculo da sombra em oclusao_pecas.py. Uso: node scripts/process/exportar_pecas.mjs <pasta> [largura]
// (requer o servidor do atlas na 8765; largura 375 = celular, em que a malha do tronco é mais leve)
import fs from 'node:fs';
import path from 'node:path';
import { abrirNavegador, espera } from '../navegador_cdp.mjs';
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const larg = +(process.argv[3] || 1400), p = await abrirNavegador();
try {
  if (larg < 700) await p.cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
  await p.abrir({ tema: 'escuro', largura: larg });
  await p.js(`document.querySelector('[data-porta="explorar"]').click(); await new Promise(r=>setTimeout(r,800)); const S = atlasDebug.state; Object.keys(S.groupOn).forEach(k => S.groupOn[k] = !['vias','cereb'].includes(k)); atlasDebug.syncLayerUI(); atlasDebug.applyVisibility(); return 1`);
  for (const q of ['[data-msp="massp"]', '[data-f5="real"]']) console.log(q, await p.js(`const b = document.querySelector('${q}'); if (b) b.click(); return !!b`));
  await espera(9000);
  const L = await p.js(`const M = new Map(); atlasDebug.ALLMESH.forEach(m => { const u = m.userData, a = m.geometry && m.geometry.attributes.position, mt = m.material; if (!a || !mt || !mt.isMeshStandardMaterial || u.cortex || u.sulcoSup) return; const g = atlasDebug.META[u.id].grp; if (!['deep','limbic','dien','stem','vent','ped'].includes(g)) return;
    let o = M.get(a.array); if (!o) M.set(a.array, o = { ids: [], g, a, I: [], cor: !!m.geometry.attributes.color, flags: Object.keys(u).filter(k => u[k] === true).join(), esp: false, sc: m.scale.toArray() }); if (!o.ids.includes(u.id)) o.ids.push(u.id); if (!o.I.includes(m.geometry.index)) o.I.push(m.geometry.index); if (m.scale.x < 0 || m.matrix.elements[0] < 0) o.esp = true; });
    window.__L = [...M.values()]; return __L.map(o => ({ ids: o.ids.slice(0, 4), nids: o.ids.length, g: o.g, n: o.a.count, t: o.I.reduce((s, i) => s + (i ? i.count / 3 : 0), 0), cor: o.cor, flags: o.flags, esp: o.esp, sc: o.sc }))`);
  const buf = [];
  for (let i = 0; i < L.length; i++) { const r = await p.js(`const o = __L[${i}], b64 = u => { let s = ''; for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode.apply(null, u.subarray(k, k + 32768)); return btoa(s); }; const P = Float32Array.from(o.a.array); const idx = Uint32Array.from(o.I.flatMap(x => x ? Array.from(x.array) : [])); return [b64(new Uint8Array(P.buffer)), b64(new Uint8Array(idx.buffer))]`); fs.writeFileSync(path.join(out, i + '.pos'), Buffer.from(r[0], 'base64')); fs.writeFileSync(path.join(out, i + '.idx'), Buffer.from(r[1], 'base64')); }
  fs.writeFileSync(path.join(out, 'lista.json'), JSON.stringify(L)); console.log(L.length, 'geometrias', L.reduce((s, o) => s + o.n, 0), 'vértices');
  console.log('ERR', JSON.stringify(await p.js('return window.ERR')));
} finally { await p.fechar(); } process.exit(0);
