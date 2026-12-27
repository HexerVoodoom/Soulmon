import type { Step } from './match3';
import {
  playM3CascataX2, playM3CascataX3, playM3CascataX4, playM3CascataX5, playM3Comb3, playM3Comb4, playM3Comb5,
  playM3EspecialCriada, playM3EspecialExplode, playM3GemasCaindo, playM3TurnoExtra,
} from './sounds';

/**
 * Os sons dos PASSOS do Match 3 num ponto só (dono, 23/12/2026). Regra: UM som por passo da cascata, nunca um por gema.
 *  · limpar (`somDoLimpar`): especial que dispara → explode; jogada (x1) → combinação de 3, 4 ou 5 (4 = nasceu linha/coluna, 5 = nasceu
 *    a especial dupla); cascata (x2+) → o degrau sobe de x2 a x5 (teto no x5); nasceu especial (4+) em QUALQUER passo → comb4/comb5 épicos.
 *  · cair (`somDoCair`): só no passo da jogada (x1) — "criada" se nasceu especial, senão "gemas caindo". A cascata não repete.
 * `somDoLimpar`/`somDoCair` só ESCOLHEM (puras, testáveis); `tocarPasso` é quem soa.
 * ⚠️ As versões ÉPICAS de 4+ combinações e do turno extra virão depois: trocar SÓ aqui (`comb4`, `comb5` em `tocarPasso` e `tocarTurnoExtra`).
 */
export type SomDePasso = 'comb3' | 'comb4' | 'comb5' | 'x2' | 'x3' | 'x4' | 'x5' | 'criada' | 'explode' | 'caindo';
type DoPasso = Pick<Step, 'chain' | 'triggered' | 'created'>;

const DEGRAU = ['x2', 'x3', 'x4', 'x5'] as const;

export function somDoLimpar(st: DoPasso): SomDePasso {
  if (st.triggered.length > 0) return 'explode';
  if (st.created.some(c => c.tile.sp === 'both')) return 'comb5'; // 4+ vale na jogada E na cascata (épico, dono 23/12)
  if (st.created.length > 0) return 'comb4';
  return st.chain >= 2 ? DEGRAU[Math.min(st.chain, 5) - 2] : 'comb3';
}

export function somDoCair(st: DoPasso): SomDePasso | null {
  if (st.chain >= 2) return null;
  return st.created.length > 0 ? 'criada' : 'caindo';
}

export function tocarPasso(som: SomDePasso): void {
  switch (som) {
    case 'comb3': playM3Comb3(); break;
    case 'comb4': playM3Comb4(); break; // PONTO ÚNICO das combinações grandes (4 e 5): os A, por enquanto
    case 'comb5': playM3Comb5(); break;
    case 'x2': playM3CascataX2(); break;
    case 'x3': playM3CascataX3(); break;
    case 'x4': playM3CascataX4(); break;
    case 'x5': playM3CascataX5(); break;
    case 'criada': playM3EspecialCriada(); break;
    case 'explode': playM3EspecialExplode(); break;
    case 'caindo': playM3GemasCaindo(); break;
  }
}

/** PONTO ÚNICO do turno extra (jogada de 4+); o chamador escolhe o atraso depois do som da combinação. */
export function tocarTurnoExtra(): void { playM3TurnoExtra(); }
