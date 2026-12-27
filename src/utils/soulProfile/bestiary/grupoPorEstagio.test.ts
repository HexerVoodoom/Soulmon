// Bestiário: GRUPO primeiro, espécie depois (dono, 26/12/2026). Antes, a
// linhagem sorteava por entrada e o grupo ia de 2,7× no rookie a 64× no ultra.
import { describe, expect, it } from 'vitest';
import { buildSoulProfile } from '../profile';
import { CITIES } from '../cities';
import { mulberry32, ORACLE_QUESTIONS } from '../../oracle';
import type { Answers } from '../personality/types';
import { nomeSintetico, nascimentoSintetico } from '../perfisSinteticos';
import { applyRitualAnswers } from '../ritualAnswers';
import { FICHA_STAGE_ORDER } from '../ficha/types';
import { BESTIARY_POOL, especieDe, selectBestiaryLineage } from './select';

const N = 1500;
const GRUPOS = new Set(BESTIARY_POOL.map(c => c.familia)).size;

describe('bestiário — balanço de grupo em todos os estágios', () => {
  it('nenhum grupo passa de ~2× outro, em nenhum estágio', () => {
    const rng = mulberry32(4242); // seed diferente da calibração
    const conta: Record<string, Record<string, number>> = {};
    for (let i = 0; i < N; i++) {
      const c = CITIES[Math.floor(rng() * CITIES.length)];
      const perfil = buildSoulProfile({
        fullName: nomeSintetico(rng), ...nascimentoSintetico(rng), timeUnknown: false,
        placeLabel: c.name, latitude: c.latitude, longitude: c.longitude, timeZone: c.timeZone,
      }, {} as Answers);
      const quiz: Record<string, string> = {};
      for (const q of ORACLE_QUESTIONS) quiz[q.id] = q.options[Math.floor(rng() * q.options.length)].id;
      const lin = selectBestiaryLineage(applyRitualAnswers(perfil.oracle, quiz, 'curto'), `g${i}`, FICHA_STAGE_ORDER);
      for (const st of FICHA_STAGE_ORDER) {
        const g = String(lin[st].creature.familia);
        (conta[st] ??= {})[g] = (conta[st][g] ?? 0) + 1;
      }
    }
    for (const st of FICHA_STAGE_ORDER) {
      const v = Object.values(conta[st]);
      expect(v.length, st).toBe(GRUPOS);
      // meta 2×; 2,4 é a folga de amostra para N=1500 em 23 grupos (≈65 cada)
      expect(Math.max(...v) / Math.min(...v), `${st} ${JSON.stringify(conta[st])}`).toBeLessThanOrEqual(2.4);
    }
  }, 600000);

  it('variantes contam como uma espécie só', () => {
    expect(especieDe('Lamball Gigante')).toBe(especieDe('Lamball Brilhante'));
  });
});
