/**
 * PASSOS — o cartão opcional, e a palavra opcional é literal.
 *
 * Apresentação PURA de `utils/steps.ts`: recebe tudo por props, não lê
 * GameState, não chama o plugin, não toca localStorage. Quem lê o sensor e
 * persiste o agregado é o App.
 *
 * ───────────────────────────────────────────────────────────────────────────
 * AS TRÊS REGRAS QUE ESTA TELA CARREGA
 * ───────────────────────────────────────────────────────────────────────────
 * 1. **Consentimento ANTES do diálogo do sistema** (steps.ts, regra 3). Nada de
 *    `onRequestPermission()` sem ter mostrado `stepsConsentCopy` — isso é bug de
 *    conformidade (política do Play + LGPD), não de UX. E RECUSAR é tão fácil
 *    quanto aceitar: os dois são botões do mesmo tamanho, lado a lado, sem
 *    hierarquia visual empurrando para o "sim". Padrão escuro é justamente a
 *    recusa escondida num link cinza.
 * 2. **Passos NUNCA pontuam sozinhos** (steps.ts, regra 1). A frase está na
 *    tela, sempre visível, não escondida num "saiba mais": o passo CONFIRMA um
 *    hábito que a pessoa já marcou. Nenhum número aqui vira HP, energia,
 *    `perfectDays` ou peso de esforço.
 * 3. **Sem sensor não existe desvantagem** (steps.ts, regra 2). Com
 *    `available === false` (o caso da PWA, que é a maior parte da base) esta
 *    tela NÃO mostra erro, NÃO mostra medidor vazio e NÃO diz que a pessoa está
 *    perdendo alguma coisa — no máximo uma linha neutra de "este aparelho não
 *    tem contador", e `onDismiss` some com ela de vez.
 *
 * O medidor de meta é COLEÇÃO, não desempenho: ele não tem estado de falha, não
 * fica vermelho e não existe texto de "faltam X passos para a meta" — a meta é
 * uma referência de caminhada, nunca uma cobrança.
 */
import { DEFAULT_STEP_GOAL, STEP_GOAL_OPTIONS, stepsConsentCopy, stepsGoalProgress } from '../utils/steps';
import type { ReactNode } from 'react';
import type { Language } from '../utils/i18n';
import { GroupCard, sm2Button, sm2Hint, sm2Text } from './form/FormKit';
import { InfoTip } from './ui/InfoTip';
import { formatarNumero, localeAtivo } from '../utils/formato';
import { tx } from '../utils/i18n';

/*
 * CANVAS "CONTA" (20/09/2026, `Passos.dc.html`, CONTA-11/12): o consentimento
 * é o card SIS-03 "Count your steps?" (Cinzel 20, caixa de frase — era
 * `PixelPanel` Silkscreen), "Count them" `primary` + "Not now" `outline` do
 * MESMO tamanho; com permissão, o número do dia em mono 24 `tabular-nums`
 * (valor = mono; leitura, não placar) e o `.meter` SIS-07 em `primary-fill`.
 * O ramo "sem sensor" não é desenhado (DECISÕES §15 S2: o App só monta com
 * `available` literal; `!available` devolve nada).
 */

export interface StepsCardProps {
  /** Dentro de outro cartão ("Seu ritmo"): sem moldura própria. */
  embedded?: boolean;
  /** Total de passos de hoje (`StepsRecord.today`). */
  steps: number;
  /** O aparelho tem contador (`isStepsAvailable`). `false` = PWA/sem sensor:
   *  o cartão não existe (regra 3 — sem sensor não há desvantagem nem aviso). */
  available: boolean;
  /** Já concedida (`hasStepsPermission`). */
  hasPermission: boolean;
  /** Meta diária. Padrão `DEFAULT_STEP_GOAL`. */
  goal?: number;
  /** Escolha da meta diária (missão especial). Ausente = sem a linha de escolha. */
  onChangeGoal?: (goal: number) => void;
  /** Meta TRAVADA de hoje (a troca em `goal` só vale amanhã). Ausente = `goal`. */
  todayGoal?: number;
  language: Language;
  /** Só chame depois desta tela de consentimento — nunca antes. */
  onRequestPermission: () => void;
  /** Recusar, ou tirar o cartão da frente. Sem custo, sem confirmação. */
  onDismiss: () => void;
}

/** `embedded`: dentro de outro cartão ("Seu ritmo"), sem moldura própria. */
function Card({ embedded, title, children }: { embedded?: boolean; title: string; children: ReactNode }) {
  if (!embedded) return <GroupCard title={title}>{children}</GroupCard>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h3 className="sm2-title" style={{ margin: 0, fontSize: 'var(--sm2-text-md)' }}>{title}</h3>
      {children}
    </div>
  );
}

export function StepsCard({
  embedded,
  steps, available, hasPermission, goal = DEFAULT_STEP_GOAL,
  language, onRequestPermission, onDismiss, onChangeGoal, todayGoal,
}: StepsCardProps) {
  const isPt = language === 'pt-BR';

  // ── Sem sensor: nada. O app inteiro funciona igual, e dizer isso num
  // cartão seria mais um medidor a administrar (S2: ramo sem caminho vivo).
  if (!available) return null;

  // ── Consentimento: o que é lido, para quê, e o que não guardamos ────────
  if (!hasPermission) {
    const copy = stepsConsentCopy(language);
    return (
      <Card embedded={embedded} title={copy.title}>
        <p style={{ ...sm2Text, margin: 0 }}>{copy.what}</p>
        <p style={{ ...sm2Text, margin: 0 }}>{copy.why}</p>
        <p style={sm2Hint}>{copy.privacy}</p>

        {/* Aceitar e recusar têm o MESMO peso: mesma largura, mesma altura,
            lado a lado. Recusa escondida é padrão escuro. */}
        <div className="sm2-conta-two">
          <button type="button" onClick={onDismiss} style={sm2Button('outline')}>
            {copy.decline}
          </button>
          <button type="button" onClick={onRequestPermission} style={sm2Button('primary')}>
            {copy.accept}
          </button>
        </div>
      </Card>
    );
  }

  // ── Com permissão: o número, a meta e o limite honesto ──────────────────
  const shownGoal = todayGoal ?? goal;
  const ratio = stepsGoalProgress(steps, shownGoal);
  const shown = Math.max(0, Math.floor(steps || 0));
  const locale = localeAtivo(isPt); // idioma extra do usuário (data-locale) vence o par PT/EN fixo

  return (
    <Card embedded={embedded} title={tx('Passos de hoje', "Today's steps")}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {/* O dado do dia em mono `tabular-nums` (D-K3): é o número que mais
            muda do cartão — sem largura fixa de dígito ele pula de posição a
            cada leitura do sensor. */}
        <span className="sm2-conta-bignum">{formatarNumero(shown, undefined, localeAtivo(isPt))}</span>
        <span className="sm2-num" style={sm2Hint}>
          {isPt
            ? `de ${formatarNumero(shownGoal, undefined, locale)} passos`
            : `of ${formatarNumero(shownGoal, undefined, locale)} steps`}
        </span>
      </div>

      <div
        className="sm2-kit-meter"
        role="img"
        aria-label={tx('Progresso de passos do dia', "Today's step progress")}
      >
        <div className="sm2-kit-meter-fill" style={{ width: `${Math.round(Math.max(0, Math.min(1, ratio)) * 100)}%` }} />
      </div>

      {onChangeGoal && (
        <div data-step-goal-choice="" role="group" aria-label={tx('Meta diária de passos', 'Daily step goal')} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={sm2Hint}>{tx('Meta diária de passos', 'Daily step goal')}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {STEP_GOAL_OPTIONS.map(g => (
              <button key={g} type="button" data-step-goal={g} aria-pressed={g === goal} onClick={() => onChangeGoal(g)} style={sm2Button(g === goal ? 'primary' : 'outline', false, 'sm')}>
                {formatarNumero(g, undefined, localeAtivo(isPt))}
              </button>
            ))}
          </div>
          {todayGoal !== undefined && todayGoal !== goal && (
            <span data-step-goal-tomorrow="" style={sm2Hint}>
              {isPt
                ? `A nova meta vale a partir de amanhã. A de hoje continua ${formatarNumero(todayGoal, undefined, locale)}.`
                : `Your new goal starts tomorrow. Today's stays at ${formatarNumero(todayGoal, undefined, locale)}.`}
            </span>
          )}
        </div>
      )}

      {/* A REGRA DE PRODUTO (I13: atrás do "?"; o consentimento dos passos
          continua inteiro em `stepsConsentCopy`). */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <InfoTip language={language} label={tx('Como os passos contam', 'How steps count')} align="right" style={{ minHeight: 24 }}>
          {tx('Passos não valem ponto sozinhos: confirmam um hábito de saúde que você já marcou e movem uma missão opcional que vale como um hábito.', 'Steps never score on their own: they confirm a health habit you marked and power an optional daily special that counts as one habit toward evolution.')}
        </InfoTip>
      </div>
    </Card>
  );
}

export default StepsCard;
