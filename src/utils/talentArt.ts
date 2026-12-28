/**
 * Combate v3 / PR7 — a arte da árvore de talentos, carregada SOB DEMANDA (nada disto entra no chunk de entrada).
 *
 * Só arte que já está na main (decisão do dono: sem arte nova), usada COMO ESTÁ. Se a peça faltar (ou o
 * carregamento falhar), `loadTalentArt` devolve `null` e a tela cai no fallback simples (só texto).
 */
const mods = import.meta.glob<string>('../assets/soulmon/combate-v3/{talentos,arvore,hud}/*.png', { import: 'default' });

const porNome = new Map<string, () => Promise<string>>();
for (const [caminho, load] of Object.entries(mods)) {
  const nome = caminho.split('/').pop()!.replace(/\.png$/, '');
  porNome.set(nome, load);
}

const cache = new Map<string, Promise<string | null>>();

/** Arte de cada nó da árvore de 27/12/2026: as peças que já existiam, cada uma usada uma vez, escolhidas pelo desenho. */
export const NODE_ART: Readonly<Record<string, string>> = {
  'com-ataque': 'tal-pvp-01', 'com-defesa': 'tal-pve-06', 'com-veloc': 'tal-pvp-03', 'com-energia': 'tal-pvp-04',
  'com-cura': 'tal-pvp-06', 'com-resist': 'tal-pvp-02', 'com-escudo': 'tal-pve-02',
  'tar-xp': 'tal-com-06', 'tar-bits': 'tal-com-07', 'tar-presente': 'tal-pvp-05', 'tar-energia': 'tal-com-03',
  'tar-seiva': 'tal-pve-07', 'tar-honra': 'tal-com-05', 'tar-dia': 'tal-pve-05',
  'sor-desconto': 'tal-com-01', 'sor-coracao': 'tal-pve-03', 'sor-essencia': 'tal-com-02', 'sor-chefe': 'tal-pve-01',
  'sor-material': 'tal-com-04', 'sor-teto': 'tal-pve-04', 'sor-tesouro': 'tal-pvp-07',
};

/** URL da peça (id de nó, `talent-path-pve`, `talent-point-chip`...) ou `null` se faltar/falhar. */
export function loadTalentArt(id: string): Promise<string | null> {
  const nome = NODE_ART[id] ?? id;
  const hit = cache.get(nome);
  if (hit) return hit;
  const load = porNome.get(nome);
  const p = load ? load().catch(() => null) : Promise.resolve(null);
  cache.set(nome, p);
  return p;
}

/** Os nomes que existem (para teste e para a tela saber se vale pedir). */
export function talentArtNames(): string[] {
  return [...porNome.keys()];
}
