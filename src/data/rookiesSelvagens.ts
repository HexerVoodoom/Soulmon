/**
 * RECEPTÁCULO (D-27, dono 07/12/2026; REGISTRO §P-ONB-SOUL-LINK): quem recusa o Soul Link sem vaga do brinde segue com um
 * summon selvagem do elemento do Oráculo. Este mapa diz qual arte o BB vira no rookie: `rookie-<elemento>.png` -> URL.
 * shortcut: elemento ainda sem arte cai no elemento simples e, sem ele, no inicial demo (`inicialDoBB`); some quando os 280 existirem.
 */
const modules = import.meta.glob('../assets/soulmon/rookie-selvagem/*.png', { eager: true, import: 'default' }) as Record<string, string>;

export const ROOKIE_SELVAGEM_ART: Record<string, string> = {};
for (const [path, url] of Object.entries(modules)) {
  const m = /\/rookie-([a-z_]+)\.png$/.exec(path);
  if (m) ROOKIE_SELVAGEM_ART[m[1]] = url;
}

/**
 * O receptáculo chegou ao rookie sem arte de rookie no acervo: a URL do Rookie selvagem do elemento DO BEBÊ (D-28; 280, simples e
 * combinados), lido do sprite do BB adotado (`bb-<elemento>-01`, sem campo novo no save). Sem BB do pool ou sem arte dele: o elemento
 * do receptáculo; sem arte nenhuma = undefined, fica o inicial.
 */
export function rookieDoReceptaculo(
  s: { receptaculo?: { elemento: string }; evolutionStage?: unknown; spriteLibrary?: { sprites?: Record<string, { url?: string } | undefined> } | null },
  arte: Record<string, string> = ROOKIE_SELVAGEM_ART,
): string | undefined {
  if (!s.receptaculo || s.evolutionStage !== 'rookie' || s.spriteLibrary?.sprites?.rookie?.url) return undefined;
  const doBebe = /\/bb-([a-z_]+)-\d{2}[^/]*$/.exec(s.spriteLibrary?.sprites?.bb?.url ?? '')?.[1];
  return (doBebe ? arte[doBebe] : undefined) ?? arte[s.receptaculo.elemento];
}
