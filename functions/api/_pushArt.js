// DONO ÚNICO de "qual imagem vai em qual notificação", decidida pela TAG (a identidade que todos os caminhos já têm).
//
// Cópias que não podem importar este arquivo, travadas por teste:
//  · `public/sw.js` (`tests/swNotificacao.test.ts`);
//  · `android/.../notifications/PushArt.kt` (`src/plugins/notificacaoToque.contract.test.ts`).
// Os PNGs saem de `scripts/gen-push-art.mjs` (só arte que já existia). Tag sem linha aqui fica com a chama da marca.

/** `[prefixo da tag, tipo]`. */
export const PUSH_ART_PREFIXES = [
  ['poop-', 'banho'],
  ['pet-pantry', 'comida'],
  ['meal-', 'comida'],
  ['pet-energy-full', 'energia'],
  ['pet-progress', 'progresso'],
  ['pet-sleep-reminder', 'sono'],
  ['pet-goodnight', 'sono'],
  ['foco-', 'foco'],
  ['task-', 'lembrete'],
  ['activity-', 'lembrete'],
  ['feira-', 'feira'],
];

export function pushArtKind(tag) {
  if (typeof tag !== 'string') return null;
  return PUSH_ART_PREFIXES.find(([p]) => tag.startsWith(p))?.[1] ?? null;
}

/** Ícone grande do Web Push e da notificação do navegador. */
export function pushWebIcon(tag) {
  const kind = pushArtKind(tag);
  return kind ? `/push/${kind}.png` : '/push-large-192.png';
}

/** Faixa 2:1 do FCM (`android.notification.image`): o recorte quadrado do aviso fechado mantém o desenho no centro. */
export function pushWideImage(tag) {
  return `/push/${pushArtKind(tag) ?? 'chama'}-wide.png`;
}

/** Telas que um toque pode pedir. Lista FECHADA: nenhum canal aceita URL; o app trata o resto como Home. */
export const PUSH_DESTINATIONS = ['home', 'comida', 'banho', 'sono', 'foco', 'feira'];

/** O destino do toque, pela tag. Tipo sem tela clara (lembrete, progresso, energia, convites) = Home. */
export function pushDestination(tag) {
  const kind = pushArtKind(tag);
  return kind && PUSH_DESTINATIONS.includes(kind) ? kind : 'home';
}
