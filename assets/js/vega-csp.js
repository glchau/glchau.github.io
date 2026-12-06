// Vega-Embed 6.24 includes an expression interpreter; ast:true selects it so
// charts render under the v1.2 CSP without enabling unsafe-eval.
(() => {
  const embed = window.vegaEmbed;
  const cspEmbed = (target, spec, options = {}) => embed(target, spec, { ...options, ast: true });
  Object.assign(cspEmbed, embed);
  window.vegaEmbed = cspEmbed;
})();
