// Arte dos OBJETOS dos sonhos (`assets/soulmon/dream-items/<dream-id>.png`, ChatGPT, chega depois). Fronteira de troca no molde de `dreamArt.ts`:
// o que existir entra sozinho; sem PNG, quem desenha usa o emoji do sonho de reserva.
const ART = import.meta.glob('../assets/soulmon/dream-items/*.png', { eager: true, import: 'default' }) as Record<string, string>;

/** Chave = `Dream.id`. */
export const DREAM_ITEM_ART: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(ART).map(([path, url]) => [path.replace(/^.*\/(.+)\.png$/, '$1'), url]),
);
