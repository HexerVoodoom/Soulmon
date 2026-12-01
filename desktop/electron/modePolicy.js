// Qual casca o desktop abre: o overlay da barra de tarefas (padrao) ou o app
// completo numa janela ("modo app", prova de conceito da versao Steam, ver
// docs/STEAM-PLANO.md). Fora do `main.js` para ser testavel em node (mesmo
// motivo de `updatePolicy.js`).

/**
 * @param {unknown} pkg package.json empacotado (`extraMetadata.appMode`)
 * @param {{ SOULMON_DESKTOP_MODE?: string }} [env]
 * @returns {boolean}
 */
function isAppMode(pkg, env) {
  if (env && env.SOULMON_DESKTOP_MODE === 'app') return true;
  if (!pkg || typeof pkg !== 'object') return false;
  const marca = /** @type {{ appMode?: unknown }} */ (pkg).appMode;
  return marca === true || marca === 'true';
}

module.exports = { isAppMode };
