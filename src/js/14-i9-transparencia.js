/* ===== TRANSPARÊNCIA COERENTE (cerebelo, Fase 0) =====
   A aparência do atlas muda a opacidade dos materiais, mas nem todo material estava marcado como transparente:
   com opacidade abaixo de 100% e sem esse modo, o three.js desenha a malha fora de ordem e ela fica "picotada".
   Aqui, depois de todos os outros ajustes de aparência: transparente só quando a opacidade é menor que 100%,
   sem escrever profundidade nesse caso, e desenhada depois das malhas opacas. */
const _apTransp = applyAppearance;
applyAppearance = function () {
  _apTransp();
  const licSul = !!state.licao && state.licao.ids.filter(id => /^s_/.test(id)).length > 2 && state.licao.ids.every(id => !/^lobo_/.test(id));
  ALLMESH.forEach(m => {
    const mat = m.material;
    if (m.userData.cortex && licSul && !state.licao.set[m.userData.id] && !state.territ) { const c = mat.color, g = (c.r + c.g + c.b) / 3 * 0.85 + 0.12; c.setRGB(c.r * 0.3 + g * 0.7, c.g * 0.3 + g * 0.7, c.b * 0.3 + g * 0.7); }   // lição de sulcos: giros em tom neutro, sulcos acesos
    if (!mat || mat.opacity === undefined || m.userData.cortex) return;
    if (m.userData.sulcoSup) { mat.transparent = true; mat.depthWrite = false; if (state.licao && state.licao.set[m.userData.id] && state.sel !== m.userData.id) { mat.color.set('#ffd23f'); mat.emissive.set('#ffb000'); mat.emissiveIntensity = 0.6; } return; }   // a opacidade do sulco varia por vértice
    const transp = mat.opacity < 0.999;
    if (mat.transparent !== transp) { mat.transparent = transp; mat.needsUpdate = true; }
    if (transp) { mat.depthWrite = false; if (!m.userData.ordem0) { m.userData.ordem0 = true; m.userData.ordemBase = m.renderOrder; } m.renderOrder = Math.max(m.userData.ordemBase || 0, 2); }
    else if (m.userData.ordem0) { m.renderOrder = m.userData.ordemBase || 0; }
  });
};
