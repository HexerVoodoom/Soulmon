/**
 * BOND UP (o componente guarda o nome antigo) — o display de subir de Vínculo (pedido do dono, 11/10/2026).
 *
 * Sobrepõe a tela, ESCURECE o fundo e só sai quando a pessoa TOCA: sem auto-dismiss, sem timer de
 * saída. É um intersticial — entra na fila do `App` (`const interstitial`, depois do marco do Bosque e
 * antes do sonho), monta lazy, UM por vez, z-index 300 (acima dos intersticiais, que são 200).
 *
 *  · O nível e o evento vêm de `utils/levelUp.ts` (`levelUpPending`): nunca persistido, sempre derivado
 *    de `bondLevelFor(totalXP)` contra o último celebrado. Vários níveis de uma vez = UM display
 *    "Lv A → Lv B" com o número FINAL grande.
 *  · O que ganhou vem dos donos (`levelUpGains`): ponto de talento, recompensas do Vínculo e portões.
 *    Tom: descrição de presente, nunca cobrança — nada de "faltam N".
 *  · BETA-2 (13/10/2026, 7.2): o resultado vive DIRETO sobre o fundo escurecido — sem caixa (o vidro saiu) e sem
 *    o sunburst rígido: no lugar, um glow difuso (gradiente radial que respira). Sem "Seu vínculo cresceu" e sem
 *    pontos de talento (eram redundantes: o número já diz). Quando o nível abre algo, aparece `Now Open` com o que abriu.
 *  · LUZ: o glow é CSS puro. A arte opcional (banner, moldura) entra por `utils/levelUpArt.ts`; sem o PNG,
 *    tudo é procedural e funciona hoje.
 *  · Movimento reduzido reduz o MOVIMENTO, nunca a pausa: sem luz animada, sem número que sobe, sem
 *    pulso — o display continua esperando o toque (regras no bloco canônico do `index.css`).
 *  · SOM (`playLevelUp`, categoria `marco`): a D11 mora AQUI. Só toca com a aba visível e com o áudio
 *    JÁ liberado por um gesto da sessão; o level up que chega na abertura do app nasce mudo.
 *  · A11y: `role="dialog"` + `aria-modal` + `aria-labelledby`, trap/Escape do `useDialogA11y`; o véu é
 *    toda a tela (tocar em qualquer lugar fecha), e há um botão real para teclado/leitor de tela.
 *    Um toque nos primeiros `ARM_MS` é ignorado: o toque que causou o level up não pode fechá-lo.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { usePrefersReducedMotion } from './ui/Viewport';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { levelUpGains, type LevelUpEvent } from '../utils/levelUp';
import { gateName } from '../utils/gates';
import { bondUpArt, BOND_UP_ENTRADA_MS, BOND_UP_H, BOND_UP_W, levelUpArt, LEVELUP_CHEVRON } from '../utils/levelUpArt';
import { barramentoAtual } from '../utils/audioBus';
import { playLevelUp } from '../utils/sounds';
import { bitsStyle } from '../utils/currencies';
import type { Language } from '../utils/i18n';
import { tx } from '../utils/i18n';

/** Escurecimento do fundo: mais denso que o scrim dos rituais (.55) — aqui o mundo some. */
const LEVELUP_SCRIM = 'rgba(2, 10, 12, .88)';
const INK = '#E9F5F2';
const CYAN = '#6EFFFB';
const GOLD = '#D9A05B';
/** P6 (beta-2): a dica de saída usa o `--sm2-muted` do vidro (#9DBCB4, ~9:1 sobre o fundo escuro do overlay) em vez de INK a 50–85% de opacidade. */
const HINT_INK = '#9DBCB4';
/** Janela em que o toque é ignorado (o gesto que causou a subida ainda está "no ar"). */
export const ARM_MS = 450;
/** O número sobe de `from` até `to` neste tempo, em passos (nunca mais de `MAX_STEPS`). */
const COUNT_MS = 900;
const MAX_STEPS = 14;

interface Props {
  event: LevelUpEvent;
  language: Language;
  /** Sprite atual do pet, quando existe. */
  spriteUrl?: string | null;
  /** Chamado UMA vez, só por gesto (toque, Enter/Espaço no botão, Escape). */
  onDone: (celebrated: number) => void;
}

export function LevelUpOverlay({ event, language, spriteUrl, onDone }: Props) {
  const isPt = language === 'pt-BR';
  const reduced = usePrefersReducedMotion();
  const armed = useRef(false);
  const done = useRef(false);
  const [shown, setShown] = useState(reduced ? event.to : event.from);
  const [bannerOk, setBannerOk] = useState(true);
  const [fase, setFase] = useState<'entrada' | 'laco'>('entrada');
  const gains = levelUpGains(event.from, event.to);
  const frameArt = levelUpArt('frame');
  const many = event.to - event.from > 1;

  const finish = useCallback(() => {
    if (!armed.current || done.current) return;
    done.current = true;
    onDone(event.to);
  }, [onDone, event.to]);
  const dialogRef = useDialogA11y<HTMLDivElement>(true, finish);

  useEffect(() => {
    const t = setTimeout(() => { armed.current = true; }, ARM_MS);
    return () => clearTimeout(t);
  }, []);

  // A entrada do emblema toca uma vez; o laço já vem carregado para a troca não piscar.
  useEffect(() => {
    if (reduced) return;
    new Image().src = bondUpArt('laco', isPt);
    const t = setTimeout(() => setFase('laco'), BOND_UP_ENTRADA_MS);
    return () => clearTimeout(t);
  }, [reduced, isPt]);

  // O SOM (D11 no chamador): aba visível + áudio já liberado por um gesto desta sessão.
  useEffect(() => {
    try {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (barramentoAtual()?.ctx.state !== 'running') return;
      playLevelUp();
    } catch { /* som é enfeite: nunca derruba o display */ }
    if (!reduced) { try { navigator.vibrate?.([30, 40, 60]); } catch { /* noop */ } }
  }, [reduced]);

  // O número que SOBE (só com movimento; reduzido mostra o final direto, a pausa fica).
  useEffect(() => {
    if (reduced) { setShown(event.to); return; }
    const total = event.to - event.from;
    if (total <= 0) { setShown(event.to); return; }
    const steps = Math.min(total, MAX_STEPS);
    let i = 0;
    setShown(event.from);
    const id = setInterval(() => {
      i += 1;
      setShown(Math.min(event.to, Math.round(event.from + (total * i) / steps)));
      if (i >= steps) clearInterval(id);
    }, COUNT_MS / steps);
    return () => clearInterval(id);
  }, [reduced, event.from, event.to]);

  /* LAYOUT (dono, 12/11/2026): coluna de altura cheia — o emblema BOND UP no TOPO, o pet ocupando a maior área no meio
     (flex 1) e o LV + "Tap to continue" na BASE (zona do polegar). Safe-area em cima e embaixo. Só layout/estilo. */
  const wrap: CSSProperties = {
    position: 'fixed', inset: 0, zIndex: 300,
    background: LEVELUP_SCRIM,
    display: 'flex', alignItems: 'stretch', justifyContent: 'center',
    padding: 'calc(16px + env(safe-area-inset-top, 0px)) 16px calc(12px + env(safe-area-inset-bottom, 0px))', boxSizing: 'border-box',
    cursor: 'pointer', outline: 'none',
    WebkitTapHighlightColor: 'transparent',
    overflow: 'hidden',
  };
  const mono: CSSProperties = { ...bitsStyle, color: INK };
  /** A voz do aparelho (Silkscreen) para a palavra e o número DENTRO do vidro; o mono de calculadora fica no resto. */
  const pixel: CSSProperties = { fontFamily: 'var(--sm2-font-pixel)', fontWeight: 400, fontVariantNumeric: 'tabular-nums' };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lvup-title"
      aria-describedby="lvup-desc"
      tabIndex={-1}
      data-level-up
      onClick={finish}
      style={wrap}
    >
      <div data-lvup-column style={{ position: 'relative', width: '100%', maxWidth: 560, minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
        <h2 id="lvup-title" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', margin: 0 }}>
          {isPt ? `Vínculo nível ${event.to}` : `Bond level ${event.to}`}
        </h2>

        {/* TOPO: o EMBLEMA BOND UP (dono, 05/11/2026) com o GLOW TIFFANY em CSS atrás (sem borda dura; parado em movimento reduzido).
            Sem a imagem, a palavra na voz do aparelho. */}
        <div aria-hidden="true" data-lvup-top style={{ position: 'relative', flex: 'none', display: 'flex', justifyContent: 'center', padding: '4px 12px 0' }}>
          <div
            data-lvup-emblem-glow
            className={reduced ? undefined : 'sm-lvup-glow'}
            style={{
              position: 'absolute', left: '-14%', right: '-14%', top: '-14%', bottom: '-14%', pointerEvents: 'none',
              background: 'radial-gradient(closest-side, rgba(10,186,181,.5) 0%, rgba(10,186,181,.3) 45%, rgba(10,186,181,.1) 75%, rgba(10,186,181,0) 100%)',
              filter: 'blur(14px)',
            }}
          />
          <div style={{ position: 'relative' }}>
            {bannerOk ? (
              <img
                src={bondUpArt(reduced ? 'fixo' : fase, isPt)}
                alt=""
                width={BOND_UP_W}
                height={BOND_UP_H}
                data-lvup-banner
                onError={() => setBannerOk(false)}
                style={{ width: 'min(96vw, 460px, 30vh)', maxWidth: 'none', height: 'auto', display: 'block', flex: 'none', imageRendering: 'pixelated' }}
              />
            ) : (
              <p
                data-lvup-banner-text
                className={reduced ? undefined : 'sm-lvup-banner'}
                style={{ ...pixel, margin: 0, fontSize: 28, letterSpacing: '0.14em', color: GOLD, textShadow: '0 2px 0 #3a2410' }}
              >
                {tx('VÍNCULO UP', 'BOND UP')}
              </p>
            )}
          </div>
        </div>

        {/* MEIO: o pet na MAIOR área (flex 1), o glow difuso centrado NELE. O sprite (256²) escala proporcional
            (`contain`, nunca corta nem deforma), com pixel nítido; teto de 512 px (2× inteiro) para não borrar. */}
        <div
          aria-hidden="true"
          data-lvup-stage
          style={{ position: 'relative', flex: '1 1 0%', minHeight: 0, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            <div
              data-lvup-glow
              className={reduced ? undefined : 'sm-lvup-glow'}
              style={{
                height: '130%', aspectRatio: '1 / 1', maxWidth: 'none', flex: 'none',
                borderRadius: '50%',
                background: 'radial-gradient(closest-side, rgba(110,255,251,.34) 0%, rgba(110,255,251,.14) 42%, rgba(217,160,91,.07) 68%, rgba(217,160,91,0) 100%)',
                filter: 'blur(10px)',
              }}
            />
          </div>
          {spriteUrl && (
            <img
              src={spriteUrl}
              alt=""
              width={256}
              height={256}
              data-lvup-pet
              className={reduced ? undefined : 'sm-lvup-pet'}
              style={{ position: 'relative', zIndex: 1, width: '100%', height: '100%', maxWidth: 512, maxHeight: 512, objectFit: 'contain', imageRendering: 'pixelated', display: 'block' }}
            />
          )}
        </div>

        {/* O que veio com o nível (só o que NÃO é redundante). Descrição de presente: nunca "faltam N". */}
        <div id="lvup-desc" data-lvup-gains style={{ flex: 'none', display: 'grid', gap: 6, color: INK, fontSize: 14, fontWeight: 500 }}>
          {gains.rewards.length > 0 && (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
              {gains.rewards.map((r) => (
                <li key={r.id} data-lvup-reward>{isPt ? r.namePt : r.nameEn}</li>
              ))}
            </ul>
          )}
          {gains.gates.length > 0 && (
            <div data-lvup-open style={{ display: 'grid', gap: 4 }}>
              <p data-lvup-open-label style={{ margin: 0, ...pixel, fontSize: 14, letterSpacing: '0.14em', color: GOLD, textTransform: 'uppercase' }}>
                {tx('Agora aberto', 'Now Open')}
              </p>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 4 }}>
                {gains.gates.map((g) => (
                  <li key={g} data-lvup-gate>{gateName(g, language)}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* BASE: o NÚMERO (plaquinha de LV), com a moldura opcional. */}
        <div aria-hidden="true" data-lvup-plate style={{ position: 'relative', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, minWidth: 150, minHeight: 68, padding: '2px 18px' }}>
          {frameArt && (
            <img src={frameArt} alt="" data-lvup-frame style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'fill', pointerEvents: 'none' }} />
          )}
          {/* A seta (dono, 05/11/2026): maior e POR CIMA, na mesma posição, ultrapassando os limites da barrinha. A caixa reserva
              o lugar no fluxo e a arte de 96² sai dela sem cortar (`overflow: visible`), em escala 1× exata. */}
          <span data-lvup-chevron-box style={{ position: 'relative', zIndex: 2, flex: 'none', width: 64, height: 52, overflow: 'visible' }}>
            <img src={LEVELUP_CHEVRON} alt="" width={96} height={96} data-lvup-chevron style={{ position: 'absolute', left: -26, top: -22, width: 96, height: 96, maxWidth: 'none', display: 'block', imageRendering: 'pixelated' }} />
          </span>
          <span style={{ ...pixel, fontSize: 16, letterSpacing: '0.16em', color: CYAN, alignSelf: 'center' }}>LV</span>
          <span
            data-lvup-number
            className={reduced ? undefined : 'sm-lvup-num'}
            style={{ ...pixel, fontSize: 48, lineHeight: 1, color: INK, textShadow: '0 0 12px rgba(110,255,251,.55), 0 3px 0 #061414' }}
          >
            {shown}
          </span>
        </div>

        {many && (
          <p data-lvup-range style={{ ...mono, flex: 'none', margin: 0, fontSize: 14, color: CYAN }}>
            Lv {event.from} → Lv {event.to}
          </p>
        )}

        {/* A SAÍDA é o toque (a tela toda); o botão existe para teclado e leitor de tela. */}
        <button
          type="button"
          data-lvup-continue
          className={reduced ? undefined : 'sm-lvup-hint'}
          style={{ flex: 'none', background: 'none', border: 0, font: 'inherit', boxSizing: 'border-box', padding: '10px 16px', cursor: 'pointer', color: HINT_INK, fontSize: 13, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}
        >
          {tx('Toque para continuar', 'Tap to continue')}
        </button>
      </div>
    </div>
  );
}
