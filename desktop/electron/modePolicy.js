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

/** As duas cascas que o jogador alterna: o mapa 3D flutuante (padrao) ou a interface de antes. */
const UI_MODES = /** @type {const} */ (['map3d', 'classic']);
const DEFAULT_UI_MODE = 'map3d';

/**
 * Qual interface abrir. Ordem: variavel de ambiente (suporte/teste) > o que o
 * jogador escolheu (arquivo de preferencias) > padrao. Valor desconhecido,
 * arquivo corrompido ou ausente caem no padrao, nunca em erro.
 *
 * @param {unknown} prefs conteudo de `desktop-prefs.json`
 * @param {{ SOULMON_DESKTOP_UI?: string }} [env]
 * @returns {'map3d' | 'classic'}
 */
function resolveUiMode(prefs, env) {
  const valido = (v) => (typeof v === 'string' && UI_MODES.includes(/** @type {any} */ (v)) ? /** @type {'map3d' | 'classic'} */ (v) : null);
  const doEnv = valido(env && env.SOULMON_DESKTOP_UI);
  if (doEnv) return doEnv;
  const salvo = prefs && typeof prefs === 'object' ? valido(/** @type {{ ui?: unknown }} */ (prefs).ui) : null;
  return salvo ?? DEFAULT_UI_MODE;
}

/** As sete areas do Mapa: lista FECHADA do que o mapa 3D pode pedir ao app (espelho de `AREAS`, `src/navigation.ts`; paridade em `modePolicy.test.ts`). */
const MAP_AREAS = ['mercado', 'jogos', 'arena', 'exploracao', 'forja', 'laboratorio', 'hall'];

/** Os predios de cada mapa interno: lista FECHADA (espelho de `MAPA_LOTES`, `src/utils/desktopNav.ts`; paridade em `modePolicy.test.ts`). */
const MAP_LOTS = {
  mercado: ['itens', 'conquistas', 'background', 'decoracao', 'cambista', 'restaurante'],
  jogos: ['salao', 'mente'],
  arena: ['guerra', 'torneio', 'duelo'],
  exploracao: ['fenda', 'dungeon'],
  forja: ['caderno', 'hexsmith', 'ferreiro', 'refugio', 'oficina'],
  laboratorio: ['stats', 'biblioteca', 'evolucao', 'perfil'],
  hall: ['feira', 'grove', 'guilda'],
};

/** @param {unknown} v `area` ou `area/predio` @returns {string | null} o mesmo pedido, ou `null` se estiver fora das listas */
function sanitizeDestino(v) {
  if (typeof v !== 'string') return null;
  if (MAP_AREAS.includes(v)) return v;
  const [area, lote, ...resto] = v.split('/');
  return !resto.length && MAP_AREAS.includes(area) && MAP_LOTS[area].includes(lote) ? v : null;
}

/**
 * Posicao salva da janela do mapa, so se ainda couber numa tela ligada
 * (monitor desconectado nao pode deixar a janela fora de alcance).
 *
 * @param {unknown} salvo `{ x, y }` das preferencias
 * @param {{ width: number, height: number }} tamanho
 * @param {Array<{ x: number, y: number, width: number, height: number }>} areas `workArea` de cada tela
 * @returns {{ x: number, y: number } | null}
 */
function restoreMapPosition(salvo, tamanho, areas) {
  if (!salvo || typeof salvo !== 'object') return null;
  const { x, y } = /** @type {{ x?: unknown, y?: unknown }} */ (salvo);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  const px = /** @type {number} */ (x), py = /** @type {number} */ (y);
  const cabe = areas.some(a => px + tamanho.width > a.x + 80 && px < a.x + a.width - 80 && py >= a.y - 8 && py < a.y + a.height - 80);
  return cabe ? { x: Math.round(px), y: Math.round(py) } : null;
}

module.exports = { isAppMode, resolveUiMode, sanitizeDestino, restoreMapPosition, UI_MODES, DEFAULT_UI_MODE, MAP_AREAS, MAP_LOTS };
