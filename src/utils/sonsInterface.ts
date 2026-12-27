/**
 * OS SETE SONS DE INTERFACE (dono, 22/12/2026): compra, erro, vitória, derrota, especial anunciado, botão principal e
 * cancelar. Sintetizados no aparelho (zero byte de asset) pelas duas fontes aprovadas em prévia: `sonsInterfaceSimples.ts`
 * e `sonsInterfaceEpicos.ts`. Chunk sob demanda (`sonsInterfaceCarga.ts`), render cacheado por som.
 */
import { erro, derrota, cancelar, principal } from './sonsInterfaceSimples';
import { compra, especial, vitoria } from './sonsInterfaceEpicos';
export { SR } from './sonsInterfaceSimples';

export type NomeSomInterface =
  | 'playCompra' | 'playErro' | 'playVictory' | 'playDefeat' | 'playSpecial' | 'playBotaoPrincipal' | 'playBotaoCancelar';

/** `ganho` = o da prévia aprovada (`satura` = os que passaram por tanh: compra, especial e vitória). */
const SONS: Record<NomeSomInterface, { render: () => Float64Array[]; ganho: number; satura?: true }> = {
  playCompra: { render: compra, ganho: 0.254137, satura: true },
  playErro: { render: erro, ganho: 0.139998 },
  playDefeat: { render: derrota, ganho: 0.294913 },
  playBotaoCancelar: { render: cancelar, ganho: 0.100204 },
  playBotaoPrincipal: { render: principal, ganho: 0.159819 },
  playSpecial: { render: especial, ganho: 0.387392, satura: true },
  playVictory: { render: vitoria, ganho: 0.124747, satura: true },
};

export const NOMES_SONS_INTERFACE = Object.keys(SONS) as NomeSomInterface[];

const cache = new Map<NomeSomInterface, Float32Array[]>();

/** Os canais (1 ou 2), a `SR` Hz, iguais aos WAVs aprovados. O nível final é o `OFFSET_POR_SOM_DB` de `loudness.ts`. */
export function canaisDoSom(nome: NomeSomInterface): Float32Array[] {
  let c = cache.get(nome);
  if (!c) {
    const { render, ganho, satura } = SONS[nome];
    c = render().map(x => Float32Array.from(x, (v, i) => satura
      ? Math.tanh(v * ganho) * 0.95 * Math.min(1, (x.length - i) / (44100 * 0.025))
      : v * ganho));
    cache.set(nome, c);
  }
  return c;
}
