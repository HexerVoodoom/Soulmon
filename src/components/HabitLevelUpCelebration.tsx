import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CtaButton } from './ui/CtaButton';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { arteDoNivel } from '../utils/habitoNivelArte';
import { barramentoAtual } from '../utils/audioBus';
import { playLevelUp } from '../utils/sounds';
import type { Language } from '../utils/i18n';
import '../styles/lazy/HabitoLevelUp.css';

/**
 * A celebração de um HÁBITO subir de nível (23/12/2026, folha aprovada pelo dono): tela cheia, raios de luz girando, a arte do NOVO nível, o nome do
 * hábito, "LV n", a meta nova (dado real do hábito; sem meta = sem a caixa) e o Soulmon ATUAL do jogador dando um pulinho. Peças da "Poção criada"
 * (raios com `sm2-potion-spin` do index, `CtaButton`, `useDialogA11y`). Som: `playLevelUp` (só com áudio já liberado por gesto; aceitar o convite é um). Movimento reduzido: raios e pulo
 * param pelo CSS. Item `habitLevelUp` da fila (`utils/presentationQueue.ts`); o voltar do Android fecha pelo `fail`/skip do App.
 */
export function HabitLevelUpCelebration({ language, habitName, level, goal, petUrl, onClose }: {
  language: Language; habitName: string; level: number; goal?: string; petUrl?: string | null; onClose: () => void;
}) {
  const isPt = language === 'pt-BR';
  const ref = useDialogA11y<HTMLDivElement>(true, onClose);
  useEffect(() => {
    try {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (barramentoAtual()?.ctx.state !== 'running') return;
      playLevelUp();
    } catch { /* som é enfeite */ }
  }, []);
  const rotuloNivel = isPt ? `Nível ${level}` : `Level ${level}`;
  const node = (
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="hlu-title" aria-describedby="hlu-desc" tabIndex={-1} data-habit-lvup className="sm2-hlu">
      <div className="sm2-hlu-stage" aria-hidden="true">
        <div className="sm2-hlu-glow" />
        <div className="sm2-hlu-rays" data-hlu-rays />
        <img src={arteDoNivel(level)} alt="" draggable={false} data-hlu-art className="sm2-hlu-hero" />
        {petUrl && <img src={petUrl} alt="" width={128} height={128} draggable={false} data-hlu-pet className="sm2-hlu-pet" />}
        <span className="sm2-hlu-spark" style={{ left: 8, top: 36 }}>✦</span>
        <span className="sm2-hlu-spark" style={{ right: 4, top: 8 }}>✦</span>
        <span className="sm2-hlu-spark sm2-hlu-spark-sm" style={{ right: 10, bottom: 20 }}>✦</span>
      </div>
      <p className="sm2-hlu-label" aria-hidden="true">{isPt ? 'HÁBITO SUBIU DE NÍVEL' : 'HABIT LEVEL UP'}</p>
      <h2 id="hlu-title" className="sm2-hlu-name">{habitName}</h2>
      <p id="hlu-desc" className="sm2-hlu-lv"><span aria-label={rotuloNivel}>LV{level}</span></p>
      {goal && <p data-hlu-goal className="sm2-hlu-goal"><small>{isPt ? 'Nova meta' : 'New goal'}</small>{goal}</p>}
      <div className="sm2-hlu-cta"><CtaButton width="auto" data-hlu-continue onClick={onClose}>{isPt ? 'Continuar' : 'Keep going'}</CtaButton></div>
    </div>
  );
  return typeof document === 'undefined' ? node : createPortal(node, document.body);
}
