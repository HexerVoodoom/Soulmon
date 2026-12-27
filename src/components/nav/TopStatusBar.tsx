import { isDesktopStore } from '../../utils/desktopStore';
import { createContext, useContext, useLayoutEffect, type ReactNode } from 'react';
import type { Language } from '../../utils/i18n';
import { InfoTip } from '../ui/InfoTip';
import { CreditIcon } from '../ui/CreditIcon';
import { HonorIcon } from '../ui/HonorIcon';
import { BitsIcon } from '../ui/BitsIcon';
import { PixelIcon } from '../ui/PixelIcon';
import { statTip } from '../home/statTips';
import { useGameStateOptional } from '../../contexts/GameStateContext';
import { useRiftTalents } from '../../contexts/useTalentBonus';
import { diamondsText, minigameBitsCap, minigameBitsToday } from '../../utils/currencies';
import { playerDayKey } from '../../utils/playerDay';
import { tx } from '../../utils/i18n';
import { formatarNumero, localeAtivo } from '../../utils/formato';

/**
 * A BARRINHA DO TOPO (24/11/2026, P2 + arte da P6): faixa fina FIXA no topo do Mapa e dos prédios (`AreaSheet`).
 * ESQUERDA: Bits | Energia. DIREITA, colada ao canto: Honra | Créditos (diamante). No meio, espaço vazio (4 slots; sem Corações, ordem do dono 24/11/2026).
 * Cada valor mora numa bordinha de bronze (`.sm2-topbar__slot`, 9-slice horizontal). Layout e larguras em `.sm2-topbar*` no index.css.
 *
 * Os valores vêm por PROP (o Mapa) ou pelo `TopStatusBarContext` (as folhas dos prédios, que não recebem saldo: o `App` provê o contexto em volta do `AreaView`).
 * Sem prop e sem contexto, não renderiza nada (Home, testes de folha isolada).
 *
 * Enquanto montada, ela publica `--sm2-topbar-push` (a altura da faixa) na raiz do documento: as âncoras de canto (`cornerAnchor.ts`) e o topo das áreas
 * somam esse valor e descem para baixo da faixa; sem a barra o valor é 0 e nada muda.
 */
export interface TopStatusBarData {
  language: Language;
  credits: number;
  emblems: number;
  bits: number;
  /** Energia de agora e o teto (`maxEnergyOf`). */
  energy: number;
  maxEnergy: number;
  /** Abre a loja de Créditos (`CreditsModal`); o botão do popover do diamante só existe com isto e fora da Steam. */
  onBuyCredits?: () => void;
}

export const TopStatusBarContext = createContext<TopStatusBarData | null>(null);

/** Valor grande abreviado: `99999` → `99k`, `1234` → `1.2k` (PT: `1,2k`), `1000000` → `1M`. Abaixo de `de` devolve o número inteiro com milhar. */
export function abreviar(n: number, language: Language, de = 1000): string {
  const v = Math.max(0, Math.floor(n));
  if (v < de) return formatarNumero(v, undefined, localeAtivo(language === 'pt-BR'));
  const [k, sufixo] = v >= 1_000_000 ? [v / 1_000_000, 'M'] : [v / 1000, 'k'];
  const txt = k >= 10 ? String(Math.floor(k)) : (Math.floor(k * 10) / 10).toFixed(1).replace(/\.0$/, '');
  return `${language === 'pt-BR' ? txt.replace('.', ',') : txt}${sufixo}`;
}

/** Energia no slot: "atual/teto"; com teto de 2+ dígitos (>= 10) só o atual, para nunca cortar nos 60 px. */
export function formatEnergia(atual: number, teto: number): string {
  return teto >= 10 ? String(atual) : `${atual}/${teto}`;
}

const PUSH_VAR = '--sm2-topbar-push';
/** Barras montadas AGORA (a da cena e a da folha coexistem): o push só sai da raiz quando a ÚLTIMA desmonta — antes a primeira a sair zerava o push e o voltar do prédio subia para trás da barra (bug do dono, ao abrir o NPC). */
let barrasMontadas = 0;

export function TopStatusBar({ data, covered = false }: { data?: TopStatusBarData; covered?: boolean }) {
  const ctx = useContext(TopStatusBarContext);
  const d = data ?? ctx;
  const on = d != null;
  const gs = useGameStateOptional()?.gameState;
  const { riftBitsCap } = useRiftTalents();
  // Layout effect: o push existe ANTES da 1ª pintura (o index.css também o define por `:root:has([data-topbar])`, sem depender de JS).
  useLayoutEffect(() => {
    if (!on) return;
    const root = document.documentElement;
    barrasMontadas += 1;
    root.style.setProperty(PUSH_VAR, 'var(--sm2-topbar-h)');
    return () => {
      barrasMontadas -= 1;
      if (barrasMontadas <= 0) { barrasMontadas = 0; root.style.removeProperty(PUSH_VAR); }
    };
  }, [on]);
  if (!d) return null;
  const isPt = d.language === 'pt-BR';
  const lang = d.language;

  const tip = () => {
    const t = statTip('energy', isPt);
    return <><b>{t.title}</b> — <b>{t.upLabel}</b> {t.up} <b>{t.downLabel}</b> {t.down}</>;
  };
  // Ganho de HOJE contra o teto: só os jogos têm teto (`minigameBits`); os outros ganhos de Bits não contam aqui.
  const hojeBits = () => {
    if (!gs) return null;
    const cap = minigameBitsCap(riftBitsCap);
    const n = Math.min(cap, minigameBitsToday(gs, playerDayKey(new Date(), gs.playerDayTz)));
    return <span data-topbar-bits-hoje className="sm2-num" style={{ display: 'block', marginTop: 4 }}><b>{isPt ? `Ganhos hoje nos jogos: ${n}/${cap}` : `Earned today in games: ${n}/${cap}`}</b></span>;
  };
  const slot = (id: string, label: string, icon: ReactNode, value: string, body: ReactNode, align: 'left' | 'right') => (
    <InfoTip
      key={id}
      language={lang}
      align={align}
      autoCloseMs={4000}
      label={label}
      className="sm2-topbar__slot"
      style={{ minHeight: 28 }}
      trigger={<span data-topbar-slot={id} className="sm2-topbar__in">{icon}<span className="sm2-topbar__val">{value}</span></span>}
    >
      {body}
    </InfoTip>
  );

  return (
    <div
      data-topbar
      data-covered={covered ? '' : undefined}
      className="sm2-topbar"
      style={covered ? { visibility: 'hidden' } : undefined}
      onClick={e => e.stopPropagation()}
    >
      <div className="sm2-topbar__grupo sm2-topbar__grupo--esq">
        {slot('bits', `${d.bits.toLocaleString(lang)} Bits — ${tx('como conseguir', 'how to earn')}`, <BitsIcon size={24} />, abreviar(d.bits, lang, 10000),
          <>{tx('Bits: ganhe cumprindo o dia (tarefas e hábitos) e jogando minijogos, a Masmorra e a Arena. Gaste na loja.', 'Bits: earn them by finishing your day (tasks and habits) and playing minigames, the Dungeon and the Arena. Spend them in the shop.')}{hojeBits()}</>, 'left')}
        {slot('energia', isPt ? `Energia: ${d.energy} de ${d.maxEnergy}` : `Energy: ${d.energy} of ${d.maxEnergy}`, <PixelIcon name="energia" size={24} />, formatEnergia(d.energy, d.maxEnergy), tip(), 'left')}
      </div>
      <div className="sm2-topbar__grupo sm2-topbar__grupo--dir">
        {slot('honra', isPt ? `${d.emblems.toLocaleString(lang)} de Honra — como conseguir` : `${d.emblems.toLocaleString(lang)} Honor — how to earn`, <HonorIcon size={24} />, abreviar(d.emblems, lang),
          tx('Honra: ganhe em combates do Torneio, no treino e em missões da semana. Gaste na aba Honra das lojinhas.', 'Honor: earn it in Tournament fights, sparring and weekly missions. Spend it in the Honor tab of the shops.'), 'right')}
        {slot('credito', `${diamondsText(d.credits)} — ${tx('como conseguir', 'how to get')}`, <CreditIcon size={24} />, abreviar(d.credits, lang),
          isDesktopStore() ? tx('Diamantes: servem para pacotes de Bits e para sortear de novo.', 'Diamonds: use them for Bits packs and rerolls.')
          : <>
            {tx('Diamantes: só por compra com dinheiro real. Servem para pacotes de Bits e para sortear de novo.', 'Diamonds: only by purchase with real money. Use them for Bits packs and rerolls.')}
            {d.onBuyCredits && (
              <button type="button" data-topbar-comprar-creditos className="sm2-kit-btn sm2-kit-btn-md sm2-kit-btn-primary sm2-topbar__comprar" onClick={d.onBuyCredits}>
                {tx('Comprar diamantes', 'Buy diamonds')}
              </button>
            )}
          </>, 'right')}
      </div>
    </div>
  );
}
