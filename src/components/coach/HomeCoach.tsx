import { useEffect, useState } from 'react';
import { CoachMark, type CoachMarkProps } from './CoachMark';
import { FUNCTION_NPC_ART } from '../../assets/soulmon/npcs';
import type { HomeCoachState, HomeCoachStep } from '../../utils/homeCoach';
import type { Language } from '../../utils/i18n';
import { tx } from '../../utils/i18n';

type Passo = Pick<CoachMarkProps, 'alvo' | 'bloqueia' | 'esperaMs' | 'noTopo'> & { pt: string; en: string };

/** O roteiro do dono (25/11/2026). Passo sem `alvo` é só fala; com `alvo`, avança pelo gesto real. */
function passo(step: HomeCoachStep, meetTaskId: string | undefined): Passo {
  switch (step) {
    case 'task': return {
      alvo: meetTaskId ? `li[data-flip-key="t:${meetTaskId}"] [data-ritual-check]` : '[data-coach="sem-missao"]',
      pt: 'Clique para informar que cumpriu a missão.', en: 'Tap to report that you completed the mission.',
    };
    case 'folder': return {
      alvo: '[data-cuidado="mochila"]',
      pt: 'Quando você cumpre uma missão, ganha alimento.', en: 'When you complete a mission, you earn food.',
    };
    case 'feed': return {
      alvo: ['[data-mochila] [data-item]', '[data-cuidado="mochila"]'], bloqueia: false, esperaMs: 4000,
      pt: 'Arraste a comida até o seu Soulmon.', en: 'Drag the food to your Soulmon.',
    };
    case 'energy': return {
      pt: 'Quando seu Soulmon está alimentado, ele recupera energia mais rápido. Se ficar com fome, pode perder saúde.',
      en: 'A fed Soulmon recovers energy faster. If it goes hungry, it can lose health.',
    };
    case 'shower': return {
      alvo: '[data-cuidado="banho"]',
      pt: 'Dê banho regularmente para limpar sujeira e cocô.', en: 'Give it a bath regularly to wash off dirt and poop.',
    };
    case 'plus': return {
      alvo: '[data-ritual-add]',
      pt: 'Clique aqui para criar novas tarefas ou hábitos.', en: 'Tap here to create new tasks or habits.',
    };
    case 'later': return {
      noTopo: true,
      pt: 'Acho que por hora é o bastante. Se tiver mais dúvidas, me procure em Ajuda.',
      en: 'I think that is enough for now. If you have more questions, look for me in Help.',
    };
    case 'avatar': return {
      alvo: '[data-profile-avatar-btn]',
      pt: 'Toque na sua foto de perfil.', en: 'Tap your profile picture.',
    };
    case 'help': return {
      alvo: '[data-coach="help"] [data-group-toggle]', esperaMs: 5000,
      pt: 'Abra a Ajuda.', en: 'Open Help.',
    };
    case 'welcome': return {
      pt: 'Bem-vindo(a) ao mundo de Soulmon! Estou ansiosa para vê-lo se tornar sua melhor versão junto do seu Soulmon! Até breve!',
      en: 'Welcome to the world of Soulmon! I look forward to seeing you become your best self alongside your Soulmon! See you soon!',
    };
  }
}

export function HomeCoach({ state, language, meetTaskId, semComida, onPular, onAvancar }: {
  state: HomeCoachState;
  language: Language;
  meetTaskId: string | undefined;
  /** Não há o que arrastar (ou o pet recusa comer): o passo da comida oferece "Continuar". */
  semComida: boolean;
  onPular: () => void;
  onAvancar: (de: HomeCoachStep) => void;
}) {
  const isPt = language === 'pt-BR';
  const p = passo(state.step, meetTaskId);
  // A comida da missão chega ~3 s depois do check: o "Continuar" por falta de comida espera isso.
  const semComidaFirme = useDepois(state.step === 'feed' && semComida, 4000);
  return (
    <CoachMark
      key={state.step}
      alvo={p.alvo}
      bloqueia={p.bloqueia}
      noTopo={p.noTopo}
      esperaMs={p.esperaMs}
      npc={{ speaker: 'Ambra', art: FUNCTION_NPC_ART.onboarding }}
      falas={[isPt ? p.pt : p.en]}
      language={language}
      avancou={state.feito}
      continuar={semComidaFirme ? true : undefined}
      rotuloContinuar={state.step === 'welcome' ? tx('Até breve', 'See you soon') : undefined}
      onPular={onPular}
      onAvancar={() => onAvancar(state.step)}
    />
  );
}

/** `true` só depois de a condição se manter por `ms`. */
function useDepois(cond: boolean, ms: number): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!cond) { setOk(false); return; }
    const t = window.setTimeout(() => setOk(true), ms);
    return () => window.clearTimeout(t);
  }, [cond, ms]);
  return cond && ok;
}

export default HomeCoach;
