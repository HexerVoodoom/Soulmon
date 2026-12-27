// Passa um perfil para o motor de hoje (`FICHA_VERSAO`): refaz os eixos com a calibração atual e guarda as afinidades já
// com o ritual. Pesado (puxa o Oráculo): só por import dinâmico no App.
import type { OracleInput } from '../../oracle';
import { planetProminence } from '../astrology/prominence';
import { generateOracleAxes } from '../axes';
import { FICHA_VERSAO, type PerfilDoPet } from '../identity';
import type { SoulProfile } from '../profile';
import { applyRitualAnswers } from '../ritualAnswers';
import { CLASS_ELEMENT_ORDER, type OracleAxes } from '../types';

/** Os eixos a partir das camadas JÁ salvas (as respostas cruas do teste não ficam no perfil). Mesma montagem de
 *  `buildSoulProfile`; `renovarPerfil.test.ts` trava a igualdade. */
function eixosDoPerfil(soul: SoulProfile): OracleAxes {
  const { psychometric: { traits, jung }, astrology, numerology } = soul;
  const facets: Record<string, number> = {};
  for (const t of Object.values(traits)) for (const f of t.facets) facets[`${t.dimension}:${f.facet}`] = f.score;
  return generateOracleAxes({
    traits: {
      openness: traits.openness.score, conscientiousness: traits.conscientiousness.score, extraversion: traits.extraversion.score,
      agreeableness: traits.agreeableness.score, neuroticism: traits.neuroticism.score, honestyHumility: traits.honestyHumility.score,
    },
    facets,
    jung: { EI: jung.axes.EI.score, SN: jung.axes.SN.score, TF: jung.axes.TF.score, JP: jung.axes.JP.score },
    astrologyElements: astrology.distribution.elements,
    astrologyPolarities: astrology.distribution.polarities,
    planetProminence: planetProminence(astrology),
    timeUnknown: soul.onboarding.timeUnknown,
    numerologyNumbers: [
      numerology.lifePath.value, numerology.expression.value, numerology.soulUrge.value,
      numerology.personality.value, numerology.birthday.value, numerology.maturity.value,
    ],
  });
}

/** Perfil do pet que está nascendo agora. Perfil incompleto (sem alma, ou de formato antigo demais) volta como veio, sem a marca. */
export function renovarPerfil<T extends OracleInput>(perfil: T): T & PerfilDoPet {
  try {
    const oracle = eixosDoPerfil(perfil.soulProfile!);
    const afinidades = applyRitualAnswers(oracle, perfil.answers).classElements;
    if (!CLASS_ELEMENT_ORDER.every(id => Number.isFinite(afinidades[id]))) return perfil;
    return { ...perfil, soulProfile: { ...perfil.soulProfile!, oracle }, fichaVersao: FICHA_VERSAO, afinidades };
  } catch {
    return perfil;
  }
}
