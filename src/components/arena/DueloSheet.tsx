import { useEffect, useMemo, useState } from 'react';
import { sm2Button, sm2Card, sm2Hint, sm2Text } from '../form/FormKit';
import { GameVisor, VisorSprite } from '../games/GameKit';
import { getSpriteForStage } from '../../utils/sprites';
import { usePetScale } from '../../hooks/usePetScale';
import { petScaleStyle } from '../../utils/spriteScale';
import { ARENA_ROUNDS, ARENA_ROUND_COMP, elementLabel, loadBestiaryPool } from '../../utils/arena';
import { useGameStateOptional } from '../../contexts/GameStateContext';
import { soulLevel } from '../../utils/soulXP';
import { ARENA_CHOICES, ARENA_REROLL_FREE_PER_DAY, arenaCardElements, arenaCards, arenaFoesOfSeed, arenaRunIsStray, arenaSceneOfSeed, arenaRerollCost, arenaRerollsFreeLeft, arenaRerollsToday, type ArenaReroll } from '../../utils/arenaSorteio';
import { elementIcon } from '../../utils/elementIconArt';
import { Icon } from '../ui/Icon';
import { ModalInfo } from '../ui/InfoTip';
import type { Language } from '../../utils/i18n';
import { EnergyCost } from '../ui/EnergyCost';
import { DUEL_INVITE_ENERGY_COST, podeComprarConvites } from '../../utils/duelInvites';
import { bitsCategoryCap, minigameBitsCategoryToday } from '../../utils/currencies';
import { playerDayKey } from '../../utils/playerDay';

/**
 * DUELO (minimal-ui F5, Arena) — a porta de entrada da `ArenaGame`, a luta de
 * rodadas contra criaturas do bestiário com o elemento e a habilidade da
 * ficha. Mock aprovado: `propostas/arena/mock.html` (`#modalArena`: "sua
 * ficha" + CTA).
 *
 * BETA-2 (9.3 + 11.3, 13/10/2026): a Arena livre ganhou o seu PRÓPRIO bloco no mapa (o Torneio ficou no outro) e o elemento e os
 * golpes do Soulmon SAÍRAM desta folha — moram no Perfil do Soulmon (Laboratório, `components/perfil/SoulmonPerfil.tsx`). Sobrou o poder, a
 * escolha dos adversários e o botão.
 *
 * I9 (02/10/2026, histórico): o dono não entendia "Sua ficha / Neutro · elemento · golpe
 * básico · habilidade". Agora só o essencial — o elemento do Soulmon (com ícone),
 * o poder e os dois golpes, numa linha — e o que cada coisa significa mora atrás
 * de um "?" (`InfoTip`).
 *
 * A folha só MOSTRA a ficha e abre o jogo; a luta, o balanceamento e o que ela
 * rende continuam inteiros na `ArenaGame` (que não cobra coração nem tem porta
 * paga — CLAUDE.md, "encoraja, nunca um cobrador"). O mock prometia Emblemas
 * ("Honra") por vitória; a `ArenaGame` rende **Bits** e isso não mudou aqui —
 * mudar a moeda de um jogo é regra de economia, não fatia de UI.
 */

/** A linha da lista: o mesmo cartão das linhas do Torneio (`sm2Card`), elemento à esquerda e Fight à direita. */
const LINHA = { ...sm2Card, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', minHeight: 56, boxSizing: 'border-box' } as const;

/**
 * ARENA = VOCÊ ESCOLHE (guilda-lancamento PR1, 11/10/2026). `ARENA_CHOICES` desafios (4 desde 14/11/2026, §370; eram 3) de poder PARECIDO com o seu
 * (os adversários da Arena são sempre relativos ao level — `arenaFoe`), e o jogador seleciona contra quais
 * vai lutar. A semente do card é a da run: a `ArenaGame` luta exatamente o que o card mostrou. O Torneio é
 * o oposto, de propósito: lá o servidor sorteia pela faixa (`functions/api/_rankedPick.js`).
 */
export interface ArenaRerollProps {
  /** Dia do jogador (ISO, `playerDayIso` com o fuso do save): a semente dos cards e a virada dos rerolls grátis. */
  dayIso: string;
  /** Id estável da conta (`saveId`): parte da semente dos cards. */
  accountKey: string;
  /** O contador do save (`arenaReroll`). */
  reroll?: ArenaReroll;
  /** Saldo de Bits. */
  bits: number;
  /** Pede o reroll (o chamador desconta e grava); `false` = recusado. */
  onReroll: () => boolean;
  /** Runs terminadas no dia (`arenaRuns`): cada uma re-sorteia os cards de graça. */
  runs?: ArenaReroll;
  /** §222: o valor da escada (`arenaLadder`): o card mostra o que a luta vai ter. */
  ladder?: number;
  /** ⚔️ §458: o estoque de convites de Duelo e a troca por energia. Ausente = sem gate (testes antigos). */
  invites?: { count: number; max: number; perEnergy: number; canExchange: boolean; onExchange: () => boolean; onBegin: () => boolean };
}

function EscolhaDeAdversarios({ isPt, onFight, arena }: { isPt: boolean; onFight: (seed: number) => void; arena: ArenaRerollProps }) {
  const done = arenaRerollsToday(arena.reroll, arena.dayIso);
  const gs = useGameStateOptional()?.gameState; // o level do jogador: a forma do inimigo acompanha o HP que ele terá (`arenaStageForHp`)
  const playerLevel = gs ? soulLevel({ evolutionStage: gs.evolutionStage, perfectDays: gs.perfectDays, powerPoints: gs.powerPoints, harmonyPoints: gs.harmonyPoints, benevolencePoints: gs.benevolencePoints, degeneratedByHP: gs.degeneratedByHP, evoStatFloor: gs.evoStatFloor }) : undefined;
  // `ARENA_CHOICES` desafios do DIA, determinísticos (mesmos ao reabrir), elementos distintos, no máximo 1 Desgarrado.
  // §370: uma coluna só (o padrão desta folha): 4 cards de largura cheia cabem em 360 px sem rolagem lateral e o nome do chefe não corta.
  const runsDone = arenaRerollsToday(arena.runs, arena.dayIso);
  const seeds = useMemo(() => arenaCards(arena.dayIso, arena.accountKey, done, ARENA_CHOICES, runsDone), [arena.dayIso, arena.accountKey, done, runsDone]);
  const cost = arenaRerollCost(done);
  const free = arenaRerollsFreeLeft(done);
  const canReroll = arena.bits >= cost;
  const [pool, setPool] = useState<Awaited<ReturnType<typeof loadBestiaryPool>> | null>(null);
  /** QA r4: a carga do bestiário falhou (rede, cache frio). Antes, `.catch` vazio + `return null` sumiam com os cards sem aviso. */
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  useEffect(() => {
    let alive = true;
    setFalhou(false);
    loadBestiaryPool().then(p => { if (alive) setPool(p); }).catch(() => { if (alive) setFalhou(true); });
    return () => { alive = false; };
  }, [tentativa]);
  if (!pool && falhou) {
    return (
      <div data-arena-escolha-erro role="alert" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p style={{ ...sm2Hint, margin: 0 }}>
          {isPt ? 'Não deu para carregar os adversários agora.' : "Couldn't load the opponents right now."}
        </p>
        <button type="button" data-arena-escolha-retry onClick={() => setTentativa(t => t + 1)} style={{ ...sm2Button('outline'), width: '100%' }}>
          {isPt ? 'Tentar de novo' : 'Try again'}
        </button>
      </div>
    );
  }
  if (!pool) {
    return (
      <div data-arena-escolha-carregando aria-busy="true" aria-label={isPt ? 'Carregando os adversários' : 'Loading the opponents'} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {Array.from({ length: ARENA_CHOICES }, (_, i) => (
          <span key={i} aria-hidden="true" data-arena-card-placeholder style={{ ...LINHA, height: 56, opacity: 0.5 }} />
        ))}
      </div>
    );
  }
  return (
    <div data-arena-escolha role="list" aria-label={isPt ? 'Seus adversários' : 'Your opponents'} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {seeds.map((seed, i) => {
        const bossIdx = ARENA_ROUND_COMP[ARENA_ROUNDS - 1].indexOf('boss');
        const boss = arenaFoesOfSeed(seed, ARENA_ROUNDS, arena.ladder, playerLevel)[Math.max(0, bossIdx)];
        const els = arenaCardElements(seed); // §199: o elemento da RUN (o de todo inimigo, fundido nas combinadas)
        const semConvite = !!arena.invites && arena.invites.count < 1;
        const nomeEls = els.map(e => elementLabel(e, isPt)).join(' · ');
        return (
          <div key={seed} role="listitem" data-arena-card={i} style={LINHA}>
            {/* O ELEMENTO à esquerda (ícone do elemento do desafio); o Fight à direita. */}
            <span data-arena-card-elementos style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
              {els.slice(0, 3).map(e => {
                const a = elementIcon(e);
                return a ? <img key={e} src={a} alt="" width={32} height={32} style={{ width: 32, height: 32, imageRendering: 'pixelated' }} /> : null;
              })}
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ ...sm2Text, display: 'block', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {nomeEls}
              </span>
              <span style={{ ...sm2Hint, display: 'block' }}>
                {arenaRunIsStray(seed, arena.ladder) && <span data-arena-stray>{isPt ? 'Desgarrado · ' : 'Stray · '}</span>}
                {isPt ? 'Chefe: ' : 'Boss: '}{boss ? (isPt ? boss.namePt : boss.nameEn) : '—'}
              </span>
            </span>
            {/* WCAG 2.5.3 (Label in Name): o nome acessível começa pelo texto visível "Fight"/"Lutar". */}
            <button
              type="button" data-duelo-start data-arena-fight={i} disabled={semConvite} onClick={() => onFight(seed)}
              aria-label={isPt ? `Lutar — ${nomeEls}` : `Fight — ${nomeEls}`}
              style={{ ...sm2Button('primary', semConvite, 'sm'), flexShrink: 0, minWidth: 88 }}
            >
              {isPt ? 'Lutar' : 'Fight'}
            </button>
          </div>
        );
      })}
      <button
        type="button" data-arena-reroll disabled={!canReroll} onClick={() => { if (canReroll) arena.onReroll(); }}
        aria-label={free > 0 ? (isPt ? `Sortear outros ${ARENA_CHOICES} adversários, ${free} grátis` : `Draw ${ARENA_CHOICES} other opponents, ${free} free`) : (isPt ? `Sortear outros ${ARENA_CHOICES} adversários por ${cost} Bits` : `Draw ${ARENA_CHOICES} other opponents for ${cost} Bits`)}
        style={{ ...sm2Button('outline'), width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: canReroll ? 1 : 0.55 }}
      >
        <Icon name="refresh" size={24} tone="inherit" />
        <span data-arena-reroll-label>
          {free > 0
            ? (isPt ? `Sortear de novo · ${free} grátis` : `Draw again · ${free} free left`)
            : (isPt ? `Sortear de novo · ${cost} Bits` : `Draw again · ${cost} Bits`)}
        </span>
      </button>
      {!canReroll && (
        <p data-arena-reroll-faltam style={{ ...sm2Hint, margin: 0 }}>
          {isPt ? `Faltam ${cost - arena.bits} Bits para sortear de novo hoje.` : `${cost - arena.bits} more Bits needed to draw again today.`}
        </p>
      )}
    </div>
  );
}

/** ⚔️ §458: "Comprar convites" (1ª opção, no topo; pedido do dono, 16/11/2026): o custo à vista no botão (N convites por 1 energia); os convites aparecem em LEQUE no topo (`TicketFan`, montado pelo `AreaView`). Sem energia, o texto diz o caminho. */
function ComprarConvites({ isPt, inv }: { isPt: boolean; inv: NonNullable<ArenaRerollProps['invites']> }) {
  const [recusou, setRecusou] = useState(false);
  return (
    <div data-duelo-convites style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <button type="button" data-duelo-comprar onClick={() => setRecusou(!inv.onExchange())}
        style={{ ...sm2Button('outline'), width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {isPt ? 'Comprar convites' : 'Buy invites'}
        <EnergyCost amount={DUEL_INVITE_ENERGY_COST} />
      </button>
      <p data-duelo-convites-count className="sm2-num" style={{ ...sm2Hint, margin: 0, textAlign: 'center' }}>
        {isPt
          ? `${DUEL_INVITE_ENERGY_COST} energia = ${inv.perEnergy} convites`
          : `${DUEL_INVITE_ENERGY_COST} energy = ${inv.perEnergy} invites`}
      </p>
      {(recusou || inv.count < 1) && !inv.canExchange && (
        <p style={{ ...sm2Hint, margin: 0, textAlign: 'center' }}>
          {isPt ? 'Sem energia agora. Ela volta com o tempo.' : 'No energy right now. It comes back with time.'}
        </p>
      )}
    </div>
  );
}

/** O banner da folha (a ilustração que era do lobby da Arena): a arena de pedra turquesa com o Soulmon, DENTRO da folha como o do Torneio. */
function BannerArena({ evolutionStage, demoCharacterId }: { evolutionStage?: string; demoCharacterId?: string }) {
  const sprite = getSpriteForStage(evolutionStage ?? 'rookie', demoCharacterId, 256);
  const scale = usePetScale(evolutionStage ?? 'rookie', sprite);
  return (
    <div data-arena-banner style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--sm2-line)', display: 'flex', justifyContent: 'center' }}>
      <GameVisor height={56} scene={arenaSceneOfSeed(0).bg}>
        <VisorSprite src={sprite} alt="" style={{ left: '50%', marginLeft: -64, bottom: 4, ...petScaleStyle(scale) }} data-visor-pet />
      </GameVisor>
    </div>
  );
}

export function DueloSheet({ language, onStart, arena, evolutionStage, demoCharacterId, fichaAusente = false }: {
  language: Language;
  /** Sorteio dos cards e reroll (`utils/arenaSorteio.ts`): os cards mostram os MESMOS inimigos que a `ArenaGame` luta (`arenaFoesOfSeed`). */
  arena: ArenaRerollProps;
  /** Estágio/personagem do jogador: só desenham o Soulmon do banner. */
  evolutionStage?: string;
  demoCharacterId?: string;
  /** A ficha de habilidades não está neste aparelho: a luta usa o par genérico e a folha diz isso numa linha (era o aviso do lobby que saiu). */
  fichaAusente?: boolean;
  /** Chamado com a semente do desafio em que o jogador tocou em Lutar. */
  onStart: (seed?: number) => void;
}) {
  const isPt = language === 'pt-BR';
  // §456: teto de Bits por categoria. Linha calma, sem cor de alerta; bater o teto não fecha a Arena, só para de somar Bits.
  const gs = useGameStateOptional()?.gameState;
  const catCap = bitsCategoryCap(0);
  const catN = gs ? Math.min(catCap, minigameBitsCategoryToday(gs, playerDayKey(new Date(), gs.playerDayTz), 'arena')) : undefined;

  return (
    <div data-duelo style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <BannerArena evolutionStage={evolutionStage} demoCharacterId={demoCharacterId} />
      {arena.invites && podeComprarConvites(arena.invites.count) && <ComprarConvites isPt={isPt} inv={arena.invites} />}
      {/* 11.3 (beta-2): elemento e golpes saíram da Arena livre e moram no PERFIL do Soulmon (Laboratório) — fonte única em `utils/soulmonPerfil.ts`. */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ flex: 1 }} />
        <ModalInfo language={language} label={isPt ? 'Como funciona a Arena' : 'How the Arena works'} align="right">
          <span data-duelo-ajuda>
            <span style={{ display: 'block' }}>
              {isPt
                ? 'Elemento e golpes do seu Soulmon: veja no Perfil, no Laboratório.'
                : "Your Soulmon's element and strikes: see them in the Profile, in the Laboratory."}
            </span>
            <span data-duelo-como-lutar style={{ display: 'block', marginTop: 6 }}>
              <span style={{ display: 'block' }}>
                {isPt
                  ? 'Na luta, seu Soulmon ataca e se defende sozinho. Toque na tela (ou no mascote) para torcer.'
                  : 'In the fight, your Soulmon attacks and defends on its own. Tap the screen (or the mascot) to cheer.'}
              </span>
              <span style={{ display: 'block' }}>
                {isPt
                  ? 'No especial, toque no anel na hora certa; para esquivar do inimigo, deslize para o lado.'
                  : 'On its special, tap the ring at the right moment; to dodge the enemy’s, swipe sideways.'}
              </span>
            </span>
            <span style={{ display: 'block', marginTop: 6 }}>
              {isPt
                ? `Arena: ${ARENA_ROUNDS} rodadas PvE; você ESCOLHE os adversários (1 de ${ARENA_CHOICES} desafios), de poder parecido. Vencer rende Bits; perder não custa nada. Sortear de novo: ${ARENA_REROLL_FREE_PER_DAY} grátis por dia, depois Bits.`
                : `Arena: ${ARENA_ROUNDS} PvE rounds; you CHOOSE opponents of similar power (1 of ${ARENA_CHOICES} challenges). Wins earn Bits; losses cost nothing. Draw again: ${ARENA_REROLL_FREE_PER_DAY} free a day, then Bits.`}
            </span>
            <span data-duelo-ajuda-stray style={{ display: 'block', marginTop: 6 }}>
              {isPt
                ? 'Desgarrado: um desafio em que os adversários aparecem nas formas mais altas (Ultimate em diante).'
                : 'Stray: a challenge whose opponents show up in their highest forms (Ultimate and beyond).'}
            </span>
            <span style={{ display: 'block', marginTop: 6 }}>
              {isPt
                ? 'O Torneio é o modo ranqueado: o servidor sorteia os oponentes pela sua faixa.'
                : 'The Tournament is the ranked mode: the server draws opponents by your tier.'}
            </span>
          </span>
        </ModalInfo>
      </div>
      <EscolhaDeAdversarios isPt={isPt} onFight={onStart} arena={arena} />
      {fichaAusente && (
        <p data-arena-ficha-ausente style={{ ...sm2Hint, margin: 0, textAlign: 'center' }}>
          {isPt
            ? 'Sua ficha ainda não está neste aparelho: você luta com um par genérico. Abra a página do seu Soulmon uma vez para lutar com as habilidades dele.'
            : "Your sheet isn't on this device yet, so you fight with a generic pair. Open your Soulmon's page once to use its own skills."}
        </p>
      )}
      {catN !== undefined && (
        <p data-bits-categoria style={{ ...sm2Hint, margin: 0, textAlign: 'center' }}>
          <span className="sm2-num">{isPt ? `hoje: ${catN} de ${catCap} neste tipo de atividade` : `today: ${catN} of ${catCap} for this kind of activity`}</span>
        </p>
      )}
    </div>
  );
}
